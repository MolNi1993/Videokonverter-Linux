<p align="center">
  <img src="docs/icon.png" width="112" alt="Icône de l’application Videokonverter">
</p>

<h1 align="center">Videokonverter Linux</h1>

<p align="center">
  <b>Convertisseur vidéo et audio hors ligne avec montage vidéo pour Linux</b><br>
  FFmpeg 9 · H.264, HEVC, AV1, VP9, APV et plus · cartes graphiques NVIDIA, AMD et Intel · traitement par lots · accès à distance par téléphone · 11 langues · sans cloud
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licence: GPL-3.0-or-later" src="https://img.shields.io/badge/License-GPL--3.0--or--later-blue"></a>
  <img alt="Linux x86-64" src="https://img.shields.io/badge/Linux-x86--64-FCC624">
  <a href="../../releases/latest"><img alt="Version 8.0.0" src="https://img.shields.io/badge/Version-8.0.0-success"></a>
  <img alt="Aucune connexion Internet requise" src="https://img.shields.io/badge/Internet-not%20required-lightgrey">
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <b>Français</b> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.hi.md">हिन्दी</a>
</p>

---

Videokonverter convertit entre tous les formats vidéo, audio et conteneurs courants, coupe et assemble des clips et traite des dossiers entiers en arrière-plan. Il utilise les cartes graphiques NVIDIA, AMD et Intel chaque fois que c’est plus rapide. FFmpeg, tous les encodeurs et les polices de l’interface sont inclus : le programme n’a besoin d’aucune connexion Internet.

