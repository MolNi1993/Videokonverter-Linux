'use strict';
/*
 * Hardware / encoder capability detection.
 * Every hardware encoder is verified with a tiny real test encode, so the app only
 * offers GPU paths that actually work on this PC (driver, GPU generation, session limits).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { run } = require('./probe');
const log = require('./logger');

const HW_ENCODERS = [
  'h264_nvenc', 'hevc_nvenc', 'av1_nvenc',
  'h264_amf', 'hevc_amf', 'av1_amf',
  'h264_qsv', 'hevc_qsv', 'av1_qsv', 'vp9_qsv', 'mpeg2_qsv'
];
const VAAPI_ENCODERS = ['h264_vaapi', 'hevc_vaapi', 'av1_vaapi', 'vp9_vaapi', 'vp8_vaapi', 'mpeg2_vaapi'];
const VENDORS = { '0x10de': 'NVIDIA', '0x1002': 'AMD', '0x8086': 'Intel' };
const QUIET = ['-hide_banner', '-nostdin', '-loglevel', 'error'];

const read = (f) => { try { return fs.readFileSync(f, 'utf8').trim(); } catch (_) { return ''; } };
const tail = (s) => (s || '').trim().split(/\r?\n/).filter((l) => !/^Exiting with exit code/.test(l)).slice(-2).join(' ');

async function listEncoders(ffmpeg) {
  const r = await run(ffmpeg, ['-hide_banner', '-encoders'], 30000);
  const names = [];
  for (const line of r.stdout.split(/\r?\n/)) {
    const m = line.match(/^\s*[VAS][A-Z.]{5}\s+(\S+)/);
    if (m) names.push(m[1]);
  }
  return names;
}

async function ffmpegVersion(ffmpeg) {
  const r = await run(ffmpeg, ['-hide_banner', '-version'], 20000);
  const first = (r.stdout || '').split(/\r?\n/)[0] || '';
  return first.replace(/^ffmpeg version\s+/, '').split(' ')[0] || '?';
}

/** Tiny test encode. VAAPI encoders only take frames in graphics memory, all others take them from system memory. */
async function testEncoder(ffmpeg, enc, device) {
  const src = ['-f', 'lavfi', '-i', 'color=c=gray:s=640x360:r=25:d=0.4'];
  const args = device
    ? [...QUIET, '-init_hw_device', `vaapi=va:${device}`, '-filter_hw_device', 'va', ...src, '-vf', 'format=nv12,hwupload']
    : [...QUIET, ...src, '-pix_fmt', /_qsv$|_amf$/.test(enc) ? 'nv12' : 'yuv420p'];
  const r = await run(ffmpeg, [...args, '-frames:v', '8', '-c:v', enc, '-f', 'null', '-'], 25000);
  return { ok: r.code === 0, msg: tail(r.stderr) };
}

async function testCuda(ffmpeg) {
  const r = await run(ffmpeg, [...QUIET, '-init_hw_device', 'cuda=hw', '-f', 'lavfi', '-i', 'color=s=64x64:d=0.1', '-f', 'null', '-'], 20000);
  return r.code === 0;
}

/* ------------------------------------------------------------ graphics cards */
/** Render nodes of the kernel: [{ node: '/dev/dri/renderD128', vendor: 'AMD', slot: '0000:03:00.0' }] */
function renderNodes(base = '/sys/class/drm') {
  let list = [];
  try { list = fs.readdirSync(base).filter((n) => /^renderD\d+$/.test(n)).sort(); } catch (_) { return []; }
  return list.map((n) => {
    const id = read(path.join(base, n, 'device', 'vendor')).toLowerCase();
    let slot = '';
    try { slot = path.basename(fs.realpathSync(path.join(base, n, 'device'))); } catch (_) { /* ignore */ }
    return { node: `/dev/dri/${n}`, vendor: VENDORS[id] || '', slot };
  });
}

/** "VGA compatible controller: Intel Corporation AlderLake-S GT1 [UHD Graphics 730] (rev 0c)" → "Intel UHD Graphics 730" */
function lspciName(line, vendor) {
  const text = line.replace(/^\S+\s+/, '').replace(/^[^:]*:\s*/, '').replace(/\s*\((rev|prog-if)[^)]*\)/g, '').trim();
  const model = (text.match(/\[([^\][]+)\]\s*$/) || [])[1];
  if (!model) return text;
  return vendor && !model.toLowerCase().includes(vendor.toLowerCase()) ? `${vendor} ${model}` : model;
}

