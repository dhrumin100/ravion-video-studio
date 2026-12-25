// "Santa's Inbox" v2 (25 Dec 2026). The agent is a modern AI device that runs the workshop's machines.
// Ice-blue is the agent's colour: its screen, the plan it shows, the sacks it fills, the route it draws.
// Three designed inserts carry the real data (World Bank children 0-14 for all 195 countries):
//   agent  - the device's screen: Santa's ask, then the agent's plan (or its answer), typed live
//   grid   - every one of the 195 country sacks filling, zooming out from "Afghanistan" to the whole world
//   map    - midnight sweeping west from Kiribati, all 195 capitals lighting up in order
// Timed from src/film/santa2.json; captions, end card and audio handling are shared with v1 (SantaFilm.tsx).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {C, F, clamp01, easeOut, pin} from '../engine/theme';
import {Counter, End, Hook, LocalT, Overlay} from './SantaFilm';
import DATA from './countries195.json';
import LAND from '../../public/media/santa2/land.json';

type Country = {iso: string; name: string; kids: number | null; lon: number; lat: number; offset: number; midnight: number};
const COUNTRIES = DATA.countries as Country[];
const TOTAL = DATA.total_kids as number;

type Step = string;
type Agent = {ask: string; steps?: Step[]; answer?: string[]; at?: number; gap?: number};
type Cut = {t: number; d: number; clip?: string; in?: number; vol?: number; duck?: boolean; agent?: Agent; grid?: boolean; map?: boolean; end?: boolean; zoom?: number};
type Music = {src: string; from: number; to: number; vol: number; fade?: number; in?: number};
type Overlay2 = Overlay | {t: number; d: number; kind: 'math'; label: string; big: string; small: string; pos?: 'top' | 'bottom'};
export type Film2Spec = {cuts: Cut[]; music: Music[]; overlays: Overlay2[]; screen: {img: string; rect: [number, number, number, number]}; sfx?: {t: number; src: string; vol?: number}[]};

export const film2Duration = (s: Film2Spec) => Math.max(...s.cuts.map((c) => c.t + c.d));

const ICE = '#8FE3FF';
const ICE2 = '#46C2F2';
const NAVY = '#050A14';
const WHITE = '#F3F8FF';
const DIM = '#5A6880';
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const short = (n: number | null) => (n == null ? '<1K' : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e8 ? 0 : 1)}M` : `${Math.round(n / 1e3)}K`);
const monoS = (size: number, color = ICE): React.CSSProperties => ({fontFamily: F.mono, fontWeight: 500, fontSize: size, letterSpacing: size * 0.12, textTransform: 'uppercase', color});

// ---------- the agent's presence: a breathing ice-blue orb with rings ----------
const Orb: React.FC<{t: number; size: number; energy?: number}> = ({t, size, energy = 0.5}) => {
  const breathe = 1 + 0.06 * Math.sin(t * 3.2) * (0.5 + energy);
  return (
    <div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
      {[0, 1, 2].map((k) => {
        const p = ((t * (0.6 + energy) + k / 3) % 1);
        return <div key={k} style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${ICE}`, opacity: (1 - p) * 0.55 * (0.4 + energy), transform: `scale(${1 + p * 0.9})`}} />;
      })}
      <div style={{position: 'absolute', inset: size * 0.12, borderRadius: '50%', transform: `scale(${breathe})`,
        background: `radial-gradient(circle at 38% 35%, #FFFFFF 0%, ${ICE} 28%, ${ICE2} 62%, rgba(70,194,242,0.15) 100%)`,
        boxShadow: `0 0 ${size * 0.5}px ${ICE2}, 0 0 ${size * 1.1}px rgba(70,194,242,0.45)`}} />
    </div>
  );
};

const Spinner: React.FC<{t: number; size: number}> = ({t, size}) => (
  <div style={{width: size, height: size, borderRadius: '50%', border: `3px solid rgba(143,227,255,0.2)`, borderTopColor: ICE, transform: `rotate(${t * 540}deg)`, flex: 'none'}} />
);

