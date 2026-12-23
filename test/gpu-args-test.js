'use strict';
/*
 * Builds GPU plans with simulated capabilities (NVIDIA RTX 30 series; AMD/Intel with VAAPI) and lets FFmpeg parse them. Without the hardware FFmpeg fails at device/encoder initialisation –
 * which proves that every option, filter graph and mapping was accepted.
 *   VK_BIN_DIR=<dir with ffmpeg> node test/gpu-args-test.js <sample.mp4>
 */
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const { buildPlan, renderCmd } = require('../src/main/cmdbuilder');
const { probe } = require('../src/main/probe');
const { resolveAll } = require('../src/main/bins');
const F = require('../src/shared/formats');

const bins = resolveAll();
const sample = process.argv[2];
const caps = {
  encoders: ['libx264', 'libx265', 'libsvtav1', 'libvpx-vp9', 'libvpx', 'mpeg4', 'mpeg2video', 'wmv2', 'liboapv', 'aac', 'libopus', 'libmp3lame', 'flac', 'ac3', 'eac3', 'alac', 'wmav2', 'libvorbis', 'pcm_s16le'],
  hwTested: { h264_nvenc: true, hevc_nvenc: true, av1_nvenc: false, h264_amf: false, hevc_amf: false, h264_qsv: false },
  cuda: true, vaapi: null, heaacenc: true
};
const va = (driver) => Object.assign({}, caps, {
  hwTested: { h264_nvenc: false, hevc_nvenc: false, av1_nvenc: false, h264_vaapi: true, hevc_vaapi: true, av1_vaapi: true, vp9_vaapi: true, vp8_vaapi: true, mpeg2_vaapi: true },
  cuda: false, vaapi: { device: '/dev/dri/renderD128', driver }
});
const AMD = va('Mesa Gallium driver 25.2.1 for AMD Radeon RX 7800 XT (radeonsi, navi32)');
const INTEL = va('Intel iHD driver for Intel(R) Gen Graphics - 25.3.0 ()');
const venc = (p) => F.VIDEO_CODECS[p.vcodec].enc.vaapi; // encoded with VAAPI in the simulated systems
const BAD = /Unrecognized option|Error parsing|No such filter|Invalid argument.*filter|Option not found|Unable to choose an output format|not supported in container|Error splitting the argument list|Trailing option/i;

