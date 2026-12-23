'use strict';
/* Sleep and shutdown through systemd or elogind. Both only need the rights of the user who is logged in at the PC. */
const { execFile } = require('child_process');
const log = require('./logger');

function request(verb) {
  const attempt = (tools) => {
    const tool = tools.shift();
    if (!tool) { log.error(`Aktion nach Abschluss fehlgeschlagen: ${verb}`); return; }
    execFile(tool, [verb], { timeout: 60000 }, (err, _out, se) => {
      if (!err) return;
      log.warn(`${tool} ${verb}: ${String(se || err.message).trim()}`);
      attempt(tools);
    });
  };
  attempt(['systemctl', 'loginctl']);
}

module.exports = { suspend: () => request('suspend'), poweroff: () => request('poweroff') };
