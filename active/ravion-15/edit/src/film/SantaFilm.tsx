// "Santa's Inbox": the Christmas film (25 Dec 2026). A cut list of Veo clips WITH their sound
// (dialogue + effects), the agent's console screen as typed text inserts, Ledger-style captions,
// two Lyria music cues crossfaded where the agent takes over, and the Ravion end card.
// Everything is timed from src/film/santa.json so the edit can be re-cut without touching code.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, clamp01, easeOut, pin} from '../engine/theme';

type Cut = {t: number; d: number; clip?: string; in?: number; vol?: number; duck?: boolean; screen?: string[]; answerAt?: number; end?: boolean};
type Music = {src: string; from: number; to: number; vol: number; fade?: number; in?: number};
export type Overlay = {t: number; d: number; kind: 'hook' | 'chips' | 'counter'; label?: string; big?: string; items?: string[]; to?: number; after?: string};
export type FilmSpec = {cuts: Cut[]; music: Music[]; overlays: Overlay[]; screen: {img: string; rect: [number, number, number, number]}; sfx?: {t: number; src: string; vol?: number}[]};

export const filmDuration = (s: FilmSpec) => Math.max(...s.cuts.map((c) => c.t + c.d));

const card: React.CSSProperties = {background: C.bg, border: `2px solid ${C.ink}`, padding: '18px 26px 20px', boxShadow: '0 18px 50px rgba(0,0,0,0.35)'};
const mono = (size: number, color: string = C.grey): React.CSSProperties => ({fontFamily: F.mono, fontWeight: 500, fontSize: size, letterSpacing: 2.5, textTransform: 'uppercase', color});

// ---------- the agent's screen: front-on console close-up, text typed in amber ----------
const Screen: React.FC<{lines: string[]; img: string; rect: [number, number, number, number]; t: number; answerAt?: number}> = ({lines, img, rect, t, answerAt = 0.55}) => {
  const {width: W, height: H} = useVideoConfig();
  const [x, y, w, h] = rect;
  const zoom = 1 + 0.05 * clamp01(t / 3);
  const flicker = 0.92 + 0.08 * Math.sin(t * 47) * Math.sin(t * 13);
  // line 0 is Santa's request (typed fast), the rest are the agent's answer (appear after answerAt)
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <Img src={staticFile(img)} style={{width: W, height: H, objectFit: 'cover'}} />
        <div style={{position: 'absolute', left: x * W, top: y * H, width: w * W, height: h * H, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 4%', gap: 16, opacity: flicker}}>
          {lines.map((ln, i) => {
            const start = i === 0 ? 0.05 : answerAt + (i - 1) * 0.35;
            const cps = i === 0 ? 38 : 60;
            const n = Math.max(0, Math.floor((t - start) * cps));
            if (t < start) return null;
            const shown = ln.slice(0, n);
            const typing = n < ln.length;
            return (
              <div key={i} style={{fontFamily: F.mono, fontWeight: 500, fontSize: i === 0 ? 32 : i === 1 ? 64 : 36, lineHeight: 1.15, color: i === 0 ? '#7A3B00' : '#3A1A00', textShadow: '0 0 12px rgba(255,190,90,0.9)', letterSpacing: i === 1 ? -0.5 : 0.5}}>
                {shown}
                {typing && Math.floor(t * 3) % 2 === 0 ? '▍' : ''}
              </div>
            );
          })}
        </div>
        {/* scanlines */}
        <div style={{position: 'absolute', left: x * W, top: y * H, width: w * W, height: h * H, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0 2px, transparent 2px 5px)', pointerEvents: 'none'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- captions (Ledger cards over the film) ----------
export const Hook: React.FC<{o: Overlay; t: number}> = ({o, t}) => {
  const a = pin(t, 0, 0.3);
  const out = 1 - clamp01((t - (o.d - 0.3)) / 0.3);
  return (
    <div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a * out, transform: `translateY(${(1 - a) * -30}px)`}}>
      <div style={{...card, textAlign: 'center'}}>
        <div style={mono(24, C.redText)}>{o.label}</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 72, letterSpacing: -2.5, color: C.ink, lineHeight: 1.05, marginTop: 8}}>{o.big}</div>
      </div>
    </div>
  );
};

