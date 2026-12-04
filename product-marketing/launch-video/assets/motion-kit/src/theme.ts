import {Easing} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadDMSans} from '@remotion/google-fonts/DMSans';
import type {CanvasName, Spec} from './spec';

const INTER = loadInter('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;
const DMSANS = loadDMSans('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;
/** The running sans. Every component writes SANS; the root sets the variable from theme.font. */
export const SANS = 'var(--kit-sans)';
export const fontOf = (s: Spec) => (s.theme?.font === 'dm-sans' ? DMSANS : INTER);
export const PLAYFAIR = loadPlayfair('italic', {weights: ['500', '600'], subsets: ['latin']}).fontFamily;

// Two curves for everything (as in the references): a strong ease-out for what arrives or leaves,
// and a soft ease-in-out for what moves while on screen.
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);

export type Palette = {
  base: string; // canvas fill
  glow: [string, string]; // two soft blobs
  ink: string; // running text
  sub: string; // secondary text
  accent: string; // default accent when the spec gives none
  card: string;
  line: string; // hairlines and borders
  dark: boolean;
};

// Measured on the references (research/breakdowns): P05 sky, P04 mist, P03 paper, P01 night.
export const PALETTES: Record<CanvasName, Palette> = {
  sky: {base: '#F3FAFF', glow: ['#CDE8FB', '#E4F1FF'], ink: '#0E1116', sub: '#5B6573', accent: '#1E8FE1', card: '#FFFFFF', line: 'rgba(16,32,64,0.08)', dark: false},
  mist: {base: '#F3F2F3', glow: ['#F5C2E1', '#C9B8F7'], ink: '#111013', sub: '#6A6670', accent: '#8A4FD8', card: '#FFFFFF', line: 'rgba(40,20,60,0.08)', dark: false},
  paper: {base: '#F4F4F2', glow: ['#E9E9E6', '#EFEFEC'], ink: '#111111', sub: '#6B6B6B', accent: '#111111', card: '#FFFFFF', line: 'rgba(0,0,0,0.09)', dark: false},
  // warm brand canvases (TORCH: cream #F4F0E6 with an orange glow, warm dark #1A1815)
  cream: {base: '#F4F0E6', glow: ['#FAD3B4', '#FBE2CC'], ink: '#1A1815', sub: '#6E675D', accent: '#F05C00', card: '#FFFFFF', line: 'rgba(40,24,8,0.09)', dark: false},
  ember: {base: '#1A1815', glow: ['#5A2608', '#3A2414'], ink: '#F5F1E9', sub: '#B0AAA0', accent: '#F05C00', card: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.14)', dark: true},
  night: {base: '#060011', glow: ['#1E3FA8', '#3A1F7A'], ink: '#F5F7FF', sub: '#9AA3C0', accent: '#3D8BFF', card: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.16)', dark: true},
};

const DARK: CanvasName[] = ['night', 'ember'];
/** The palette for a beat: the spec's light canvas, or its dark one (theme.dark, default night) on night beats */
export const paletteFor = (s: Spec, night: boolean): Palette => {
  const c = s.theme?.canvas ?? 'sky';
  if (DARK.includes(c)) return PALETTES[c];
  return night ? PALETTES[s.theme?.dark ?? 'night'] : PALETTES[c];
};
export const allDark = (s: Spec) => DARK.includes(s.theme?.canvas ?? 'sky');

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** progress 0..1 of an animation that starts at `start` and lasts `len` frames, eased */
export const prog = (frame: number, start: number, len: number, ease = OUT) => ease(clamp01((frame - start) / len));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** hex (#rrggbb) to rgba() */
export const alpha = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
