// Check a scene spec against its transcript: every "at" phrase must be found, in order.
// usage (from the project root): node tools/check.mjs v01 [v02 ...]   |   node tools/check.mjs all
import {readFileSync, existsSync} from 'node:fs';

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

const find = (words, phrase, from) => {
  const toks = String(phrase).split(/\s+/).map(norm).filter(Boolean);
  if (!toks.length) return -1;
  for (let i = Math.max(0, from); i <= words.length - toks.length; i++) {
    let ok = true;
    for (let j = 0; j < toks.length; j++) if (words[i + j].n !== toks[j]) { ok = false; break; }
    if (ok) return i;
  }
  return -1;
};

const check = (id) => {
  const wpath = `${ROOT}transcripts/${id}.words.json`;
  const spath = `${ROOT}edit/src/specs/${id}.json`;
  if (!existsSync(spath)) return console.log(`${id}: no spec at ${spath}`), 1;
  const words = JSON.parse(readFileSync(wpath, 'utf8')).words.map((w) => ({...w, n: norm(w.w)})).filter((w) => w.n);
  let spec;
  try { spec = JSON.parse(readFileSync(spath, 'utf8')); } catch (e) { return console.log(`${id}: JSON parse error ${e.message}`), 1; }
  let bad = 0, cursor = 0, last = -1;
  const media = [];
  spec.beats.forEach((b, k) => {
    const i = find(words, b.at, cursor);
    if (i < 0) { bad++; console.log(`${id} MISSING beat ${k} (${b.type}) at "${b.at}" (searched from word ${cursor} "${words[cursor]?.w}")`); return; }
    const t = words[i].s;
    if (t - last < 1.2 && k > 0) console.log(`${id} note: beat ${k} starts ${(t - last).toFixed(2)} s after the previous one`);
    last = t; cursor = i + 1;
    const subs = [];
    for (const it of b.items || []) { if (it.at) subs.push(it.at); if (it.tagAt) subs.push(it.tagAt); }
    for (const it of b.lines || []) if (it.at) subs.push(it.at);
    if (b.mark?.at) subs.push(b.mark.at);
    if (b.mediaAt) subs.push(b.mediaAt);
    if (b.focus?.at) subs.push(b.focus.at);
    for (const it of b.items || []) if (it.image) media.push(it.image);
    if (b.avatar) media.push(b.avatar);
    if (b.media && !b.credit && !['proof', 'post'].includes(b.type)) { bad++; console.log(`${id} media without credit in beat ${k} (${b.type})`); }
    if (!b.type || !['headline', 'cards', 'rows', 'proof', 'stat', 'compare', 'prompt', 'chat', 'cta', 'brand', 'media', 'news', 'post', 'prop'].includes(b.type)) { bad++; console.log(`${id} unknown type "${b.type}" in beat ${k}`); }
    if (b.subAt) subs.push(b.subAt);
    // designed props: their cue words and pictures
    if (b.type === 'prop') {
      for (const c of [b.stat?.at, b.message?.at, b.flipAt, b.from?.at, b.to?.at, b.strikeAt, b.mergeOn, b.buttonAt, ...(b.side || []).map((x) => x.at)]) if (c) subs.push(c);
      for (const im of [b.image, b.product?.image, b.from?.image, b.to?.image, ...(b.flood?.images || []), ...(b.items || []).flatMap((x) => x.images || [])]) if (im) media.push(im);
      if (!PROPS.includes(b.prop)) { bad++; console.log(`${id} unknown prop "${b.prop}" in beat ${k}`); }
    }
    if (b.leftAt) subs.push(b.leftAt);
    if (b.rightAt) subs.push(b.rightAt);
    for (const p of subs) if (find(words, p, i) < 0) { bad++; console.log(`${id} MISSING item in beat ${k} (${b.type}) at "${p}"`); }
    if (b.mark && b.title && !b.title.replace(/\n/g, ' ').includes(b.mark.text) && !b.title.includes(b.mark.text)) { bad++; console.log(`${id} mark.text "${b.mark.text}" not in title (beat ${k})`); }
    if (b.red && b.title && !b.title.includes(b.red)) { bad++; console.log(`${id} red "${b.red}" not in title (beat ${k})`); }
    if (b.media) media.push(b.media);
  });
  for (const m of media) if (!existsSync(`${ROOT}edit/public/${m}`)) { bad++; console.log(`${id} media missing: edit/public/${m}`); }
  console.log(`${id}: ${spec.beats.length} beats, ${bad ? bad + ' problem(s)' : 'OK'}`);
  return bad;
};

const PROPS = ['phone', 'inbox', 'extract', 'grid', 'merge', 'soldout', 'price', 'table', 'flow', 'wave', 'notify', 'screen'];
let ids = process.argv.slice(2);
if (ids[0] === 'all') ids = Array.from({length: 15}, (_, i) => `v${String(i + 1).padStart(2, '0')}`);
let total = 0;
for (const id of ids) total += check(id);
process.exit(total ? 1 : 0);
