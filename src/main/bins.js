'use strict';
/* Locates the bundled tools (FFmpeg, FFprobe and heaacenc). */
const fs = require('fs');
const path = require('path');

function candidates(name) {
  const root = path.join(__dirname, '..', '..');
  const list = [];
  if (process.env.VK_BIN_DIR) list.push(path.join(process.env.VK_BIN_DIR, name));
  if (process.resourcesPath) list.push(path.join(process.resourcesPath, 'bin', name)); // installed program
  list.push(path.join(root, 'vendor', 'ffmpeg', 'bin', name), path.join(root, 'native', 'bin', name)); // source tree
  return list;
}

function find(name) {
  for (const c of candidates(name)) {
    try { fs.accessSync(c, fs.constants.X_OK); if (fs.statSync(c).isFile()) return c; } catch (_) { /* next */ }
  }
  return null;
}

function resolveAll() {
  const ff = find('ffmpeg');
  return {
    ffmpeg: ff || 'ffmpeg',            // otherwise the one from PATH
    ffprobe: find('ffprobe') || 'ffprobe',
    bundledFfmpeg: !!ff,
    heaacenc: find('heaacenc')
  };
}

module.exports = { resolveAll };