(async () => {
  const info = await probe(bins.ffprobe, sample);
  const cases = [
    ['NVENC H.264 full GPU', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', speed: 'fastest' }],
    ['NVENC H.264 full GPU 720p scale_cuda', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', keepOriginalRes: false, resolution: '720p' }],
    ['NVENC HEVC 10 bit quality', { container: 'mkv', vcodec: 'hevc', acodec: 'opus', hwMode: 'auto', speed: 'quality', bitDepth: '10' }],
    ['NVENC HEVC CBR TS', { container: 'ts', vcodec: 'hevc', acodec: 'ac3', hwMode: 'gpu', bitrateMode: 'manual', rateControl: 'cbr', videoBitrate: 8000 }],
    ['NVENC H.264 pad 4:3 (download path)', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', aspect: '4:3', aspectMode: 'pad' }],
    ['NVENC + fps 60', { container: 'mov', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', fps: '60' }],
    ['AV1 auto → SVT + NVDEC', { container: 'mkv', vcodec: 'av1', acodec: 'opus', hwMode: 'auto' }],
    ['NVENC rotated source (transpose_cuda)', { container: 'mp4', vcodec: 'hevc', acodec: 'aac', hwMode: 'gpu', keepOriginalRes: false, resolution: '720p' }, { rotation: -90 }],
    ['CPU mode H.264', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'cpu' }],
    // F004: VFR "Original" must pass the demuxer time base to the encoder (067 profile = NVENC full GPU)
    ['F004 067: NVENC H.264 1080p VFR', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'auto', resolution: '1080p', keepOriginalRes: false, fps: 'original', fpsMode: 'vfr', bitDepth: '8' }, null, true],
    ['F004 NVENC HEVC VFR manual bitrate', { container: 'mkv', vcodec: 'hevc', acodec: 'aac', hwMode: 'gpu', fps: 'original', fpsMode: 'vfr', bitrateMode: 'manual', videoBitrate: 6000 }, null, true],
    ['F004 NVENC H.264 Auto fps mode', { container: 'mov', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', fps: 'original', fpsMode: 'auto' }, null, true],
    // F005: custom quality 0 – NVENC "-cq 0" would mean "automatic", so the best real value 1 must be used
    ['F005 NVENC H.264 custom CQ 0', { container: 'mp4', vcodec: 'h264', acodec: 'aac', hwMode: 'gpu', quality: 'custom', qualityValue: '0' }, null, false, ['-cq', '1']],
    ['F005 NVENC HEVC custom CQ 0', { container: 'mkv', vcodec: 'hevc', acodec: 'aac', hwMode: 'gpu', quality: 'custom', qualityValue: '0' }, null, false, ['-cq', '1']],
    // VAAPI: decoding, filters on the CPU, upload, encoding
    ['VAAPI H.264 (AMD)', { container: 'mp4', vcodec: 'h264', acodec: 'aac' }, null, false, ['-rc_mode', 'CQP'], AMD],
    ['VAAPI HEVC 10 bit 720p (Intel, quality level)', { container: 'mp4', vcodec: 'hevc', acodec: 'aac', bitDepth: '10', speed: 'quality', keepOriginalRes: false, resolution: '720p' }, null, false, ['-compression_level', '1'], INTEL],
    ['VAAPI HEVC CBR', { container: 'mkv', vcodec: 'hevc', acodec: 'opus', bitrateMode: 'manual', rateControl: 'cbr', videoBitrate: 8000 }, null, false, ['-rc_mode', 'CBR'], AMD],
    ['VAAPI AV1 (scale up to 255)', { container: 'mkv', vcodec: 'av1', acodec: 'opus', quality: 'medium' }, null, false, ['-global_quality', '128'], AMD],
    ['VAAPI VP9 VBR', { container: 'webm', vcodec: 'vp9', acodec: 'opus', bitrateMode: 'manual', videoBitrate: 5000 }, null, false, ['-rc_mode', 'VBR'], INTEL],
    ['VAAPI VP8', { container: 'webm', vcodec: 'vp8', acodec: 'vorbis' }, null, false, ['-rc_mode', 'CQP'], INTEL],
    ['VAAPI MPEG-2', { container: 'ts', vcodec: 'mpeg2', acodec: 'ac3' }, null, false, ['-rc_mode', 'CQP'], INTEL],
    ['VAAPI VFR keeps the timestamps', { container: 'mp4', vcodec: 'h264', acodec: 'aac', fps: 'original', fpsMode: 'vfr' }, null, true, null, AMD],
    ['VAAPI custom value 0', { container: 'mp4', vcodec: 'h264', acodec: 'aac', quality: 'custom', qualityValue: '0' }, null, false, ['-global_quality', '1'], AMD],
    ['VAAPI timeline, two segments', { container: 'mp4', vcodec: 'h264', acodec: 'aac' }, 'timeline', false, ['-filter_hw_device', 'va'], AMD],
    ['VAAPI decoding, encoding on the CPU', { container: 'mkv', vcodec: 'mpeg4', acodec: 'mp3', hwMode: 'gpu' }, null, false, ['-hwaccel', 'vaapi'], AMD]
  ];
  let bad = 0;
  for (const [name, prof, patch, wantTb, wantPair, simulated] of cases) {
    const timeline = patch === 'timeline', vpatch = timeline ? null : patch, c = simulated || caps;
    const p = F.normalizeProfile(prof);
    const inf = vpatch ? Object.assign({}, info, { video: Object.assign({}, info.video, vpatch) }) : info;
    const out = path.join(os.tmpdir(), `gpuargs.${F.CONTAINERS[p.container].ext}`);
    const plan = buildPlan(Object.assign({ profile: p, output: out }, timeline
      ? { kind: 'timeline', segments: [{ path: sample, probe: inf, start: 0, end: 1 }, { path: sample, probe: inf, start: 1, end: 2 }] }
      : { kind: 'convert', input: { path: sample, probe: inf } }), { caps: c, bins: Object.assign({}, bins, { heaacenc: 'heaacenc' }), tmpDir: os.tmpdir(), threads: 24 });
    console.log(`\n### ${name}  [${plan.info.video} | ${plan.info.audio} | decode ${plan.info.decode || 'sw'}]`);
    for (const s of plan.steps) {
      const args = s.type === 'pipe' ? s.producer.args : s.args;
      console.log(s.type === 'pipe' ? `${renderCmd('ffmpeg', s.producer.args)} | ${renderCmd(s.consumer.tool, s.consumer.args)}` : renderCmd('ffmpeg', args));
      if (s.type === 'pipe' || !s.final) continue; // inputs from helpers do not exist here
      // Without a VAAPI device FFmpeg stops before it reads the rest of the command line. The device options are therefore
      // left out here: FFmpeg then accepts every option and the filter graph and stops at "hwupload", which has no device.
      const vaapi = args.includes('-init_hw_device');
      const parse = args.filter((a, i) => !(vaapi && [a, args[i - 1]].some((x) => /^-(init_hw_device|filter_hw_device|hwaccel|hwaccel_device)$/.test(x))));
      const r = spawnSync(bins.ffmpeg, parse, { encoding: 'utf8', timeout: 120000 });
      const err = (r.stderr || '') + (r.stdout || '');
      const last = err.split(/\r?\n/).filter((l) => /error|fatal|cuda|nvenc|vaapi|cannot|fail/i.test(l)).slice(-2).join(' | ');
      let parsedOk = !BAD.test(err);
      if (vaapi && venc(p)) parsedOk = parsedOk && /hardware device reference is required/i.test(err);
      if (wantPair) {
        const i = args.indexOf(wantPair[0]);
        const pairOk = i > 0 && args[i + 1] === wantPair[1] && !args.includes('-profile:v');
        console.log(`   → ${wantPair.join(' ')}: ${pairOk ? 'yes' : 'MISSING'}`);
        parsedOk = parsedOk && pairOk;
      }
      if (wantTb) {
        const i = args.indexOf('-enc_time_base:v');
        const tbOk = i > 0 && args[i + 1] === 'demux' && !args.includes('-r');
        console.log(`   → encoder time base: ${tbOk ? 'demux (timestamps kept)' : 'MISSING'}`);
        parsedOk = parsedOk && tbOk;
      }
      if (!parsedOk) bad++;
      console.log(`   → ${parsedOk ? 'OPTIONS OK' : 'PARSE PROBLEM'}  (exit ${r.status}) ${last.slice(0, 220)}`);
    }
  }
  console.log(bad ? `\n${bad} problem(s)` : '\nall GPU command lines accepted by FFmpeg');
  process.exit(bad ? 1 : 0);
})();