Si vous le souhaitez, vous pouvez le piloter depuis votre téléphone : l’application Android [Videokonverter Remote](https://github.com/MolNi1993/Videokonverter-Remote) envoie les vidéos au PC et récupère les fichiers terminés.

L’édition Windows, avec les mêmes fonctions, se trouve dans le dépôt [Videokonverter](https://github.com/MolNi1993/Videokonverter).

**Téléchargement :** l’AppImage et le paquet `.deb` se trouvent sur la [page des versions](../../releases/latest). Nécessite une distribution Linux 64 bits (x86-64, glibc 2.28 ou plus récente).

![Page Convertir, thème sombre](docs/images/fr/convert-dark.png)

<sub>Toutes les captures proviennent d’une machine de test sans carte graphique (d’où « Pas d’accélération GPU » et la ligne du processeur en bas à gauche). Les vidéos de démonstration sont synthétiques.</sub>

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Captures d’écran](#captures-décran)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Accès à distance](#accès-à-distance)
- [Formats et encodeurs](#formats-et-encodeurs)
- [Accélération matérielle](#accélération-matérielle)
- [Compiler depuis les sources](#compiler-depuis-les-sources)
- [Structure du projet](#structure-du-projet)
- [Détails techniques](#détails-techniques)
- [Tests](#tests)
- [Limitations connues](#limitations-connues)
- [Versions](#versions)
- [Licence](#licence)

## Fonctionnalités

| Domaine | Contenu |
|---|---|
| Codecs vidéo | H.264/AVC, H.265/HEVC, AV1, APV, VP9, VP8, MPEG-4, MPEG-2, WMV 8, copie du flux |
| Codecs audio | AAC-LC, HE-AAC v1, HE-AAC v2, Opus, MP3, FLAC, PCM (16/24/32 bits flottant), Vorbis, AC-3, E-AC-3, ALAC, WMA (import et export), copie du flux |
| Conteneurs | MP4, M4A, MKV, WebM, MOV, 3GP, AVI, MPEG-TS, M2TS, OGG, WAV, FLAC, MP3, AAC (ADTS), ASF/WMV (et WMA) |
| Réglages vidéo | Codec, conteneur, encodeur, résolution (préréglages, largeur/hauteur, originale), format d’image (bandes noires, recadrage, étirement), fréquence d’images CFR/VFR, qualité automatique (CRF/CQ) ou débit manuel (CBR/VBR avec maximum), profondeur de couleur 8/10 bits |
| Réglages audio | Codec, débit, fréquence d’échantillonnage, profondeur, canaux (auto, mono à 7.1) avec les dispositions de canaux prises en charge par chaque encodeur |
| Mode de travail | Automatique (le plus rapide), GPU ou CPU, chacun en « Le plus rapide », « Équilibré » ou « Meilleure qualité » |
| Matériel | NVENC (H.264/HEVC, AV1 à partir des RTX 40), NVDEC/CUDA avec chaîne entièrement GPU, AMD AMF, Intel QSV, VAAPI. Détection par encodage de test, retour automatique au CPU |
| Montage vidéo | Rogner, raccourcir le début/la fin, scinder, couper, assembler un nombre quelconque de clips, déplacer et supprimer des segments, annuler/rétablir, points d’entrée/sortie, aperçu précis à l’image avec une timeline en pellicule. Export réencodé (précis à l’image) ou sans perte (copie du flux), en un seul fichier ou un fichier par segment |
| Traitement par lots | Sélection multiple, dossiers avec sous-dossiers (l’arborescence est recréée dans le dossier de sortie), glisser-déposer, file d’attente avec pause/reprise/annulation/réordonnancement, 1 à 8 tâches en parallèle, restauration après un redémarrage |
| Arrière-plan | Continue dans la zone de notification, empêche la mise en veille (l’écran peut s’éteindre), priorité de processus réduite sur demande, progression dans le dock ou la barre des tâches, notifications, action une fois terminé (veille ou arrêt avec compte à rebours), démarrage à l’ouverture de session |
| Préréglages | Enregistrer, charger et supprimer ses propres profils |
| Journal | Un journal de débogage (.txt) par session, consultable dans le programme ; ouvrir, enregistrer ou afficher le dossier via le menu « Aide » |
| Accès à distance | Envoyer des vidéos depuis un téléphone Android, choisir le format, piloter la file d’attente, convertir des vidéos des dossiers partagés du PC, lire et récupérer les résultats. Sur le réseau domestique ou via Tailscale, chiffré, désactivé par défaut |
| Langues | Anglais, allemand, chinois mandarin, hindi, espagnol, français, arabe, bengali, portugais, russe, ourdou. Le programme demande la langue au premier démarrage ; elle peut être changée à tout moment dans les paramètres |
| Thème | Sombre, clair ou comme le système |

## Captures d’écran

| | |
|---|---|
| ![Page Convertir, thème clair](docs/images/fr/convert-light.png) | ![Montage vidéo](docs/images/fr/editor.png) |
| **Convertir** (thème clair) : fichiers et dossiers, profil avec codec, qualité, résolution, fréquence d’images et audio | **Montage vidéo** : trois segments issus de deux sources, timeline en pellicule, tableau des segments, export |
| ![File d’attente](docs/images/fr/queue.png) | ![Paramètres](docs/images/fr/settings.png) |
| **File d’attente** : deux tâches en parallèle avec vitesse, temps restant et encodeur, progression globale en bas | **Paramètres** : langue, apparence, performances, arrière-plan et matériel détecté |
| ![Page Accès à distance](docs/images/fr/remote.png) | ![Choix de la langue au premier démarrage](docs/images/fr/first-start.png) |
| **Accès à distance** : association, voies d’accès, dossiers partagés et dossier de sortie | **Premier démarrage** : choix parmi 11 langues |

## Installation

**AppImage (toutes les distributions).** Télécharger `Videokonverter-Linux-v8.0.0-x86_64.AppImage` depuis la [dernière version](../../releases/latest), le rendre exécutable et le lancer :

```bash
chmod +x Videokonverter-Linux-v8.0.0-x86_64.AppImage
./Videokonverter-Linux-v8.0.0-x86_64.AppImage
```

**Debian, Ubuntu, Linux Mint et dérivées.** Télécharger `Videokonverter-Linux-v8.0.0-amd64.deb` et l’installer ; le programme apparaît ensuite dans le menu des applications :

```bash
sudo apt install ./Videokonverter-Linux-v8.0.0-amd64.deb
```

Au premier démarrage, choisir la langue. Le programme vérifie ensuite en quelques secondes quels encodeurs matériels fonctionnent réellement sur ce PC. On peut aussi [le compiler soi-même](#compiler-depuis-les-sources).

Configuration requise : distribution x86-64 avec glibc 2.28 ou plus récente et un bureau (X11 ou Wayland), par exemple Ubuntu 22.04, Debian 12, Linux Mint 21, Fedora ou openSUSE. Testé sous Ubuntu 24.04. Une carte graphique est facultative ; pour l’encodage matériel, il lui faut son pilote :

| Carte graphique | Interface | À installer depuis la distribution |
|---|---|---|
| NVIDIA | NVENC/NVDEC | le pilote propriétaire NVIDIA |
| AMD | VAAPI | `mesa-va-drivers` (Fedora : `mesa-va-drivers-freeworld` de RPM Fusion) |
| Intel | VAAPI ou Quick Sync | `intel-media-va-driver` (Fedora : `intel-media-driver`) |

Les paramètres, vos préréglages, la file d’attente et les journaux se trouvent dans `~/.config/Videokonverter`, les aperçus et fichiers temporaires dans `~/.cache/Videokonverter`.

## Utilisation

**Convertir.** Ajouter des fichiers ou des dossiers (boutons, menu « Fichier » ou glisser-déposer), choisir le format cible, cliquer sur « Convertir ». Sans dossier de sortie, le résultat est enregistré à côté du fichier source avec le suffixe `_konvertiert` (modifiable sous « Suffixe du nom de fichier »). Sous « Mode de travail », « Automatique (le plus rapide) » choisit pour chaque codec la voie la plus rapide : la carte graphique si elle sait encoder ce codec, sinon tous les cœurs du processeur.

**Montage vidéo.** Ajouter des clips, lire avec la barre d’espace, placer les points d’entrée et de sortie avec `I`/`O` ; `S` scinde à la tête de lecture, `X` coupe la plage marquée, `Suppr` supprime un segment. Les flèches avancent d’une image, avec Maj d’une seconde. Les segments peuvent être déplacés et tout peut être annulé, y compris « Vider le projet ». À l’export, « Réencoder (précis à l’image) » coupe exactement et ramène des clips différents à un format commun ; « Sans perte (copie du flux) » coupe sur les images clés sans aucune perte de qualité.

**File d’attente.** Chaque tâche affiche la progression, la vitesse (× temps réel), les images par seconde, la durée écoulée et restante, l’encodeur et la résolution. Les tâches peuvent être suspendues, reprises, annulées et réordonnées une par une ou toutes ensemble. Si « Démarrer immédiatement les nouvelles tâches » est désactivé, les nouvelles tâches attendent un clic sur « Démarrer ». En fermant la fenêtre, la file continue dans la zone de notification.

**Journal.** Chaque session écrit un fichier journal avec toutes les commandes FFmpeg, le matériel détecté et les causes des erreurs. Il reste sur votre PC ; le programme n’envoie rien. Le journal contient les chemins des fichiers traités : relisez-le avant de le partager, par exemple dans un rapport de bug.

## Accès à distance

L’application Android [Videokonverter Remote](https://github.com/MolNi1993/Videokonverter-Remote) fait du PC un serveur de conversion pour votre téléphone. Rien ne passe par un cloud : le téléphone communique directement avec votre PC.

1. Ouvrir *Accès à distance* à gauche, cocher *Activer l’accès à distance* et choisir *Afficher le code QR*.
2. Si ufw ou firewalld bloque l’accès, utiliser le bouton de la même page. Après saisie du mot de passe administrateur, il crée des règles pour le port du programme, limitées aux réseaux privés et à Tailscale.
3. Installer l’application sur le téléphone et scanner le code. Une seule fois suffit par téléphone.

| Voie | Quand | Prérequis |
|---|---|---|
| Wi-Fi/réseau domestique | téléphone et PC sur le même réseau | aucun |
| Tailscale | en déplacement, sans ouvrir de port sur le routeur | [Tailscale](https://tailscale.com) sur le PC et le téléphone, même compte |

L’accès à distance reste désactivé tant que vous ne l’activez pas. La connexion utilise TLS et l’application n’accepte que le certificat du code QR. Chaque téléphone reçoit sa propre clé, que vous pouvez supprimer à tout moment. Les téléphones associés ne voient que les dossiers partagés ; les originaux ne sont jamais modifiés ni supprimés. Si le programme reste dans la zone de notification, il continue de fonctionner fenêtre fermée. Détails et interface : [docs/REMOTE-ACCESS.md](docs/REMOTE-ACCESS.md) (en anglais).

## Formats et encodeurs

| Codec | Encodeur CPU | Encodeur GPU |
|---|---|---|
| H.264 | x264 | NVENC, AMF, QSV, VAAPI |
| HEVC | x265 | NVENC, AMF, QSV, VAAPI |
| AV1 | SVT-AV1 (par défaut), libaom, rav1e | NVENC (RTX 40 et plus récentes), AMF, QSV, VAAPI |
| APV | liboapv (toujours 10 bits 4:2:2) | – |
| VP9 | libvpx-vp9 | QSV, VAAPI |
| VP8 | libvpx | VAAPI |
| MPEG-4 Part 2 | mpeg4 | – |
| MPEG-2 | mpeg2video | QSV, VAAPI |
| WMV 8 | FFmpeg wmv2 | – |
| HE-AAC v1/v2 | Fraunhofer FDK AAC (`heaacenc`) | – |
| Autres codecs audio | FFmpeg (aac, libopus, libmp3lame, flac, pcm, libvorbis, ac3, eac3, alac, wmav2) | – |

Le profil ne propose que les combinaisons que le conteneur choisi peut stocker. Les profondeurs, nombres de canaux et fréquences qu’un format ne prend pas en charge ne sont pas proposés ou sont corrigés avec une remarque.

## Accélération matérielle

- **Détection :** au premier démarrage (et via « Aide → Détecter à nouveau le matériel »), le programme encode une minuscule image de test avec chaque encodeur matériel. Seul ce qui a réellement fonctionné est proposé, quels que soient la version du pilote, la génération de la carte ou les limites de sessions. Le résultat est mis en cache.
- **Chaîne entièrement GPU (NVIDIA) :** pour un fichier seul avec des filtres simples, le décodage (NVDEC), la mise à l’échelle (`scale_cuda`), la rotation (`transpose_cuda`) et l’encodage (NVENC) se font entièrement sur la carte graphique, sans passer par la mémoire vive.
- **VAAPI (AMD et Intel) :** les pilotes libres Mesa et iHD décodent et encodent sur la carte graphique ; la mise à l’échelle, le recadrage et l’assemblage se font entre-temps sur le CPU. S’il y a plusieurs cartes graphiques, le programme choisit celle qui a le plus d’encodeurs fonctionnels. Si AMF ou Quick Sync est installé et réussit le test, il est prioritaire.
- **Hybride :** sur une RTX 30, l’AV1 est décodé avec NVDEC et encodé avec SVT-AV1 sur tous les cœurs du processeur (Ampere sait décoder l’AV1, pas l’encoder).
- **Repli :** si un encodeur matériel échoue pendant une tâche, le programme la relance automatiquement sur le CPU et l’indique dans la tâche.

## Compiler depuis les sources

Prérequis : Node.js 22 ou plus récent, `curl`, `gcc` et `g++` (pour le programme auxiliaire HE-AAC).

```bash
npm install
npm run setup                       # FFmpeg 9.1 (BtbN) dans vendor/ffmpeg et heaacenc dans native/bin, avec contrôle SHA-256
node scripts/render-icon.js         # facultatif : régénérer l’icône
npm run dist                        # → dist/*.AppImage, dist/*.deb
npm start                           # lancement en développement
```

Pour les versions publiées, `heaacenc` est compilé avec `zig cc` pour glibc 2.28 afin de fonctionner aussi sur des distributions plus anciennes (voir [native/build.sh](native/build.sh)).

> **Important pour lancer depuis les sources :** le programme attend FFmpeg 9.x. Les versions plus anciennes, comme le FFmpeg 6.1 d’Ubuntu 24.04, traitent `-enc_time_base:v demux` différemment – « Fréquence d’images : Original » duplique alors un très grand nombre d’images. Les paquets fournissent FFmpeg 9.1 et ne sont pas concernés. `VK_BIN_DIR=<dossier>` permet d’indiquer un autre dossier FFmpeg.

## Structure du projet

```
src/main/          processus principal Electron
  main.js          fenêtre, menu, zone de notification, anti-veille, IPC
  cmdbuilder.js    construit les chaînes FFmpeg/programmes auxiliaires (cœur de la conversion)
  queue.js         file d’attente, progression, pause, watchdog, repli CPU
  caps.js          détection du matériel/des encodeurs par encodage de test
  probe.js         analyse FFprobe, parcours des dossiers
  tools.js         proxys d’aperçu, miniatures de la timeline, autotest des encodeurs
  settings.js      paramètres
  edition.js       nom et liens du programme
  autostart.js     démarrage à l’ouverture de session
  power.js         veille et arrêt
  remote/          accès à distance : serveur, association, dossiers partagés, règles de pare-feu
  logger.js        journal de débogage
src/renderer/      interface (HTML/CSS/JavaScript sans framework, police Barlow)
src/shared/        définitions des codecs/conteneurs (formats.js), traductions (i18n/*.js)
native/            programme auxiliaire (C)
  heaacenc.c       HE-AAC v1/v2 via libfdk-aac
build-assets/      icône dans toutes les tailles pour les paquets
resources/         icônes du programme
scripts/           téléchargement de FFmpeg, création des paquets, icône
licenses/          textes de licence installés avec le programme
test/              tests automatisés
docs/              notes techniques, captures d’écran
```

Environ 7 000 lignes de JavaScript, CSS et C (sans les traductions), aucune dépendance d’exécution hormis Electron.

## Détails techniques

En bref – toutes les décisions sont expliquées en détail dans [docs/TECHNIK.md](docs/TECHNIK.md) (en allemand).

- **Un plan par tâche.** `cmdbuilder.js` transforme la source (données FFprobe), le profil et le matériel détecté en un plan d’une ou plusieurs étapes : FFmpeg seul, ou FFmpeg → `heaacenc` (HE-AAC) → FFmpeg (multiplexage). Chaque commande figure intégralement dans le journal.
- **Fréquences d’images variables.** Avec « Fréquence d’images : Original », l’encodeur conserve la base de temps de la source (`-enc_time_base:v demux`) : aucune image n’est perdue. MPEG-4 Part 2 reçoit une base de temps valide (plus grand diviseur ≤ 65535, p. ex. 1/45000 pour les sources TS). x265 et SVT-AV1 reçoivent la fréquence moyenne réelle comme indication pour la régulation du débit.
- **Valeur de qualité 0 = sans perte.** x264 choisit alors lui-même le profil High 4:4:4 Predictive ; SVT-AV1, libaom et VP9 fonctionnent en vrai mode sans perte avec les réglages qui donnent des résultats identiques au bit près (SVT-AV1 en 10 bits uniquement avec des images clés). L’interface indique si le résultat est identique au bit près.
- **Débit constant.** x264 avec données de remplissage (`filler=1`, `nal-hrd=cbr` en TS), NVENC `-cbr_padding 1`, AMF `-filler_data 1`. Les encodeurs sans données de remplissage traitent le CBR comme un plafond ; l’interface le signale.
- **Dispositions de canaux.** Au lieu de `-ac` (qui impose toujours la disposition par défaut de FFmpeg), chaque encodeur reçoit une disposition qu’il prend en charge. « Auto » conserve la disposition de la source ou choisit la plus petite disposition prise en charge sans perte de canal. Chaque changement apparaît dans les détails de la tâche, p. ex. « 7.1 → 5.1 ».
- **Threads.** Les encodeurs ne reçoivent que des nombres de threads qu’ils savent gérer (x264/x265 choisissent eux-mêmes, APV ≤ 32, VP8/MPEG ≤ 16).
- **Pause et arrière-plan.** La pause arrête les processus FFmpeg avec `SIGSTOP` ; `SIGCONT` les reprend au même endroit. Aucun processus ne subsiste à la fermeture du programme, même à la fin de la session. Un watchdog détecte les processus bloqués et les sorties restées ouvertes.
- **Rotation.** Les vidéos de téléphone en portrait avec indicateur de rotation sont tournées correctement, par le CPU comme par le GPU.

## Tests

```bash
node test/run-tests.js              # 97 conversions réelles : toutes les paires codec/conteneur, coupe, assemblage, HE-AAC …
node test/check-i18n.js             # complétude des 11 langues
node test/remote-test.js            # interface de l’accès à distance : association, envois, conversion, protection
xvfb-run node test/ui-remote.js     # choix de la langue et page « Accès à distance » dans la vraie fenêtre
node test/linux-test.js             # cartes graphiques, démarrage à l’ouverture de session, réseau, priorité, pause, fermeture propre
xvfb-run node test/ui-linux.js      # pare-feu, démarrage à l’ouverture de session, arrêt avec compte à rebours ; aucune connexion à Internet
node test/gpu-args-test.js <vidéo>  # vérifier les commandes NVENC et VAAPI avec l’analyseur de FFmpeg
node test/regression-f010-channels.js [<source 7.1>]   # tous les encodeurs audio × dispositions mono…7.1 × choix des canaux
xvfb-run node test/ui-hints-v7.js   # remarques et choix des canaux dans la vraie interface
xvfb-run node test/ui-quality0.js   # remarques pour la valeur de qualité 0
xvfb-run node test/ui-screens.js    # démarrer l’interface et prendre des captures
```

`run-tests.js` crée lui-même tous les médias de test avec FFmpeg. Les tests utilisent FFmpeg depuis le `vendor/ffmpeg` ou `VK_BIN_DIR` ; les résultats valent pour FFmpeg 9.

Les tests de régression `regression-f001-f002.js` à `regression-f008-cbr.js` ainsi que `ui-v7.js` et `ui-progress-f001.js` vérifient des bugs corrigés (voir le [journal des modifications](CHANGELOG.md)). Ils attendent en argument les fichiers de référence des rapports de bug d’origine ; ces fichiers ne font pas partie du dépôt. On peut toutefois les lancer avec ses propres vidéos du même type (p. ex. un enregistrement VFR, une source 10 bits, une référence de 60 secondes).

## Limitations connues

- **Arabe et ourdou :** à cause de l’affichage de droite à gauche, les résolutions et unités de la liste des fichiers apparaissent dans le mauvais ordre (p. ex. « 1080×1920 » au lieu de « 1920×1080 », « MB 232.6 »).
- **libaom en 10 bits :** la valeur de qualité 0 n’est pas toujours identique au bit près. L’interface avertit et recommande SVT-AV1 (l’encodeur AV1 par défaut) ou le 8 bits.
- **CBR sans données de remplissage :** SVT-AV1, VP8, VP9, WMV 8, libaom, rav1e et APV ne respectent un débit constant que comme plafond.
- **Cartes graphiques :** les chemins GPU de cette édition (NVENC, VAAPI, AMF, QSV) ont été vérifiés avec l’analyseur de FFmpeg, mais pas encore sur de vraies cartes graphiques sous Linux. Seuls les encodeurs qui réussissent l’encodage de test sont proposés ; si l’un d’eux échoue pendant une tâche, celle-ci est relancée sur le CPU. Vos retours sont les bienvenus.
- **La coupe sans perte** se fait sur les images clés ; pour des coupes précises à l’image, choisir « Réencoder ».
- **Les sous-titres** ne sont repris que dans le MKV (les autres conteneurs ne prennent pas en charge tous les formats de sous-titres).
- **HE-AAC à partir de sources mono :** à cause de la signalisation implicite SBR/PS (nécessaire pour l’ADTS), certains décodeurs, dont FFmpeg, annoncent le fichier en stéréo ; le contenu reste mono.
- **Accès à distance :** le PC doit être allumé et actif (un réglage empêche la mise en veille). Un autre VPN sur le PC ou le téléphone peut bloquer la connexion.
- **Pas d’encodage en VC-1 et WMV 9 :** ces encodeurs n’existent que dans Windows. Le programme sait lire ces fichiers et propose WMV 8 comme format cible.
- **Zone de notification :** GNOME n’y affiche pas d’icônes sans l’extension « AppIndicator and KStatusNotifierItem Support » (incluse dans Ubuntu). Le programme continue malgré tout ; le relancer ouvre la fenêtre.

## Versions

Le numéro de version suit l’édition Windows ayant les mêmes fonctions : Linux 8.0.0 correspond à Windows 8.0.0. C’est la première version Linux. Les nouvelles versions remplacent la précédente et conservent les paramètres.

Toutes les modifications figurent dans le [journal des modifications](CHANGELOG.md) (en anglais).

## Licence

Videokonverter est distribué sous la **GNU General Public License v3.0 ou ultérieure** ([LICENSE](LICENSE)).

Composants tiers inclus (textes de licence dans [licenses/](licenses/)) :

| Composant | Licence |
|---|---|
| FFmpeg 9.1 (BtbN, linux64-gpl-shared, avec x264, x265, SVT-AV1, libvpx, libaom, rav1e, libopus, libvorbis, LAME, liboapv et d’autres) | GPL-3.0 |
| Fraunhofer FDK AAC (utilisé uniquement par `heaacenc`) | licence Fraunhofer FDK AAC, sans droits de brevet |
| `heaacenc` (programme auxiliaire maison, `native/heaacenc.c`) | MIT, car la licence FDK AAC ne peut pas être combinée avec la GPL |
| Electron / Chromium | MIT et licences Chromium |
| Police Barlow | SIL Open Font License 1.1 |
| qrcode-generator (code QR d’association) | MIT |

Les pilotes pour l’encodage matériel font partie de la distribution et ne sont pas inclus.
