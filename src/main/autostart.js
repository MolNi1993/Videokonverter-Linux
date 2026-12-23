'use strict';
/* Start at login: a desktop entry in the autostart folder of the user (XDG Autostart, all common desktops). */
const fs = require('fs');
const os = require('os');
const path = require('path');

/** Value for "Exec=" (Desktop Entry Specification: quoted, with \ " ` $ escaped, % doubled). */
const quote = (p) => `"${String(p).replace(/[\\"`$]/g, '\\$&').replace(/\\/g, '\\\\').replace(/%/g, '%%')}"`;

function file(name, env = process.env) {
  return path.join(env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'autostart', name);
}

function isOn(name, env) {
  try { return !/^\s*(Hidden\s*=\s*true|X-GNOME-Autostart-enabled\s*=\s*false)/mi.test(fs.readFileSync(file(name, env), 'utf8')); } catch (_) { return false; }
}

/** exe: the AppImage file itself or the installed program */
function set(on, { name, title, exe, icon }, env) {
  const f = file(name, env);
  if (!on) { fs.rmSync(f, { force: true }); return; }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, ['[Desktop Entry]', 'Type=Application', `Name=${title}`, `Exec=${quote(exe)} --tray`, `Icon=${icon}`, 'Terminal=false', 'X-GNOME-Autostart-enabled=true', ''].join('\n'), 'utf8');
}

module.exports = { isOn, set, file, quote };
