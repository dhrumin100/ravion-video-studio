// One renderer per beat type. Every renderer gets local time t (s since the beat started) and dur.
// Any beat may carry real media (b.media): it fills the space left under the beat's text (see media.tsx).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, L, clamp01, easeOut, pin} from './theme';
import {HandMark, Label, Rise, Sub, Title, measure, titleSize} from './ui';
import {CountUp, MediaCard, MediaView, sizeOf, useSize} from './media';
import {PROPS} from './props';

type P = {b: any; t: number; dur: number; id: string};

const card = (hot = false, extra: React.CSSProperties = {}): React.CSSProperties => ({
  background: '#fff',
  border: `2px solid ${C.ink}`,
  boxShadow: `5px 5px 0 ${hot ? C.red : C.ink}`,
  ...extra,
});

// fixed-height column (top-aligned), so a media card can take whatever space is left
const Col: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 40}) => (
  <div style={{position: 'absolute', left: L.left, top: L.top, width: L.width, height: L.bottom - L.top, display: 'flex', flexDirection: 'column', gap}}>{children}</div>
);

// wide column for props and big media (860 px: column left edge to just inside the frame)
const WIDE = 860;
const ColW: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 28}) => (
  <div style={{position: 'absolute', left: (1080 - WIDE) / 2, top: L.top, width: WIDE, height: L.bottom - L.top, display: 'flex', flexDirection: 'column', gap}}>{children}</div>
);

// body fade-out over the last 0.25 s
const out = (t: number, dur: number) => 1 - clamp01((t - (dur - 0.25)) / 0.25);
const tSize = (b: any, base: number, withMedia = 80) => (b.title ? (b.media ? Math.min(withMedia, titleSize(b.title, withMedia)) : titleSize(b.title, base)) : undefined);
const M: React.FC<{b: any; t: number; dur: number}> = ({b, t, dur}) => (b.media ? <MediaCard b={b} t={t} dur={dur} cardAt={b._mediaT ?? 0.3} fade={out(t, dur)} /> : null);

// ---------- 1. headline ----------
const Headline: React.FC<P> = ({b, t, dur}) => (
  <Col gap={28}>
    <Title b={b} t={t} dur={dur} size={tSize(b, 100, 84)} />
    {b.sub && (
      <div style={{opacity: out(t, dur)}}>
        <Sub text={b.sub} t={t} at={b._subT} size={b.media ? 42 : 50} />
      </div>
    )}
    <M b={b} t={t} dur={dur} />
  </Col>
);

