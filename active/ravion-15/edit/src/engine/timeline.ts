// Turns a spec (beats cued on spoken phrases) + whisper word times into absolute times.
// Same matching rule as tools/check.mjs: lowercase, strip everything but a-z0-9, find the phrase in order.
export const LEAD = 0.15; // visuals appear this long before the word

export const norm = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
type Word = {w: string; s: number; e: number; n: string};

const prep = (words: any[]): Word[] => words.map((w) => ({...w, n: norm(w.w)})).filter((w) => w.n);

const findAt = (ws: Word[], phrase: string, from: number) => {
  const toks = String(phrase || '').split(/\s+/).map(norm).filter(Boolean);
  if (!toks.length) return -1;
  for (let i = Math.max(0, from); i <= ws.length - toks.length; i++) {
    let ok = true;
    for (let j = 0; j < toks.length; j++)
      if (ws[i + j].n !== toks[j]) {
        ok = false;
        break;
      }
    if (ok) return i;
  }
  return -1;
};

export type Sfx = {t: number; kind: 'whoosh' | 'tick' | 'stamp' | 'ding_ai' | 'ding_auto' | 'impact' | 'click'; vol?: number};
export type Beat = any & {start: number; end: number; tag?: string; tagChanged: boolean; titleIn: boolean; titleOut: boolean};

