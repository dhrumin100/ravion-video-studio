// Real visuals inside the Ledger layout: a framed media card that fills the space left in the column,
// image full width (top-aligned for screenshots, centred for photos), slow push-in, optional pan,
// and a focus highlight that scrolls to the spoken line, dims the rest and circles it by hand.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, staticFile} from 'remotion';
import SIZES from '../mediaSizes.json';
import {C, F, clamp01, easeOut, fontsDone, pin} from './theme';
import {HandMark, Label} from './ui';

const FPS = 30;
const SHADOW = 6; // 5 px hard shadow + 1 px air
export const isVideo = (b: any) => b.mediaKind === 'video' || /\.(mp4|webm|mov)$/i.test(b.media || '');
export const sizeOf = (src: string): {w: number; h: number; d?: number} => (SIZES as any)[src] || {w: 16, h: 9};
const easeInOut = (x: number) => {
  const k = clamp01(x);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};

// Geist / Geist Mono must be applied before text is measured (document.fonts can look ready before the faces exist)
let fontsReady = false;
let fontsP: Promise<void> | null = null;
const fontsPromise = () =>
  (fontsP ??= fontsDone()
    .then(() => document.fonts.ready)
    .then(() => {
      fontsReady = true;
    })
    .catch(() => {
      fontsReady = true;
    }));

/** layout size of an element (transforms don't count), re-measured every render */
export const useSize = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState<[number, number]>([0, 0]);
  const [, bump] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (Math.abs(w - s[0]) > 1 || Math.abs(h - s[1]) > 1) setS([w, h]);
  });
  // text sizes change once the web fonts arrive: hold the frame and measure again
  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !document.fonts || fontsReady) return;
    const handle = delayRender('fonts for layout');
    fontsPromise().then(() => {
      bump((x) => x + 1);
      requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
    });
  }, []);
  return [ref, s[0], s[1]] as const;
};

// ---------- the clip / picture itself ----------
const Clip: React.FC<{b: any; dw: number; dh: number}> = ({b, dw, dh}) => {
  const sz = sizeOf(b.media);
  const fromS = b.mediaFrom || 0;
  const clipF = Math.max(15, Math.floor(((sz.d || 30) - fromS) * FPS) - 2);
  return (
    <Sequence from={Math.max(0, Math.round((b._mediaT || 0) * FPS))} layout="none">
      <Loop durationInFrames={clipF} layout="none">
        <OffthreadVideo src={staticFile(b.media)} muted trimBefore={fromS ? Math.round(fromS * FPS) : undefined} style={{width: dw, height: dh, display: 'block'}} />
      </Loop>
    </Sequence>
  );
};

const BoxDraw: React.FC<{w: number; h: number; t: number; at: number; sw?: number}> = ({w, h, t, at, sw = 6}) => {
  const p = easeOut((t - at) / 0.45);
  if (p <= 0) return null;
  const pad = 10;
  return (
    <svg width={w + pad * 2} height={h + pad * 2} style={{position: 'absolute', left: -pad, top: -pad, overflow: 'visible'}}>
      <path d={`M${pad},${pad} H${w + pad} V${h + pad} H${pad} Z`} pathLength={1} fill="none" stroke={C.redText} strokeWidth={sw} strokeLinejoin="miter" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

const Focus: React.FC<{f: any; dw: number; dh: number; t: number; scale?: number}> = ({f, dw, dh, t, scale = 1}) => {
  const x = f.x * dw;
  const y = f.y * dh;
  const w = f.w * dw;
  const h = f.h * dh;
  const a = clamp01((t - f._t) / 0.35);
  const style = f.style || 'circle';
  return (
    <>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxShadow: `0 0 0 4000px rgba(255,255,255,${0.55 * a})`, background: style === 'marker' ? `rgba(240,87,108,${0.25 * a})` : 'transparent'}} />
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
        {style === 'box' ? <BoxDraw w={w} h={h} t={t} at={f._t} sw={6 / scale} /> : style === 'marker' ? null : <HandMark type={style === 'underline' ? 'underline' : 'circle'} t={t} at={f._t} w={w} h={h} width={7 / scale} />}
      </div>
    </>
  );
};