// ---------- 2. cards ----------
const Cards: React.FC<P> = ({b, t, dur}) => {
  const items = b.items || [];
  const grid = items.length > 4;
  const tight = !!b.media;
  return (
    <Col gap={tight ? 28 : 40}>
      <Title b={b} t={t} dur={dur} size={tSize(b, 92, 76)} />
      <div style={{opacity: out(t, dur), display: grid ? 'grid' : 'flex', flexDirection: 'column', gridTemplateColumns: 'repeat(3, 1fr)', gap: grid ? 18 : tight ? 12 : 16}}>
        {items.map((it: any, j: number) => (
          <Rise key={j} t={t} at={it._t}>
            <div style={card(!!it.hot, {padding: grid ? '14px 16px 16px' : tight ? '12px 20px 14px' : '16px 22px 18px', minHeight: grid ? (tight ? 88 : 104) : 0, display: 'flex', gap: 16, alignItems: 'center'})}>
              {it.image && <Img src={staticFile(it.image)} style={{width: tight ? 64 : 84, height: tight ? 64 : 84, objectFit: 'cover', border: `2px solid ${C.ink}`, flex: 'none'}} />}
              <div style={{minWidth: 0}}>
                {it.label && <Label size={17}>{it.label}</Label>}
                <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: grid ? 30 : tight ? 34 : 40, letterSpacing: -1, lineHeight: 1.1, color: C.ink, marginTop: it.label ? 6 : 0}}>{it.text}</div>
              </div>
            </div>
          </Rise>
        ))}
      </div>
      {b.sub && (
        <div style={{opacity: out(t, dur)}}>
          <Sub text={b.sub} t={t} at={b._subT} size={tight ? 36 : 40} />
        </div>
      )}
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 3. rows with verdict tags ----------
const tagStyle = (tag: string) => {
  const k = String(tag || '').toLowerCase();
  if (k === 'ai') return {row: C.red, text: C.ink, tagBg: C.ink, tagFg: '#fff'};
  if (k === 'automate') return {row: C.ink, text: '#fff', tagBg: '#fff', tagFg: C.ink};
  if (k === 'works') return {row: C.fill, text: C.grey, tagBg: C.grey, tagFg: '#fff'};
  return {row: C.redLight, text: C.ink, tagBg: C.redText, tagFg: '#fff'};
};
const Rows: React.FC<P> = ({b, t, dur}) => {
  const items = b.items || [];
  const tight = !!b.media;
  return (
    <Col gap={tight ? 28 : 40}>
      <Title b={b} t={t} dur={dur} size={tSize(b, 92, 76)} />
      <div style={{opacity: out(t, dur), display: 'flex', flexDirection: 'column', gap: tight ? 10 : 12}}>
        {items.map((it: any, j: number) => {
          const s = tagStyle(it.tag);
          const on = it.tag ? clamp01((t - it._tagT) / 0.12) : 0;
          const stamp = it.tag ? easeOut((t - it._tagT) / 0.3) : 0;
          return (
            <Rise key={j} t={t} at={it._t}>
              <div style={{height: tight ? 60 : 68, border: `2px solid ${C.ink}`, background: on ? s.row : '#fff', display: 'flex', alignItems: 'center', padding: '0 14px 0 20px', gap: 18}}>
                <Label size={17} color={on ? s.text : C.grey}>{String(j + 1).padStart(2, '0')}</Label>
                <div style={{flex: 1, fontFamily: F.sans, fontWeight: 500, fontSize: tight ? 28 : 30, letterSpacing: -0.5, color: on ? s.text : C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.text}</div>
                {it.tag && stamp > 0 && (
                  <div style={{background: s.tagBg, color: s.tagFg, fontFamily: F.mono, fontWeight: 500, fontSize: 17, letterSpacing: 2, padding: '8px 10px', textTransform: 'uppercase', transform: `scale(${1.6 - 0.6 * stamp})`, opacity: clamp01(stamp * 1.5)}}>
                    {it.tag}
                  </div>
                )}
              </div>
            </Rise>
          );
        })}
      </div>
      {b.sub && (
        <div style={{opacity: out(t, dur)}}>
          <Sub text={b.sub} t={t} at={b._subT} size={tight ? 36 : 40} />
        </div>
      )}
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 4. proof (source card; media inside it) ----------
const KIND: Record<string, string> = {post: 'Post', article: 'Article', paper: 'Paper', video: 'Video', doc: 'Official'};
const shortUrl = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '');
const Proof: React.FC<P> = ({b, t, dur}) => {
  const items = b.items || [];
  const hasTitle = !!b.title;
  const head = (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 22px', borderBottom: `2px solid ${C.ink}`}}>
        <Label color={C.redText}>{`Proof · ${KIND[b.kind] || 'Source'}`}</Label>
        <Label>{b.date || ''}</Label>
      </div>
      <div style={{padding: '18px 22px 16px'}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, letterSpacing: -0.5, color: C.ink}}>{b.source}</div>
        {b.headline && <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, lineHeight: 1.18, letterSpacing: -0.5, color: C.ink, marginTop: 8}}>{b.headline}</div>}
      </div>
    </>
  );
  const foot = (
    <>
      {b.quote && (
        <div style={{margin: '4px 22px 4px', paddingLeft: 18, borderLeft: `6px solid ${C.red}`, fontFamily: F.sans, fontWeight: 500, fontSize: 30, lineHeight: 1.22, color: C.ink, letterSpacing: -0.3}}>
          “{b.quote}”
        </div>
      )}
      {b.stat && (
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16, margin: '8px 22px 0'}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 76, letterSpacing: -3, color: C.redText}}>{b.stat.value}</div>
          <Label size={20} color={C.ink}>{b.stat.label}</Label>
        </div>
      )}
      <div style={{padding: '12px 22px 16px'}}>
        <Label size={17} style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: 1.5, textTransform: 'none'}}>
          {b.credit && b.media ? `${b.credit} · source: ${shortUrl(b.url) || b.source}` : `source: ${shortUrl(b.url) || b.source}`}
        </Label>
      </div>
    </>
  );
  const after =
    items.length > 0 ? (
      <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
        {items.map((it: any, j: number) => (
          <Rise key={j} t={t} at={it._t}>
            <div style={{display: 'flex', gap: 14, alignItems: 'baseline', fontFamily: F.sans, fontWeight: 500, fontSize: 32, letterSpacing: -0.5, color: C.ink}}>
              <span style={{color: C.redText, fontWeight: 600}}>→</span>
              <span>{it.text}</span>
            </div>
          </Rise>
        ))}
      </div>
    ) : undefined;
  return (
    <Col gap={30}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(80, titleSize(b.title, 80)) : undefined} />
      <MediaCard b={b} t={t} dur={dur} head={head} foot={foot} after={after} pad={22} cardAt={hasTitle && b.titleIn ? 0.25 : 0.05} fade={out(t, dur)} />
    </Col>
  );
};

