'use strict';
/*
 * Firewall rules for remote access (ufw and firewalld). They admit the private address ranges and Tailscale only, never
 * the internet, exactly like the server itself (see netinfo.js). Linux firewalls know ports, not programs: the rules
 * belong to the port chosen on the page "Remote access".
 */
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const log = require('../logger');

const NETS = ['192.168.0.0/16', '10.0.0.0/8', '172.16.0.0/12', '100.64.0.0/10'];
const COMMENT = 'Videokonverter remote access';

const run = (cmd, args, timeout = 15000) => new Promise((resolve) => {
  execFile(cmd, args, { timeout, env: Object.assign({}, process.env, { LC_ALL: 'C' }) }, (err, out, se) => resolve({ ok: !err, out: String(out || ''), err: String(se || (err && err.message) || '') }));
});

/** 'ufw' | 'firewalld' | null = no active firewall that this program knows */
async function active() {
  try { if (/^\s*ENABLED\s*=\s*yes/mi.test(fs.readFileSync('/etc/ufw/ufw.conf', 'utf8'))) return 'ufw'; } catch (_) { /* no ufw */ }
  const r = await run('firewall-cmd', ['--state']);
  return r.ok && /running/.test(r.out) ? 'firewalld' : null;
}

/** Shell script that runs with administrator rights. The port is a checked number, everything else is constant. */
function script(kind, port, oldPort) {
  const p = Number(port), o = Number(oldPort);
  if (!Number.isInteger(p) || p < 1024 || p > 65535) throw new Error('bad port');
  const old = Number.isInteger(o) && o >= 1024 && o <= 65535 && o !== p ? o : 0;
  const rich = (net, n) => `rule family="ipv4" source address="${net}" port port="${n}" protocol="tcp" accept`;
  const lines = ['set -e'];
  for (const net of NETS) {
    if (kind === 'ufw') {
      if (old) lines.push(`ufw delete allow proto tcp from ${net} to any port ${old} || true`);
      lines.push(`ufw allow proto tcp from ${net} to any port ${p} comment '${COMMENT}'`);
    } else {
      // permanent and at once; a complete reload would drop temporary rules of other programs
      for (const perm of ['--permanent ', '']) {
        if (old) lines.push(`firewall-cmd ${perm}--remove-rich-rule='${rich(net, old)}' || true`);
        lines.push(`firewall-cmd ${perm}--add-rich-rule='${rich(net, p)}'`);
      }
    }
  }
  return lines.join('\n');
}

const stateFile = (dir) => path.join(dir, 'remote', 'firewall.json');
function remembered(dir) { try { return JSON.parse(fs.readFileSync(stateFile(dir), 'utf8')); } catch (_) { return {}; } }

/**
 * true = rules for this port exist, false = a firewall is active without them, null = no active firewall found.
 * The rules of ufw can only be read by root, so the program remembers what it has set up; firewalld is asked.
 */
async function ready(port, dir) {
  const kind = await active();
  if (!kind) return null;
  if (kind === 'firewalld') {
    const p = Number(port);
    const list = await run('firewall-cmd', ['--list-rich-rules']);
    if (list.ok && NETS.every((n) => list.out.split('\n').some((l) => l.includes(`address="${n}"`) && l.includes(`port="${p}"`) && /accept/.test(l)))) return true;
    const ports = await run('firewall-cmd', ['--list-ports']); // e.g. "1025-65535/tcp" on Fedora Workstation
    return ports.ok && ports.out.split(/\s+/).some((x) => { const m = /^(\d+)(?:-(\d+))?\/tcp$/.exec(x); return !!m && p >= Number(m[1]) && p <= Number(m[2] || m[1]); });
  }
  const r = remembered(dir);
  return r.kind === kind && r.port === Number(port);
}

/** Creates the rules with administrator rights; the desktop asks the user for the password (polkit). */
async function open(port, dir) {
  const kind = await active();
  if (!kind) return null;
  const before = remembered(dir);
  const r = await run('pkexec', ['/bin/sh', '-c', script(kind, port, before.kind === kind ? before.port : 0)], 180000);
  if (r.ok) {
    try {
      fs.mkdirSync(path.dirname(stateFile(dir)), { recursive: true });
      fs.writeFileSync(stateFile(dir), JSON.stringify({ kind, port: Number(port) }), 'utf8');
    } catch (_) { /* only the hint on the page is affected */ }
  }
  log.info(`Fernzugriff: Firewall-Regeln (${kind}, Port ${port}) ${r.ok ? 'eingerichtet' : `nicht eingerichtet: ${r.err.trim().slice(0, 300)}`}`);
  return r.ok;
}

module.exports = { ready, open, active, script, NETS };