/** w x h viewport onto the media: cover-fit, pan, slow push-in; with a focus the camera glides to the
 *  highlighted part and zooms so it fills most of the frame, then the hand mark lands on it. */
export const MediaView: React.FC<{b: any; t: number; dur: number; w: number; h: number}> = ({b, t, dur, w, h}) => {
  const sz = sizeOf(b.media);
  const a = sz.h / sz.w;
  let dw = w;
  let dh = w * a;
  if (dh < h) {
    dh = h;
    dw = h / a;
  }
  const range = Math.max(0, dh - h);
  const pos = b.mediaPos || (/\.png$/i.test(b.media) && !isVideo(b) ? 'top' : 'center');
  let off = pos === 'top' ? 0 : pos === 'bottom' ? range : range / 2;
  const life = clamp01(t / Math.max(dur, 0.5));
  if (b.pan) off = (b.pan.from + (b.pan.to - b.pan.from) * easeInOut(life)) * dh;
  off = Math.max(0, Math.min(range, off));
  const xoff = (dw - w) / 2;
  const f = isVideo(b) ? null : b.focus;
  // camera: centre point (view coords) + zoom
  let cx = w / 2;
  let cy = h / 2;
  let z = 1 + 0.04 * life;
  let Z = 1;
  if (f) {
    const k = easeInOut((t - (f._t - 0.6)) / 0.8);
    Z = Math.max(1, Math.min(f.zoom ?? 2.4, (0.8 * w) / (f.w * dw), (0.62 * h) / (f.h * dh)));
    z = z * (1 + (Z - 1) * k);
    const fcx = (f.x + f.w / 2) * dw - xoff;
    const fcy = (f.y + f.h / 2) * dh - off;
    cx = w / 2 + (fcx - w / 2) * k;
    cy = h / 2 + (fcy - h / 2) * k;
    // keep the picture covering the frame
    const hw = w / (2 * z);
    const hh = h / (2 * z);
    cx = Math.max(-xoff + hw, Math.min(dw - xoff - hw, cx));
    cy = Math.max(-off + hh, Math.min(dh - off - hh, cy));
  }
  return (
    <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', background: C.fill}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${w / 2}px, ${h / 2}px) scale(${z}) translate(${-cx}px, ${-cy}px)`}}>
        <div style={{position: 'absolute', left: -xoff, top: -off, width: dw, height: dh}}>
          {isVideo(b) ? <Clip b={b} dw={dw} dh={dh} /> : <Img src={staticFile(b.media)} style={{width: dw, height: dh, display: 'block'}} />}
          {f && <Focus f={f} dw={dw} dh={dh} t={t} scale={Z} />}
        </div>
      </div>
    </div>
  );
};

