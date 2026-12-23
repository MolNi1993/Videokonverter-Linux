'use strict';
/*
 * Downloads the FFmpeg build for Linux x64 (BtbN/FFmpeg-Builds, "linux64-gpl-shared") into vendor/ffmpeg and checks its
 * SHA-256 sum. The version is pinned so that every build of the program contains the same FFmpeg.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const TAG = 'autobuild-2026-11-30-12-45'; // builds from the end of a month are kept for two years
const FILE = 'ffmpeg-n9.1-7-gb19b76de55-linux64-gpl-shared-9.1.tar.xz';
const SHA256 = '85073619134aceab23f39b27e60fc7fed27a59e15b40ad12555b172bf4b595a5';
const URL = `https://github.com/BtbN/FFmpeg-Builds/releases/download/${TAG}/${FILE}`;

const root = path.join(__dirname, '..');
const dlDir = path.join(root, 'vendor', 'download');
const file = path.join(dlDir, FILE);
const sum = () => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

fs.mkdirSync(dlDir, { recursive: true });
if (!fs.existsSync(file) || sum() !== SHA256) {
  console.log('Downloading', URL);
  execFileSync('curl', ['-fL', '--retry', '3', '-o', file, URL], { stdio: 'inherit' });
}
if (sum() !== SHA256) { console.error(`Wrong SHA-256 sum: ${sum()}`); process.exit(1); }

const tmp = path.join(dlDir, 'x');
const dest = path.join(root, 'vendor', 'ffmpeg');
fs.rmSync(tmp, { recursive: true, force: true });
fs.rmSync(dest, { recursive: true, force: true });
for (const d of [tmp, path.join(dest, 'bin'), path.join(dest, 'lib')]) fs.mkdirSync(d, { recursive: true });
execFileSync('tar', ['-xJf', file, '-C', tmp, '--strip-components=1'], { stdio: 'inherit' });
for (const f of ['ffmpeg', 'ffprobe']) fs.copyFileSync(path.join(tmp, 'bin', f), path.join(dest, 'bin', f));
// the programs look for ../lib/libavcodec.so.63 and so on: one real file per library instead of a chain of links
for (const f of fs.readdirSync(path.join(tmp, 'lib'))) if (/\.so\.\d+$/.test(f)) fs.copyFileSync(path.join(tmp, 'lib', f), path.join(dest, 'lib', f));
fs.copyFileSync(path.join(tmp, 'LICENSE.txt'), path.join(dest, 'LICENSE.txt'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(execFileSync(path.join(dest, 'bin', 'ffmpeg'), ['-version']).toString().split('\n')[0]);
