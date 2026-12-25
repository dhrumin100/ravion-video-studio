// Bundle once, render each video, then master the audio to -14 LUFS (48 kHz stereo AAC 192k).
// usage: node render_all.mjs v01 v02 ...   (or "all" = every composition in the registry)
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia, selectComposition} from '@remotion/renderer';
import {mkdirSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const args = process.argv.slice(2);
mkdirSync('out/raw', {recursive: true});
mkdirSync('../renders', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
// each bundle copies public/ (~450 MB) into TEMP: remove it on exit or C: fills up
process.on('exit', () => { try { rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
let ids = args;
if (args[0] === 'all') ids = (await getCompositions(serveUrl)).map((c) => c.id);
const failed = [];
for (const id of ids) {
  const t0 = Date.now();
  const composition = await selectComposition({serveUrl, id});
  const raw = path.resolve(`out/raw/${id}.mp4`);
  // the compositor sometimes drops one OffthreadVideo frame ("No frame found at position"):
  // retry the video once at lower concurrency, and never let one video stop the batch
  let ok = false;
  // gl 'vulkan' draws on the RTX 4060 (32% faster than 'angle', which ANGLE puts on the Intel iGPU; same pixels):
  // fall back to angle, then to lower concurrency
  for (const [gl, concurrency] of [['vulkan', 10], ['angle', 10], ['angle', 4]]) {
    try {
      await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: raw, concurrency, crf: 18, audioCodec: 'aac', audioBitrate: '192k', chromiumOptions: {gl}, offthreadVideoCacheSizeInBytes: 512 * 1024 * 1024});
      ok = true;
      break;
    } catch (e) {
      console.log(`${id} FAILED (${gl}, concurrency ${concurrency}): ${String(e.message || e).split('\n')[0]}`);
    }
  }
  if (!ok) { failed.push(id); continue; }
  const fin = path.resolve(`../renders/RavionLab_${id}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', fin]);
  console.log(`${id} done in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${fin}`);
}
console.log(failed.length ? `DONE WITH FAILURES: ${failed.join(' ')}` : 'ALL DONE');
