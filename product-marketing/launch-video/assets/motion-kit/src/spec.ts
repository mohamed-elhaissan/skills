// The spec: one JSON file describes the whole video. See ../SPEC.md for every field.

export type Format = '16:9' | '9:16' | '1:1';
export type CanvasName = 'sky' | 'mist' | 'paper' | 'cream' | 'night' | 'ember';

export type Card =
  | {kind: 'note'; title?: string; lines?: string[]; button?: string}
  | {kind: 'checklist'; title?: string; items: string[]; done?: number; /** cross out ticked items (a to-do list) */ strike?: boolean}
  | {kind: 'toast'; tone?: 'error' | 'success' | 'info'; text: string}
  | {kind: 'progress'; name: string; meta?: string; to?: number}
  | {kind: 'button'; text: string}
  | {kind: 'chat'; from?: string; text: string; me?: boolean}
  | {kind: 'input'; text: string; placeholder?: string; icon?: 'search' | 'link' | 'sparkle'}
  | {kind: 'stat'; value: string; label?: string; trend?: 'up' | 'down'}
  | {kind: 'notification'; name: string; text: string; time?: string}
  | {kind: 'image'; src: string; caption?: string};

type BeatBase = {
  /** seconds on screen (before the next beat starts) */
  dur: number;
  /** how this beat leaves: soft blur (default), zoom-through, smear sideways, or a hard cut */
  out?: 'blur' | 'zoom' | 'smear' | 'cut';
  /** this beat sits on the dark canvas (the "turn" in P01) */
  night?: boolean;
  /** what the voice-over says during this beat (only used by the plan check and captions) */
  say?: string;
};

export type Beat = BeatBase &
  (
    | {type: 'text'; text: string; size?: 'm' | 'l' | 'xl'; enter?: 'rise' | 'big'; keep?: string; zoom?: number}
    | {type: 'swap'; text: string; words: string[]; size?: 'm' | 'l'}
    | {type: 'select'; text: string; size?: 'm' | 'l' | 'xl'}
    | {type: 'cards'; items: {word: string; card: Card}[]}
    | {type: 'ui'; cards: Card[]; text?: string; click?: number; layout?: 'stack' | 'row'}
    | {type: 'type'; text: string; placeholder?: string; icon?: 'search' | 'link' | 'sparkle'; caption?: string; press?: string}
    | {type: 'screen'; src?: string; device?: 'browser' | 'phone' | 'none'; callouts?: string[]; text?: string; mock?: Mock}
    | {type: 'list'; items: {label: string; card?: Card; src?: string}[]}
    | {type: 'orbit'; items: string[]; text?: string}
    | {type: 'counter'; value: number; prefix?: string; suffix?: string; label?: string; decimals?: number}
    | {type: 'chaos'; items: string[]; text?: string}
    | {type: 'orb'; text?: string; wave?: boolean}
    | {type: 'reveal'; lead?: string}
    | {type: 'end'; tagline?: string; url?: string; /** frames between tagline words (5) */ gap?: number; /** seconds into the beat the URL lands */ urlAt?: number}
  );

/** a drawn stand-in for a product screen, when there is no screenshot */
export type Mock = {title?: string; nav?: string[]; rows?: string[]; chart?: boolean};

export type Spec = {
  format: Format;
  fps?: number;
  /** output width of the long side; 1920 by default */
  size?: number;
  brand: {
    name: string;
    /** a file in public/ (svg or png). Without it a monogram is drawn */
    logo?: string;
    url?: string;
  };
  theme?: {
    canvas?: CanvasName;
    /** the dark canvas used by `night` beats: 'night' (violet-black, P01) or 'ember' (warm #1A1815) */
    dark?: 'night' | 'ember';
    /** the running sans: Inter (default) or DM Sans */
    font?: 'inter' | 'dm-sans';
    /** the one accent colour (the brand colour) */
    accent?: string;
    /** 'grotesk' = accent colour only (references); 'serif' = italic Playfair hero words */
    hero?: 'grotesk' | 'serif';
    /** 'clean' faint fine grain + soft vignette (default), or 'none' */
    texture?: 'clean' | 'none';
  };
  audio?: {
    /** a file in public/ you hold a licence for */
    music?: string;
    musicDb?: number;
    /** a voice-over file in public/ */
    voice?: string;
    voiceDb?: number;
  };
  beats: Beat[];
};

export const OVERLAP = 6; // frames: each beat's exit overlaps the next beat's entrance

export const fpsOf = (s: Spec) => s.fps ?? 30;

export const dims = (s: Spec) => {
  const long = s.size ?? 1920;
  const short = Math.round((long * 9) / 16 / 2) * 2;
  if (s.format === '9:16') return {width: short, height: long};
  if (s.format === '1:1') return {width: short, height: short};
  return {width: long, height: short};
};

export const beatFrames = (s: Spec) => {
  const fps = fpsOf(s);
  let at = 0;
  return s.beats.map((b) => {
    const len = Math.max(6, Math.round(b.dur * fps));
    const r = {from: at, len};
    at += len;
    return r;
  });
};

export const totalFrames = (s: Spec) => {
  const r = beatFrames(s);
  const last = r[r.length - 1];
  return last ? last.from + last.len : 30;
};
