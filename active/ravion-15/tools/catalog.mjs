// Timeline catalog for a video: when each beat shows, for how long, what is said, what is on screen, the asset,
// its source and the treatment. Same phrase matcher as check.mjs / the engine.
// usage (project root): node tools/catalog.mjs v01 [v02 ...] | all     -> catalog/vNN.md (+ catalog/INDEX.md for "all")
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
const LEAD = 0.15;
const find = (ws, phrase, from) => {
  const toks = String(phrase || '').split(/\s+/).map(norm).filter(Boolean);
  if (!toks.length) return -1;
  for (let i = Math.max(0, from); i <= ws.length - toks.length; i++) if (toks.every((t, j) => ws[i + j].n === t)) return i;
  return -1;
};
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const esc = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');

const one = (id) => {
  const words = JSON.parse(readFileSync(`${ROOT}transcripts/${id}.words.json`, 'utf8'));
  const ws = words.words.map((w) => ({...w, n: norm(w.w)})).filter((w) => w.n);
  const spec = JSON.parse(readFileSync(`${ROOT}edit/src/specs/${id}.json`, 'utf8'));
  const last = spec.beats[spec.beats.length - 1];
  const total = words.duration + (last?.type === 'brand' ? 2.8 : 1.5);
  let cursor = 0;
  const rows = spec.beats.map((b, k) => {
    const i = find(ws, b.at, cursor);
    if (i >= 0) cursor = i + 1;
    return {b, i, start: k === 0 ? 0 : i >= 0 ? Math.max(0, ws[i].s - LEAD) : NaN};
  });
  const lastEnd = ws[ws.length - 1].e;
  if (last?.type === 'brand') rows[rows.length - 1].start = Math.max(rows[rows.length - 1].start, lastEnd - 0.05);
  rows.forEach((r, k) => (r.end = k < rows.length - 1 ? rows[k + 1].start : total));
  let tag = '';
  let media = 0;
  const json = [];
  const lines = rows.map((r, k) => {
    const b = r.b;
    if (b.tag) tag = b.tag;
    const said = ws.filter((w) => w.s >= (k === 0 ? -1 : r.start + LEAD - 0.01) && w.s < r.end + LEAD - 0.01).map((w) => w.w).join(' ');
    const assets = [...new Set([b.media, b.avatar, b.image, b.product?.image, ...(b.items || []).map((x) => x.image), ...(b.flood?.images || []).slice(0, 3)].filter(Boolean))];
    if (assets.length || ['proof', 'post', 'news', 'prop'].includes(b.type)) media++;
    const screen = [b.type === 'prop' ? `[designed ${b.prop}]` : '', b.full ? '[full frame]' : '', b.title, b.headline, b.value && `${b.from ? b.from + ' → ' : ''}${b.value}`, b.text, ...(b.items || []).map((x) => x.text || x.headline), ...(b.lines || []).map((x) => x.text)]
      .filter(Boolean).map(esc).join(' · ').slice(0, 160);
    const src = [b.url, b.credit, b.source, ...(b.items || []).map((x) => x.outlet && `${x.outlet} ${x.date || ''}`)].filter(Boolean).map(esc).join(' · ');
    json.push({k: k + 1, start: r.start, end: r.end, chapter: tag, said, type: b.type, screen, assets, src, note: b.note || '', caption: b.caption || '', focus: !!b.focus, kind: b.type === 'prop' ? 'prop' : b.mediaKind || (assets.some((a) => /\.mp4$/.test(a)) ? 'video' : assets.length ? 'image' : '')});
    return `| ${k + 1} | ${fmt(r.start)}–${fmt(r.end)} | ${(r.end - r.start).toFixed(1)} s | ${esc(tag)} | ${esc(said)} | **${b.type}**: ${screen} | ${assets.map((a) => '`' + a + '`').join('<br>') || '-'} | ${src || '-'} | ${esc(b.note || '')} |`;
  });
  const pct = Math.round((media / rows.length) * 100);
  const md = `# ${id}: ${esc(spec.title || '')}\n\nLength ${total.toFixed(1)} s · ${rows.length} beats · ${pct}% of beats carry real media/proof · voice \`audio/${id}.mp3\` · render \`renders/RavionLab_${id}.mp4\`\n\n| # | time | dur | chapter | spoken | on screen | asset | source | treatment |\n|---|---|---|---|---|---|---|---|---|\n${lines.join('\n')}\n`;
  mkdirSync(`${ROOT}catalog`, {recursive: true});
  writeFileSync(`${ROOT}catalog/${id}.md`, md);
  writeFileSync(`${ROOT}catalog/${id}.json`, JSON.stringify({id, title: spec.title || '', total, pct, rows: json}, null, 1));
  console.log(`${id}: catalog/${id}.md (${rows.length} beats, ${pct}% media)`);
  return {id, title: spec.title, total, beats: rows.length, pct};
};

let ids = process.argv.slice(2);
const all = ids[0] === 'all';
if (all) ids = Array.from({length: 15}, (_, i) => `v${String(i + 1).padStart(2, '0')}`).filter((id) => existsSync(`${ROOT}edit/src/specs/${id}.json`));
const res = ids.map(one);
if (all) {
  const idx = `# Ravion Lab: visual catalog index\n\n| video | title | length | beats | media coverage |\n|---|---|---|---|---|\n${res.map((r) => `| [${r.id}](${r.id}.md) | ${esc(r.title)} | ${r.total.toFixed(1)} s | ${r.beats} | ${r.pct}% |`).join('\n')}\n`;
  writeFileSync(`${ROOT}catalog/INDEX.md`, idx);
  console.log('catalog/INDEX.md');
}
