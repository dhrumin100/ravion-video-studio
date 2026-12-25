// Shared Ravion Lab pieces: grid page, border frame, chapter tab, hatch wipe, hand-drawn marks, rich headline.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, L, clamp01, easeOut, pin} from './theme';

// ---------- page ----------
export const GridPage: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill
    style={{
      backgroundColor: C.bg,
      backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
      backgroundSize: '54px 54px',
      backgroundPosition: `${(t * 6) % 54}px ${(-t * 10) % 54}px`,
    }}
  />
);

export const BorderFrame: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 54, top: 54, right: 26, bottom: 26, border: `4px solid ${C.red}`}} />
    <div style={{position: 'absolute', left: 40, top: 40, right: 40, bottom: 40, border: `4px solid ${C.ink}`}} />
  </AbsoluteFill>
);

// ---------- chapter tab ----------
const splitTag = (tag: string) => {
  const m = /^(\d+)\s*[·.:-]?\s*(.*)$/.exec(tag.trim());
  return m ? {n: m[1].padStart(2, '0'), label: m[2]} : {n: '', label: tag};
};
export const ChapterTab: React.FC<{tag?: string; tagStart: number; t: number; progress: number}> = ({tag, tagStart, t, progress}) => {
  if (!tag) return null;
  const {n, label} = splitTag(tag);
  const a = pin(t, tagStart, 0.35);
  return (
    <div style={{position: 'absolute', left: L.tabLeft, top: L.tabTop, width: L.tabW, height: L.tabH}}>
      <div style={{position: 'absolute', left: 10, top: 10, width: L.tabW, height: L.tabH, background: C.red}} />
      <div style={{position: 'absolute', inset: 0, background: C.ink, overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 0,
            height: L.tabH - 6,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: F.mono,
            fontWeight: 500,
            fontSize: 22,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: '#fff',
            opacity: a,
            transform: `translateY(${(1 - a) * 20}px)`,
          }}
        >
          {n && <span style={{color: C.red}}>{n}</span>}
          <span>{label}</span>
        </div>
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${clamp01(progress) * 100}%`, background: C.red}} />
      </div>
    </div>
  );
};

// ---------- wipe between chapters: red diagonal hatching ----------
export const HatchWipe: React.FC<{t: number; at: number}> = ({t, at}) => {
  const p = (t - (at - 0.3)) / 0.6;
  if (p <= 0 || p >= 1) return null;
  const inP = easeOut(Math.min(1, p * 2));
  const outP = easeOut(Math.max(0, p * 2 - 1));
  const left = outP * 100;
  const right = 100 - inP * 100;
  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(0 ${right}% 0 ${left}%)`,
        backgroundImage: `repeating-linear-gradient(-60deg, ${C.red} 0 6px, transparent 6px 21px)`,
        backgroundColor: 'rgba(255,255,255,0.88)',
      }}
    />
  );
};

