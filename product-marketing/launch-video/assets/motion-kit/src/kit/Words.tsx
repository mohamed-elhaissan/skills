import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useKit} from '../ctx';
import {INOUT, SANS, OUT, PLAYFAIR, alpha, clamp01, mix, prog} from '../theme';

export type Tok = {w: string; accent: boolean};

/** "Just to send *one file*" → tokens; words between asterisks are accent words */
export const parse = (text: string): Tok[] => {
  const out: Tok[] = [];
  let acc = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let w = raw;
    let open = acc;
    if (w.startsWith('*')) {
      open = true;
      w = w.slice(1);
    }
    let close = false;
    if (w.endsWith('*')) {
      close = true;
      w = w.slice(0, -1);
    }
    out.push({w, accent: open});
    acc = open && !close;
  }
  return out;
};

export const WORD_GAP = 5; // frames between words (≈0.17 s: P04/P05 land a word every 5–8 frames)
export const WORD_IN = 9; // frames for one word to land
export const SIZES = {m: 1, l: 1.55, xl: 2.5};

/** one word's entrance. 'rise' = small, low and blurred → rest (P05); 'big' = large and blurred → rest (P04);
 *  accent words drop in from upper right (P05 "faster.") */
export const wordIn = (frame: number, start: number, enter: 'rise' | 'big', accent: boolean) => {
  const p = prog(frame, start, enter === 'big' ? WORD_IN + 3 : WORD_IN);
  if (enter === 'big') return {o: clamp01(p * 1.6), s: mix(1.35, 1, p), x: 0, y: 0, b: mix(14, 0, p)};
  if (accent) return {o: clamp01(p * 1.6), s: mix(0.85, 1, p), x: mix(0.25, 0, p), y: mix(-0.45, 0, p), b: mix(10, 0, p)};
  return {o: clamp01(p * 1.6), s: mix(0.78, 1, p), x: 0, y: mix(0.28, 0, p), b: mix(10, 0, p)};
};

type LineProps = {
  text: string;
  /** frame the first word starts */
  at?: number;
  size?: 'm' | 'l' | 'xl';
  enter?: 'rise' | 'big';
  /** words (exact text) that stay when the rest smears away at `smearAt` (P05 "one file") */
  keep?: string;
  smearAt?: number;
  /** the slow push-in while the line is on screen: scale reached at `len` */
  zoom?: number;
  len?: number;
  gap?: number;
  /** accent words get a text-selection box (P04 "sense.") at this frame */
  selectAt?: number;
  color?: string;
  style?: React.CSSProperties;
};

/** A kinetic line: words arrive one by one, the line drifts closer, optional smear-and-recentre or selection. */
export const KLine: React.FC<LineProps> = ({text, at = 4, size = 'm', enter = 'rise', keep, smearAt, zoom = 1.1, len = 60, gap = WORD_GAP, selectAt, color, style}) => {
  const frame = useCurrentFrame();
  const {fs, pal, accent, heroSerif, W} = useKit();
  const toks = parse(text);
  const keepSet = new Set(keep ? parse(keep).map((t) => t.w) : []);
  const z = mix(1, zoom, INOUT(clamp01(frame / Math.max(1, len))));
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', maxWidth: W * 0.84, transform: `scale(${z})`, lineHeight: 1.12, fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.02em', fontSize: fs * SIZES[size], color: color ?? pal.ink, ...style}}>
      {toks.map((t, i) => {
        const a = wordIn(frame, at + i * gap, enter, t.accent);
        const smear = smearAt !== undefined && keep && !keepSet.has(t.w) ? INOUT(clamp01((frame - smearAt) / 8)) : 0;
        const sel = selectAt !== undefined && t.accent ? prog(frame, selectAt, 10) : 0;
        const serif = heroSerif && t.accent;
        return (
          <span key={i} style={{display: 'inline-block', position: 'relative', fontSize: `${(1 - smear) * 100 + 0.01}%`, margin: '0 0.14em', opacity: a.o * (1 - smear), transform: `translate(${a.x - smear * 0.6}em, ${a.y}em) scale(${a.s})`, transformOrigin: '50% 80%', filter: blurOf(a.b + smear * 22, smear > 0), color: t.accent ? accent : undefined, fontFamily: serif ? PLAYFAIR : undefined, fontStyle: serif ? 'italic' : undefined, fontWeight: serif ? 600 : undefined, whiteSpace: 'nowrap'}}>
            {sel > 0 && <Selection p={sel} color={accent} />}
            <span style={{position: 'relative'}}>{t.w}</span>
          </span>
        );
      })}
    </div>
  );
};

