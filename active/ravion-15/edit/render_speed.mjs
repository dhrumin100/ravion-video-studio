// Render a video with its voice sped up (pitch kept), without touching the main pipeline.
// The faster voice must exist at public/audio_speed/<id>_x<speed>.mp3 (rubberband, see README).
// Word times are divided by the speed and passed as inputProps, so every beat re-times to the faster voice.
// usage: node render_speed.mjs <speed> <id> [id...]   -> ../renders/speed/RavionLab_<id>_x<speed>.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, rmSync} from 'node:fs';
import path from 'node:path';

const [s, ...ids] = process.argv.slice(2);
const speed = Number(s);
mkdirSync('out/raw', {recursive: true});
mkdirSync('../renders/speed', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
process.on('exit', () => { try { rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
const failed = [];
for (const id of ids) {
  const words = JSON.parse(readFileSync(`src/words/${id}.json`, 'utf8'));
  const fast = {...words, duration: words.duration / speed,
    words: words.words.map((w) => ({...w, s: w.s / speed, e: w.e / speed}))};
  const inputProps = {words: fast, audio: `audio_speed/${id}_x${s}.mp3`};
  const base = await selectComposition({serveUrl, id, inputProps});
  const tail = base.durationInFrames / base.fps - words.duration; // end-card time after the voice, unchanged
  const composition = {...base, durationInFrames: Math.ceil((fast.duration + tail) * base.fps)};
  const raw = path.resolve(`out/raw/${id}_x${s}.mp4`);
  const t0 = Date.now();
  let ok = false;
  for (const [gl, concurrency] of [['vulkan', 10], ['angle', 10], ['angle', 4]]) {
    try {
      await renderMedia({composition, serveUrl, inputProps, codec: 'h264', outputLocation: raw, concurrency, crf: 18,
        audioCodec: 'aac', audioBitrate: '192k', chromiumOptions: {gl}, offthreadVideoCacheSizeInBytes: 512 * 1024 * 1024});
      ok = true;
      break;
    } catch (e) { console.log(`${id} x${s} FAILED (${gl}, ${concurrency}): ${String(e.message || e).split('\n')[0]}`); }
  }
  if (!ok) { failed.push(id); continue; }
  const fin = path.resolve(`../renders/speed/RavionLab_${id}_x${s}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000',
    '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', fin]);
  console.log(`${id} x${s} done in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(composition.durationInFrames / base.fps).toFixed(1)} s long -> ${fin}`);
}
console.log(failed.length ? `DONE WITH FAILURES: ${failed.join(' ')}` : 'ALL DONE');