// ---------- hand-drawn marks ----------
const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
// path in pixel units for a box of w x h (the marked text), so strokes and dash animation stay true
const markPath = (type: string, seed: number, w: number, h: number) => {
  const j = (k: number, amp: number) => (rnd(seed * 31 + k) - 0.5) * amp;
  if (type === 'circle') {
    const pts: string[] = [];
    const n = 32;
    const cx = w / 2;
    const cy = h * 0.52;
    const rx = w / 2 + 26;
    const ry = h / 2 + 12;
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI * 0.62 + (i / n) * Math.PI * 2.18; // overshoots like a pen
      const r = 1 + (i / n) * 0.06;
      const x = cx + Math.cos(a) * rx * r + j(i, 3);
      const y = cy + Math.sin(a) * ry * r + j(i + 50, 3);
      pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }
  if (type === 'strike') {
    const y = h * 0.56;
    return `M${-8 + j(0, 4)},${y + 4 + j(1, 4)} C${w * 0.3},${y - 3 + j(2, 5)} ${w * 0.7},${y + 3 + j(3, 5)} ${w + 8},${y - 6 + j(4, 4)}`;
  }
  const y = h * 0.98;
  return `M${-4 + j(0, 3)},${y + j(1, 4)} C${w * 0.25},${y - 6 + j(2, 5)} ${w * 0.55},${y + 6 + j(3, 5)} ${w + 6},${y - 3 + j(4, 4)}`;
};
let ctx: CanvasRenderingContext2D | null = null;
/** width of text in Geist SemiBold at size px with -3 px tracking */
export const measure = (text: string, size: number, weight = 600, tracking = -3) => {
  if (typeof document === 'undefined') return text.length * size * 0.52;
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  ctx!.font = `${weight} ${size}px ${F.sans}`;
  return (ctx!.measureText(text).width + tracking * text.length) * 1.05 + 6;
};
export const HandMark: React.FC<{type: string; t: number; at: number; w: number; h: number; color?: string; width?: number}> = ({type, t, at, w, h, color = C.redText, width = 8}) => {
  const p = easeOut((t - at) / 0.45);
  if (p <= 0) return null;
  const seed = Math.floor(t * 8); // redrawn 8x a second so it wobbles
  const pad = 60;
  return (
    <svg width={w + pad * 2} height={h + pad * 2} viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`} style={{position: 'absolute', left: -pad, top: -pad, overflow: 'visible', pointerEvents: 'none'}}>
      <path d={markPath(type, seed, w, h)} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- rich text: \n line breaks, a red substring, a marked substring ----------
export const Rich: React.FC<{text: string; red?: string; mark?: any; t: number; markColor?: string; size?: number}> = ({text, red, mark, t, markColor, size = 92}) => {
  const lines = String(text).split('\n');
  const renderLine = (line: string, li: number) => {
    const out: React.ReactNode[] = [];
    let rest = line;
    let key = 0;
    while (rest.length) {
      const ri = red ? rest.indexOf(red) : -1;
      const mi = mark?.text ? rest.indexOf(mark.text) : -1;
      const cands = [ri >= 0 ? {i: ri, k: 'r'} : null, mi >= 0 ? {i: mi, k: 'm'} : null].filter(Boolean) as {i: number; k: string}[];
      if (!cands.length) {
        out.push(<span key={key++}>{rest}</span>);
        break;
      }
      cands.sort((a, b) => a.i - b.i);
      const c = cands[0];
      if (c.i > 0) out.push(<span key={key++}>{rest.slice(0, c.i)}</span>);
      const seg = c.k === 'r' ? red! : mark.text;
      const isRed = red && (seg === red || (c.k === 'm' && mark.text.includes(red)) || (c.k === 'm' && red.includes(mark.text)));
      const hasMark = c.k === 'm' || (mark?.text && seg.includes(mark.text));
      out.push(
        <span key={key++} style={{position: 'relative', display: hasMark ? 'inline-block' : 'inline', color: isRed ? C.redText : undefined}}>
          {seg}
          {hasMark && <HandMark type={mark.type || 'circle'} t={t} at={mark._t ?? 0.45} color={markColor} w={measure(seg, size)} h={size * 1.04} />}
        </span>,
      );
      rest = rest.slice(c.i + seg.length);
    }
    return (
      <div key={li} style={{whiteSpace: 'nowrap'}}>
        {out}
      </div>
    );
  };
  return <>{lines.map(renderLine)}</>;
};

export const titleSize = (title: string, base = 92) => {
  const longest = Math.max(...String(title).split('\n').map((l) => l.length));
  if (longest <= 11) return Math.min(100, base + 8);
  if (longest <= 16) return base;
  if (longest <= 20) return base - 8;
  return Math.max(64, Math.floor((base - 8) * (20 / longest)));
};

/** Headline block with entrance (fade + rise 40 px over 0.35 s) unless it continues from the previous beat. */
export const Title: React.FC<{b: any; t: number; dur: number; size?: number}> = ({b, t, dur, size}) => {
  if (!b.title) return null;
  const a = b.titleIn ? pin(t, 0, 0.35) : 1;
  const o = b.titleOut ? 1 - clamp01((t - (dur - 0.25)) / 0.25) : 1;
  const fs = size ?? titleSize(b.title);
  return (
    <div
      style={{
        fontFamily: F.sans,
        fontWeight: 600,
        fontSize: fs,
        letterSpacing: -3,
        lineHeight: 1.04,
        color: C.ink,
        textAlign: 'center',
        opacity: a * o,
        transform: `translateY(${(1 - a) * 40}px)`,
      }}
    >
      <Rich text={b.title} red={b.red} mark={b.mark} t={t} size={fs} />
    </div>
  );
};

export const Sub: React.FC<{text?: string; t: number; at: number; size?: number; color?: string}> = ({text, t, at, size = 46, color = C.grey}) => {
  if (!text) return null;
  const a = pin(t, at, 0.35);
  return (
    <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: size, lineHeight: 1.2, letterSpacing: -0.5, color, opacity: a, transform: `translateY(${(1 - a) * 24}px)`, maxWidth: L.width, margin: '0 auto', textAlign: 'center'}}>
      {text}
    </div>
  );
};

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.grey, size = 17, style}) => (
  <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: size, letterSpacing: 2.5, textTransform: 'uppercase', color, ...style}}>{children}</div>
);

/** entrance wrapper for list items: fade + rise, starting at local time `at` */
export const Rise: React.FC<{t: number; at: number; dy?: number; d?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({t, at, dy = 30, d = 0.3, children, style}) => {
  const a = pin(t, at, d);
  return <div style={{opacity: a, transform: `translateY(${(1 - a) * dy}px)`, ...style}}>{children}</div>;
};
