import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha, type Palette} from '../theme';

/** The canvas is never flat: a base fill, two large soft glow blobs that drift slowly,
 *  and (on the light canvases) a white clearing in the middle where the text sits. */
export const Canvas: React.FC<{pal: Palette; accent: string}> = ({pal, accent}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const t = frame / 30;
  const big = Math.max(W, H);
  const blob = (cx: number, cy: number, r: number, color: string, op: number) => (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, opacity: op}} />
  );
  const g2 = pal.dark ? alpha(toHex(accent), 0.35) : pal.glow[1];
  return (
    <AbsoluteFill style={{background: pal.base, overflow: 'hidden'}}>
      {blob(W * (0.12 + 0.05 * Math.sin(t * 0.35)), H * (0.1 + 0.06 * Math.cos(t * 0.3)), big * 0.55, pal.glow[0], pal.dark ? 0.55 : 0.9)}
      {blob(W * (0.9 + 0.04 * Math.cos(t * 0.28)), H * (0.95 + 0.05 * Math.sin(t * 0.33)), big * 0.6, g2, pal.dark ? 0.5 : 0.85)}
      {!pal.dark && blob(W * 0.5, H * 0.5, big * 0.38, 'rgba(255,255,255,0.9)', 0.8)}
    </AbsoluteFill>
  );
};
const toHex = (c: string) => (c.startsWith('#') ? c : '#3D8BFF');

/** 'clean' texture: one faint fine grain refreshed on twos + a soft vignette. Nothing dusty. */
export const Grain: React.FC<{dark: boolean}> = ({dark}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: dark ? 0.1 : 0.07, mixBlendMode: dark ? 'screen' : 'multiply'}}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 60%, ${dark ? 'rgba(0,0,0,0.45)' : 'rgba(20,30,60,0.07)'} 100%)`}} />
    </AbsoluteFill>
  );
};