// ---------- 5. stat ----------
const parseNum = (v: string) => {
  const m = /^([^\d]*)([\d][\d,]*\.?\d*)(.*)$/.exec(String(v));
  if (!m) return null;
  return {pre: m[1], num: parseFloat(m[2].replace(/,/g, '')), dec: (m[2].split('.')[1] || '').length, post: m[3], comma: m[2].includes(',')};
};
const Stat: React.FC<P> = ({b, t, dur}) => {
  const pn = parseNum(b.value);
  const c = easeOut((t - 0.35) / 0.7);
  let shown = b.value;
  if (pn) {
    const n = pn.num * c;
    let s = n.toFixed(pn.dec);
    if (pn.comma) s = Number(s).toLocaleString('en-US', {minimumFractionDigits: pn.dec, maximumFractionDigits: pn.dec});
    shown = pn.pre + s + pn.post;
  }
  const len = String(b.value).length;
  let big = len <= 5 ? 220 : len <= 8 ? 170 : 120;
  if (b.media) big = Math.min(big, 150);
  const st = easeOut((t - 0.35) / 0.3);
  return (
    <Col gap={b.media ? 20 : 26}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(b.media ? 72 : 80, titleSize(b.title, b.media ? 72 : 80)) : undefined} />
      <div style={{opacity: out(t, dur), textAlign: 'center'}}>
        {b.from && (
          <Rise t={t} at={0.1}>
            <div style={{position: 'relative', display: 'inline-block', fontFamily: F.sans, fontWeight: 600, fontSize: 90, letterSpacing: -3, color: C.mid}}>
              {b.from}
              <HandMark type="strike" t={t} at={0.3} w={measure(String(b.from), 90)} h={94} color={C.redText} />
            </div>
          </Rise>
        )}
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: big, letterSpacing: -6, lineHeight: 1, color: C.redText, transform: `scale(${1.25 - 0.25 * st})`, transformOrigin: 'center center', opacity: clamp01(st * 1.4)}}>{shown}</div>
        <Rise t={t} at={0.6}>
          <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: b.media ? 38 : 46, lineHeight: 1.18, letterSpacing: -0.5, color: C.ink, marginTop: b.media ? 12 : 18, maxWidth: L.width, margin: `${b.media ? 12 : 18}px auto 0`}}>{b.label}</div>
        </Rise>
        {b.source && (
          <Rise t={t} at={0.8}>
            <Label style={{marginTop: b.media ? 14 : 22}}>{`Source · ${b.source}`}</Label>
          </Rise>
        )}
      </div>
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 6. compare ----------
const Compare: React.FC<P> = ({b, t, dur}) => {
  const tight = !!b.media;
  const side = (s: any, at: number, right: boolean) => (
    <Rise t={t} at={at} style={{flex: 1}}>
      <div style={card(right, {background: right ? '#fff' : C.fill, padding: 0, minHeight: tight ? 0 : 360})}>
        <div style={{background: right ? C.red : C.ink, color: right ? C.ink : '#fff', padding: '12px 16px'}}>
          <Label color={right ? C.ink : '#fff'}>{s?.label}</Label>
        </div>
        <div style={{padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: tight ? 10 : 14}}>
          {(s?.items || []).map((x: string, j: number) => (
            <Rise key={j} t={t} at={at + 0.25 + j * 0.3} dy={16}>
              <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: tight ? 27 : 30, lineHeight: 1.15, letterSpacing: -0.5, color: right ? C.ink : C.grey, textDecoration: right ? 'none' : 'line-through', textDecorationColor: C.mid}}>{x}</div>
            </Rise>
          ))}
        </div>
      </div>
    </Rise>
  );
  return (
    <Col gap={tight ? 28 : 40}>
      <Title b={b} t={t} dur={dur} size={tSize(b, 92, 76)} />
      <div style={{display: 'flex', gap: 22, opacity: out(t, dur)}}>
        {side(b.left, b._leftT, false)}
        {side(b.right, b._rightT, true)}
      </div>
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 7. prompt (typed commands) ----------
const Prompt: React.FC<P> = ({b, t, dur}) => {
  const lines = b.lines || [];
  return (
    <Col gap={b.media ? 28 : 40}>
      <Title b={b} t={t} dur={dur} size={tSize(b, 92, 76)} />
      <div style={{opacity: out(t, dur), display: 'flex', flexDirection: 'column', gap: 16}}>
        {lines.map((ln: any, j: number) => {
          const n = Math.floor(clamp01((t - ln._t) * 38 / Math.max(1, ln.text.length)) * ln.text.length);
          const typing = t >= ln._t && n < ln.text.length;
          const next = lines[j + 1];
          const caret = (typing || (!next && t >= ln._t) || (next && t < next._t && t >= ln._t)) && Math.floor(t * 2) % 2 === 0;
          return (
            <Rise key={j} t={t} at={ln._t} dy={20} d={0.25}>
              <div style={card(j === lines.length - 1 && t >= ln._t && !next, {padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'flex-start'})}>
                <span style={{fontFamily: F.mono, fontWeight: 500, fontSize: 30, color: C.redText}}>›</span>
                <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, lineHeight: 1.2, letterSpacing: -0.5, color: C.ink}}>
                  {ln.text.slice(0, n)}
                  <span style={{display: 'inline-block', width: 3, height: 34, marginLeft: 3, verticalAlign: -6, background: caret ? C.ink : 'transparent'}} />
                </span>
              </div>
            </Rise>
          );
        })}
      </div>
      {b.sub && (
        <div style={{opacity: out(t, dur)}}>
          <Sub text={b.sub} t={t} at={b._subT} size={40} />
        </div>
      )}
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 8. chat ----------
const Chat: React.FC<P> = ({b, t, dur}) => {
  const items = b.items || [];
  return (
    <Col gap={b.media ? 28 : 40}>
      <Title b={b} t={t} dur={dur} size={tSize(b, 92, 76)} />
      <div style={{opacity: out(t, dur), display: 'flex', flexDirection: 'column', gap: b.media ? 12 : 18}}>
        {items.map((it: any, j: number) => {
          const stamp = it.tag ? easeOut((t - it._tagT) / 0.3) : 0;
          const s = tagStyle(it.tag);
          return (
            <Rise key={j} t={t} at={it._t}>
              <div style={card(false, {padding: '14px 20px 18px', marginRight: j % 2 ? 0 : 60, marginLeft: j % 2 ? 60 : 0})}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <Label>{it.from || 'Message'}</Label>
                  {it.tag && stamp > 0 && (
                    <div style={{background: /^(ai|automate|works)$/i.test(it.tag) ? s.tagBg : C.red, color: /^(ai|automate|works)$/i.test(it.tag) ? s.tagFg : C.ink, fontFamily: F.mono, fontWeight: 500, fontSize: 17, letterSpacing: 2, padding: '6px 10px', textTransform: 'uppercase', transform: `scale(${1.6 - 0.6 * stamp})`, opacity: clamp01(stamp * 1.5)}}>
                      {it.tag}
                    </div>
                  )}
                </div>
                <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 31, lineHeight: 1.2, letterSpacing: -0.4, color: C.ink, marginTop: 8}}>{it.text}</div>
              </div>
            </Rise>
          );
        })}
      </div>
      <M b={b} t={t} dur={dur} />
    </Col>
  );
};

