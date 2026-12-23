# Technikbeschreibung

Diese Seite beschreibt, wie Videokonverter intern arbeitet und warum bestimmte FFmpeg-Optionen gesetzt werden. Die Begründungen stehen auch als Kommentare im Code, vor allem in [`src/main/cmdbuilder.js`](../src/main/cmdbuilder.js). Fehlernummern (F001 …) verweisen auf das [CHANGELOG](../CHANGELOG.md).

## Prozessmodell

- **Hauptprozess** (`src/main`): Fenster, Menü, Infobereich, Dateidialoge, Warteschlange, Start der FFmpeg-Prozesse.
- **Oberfläche** (`src/renderer`): reines HTML/CSS/JavaScript ohne Framework. Das Fenster läuft mit `contextIsolation`, `sandbox` und ohne `nodeIntegration`; alle Zugriffe gehen über die schmale Brücke in `preload.js` (`window.vk`).
- **Gemeinsam** (`src/shared`): `formats.js` beschreibt alle Codecs, Container, Encoder-Kandidaten, Qualitätsskalen und Abtastraten; `i18n.js` und `i18n/*.js` die Übersetzungen.
- **Externe Programme**: `ffmpeg`/`ffprobe` (FFmpeg 9.1, Build „linux64-gpl-shared“ von BtbN) und das eigene Hilfsprogramm `heaacenc`. `bins.js` sucht sie in dieser Reihenfolge: `VK_BIN_DIR`, Programmordner `resources/bin`, `vendor/ffmpeg/bin` und `native/bin` im Quellbaum. Die Bibliotheken von FFmpeg liegen daneben in `lib` und werden über den eingebauten Suchpfad `$ORIGIN/../lib` gefunden, unabhängig vom System.

Das Programm stellt von sich aus keine Netzwerkverbindungen her. Die Rechtschreibprüfung von Chromium, die sonst beim Start ein Wörterbuch von einem Google-Server lädt, ist abgeschaltet; `test/ui-linux.js` prüft das. Nur der ausdrücklich eingeschaltete [Fernzugriff](FERNZUGRIFF.md) nimmt Verbindungen gekoppelter Geräte an.

## Analyse der Quellen

`probe.js` ruft FFprobe mit JSON-Ausgabe auf und liest Streams, Dauer, Bildrate (`r_frame_rate` und `avg_frame_rate`), Pixelformat, Kanal-Layout und die Drehung (Side-Data `rotation` oder das ältere `rotate`-Tag, auf eine Richtung normalisiert). Beim Hinzufügen von Ordnern werden Unterordner rekursiv durchsucht; die relative Ordnerstruktur wird im Ausgabeordner nachgebaut, wenn das eingestellt ist. Versteckte Ordner (auch der Papierkorb `.Trash-1000` auf Wechseldatenträgern) und `lost+found` werden übergangen.

## Hardwareerkennung

`caps.js` ermittelt beim ersten Start:

1. die Liste der Encoder des mitgelieferten FFmpeg,
2. ob CUDA (NVDEC) als Hardware-Gerät initialisiert werden kann,
3. für jedes Render-Gerät (`/dev/dri/renderD*`), ob VAAPI läuft und welche der Encoder `h264/hevc/av1/vp9/vp8/mpeg2_vaapi` einen echten Test-Encode bestehen. Bei mehreren Grafikkarten (Notebook mit zwei GPUs) wird das Gerät mit den meisten funktionierenden Encodern verwendet,
4. für jeden Hersteller-Encoder (`h264/hevc/av1_nvenc`, `h264/hevc/av1_amf`, `h264/hevc/av1/vp9/mpeg2_qsv`) ebenfalls einen Test-Encode – nacheinander, damit das NVENC-Sitzungslimit nicht greift. Encoder eines Herstellers, dessen Grafikkarte nicht im System steckt (PCI-Kennung aus `/sys/class/drm`), werden übersprungen.

Die Namen der Grafikkarten kommen von `nvidia-smi`, aus der Treiberzeile von VAAPI (AMD) oder von `lspci`. Fehlt eines dieser Programme, steht nur der Hersteller da; auf die Encoder hat das keinen Einfluss.

Nur Encoder, deren Test gelungen ist, werden angeboten. Das Ergebnis liegt in `caps.json` und lässt sich über „Hilfe → Hardware erneut erkennen“ neu ermitteln.