// ---------- 1) the device's screen: Santa's ask, the agent's plan or answer ----------
const AgentScreen: React.FC<{a: Agent; img: string; rect: [number, number, number, number]; t: number; d: number}> = ({a, img, rect, t, d}) => {
  const {width: W, height: H} = useVideoConfig();
  const [x, y, w, h] = rect;
  const zoom = 1 + 0.045 * clamp01(t / d);
  const at = a.at ?? 1.0;
  const gap = a.gap ?? 0.55;
  const askN = Math.floor(Math.max(0, t - 0.1) * 34);
  const working = t >= at;
  const s = (w * W) / 760; // UI is laid out for a 760 px wide screen
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <Img src={staticFile(img)} style={{width: W, height: H, objectFit: 'cover'}} />
        <div style={{position: 'absolute', left: x * W, top: y * H, width: w * W, height: h * H, overflow: 'hidden'}}>
          <div style={{width: 760, height: (h * H) / s, transform: `scale(${s})`, transformOrigin: '0 0', padding: '44px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 30}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <Orb t={t} size={64} energy={working ? 1 : 0.35} />
              <div>
                <div style={monoS(22)}>AI agent</div>
                <div style={{...monoS(18, DIM), marginTop: 6}}>{t < at ? 'listening' : a.answer ? 'answer' : 'working'}</div>
              </div>
            </div>
            <div style={{alignSelf: 'flex-end', maxWidth: '86%', background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)', padding: '16px 24px', fontFamily: F.sans, fontWeight: 500, fontSize: 38, color: WHITE, letterSpacing: -0.5}}>
              {a.ask.slice(0, askN)}
              {askN < a.ask.length && Math.floor(t * 3) % 2 === 0 ? '▍' : ''}
            </div>
            {a.steps && (
              <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 4}}>
                {a.steps.map((st, i) => {
                  const start = at + i * gap;
                  if (t < start) return null;
                  const last = i === a.steps!.length - 1;
                  const done = !last && t >= start + gap;
                  const p = pin(t, start, 0.25);
                  // "#" in a step is a number that counts up while the step runs
                  const m = st.match(/#(\d+)/);
                  const n = m ? Number(m[1]) * easeOut((t - start) / Math.max(0.2, gap * 0.95)) : 0;
                  const text = m ? st.replace(m[0], fmt(done ? Number(m[1]) : n)) : st;
                  return (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: p, transform: `translateX(${(1 - p) * 24}px)`}}>
                      {done ? <div style={{width: 34, height: 34, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: NAVY, background: ICE, borderRadius: '50%', fontWeight: 700, fontFamily: F.sans}}>✓</div> : <Spinner t={t} size={34} />}
                      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, color: done ? WHITE : ICE, letterSpacing: -0.4, fontVariantNumeric: 'tabular-nums'}}>{text}</div>
                    </div>
                  );
                })}
              </div>
            )}
            {a.answer && t >= at && (
              <div style={{marginTop: 10}}>
                {a.answer.map((ln, i) => {
                  const start = at + i * 0.45;
                  const k = Math.floor(Math.max(0, t - start) * 40);
                  if (t < start) return null;
                  return (
                    <div key={i} style={{fontFamily: F.sans, fontWeight: 600, fontSize: i === 0 ? 104 : 42, letterSpacing: i === 0 ? -3.5 : -0.8, color: i === 0 ? WHITE : ICE, lineHeight: 1.1, marginTop: i === 0 ? 0 : 10, textShadow: i === 0 ? `0 0 30px rgba(143,227,255,0.45)` : 'none'}}>
                      {ln.slice(0, k)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {/* glass: faint reflection band */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.04) 100%)', pointerEvents: 'none'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- shared header for the full-frame agent views ----------
const Header: React.FC<{t: number; title: string; sub: string; right: React.ReactNode}> = ({t, title, sub, right}) => (
  <div style={{position: 'absolute', top: 120, left: 60, right: 60, display: 'flex', alignItems: 'center', gap: 24}}>
    <Orb t={t} size={78} energy={1} />
    <div style={{flex: 1}}>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 46, color: WHITE, letterSpacing: -1.2}}>{title}</div>
      <div style={{...monoS(20, DIM), marginTop: 8}}>{sub}</div>
    </div>
    {right}
  </div>
);

// ---------- 2) every country's sack, filling ----------
const COLS = 9;
const ROWS = Math.ceil(COUNTRIES.length / COLS);
const GW = 1080 - 48;
const CW = GW / COLS;
const CH = 68;
// Layout (Dhruvin, 25 Dec): Christmas countries first. The United States opens the wall, then the biggest
// Christmas countries, then every other Christian-majority country (Pew estimates) A-Z, then the rest A-Z.
// All 195 stay in; only the order changes, so the camera opens on Christmas countries and pulls back to all.
const TOP = ['USA', 'GBR', 'CAN', 'BRA', 'MEX', 'PHL', 'DEU', 'FRA', 'ITA', 'ESP', 'POL', 'AUS', 'ARG', 'COL', 'IRL', 'IRL'];
const CHRISTIAN = `USA CAN MEX GTM BLZ HND SLV NIC CRI PAN CUB JAM HTI DOM BHS BRB TTO GRD LCA VCT DMA ATG KNA COL VEN ECU PER
  BOL BRA PRY ARG CHL GUY GBR IRL FRA DEU ITA ESP PRT BEL LUX CHE AUT POL SVK HUN ROU BGR GRC CYP MLT HRV SVN SRB MNE
  MKD LTU LVA FIN SWE NOR DNK ISL UKR BLR MDA RUS GEO ARM AND MCO SMR LIE VAT ZAF KEN UGA TZA RWA BDI COD COG AGO ZMB
  ZWE MWI MOZ NAM BWA LSO SWZ GHA CMR GAB GNQ CAF SSD ETH MDG CPV STP SYC LBR PHL TLS AUS NZL PNG FJI SLB VUT WSM TON
  KIR TUV NRU MHL FSM PLW`.split(/\s+/);
const BY_ISO = Object.fromEntries(COUNTRIES.map((c) => [c.iso, c]));
const ORDERED: Country[] = (() => {
  const seen = new Set<string>();
  const out: Country[] = [];
  const add = (iso: string) => { if (!seen.has(iso) && BY_ISO[iso]) { seen.add(iso); out.push(BY_ISO[iso]); } };
  TOP.forEach(add);
  COUNTRIES.filter((c) => CHRISTIAN.includes(c.iso)).forEach((c) => add(c.iso));   // COUNTRIES is A-Z
  COUNTRIES.forEach((c) => add(c.iso));
  return out;
})();
const GRID: (Country | null)[] = Array.from({length: COLS * ROWS}, (_, k) => ORDERED[k] ?? null);
// fill order: a wave from the top-left corner outwards (matches the zoom-out), with a little jitter
const WAVE = GRID.map((_, i) => {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  const jitter = ((i * 7919) % 97) / 97;
  return Math.hypot(r / ROWS, c / COLS * 0.6) / Math.hypot(1, 0.6) * 0.92 + jitter * 0.08;
});

const Sack: React.FC<{fill: number; size: number}> = ({fill, size}) => {
  const id = React.useId().replace(/:/g, '');
  const shape = 'M14 10 C 12 6, 26 6, 24 10 L 22 13 C 32 16, 36 26, 35 33 C 34 40, 4 40, 3 33 C 2 26, 6 16, 16 13 Z';
  return (
    <svg width={size} height={size} viewBox="0 0 38 42" style={{display: 'block', overflow: 'visible'}}>
      <defs><clipPath id={id}><path d={shape} /></clipPath></defs>
      <path d={shape} fill="rgba(143,227,255,0.06)" />
      <rect x="0" y={42 - 34 * fill} width="38" height="42" fill={ICE2} opacity={0.85} clipPath={`url(#${id})`} />
      <path d={shape} fill="none" stroke={fill >= 1 ? ICE : 'rgba(143,227,255,0.45)'} strokeWidth={1.6} />
      <path d="M13 12 L25 12" stroke={fill >= 1 ? WHITE : 'rgba(143,227,255,0.45)'} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
};

const SackGrid: React.FC<{t: number; d: number}> = ({t, d}) => {
  const run = d * 0.8;
  const fillAt = (i: number) => 0.25 + WAVE[i] * (run - 0.6);
  const fills = GRID.map((c, i) => (c ? clamp01((t - fillAt(i)) / 0.45) : 0));
  const filled = fills.filter((f) => f >= 1).length;
  const letters = GRID.reduce((s, c, i) => s + (c?.kids || 0) * fills[i], 0);
  const all = filled === COUNTRIES.length;
  // camera: start close on the first countries, pull back to reveal all 195
  const z = 1 + 1.7 * (1 - easeInOut(clamp01((t - 0.35) / (d * 0.62))));
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <div style={{position: 'absolute', left: 24, top: 330, width: GW, height: ROWS * CH, transform: `scale(${z})`, transformOrigin: '0 0'}}>
        {GRID.map((c, i) => {
          if (!c) return null;
          const r = Math.floor(i / COLS);
          const col = i % COLS;
          const f = fills[i];
          return (
            <div key={c.iso} style={{position: 'absolute', left: col * CW, top: r * CH, width: CW, height: CH, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 2}}>
              <div style={{filter: f >= 1 ? `drop-shadow(0 0 6px ${ICE2})` : 'none'}}><Sack fill={f} size={30} /></div>
              <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 11.5, lineHeight: 1.05, color: f > 0 ? WHITE : DIM, textAlign: 'center', marginTop: 3, maxWidth: CW - 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.name}</div>
              <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 9.5, color: f >= 1 ? ICE : DIM, marginTop: 2}}>{short(c.kids)}</div>
            </div>
          );
        })}
      </div>
      {/* header sits above the zooming grid */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 320, background: `linear-gradient(${NAVY} 78%, rgba(5,10,20,0))`}} />
      <Header t={t} title="Sorting by country" sub={`${fmt(letters)} letters`} right={
        <div style={{textAlign: 'right'}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 64, color: all ? ICE : WHITE, letterSpacing: -2, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{filled}<span style={{color: DIM}}>/{COUNTRIES.length}</span></div>
          <div style={{...monoS(18, all ? ICE : DIM), marginTop: 8}}>{all ? '✓ every country' : 'sacks full'}</div>
        </div>
      } />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: `linear-gradient(rgba(5,10,20,0), ${NAVY} 45%)`}} />
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 34, ...monoS(17, DIM), letterSpacing: 1.5, textTransform: 'none'}}>Letters = children aged 0–14 · World Bank data</div>
    </AbsoluteFill>
  );
};
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// ---------- 3) the route: midnight sweeps west through every capital ----------
const MW = 1080;
const MS = MW / LAND.w;
const MH = LAND.h * MS;
const lonX = (lon: number) => ((lon + 180) / 360) * MW;
const latY = (lat: number) => ((LAND.lat0 - lat) / (LAND.lat0 - LAND.lat1)) * MH;
const ORDER = [...COUNTRIES].sort((a, b) => a.midnight - b.midnight);
const OFF0 = ORDER[0].offset + 0.1;
const OFF1 = ORDER[ORDER.length - 1].offset - 0.3;
const ZOOM = 1.55;
// sweep progress: mostly linear (every region gets screen time), eased at both ends
const sweep = (x: number) => 0.55 * x + 0.45 * easeInOut(x);