// ---------- 9. CTA ----------
const Button: React.FC<{text: string; t: number; at: number; pressAt: number}> = ({text, t, at, pressAt}) => {
  const a = pin(t, at, 0.35);
  const press = Math.max(0, 1 - Math.abs(t - pressAt) / 0.12);
  return (
    <div style={{opacity: a, transform: `translateY(${(1 - a) * 30}px)`, textAlign: 'center'}}>
      <div style={{display: 'inline-block', background: C.red, border: `2px solid ${C.ink}`, boxShadow: `${8 - 6 * press}px ${8 - 6 * press}px 0 ${C.ink}`, transform: `translate(${6 * press}px, ${6 * press}px)`, padding: '22px 34px', fontFamily: F.sans, fontWeight: 600, fontSize: 46, letterSpacing: -1, color: C.ink}}>
        {text}
      </div>
    </div>
  );
};
const Cta: React.FC<P> = ({b, t, dur}) => (
  <Col gap={44}>
    <Title b={b} t={t} dur={dur} />
    <Button text={b.button || 'Comment it'} t={t} at={0.5} pressAt={1.1} />
    <Sub text={b.sub} t={t} at={0.8} size={44} />
    <Rise t={t} at={1.2}>
      <Label color={C.ink} size={20} style={{textAlign: 'center'}}>Ravion Lab</Label>
    </Rise>
  </Col>
);