## Encoderwahl

`pickVideoEncoder()` wählt je Codec:

1. einen ausdrücklich gewählten Encoder, wenn er verfügbar ist;
2. im Modus „Automatisch“ oder „GPU“ den ersten funktionierenden Hardware-Encoder (NVENC, dann AMF, dann Quick Sync, dann VAAPI);
3. den ersten verfügbaren CPU-Encoder (z. B. SVT-AV1 vor libaom vor rav1e);
4. notfalls einen Hardware-Encoder auch im CPU-Modus, wenn es keinen Software-Encoder gibt.

Die Dekodierung läuft über NVDEC, wenn Codec und Pixelformat das erlauben, sonst über VAAPI, sonst auf der CPU.

**Komplette GPU-Pipeline:** Bei einer einzelnen Datei mit NVENC und ohne Filter, die nur auf der CPU existieren (Balken, Zuschneiden), bleiben die Bilder im Grafikspeicher: `-hwaccel cuda -hwaccel_output_format cuda`, dann `transpose_cuda` (Drehung), `scale_cuda` (Größe und Pixelformat nv12/p010) und `fps`. Die Drehungs-Markierung wird dabei neutralisiert, damit sie weder ignoriert noch doppelt angewendet wird.

**VAAPI:** Ein gemeinsames Gerät (`-init_hw_device vaapi=va:…`) dient zum Dekodieren, Hochladen und Kodieren. Die Bilder kommen nach dem Dekodieren in den Arbeitsspeicher, laufen durch dieselben CPU-Filter wie sonst und werden mit `format=nv12,hwupload` (10 Bit: `p010le`) wieder hochgeladen. Das kostet etwas Tempo gegenüber einer reinen GPU-Pipeline, verhält sich dafür bei allen Treibern, Drehungen und Seitenverhältnissen gleich. Was die Karte nicht dekodieren kann, dekodiert FFmpeg von selbst auf der CPU.

## Der Auftragsplan

`buildPlan()` erzeugt für jeden Auftrag eine Liste von Stufen. Jede Stufe hat ein Gewicht für den Gesamtfortschritt.

| Fall | Stufen |
|---|---|
| normale Konvertierung | ein FFmpeg-Lauf |
| HE-AAC | FFmpeg dekodiert zu 16-Bit-PCM → Pipe → `heaacenc` schreibt AAC → FFmpeg muxt Video und Audio |
| verlustfreier Schnitt, ein Segment | ein FFmpeg-Lauf mit `-c copy` |
| verlustfreier Schnitt, mehrere Segmente | je Segment ein Kopierlauf nach Matroska, dann Verbinden mit dem concat-Demuxer |

Ausgaben entstehen zuerst als `<name>.vkpart.<endung>` und werden erst nach Erfolg umbenannt; bei Fehlern oder Abbruch wird die Teildatei gelöscht. Existiert die Zieldatei schon, wird je nach Einstellung ein neuer Name gewählt (Standard), überschrieben oder übersprungen.

## Geometrie

`computeGeometry()` berechnet aus Quellgröße, Sample Aspect Ratio und Drehung die Anzeigegröße und daraus die Zielgröße (Vorgabe, nur Breite, nur Höhe oder Original; immer gerade Werte). Bei abweichendem Seitenverhältnis gibt es drei Modi: Balken (`pad`), Zuschneiden (`crop`) und Strecken. Der Skalierer richtet sich nach der Stufe: „Schnellste“ `fast_bilinear`, „Ausgewogen“ `bicubic`, „Beste Qualität“ `lanczos`.

## Bildrate (F004)

- **CFR** setzt die gewählte Bildrate fest (`fps`-Filter), Standardraten als exakte Brüche (z. B. 30000/1001).
- **„Original“ in VFR- oder Auto-Modus** behält jeden Zeitstempel der Quelle: `-enc_time_base:v demux`. Ohne diese Option verwendet FFmpeg 1/r_frame_rate als Zeitbasis und verwirft in schnelleren Abschnitten Bilder (60-fps-Abschnitte wurden zu 30 fps).
- **MPEG-4 Part 2** erlaubt höchstens 65535 als Nenner der Zeitbasis. Das Programm nimmt den größten Teiler des Quellnenners, der passt (1/90000 aus MPEG-TS → 1/45000, verlustfrei für die Zeitstempel).
- **x265 und SVT-AV1** verteilen die Bitrate nach der nominellen Bildrate. Bei VFR-Quellen bekommen sie die echte Durchschnittsbildrate als Hinweis, sonst verfehlen sie die Zielbitrate um bis zu ±35 %.