const RouteMap: React.FC<{t: number; d: number}> = ({t, d}) => {
  const t0 = 0.15, run = d * 0.74;
  const p = sweep(clamp01((t - t0) / run));
  const off = OFF0 + (OFF1 - OFF0) * p;              // the UTC offset where it is midnight right now
  const lit = ORDER.filter((c) => c.offset >= off);
  const n = lit.length;
  const done = n === ORDER.length;
  const lineX = lonX(Math.max(-180, Math.min(180, off * 15)));
  const litAt = (c: Country) => t0 + invSweep((OFF0 - c.offset) / (OFF0 - OFF1)) * run;
  // camera: zoomed in, keeping the midnight line at ~62% across; after the sweep, pull back to the world
  const back = easeInOut(clamp01((t - (t0 + run + 0.1)) / 0.9));
  const zs = ZOOM + (1 - ZOOM) * back;
  const follow = Math.min(0, Math.max(MW - MW * ZOOM, 670 - lineX * ZOOM));
  const panX = follow * (1 - back);
  const top = 470 + 120 * back;
  const cur = lit[lit.length - 1];
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top, width: MW, height: MH, transform: `translateX(${panX}px) scale(${zs})`, transformOrigin: '0 0'}}>
        <svg width={MW} height={MH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="litc"><rect x={lineX} y={-40} width={MW - lineX + 40} height={MH + 80} /></clipPath>
            <linearGradient id="glow" x1="0" x2="1"><stop offset="0" stopColor={ICE2} stopOpacity="0" /><stop offset="1" stopColor={ICE2} stopOpacity="0.35" /></linearGradient>
          </defs>
          <g transform={`scale(${MS})`}>
            <path d={LAND.d} fill="#13213A" />
            <g clipPath="url(#litc)"><path d={LAND.d} fill="#1F4466" /></g>
          </g>
          {!done && <rect x={lineX - 1.2} y={-40} width={2.4} height={MH + 80} fill={ICE} opacity={0.9} />}
          {!done && <rect x={lineX - 26} y={-40} width={26} height={MH + 80} fill="url(#glow)" />}
          {ORDER.map((c) => {
            const on = c.offset >= off;
            const pop = on ? clamp01((t - litAt(c)) / 0.5) : 0;
            return (
              <g key={c.iso} transform={`translate(${lonX(c.lon)},${latY(c.lat)})`}>
                {on && pop < 1 && <circle r={3 + pop * 13} fill="none" stroke={ICE} strokeWidth={1.5} opacity={1 - pop} />}
                <circle r={on ? 3.1 : 1.7} fill={on ? ICE : '#3A4C66'} style={{filter: on ? `drop-shadow(0 0 4px ${ICE2})` : 'none'}} />
              </g>
            );
          })}
          {(() => {
            const k = ORDER[0];
            const a = pin(t, litAt(k), 0.3) * (1 - clamp01((t - 1.9) / 0.4));
            const kx = lonX(k.lon), ky = latY(k.lat);
            return a > 0 ? (
              <g opacity={a}>
                <line x1={kx} y1={ky} x2={kx - 70} y2={ky + 60} stroke={ICE} strokeWidth={1.5} />
                <text x={kx - 76} y={ky + 82} fill={WHITE} fontFamily={F.sans} fontWeight={600} fontSize={24} textAnchor="end">Kiribati</text>
                <text x={kx - 76} y={ky + 102} fill={ICE} fontFamily={F.mono} fontWeight={500} fontSize={13} textAnchor="end">00:00 · STOP 1</text>
              </g>
            ) : null;
          })()}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: `linear-gradient(${NAVY} 80%, rgba(5,10,20,0))`}} />
      <Header t={t} title="Tonight's route" sub="follow midnight west" right={
        <div style={{textAlign: 'right'}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 64, color: done ? ICE : WHITE, letterSpacing: -2, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{n}<span style={{color: DIM}}>/{ORDER.length}</span></div>
          <div style={{...monoS(18, done ? ICE : DIM), marginTop: 8}}>{done ? '✓ every country' : 'stops'}</div>
        </div>
      } />
      {/* now delivering */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1150}}>
        <div style={monoS(20, DIM)}>{done ? 'Route ready' : 'Midnight now in'}</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 92, color: done ? ICE : WHITE, letterSpacing: -3, lineHeight: 1.05, marginTop: 10, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{done ? '195 countries' : cur ? cur.name : ''}</div>
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10, opacity: 1 - back}}>
          {lit.slice(-6, -1).reverse().map((c, i) => (
            <div key={c.iso} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, color: i === 0 ? ICE : DIM, opacity: 1 - i * 0.17, letterSpacing: -0.6}}>{c.name}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const invSweep = (y: number) => {
  let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (sweep(m) < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
// ---------- caption: the maths of doing it by hand ----------
const MathCard: React.FC<{o: {d: number; label: string; big: string; small: string; pos?: string}; t: number}> = ({o, t}) => {
  const a = pin(t, 0, 0.3);
  const out = 1 - clamp01((t - (o.d - 0.3)) / 0.3);
  return (
    <div style={{position: 'absolute', top: o.pos === 'bottom' ? 1330 : 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a * out, transform: `translateY(${(1 - a) * (o.pos === 'bottom' ? 30 : -30)}px)`}}>
      <div style={{background: C.bg, border: `2px solid ${C.ink}`, padding: '18px 30px 20px', boxShadow: '0 18px 50px rgba(0,0,0,0.35)', textAlign: 'center'}}>
        <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 24, letterSpacing: 2.5, textTransform: 'uppercase', color: C.redText}}>{o.label}</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 72, letterSpacing: -2.5, color: C.ink, lineHeight: 1.05, marginTop: 8}}>{o.big}</div>
        <div style={{fontFamily: F.mono, fontWeight: 500, fontSize: 24, letterSpacing: 2.5, textTransform: 'uppercase', color: C.grey, marginTop: 8}}>{o.small}</div>
      </div>
    </div>
  );
};

