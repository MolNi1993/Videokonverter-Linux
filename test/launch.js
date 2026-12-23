'use strict';
/*
 * Starts the program for the interface tests (Playwright). VK_APP=<file> tests an installed version instead of the source
 * tree, e.g. VK_APP=/opt/Videokonverter/videokonverter or the AppImage. Without XDG_CONFIG_HOME in env the program gets
 * fresh settings (German, language already chosen), so the settings of the user are never touched.
 */
const { _electron: electron } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

function freshConfig() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-ui-cfg-'));
  fs.mkdirSync(path.join(dir, 'Videokonverter'));
  fs.writeFileSync(path.join(dir, 'Videokonverter', 'settings.json'), JSON.stringify({ language: 'de', languageChosen: true }));
  return dir;
}

module.exports = (args = [], env = {}) => electron.launch({
  executablePath: process.env.VK_APP || require('electron'),
  args: ['--no-sandbox', ...(process.env.VK_APP ? [] : [path.join(__dirname, '..')]), ...args],
  env: Object.assign({}, process.env, env.XDG_CONFIG_HOME ? {} : { XDG_CONFIG_HOME: freshConfig() }, env)
});
