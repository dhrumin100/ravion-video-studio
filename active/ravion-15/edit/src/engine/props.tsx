// Designed props: animated product mock-ups drawn in the Ledger style (ink borders, hard shadows, red accents).
// Each prop gets the space left under the title (w x h) and the beat's items (with cue times _t from timeline.ts).
// They illustrate what the voice describes; the beat carries "Illustration" as its credit, so nothing reads as a real screenshot.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, clamp01, easeOut, pin} from './theme';
import {HandMark, Label} from './ui';

export type PropP = {b: any; t: number; dur: number; w: number; h: number};

const box = (hot = false, extra: React.CSSProperties = {}): React.CSSProperties => ({
  background: '#fff',
  border: `2px solid ${C.ink}`,
  boxShadow: `5px 5px 0 ${hot ? C.red : C.ink}`,
  ...extra,
});
const sans = (size: number, weight = 600, color: string = C.ink, extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F.sans, fontWeight: weight, fontSize: size, letterSpacing: size > 30 ? -1 : -0.3, lineHeight: 1.12, color, ...extra});
const back = (k: number) => {
  // small overshoot, for things that pop in
  const c = 1.7;
  const x = clamp01(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const Pic: React.FC<{src?: string; w: number | string; h: number | string; style?: React.CSSProperties; pos?: string}> = ({src, w, h, style, pos}) =>
  src ? (
    <Img src={staticFile(src)} style={{width: w, height: h, objectFit: 'cover', objectPosition: pos || 'center', display: 'block', ...style}} />
  ) : (
    <div style={{width: w, height: h, background: C.fill, ...style}} />
  );
const initials = (s: string) =>
  String(s || '?')
    .split(/\s+/)
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
const count = (n: number, k: number) => {
  const v = Math.round(n * easeOut(k));
  return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v);
};
/** item visible from its cue; `pre` items are already there when the beat starts */
const at = (it: any) => (it.pre ? -10 : it._t ?? 0);

// ---------- phone: a chat that fills up (bottom-anchored, older messages slide up) ----------
const Bubble: React.FC<{m: any; w: number; t: number}> = ({m, w, t}) => {
  const out = !!m.out;
  const bw = m.kind === 'post' ? w - 36 : m.kind === 'text' || m.kind === 'voice' ? Math.min(w - 70, m.kind === 'voice' ? 330 : 360) : w - 90;
  const bg = out ? C.ink : '#fff';
  const fg = out ? '#fff' : C.ink;
  const markAt = m.markAt ?? at(m) + 0.6;
  return (
    <div style={{display: 'flex', justifyContent: out ? 'flex-end' : 'flex-start', padding: '0 14px'}}>
      <div style={{width: m.kind === 'text' ? 'auto' : bw, maxWidth: bw, background: bg, border: `2px solid ${C.ink}`, boxShadow: m.hot ? `4px 4px 0 ${C.red}` : 'none', padding: m.kind === 'photo' || m.kind === 'album' || m.kind === 'post' ? 6 : '10px 14px 9px'}}>
        {m.from && (
          <Label size={14} color={out ? C.red : C.redText} style={{letterSpacing: 1.5, padding: m.kind === 'photo' || m.kind === 'album' || m.kind === 'post' ? '4px 6px 6px' : '0 0 4px'}}>
            {m.from}
          </Label>
        )}
        {m.kind === 'photo' && <Pic src={m.image} w="100%" h={m.imgH || 170} pos={m.pos} />}
        {m.kind === 'album' && (
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4}}>
            {(m.images || []).slice(0, 4).map((s: string, k: number) => (
              <Pic key={k} src={s} w="100%" h={m.imgH || 110} />
            ))}
          </div>
        )}
        {m.kind === 'voice' && (
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 40, height: 40, borderRadius: 20, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
              <div style={{width: 0, height: 0, borderTop: '9px solid transparent', borderBottom: '9px solid transparent', borderLeft: `14px solid #fff`, marginLeft: 4}} />
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 3, flex: 1, height: 36}}>
              {Array.from({length: 26}).map((_, k) => {
                const hgt = 6 + Math.abs(Math.sin(k * 1.7) * 22 + Math.sin(k * 0.6) * 8);
                const played = clamp01((t - at(m) - 0.3) / 2.2) * 26 > k;
                return <div key={k} style={{width: 4, height: hgt, background: played ? C.redText : C.mid}} />;
              })}
            </div>
            <Label size={15} color={C.grey} style={{letterSpacing: 1}}>
              {m.len || '0:47'}
            </Label>
          </div>
        )}
        {m.kind === 'post' && (
          <div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4}}>
              {(m.images || []).slice(0, 3).map((s: string, k: number) => (
                <Pic key={k} src={s} w="100%" h={m.imgH || 120} />
              ))}
            </div>
            <div style={{padding: '10px 8px 4px', display: 'flex', flexDirection: 'column', gap: 6}}>
              {(m.lines || []).map((l: string, k: number) => {
                const [name, price] = String(l).split('|');
                return (
                  <div key={k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, opacity: pin(t, at(m) + 0.35 + k * 0.2, 0.3)}}>
                    <span style={sans(22, 500, '#fff')}>{name}</span>
                    {price && <span style={{fontFamily: F.mono, fontSize: 21, color: C.red, fontWeight: 500}}>{price}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {(m.text || m.kind === 'text') && (
          <div style={{...sans(m.kind === 'text' ? 27 : 24, 500, fg), padding: m.kind === 'photo' || m.kind === 'album' ? '8px 6px 2px' : 0, position: 'relative'}}>
            {m.text}
          </div>
        )}
        {m.mark && (
          <div style={{position: 'relative', marginTop: 8, display: 'inline-block'}}>
            <div style={{...sans(20, 500, C.redText), background: C.redLight, padding: '4px 10px'}}>{m.mark}</div>
            <HandMark type="circle" t={t} at={markAt} w={m.mark.length * 11 + 24} h={34} width={5} />
          </div>
        )}
        {m.time && (
          <Label size={13} color={out ? C.mid : C.grey} style={{textAlign: 'right', letterSpacing: 1, padding: m.kind === 'photo' || m.kind === 'album' || m.kind === 'post' ? '2px 6px 2px' : '4px 0 0'}}>
            {m.time}
          </Label>
        )}
      </div>
    </div>
  );
};

export const Phone: React.FC<PropP> = ({b, t, w, h}) => {
  const ph = h;
  const pw = Math.min(w * (b.side || b.stat ? 0.46 : 0.62), ph * 0.53);
  const items = (b.items || []) as any[];
  // flood: a fast stream of photo messages (no cue words, just a rhythm)
  const flood = b.flood
    ? Array.from({length: b.flood.count || 14}).map((_, k) => {
        const imgs = b.flood.images || [];
        const album = k % 3 === 1;
        return {
          kind: album ? 'album' : 'photo',
          image: imgs[k % imgs.length],
          images: [0, 1, 2, 3].map((j) => imgs[(k + j + 1) % imgs.length]),
          from: (b.flood.from || ['Supplier A', 'Supplier B', 'Supplier C'])[k % 3],
          time: `10:${String(2 + k * 3).padStart(2, '0')}`,
          imgH: album ? 92 : 150,
          _t: (b.flood.start ?? 0.3) + k * (b.flood.every ?? 0.3),
        };
      })
    : [];
  const msgs = [...items, ...flood];
  const stat = b.stat;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: b.side || stat ? 0 : (w - pw) / 2, top: 0, width: pw, height: ph, background: C.ink, borderRadius: 54, padding: 11, boxShadow: `8px 8px 0 ${C.red}`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', background: C.fill, display: 'flex', flexDirection: 'column'}}>
          {/* status + header */}
          <div style={{background: '#fff', borderBottom: `2px solid ${C.ink}`, padding: '16px 20px 12px', flex: 'none'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
              <Label size={14} color={C.ink} style={{letterSpacing: 1}}>
                9:41
              </Label>
              <div style={{width: 90, height: 22, borderRadius: 11, background: C.ink, marginTop: -4}} />
              <Label size={14} color={C.ink} style={{letterSpacing: 1}}>
                5G
              </Label>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 46, height: 46, borderRadius: 23, background: b.chatColor || C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 17, fontWeight: 500, flex: 'none'}}>
                {initials(b.chat || 'Suppliers')}
              </div>
              <div style={{minWidth: 0}}>
                <div style={{...sans(23, 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{b.chat || 'Suppliers'}</div>
                <Label size={13} style={{letterSpacing: 1}}>
                  {b.chatSub || '14 members'}
                </Label>
              </div>
            </div>
          </div>
          {/* messages, newest at the bottom */}
          <div style={{flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 0, paddingBottom: 14, overflow: 'hidden'}}>
            {msgs.map((m, k) => {
              const a = m.pre ? 1 : clamp01((t - at(m)) / 0.32);
              if (a <= 0) return null;
              const e = easeOut(a);
              return (
                <div key={k} style={{display: 'grid', gridTemplateRows: `${e}fr`, flex: 'none'}}>
                  <div style={{minHeight: 0, overflow: 'hidden', paddingTop: 12}}>
                    <div style={{opacity: e, transform: `translateY(${(1 - e) * 24}px) scale(${0.96 + 0.04 * e})`, transformOrigin: m.out ? 'right bottom' : 'left bottom'}}>
                      <Bubble m={m} w={pw - 22} t={t} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* composer */}
          <div style={{background: '#fff', borderTop: `2px solid ${C.ink}`, padding: '12px 16px 20px', flex: 'none', display: 'flex', gap: 10, alignItems: 'center'}}>
            <div style={{flex: 1, height: 40, border: `2px solid ${C.mid}`, borderRadius: 20, padding: '0 14px', display: 'flex', alignItems: 'center'}}>
              <Label size={13} color={C.mid} style={{letterSpacing: 1}}>
                Message
              </Label>
            </div>
            <div style={{width: 40, height: 40, borderRadius: 20, background: C.ink}} />
          </div>
        </div>
      </div>
      {stat && <PhoneStat stat={stat} t={t} x={pw + 40} w={w - pw - 40} />}
      {b.side && (
        <div style={{position: 'absolute', left: pw + 40, top: 30, width: w - pw - 40, display: 'flex', flexDirection: 'column', gap: 22}}>
          {(b.side as any[]).map((s, k) => {
            const a = pin(t, s._t ?? at(s), 0.35);
            return (
              <div key={k} style={{...box(!!s.hot, {padding: '18px 22px 20px'}), opacity: a, transform: `translateX(${(1 - a) * 40}px)`}}>
                {s.label && <Label size={16} color={s.hot ? C.redText : C.grey}>{s.label}</Label>}
                <div style={sans(40, 600, C.ink, {marginTop: s.label ? 8 : 0, letterSpacing: -1.2})}>{s.text}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PhoneStat: React.FC<{stat: any; t: number; x: number; w: number}> = ({stat, t, x, w}) => {
  const a = pin(t, stat._t ?? 0.4, 0.4);
  const k = clamp01((t - (stat._t ?? 0.4)) / (stat.d ?? 3.2));
  const n = Math.round((stat.value || 0) * easeOut(k));
  return (
    <div style={{position: 'absolute', left: x, top: 40, width: w, opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>
      <div style={box(true, {padding: '22px 24px 20px'})}>
        <Label size={16}>{stat.label}</Label>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 120, letterSpacing: -6, lineHeight: 1, color: C.redText, marginTop: 10}}>
          {stat.prefix || ''}
          {n.toLocaleString('en-US')}
        </div>
        {stat.sub && <div style={sans(26, 500, C.grey, {marginTop: 10})}>{stat.sub}</div>}
      </div>
      {(stat.groups || []).map((g: any, j: number) => {
        const ga = pin(t, (stat._t ?? 0.4) + 0.5 + j * 0.25, 0.3);
        const name = typeof g === 'string' ? g : g.name;
        const n = typeof g === 'string' ? [84, 213, 57, 129][j % 4] : g.n;
        return (
          <div key={j} style={{...box(false, {padding: '16px 18px', marginTop: 18}), display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, opacity: ga, transform: `translateX(${(1 - ga) * 30}px)`}}>
            <span style={{...sans(30, 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{name}</span>
            <span style={{minWidth: 48, height: 44, borderRadius: 22, background: C.red, color: '#fff', fontFamily: F.mono, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', flex: 'none'}}>
              {count(n, clamp01((t - (stat._t ?? 0.4) - 0.5 - j * 0.25) / 2.5))}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- inbox: chat list with unread counts piling up ----------
export const Inbox: React.FC<PropP> = ({b, t, dur, w, h}) => {
  const rows = (b.items || []) as any[];
  const rowH = Math.min(118, (h - 150) / Math.max(rows.length, 1));
  const k = clamp01((t - 0.2) / Math.max(1.2, dur - 0.6));
  const total = rows.reduce((s, r) => s + (r.unread || 0), 0);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column'}}>
      <div style={{...box(false), flex: 'none', display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 22px', borderBottom: `2px solid ${C.ink}`}}>
          <div style={sans(34, 600)}>{b.chat || 'Chats'}</div>
          <Label size={16}>{rows.length} groups</Label>
        </div>
        {rows.map((r, j) => {
          const a = pin(t, at(r), 0.35);
          const n = r.unread || 0;
          const kk = clamp01((t - at(r)) / Math.max(1, dur - at(r) - 0.3));
          const hot = kk > 0.55;
          return (
            <div key={j} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', borderBottom: j < rows.length - 1 ? `2px solid ${C.grid}` : 'none', background: hot ? C.redLight : '#fff', opacity: a, transform: `translateX(${(1 - a) * 40}px)`}}>
              {r.image ? <Pic src={r.image} w={70} h={70} style={{borderRadius: 35, border: `2px solid ${C.ink}`, flex: 'none'}} /> : <div style={{width: 70, height: 70, borderRadius: 35, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 20, flex: 'none'}}>{initials(r.name)}</div>}
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{...sans(30, 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.name}</div>
                <div style={{...sans(22, 500, C.grey), marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.last}</div>
              </div>
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flex: 'none'}}>
                <Label size={14} color={hot ? C.redText : C.grey} style={{letterSpacing: 1}}>
                  {r.time || 'now'}
                </Label>
                <div style={{minWidth: 44, height: 40, borderRadius: 20, background: C.red, color: '#fff', fontFamily: F.mono, fontWeight: 500, fontSize: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', transform: `scale(${1 + 0.08 * Math.sin(t * 9 + j) * (hot ? 1 : 0)})`}}>
                  {count(n, kk)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 16, marginTop: 26, opacity: pin(t, 0.6, 0.4)}}>
        <Label size={18}>Unread</Label>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 72, letterSpacing: -3, color: C.redText, lineHeight: 1}}>{Math.round(total * easeOut(k)).toLocaleString('en-US')}</div>
        <div style={sans(28, 500, C.grey)}>{b.totalSub || 'and counting'}</div>
      </div>
    </div>
  );
};

// ---------- extract: one photo in, structured fields out ----------
export const Extract: React.FC<PropP> = ({b, t, w, h}) => {
  const fields = (b.items || []) as any[];
  const iw = Math.round(w * 0.46);
  const ih = Math.min(h - 10, Math.round(iw * 1.3));
  const gap = 70;
  const fx = iw + gap;
  const fw = w - fx;
  const rowH = Math.min(132, (ih - 10) / Math.max(fields.length, 1));
  const scan = clamp01((t - 0.35) / 1.1);
  const a = pin(t, 0.1, 0.4);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: iw, height: ih, ...box(false), opacity: a, transform: `translateY(${(1 - a) * 30}px)`, overflow: 'hidden'}}>
        <Pic src={b.image} w="100%" h="100%" pos={b.imagePos} />
        {/* scan band */}
        {scan > 0 && scan < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 6, background: C.red, boxShadow: `0 0 0 10px rgba(240,87,108,.25), 0 -60px 60px rgba(240,87,108,.18)`}} />}
        {/* corner brackets */}
        {['0 0', '100% 0', '0 100%', '100% 100%'].map((p, k) => {
          const [x, y] = p.split(' ');
          return <div key={k} style={{position: 'absolute', left: x === '0' ? 12 : undefined, right: x !== '0' ? 12 : undefined, top: y === '0' ? 12 : undefined, bottom: y !== '0' ? 12 : undefined, width: 34, height: 34, borderLeft: x === '0' ? `5px solid ${C.red}` : 'none', borderRight: x !== '0' ? `5px solid ${C.red}` : 'none', borderTop: y === '0' ? `5px solid ${C.red}` : 'none', borderBottom: y !== '0' ? `5px solid ${C.red}` : 'none', opacity: pin(t, 0.3, 0.3)}} />;
        })}
        <div style={{position: 'absolute', left: 0, bottom: 0, right: 0, background: C.ink, padding: '8px 12px', opacity: pin(t, 0.4, 0.3)}}>
          <Label size={14} color="#fff" style={{letterSpacing: 1.5}}>
            {b.imageLabel || 'Supplier photo · 10:14'}
          </Label>
        </div>
      </div>
      {/* connectors */}
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {fields.map((f, k) => {
          const p = easeOut((t - at(f)) / 0.35);
          if (p <= 0) return null;
          const y0 = ih * (0.25 + 0.5 * (k / Math.max(1, fields.length - 1)));
          const y1 = k * rowH + rowH / 2 - 6;
          const x0 = iw;
          const x1 = fx;
          const xm = x0 + (x1 - x0) * p;
          const ym = y0 + (y1 - y0) * p;
          return (
            <g key={k}>
              <circle cx={x0} cy={y0} r={7} fill={C.red} />
              <path d={`M${x0},${y0} C${x0 + 30},${y0} ${xm - 30},${ym} ${xm},${ym}`} stroke={C.redText} strokeWidth={4} fill="none" />
            </g>
          );
        })}
      </svg>
      {fields.map((f, k) => {
        const p = pin(t, at(f) + 0.2, 0.35);
        return (
          <div key={k} style={{position: 'absolute', left: fx, top: k * rowH, width: fw - 6, height: rowH - 14, ...box(!!f.hot, {padding: '12px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}), opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>
            <Label size={15}>{f.label}</Label>
            <div style={sans(Math.min(40, rowH * 0.36), 600, C.ink, {marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'})}>{f.text}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- grid: the clean catalogue filling up ----------
const ProductCard: React.FC<{it: any; w: number; h: number; t: number; sold?: number}> = ({it, w, h, t, sold = 0}) => (
  <div style={{width: w, height: h, ...box(!!it.hot), display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative'}}>
    <div style={{flex: 1, minHeight: 0, position: 'relative', filter: `grayscale(${sold})`, opacity: 1 - 0.35 * sold}}>
      <Pic src={it.image} w="100%" h="100%" pos={it.pos} />
    </div>
    <div style={{borderTop: `2px solid ${C.ink}`, padding: '10px 14px 12px', flex: 'none'}}>
      <div style={{...sans(Math.min(26, w / 9), 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.name}</div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 8}}>
        <span style={{fontFamily: F.mono, fontSize: Math.min(21, w / 11), fontWeight: 500, color: C.redText, textDecoration: sold > 0.5 ? 'line-through' : 'none'}}>{it.price}</span>
        {it.sizes && <Label size={Math.min(14, w / 16)} style={{letterSpacing: 1, whiteSpace: 'nowrap'}}>{it.sizes}</Label>}
      </div>
    </div>
  </div>
);

export const Grid: React.FC<PropP> = ({b, t, w, h}) => {
  const items = (b.items || []) as any[];
  const cols = b.cols || 2;
  const rows = Math.ceil(items.length / cols);
  const headH = 92;
  const gap = 18;
  const cw = (w - 6 - gap * (cols - 1)) / cols;
  const chh = (h - headH - 24 - gap * (rows - 1) - 6) / rows;
  const a = pin(t, 0, 0.35);
  const shown = items.filter((it) => t >= at(it)).length;
  return (
    <div style={{width: w, height: h}}>
      <div style={{...box(false, {height: headH, padding: '0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}), opacity: a, background: C.ink}}>
        <div>
          <Label size={15} color={C.red}>
            {b.chat || 'Catalog'}
          </Label>
          <div style={sans(32, 600, '#fff', {marginTop: 4})}>{b.chatSub || 'New arrivals'}</div>
        </div>
        <div style={{textAlign: 'right'}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 46, letterSpacing: -2, color: '#fff', lineHeight: 1}}>{(b.base || 0) + shown}</div>
          <Label size={13} color={C.mid} style={{letterSpacing: 1}}>
            items
          </Label>
        </div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cw}px)`, gap, marginTop: 24}}>
        {items.map((it, k) => {
          const p = clamp01((t - at(it)) / 0.4);
          if (p <= 0) return <div key={k} style={{width: cw, height: chh, border: `2px dashed ${C.mid}`}} />;
          const s = back(p);
          return (
            <div key={k} style={{transform: `scale(${0.85 + 0.15 * s})`, opacity: clamp01(p * 2), transformOrigin: 'center'}}>
              <ProductCard it={it} w={cw} h={chh} t={t} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- merge: the same item from three suppliers becomes one listing ----------
export const Merge: React.FC<PropP> = ({b, t, w, h}) => {
  const items = (b.items || []) as any[];
  const n = items.length || 3;
  const cw = Math.min(300, (w - 40) / n);
  const ch = Math.min(h - 150, cw * 1.55);
  const mergeAt = b.mergeAt ?? 2.0;
  const m = easeOut((t - mergeAt) / 0.6);
  const stamp = clamp01((t - mergeAt - 0.55) / 0.3);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {items.map((it, k) => {
        const p = pin(t, at(it), 0.4);
        const x0 = k * ((w - cw) / Math.max(1, n - 1));
        const xc = (w - cw) / 2;
        const isKeep = k === Math.floor(n / 2);
        const x = x0 + (xc - x0) * m + (isKeep ? 0 : (k < n / 2 ? -1 : 1) * 26 * m);
        const y = 40 + (isKeep ? 0 : 22 * m);
        const rot = (k - (n - 1) / 2) * 4 * (1 - m) + (isKeep ? 0 : (k < n / 2 ? -5 : 5) * m);
        return (
          <div key={k} style={{position: 'absolute', left: x, top: y, width: cw, zIndex: isKeep ? 3 : 1, opacity: p * (isKeep ? 1 : 1 - 0.55 * m), transform: `translateY(${(1 - p) * 50}px) rotate(${rot}deg) scale(${isKeep ? 1 + 0.18 * m : 1})`, transformOrigin: 'center top'}}>
            <div style={{...box(isKeep && m > 0.5), overflow: 'hidden'}}>
              <div style={{padding: '8px 12px', borderBottom: `2px solid ${C.ink}`, background: isKeep && m > 0.5 ? C.ink : '#fff', display: 'flex', justifyContent: 'space-between'}}>
                <Label size={14} color={isKeep && m > 0.5 ? '#fff' : C.redText} style={{letterSpacing: 1.5}}>
                  {isKeep && m > 0.5 ? 'Catalog' : it.from}
                </Label>
                <Label size={14} color={C.grey} style={{letterSpacing: 1}}>
                  {it.time}
                </Label>
              </div>
              <Pic src={it.image || b.image} w="100%" h={ch - 130} pos={b.imagePos} />
              <div style={{padding: '10px 12px 12px', borderTop: `2px solid ${C.ink}`}}>
                <div style={{...sans(24, 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{it.name}</div>
                <div style={{fontFamily: F.mono, fontSize: 19, color: C.redText, marginTop: 4}}>{it.price}</div>
              </div>
            </div>
            {!isKeep && m > 0.3 && (
              <div style={{position: 'absolute', left: -8, right: -8, top: '50%', height: 6, background: C.redText, transform: `scaleX(${easeOut((t - mergeAt - 0.2) / 0.3)}) rotate(-14deg)`, transformOrigin: 'left center'}} />
            )}
          </div>
        );
      })}
      {stamp > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 40 + ch * 1.18 + 40, display: 'flex', justifyContent: 'center', zIndex: 5}}>
          <div style={{background: C.red, color: C.ink, border: `2px solid ${C.ink}`, boxShadow: `5px 5px 0 ${C.ink}`, padding: '12px 24px', transform: `scale(${1.6 - 0.6 * back(stamp)})`, opacity: stamp}}>
            <Label size={20} color={C.ink} style={{letterSpacing: 3}}>
              {b.result || `1 listing · ${n} sources`}
            </Label>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- sold out: a supplier message flips the listing ----------
export const SoldOut: React.FC<PropP> = ({b, t, w, h}) => {
  const it = b.product || {};
  const msg = b.message || {};
  const msgAt = msg._t ?? b._msgT ?? 0.9;
  const flip = b._flipT ?? msgAt + 0.9;
  const s = clamp01((t - flip) / 0.28);
  const cw = Math.min(w * 0.5, (h - 40) / 1.35);
  const ch = Math.min(h - 30, cw * 1.35);
  const a = pin(t, 0.05, 0.4);
  const ma = pin(t, msgAt, 0.35);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: 0, top: 10, opacity: a, transform: `translateY(${(1 - a) * 30}px) rotate(${-1.2 * (1 - s)}deg)`}}>
        <ProductCard it={{...it, hot: s > 0.5}} w={cw} h={ch} t={t} sold={s} />
        {s > 0 && (
          <div style={{position: 'absolute', left: '50%', top: '42%', transform: `translate(-50%, -50%) rotate(-10deg) scale(${2.2 - 1.2 * back(s)})`, opacity: clamp01(s * 1.6), border: `7px solid ${C.redText}`, padding: '10px 26px', background: 'rgba(255,255,255,.92)'}}>
            <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 54, letterSpacing: 8, color: C.redText, whiteSpace: 'nowrap'}}>SOLD OUT</div>
          </div>
        )}
      </div>
      {/* supplier message */}
      <div style={{position: 'absolute', right: 0, top: ch * 0.1, width: w - cw + 30, opacity: ma, transform: `translateX(${(1 - ma) * 60}px)`, zIndex: 4}}>
        <div style={box(true, {padding: '18px 22px'})}>
          <Label size={16} color={C.redText} style={{letterSpacing: 1.5}}>
            {msg.from || 'Supplier B'}
          </Label>
          <div style={sans(40, 600, C.ink, {marginTop: 8, letterSpacing: -1.2})}>{msg.text || 'Sold out.'}</div>
          <Label size={13} style={{textAlign: 'right', marginTop: 6, letterSpacing: 1}}>
            {msg.time || '11:02'}
          </Label>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 22, opacity: pin(t, flip + 0.2, 0.3)}}>
          <div style={{width: 44, height: 44, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 24, flex: 'none'}}>✓</div>
          <div style={sans(34, 600)}>{b.done || 'Catalog updated'}</div>
        </div>
      </div>
    </div>
  );
};

// ---------- price: their price out, yours in ----------
export const Price: React.FC<PropP> = ({b, t, w, h}) => {
  const [from, to] = [b.from || {}, b.to || {}];
  const fAt = from._t ?? 0.2;
  const tAt = to._t ?? 1.1;
  const strikeAt = b._strikeT ?? tAt - 0.25;
  const fa = pin(t, fAt, 0.35);
  const ta = clamp01((t - tAt) / 0.35);
  const cardW = Math.min(w, 700);
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
      <div style={{...box(false, {width: cardW, padding: '20px 26px', display: 'flex', alignItems: 'center', gap: 22}), opacity: fa, transform: `translateY(${(1 - fa) * 30}px)`}}>
        {from.image && <Pic src={from.image} w={120} h={120} style={{border: `2px solid ${C.ink}`, flex: 'none'}} />}
        <div style={{flex: 1}}>
          <Label size={16}>{from.label || 'Supplier price'}</Label>
          <div style={{position: 'relative', display: 'inline-block', marginTop: 6}}>
            <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 96, letterSpacing: -4, color: C.grey, lineHeight: 1}}>{from.text}</div>
            <HandMark type="strike" t={t} at={strikeAt} w={from.text ? from.text.length * 52 : 200} h={96} width={9} />
          </div>
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: pin(t, tAt - 0.15, 0.3)}}>
        <svg width={30} height={56}>
          <path d="M15,2 V48 M4,38 L15,52 L26,38" stroke={C.redText} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Label size={17} color={C.redText}>
          {b.via || 'Posted to your group'}
        </Label>
      </div>
      <div style={{...box(true, {width: cardW, padding: '24px 26px', display: 'flex', alignItems: 'center', gap: 22}), opacity: clamp01(ta * 1.5), transform: `scale(${0.9 + 0.1 * back(ta)})`, transformOrigin: 'center center'}}>
        {to.image && <Pic src={to.image} w={120} h={120} style={{border: `2px solid ${C.ink}`, flex: 'none'}} />}
        <div style={{flex: 1}}>
          <Label size={16} color={C.redText}>
            {to.label || 'Your price'}
          </Label>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 124, letterSpacing: -5, color: C.ink, lineHeight: 1, marginTop: 6}}>{to.text}</div>
        </div>
      </div>
      {b.foot && <div style={{...sans(34, 500, C.grey), opacity: pin(t, tAt + 0.5, 0.35)}}>{b.foot}</div>}
    </div>
  );
};


// ---------- table: a sheet whose rows land on cue; "4→12" cells flip from old to new; chip columns get status pills ----------
const chipColor = (v: string) => (/low|late|overdue|urgent|lost|fail|no|out|risk|high/i.test(v) ? {bg: C.red, fg: C.ink} : /ok|done|paid|yes|sent|in stock|new|low risk/i.test(v) ? {bg: C.ink, fg: '#fff'} : {bg: C.fill, fg: C.ink});
export const Table: React.FC<PropP> = ({b, t, w, h}) => {
  const cols = (b.cols || []).map((c: any) => (typeof c === 'string' ? {name: c} : c));
  const rows = (b.items || []) as any[];
  const headH = 64;
  const rowH = Math.min(b.rowH || 124, (h - headH - 70) / Math.max(rows.length, 1));
  const weights = cols.map((c: any) => c.w || 1);
  const sum = weights.reduce((a: number, x: number) => a + x, 0);
  const fs = Math.min(38, rowH * 0.36);
  return (
    <div style={{width: w, ...box(false), overflow: 'hidden'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', background: C.ink}}>
        <Label size={16} color="#fff">{b.sheet || 'Sheet'}</Label>
        <Label size={14} color={C.red} style={{letterSpacing: 1.5}}>{b.sheetSub || 'Live'}</Label>
      </div>
      <div style={{display: 'flex', height: headH, alignItems: 'center', background: C.fill, borderBottom: `2px solid ${C.ink}`, padding: '0 20px'}}>
        {cols.map((c: any, k: number) => (
          <Label key={k} size={15} style={{width: `${(weights[k] / sum) * 100}%`, textAlign: k === 0 ? 'left' : 'right'}}>{c.name}</Label>
        ))}
      </div>
      {rows.map((r, j) => {
        const p = pin(t, at(r), 0.35);
        if (p <= 0) return <div key={j} style={{height: rowH, borderBottom: `2px solid ${C.grid}`}} />;
        const flip = t >= at(r) + (r.flipAfter ?? 0.7);
        return (
          <div key={j} style={{display: 'flex', alignItems: 'center', height: rowH, padding: '0 20px', borderBottom: `2px solid ${C.grid}`, background: r.hot && flip ? C.redLight : '#fff', opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
            {(r.cells || []).map((v: string, k: number) => {
              const [old, nw] = String(v).split('→');
              const val = nw !== undefined ? (flip ? nw : old) : old;
              const col = cols[k] || {};
              const style: React.CSSProperties = {width: `${(weights[k] / sum) * 100}%`, textAlign: k === 0 ? 'left' : 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'};
              if (col.chip) {
                const c = chipColor(val);
                return (
                  <div key={k} style={{...style, display: 'flex', justifyContent: 'flex-end'}}>
                    <span style={{background: c.bg, color: c.fg, border: `2px solid ${C.ink}`, fontFamily: F.mono, fontWeight: 500, fontSize: fs * 0.6, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 12px', transform: `scale(${nw !== undefined && flip ? 1 + 0.25 * (1 - clamp01((t - at(r) - (r.flipAfter ?? 0.7)) / 0.25)) : 1})`}}>{val}</span>
                  </div>
                );
              }
              return (
                <div key={k} style={{...style, ...sans(fs, k === 0 ? 600 : 500, nw !== undefined && flip ? C.redText : C.ink), fontFamily: k === 0 ? F.sans : col.mono === false ? F.sans : F.mono}}>
                  {val}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------- flow: input -> AI -> output, each node lights up on cue, connectors draw between them ----------
export const Flow: React.FC<PropP> = ({b, t, w, h}) => {
  const nodes = (b.items || []) as any[];
  const n = Math.max(nodes.length, 1);
  const gap = 54;
  const nh = Math.min(220, (h - gap * (n - 1)) / n);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {nodes.map((nd, k) => {
        const p = pin(t, at(nd), 0.35);
        const y = k * (nh + gap);
        const nextP = k < n - 1 ? easeOut((t - at(nodes[k + 1]) + 0.25) / 0.35) : 0;
        const ai = nd.hot || /^ai$/i.test(nd.label || '');
        return (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: 0, top: y, width: w - 6, height: nh, ...box(ai, {display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', background: ai ? C.ink : '#fff'}), opacity: clamp01(p * 1.3), transform: `translateY(${(1 - p) * 30}px)`}}>
              {nd.image ? <Pic src={nd.image} w={nh - 34} h={nh - 34} style={{border: `2px solid ${ai ? '#fff' : C.ink}`, flex: 'none'}} /> : <div style={{width: 64, height: 64, flex: 'none', background: ai ? C.red : C.fill, border: `2px solid ${ai ? C.red : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 22, color: C.ink}}>{String(k + 1).padStart(2, '0')}</div>}
              <div style={{minWidth: 0, flex: 1}}>
                {nd.label && <Label size={16} color={ai ? C.red : C.redText}>{nd.label}</Label>}
                <div style={sans(Math.min(46, nh * 0.24), 600, ai ? '#fff' : C.ink, {marginTop: 8, letterSpacing: -1.2})}>{nd.text}</div>
              </div>
            </div>
            {k < n - 1 && (
              <div style={{position: 'absolute', left: w / 2 - 3, top: y + nh + 4, width: 6, height: (gap - 8) * nextP, background: C.redText}}>
                {nextP > 0 && nextP < 1 && <div style={{position: 'absolute', left: -6, bottom: -6, width: 18, height: 18, borderRadius: 9, background: C.red}} />}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------- wave: live audio (a machine, a call); a hot item turns the signal red and drops a marker ----------
export const Wave: React.FC<PropP> = ({b, t, w, h}) => {
  const items = (b.items || []) as any[];
  const hotIt = items.find((x) => x.hot);
  const ev = hotIt ? at(hotIt) : 1e9;
  const waveH = Math.min(300, h * 0.42);
  const bars = 64;
  const bw = (w - 46) / bars;
  return (
    <div style={{width: w, height: h, display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{...box(t >= ev), padding: '14px 18px 16px', flex: 'none'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
          <Label size={16} color={C.ink}>{b.source || 'Mic 1'}</Label>
          <Label size={16} color={t >= ev ? C.redText : C.grey}>{t >= ev ? b.alert || 'Change detected' : b.idle || 'Listening'}</Label>
        </div>
        <div style={{position: 'relative', height: waveH, display: 'flex', alignItems: 'center', gap: 0, overflow: 'hidden', background: C.fill}}>
          {Array.from({length: bars}).map((_, k) => {
            const phase = t * 6 + k * 0.45;
            const tk = t - (bars - k) * 0.04; // time this bar was "recorded" (newest on the right)
            const bad = tk >= ev;
            const base = 0.18 + 0.16 * Math.abs(Math.sin(phase)) + 0.1 * Math.abs(Math.sin(phase * 0.37));
            const amp = bad ? 0.25 + 0.6 * Math.abs(Math.sin(phase * 2.7)) * (k % 3 === 0 ? 1 : 0.45) : base;
            return <div key={k} style={{width: bw * 0.62, marginRight: bw * 0.38, height: waveH * amp, background: bad ? C.redText : C.ink, flex: 'none'}} />;
          })}
          {t >= ev && (
            <div style={{position: 'absolute', top: 0, bottom: 0, left: Math.max(0, w - 46 - (t - ev) / 0.04 * bw), width: 4, background: C.redText}}>
              <div style={{position: 'absolute', top: 10, left: 8, background: C.red, border: `2px solid ${C.ink}`, padding: '4px 10px', whiteSpace: 'nowrap'}}>
                <Label size={14} color={C.ink}>{hotIt?.mark || 'Here'}</Label>
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
        {items.map((it, k) => {
          const p = pin(t, at(it), 0.35);
          return (
            <div key={k} style={{...box(!!it.hot, {padding: '14px 20px'}), opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>
              {(it.who || it.label) && <Label size={15} color={it.hot ? C.redText : C.grey}>{it.who || it.label}</Label>}
              <div style={sans(34, 600, C.ink, {marginTop: 6, letterSpacing: -1})}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- notify: phone lock screen, notifications landing on cue (newest on top) ----------
export const Notify: React.FC<PropP> = ({b, t, w, h}) => {
  const pw = Math.min(w * (b.side ? 0.46 : 0.62), h * 0.53);
  const items = ((b.items || []) as any[]).map((x, k) => ({...x, k})).filter((x) => t >= at(x));
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', left: b.side ? 0 : (w - pw) / 2, top: 0, width: pw, height: h, background: C.ink, borderRadius: 54, padding: 11, boxShadow: `8px 8px 0 ${C.red}`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', background: '#16181F', padding: '22px 16px'}}>
          <div style={{width: 96, height: 26, borderRadius: 13, background: C.ink, margin: '0 auto'}} />
          <Label size={15} color={C.mid} style={{textAlign: 'center', marginTop: 26, letterSpacing: 2}}>{b.date || 'Tuesday 22 December'}</Label>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: pw * 0.3, letterSpacing: -4, color: '#fff', textAlign: 'center', lineHeight: 1, marginTop: 6}}>{b.time || '7:02'}</div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 28}}>
            {items.reverse().map((it) => {
              const p = clamp01((t - at(it)) / 0.35);
              const e = easeOut(p);
              return (
                <div key={it.k} style={{display: 'grid', gridTemplateRows: `${e}fr`}}>
                  <div style={{minHeight: 0, overflow: 'hidden'}}>
                    <div style={{background: it.hot ? C.red : '#fff', border: `2px solid ${it.hot ? C.red : '#fff'}`, padding: '12px 14px', opacity: e, transform: `scale(${0.94 + 0.06 * e})`}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6}}>
                        <div style={{width: 22, height: 22, background: it.hot ? C.ink : C.red, flex: 'none'}} />
                        <Label size={13} color={C.ink} style={{letterSpacing: 1.2, flex: 1}}>{it.app || 'Ravion AI'}</Label>
                        <Label size={12} color={C.ink} style={{letterSpacing: 1}}>{it.when || 'now'}</Label>
                      </div>
                      {it.title && <div style={sans(27, 600)}>{it.title}</div>}
                      <div style={sans(24, 500, C.ink, {marginTop: 2})}>{it.text}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {b.side && (
        <div style={{position: 'absolute', left: pw + 40, top: 30, width: w - pw - 40, display: 'flex', flexDirection: 'column', gap: 22}}>
          {(b.side as any[]).map((s, k) => {
            const a = pin(t, s._t ?? at(s), 0.35);
            return (
              <div key={k} style={{...box(!!s.hot, {padding: '18px 22px 20px'}), opacity: a, transform: `translateX(${(1 - a) * 40}px)`}}>
                {s.label && <Label size={16} color={s.hot ? C.redText : C.grey}>{s.label}</Label>}
                <div style={sans(40, 600, C.ink, {marginTop: s.label ? 8 : 0, letterSpacing: -1.2})}>{s.text}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ---------- screen: a desktop app window; the cursor visits each field on cue and the value types itself in ----------
export const Screen: React.FC<PropP> = ({b, t, w, h}) => {
  const fields = (b.items || []) as any[];
  const winH = h - 10;
  const top = 70;
  const fh = Math.min(96, (winH - top - 40 - (b.button ? 100 : 0)) / Math.max(fields.length, 1));
  // cursor path: each field's centre at its cue time; then the button
  const pts = fields.map((f, k) => ({x: w * 0.62, y: top + 30 + k * fh + fh / 2, t: at(f)}));
  if (b.button) pts.push({x: w * 0.3, y: top + 30 + fields.length * fh + 50, t: b._buttonT ?? (pts.length ? pts[pts.length - 1].t + 0.8 : 1)});
  let cx = w * 0.85;
  let cy = winH * 0.85;
  let click = 0;
  for (let k = 0; k < pts.length; k++) {
    const from = k === 0 ? {x: w * 0.85, y: winH * 0.85} : pts[k - 1];
    const p = easeOut((t - (pts[k].t - 0.35)) / 0.35);
    if (t >= pts[k].t - 0.35) {
      cx = from.x + (pts[k].x - from.x) * p;
      cy = from.y + (pts[k].y - from.y) * p;
      click = Math.max(0, 1 - Math.abs(t - pts[k].t) / 0.15);
    }
  }
  const btnOn = b.button && t >= (pts[pts.length - 1]?.t ?? 1e9);
  return (
    <div style={{position: 'relative', width: w, height: winH, ...box(false), overflow: 'hidden', background: '#fff'}}>
      <div style={{height: 54, background: C.fill, borderBottom: `2px solid ${C.ink}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px'}}>
        {[C.red, C.mid, C.mid].map((c, k) => <div key={k} style={{width: 16, height: 16, borderRadius: 8, background: c, border: `2px solid ${C.ink}`}} />)}
        <Label size={15} color={C.ink} style={{marginLeft: 14, flex: 1, letterSpacing: 1.5}}>{b.app || 'Supplier portal'}</Label>
        {b.badge && <span style={{background: C.ink, color: '#fff', fontFamily: F.mono, fontSize: 14, letterSpacing: 1.5, padding: '5px 10px', textTransform: 'uppercase'}}>{b.badge}</span>}
      </div>
      <div style={{padding: '16px 24px 0'}}>
        {fields.map((f, k) => {
          const st = at(f);
          const txt = String(f.text || '');
          const n = Math.round(clamp01((t - st - 0.1) / Math.max(0.3, Math.min(0.9, txt.length * 0.04))) * txt.length);
          const active = t >= st - 0.1 && t < st + 0.9;
          return (
            <div key={k} style={{height: fh, display: 'flex', alignItems: 'center', gap: 18}}>
              <Label size={15} style={{width: '30%', flex: 'none'}}>{f.label}</Label>
              <div style={{flex: 1, height: fh - 26, border: `2px solid ${active ? C.redText : C.ink}`, boxShadow: active ? `0 0 0 4px ${C.redLight}` : 'none', display: 'flex', alignItems: 'center', padding: '0 14px', background: t >= st ? '#fff' : C.fill}}>
                <span style={sans(Math.min(30, fh * 0.36), 500)}>{txt.slice(0, n)}</span>
                {active && n < txt.length + 1 && Math.floor(t * 4) % 2 === 0 && <span style={{width: 3, height: Math.min(30, fh * 0.36), background: C.ink, marginLeft: 2}} />}
              </div>
            </div>
          );
        })}
        {b.button && (
          <div style={{marginTop: 24, display: 'inline-block', background: btnOn ? C.ink : C.red, color: btnOn ? '#fff' : C.ink, border: `2px solid ${C.ink}`, boxShadow: `5px 5px 0 ${C.ink}`, padding: '16px 28px', ...sans(30, 600, btnOn ? '#fff' : C.ink)}}>
            {btnOn ? b.done || 'Done' : b.button}
          </div>
        )}
      </div>
      {/* cursor */}
      <svg width={44} height={52} style={{position: 'absolute', left: cx - 4, top: cy - 2, transform: `scale(${1 - 0.15 * click})`, transformOrigin: '4px 2px'}}>
        <path d="M4,2 L4,40 L14,30 L21,47 L28,44 L21,28 L35,28 Z" fill={C.ink} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      </svg>
      {click > 0 && <div style={{position: 'absolute', left: cx - 22, top: cy - 22, width: 44, height: 44, borderRadius: 22, border: `4px solid ${C.red}`, opacity: click, transform: `scale(${1.6 - 0.6 * click})`}} />}
    </div>
  );
};

export const PROPS: Record<string, React.FC<PropP>> = {phone: Phone, inbox: Inbox, extract: Extract, grid: Grid, merge: Merge, soldout: SoldOut, price: Price, table: Table, flow: Flow, wave: Wave, notify: Notify, screen: Screen};