// ---------- the film ----------
export const Santa2: React.FC<{spec: Film2Spec}> = ({spec}) => {
  const {fps} = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {spec.cuts.map((c, i) => (
        <Sequence key={i} from={f(c.t)} durationInFrames={f(c.d)}>
          {c.clip ? (
            <OffthreadVideo src={staticFile(c.clip)} trimBefore={f(c.in || 0)} volume={c.vol ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : c.agent ? (
            <LocalT>{(t) => <AgentScreen a={c.agent!} img={spec.screen.img} rect={spec.screen.rect} t={t} d={c.d} />}</LocalT>
          ) : c.grid ? (
            <LocalT>{(t) => <SackGrid t={t} d={c.d} />}</LocalT>
          ) : c.map ? (
            <LocalT>{(t) => <RouteMap t={t} d={c.d} />}</LocalT>
          ) : c.end ? (
            <LocalT>{(t) => <End t={t} />}</LocalT>
          ) : null}
        </Sequence>
      ))}
      {spec.overlays.map((o, i) => (
        <Sequence key={`o${i}`} from={f(o.t)} durationInFrames={f(o.d)}>
          <LocalT>{(t) => (o.kind === 'math' ? <MathCard o={o as any} t={t} /> : o.kind === 'hook' ? <Hook o={o as Overlay} t={t} /> : <Counter o={o as Overlay} t={t} />)}</LocalT>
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
