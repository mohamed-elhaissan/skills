// Options the user picks from by eye and by ear, before the edit is locked.
// A 'look' set plays 2-3 versions of one stretch side by side, labelled A, B, C, with the voice of A.
// A 'sound' set renders each version on its own, with its own music and sounds, to listen to one after another.
// Sets are listed in src/choices.ts; Root registers them as Compare-<id> and Option-<id>-<A|B|C>.
// Render them with: npm run options -- out/options [<id> ...]
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Reel} from './Reel';
import {Edit, FPS, H, Shot, W} from './timeline';

export type Option = {label: string; edit: Edit};
// from/to = the stretch of the edit to show, in seconds
export type OptionSet = {id: string; title: string; kind: 'look' | 'sound'; from: number; to: number; options: Option[]};

// a copy of the edit with some fields changed (music, sfx, theme, texture...)
export const variant = (edit: Edit, change: Partial<Edit>): Edit => ({...edit, ...change});
// a copy of the edit with shot i replaced
export const withShot = (edit: Edit, i: number, shot: Shot): Edit => ({...edit, shots: edit.shots.map((x, j) => (j === i ? shot : x))});

export const letter = (i: number) => String.fromCharCode(65 + i);
const LABEL_H = 96;
export const compareSize = (n: number) => {
  const w = Math.floor(W / n / 2) * 2;
  const h = Math.round((w * H) / W / 2) * 2;
  return {w, h, width: w * n, height: h + LABEL_H};
};
export const setFrames = (set: OptionSet) => Math.max(1, Math.round((set.to - set.from) * FPS));

// one version, starting at set.from
export const Single: React.FC<{edit: Edit; from: number; muted?: boolean}> = ({edit, from, muted}) => (
  <Sequence from={-Math.round(from * FPS)}>
    <Reel edit={edit} muted={muted} />
  </Sequence>
);

export const Compare: React.FC<{set: OptionSet}> = ({set}) => {
  const n = set.options.length;
  const {w, h} = compareSize(n);
  return (
    <AbsoluteFill style={{background: '#0b0b0b', flexDirection: 'row'}}>
      {set.options.map((o, i) => (
        <div key={i} style={{width: w, height: h + LABEL_H, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${w / W})`, transformOrigin: 'top left'}}>
            <Single edit={o.edit} from={set.from} muted={i !== 0} />
          </div>
          <div
            style={{
              position: 'absolute', left: 0, top: h, width: w, height: LABEL_H, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontFamily: 'Helvetica, Arial, sans-serif', fontSize: n > 2 ? 26 : 32, textAlign: 'center', padding: '0 14px', boxSizing: 'border-box',
              borderLeft: i ? '2px solid #222' : 'none',
            }}
          >
            <b style={{marginRight: 10, fontSize: n > 2 ? 34 : 40}}>{letter(i)}</b>
            {o.label}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