> FFmpeg 6.1 behandelt `-enc_time_base:v demux` anders und dupliziert massenhaft Bilder. Das Programm setzt FFmpeg 9 voraus.

## Qualität und Bitrate

Jeder Codec hat in `formats.js` eine Qualitätsskala (CRF, CQ oder QP) mit Werten für „Schnellste“, „Ausgewogen“ und „Beste Qualität“ und einen erlaubten Bereich für eigene Werte.

### Wert 0 (verlustfrei, F005/F006)

| Encoder | Umsetzung |
|---|---|
| x264 | `-crf 0` ohne festes Profil – x264 wählt High 4:4:4 Predictive selbst (mit `-profile high` bricht x264 ab) |
| SVT-AV1 | Lossless-Modus; FFmpeg behandelt `-crf 0` als „nicht gesetzt“ (sonst Standard-CRF 35). In 10 Bit nur mit Schlüsselbildern (`-g 1`), weil Inter-Frames nicht bitgenau sind und `hbd-mds=1` mit vielen Threads abstürzt (0xC0000005, F006 in V7) |
| libaom | `-aom-params lossless=1:enable-order-hint=0`, `-arnr-strength 0`. In 10 Bit trotzdem nicht zuverlässig bitgenau – die Oberfläche warnt und empfiehlt SVT-AV1 |
| VP9 | `-lossless 1 -row-mt 0 -tile-columns 0` (mit Zeilen-Multithreading oder Kacheln sind 10-Bit-Bilder nicht bitgenau, `-crf 0` ist in 10 Bit nicht verlustfrei) |
| NVENC | `-cq 0` bedeutet „automatisch“, daher mindestens 1 |
| QSV | `global_quality` mindestens 1 |
| VAAPI | Modus `CQP`, `global_quality` mindestens 1; AV1 und VP9 zählen bis 255 (Wert × 4), VP8 bis 127 (Wert × 2) |

Alle Fälle wurden Bild für Bild gegen die vorverarbeitete Referenz geprüft (zwei Decoder).

### Konstante Bitrate (F008)

Ohne Fülldaten behandeln viele Encoder CBR nur als Obergrenze und unterschreiten die Rate bei einfachem Material deutlich (x264 bei einer Referenz: 41,7 % der Zielrate).

| Encoder | Option |
|---|---|
| x264 | `-x264-params filler=1`, in MPEG-TS `nal-hrd=cbr` |
| NVENC | `-cbr_padding 1` |
| AMF | `-filler_data 1` |
| VAAPI | `-rc_mode CBR` (Fülldaten sind Sache des Treibers) |
| VP8 | `-qmin 0 -undershoot-pct 0` (keine Fülldaten möglich, aber deutlich näher an der Rate) |

SVT-AV1, VP9, WMV 8, libaom, rav1e und APV können keine Fülldaten erzeugen; die Oberfläche zeigt dann einen Hinweis.

### Threads (F002)

Die Thread-Zahl richtet sich nach den logischen CPUs (`VK_THREADS` überschreibt das für Tests). x264 und x265 bekommen `0` (automatisch), weil x265 mit `-threads 24` abbricht (höchstens 16 Frame-Threads). liboapv ist auf 32, VP8 und MPEG-1/2/4 sind auf 16 Threads begrenzt.

## Farbtiefe und Pixelformate (F003)

`pickPixFmt()` wählt das Pixelformat passend zu Encoder, Farbtiefe und Quelle (yuv420p, yuv420p10le, nv12, p010le …). APV kodiert immer 10 Bit 4:2:2; die Oberfläche zeigt das als Hinweis statt einer Auswahl. Bei Audio werden Bittiefen, die ein Format nicht speichern kann, gar nicht angeboten oder korrigiert: M2TS-PCM kennt kein 32 Bit Float (→ 24 Bit), ALAC kein Float (→ 24 Bit). Für ALAC wird das Sampleformat für 16 und 24 Bit ausdrücklich gesetzt, sonst behält FFmpeg 24 Bit einer 24-Bit-Quelle.