// a horizontal motion blur for the smear exit is faked by a wide plain blur + sideways drift;
// CSS blur keeps rendering cheap and the drift sells the direction
const blurOf = (b: number, _smear: boolean) => (b > 0.3 ? `blur(${b.toFixed(1)}px)` : undefined);

/** P04's text selection: a translucent box wipes over the word, drag handles at both ends */
const Selection: React.FC<{p: number; color: string}> = ({p, color}) => (
  <span style={{position: 'absolute', left: '-0.08em', top: '0.02em', bottom: '-0.06em', width: `calc(${p * 100}% + 0.16em)`, background: alpha(toHex(color), 0.22), borderRadius: '0.06em'}}>
    <Handle left />
    {p > 0.95 && <Handle />}
  </span>
);
const Handle: React.FC<{left?: boolean}> = ({left}) => (
  <span style={{position: 'absolute', [left ? 'left' : 'right']: '-0.05em', top: left ? '-0.12em' : undefined, bottom: left ? undefined : '-0.12em', width: '0.05em', height: '1.2em', background: '#2F6BFF'}}>
    <span style={{position: 'absolute', left: '-0.06em', [left ? 'top' : 'bottom']: '-0.1em', width: '0.17em', height: '0.17em', borderRadius: '50%', background: '#2F6BFF'}} />
  </span>
);
const toHex = (c: string) => (c.startsWith('#') ? c : '#2F6BFF');

/** P05's swap ladder: a fixed line and an accent slot that cycles through words */
export const Swap: React.FC<{text: string; words: string[]; len: number; size?: 'm' | 'l'}> = ({text, words, len, size = 'm'}) => {
  const frame = useCurrentFrame();
  const {fs, pal, accent, heroSerif} = useKit();
  const base = parse(text);
  const lineDone = 4 + base.length * WORD_GAP + WORD_IN;
  const per = Math.max(14, Math.floor((len - lineDone) / Math.max(1, words.length)));
  const idx = Math.min(words.length - 1, Math.max(0, Math.floor((frame - lineDone) / per)));
  const local = frame - lineDone - idx * per;
  const out = idx < words.length - 1 ? INOUT(clamp01((local - (per - 6)) / 6)) : 0;
  const a = wordIn(frame, lineDone + idx * per, 'rise', true);
  const z = mix(1, 1.18, INOUT(clamp01(frame / len)));
  return (
    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', transform: `scale(${z})`, fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.02em', fontSize: fs * SIZES[size], color: pal.ink, whiteSpace: 'nowrap'}}>
      {base.map((t, i) => {
        const w = wordIn(frame, 4 + i * WORD_GAP, 'rise', false);
        return (
          <span key={i} style={{display: 'inline-block', margin: '0 0.14em', opacity: w.o, transform: `translateY(${w.y}em) scale(${w.s})`, filter: w.b > 0.3 ? `blur(${w.b}px)` : undefined}}>
            {t.w}
          </span>
        );
      })}
      {frame >= lineDone && (
        <span style={{display: 'inline-block', margin: '0 0.14em', color: accent, opacity: a.o * (1 - out), transform: `translate(${a.x}em, ${a.y - out * 0.5}em) scale(${a.s})`, filter: a.b + out * 12 > 0.3 ? `blur(${a.b + out * 12}px)` : undefined, fontFamily: heroSerif ? PLAYFAIR : undefined, fontStyle: heroSerif ? 'italic' : undefined}}>
          {words[idx]}
        </span>
      )}
    </div>
  );
};

/** frames a line needs before every word has landed */
export const lineFrames = (text: string, at = 4, gap = WORD_GAP) => at + parse(text).length * gap + WORD_IN;
