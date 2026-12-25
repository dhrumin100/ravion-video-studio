// Writes edit/src/mediaSizes.json: {"media/v01/x.png": {w, h, d?}} for every file under edit/public/media,
// so the engine can lay out images full width and place focus boxes in exact pixels.
import {readdirSync, statSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join, relative} from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const PUB = join(ROOT, 'edit/public');
const out = {};
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(png|jpe?g|webp|gif|mp4|webm|mov)$/i.test(f)) {
      try {
        const j = JSON.parse(
          execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', p], {encoding: 'utf8'}),
        );
        const s = j.streams?.[0] || {};
        const rec = {w: s.width, h: s.height};
        if (/\.(mp4|webm|mov|gif)$/i.test(f)) rec.d = parseFloat(j.format?.duration || '0');
        out[relative(PUB, p).replace(/\\/g, '/')] = rec;
      } catch (e) {
        console.log('ffprobe failed:', p);
      }
    }
  }
};
walk(join(PUB, 'media'));
writeFileSync(join(ROOT, 'edit/src/mediaSizes.json'), JSON.stringify(out, null, 1));
console.log('media sizes:', Object.keys(out).length);
