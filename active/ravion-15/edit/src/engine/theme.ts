// Ravion Lab "Ledger" design tokens (from the brand spec, 22 Dec 2026). Sharp corners, no gradients.
import {loadFont as loadGeist} from '@remotion/google-fonts/Geist';
import {loadFont as loadMono} from '@remotion/google-fonts/GeistMono';

const geist = loadGeist('normal', {weights: ['500', '600'], subsets: ['latin']});
const mono = loadMono('normal', {weights: ['400', '500'], subsets: ['latin']});

export const C = {
  bg: '#FFFFFF',
  grid: '#ECEEF2',
  ink: '#0B0C10',
  grey: '#6B717D',
  redText: '#D8344D',
  red: '#F0576C',
  redLight: '#FCE4E8',
  fill: '#F1F2F5',
  mid: '#B9BDC6',
};

export const F = {sans: geist.fontFamily, mono: mono.fontFamily};
/** resolves once Geist + Geist Mono are actually applied (layout measuring waits for this) */
export const fontsDone = () => Promise.all([geist.waitUntilDone(), mono.waitUntilDone()]);

export const W = 1080;
export const H = 1920;
export const FPS = 30;
// layout
export const L = {
  left: 170, // centred column: (1080 - 740) / 2
  width: 740,
  top: 320,
  bottom: 1250, // content must end above the chapter tab
  tabTop: 1290,
  tabLeft: 270, // centred tab: (1080 - 540) / 2
  tabW: 540,
  tabH: 84,
};

export const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0..1 progress of an entrance that starts at `a` (s) and lasts `d` (s), cubic ease-out */
export const pin = (t: number, a: number, d = 0.35) => easeOut((t - a) / d);