/** "Mesa Gallium driver 25.2.1 for AMD Radeon RX 6700 XT (radeonsi, navi22, …)" → name and short driver version */
function vaapiName(driver) {
  const mesa = driver.match(/^Mesa Gallium driver (\S+) for ([^(]+)/);
  if (mesa) return { name: mesa[2].trim(), driver: `Mesa ${mesa[1]}` };
  const intel = driver.match(/^Intel (iHD|i965) driver.*?-\s*([\d.]+)/);
  return { name: '', driver: intel ? `${intel[1]} ${intel[2]}` : driver.slice(0, 60) };
}

async function gpuNames(nodes, vaapi) {
  const gpus = [];
  if (nodes.some((n) => n.vendor === 'NVIDIA') || fs.existsSync('/proc/driver/nvidia/version')) {
    const r = await run('nvidia-smi', ['--query-gpu=name,driver_version', '--format=csv,noheader'], 15000);
    if (r.code === 0) for (const l of r.stdout.split(/\r?\n/).filter(Boolean)) { const [name, driver] = l.split(',').map((x) => x.trim()); gpus.push({ name, driver, vendor: 'NVIDIA' }); }
  }
  for (const n of nodes) {
    if (n.vendor === 'NVIDIA' && gpus.some((g) => g.vendor === 'NVIDIA')) continue;
    const va = vaapi && vaapi.device === n.node ? vaapiName(vaapi.driver) : { name: '', driver: '' };
    let name = va.name;
    if (!name && n.slot) { const r = await run('lspci', ['-s', n.slot], 10000); if (r.code === 0 && r.stdout.trim()) name = lspciName(r.stdout.trim().split('\n')[0], n.vendor); }
    if (name || n.vendor) gpus.push({ name: name || n.vendor, driver: va.driver, vendor: n.vendor });
  }
  return gpus;
}

/**
 * VAAPI is the common video interface of the open drivers (AMD with Mesa, Intel with iHD). With several graphics cards
 * the one that offers the most working encoders is used.
 */
async function detectVaapi(ffmpeg, encoders, nodes) {
  let best = null;
  for (const n of nodes) {
    const r = await run(ffmpeg, ['-hide_banner', '-nostdin', '-loglevel', 'verbose', '-init_hw_device', `vaapi=va:${n.node}`, '-f', 'lavfi', '-i', 'color=s=64x64:d=0.1', '-f', 'null', '-'], 20000);
    if (r.code !== 0) continue;
    const m = r.stderr.match(/VAAPI driver: (.+)/);
    const found = { device: n.node, driver: m ? m[1].trim().replace(/\.$/, '') : '', tested: {}, errors: {}, count: 0 };
    for (const enc of VAAPI_ENCODERS) {
      if (!encoders.includes(enc)) continue;
      const t = await testEncoder(ffmpeg, enc, n.node);
      found.tested[enc] = t.ok;
      if (t.ok) found.count++; else found.errors[enc] = t.msg;
    }
    if (!best || found.count > best.count) best = found;
  }
  return best;
}

async function detect(bins) {
  const t0 = Date.now();
  const caps = {
    ffmpegVersion: '?', encoders: [], hwTested: {}, hwErrors: {}, cuda: false, vaapi: null,
    heaacenc: false, gpus: [],
    cpu: { model: (os.cpus()[0] || {}).model || '?', threads: os.cpus().length },
    ramGB: Math.round(os.totalmem() / 1073741824)
  };
  try {
    caps.ffmpegVersion = await ffmpegVersion(bins.ffmpeg);
    caps.encoders = await listEncoders(bins.ffmpeg);
  } catch (e) {
    log.error(`FFmpeg nicht ausführbar: ${e.message}`);
    return caps;
  }
  const nodes = renderNodes();
  caps.cuda = await testCuda(bins.ffmpeg).catch(() => false);
  const va = await detectVaapi(bins.ffmpeg, caps.encoders, nodes).catch(() => null);
  if (va) {
    caps.vaapi = { device: va.device, driver: va.driver };
    Object.assign(caps.hwTested, va.tested);
    Object.assign(caps.hwErrors, va.errors);
  }
  caps.gpus = await gpuNames(nodes, caps.vaapi).catch(() => []);
  // test the encoders of the manufacturers (sequentially: avoids NVENC session limits)
  for (const enc of HW_ENCODERS) {
    if (!caps.encoders.includes(enc)) continue;
    const vendor = enc.endsWith('_nvenc') ? 'NVIDIA' : enc.endsWith('_amf') ? 'AMD' : 'Intel';
    if (caps.gpus.some((g) => g.vendor) && !caps.gpus.some((g) => g.vendor === vendor)) {
      caps.hwTested[enc] = false;
      continue;
    }
    const r = await testEncoder(bins.ffmpeg, enc);
    caps.hwTested[enc] = r.ok;
    if (!r.ok) caps.hwErrors[enc] = r.msg;
  }
  if (bins.heaacenc) {
    const r = await run(bins.heaacenc, ['--version'], 10000);
    caps.heaacenc = r.code === 0;
  }
  caps.detectMs = Date.now() - t0;
  return caps;
}

function summary(caps) {
  const ok = (n) => (caps.hwTested[n] ? '✓' : '✗');
  return [
    `FFmpeg ${caps.ffmpegVersion}`,
    `CPU: ${caps.cpu.model} (${caps.cpu.threads} Threads), RAM ${caps.ramGB} GB`,
    `GPU: ${caps.gpus.map((g) => `${g.name}${g.driver ? ` [${g.driver}]` : ''}`).join('; ') || '-'}`,
    `CUDA/NVDEC: ${caps.cuda ? '✓' : '✗'}  VAAPI: ${caps.vaapi ? `✓ ${caps.vaapi.device} (${caps.vaapi.driver})` : '✗'}`,
    `NVENC H.264 ${ok('h264_nvenc')} HEVC ${ok('hevc_nvenc')} AV1 ${ok('av1_nvenc')} | AMF H.264 ${ok('h264_amf')} HEVC ${ok('hevc_amf')} AV1 ${ok('av1_amf')} | QSV H.264 ${ok('h264_qsv')} HEVC ${ok('hevc_qsv')} AV1 ${ok('av1_qsv')}`,
    `VAAPI H.264 ${ok('h264_vaapi')} HEVC ${ok('hevc_vaapi')} AV1 ${ok('av1_vaapi')} VP9 ${ok('vp9_vaapi')} VP8 ${ok('vp8_vaapi')} MPEG-2 ${ok('mpeg2_vaapi')}`,
    `HE-AAC: ${caps.heaacenc ? '✓' : '✗'}`,
    `Erkennung: ${caps.detectMs} ms`
  ].join('\n');
}

module.exports = { detect, summary, HW_ENCODERS, VAAPI_ENCODERS, renderNodes, lspciName, vaapiName };
