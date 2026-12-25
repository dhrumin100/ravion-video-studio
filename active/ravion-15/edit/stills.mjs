// Render a few frames of a composition as JPEG stills to check a design: node stills.mjs santa2 801 882 966
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
const [id, ...frames] = process.argv.slice(2);
mkdirSync('out/stills', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id});
for (const f of frames) {
  const out = path.resolve(`out/stills/${id}_${f}.jpg`);
  await renderStill({composition, serveUrl, frame: Number(f), output: out, imageFormat: 'jpeg', jpegQuality: 85});
  console.log(out);
}
rmSync(serveUrl, {recursive: true, force: true});