export const resolve = (spec: any, wordsData: any, duration: number) => {
  const ws = prep(wordsData.words);
  let cursor = 0;
  const beats: Beat[] = [];
  let prevStart = 0;
  spec.beats.forEach((b: any, k: number) => {
    const i = findAt(ws, b.at, cursor);
    let start: number;
    let base: number;
    if (i < 0) {
      start = k === 0 ? 0 : prevStart + 2.5; // unmatched cue: keep going rather than crash
      base = cursor;
    } else {
      start = k === 0 ? 0 : Math.max(0, ws[i].s - LEAD);
      base = i;
      cursor = i + 1;
    }
    prevStart = start;
    const tt = (p?: string): number | null => {
      if (!p) return null;
      const j = findAt(ws, p, base);
      return j < 0 ? null : Math.max(start, ws[j].s - LEAD);
    };
    beats.push({...b, start, _tt: tt});
  });
  // the brand end card waits for the last word, so the punchline before it gets its full time
  const lastWordEnd = ws.length ? ws[ws.length - 1].e : duration;
  const lastB = beats[beats.length - 1];
  if (lastB && lastB.type === 'brand' && beats.length > 1) lastB.start = Math.max(lastB.start, lastWordEnd - 0.05);
  let tag: string | undefined;
  beats.forEach((b, k) => {
    b.end = k < beats.length - 1 ? beats[k + 1].start : duration;
    const newTag = b.tag ?? tag;
    b.tagChanged = k > 0 && newTag !== tag && !!newTag;
    b.tag = newTag;
    tag = newTag;
  });
  beats.forEach((b, k) => {
    const prev = beats[k - 1];
    const next = beats[k + 1];
    b.titleIn = !(prev && prev.title && prev.title === b.title && !b.tagChanged);
    b.titleOut = !(next && next.title && next.title === b.title && !next.tagChanged);
    // resolve sub-cues to local seconds (relative to beat start)
    const loc = (p: string | undefined, fallback: number) => {
      const t = b._tt(p);
      return t == null ? fallback : t - b.start;
    };
    const first = b.titleIn && b.title ? 0.45 : 0.15;
    const list = (b.items || b.lines || []) as any[];
    const step = b.step ?? (b.type === 'news' ? 1.1 : 0.35);
    list.forEach((it, j) => {
      it._t = loc(it.at, first + step * j);
      if (it.tagAt) it._tagT = loc(it.tagAt, it._t + 0.4);
      else it._tagT = it._t + 0.35;
    });
    b._subT = loc(b.subAt, b.titleIn ? 0.5 : 0.2);
    if (b.mark) b.mark._t = loc(b.mark.at, 0.45);
    // real media: when it appears, and when its focus highlight lands
    const mDef = b.type === 'media' ? (b.title && b.titleIn ? 0.3 : 0.05) : b.type === 'post' ? 0.35 : b.type === 'proof' ? 0.3 : b.title && b.titleIn ? 0.5 : 0.15;
    if (b.media) b._mediaT = loc(b.mediaAt, mDef);
    if (b.focus) b.focus = {...b.focus, _t: loc(b.focus.at, (b._mediaT ?? 0.3) + 0.9)};
    // designed props: extra cue points
    if (b.type === 'prop') {
      if (b.stat) b.stat = {...b.stat, _t: loc(b.stat.at, 0.4)};
      if (b.message) b.message = {...b.message, _t: loc(b.message.at, 0.9)};
      if (b.message) b._flipT = loc(b.flipAt, b.message._t + 0.9);
      if (b.from && typeof b.from === 'object') b.from = {...b.from, _t: loc(b.from.at, 0.2)};
      if (b.to && typeof b.to === 'object') b.to = {...b.to, _t: loc(b.to.at, 1.1)};
      if (b.to && typeof b.to === 'object') b._strikeT = loc(b.strikeAt, b.to._t - 0.25);
      if (b.mergeOn || b.prop === 'merge') b.mergeAt = loc(b.mergeOn, 2.0);
      if (b.flood && typeof b.flood.start === 'string') b.flood = {...b.flood, start: loc(b.flood.start, 0.3)};
      if (b.buttonAt) b._buttonT = loc(b.buttonAt, 2);
      if (b.side) b.side = b.side.map((x: any) => ({...x, _t: x.pre ? -10 : loc(x.at, 0.6)}));
      b.propOut = !(next && next.type === 'prop' && next.keep);
    }
    b._leftT = loc(b.leftAt, first);
    b._rightT = loc(b.rightAt, first + 1.0);
    delete b._tt;
  });
  // sound events
  const sfx: Sfx[] = [];
  beats.forEach((b) => {
    if (b.tagChanged) sfx.push({t: b.start - 0.3, kind: 'whoosh', vol: 0.5});
    const list = (b.items || b.lines || []) as any[];
    if (['cards', 'rows', 'prompt', 'chat', 'compare'].includes(b.type)) {
      list.forEach((it) => sfx.push({t: b.start + it._t, kind: 'tick', vol: 0.35}));
      if (b.type === 'compare') {
        sfx.push({t: b.start + b._leftT, kind: 'tick', vol: 0.35});
        sfx.push({t: b.start + b._rightT, kind: 'tick', vol: 0.35});
      }
    }
    if (b.type === 'rows' || b.type === 'chat')
      list.forEach((it) => {
        if (!it.tag) return;
        sfx.push({t: b.start + it._tagT, kind: 'stamp', vol: 0.45});
        if (/^ai$/i.test(it.tag)) sfx.push({t: b.start + it._tagT + 0.02, kind: 'ding_ai', vol: 0.3});
        if (/^automate$/i.test(it.tag)) sfx.push({t: b.start + it._tagT + 0.02, kind: 'ding_auto', vol: 0.3});
      });
    if (b.type === 'stat') sfx.push({t: b.start + 0.35, kind: 'stamp', vol: 0.5});
    if (b.type === 'proof' || b.type === 'post') sfx.push({t: b.start + 0.1, kind: 'tick', vol: 0.35});
    if (b.media && !['proof', 'post'].includes(b.type)) sfx.push({t: b.start + b._mediaT, kind: 'tick', vol: 0.28});
    if (b.focus) sfx.push({t: b.start + b.focus._t, kind: 'tick', vol: 0.3});
    if (b.type === 'news') list.forEach((it) => sfx.push({t: b.start + it._t, kind: 'stamp', vol: 0.32}));
    if (b.type === 'prop') {
      list.forEach((it) => !it.pre && sfx.push({t: b.start + it._t, kind: 'tick', vol: 0.3}));
      (b.side || []).forEach((x: any) => !x.pre && sfx.push({t: b.start + x._t, kind: 'tick', vol: 0.22}));
      if (b.flood) for (let k = 0; k < (b.flood.count || 14); k += 2) sfx.push({t: b.start + (b.flood.start ?? 0.3) + k * (b.flood.every ?? 0.3), kind: 'tick', vol: 0.16});
      if (b.stat) sfx.push({t: b.start + b.stat._t, kind: 'tick', vol: 0.3});
      if (b.message) sfx.push({t: b.start + b.message._t, kind: 'tick', vol: 0.35});
      if (b.prop === 'soldout') sfx.push({t: b.start + b._flipT, kind: 'stamp', vol: 0.55});
      if (b.prop === 'merge') sfx.push({t: b.start + b.mergeAt + 0.55, kind: 'stamp', vol: 0.5});
      if (b.prop === 'price' && b.to) sfx.push({t: b.start + b.to._t, kind: 'stamp', vol: 0.5});
      if (b.prop === 'wave') list.forEach((it) => it.hot && sfx.push({t: b.start + it._t, kind: 'impact', vol: 0.35}));
      if (b.prop === 'screen' && b._buttonT != null) sfx.push({t: b.start + b._buttonT, kind: 'click', vol: 0.45});
    }
    if (b.mark) sfx.push({t: b.start + b.mark._t, kind: 'tick', vol: 0.25});
    if (b.type === 'cta') sfx.push({t: b.start + 1.1, kind: 'click', vol: 0.5});
    if (b.type === 'brand') sfx.push({t: b.start + 0.1, kind: 'impact', vol: 0.6});
  });
  return {beats, sfx: sfx.filter((s) => s.t >= 0 && s.t < duration)};
};
