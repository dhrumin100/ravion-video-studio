// Instagram cover for one Ravion Lab reel (1080x1920 still, Ledger design).
// Built from the reel's own pieces: grid page, border frame, headline with a hand-drawn mark, and one of the
// reel's props (or a stat) shown finished. Everything that matters sits inside the 3:4 profile-grid crop
// (y 240-1680), so the cover reads both in the Reels tab (9:16) and on the profile grid (3:4).
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {C, F, fontsDone} from './engine/theme';
import {BorderFrame, GridPage, HandMark, Label, Rich, measure} from './engine/ui';
import {PROPS} from './engine/props';

const T = 99; // a time long after every entrance, so props and marks are fully drawn
const COL = 880; // content column
const LEFT = (1080 - COL) / 2;
const SAFE_BOTTOM = 1650;

type CoverData = {kicker: string; title: string; red?: string; mark?: any; hero: {beat?: number; stat?: any}; proof: string; source?: string};

const fit = (lines: string[], base: number, maxW: number) => {
  const widest = Math.max(...lines.map((l) => measure(l, base)));
  return widest > maxW ? Math.floor((base * maxW) / widest) : base;
};

const StatHero: React.FC<{s: any; h: number}> = ({s, h}) => {
  const fromSize = 120;
  const big = 250;
  return (
    <div style={{height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
      {s.from && (
        <div style={{position: 'relative', fontFamily: F.sans, fontWeight: 600, fontSize: fromSize, letterSpacing: -4, lineHeight: 1, color: C.mid}}>
          {s.from}
          <HandMark type="strike" t={T} at={0} w={measure(String(s.from), fromSize)} h={fromSize * 1.02} width={10} />
        </div>
      )}
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: big, letterSpacing: -10, lineHeight: 1.02, color: C.redText}}>{s.value}</div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 42, lineHeight: 1.2, letterSpacing: -0.6, color: C.ink, textAlign: 'center', whiteSpace: 'pre-line', marginTop: 8}}>{s.label}</div>
    </div>
  );
};

// Render a prop at the size it has in the reel (vw x vh), measure what it actually draws, then scale and centre
// that into the hero box. Clipped containers count as their own box; svg marks and empty wrappers don't count.
const VW = 852;
const VH = 690;
const visible = (el: Element) => {
  if (el.tagName.toLowerCase() === 'img') return true;
  const cs = getComputedStyle(el);
  const bg = cs.backgroundColor;
  if (bg && bg !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(bg)) return true;
  if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) return true;
  return Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim());
};
const Fit: React.FC<{boxW: number; boxH: number; maxScale?: number; children: React.ReactNode}> = ({boxW, boxH, maxScale = 1.3, children}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tf, setTf] = useState<string | null>(null);
  const [handle] = useState(() => delayRender('fit hero'));
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || tf) return;
    const base = root.getBoundingClientRect();
    let l = Infinity, tp = Infinity, r = -Infinity, bt = -Infinity;
    const walk = (el: Element) => {
      for (const c of Array.from(el.children)) {
        if (c.tagName.toLowerCase() === 'svg') continue;
        const rc = c.getBoundingClientRect();
        if (rc.width > 0 && rc.height > 0 && visible(c)) {
          l = Math.min(l, rc.left - base.left);
          tp = Math.min(tp, rc.top - base.top);
          r = Math.max(r, rc.right - base.left);
          bt = Math.max(bt, rc.bottom - base.top);
        }
        if (getComputedStyle(c).overflow === 'hidden') continue;
        walk(c);
      }
    };
    walk(root);
    if (!isFinite(l)) {
      l = 0; tp = 0; r = VW; bt = VH;
    }
    const cw = r - l + 10; // room for the hard shadows
    const ch = bt - tp + 10;
    const sc = Math.min(boxW / cw, boxH / ch, maxScale);
    const dx = (boxW - sc * cw) / 2 - sc * l;
    const dy = (boxH - sc * ch) / 2 - sc * tp;
    setTf(`translate(${dx}px, ${dy}px) scale(${sc})`);
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
  });
  return (
    <div ref={ref} style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, transformOrigin: '0 0', transform: tf || 'none', visibility: tf ? 'visible' : 'hidden'}}>
      {children}
    </div>
  );
};

export const Cover: React.FC<{id: string; spec: any; cover: CoverData}> = ({spec, cover}) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('cover fonts'));
  useEffect(() => {
    fontsDone()
      .catch(() => undefined)
      .then(() => {
        setReady(true);
        requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
      });
  }, [handle]);

  const lines = cover.title.split('\n');
  const tSize = ready ? fit(lines, lines.length >= 3 ? 122 : 136, COL - 20) : 120;
  const titleTop = 452;
  const titleH = lines.length * tSize * 1.04;
  const proofLines = ready ? Math.ceil(measure(cover.proof, 36, 500, -0.5) / (COL - 90)) : 2;
  const proofH = 44 + proofLines * 44 + (cover.source ? 36 : 0);
  const heroTop = titleTop + titleH + 56;
  const heroH = SAFE_BOTTOM - proofH - 52 - heroTop;
  const beat = cover.hero.beat !== undefined ? spec.beats[cover.hero.beat] : null;
  const Comp = beat ? PROPS[beat.prop] || PROPS.phone : null;

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <GridPage t={0} />
      <BorderFrame />
      {/* brand line */}
      <div style={{position: 'absolute', top: 268, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
        <div style={{width: 16, height: 16, background: C.red}} />
        <Label size={22} color={C.ink} style={{letterSpacing: 5}}>
          Ravion Lab
        </Label>
        <Label size={22} color={C.grey} style={{letterSpacing: 5}}>
          · AI for business
        </Label>
      </div>
      {/* tool / source chip */}
      <div style={{position: 'absolute', top: 334, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: C.ink, boxShadow: `8px 8px 0 ${C.red}`, padding: '15px 28px 13px', fontFamily: F.mono, fontWeight: 500, fontSize: 30, letterSpacing: 4, textTransform: 'uppercase', color: '#fff', whiteSpace: 'nowrap'}}>
          {cover.kicker}
        </div>
      </div>
      {/* headline */}
      <div style={{position: 'absolute', top: titleTop, left: LEFT, width: COL, fontFamily: F.sans, fontWeight: 600, fontSize: tSize, letterSpacing: -4, lineHeight: 1.04, color: C.ink, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {ready && <Rich text={cover.title} red={cover.red} mark={cover.mark ? {...cover.mark, _t: 0} : undefined} t={T} size={tSize} />}
      </div>
      {/* hero */}
      <div style={{position: 'absolute', top: heroTop, left: LEFT + 6, width: COL - 12, height: heroH}}>
        {ready && cover.hero.stat && <StatHero s={cover.hero.stat} h={heroH} />}
        {ready && Comp && (
          <Fit boxW={COL - 12} boxH={heroH}>
            <Comp b={beat} t={T} dur={T} w={VW - 8} h={VH} />
          </Fit>
        )}
      </div>
      {/* proof */}
      <div style={{position: 'absolute', top: SAFE_BOTTOM - proofH, left: LEFT + 30, width: COL - 60, height: proofH, background: '#fff', border: `3px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.red}`, boxSizing: 'border-box', padding: '19px 28px 0', textAlign: 'center'}}>
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, lineHeight: 1.22, letterSpacing: -0.5, color: C.ink}}>{cover.proof}</div>
        {cover.source && (
          <Label size={18} color={C.grey} style={{marginTop: 10, letterSpacing: 2}}>
            {cover.source}
          </Label>
        )}
      </div>
    </AbsoluteFill>
  );
};