/** caption (ink) + credit (grey), one line under the media */
export const MediaFoot: React.FC<{b: any; border?: boolean}> = ({b, border = true}) => {
  if (!b.caption && !b.credit) return null;
  return (
    <div style={{display: 'flex', gap: 18, alignItems: 'center', padding: '11px 16px 12px', borderTop: border ? `2px solid ${C.ink}` : 'none', background: '#fff'}}>
      {b.caption && <Label color={C.ink} size={17} style={{flex: 'none', maxWidth: b.credit ? '58%' : '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{b.caption}</Label>}
      {b.credit && <Label size={17} style={{flex: 1, minWidth: 0, textAlign: b.caption ? 'right' : 'left', textTransform: 'none', letterSpacing: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{b.credit}</Label>}
    </div>
  );
};

/**
 * Card that takes the rest of the column: [head] [media viewport] [foot], then [after] below the card.
 * The viewport gets whatever height is left (never more than the media's own full-width height).
 * pad > 0 insets the viewport with its own border (post / proof cards); pad = 0 runs it edge to edge.
 */
export const MediaCard: React.FC<{
  b: any;
  t: number;
  dur: number;
  head?: React.ReactNode;
  foot?: React.ReactNode;
  after?: React.ReactNode;
  hot?: boolean;
  pad?: number;
  narrow?: boolean;
  cardAt?: number;
  fade?: number;
  fill?: boolean;
  overlay?: React.ReactNode;
}> = ({b, t, dur, head, foot, after, hot = false, pad = 0, narrow = false, cardAt = 0, fade = 1, fill = false, overlay}) => {
  const [wrapRef, aw, ah] = useSize();
  const [headRef, , hh] = useSize();
  const [footRef, , fh] = useSize();
  const [afterRef, , afh] = useSize();
  const has = !!b.media;
  const sz = has ? sizeOf(b.media) : {w: 16, h: 9};
  const ratio = sz.h / sz.w;
  const inner = pad ? pad * 2 + 4 : 0; // viewport margins + its border
  const gapAfter = after ? 24 : 0;
  const full = Math.max(0, aw - SHADOW - 4 - inner);
  let vw = full;
  const room = ah - SHADOW - 4 - hh - fh - (pad ? pad * 0.7 + 4 : 0) - afh - gapAfter;
  let vh = Math.max(0, fill ? room : Math.min(vw * ratio, room));
  if (narrow && vw * ratio > vh + 1) vw = Math.max(260, vh / ratio);
  const cardW = narrow ? vw + 4 + inner : Math.max(0, aw - SHADOW);
  const left = narrow ? Math.max(0, (aw - SHADOW - cardW) / 2) : 0;
  const ready = aw > 0;
  const a = ready ? pin(t, cardAt, 0.4) : 0;
  const reveal = easeOut((t - (b._mediaT ?? cardAt)) / 0.55);
  return (
    <div ref={wrapRef} style={{flex: '1 1 0', minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: gapAfter, opacity: fade}}>
      <div
        style={{
          width: cardW,
          marginLeft: left,
          background: '#fff',
          border: `2px solid ${C.ink}`,
          boxShadow: `5px 5px 0 ${hot ? C.red : C.ink}`,
          opacity: a,
          transform: `translateY(${(1 - a) * 40}px)`,
          flex: 'none',
        }}
      >
        <div ref={headRef}>{head}</div>
        {has && vh > 30 && (
          <div style={{position: 'relative', margin: pad ? `0 ${pad}px ${Math.round(pad * 0.7)}px` : 0, border: pad ? `2px solid ${C.ink}` : 'none', clipPath: `inset(0 0 ${(1 - reveal) * 100}% 0)`}}>
            <MediaView b={b} t={t} dur={dur} w={vw} h={vh} />
            {overlay}
          </div>
        )}
        <div ref={footRef}>{foot === undefined ? <MediaFoot b={b} border={has} /> : foot}</div>
      </div>
      {after && (
        <div ref={afterRef} style={{flex: 'none'}}>
          {after}
        </div>
      )}
    </div>
  );
};

// ---------- small shared bits for post / news ----------
const parseCount = (v: string) => {
  const m = /^([\d.,]+)\s*([KMB]?)(.*)$/i.exec(String(v || '').trim());
  if (!m) return null;
  return {n: parseFloat(m[1].replace(/,/g, '')), dec: (m[1].split('.')[1] || '').length, suf: m[2], rest: m[3]};
};
export const CountUp: React.FC<{value?: string; t: number; at: number}> = ({value, t, at}) => {
  if (!value) return null;
  const p = parseCount(value);
  if (!p) return <>{value}</>;
  const k = easeOut((t - at) / 0.8);
  return <>{(p.n * k).toFixed(p.dec) + p.suf + p.rest}</>;
};

export {F};
