<p align="center">
  <img src="docs/icon.png" width="112" alt="App-Symbol von Videokonverter">
</p>

<h1 align="center">Videokonverter Linux</h1>

<p align="center">
  <b>Offline-Video- und Audiokonverter mit Videoschnitt für Linux</b><br>
  FFmpeg 9 · H.264, HEVC, AV1, VP9, APV u. v. m. · NVIDIA-, AMD- und Intel-Grafikkarten · Stapelverarbeitung · Fernzugriff per Handy · 11 Sprachen · keine Cloud
</p>

<p align="center">
  <a href="LICENSE"><img alt="Lizenz: GPL-3.0-or-later" src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue"></a>
  <img alt="Linux x86-64" src="https://img.shields.io/badge/Linux-x86--64-FCC624">
  <a href="../../releases/latest"><img alt="Version 8.0.0" src="https://img.shields.io/badge/Version-8.0.0-success"></a>
  <img alt="Keine Internetverbindung nötig" src="https://img.shields.io/badge/Internet-not%20required-lightgrey">
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.fr.md">Français</a> ·
  <b>Deutsch</b> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.hi.md">हिन्दी</a>
</p>

---

Videokonverter konvertiert zwischen allen gängigen Video-, Audio- und Containerformaten, schneidet und verbindet Clips und arbeitet ganze Ordner im Hintergrund ab. Wo es schneller ist, nutzt das Programm NVIDIA-, AMD- und Intel-Grafikkarten. FFmpeg, alle Encoder und die Schriften der Oberfläche sind enthalten, das Programm braucht keine Internetverbindung.

