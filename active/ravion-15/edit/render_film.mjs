// Render the Santa film (composition "santa", timed by src/film/santa.json) with its sound.
// usage: node render_film.mjs [compositionId] [outName]   e.g. node render_film.mjs santa2 RavionLab_SantasInbox_v2
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';

mkdirSync('out/raw', {recursive: true});
mkdirSync('../renders/film', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
process.on('exit', () => { try { rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
const id = process.argv[2] || 'santa';
const name = process.argv[3] || 'RavionLab_SantasInbox';
const composition = await selectComposition({serveUrl, id});
const raw = path.resolve(`out/raw/${id}.mp4`);
const t0 = Date.now();
let ok = false;
for (const [gl, concurrency] of [['vulkan', 8], ['angle', 8], ['angle', 3]]) {
  try {
    await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: raw, concurrency, crf: 15,
      audioCodec: 'aac', audioBitrate: '256k', chromiumOptions: {gl}, offthreadVideoCacheSizeInBytes: 1024 * 1024 * 1024});
    ok = true;
    break;
  } catch (e) { console.log(`FAILED (${gl}, ${concurrency}): ${String(e.message || e).split('\n')[0]}`); }
}
if (!ok) process.exit(1);
const fin = path.resolve(`../renders/film/${name}.mp4`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000',
  '-ac', '2', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', fin]);
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(composition.durationInFrames / composition.fps).toFixed(1)} s long -> ${fin}`);
