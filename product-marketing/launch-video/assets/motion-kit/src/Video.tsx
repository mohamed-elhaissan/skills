import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BeatView} from './Beats';
import {KitProvider} from './ctx';
import {Canvas, Grain} from './kit/Backdrop';
import {OVERLAP, beatFrames, type Beat, type Spec} from './spec';
import {INOUT, allDark, clamp01, fontOf, mix, paletteFor} from './theme';

/** How a beat leaves. Starts 2 frames before the next beat begins and overlaps its entrance. */
const Exit: React.FC<{len: number; out: NonNullable<Beat['out']>; children: React.ReactNode}> = ({len, out, children}) => {
  const frame = useCurrentFrame();
  if (out === 'cut') return frame < len ? <>{children}</> : null;
  const e = INOUT(clamp01((frame - (len - 2)) / 7));
  if (e <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const style: React.CSSProperties =
    out === 'zoom'
      ? {transform: `scale(${mix(1, 3.2, e * e)})`, opacity: 1 - clamp01((e - 0.4) / 0.6), filter: `blur(${e * 6}px)`}
      : out === 'smear'
        ? {transform: `translateX(${-e * 12}%) scaleX(${mix(1, 1.15, e)})`, opacity: 1 - e, filter: `blur(${e * 22}px)`}
        : {transform: `scale(${mix(1, 1.05, e)})`, opacity: 1 - e, filter: `blur(${e * 14}px)`};
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

const db = (d: number) => Math.pow(10, d / 20);

export const LaunchVideo: React.FC<Spec> = (spec) => {
  const frame = useCurrentFrame();
  const {durationInFrames: total} = useVideoConfig();
  const ranges = beatFrames(spec);
  const night = (i: number) => !!spec.beats[i]?.night || allDark(spec);
  const cur = Math.max(0, ranges.findIndex((r) => frame >= r.from && frame < r.from + r.len));
  const isNight = night(cur);
  const pal = paletteFor(spec, isNight);
  const accent = spec.theme?.accent ?? pal.accent;
  const music = spec.audio?.music;
  const voice = spec.audio?.voice;
  return (
    <AbsoluteFill style={{background: pal.base, ['--kit-sans' as string]: fontOf(spec)}}>
      {/* the light → dark switch is a hard cut on the beat boundary (P01) */}
      <Canvas pal={pal} accent={accent} />
      {spec.beats.map((b, i) => {
        const r = ranges[i];
        const last = i === spec.beats.length - 1;
        // changing canvas between two beats is always a cut: a blur across it would show dark text on black
        const out = night(i) !== night(i + 1) && !last ? 'cut' : b.out ?? 'blur';
        return (
          <Sequence key={i} from={r.from} durationInFrames={last ? r.len : r.len + OVERLAP} name={`${i + 1} ${b.type}`}>
            <KitProvider spec={spec} night={night(i)}>
              {last ? <AbsoluteFill><BeatView beat={b} len={r.len} /></AbsoluteFill> : <Exit len={r.len} out={out}><BeatView beat={b} len={r.len} /></Exit>}
            </KitProvider>
          </Sequence>
        );
      })}
      {spec.theme?.texture !== 'none' && <Grain dark={isNight} />}
      {/* fade the picture to the canvas over the last 12 frames */}
      <AbsoluteFill style={{background: pal.base, opacity: interpolate(frame, [total - 12, total - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      {music && (
        <Audio
          src={staticFile(music)}
          volume={(f) => db(spec.audio?.musicDb ?? (voice ? -20 : -14)) * interpolate(f, [0, 10, total - 30, total - 1], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {voice && <Audio src={staticFile(voice)} volume={db(spec.audio?.voiceDb ?? 0)} />}
    </AbsoluteFill>
  );
};