Auf Wunsch lässt sich das Programm vom Handy aus bedienen: Die Android-App [Videokonverter Remote](https://github.com/MolNi1993/Videokonverter-Remote) schickt Videos an den PC und holt die fertigen Dateien zurück.

Die Windows-Ausgabe mit demselben Funktionsumfang liegt im Repository [Videokonverter](https://github.com/MolNi1993/Videokonverter).

**Download:** AppImage und `.deb`-Paket liegen auf der [Releases-Seite](../../releases/latest). Voraussetzung: eine 64-Bit-Linux-Distribution (x86-64, glibc 2.28 oder neuer).

![Konvertieren – dunkles Design](docs/images/de/convert-dark.png)

<sub>Alle Screenshots stammen aus einer Testumgebung ohne Grafikkarte (daher „Keine GPU-Beschleunigung“ und die CPU-Angabe unten links). Die Demo-Videos sind synthetisch erzeugt.</sub>

## Inhalt

- [Funktionen](#funktionen)
- [Screenshots](#screenshots)
- [Installation](#installation)
- [Bedienung](#bedienung)
- [Fernzugriff](#fernzugriff)
- [Formate und Encoder](#formate-und-encoder)
- [Hardwarebeschleunigung](#hardwarebeschleunigung)
- [Aus dem Quellcode bauen](#aus-dem-quellcode-bauen)
- [Aufbau](#aufbau)
- [Technische Details](#technische-details)
- [Tests](#tests)
- [Bekannte Einschränkungen](#bekannte-einschränkungen)
- [Versionen](#versionen)
- [Lizenz](#lizenz)

## Funktionen

| Bereich | Umfang |
|---|---|
| Video-Codecs | H.264/AVC, H.265/HEVC, AV1, APV, VP9, VP8, MPEG-4, MPEG-2, WMV 8, Stream-Kopie |
| Audio-Codecs | AAC-LC, HE-AAC v1, HE-AAC v2, Opus, MP3, FLAC, PCM (16/24/32 Bit Float), Vorbis, AC-3, E-AC-3, ALAC, WMA (Import und Export), Stream-Kopie |
| Container | MP4, M4A, MKV, WebM, MOV, 3GP, AVI, MPEG-TS, M2TS, OGG, WAV, FLAC, MP3, AAC (ADTS), ASF/WMV (und WMA) |
| Video-Einstellungen | Codec, Container, Encoder, Auflösung (Vorgaben, Breite/Höhe, Original), Seitenverhältnis (Balken, Zuschneiden, Strecken), Bildrate mit CFR/VFR, Qualität automatisch (CRF/CQ) oder Bitrate manuell (CBR/VBR mit Maximum), Farbtiefe 8/10 Bit |
| Audio-Einstellungen | Codec, Bitrate, Abtastrate, Bittiefe, Kanäle (Auto, Mono bis 7.1) mit encodergerechten Kanal-Layouts |
| Arbeitsmodus | Automatisch (schnellster Weg), GPU oder CPU, jeweils „Schnellste“, „Ausgewogen“ oder „Beste Qualität“ |
| Hardware | NVENC (H.264/HEVC, AV1 ab RTX 40), NVDEC/CUDA mit kompletter GPU-Pipeline, AMD AMF, Intel QSV, VAAPI. Erkennung per Test-Encode, automatischer Rückfall auf die CPU |
| Videoschnitt | Trimmen, Anfang/Ende kürzen, Teilen, Ausschneiden, Verbinden beliebig vieler Clips, Segmente verschieben und löschen, Rückgängig/Wiederholen, In/Out-Punkte, bildgenaue Vorschau mit Filmstreifen-Timeline. Export neu kodiert (bildgenau) oder verlustfrei (Stream-Kopie), als eine Datei oder je Segment |
| Stapelverarbeitung | Mehrfachauswahl, Ordner mit Unterordnern (Ordnerstruktur wird im Ausgabeordner nachgebaut), Drag & Drop, Warteschlange mit Pause/Fortsetzen/Abbrechen/Reihenfolge, 1–8 parallele Aufträge, Wiederherstellung nach einem Neustart |
| Hintergrundbetrieb | Weiterarbeiten im Infobereich, Standby-Sperre (Bildschirm darf ausgehen), auf Wunsch niedrigere Prozesspriorität, Fortschritt im Dock oder in der Taskleiste, Benachrichtigungen, Aktion nach Abschluss (Energiesparmodus oder Herunterfahren mit Countdown), Start bei der Anmeldung |
| Voreinstellungen | Eigene Profile speichern, laden und löschen |
| Protokoll | Debug-Protokoll als .txt pro Sitzung, im Programm einsehbar, über das Menü „Hilfe“ öffnen, speichern oder den Ordner öffnen |
| Fernzugriff | Videos vom Android-Handy senden, Format wählen, Warteschlange bedienen, Videos aus freigegebenen Ordnern des PCs konvertieren, Ergebnisse abspielen und laden. Im Heimnetz oder über Tailscale, verschlüsselt, standardmäßig aus |
| Sprachen | Englisch, Deutsch, Mandarin, Hindi, Spanisch, Französisch, Arabisch, Bengali, Portugiesisch, Russisch, Urdu. Das Programm fragt beim ersten Start nach der Sprache; in den Einstellungen ist sie jederzeit änderbar |
| Design | Dunkel, hell oder wie das System |

## Screenshots

| | |
|---|---|
| ![Konvertieren – helles Design](docs/images/de/convert-light.png) | ![Videoschnitt](docs/images/de/editor.png) |
| **Konvertieren** (helles Design): Dateien und Ordner, Profil mit Codec, Qualität, Auflösung, Bildrate und Audio | **Videoschnitt**: drei Segmente aus zwei Quellen, Filmstreifen-Timeline, Segmenttabelle, Export |
| ![Warteschlange](docs/images/de/queue.png) | ![Einstellungen](docs/images/de/settings.png) |
| **Warteschlange**: zwei parallele Aufträge mit Tempo, Restzeit und Encoder, Gesamtfortschritt unten | **Einstellungen**: Sprache, Design, Leistung, Hintergrundbetrieb und die erkannte Hardware |
| ![Seite „Fernzugriff“](docs/images/de/remote.png) | ![Sprachauswahl beim ersten Start](docs/images/de/first-start.png) |
| **Fernzugriff**: Kopplung, Wege, freigegebene Ordner und Zielordner | **Erster Start**: Auswahl aus 11 Sprachen |

## Installation

**AppImage (jede Distribution).** `Videokonverter-Linux-v8.0.0-x86_64.AppImage` aus dem [neuesten Release](../../releases/latest) herunterladen, ausführbar machen und starten:

```bash
chmod +x Videokonverter-Linux-v8.0.0-x86_64.AppImage
./Videokonverter-Linux-v8.0.0-x86_64.AppImage
```

**Debian, Ubuntu, Linux Mint und Verwandte.** `Videokonverter-Linux-v8.0.0-amd64.deb` herunterladen und installieren; das Programm steht danach im Anwendungsmenü:

```bash
sudo apt install ./Videokonverter-Linux-v8.0.0-amd64.deb
```

Beim ersten Start die Sprache wählen. Danach prüft das Programm in wenigen Sekunden, welche Hardware-Encoder auf dem PC wirklich funktionieren. Alternativ lässt es sich [selbst bauen](#aus-dem-quellcode-bauen).

Voraussetzungen: x86-64-Distribution mit glibc 2.28 oder neuer und Desktop (X11 oder Wayland), zum Beispiel Ubuntu 22.04, Debian 12, Linux Mint 21, Fedora oder openSUSE. Getestet unter Ubuntu 24.04. Eine Grafikkarte ist optional; zum Kodieren braucht sie ihren Treiber:

| Grafikkarte | Schnittstelle | Aus der Distribution nötig |
|---|---|---|
| NVIDIA | NVENC/NVDEC | der proprietäre NVIDIA-Treiber |
| AMD | VAAPI | `mesa-va-drivers` (Fedora: `mesa-va-drivers-freeworld` aus RPM Fusion) |
| Intel | VAAPI oder Quick Sync | `intel-media-va-driver` (Fedora: `intel-media-driver`) |

Einstellungen, eigene Voreinstellungen, Warteschlange und Protokolle liegen in `~/.config/Videokonverter`, Vorschauen und temporäre Dateien in `~/.cache/Videokonverter`.

## Bedienung

**Konvertieren.** Dateien oder Ordner hinzufügen (Schaltflächen, Menü „Datei“ oder Drag & Drop), Zielformat wählen, „Konvertieren“. Ohne Ausgabeordner landet das Ergebnis neben der Quelldatei, mit dem Zusatz `_konvertiert` (änderbar unter „Zusatz am Dateinamen“). Unter „Arbeitsmodus“ nutzt „Automatisch (schnellster)“ für jeden Codec den schnellsten verfügbaren Weg: die Grafikkarte, wenn sie den Codec kodieren kann, sonst alle CPU-Kerne.

**Videoschnitt.** Clips hinzufügen, mit Leertaste abspielen, mit `I`/`O` In- und Out-Punkte setzen, `S` teilt am Abspielkopf, `X` schneidet den markierten Bereich aus, `Entf` löscht ein Segment. Pfeiltasten springen bildweise, mit Umschalt sekundenweise. Segmente lassen sich verschieben; alles ist rückgängig machbar, auch „Projekt leeren“. Beim Export „Neu kodieren“ schneidet bildgenau und bringt verschiedene Clips auf ein gemeinsames Format; „Verlustfrei“ schneidet an Schlüsselbildern ohne Qualitätsverlust.

**Warteschlange.** Jeder Auftrag zeigt Fortschritt, Tempo (× Echtzeit), Bilder pro Sekunde, Dauer, Restzeit, Encoder und Auflösung. Aufträge lassen sich einzeln oder alle pausieren, fortsetzen, abbrechen und neu ordnen. Ist „Neue Aufträge sofort starten“ ausgeschaltet, warten neue Aufträge, bis „Starten“ gedrückt wird. Beim Schließen des Fensters läuft die Warteschlange im Infobereich weiter.

**Protokoll.** Jede Sitzung schreibt eine Protokolldatei mit allen FFmpeg-Befehlen, erkannter Hardware und Fehlerursachen. Sie bleibt auf dem eigenen PC; das Programm überträgt nichts. Das Protokoll enthält die Pfade der verarbeiteten Dateien. Wer es weitergibt, etwa für einen Fehlerbericht, sollte es vorher durchsehen.

## Fernzugriff

Die Android-App [Videokonverter Remote](https://github.com/MolNi1993/Videokonverter-Remote) macht den PC zum Konvertierungsserver für das Handy. Nichts läuft über eine Cloud: Das Handy spricht direkt mit dem eigenen PC.

1. Links *Fernzugriff* öffnen, *Fernzugriff einschalten* anhaken und *QR-Code anzeigen* wählen.
2. Blockiert ufw oder firewalld den Zugriff, hilft die Schaltfläche auf derselben Seite. Sie legt nach Eingabe des Administratorpassworts Regeln für den Port des Programms an, beschränkt auf private Netze und Tailscale.
3. Die App auf dem Handy installieren und den Code scannen. Das ist je Handy nur einmal nötig.

| Weg | Wann | Voraussetzung |
|---|---|---|
| WLAN/Heimnetz | Handy und PC im selben Netz | keine |
| Tailscale | unterwegs, ohne Portfreigabe im Router | [Tailscale](https://tailscale.com) auf PC und Handy, gleiches Konto |

Der Fernzugriff ist aus, bis er eingeschaltet wird. Die Verbindung nutzt TLS, und die App akzeptiert nur das Zertifikat aus dem QR-Code. Jedes Handy bekommt einen eigenen Schlüssel, der sich jederzeit entfernen lässt. Gekoppelte Handys sehen nur die freigegebenen Ordner; Originale werden nie verändert oder gelöscht. Mit *Im Infobereich erreichbar bleiben* arbeitet das Programm auch bei geschlossenem Fenster weiter. Details und Schnittstelle: [docs/FERNZUGRIFF.md](docs/FERNZUGRIFF.md).

## Formate und Encoder

| Codec | CPU-Encoder | GPU-Encoder |
|---|---|---|
| H.264 | x264 | NVENC, AMF, QSV, VAAPI |
| HEVC | x265 | NVENC, AMF, QSV, VAAPI |
| AV1 | SVT-AV1 (Standard), libaom, rav1e | NVENC (ab RTX 40), AMF, QSV, VAAPI |
| APV | liboapv (immer 10 Bit 4:2:2) | – |
| VP9 | libvpx-vp9 | QSV, VAAPI |
| VP8 | libvpx | VAAPI |
| MPEG-4 Part 2 | mpeg4 | – |
| MPEG-2 | mpeg2video | QSV, VAAPI |
| WMV 8 | FFmpeg wmv2 | – |
| HE-AAC v1/v2 | Fraunhofer FDK AAC (`heaacenc`) | – |
| übrige Audio-Codecs | FFmpeg (aac, libopus, libmp3lame, flac, pcm, libvorbis, ac3, eac3, alac, wmav2) | – |

Das Profil bietet nur Kombinationen an, die der gewählte Container speichern kann. Bittiefen, Kanalzahlen und Abtastraten, die ein Format nicht kann, werden nicht angeboten oder mit einem Hinweis korrigiert.

## Hardwarebeschleunigung

- **Erkennung:** Beim ersten Start (und über „Hilfe → Hardware erneut erkennen“) kodiert das Programm mit jedem Hardware-Encoder ein winziges Testbild. Angeboten wird nur, was dabei wirklich funktioniert hat – unabhängig von Treiberstand, Grafikkartengeneration oder Sitzungslimits. Das Ergebnis wird zwischengespeichert.
- **Komplette GPU-Pipeline (NVIDIA):** Für einzelne Dateien mit einfachen Filtern laufen Dekodieren (NVDEC), Skalieren (`scale_cuda`), Drehen (`transpose_cuda`) und Kodieren (NVENC) vollständig auf der Grafikkarte, ohne Umweg über den Arbeitsspeicher.
- **VAAPI (AMD und Intel):** Die offenen Treiber Mesa und iHD dekodieren und kodieren auf der Grafikkarte; Skalieren, Zuschneiden und Verbinden laufen dazwischen auf der CPU. Bei mehreren Grafikkarten nimmt das Programm die mit den meisten funktionierenden Encodern. Sind AMF oder Quick Sync installiert und bestehen den Test, haben sie Vorrang.
- **Hybrid:** AV1 auf einer RTX 30 wird mit NVDEC dekodiert und mit SVT-AV1 auf allen CPU-Kernen kodiert (Ampere kann AV1 dekodieren, aber nicht kodieren).
- **Rückfall:** Scheitert ein Hardware-Encoder während eines Auftrags, wiederholt das Programm den Auftrag automatisch auf der CPU und vermerkt das im Auftrag.

## Aus dem Quellcode bauen

Voraussetzungen: Node.js 22 oder neuer, `curl`, `gcc` und `g++` (für das HE-AAC-Hilfsprogramm).

```bash
npm install
npm run setup                       # FFmpeg 9.1 (BtbN) nach vendor/ffmpeg und heaacenc nach native/bin, beides mit SHA-256-Prüfung
node scripts/render-icon.js         # optional: Programmsymbol neu rendern
npm run dist                        # → dist/*.AppImage, dist/*.deb
npm start                           # Entwicklungsstart
```

Für Releases wird `heaacenc` mit `zig cc` gegen glibc 2.28 gebaut, damit es auch auf älteren Distributionen läuft (siehe [native/build.sh](native/build.sh)).

> **Wichtig beim Start aus dem Quellcode:** Das Programm erwartet FFmpeg 9.x. Ältere Versionen, etwa das FFmpeg 6.1 von Ubuntu 24.04, behandeln `-enc_time_base:v demux` anders – bei „Bildrate: Original“ werden dann massenhaft Bilder dupliziert. Die fertigen Pakete bringen FFmpeg 9.1 mit und sind davon nicht betroffen. Mit `VK_BIN_DIR=<ordner>` lässt sich ein anderer FFmpeg-Ordner vorgeben.

## Aufbau

```
src/main/          Electron-Hauptprozess
  main.js          Fenster, Menü, Infobereich, Standby-Sperre, IPC
  cmdbuilder.js    erzeugt die FFmpeg-/Hilfsprogramm-Pipelines (Kern der Konvertierung)
  queue.js         Warteschlange, Fortschritt, Pause, Watchdog, CPU-Rückfall
  caps.js          Hardware-/Encoder-Erkennung per Test-Encode
  probe.js         FFprobe-Analyse, Ordner-Scan
  tools.js         Vorschau-Proxys, Timeline-Miniaturen, Encoder-Selbsttest
  settings.js      Einstellungen
  edition.js       Name und Links des Programms
  autostart.js     Start bei der Anmeldung
  power.js         Energiesparmodus und Herunterfahren
  remote/          Fernzugriff: Server, Kopplung, freigegebene Ordner, Firewall-Regeln
  logger.js        Debug-Protokoll
src/renderer/      Oberfläche (HTML/CSS/JavaScript ohne Framework, Schrift Barlow)
src/shared/        Codec-/Container-Definitionen (formats.js), Übersetzungen (i18n/*.js)
native/            eigenes Hilfsprogramm (C)
  heaacenc.c       HE-AAC v1/v2 über libfdk-aac
build-assets/      Symbol in allen Größen für die Pakete
resources/         Symbole des Programms
scripts/           FFmpeg-Download, Paketbau, Symbol
licenses/          Lizenztexte, die mit installiert werden
test/              automatische Tests
docs/              Technikbeschreibung, Screenshots
```

Rund 7.000 Zeilen JavaScript, CSS und C (ohne Übersetzungen), keine Laufzeitabhängigkeiten außer Electron.

## Technische Details

Kurzfassung – die ausführliche Beschreibung aller Entscheidungen steht in [docs/TECHNIK.md](docs/TECHNIK.md).

- **Ein Plan pro Auftrag.** `cmdbuilder.js` übersetzt Quelle (FFprobe-Daten), Profil und erkannte Hardware in einen Plan aus einer oder mehreren Stufen: FFmpeg direkt oder FFmpeg → `heaacenc` (HE-AAC) → FFmpeg (Muxen). Jeder Befehl steht vollständig im Protokoll.
- **Variable Bildraten.** Bei „Bildrate: Original“ behält der Encoder die Zeitbasis der Quelle (`-enc_time_base:v demux`), sodass kein Bild verloren geht. MPEG-4 Part 2 bekommt eine zulässige Zeitbasis (größter Teiler ≤ 65535, z. B. 1/45000 bei TS-Quellen). x265 und SVT-AV1 erhalten die echte Durchschnittsbildrate als Hinweis für die Bitratensteuerung.
- **Qualitätswert 0 = verlustfrei.** x264 wählt dann selbst das Profil High 4:4:4 Predictive; SVT-AV1, libaom und VP9 laufen im echten Lossless-Modus mit den Einstellungen, die bitgenaue Ergebnisse liefern (10-Bit-SVT-AV1 nur mit Schlüsselbildern). Die Oberfläche zeigt an, ob das Ergebnis bitgenau ist.
- **Konstante Bitrate.** x264 mit Fülldaten (`filler=1`, in TS `nal-hrd=cbr`), NVENC `-cbr_padding 1`, AMF `-filler_data 1`. Encoder ohne Fülldaten behandeln CBR als Obergrenze; die Oberfläche weist darauf hin.
- **Kanal-Layouts.** Statt `-ac` (das immer FFmpegs Standard-Layout erzwingt) wird je Encoder ein unterstütztes Layout gesetzt. „Auto“ behält das Quell-Layout oder wählt das kleinste unterstützte Layout ohne Kanalverlust. Jede Änderung steht in den Auftragsdetails, z. B. „7.1 → 5.1“.
- **Threads.** Encoder bekommen nur Thread-Zahlen, die sie verarbeiten (x264/x265 wählen selbst, APV ≤ 32, VP8/MPEG ≤ 16).
- **Pause und Hintergrund.** Pausieren hält FFmpeg-Prozesse mit `SIGSTOP` an, `SIGCONT` setzt sie an derselben Stelle fort. Beim Beenden bleibt kein Prozess zurück, auch nicht beim Abmelden. Ein Watchdog erkennt hängende Prozesse und offene Ausgabekanäle.
- **Drehung.** Hochkant-Handyvideos mit Drehungs-Markierung werden in CPU- und GPU-Pfad korrekt gedreht.

## Tests

```bash
node test/run-tests.js              # 97 echte Konvertierungen: alle Codec/Container-Paare, Schnitt, Verbinden, HE-AAC …
node test/check-i18n.js             # Vollständigkeit aller 11 Sprachen
node test/remote-test.js            # Schnittstelle des Fernzugriffs: Kopplung, Uploads, Konvertierung, Schutz
xvfb-run node test/ui-remote.js     # Sprachauswahl und Seite „Fernzugriff“ im echten Fenster
node test/linux-test.js             # Grafikkarten, Start bei der Anmeldung, Netzwerk, Priorität, Pause, sauberes Beenden
xvfb-run node test/ui-linux.js      # Firewall, Start bei der Anmeldung, Herunterfahren mit Countdown; keine Verbindung ins Internet
node test/gpu-args-test.js <video>  # NVENC- und VAAPI-Befehle gegen den FFmpeg-Parser prüfen
node test/regression-f010-channels.js [<7.1-Quelle>]   # alle Audio-Encoder × Layouts Mono…7.1 × Kanalwahl
xvfb-run node test/ui-hints-v7.js   # Hinweise und Kanalauswahl in der echten Oberfläche
xvfb-run node test/ui-quality0.js   # Hinweise bei Qualitätswert 0
xvfb-run node test/ui-screens.js    # Oberfläche starten und Screenshots erzeugen
```

`run-tests.js` erzeugt alle Testmedien selbst mit FFmpeg. Die Tests verwenden FFmpeg aus dem `vendor/ffmpeg` oder aus `VK_BIN_DIR`; die Ergebnisse gelten für FFmpeg 9.

Die Regressionstests `regression-f001-f002.js` bis `regression-f008-cbr.js` sowie `ui-v7.js` und `ui-progress-f001.js` prüfen behobene Fehler (siehe [CHANGELOG](CHANGELOG.de.md)). Sie erwarten die Referenzdateien der damaligen Fehlerberichte als Argument; diese Dateien sind nicht Teil des Repositorys. Mit eigenen Videos ähnlicher Art (z. B. VFR-Aufnahme, 10-Bit-Quelle, 60-Sekunden-Referenz) lassen sie sich trotzdem ausführen.

## Bekannte Einschränkungen

- **Arabisch und Urdu:** In der Dateiliste stehen Auflösungen und Einheiten durch die Rechts-nach-links-Darstellung in falscher Reihenfolge (z. B. „1080×1920“ statt „1920×1080“, „MB 232.6“).
- **libaom in 10 Bit:** Qualitätswert 0 ist nicht zuverlässig bitgenau. Die Oberfläche warnt und empfiehlt SVT-AV1 (Standard-Encoder für AV1) oder 8 Bit.
- **CBR ohne Fülldaten:** SVT-AV1, VP8, VP9, WMV 8, libaom, rav1e und APV halten eine konstante Bitrate nur als Obergrenze ein.
- **Grafikkarten:** Die GPU-Pfade dieser Ausgabe (NVENC, VAAPI, AMF, QSV) wurden gegen den FFmpeg-Parser geprüft, unter Linux aber noch nicht auf echten Grafikkarten. Angeboten werden nur Encoder, die den Test-Encode bestehen; scheitert einer während eines Auftrags, wird der Auftrag auf der CPU wiederholt. Rückmeldungen sind willkommen.
- **Verlustfreier Schnitt** schneidet an Schlüsselbildern; für bildgenaue Schnitte „Neu kodieren“ wählen.
- **Untertitel** werden nur in MKV übernommen (andere Container unterstützen nicht alle Untertitelformate).
- **HE-AAC aus Mono-Quellen:** Wegen der impliziten SBR/PS-Signalisierung (für ADTS nötig) melden manche Decoder, auch FFmpeg, die Datei als Stereo; der Inhalt bleibt Mono.
- **Fernzugriff:** Der PC muss eingeschaltet und wach sein (eine Einstellung verhindert den Energiesparmodus). Ein weiteres VPN auf PC oder Handy kann die Verbindung blockieren.
- **Kein Kodieren in VC-1 und WMV 9:** Diese Encoder gibt es nur als Teil von Windows. Lesen kann das Programm solche Dateien, und als Ziel steht WMV 8 bereit.
- **Infobereich:** GNOME zeigt dort ohne die Erweiterung „AppIndicator and KStatusNotifierItem Support“ (in Ubuntu enthalten) keine Symbole an. Das Programm arbeitet trotzdem weiter; ein erneuter Start öffnet das Fenster.

## Versionen

Die Versionsnummer folgt der Windows-Ausgabe mit demselben Funktionsumfang: Linux 8.0.0 entspricht Windows 8.0.0. Es ist die erste Linux-Version. Neue Versionen ersetzen die vorherige und behalten die Einstellungen.

Alle Änderungen stehen im [CHANGELOG](CHANGELOG.de.md).

## Lizenz

Videokonverter steht unter der **GNU General Public License v3.0 oder neuer** ([LICENSE](LICENSE)).

Mitgelieferte Komponenten von Dritten (Lizenztexte in [licenses/](licenses/)):

| Komponente | Lizenz |
|---|---|
| FFmpeg 9.1 (BtbN, linux64-gpl-shared, mit x264, x265, SVT-AV1, libvpx, libaom, rav1e, libopus, libvorbis, LAME, liboapv u. a.) | GPL-3.0 |
| Fraunhofer FDK AAC (nur von `heaacenc` genutzt) | Fraunhofer-FDK-AAC-Lizenz, ohne Patentrechte |
| `heaacenc` (eigenes Hilfsprogramm, `native/heaacenc.c`) | MIT, weil sich die FDK-AAC-Lizenz nicht mit der GPL verbinden lässt |
| Electron / Chromium | MIT bzw. Chromium-Lizenzen |
| Schrift Barlow | SIL Open Font License 1.1 |
| qrcode-generator (QR-Code zum Koppeln) | MIT |

Die Treiber für die Hardwarekodierung gehören zur Distribution und sind nicht enthalten.