const Chips: React.FC<{o: Overlay; t: number}> = ({o, t}) => {
  const out = 1 - clamp01((t - (o.d - 0.3)) / 0.3);
  return (
    // 2 x 2 grid at the top, so the sacks and the console's beams below stay clear
    <div style={{position: 'absolute', top: 150, left: 70, right: 70, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, opacity: out}}>
      {(o.items || []).map((it, k) => {
        const a = pin(t, 0.15 + k * 0.35, 0.3);
        const [name, n] = it.split(' ');
        return (
          <div key={k} style={{...card, padding: '12px 20px 13px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: a, transform: `translateY(${(1 - a) * -24}px)`}}>
            <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 40, letterSpacing: -1, color: C.ink}}>{name}</div>
            <div style={mono(30, C.redText)}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Counter: React.FC<{o: Overlay; t: number}> = ({o, t}) => {
  const a = pin(t, 0, 0.3);
  const out = 1 - clamp01((t - (o.d - 0.3)) / 0.3);
  const run = o.d * 0.7;
  const n = Math.round((o.to || 0) * easeOut(t / run));
  const done = t >= run;
  return (
    <div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a * out}}>
      <div style={{...card, textAlign: 'center', minWidth: 460}}>
        <div style={mono(24, C.redText)}>{o.label}</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 84, letterSpacing: -3, color: C.ink, lineHeight: 1.05, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>
          {n}/{o.to}
        </div>
        <div style={{...mono(26, done ? C.ink : C.mid), marginTop: 6}}>{done ? `✓ ${o.after}` : 'countries'}</div>
      </div>
    </div>
  );
};

// ---------- the end card ----------
export const End: React.FC<{t: number}> = ({t}) => {
  const a = pin(t, 0.15, 0.4);
  const b = pin(t, 0.9, 0.35);
  const c = pin(t, 1.6, 0.35);
  return (
    <AbsoluteFill style={{background: C.bg, justifyContent: 'center', alignItems: 'center', padding: '0 110px'}}>
      <div style={{opacity: a, transform: `translateY(${(1 - a) * 30}px)`, fontFamily: F.sans, fontWeight: 600, fontSize: 64, letterSpacing: -2, lineHeight: 1.1, color: C.ink, textAlign: 'center'}}>
        Even Santa needed<br />an AI agent.
      </div>
      <div style={{opacity: b, transform: `translateY(${(1 - b) * 30}px)`, marginTop: 90, position: 'relative', display: 'inline-block', textAlign: 'center'}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 136, letterSpacing: -3, lineHeight: 1.04, color: C.ink}}>Ravion Lab</div>
        <div style={{height: 8, background: C.redText, marginTop: 6, width: `${easeOut((t - 1.2) / 0.45) * 100}%`}} />
      </div>
      <div style={{opacity: c, transform: `translateY(${(1 - c) * 30}px)`, marginTop: 90, textAlign: 'center'}}>
        <div style={{display: 'inline-block', border: `3px solid ${C.redText}`, padding: '20px 40px 22px'}}>
          <div style={mono(22, C.grey)}>Comment</div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 76, letterSpacing: -2, color: C.redText, lineHeight: 1.05, marginTop: 4}}>SANTA</div>
        </div>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, letterSpacing: -0.5, color: C.grey, marginTop: 26, lineHeight: 1.3}}>
          We'll show you what an agent<br />would sort in your inbox.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- the film ----------
export const SantaFilm: React.FC<{spec: FilmSpec}> = ({spec}) => {
  const {fps} = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {spec.cuts.map((c, i) => (
        <Sequence key={i} from={f(c.t)} durationInFrames={f(c.d)}>
          {c.clip ? (
            <OffthreadVideo src={staticFile(c.clip)} trimBefore={f(c.in || 0)} volume={c.vol ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : c.screen ? (
            <LocalT>{(t) => <Screen lines={c.screen!} img={spec.screen.img} rect={spec.screen.rect} t={t} answerAt={c.answerAt} />}</LocalT>
          ) : c.end ? (
            <LocalT>{(t) => <End t={t} />}</LocalT>
          ) : null}
        </Sequence>
      ))}
      {spec.overlays.map((o, i) => (
        <Sequence key={`o${i}`} from={f(o.t)} durationInFrames={f(o.d)}>
          <LocalT>{(t) => (o.kind === 'hook' ? <Hook o={o} t={t} /> : o.kind === 'chips' ? <Chips o={o} t={t} /> : <Counter o={o} t={t} />)}</LocalT>
        </Sequence>
      ))}
      {spec.music.map((m, i) => (
        <Sequence key={`m${i}`} from={f(m.from)} durationInFrames={f(m.to - m.from)}>
          <Audio
            src={staticFile(m.src)}
            trimBefore={f(m.in || 0)}
            volume={(fr) => {
              const t = fr / fps;
              const tl = m.from + t; // timeline time, so ducking follows the dialogue cuts
              const fd = m.fade ?? 0.8;
              const env = Math.min(clamp01(t / fd), clamp01((m.to - m.from - t) / fd));
              const duck = spec.cuts.some((c) => c.duck && tl >= c.t && tl < c.t + c.d);
              return m.vol * env * (duck ? 0.45 : 1);
            }}
          />
        </Sequence>
      ))}
      {(spec.sfx || []).map((s, i) => (
        <Sequence key={`s${i}`} from={f(s.t)}>
          <Audio src={staticFile(s.src)} volume={s.vol ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** gives children the local time (s) inside the current Sequence */
export const LocalT: React.FC<{children: (t: number) => React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <>{children(frame / fps)}</>;
};