// ---------- 10. brand end card (matches the intro's last card) ----------
const Brand: React.FC<P> = ({b, t}) => {
  const a = pin(t, 0, 0.35);
  return (
    <Col gap={0}>
      <div style={{opacity: a, transform: `translateY(${(1 - a) * 40}px)`, position: 'relative', display: 'inline-block', alignSelf: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 136, letterSpacing: -3, lineHeight: 1.04, color: C.ink}}>Ravion Lab</div>
        <div style={{height: 8, background: C.redText, marginTop: 6, width: `${easeOut((t - 0.3) / 0.45) * 100}%`}} />
      </div>
      <Rise t={t} at={0.5}>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 40, letterSpacing: -0.5, color: C.grey, marginTop: 14, textAlign: 'center'}}>{b.sub || 'Find where AI fits in your business.'}</div>
      </Rise>
      <div style={{marginTop: 70}}>
        <Button text={b.button || 'Book a free audit'} t={t} at={0.8} pressAt={1.6} />
      </div>
      <Rise t={t} at={1.1} style={{marginTop: 64, textAlign: 'center'}}>
        <Label size={18}>Email</Label>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 38, color: C.ink, marginTop: 8}}>dhrumin@ravionlab.com</div>
      </Rise>
      <Rise t={t} at={1.3} style={{marginTop: 34, textAlign: 'center'}}>
        <Label size={18}>Phone / WhatsApp</Label>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 38, color: C.ink, marginTop: 8}}>+91 63559 17400</div>
      </Rise>
    </Col>
  );
};

