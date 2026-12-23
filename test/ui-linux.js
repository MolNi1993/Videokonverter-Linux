'use strict';
/*
 * Linux functions in the real window with stand-ins for the tools of the system: firewall (firewall-cmd, pkexec), start at
 * login, shutdown with countdown and its cancellation, sleep. Also: the program does not contact the internet.   xvfb-run node test/ui-linux.js
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const launch = require('./launch');
const { resolveAll } = require('../src/main/bins');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${JSON.stringify(detail)}`}`); };

(async () => {
  const W = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-uil-'));
  const bin = path.join(W, 'bin');
  fs.mkdirSync(bin);
  const tool = (name, body) => fs.writeFileSync(path.join(bin, name), `#!/bin/sh\necho "${name} $*" >> "${W}/calls"\n${body}\n`, { mode: 0o755 });
  tool('firewall-cmd', `case "$*" in --state) echo running;; --list-rich-rules) cat "${W}/rules" 2>/dev/null;; --list-ports) echo 22/tcp;; --add-rich-rule=*) echo "$*" | sed "s/^--add-rich-rule=//" >> "${W}/rules";; esac`);
  tool('pkexec', 'exec "$@"');
  tool('systemctl', 'exit 0');
  const calls = () => { try { return fs.readFileSync(path.join(W, 'calls'), 'utf8'); } catch (_) { return ''; } };
  const video = path.join(W, 'clip.mp4');
  execFileSync(resolveAll().ffmpeg, ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=320x240:r=25:d=1', '-c:v', 'libx264', '-preset', 'ultrafast', video]);
  const env = { PATH: `${bin}:${process.env.PATH}`, XDG_CONFIG_HOME: path.join(W, 'config'), XDG_CACHE_HOME: path.join(W, 'cache') };
  fs.mkdirSync(path.join(env.XDG_CONFIG_HOME, 'Videokonverter'), { recursive: true });
  fs.writeFileSync(path.join(env.XDG_CONFIG_HOME, 'Videokonverter', 'settings.json'), JSON.stringify({ language: 'en', languageChosen: true, theme: 'dark' }));
  const netlog = path.join(W, 'net.json');
  const app = await launch([`--log-net-log=${netlog}`], env);
  const win = await app.firstWindow();
  await sleep(2500);

  // firewall
  await win.click('button[data-page="remote"]');
  await sleep(800);
  const text = () => win.evaluate(() => document.querySelector('#remoteGrid').innerText);
  check('active firewall without rules: hint and button', /Allow through the firewall/.test(await text()) && /administrator rights/.test(await text()), await text());
  if (process.argv[2]) await win.screenshot({ path: process.argv[2] });
  await win.click('text=Allow through the firewall');
  await sleep(1500);
  check('rules are created and recognised', /The firewall allows your own network/.test(await text()) && fs.readFileSync(path.join(W, 'rules'), 'utf8').trim().split('\n').length === 4 && /--permanent --add-rich-rule/.test(calls()), [await text(), calls()]);

  // start at login
  const entry = path.join(env.XDG_CONFIG_HOME, 'autostart', 'videokonverter.desktop');
  await win.click('text=Start at login');
  await sleep(500);
  check('start at login: on', fs.existsSync(entry) && /^Exec=".+" --tray$/m.test(fs.readFileSync(entry, 'utf8')), fs.existsSync(entry) && fs.readFileSync(entry, 'utf8'));
  await win.click('text=Start at login');
  await sleep(500);
  check('start at login: off', !fs.existsSync(entry));

  // settings page
  await win.click('button[data-page="settings"]');
  await sleep(500);
  const page = await win.evaluate(() => document.querySelector('#settingsGrid').innerText);
  check('settings: VAAPI instead of Windows interfaces', /VAAPI/.test(page) && !/Windows|D3D11|Media Foundation|EcoQoS|maximum speed/i.test(page), page);

  // countdown: the message box is answered by the test, time runs faster in the main process
  await app.evaluate(({ dialog }) => {
    globalThis.boxes = [];
    dialog.showMessageBox = (o) => new Promise((resolve) => { globalThis.boxes.push({ o, resolve }); });
    const real = setTimeout;
    globalThis.setTimeout = (fn, ms, ...a) => real(fn, ms === 60000 ? 3000 : ms === 5000 ? 200 : ms, ...a);
  });
  const convert = async (after) => {
    await win.evaluate(async ([a, f]) => { await window.vk.setSettings({ afterQueue: a, notify: false }); const p = await window.vk.probe(f); await window.vk.addConvert([{ path: f, probe: p.info }], { container: 'mkv', vcodec: 'mpeg4', acodec: 'none' }, { collision: 'rename', suffix: '_x' }); }, [after, video]);
    await sleep(2000);
  };
  await convert('shutdown');
  const msg = await app.evaluate(() => globalThis.boxes.map((b) => [b.o.message, b.o.buttons.join()]));
  check('shutdown asks first', msg.length === 1 && /shut down in 60 seconds/.test(msg[0][0]) && msg[0][1] === 'Cancel', msg);
  await app.evaluate(() => globalThis.boxes[0].resolve({ response: 0 }));
  await sleep(3500);
  check('"Cancel" stops the shutdown', !/systemctl/.test(calls()), calls());
  await convert('shutdown');
  await sleep(3000);
  check('without an answer the PC shuts down', /systemctl poweroff/.test(calls()), calls());
  await convert('sleep');
  await sleep(800);
  check('sleep', /systemctl suspend/.test(calls()), calls());
  check('temporary files: own cache folder, empty afterwards', fs.readdirSync(path.join(env.XDG_CACHE_HOME, 'Videokonverter', 'tmp')).length === 0);

  await app.evaluate(({ app: a }) => a.exit(0)).catch(() => {});
  await sleep(1000);
  const net = fs.readFileSync(netlog, 'utf8');
  const urls = [...new Set((net.match(/"url":"(https?|wss?):[^"]+"/g) || []))];
  check('no connection to the internet', net.length > 1000 && urls.length === 0, urls);
  fs.rmSync(W, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  console.log(bad ? `${bad} failed` : 'all passed');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
