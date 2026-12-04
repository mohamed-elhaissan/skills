import React, {createContext, useContext} from 'react';
import {useVideoConfig} from 'remotion';
import type {Spec} from './spec';
import {allDark, paletteFor, type Palette} from './theme';

type Ctx = {spec: Spec; night: boolean};
const C = createContext<Ctx | null>(null);

export const KitProvider: React.FC<{spec: Spec; night: boolean; children: React.ReactNode}> = ({spec, night, children}) => (
  <C.Provider value={{spec, night}}>{children}</C.Provider>
);

/** Everything a beat needs to size and colour itself. Sizes scale with the frame, so one layout
 *  works at 16:9, 9:16 and 1:1. */
export const useKit = () => {
  const c = useContext(C);
  if (!c) throw new Error('useKit outside KitProvider');
  const {width: W, height: H, fps} = useVideoConfig();
  const vertical = H > W * 1.2;
  const square = !vertical && H > W * 0.8;
  const u = Math.min(W, H) / 100; // 1 % of the short side
  // running-text size: ~5 % of the short side in 16:9 (P04/P05 after their zoom), larger on phones
  const fs = vertical ? W * 0.07 : square ? W * 0.06 : H * 0.055;
  const pal: Palette = paletteFor(c.spec, c.night);
  const accent = pal.dark && !allDark(c.spec) ? (c.spec.theme?.accent ? lighten(c.spec.theme.accent) : pal.accent) : c.spec.theme?.accent ?? pal.accent;
  // UI pieces (cards, chips, pills) use their own, larger unit so they read on a phone screen
  const cu = u * (vertical ? 1.45 : 1.6);
  return {W, H, fps, u, cu, fs, vertical, square, pal, accent, spec: c.spec, brand: c.spec.brand, heroSerif: c.spec.theme?.hero === 'serif', night: pal.dark};
};

// on the dark canvas a brand colour is lifted so it still glows
const lighten = (hex: string) => {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  const f = (v: number) => Math.round(v + (255 - v) * 0.25);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
