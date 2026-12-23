'use strict';
/*
 * What is special about Linux: graphics cards from sysfs, driver names, start at login, network interfaces, hidden
 * folders, priority, pausing, and no process left behind when the program ends.   node test/linux-test.js
 */
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const autostart = require('../src/main/autostart');
const caps = require('../src/main/caps');
const log = require('../src/main/logger');
const netinfo = require('../src/main/remote/netinfo');
const queue = require('../src/main/queue');
const F = require('../src/shared/formats');
const { probe, scanFolder } = require('../src/main/probe');
const { resolveAll } = require('../src/main/bins');

const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-linux-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, info) => { if (!ok) failed++; console.log(`${ok ? '  ok  ' : 'FAIL  '}${name}${ok ? '' : `  → ${JSON.stringify(info)}`}`); };
const stat = (pid) => { const s = fs.readFileSync(`/proc/${pid}/stat`, 'utf8'); const f = s.slice(s.lastIndexOf(')') + 2).split(' '); return { state: f[0], nice: Number(f[16]) }; };
const alive = (pid) => { try { return stat(pid).state !== 'Z'; } catch (_) { return false; } };

(async () => {
  log.init(path.join(WORK, 'logs'));

  // graphics cards
  const drm = path.join(WORK, 'drm');
  for (const [n, vendor, slot] of [['renderD128', '0x8086', '0000:00:02.0'], ['renderD129', '0x10de', '0000:01:00.0']]) {
    fs.mkdirSync(path.join(WORK, 'pci', slot), { recursive: true });
    fs.writeFileSync(path.join(WORK, 'pci', slot, 'vendor'), `${vendor}\n`);
    fs.mkdirSync(path.join(drm, n), { recursive: true });
    fs.symlinkSync(path.join(WORK, 'pci', slot), path.join(drm, n, 'device'));
  }
  const nodes = caps.renderNodes(drm);
  check('render nodes', nodes.length === 2 && nodes[0].vendor === 'Intel' && nodes[1].vendor === 'NVIDIA' && nodes[1].slot === '0000:01:00.0' && caps.renderNodes('/nothing').length === 0, nodes);
  const names = [
    [caps.lspciName('00:02.0 VGA compatible controller: Intel Corporation AlderLake-S GT1 [UHD Graphics 730] (rev 0c)', 'Intel'), 'Intel UHD Graphics 730'],
    [caps.lspciName('03:00.0 VGA compatible controller: Advanced Micro Devices, Inc. [AMD/ATI] Navi 22 [Radeon RX 6700 XT] (rev c1)', 'AMD'), 'AMD Radeon RX 6700 XT'],
    [caps.vaapiName('Mesa Gallium driver 25.2.1 for AMD Radeon RX 7800 XT (radeonsi, navi32, LLVM 20.1.8, DRM 3.61, 6.12)').name, 'AMD Radeon RX 7800 XT'],
    [caps.vaapiName('Intel iHD driver for Intel(R) Gen Graphics - 25.3.0 ()').driver, 'iHD 25.3.0']
  ];
  check('names of cards and drivers', names.every(([a, b]) => a === b), names);

  // start at login
  const env = { XDG_CONFIG_HOME: path.join(WORK, 'config') };
  const entry = { name: 'videokonverter.desktop', title: 'Videokonverter', exe: '/home/a b/$x/100% "V".AppImage', icon: 'videokonverter' };
  check('off at first', !autostart.isOn(entry.name, env));
  autostart.set(true, entry, env);
  const text = fs.readFileSync(autostart.file(entry.name, env), 'utf8');
  check('desktop entry', autostart.isOn(entry.name, env) && text.includes('Exec="/home/a b/\\\\$x/100%% \\\\"V\\\\".AppImage" --tray\n'), text);
  if (spawnSync('desktop-file-validate', ['--version']).status === 0) check('desktop-file-validate', spawnSync('desktop-file-validate', [autostart.file(entry.name, env)]).status === 0);
  autostart.set(false, entry, env);
  check('off again', !fs.existsSync(autostart.file(entry.name, env)));

  // network
  const real = os.networkInterfaces;
  os.networkInterfaces = () => ({
    docker0: [{ family: 'IPv4', address: '172.17.0.1', cidr: '172.17.0.1/16' }], virbr0: [{ family: 'IPv4', address: '192.168.122.1', cidr: '192.168.122.1/24' }],
    wlp3s0: [{ family: 'IPv4', address: '192.168.1.23', cidr: '192.168.1.23/24' }], tailscale0: [{ family: 'IPv4', address: '100.101.102.103', cidr: '100.101.102.103/32' }]
  });
  const adr = await netinfo.addresses();
  os.networkInterfaces = real;
  check('bridges of containers are not offered to the phone', adr.lan.join() === '192.168.1.23' && adr.tailscale.join() === '100.101.102.103', adr);

  // folders
  for (const f of ['a.mp4', 'sub/b.mkv', '.Trash-1000/files/c.mp4', '.hidden.mp4', 'lost+found/d.mp4', 'back\\slash.mp4']) { fs.mkdirSync(path.dirname(path.join(WORK, 'media', f)), { recursive: true }); fs.writeFileSync(path.join(WORK, 'media', f), ''); }
  const found = scanFolder(path.join(WORK, 'media'), true).map((f) => path.relative(path.join(WORK, 'media'), f)).sort();
  check('hidden folders and the trash are skipped', found.join('|') === ['a.mp4', 'back\\slash.mp4', 'sub/b.mkv'].join('|'), found);

  // queue
  const bins = resolveAll();
  const src = path.join(WORK, 'Quelle: „ä“ \'1\' 100% #?.mp4');
  execFileSync(bins.ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=1920x1080:r=30:d=40', '-c:v', 'libx264', '-preset', 'ultrafast', `file:${src}`]);
  const c = await caps.detect(bins);
  queue.init({ dataDir: WORK, bins, caps: () => c, settings: () => ({ parallelJobs: 1, priority: 'below', gpuFallback: true }), tmpRoot: () => path.join(WORK, 'tmp') });
  const info = await probe(bins.ffprobe, src);
  const add = () => queue.add({ kind: 'convert', name: 'x', input: { path: src, probe: info }, profile: F.normalizeProfile({ container: 'mkv', vcodec: 'hevc', acodec: 'none', speed: 'quality' }), output: path.join(WORK, 'out', 'Ziel „ä“.mkv'), collision: 'rename' });
  const job = add();
  await sleep(2500);
  const rt = queue.running.get(job.id);
  const pid = [...rt.procs][0].pid;
  check('lower priority', stat(pid).nice === os.constants.priority.PRIORITY_BELOW_NORMAL, stat(pid));
  queue.pauseJob(job.id, true);
  await sleep(300);
  check('pause stops the process', stat(pid).state === 'T', stat(pid));
  queue.pauseJob(job.id, false);
  await sleep(300);
  check('resume continues it', stat(pid).state !== 'T', stat(pid));
  queue.pauseJob(job.id, true);
  const part = job.tmpOutput;
  const had = fs.existsSync(part);
  queue.shutdown();
  await sleep(500);
  check('nothing is left when the program ends (even while paused)', had && !alive(pid) && !fs.existsSync(part) && !fs.existsSync(path.join(WORK, 'tmp', job.id)), [had, alive(pid), fs.existsSync(part)]);
  const saved = JSON.parse(fs.readFileSync(path.join(WORK, 'queue.json'), 'utf8'));
  check('the job is still in the saved queue', saved.length === 1 && saved[0].status === 'waiting', saved.map((x) => x.status));

  fs.rmSync(WORK, { recursive: true, force: true });
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