// ---------- 11. media (big b-roll: the real place / product / demo) ----------
// numbered task chips laid over a picture (e.g. the manual steps someone has to do)
const Chips: React.FC<{b: any; t: number}> = ({b, t}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center'}}>
    {(b.items || []).map((it: any, k: number) => {
      const a = pin(t, it._t, 0.35);
      return (
        <div key={k} style={{...card(!!it.hot, {padding: '12px 20px 13px', display: 'flex', alignItems: 'center', gap: 16}), opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
          <Label size={17} color={C.redText}>{String(k + 1).padStart(2, '0')}</Label>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: -1, color: C.ink, lineHeight: 1.1}}>{it.text}</div>
        </div>
      );
    })}
  </div>
);

// full frame: the clip fills the whole page inside the border, the headline sits on a white label card
const FX = 44;
const FullMedia: React.FC<P> = ({b, t, dur}) => {
  const o = out(t, dur);
  const w = 1080 - FX * 2;
  const h = 1920 - FX * 2;
  const rv = easeOut((t - (b._mediaT ?? 0)) / 0.5);
  const ta = b.titleIn ? pin(t, 0.15, 0.35) : 1;
  return (
    <>
      <div style={{position: 'absolute', left: FX, top: FX, width: w, height: h, overflow: 'hidden', opacity: o, clipPath: `inset(${(1 - rv) * 50}% 0 ${(1 - rv) * 50}% 0)`}}>
        <MediaView b={b} t={t} dur={dur} w={w} h={h} />
      </div>
      {b.title && (
        <div style={{position: 'absolute', left: 0, right: 0, top: L.top - 70, display: 'flex', justifyContent: 'center', opacity: ta * o, transform: `translateY(${(1 - ta) * 30}px)`}}>
          <div style={{...card(true, {padding: '18px 26px 20px'})}}>
            <Title b={{...b, titleIn: false, titleOut: false}} t={t} dur={dur} size={Math.min(84, titleSize(b.title, 84))} />
          </div>
        </div>
      )}
      {b.items && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', opacity: o}}>
          <Chips b={b} t={t} />
        </div>
      )}
      {b.credit && (
        <div style={{position: 'absolute', right: 70, bottom: 470, background: '#fff', border: `2px solid ${C.ink}`, padding: '6px 12px', opacity: o * pin(t, 0.6, 0.3)}}>
          <Label size={14} style={{textTransform: 'none', letterSpacing: 1}}>{b.credit}</Label>
        </div>
      )}
    </>
  );
};

const MediaBeat: React.FC<P> = (p) => {
  const {b, t, dur} = p;
  if (b.full) return <FullMedia {...p} />;
  if (b.fill)
    return (
      <ColW gap={28}>
        <Title b={b} t={t} dur={dur} size={b.title ? Math.min(80, titleSize(b.title, 80)) : undefined} />
        <MediaCard b={b} t={t} dur={dur} fill cardAt={b._mediaT ?? 0} fade={out(t, dur)} overlay={b.items ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center'}}><Chips b={b} t={t} /></div> : undefined} />
      </ColW>
    );
  return (
    <Col gap={28}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(80, titleSize(b.title, 80)) : undefined} />
      {b.sub && (
        <div style={{opacity: out(t, dur)}}>
          <Sub text={b.sub} t={t} at={b._subT} size={40} />
        </div>
      )}
      <MediaCard b={b} t={t} dur={dur} narrow={!b.pan && !b.focus} cardAt={b._mediaT ?? 0} fade={out(t, dur)} />
    </Col>
  );
};

