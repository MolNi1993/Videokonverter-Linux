'use strict';
/*
 * Builds the Linux packages (x64):   npm run dist [-- appimage deb]
 * Before that: npm run setup   (FFmpeg into vendor/ffmpeg, heaacenc into native/bin)
 */
const fs = require('fs');
const path = require('path');
const builder = require('electron-builder');
const edition = require('../src/main/edition');

const root = path.join(__dirname, '..');
const missing = ['vendor/ffmpeg/bin/ffmpeg', 'vendor/ffmpeg/bin/ffprobe', 'vendor/ffmpeg/lib/libavcodec.so.63', 'native/bin/heaacenc'].filter((f) => !fs.existsSync(path.join(root, f)));
if (missing.length) {
  console.error(`Missing files:\n  ${missing.join('\n  ')}\nRun "npm run setup" first.`);
  process.exit(1);
}

const comment = {
  de: 'Videos und Audio konvertieren und schneiden', fr: 'Convertir et monter des vidéos et de l’audio', es: 'Convertir y editar vídeo y audio',
  pt: 'Converter e editar vídeo e áudio', ru: 'Конвертация и монтаж видео и аудио', zh_CN: '转换和剪辑视频与音频', hi: 'वीडियो और ऑडियो बदलें और काटें',
  ar: 'تحويل الفيديو والصوت وتحريرهما', bn: 'ভিডিও ও অডিও রূপান্তর এবং সম্পাদনা', ur: 'ویڈیو اور آڈیو تبدیل کریں اور کاٹیں'
};
const config = {
  appId: 'app.videokonverter',
  productName: edition.name,
  copyright: '© 2026 Videokonverter-Projekt',
  directories: { output: 'dist', buildResources: 'build-assets' },
  files: ['package.json', 'src/**/*', 'resources/icon.png', 'resources/tray.png', '!node_modules/qrcode-generator/{experiment,test}', '!node_modules/qrcode-generator/dist/*_{SJIS,UTF8}.*', '!**/*.map'],
  extraResources: [
    { from: 'vendor/ffmpeg/bin', to: 'bin' },
    { from: 'vendor/ffmpeg/lib', to: 'lib' },
    { from: 'native/bin', to: 'bin' },
    { from: 'licenses', to: 'licenses' }
  ],
  electronLanguages: ['en-US', 'de', 'zh-CN', 'hi', 'es', 'fr', 'ar', 'bn', 'pt-PT', 'pt-BR', 'ru', 'ur'],
  asar: true,
  publish: null,
  toolsets: { appimage: '1.0.3' }, // AppImage runtime without libfuse2; checks by itself whether the sandbox works
  linux: {
    executableName: 'videokonverter',
    icon: 'build-assets/icons',
    category: 'AudioVideo;Video;AudioVideoEditing',
    synopsis: 'Video and audio converter with a video editor',
    description: 'Convert and edit video and audio', // also the comment in the application menu
    maintainer: 'Videokonverter-Projekt <noreply@users.noreply.github.com>',
    vendor: 'Videokonverter-Projekt',
    syncDesktopName: true,
    desktop: {
      entry: Object.assign({
        Name: edition.name, GenericName: 'Video Converter', Keywords: 'video;audio;convert;transcode;ffmpeg;cut;join;', StartupNotify: 'true'
      }, ...Object.entries(comment).map(([l, v]) => ({ [`Comment[${l}]`]: v })))
    }
  },
  appImage: { artifactName: 'Videokonverter-Linux-v${version}-x86_64.AppImage' },
  deb: {
    artifactName: 'Videokonverter-Linux-v${version}-amd64.deb',
    packageCategory: 'video',
    priority: 'optional',
    compression: 'xz',
    recommends: ['libayatana-appindicator3-1 | libappindicator3-1', 'libva2', 'libva-drm2', 'va-driver-all | mesa-va-drivers | intel-media-va-driver', 'pciutils', 'pkexec | policykit-1'],
    fpm: [`${path.join(root, 'licenses', 'THIRD-PARTY-NOTICES.txt')}=/usr/share/doc/videokonverter/copyright`]
  }
};

const targets = process.argv.slice(2);
builder.build({ targets: builder.Platform.LINUX.createTarget(targets.length ? targets : ['appimage', 'deb'], builder.Arch.x64), projectDir: root, publish: 'never', config })
  .then((files) => console.log(`\nDone:\n  ${files.join('\n  ')}`))
  .catch((e) => { console.error(e); process.exit(1); });
