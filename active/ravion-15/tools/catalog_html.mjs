// Visual timeline catalog: catalog/index.html with one row per beat (thumbnail from the beat stills,
// time, duration, spoken words, what is on screen, the asset, its source, the treatment) for every video.
// Needs catalog/vNN.json (node tools/catalog.mjs all) and edit/out/stills_v2/vNN_*.png (node stills.mjs ... beats).
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const STILLS = `${ROOT}edit/out/stills_v2`;
const ids = Array.from({length: 15}, (_, i) => `v${String(i + 1).padStart(2, '0')}`).filter((id) => existsSync(`${ROOT}catalog/${id}.json`));
mkdirSync(`${ROOT}catalog/thumbs`, {recursive: true});
const h = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const MEDIA_TYPES = new Set(['media', 'news', 'post', 'proof']);

// thumbnail per beat: a frame from the final render (late in the beat, so media + highlight are in);
// falls back to the beat stills if the render is missing
const vids = ids.map((id) => {
  const c = JSON.parse(readFileSync(`${ROOT}catalog/${id}.json`, 'utf8'));
  const render = `${ROOT}renders/RavionLab_${id}.mp4`;
  const pngs = existsSync(STILLS) ? readdirSync(STILLS).filter((f) => f.startsWith(`${id}_`) && f.endsWith('.png')).sort() : [];
  c.rows.forEach((r, k) => {
    r.thumb = '';
    const out = `thumbs/${id}_${String(k + 1).padStart(2, '0')}.jpg`;
    const at = r.start + Math.max(0.4, Math.min((r.end - r.start) * 0.8, 3.2, r.end - r.start - 0.35));
    try {
      if (existsSync(render)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', at.toFixed(2), '-i', render, '-frames:v', '1', '-vf', 'crop=iw:ih*0.72:0:0,scale=200:-1', '-q:v', '4', `${ROOT}catalog/${out}`]);
      else if (pngs.length === c.rows.length) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${STILLS}/${pngs[k]}`, '-vf', 'crop=iw:ih*0.72:0:0,scale=200:-1', '-q:v', '4', `${ROOT}catalog/${out}`]);
      else return;
      r.thumb = out;
    } catch (e) {}
  });
  return c;
});

const bar = (c) =>
  `<div class="bar">${c.rows
    .map((r) => {
      const hot = r.assets.length || MEDIA_TYPES.has(r.type);
      return `<a href="#${c.id}-${r.k}" class="seg ${r.kind === 'prop' ? 'prop' : hot ? 'hot' : ''}" style="flex:${(r.end - r.start).toFixed(2)}" title="${h(`${r.k} · ${fmt(r.start)} · ${r.type}`)}"></a>`;
    })
    .join('')}</div>`;

const rows = (c) =>
  c.rows
    .map(
      (r) => `<tr id="${c.id}-${r.k}">
  <td class="n">${r.k}</td>
  <td class="th">${r.thumb ? `<img src="${r.thumb}" loading="lazy">` : ''}</td>
  <td class="tm"><b>${fmt(r.start)}</b><br>${(r.end - r.start).toFixed(1)} s<div class="ch">${h(r.chapter)}</div></td>
  <td class="said">${h(r.said)}</td>
  <td class="scr"><span class="tag ${r.kind === 'prop' ? 'prop' : r.assets.length || MEDIA_TYPES.has(r.type) ? 'hot' : ''}">${h(r.type)}${r.kind ? ' · ' + r.kind : ''}${r.focus ? ' · focus' : ''}</span><br>${h(r.screen)}</td>
  <td class="asset">${r.assets.map((a) => `<code>${h(a.replace(/^media\//, ''))}</code>`).join('<br>') || '<span class="dim">text only</span>'}</td>
  <td class="src">${h(r.src) || '<span class="dim">-</span>'}</td>
  <td class="note">${h(r.note)}</td>
</tr>`,
    )
    .join('\n');

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Ravion Lab · visual timeline catalog</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--ink:#0B0C10;--grey:#6B717D;--red:#D8344D;--redf:#F0576C;--redl:#FCE4E8;--fill:#F1F2F5;--mid:#B9BDC6;--grid:#ECEEF2}
*{box-sizing:border-box}body{margin:0;font-family:Geist,system-ui,sans-serif;font-weight:500;color:var(--ink);background:#fff;
background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:54px 54px}
.wrap{max-width:1500px;margin:0 auto;padding:48px 40px 120px}
h1{font-weight:600;font-size:56px;letter-spacing:-2px;margin:0 0 6px}h1 span{color:var(--red)}
h2{font-weight:600;font-size:36px;letter-spacing:-1.2px;margin:0}
.mono,.tag,.ch,th,.meta{font-family:"Geist Mono",ui-monospace,monospace;text-transform:uppercase;letter-spacing:1.5px}
.meta{color:var(--grey);font-size:13px}
.card{background:#fff;border:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink);margin:36px 0;padding:22px 24px}
.idx td,.idx th{padding:8px 12px;border-bottom:1px solid var(--grid);text-align:left;font-size:15px}
.idx a{color:var(--ink);font-weight:600;text-decoration:none}.idx a:hover{color:var(--red)}
.pct{font-family:"Geist Mono";font-weight:500}.pct.ok{color:var(--red)}
.bar{display:flex;height:22px;border:2px solid var(--ink);margin:14px 0 18px;gap:2px;background:var(--ink)}
.seg{background:var(--fill)}.seg.hot{background:var(--redf)}.seg:hover{outline:2px solid var(--ink)}
table.t{width:100%;border-collapse:collapse;font-size:14px}
table.t th{font-size:11px;color:var(--grey);text-align:left;padding:6px 8px;border-bottom:2px solid var(--ink)}
table.t td{vertical-align:top;padding:10px 8px;border-bottom:1px solid var(--grid)}
td.n{font-family:"Geist Mono";color:var(--grey);width:28px}td.th{width:116px}td.th img{width:108px;border:2px solid var(--ink);display:block}
td.tm{width:86px;font-family:"Geist Mono";font-size:13px}.ch{font-size:10px;color:var(--grey);margin-top:6px}
td.said{width:22%}td.scr{width:20%}td.asset{width:14%}td.src{width:16%;color:var(--grey);font-size:12.5px;word-break:break-word}td.note{color:var(--grey);font-size:13px}
.tag{display:inline-block;font-size:10.5px;padding:3px 6px;background:var(--fill);margin-bottom:5px}.tag.hot{background:var(--redl);color:var(--red)}
code{font-family:"Geist Mono";font-size:11.5px;background:var(--fill);padding:1px 4px;word-break:break-all}.dim{color:var(--mid)}
.legend{display:flex;gap:18px;align-items:center;font-size:13px;color:var(--grey)}.legend i{display:inline-block;width:18px;height:12px;border:2px solid var(--ink);vertical-align:-2px;margin-right:6px}
.seg.prop{background:var(--ink)}.tag.prop{background:var(--ink);color:#fff}
</style></head><body><div class="wrap">
<div class="meta">Ravion Lab · creative lab · 22 Dec 2026</div>
<h1>Visual timeline <span>catalog</span></h1>
<p style="max-width:860px;font-size:18px;color:var(--grey);margin:8px 0 0">Every beat of the 15 videos: when it shows, for how long, the words being spoken, what is on screen, the real asset behind it, where that asset comes from, and how it moves. Red = real media or proof (post, news, product page, demo clip, photo). Black = a designed prop: an animated mock-up of what the voice describes, labelled "Illustration" on screen.</p>
<div class="legend" style="margin-top:18px"><span><i style="background:var(--redf)"></i>real media / proof</span><span><i style="background:var(--ink)"></i>designed prop</span><span><i style="background:var(--fill)"></i>headline / text</span></div>
<div class="card"><table class="idx"><tr><th>video</th><th>title</th><th>length</th><th>beats</th><th>visual beats</th></tr>
${vids.map((c) => `<tr><td><a href="#${c.id}">${c.id}</a></td><td>${h(c.title)}</td><td class="pct">${c.total.toFixed(1)} s</td><td class="pct">${c.rows.length}</td><td class="pct ${c.pct >= 60 ? 'ok' : ''}">${c.pct}%</td></tr>`).join('\n')}
</table></div>
${vids
  .map(
    (c) => `<div class="card" id="${c.id}">
<div class="meta">${c.id} · ${c.total.toFixed(1)} s · ${c.rows.length} beats · ${c.pct}% visual beats · render renders/RavionLab_${c.id}.mp4</div>
<h2>${h(c.title)}</h2>
${bar(c)}
<table class="t"><tr><th>#</th><th>frame</th><th>time</th><th>spoken</th><th>on screen</th><th>asset</th><th>source</th><th>treatment</th></tr>
${rows(c)}
</table></div>`,
  )
  .join('\n')}
</div></body></html>`;
writeFileSync(`${ROOT}catalog/index.html`, html);
console.log(`catalog/index.html: ${vids.length} videos, ${vids.reduce((a, c) => a + c.rows.length, 0)} beats, thumbs for ${vids.filter((c) => c.rows[0]?.thumb).length}`);