## Audio-Kanäle (F010)

`-ac N` setzt immer FFmpegs Standard-Layout für N Kanäle (3 → 2.1, 4 → 4.0). Das verschob Kanäle und ließ Encoder mit fester Layout-Liste scheitern. Stattdessen:

- `ENC_LAYOUTS` listet je Encoder die unterstützten Layouts (AC-3/E-AC-3, ALAC, Opus, Vorbis, MP3, WMA, HE-AAC).
- „Auto“ behält ein bekanntes Quell-Layout, wenn der Encoder es kann. Sonst wird das kleinste unterstützte Layout gewählt, das alle Lautsprecherpositionen der Quelle enthält (`CH_SETS`, z. B. Opus 2.1 → 5.1). Nur wenn es keines gibt, wird heruntergemischt.
- Das Ziel-Layout wird mit `-ch_layout` gesetzt. Jede Änderung steht in den Auftragsdetails, z. B. „7.1 → 5.1“.
- E-AC-3 kann mit dem mitgelieferten Encoder höchstens 5.1.

## HE-AAC

FFmpeg enthält keinen HE-AAC-Encoder. `heaacenc` (C, `native/heaacenc.c`) liest 16-Bit-PCM von stdin und kodiert mit der Fraunhofer-FDK-Bibliothek HE-AAC v1 (AOT 5, bis 5.1) oder v2 (AOT 29, nur Stereo) als ADTS mit impliziter Signalisierung. Beim Muxen mit Video wird die Encoder-Verzögerung ausgeglichen (`-itsoffset`, 5058 bzw. 7106 Samples), damit Bild und Ton synchron bleiben.

## VC-1 und WMV 9

FFmpeg kann beide Formate lesen, hat aber keinen Encoder dafür. Unter Windows übernimmt das die Media Foundation des Systems, unter Linux gibt es nichts Vergleichbares. Als Windows-Media-Ziel steht deshalb WMV 8 (`wmv2`) bereit.

## Videoschnitt

- **Vorschau:** Formate, die Chromium nicht abspielen kann, bekommen eine leichte H.264/AAC-Vorschaukopie (höchstens 720p, kurze GOP für schnelles Springen; mit NVENC, wenn vorhanden) im Cache-Ordner. Die Filmstreifen-Miniaturen werden mit FFmpeg erzeugt und zwischengespeichert.
- **Neu kodieren:** Jedes Segment wird mit `-ss`/`-t` gelesen, auf Zielgröße, Bildrate und Pixelformat gebracht (`setpts=PTS-STARTPTS`) und mit dem `concat`-Filter verbunden. Segmente ohne Audio bekommen Stille (`anullsrc`), Segmente ohne Video ein schwarzes Bild. Das Ergebnis ist bildgenau.
- **Verlustfrei:** Stream-Kopie mit `-avoid_negative_ts make_zero`; Schnitte liegen an Schlüsselbildern.
- **Rückgängig/Wiederholen** umfasst alle Bearbeitungen einschließlich „Projekt leeren“ (F009).

## Warteschlange