// ---------- designed prop (animated mock-up of what the voice describes) ----------
const PropBeat: React.FC<P> = ({b, t, dur}) => {
  const [ref, w, h] = useSize();
  const Comp = PROPS[b.prop] || PROPS.phone;
  const a = b.keep ? 1 : pin(t, 0.15, 0.4);
  const o = b.propOut === false ? 1 : out(t, dur);
  return (
    <ColW gap={26}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(80, titleSize(b.title, 80)) : undefined} />
      <div ref={ref} style={{flex: '1 1 0', minHeight: 0, position: 'relative', opacity: a * o, transform: `translateY(${(1 - a) * 40}px)`}}>
        {w > 0 && h > 0 && <Comp b={b} t={t} dur={dur} w={w - 8} h={h} />}
      </div>
      <Label size={14} style={{opacity: o * (b.keep ? 1 : pin(t, 0.5, 0.3)), textTransform: 'none', letterSpacing: 1, flex: 'none', textAlign: 'center'}}>
        {b.credit || 'Illustration · Ravion Lab'}
      </Label>
    </ColW>
  );
};

// ---------- 12. post (the original social post, rebuilt in Ravion style) ----------
const GLYPH: Record<string, string> = {x: 'X', twitter: 'X', linkedin: 'in', youtube: 'YT', threads: '@', reddit: 'r/', instagram: 'IG', github: 'GH', blog: 'B'};
const Post: React.FC<P> = ({b, t, dur}) => {
  const text = String(b.text || '');
  const fs = text.length < 120 ? 34 : text.length < 200 ? 31 : 28;
  const head = (
    <div style={{padding: '18px 22px 16px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        {b.avatar ? (
          <Img src={staticFile(b.avatar)} style={{width: 68, height: 68, border: `2px solid ${C.ink}`, objectFit: 'cover', flex: 'none'}} />
        ) : (
          <div style={{width: 68, height: 68, border: `2px solid ${C.ink}`, background: C.fill, flex: 'none'}} />
        )}
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 32, letterSpacing: -0.8, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{b.name}</div>
          <Label size={18} style={{textTransform: 'none', letterSpacing: 1, marginTop: 4}}>{b.handle}</Label>
        </div>
        <div style={{width: 54, height: 54, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 26, flex: 'none'}}>
          {GLYPH[String(b.network || 'x').toLowerCase()] || String(b.network || 'X').slice(0, 2)}
        </div>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: fs, lineHeight: 1.24, letterSpacing: -0.4, color: C.ink, marginTop: 16, display: '-webkit-box', WebkitLineClamp: b.media ? 5 : 10, WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-line'} as React.CSSProperties}>
        {text}
      </div>
    </div>
  );
  const foot = (
    <div style={{display: 'flex', gap: 22, alignItems: 'center', padding: '12px 22px 16px', borderTop: `2px solid ${C.ink}`}}>
      {b.date && <Label>{b.date}</Label>}
      {b.views && (
        <Label color={C.ink}>
          <CountUp value={b.views} t={t} at={0.5} /> views
        </Label>
      )}
      {b.likes && (
        <Label color={C.ink}>
          <CountUp value={b.likes} t={t} at={0.6} /> likes
        </Label>
      )}
      <div style={{flex: 1}} />
      <Label color={C.redText}>{`${b.network || 'X'} · Post`}</Label>
    </div>
  );
  return (
    <Col gap={28}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(76, titleSize(b.title, 76)) : undefined} />
      <MediaCard b={{...b, caption: undefined, credit: undefined}} t={t} dur={dur} head={head} foot={foot} pad={22} hot cardAt={b.title && b.titleIn ? 0.25 : 0.05} fade={out(t, dur)} />
    </Col>
  );
};