- **Persistenz:** Die Warteschlange liegt in `queue.json` und wird nach einem Neustart wiederhergestellt (laufende Aufträge beginnen neu).
- **Fortschritt:** FFmpeg schreibt mit `-progress` Schlüssel-Wert-Paare; aus `out_time_us`, `speed` und `fps` werden Fortschritt, Tempo und Restzeit berechnet. Mehrstufige Aufträge gewichten die Stufen. Der Gesamtfortschritt (Fußzeile, Fenstertitel, Taskleiste) zählt alle Aufträge der aktuellen Sitzung (F001).
- **Sofortstart (F007):** Ist „Neue Aufträge sofort starten“ aus, bekommen neue Aufträge den Status „angehalten“ und warten auf „Starten“.
- **Pause:** `SIGSTOP` hält die Prozesse an, `SIGCONT` setzt sie fort.
- **Beenden:** `queue.shutdown()` beendet beim Schließen des Programms und beim Abmelden alle FFmpeg-Prozesse, auch angehaltene, und löscht ihre Teildateien. Unfertige Aufträge bleiben gespeichert.
- **Watchdog:** beendet Prozesse, die keine Ausgabe mehr liefern oder nach einer fatalen Fehlermeldung hängen bleiben (15 s). Ein Prozess, der beendet ist, dessen Ausgabekanäle aber offen bleiben (etwa durch einen Enkelprozess), wird nach 5 Sekunden geschlossen (F004).
- **CPU-Rückfall:** Scheitert ein Auftrag mit Hardware-Encoder, wird er automatisch mit CPU-Encoder wiederholt (abschaltbar).
- **Fehlerursache:** Aus den letzten Zeilen der FFmpeg-Ausgabe wird die eigentliche Ursache herausgesucht; allgemeine Folgemeldungen („Conversion failed!“) werden übersprungen.
- **Hintergrund:** Priorität auf Wunsch niedriger (nice 10; höher darf unter Linux nur root), Standby-Sperre über `powerSaveBlocker`, Weiterarbeiten im Infobereich, Benachrichtigungen je Auftrag und am Ende, Aktion danach (nichts, Ausgabeordner öffnen, Energiesparmodus, PC herunterfahren). Energiesparmodus und Herunterfahren laufen über `systemctl` (sonst `loginctl`) mit den Rechten des angemeldeten Benutzers. Vor dem Herunterfahren zählt das Programm 60 Sekunden mit einem Fenster zum Abbrechen herunter.

## Einstellungen und Ordner

| Ordner | Inhalt |
|---|---|
| `~/.config/Videokonverter` | Einstellungen, eigene Voreinstellungen, Warteschlange, Hardwareerkennung, Protokolle, Fernzugriff |
| `~/.cache/Videokonverter/preview` | Vorschaukopien und Miniaturen |
| `~/.cache/Videokonverter/tmp` | Zwischendateien laufender Aufträge (anderer Ordner einstellbar) |

`XDG_CONFIG_HOME` und `XDG_CACHE_HOME` werden beachtet. `/tmp` wird bewusst nicht verwendet: Es ist für alle Benutzer gemeinsam und liegt bei vielen Distributionen im Arbeitsspeicher, wo ein großer verlustfreier Schnitt keinen Platz hätte. Name und Links stehen in `src/main/edition.js`.

## Protokoll

`logger.js` schreibt pro Sitzung eine Datei `debug_<Datum>-<Uhrzeit>.txt` (UTF-8) in den Unterordner `logs`; die letzten 40 Dateien werden behalten. Protokolliert werden Programm- und FFmpeg-Version, erkannte Hardware, jeder Befehl und jede Fehlermeldung. Die Pfade der verarbeiteten Dateien stehen darin; das Protokoll verlässt den PC nicht.

## Sprachen

Elf Sprachen in `src/shared/i18n/`. Arabisch und Urdu schalten die Oberfläche auf Rechts-nach-links. `test/check-i18n.js` prüft, dass jede Sprache alle Schlüssel und Platzhalter hat.

## Build

- `scripts/fetch-ffmpeg.js` lädt eine feste FFmpeg-Version von BtbN, prüft die SHA-256-Summe und legt `ffmpeg`, `ffprobe` und die Bibliotheken nach `vendor/ffmpeg`.
- `native/build.sh` lädt den Quellcode von fdk-aac 2.0.3, prüft die SHA-256-Summe und baut `heaacenc` damit in ein einziges Programm. Für Releases mit `zig cc -target x86_64-linux-gnu.2.28`, sonst mit gcc.
- `scripts/build-linux.js` ruft electron-builder für AppImage und `.deb` auf. Das AppImage nutzt die statische Laufzeit (kein `libfuse2` nötig) und prüft beim Start selbst, ob die Chromium-Sandbox verfügbar ist; das `.deb` bringt für Ubuntu ab 24.04 ein AppArmor-Profil mit.
- `scripts/render-icon.js` rendert das Symbol in allen Größen.

## Umgebungsvariablen

| Variable | Wirkung |
|---|---|
| `VK_BIN_DIR` | Ordner mit `ffmpeg`/`ffprobe`, der vor dem mitgelieferten durchsucht wird |
| `VK_THREADS` | Anzahl logischer CPUs für die Thread-Berechnung (Tests) |
| `VK_SVT_LP` | setzt SVT-AV1 `lp=` (Tests: verhält sich wie ein PC mit so vielen Threads) |
| `VK_TEST_DIR` | Arbeitsordner von `test/run-tests.js` |