// ---------- 13. news (headline stack: it's real, it's reported) ----------
const NewsCard: React.FC<{it: any; height?: number}> = ({it, height}) => (
  <div style={card(false, {height, display: 'flex', flexDirection: 'column', overflow: 'hidden'})}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: `2px solid ${C.ink}`, background: '#fff', flex: 'none'}}>
      <Label color={C.redText} size={18}>{it.outlet}</Label>
      <Label size={17}>{it.date || ''}</Label>
    </div>
    <div style={{padding: '14px 20px 16px', fontFamily: F.sans, fontWeight: 600, fontSize: 36, lineHeight: 1.12, letterSpacing: -1, color: C.ink, flex: 'none', background: '#fff'}}>{it.headline}</div>
    {it.image && height && (
      <div style={{flex: '1 1 0', minHeight: 0, borderTop: `2px solid ${C.ink}`, overflow: 'hidden', background: '#fff'}}>
        <Img src={staticFile(it.image)} style={{width: '100%', height: 'auto', display: 'block'}} />
      </div>
    )}
    {!it.image && height && (
      <div style={{flex: '1 1 0', minHeight: 0, borderTop: `2px solid ${C.ink}`, overflow: 'hidden', background: C.fill, padding: '26px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 10}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 72, letterSpacing: -3, lineHeight: 1, color: C.mid}}>{it.outlet}</div>
        <Label size={17}>{it.date ? `Published ${it.date}` : 'Published'}</Label>
      </div>
    )}
  </div>
);
// rough height of a news card: header + headline lines + image at full width
const newsH = (it: any, w: number) => {
  const lines = Math.ceil(String(it.headline || '').length / 34);
  const s = it.image ? sizeOf(it.image) : null;
  return 54 + 32 + lines * 40.5 + (s ? 2 + (w - 4) * (s.h / s.w) : 0) + 4;
};
const NewsStack: React.FC<{items: any[]; t: number; dur: number}> = ({items, t, dur}) => {
  const [ref, aw, ah] = useSize();
  const peek = 58;
  const n = items.length;
  const cw = aw - 6;
  const cardH = Math.max(200, Math.min(ah - 6 - (n - 1) * peek, Math.max(...items.map((it) => newsH(it, cw)))));
  return (
    <div ref={ref} style={{flex: '1 1 0', minHeight: 0, position: 'relative', opacity: out(t, dur)}}>
      {aw > 0 &&
        items.map((it, k) => {
          const a = pin(t, it._t, 0.45);
          if (a <= 0) return null;
          return (
            <div key={k} style={{position: 'absolute', left: 0, top: k * peek, width: cw, opacity: a, transform: `translateY(${(1 - a) * 120}px) scale(${1.03 - 0.03 * a})`, transformOrigin: 'top left'}}>
              <NewsCard it={it} height={cardH} />
            </div>
          );
        })}
    </div>
  );
};
const News: React.FC<P> = ({b, t, dur}) => {
  const items = b.items || [];
  const stack = items.some((it: any) => it.image);
  return (
    <Col gap={28}>
      <Title b={b} t={t} dur={dur} size={b.title ? Math.min(76, titleSize(b.title, 76)) : undefined} />
      {stack ? (
        <NewsStack items={items} t={t} dur={dur} />
      ) : (
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, opacity: out(t, dur)}}>
          {items.map((it: any, k: number) => (
            <Rise key={k} t={t} at={it._t} dy={50} d={0.4}>
              <NewsCard it={it} />
            </Rise>
          ))}
        </div>
      )}
    </Col>
  );
};

export const BEATS: Record<string, React.FC<P>> = {
  headline: Headline,
  cards: Cards,
  rows: Rows,
  proof: Proof,
  stat: Stat,
  compare: Compare,
  prompt: Prompt,
  chat: Chat,
  cta: Cta,
  brand: Brand,
  media: MediaBeat,
  post: Post,
  news: News,
  prop: PropBeat,
};
