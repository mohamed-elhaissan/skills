// Edit plan for the test, written by following premium-minimal-edit/SKILL.md.
// Groups = phrases (2–6 words); one hero per group, cast by meaning.
// Picture cuts land ~3 frames before a phrase's first word, or on the spoken noun.
import {WORDS} from './words';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = Math.ceil(18.03 * FPS);

export const f = (sec: number) => Math.round(sec * FPS);

export const C = {
  accent: '#0A4CF5',
  white: '#FFFFFF',
  black: '#060614',
  paper: '#FAF8FC',
  ink: '#111111',
};

// colour theme per edit: accent = marker box + cards (light/dark = its gradient stops); black = canvas; paper/ink = light cards.
// grade = CSS filter on still photos (default dims them so white type reads).
// paperHero = the serif hero's colour on light grounds (default: accent); set it when the accent is too pale to read on paper
export type Theme = {accent: string; light: string; dark: string; black: string; paper: string; ink: string; grade?: string; paperHero?: string};
export const BLUE: Theme = {accent: '#0A4CF5', light: '#3D74FF', dark: '#0737C0', black: '#060614', paper: '#FAF8FC', ink: '#111111'};

export type Voice = 'grotesk' | 'serif' | 'box';
// text entrance is fixed: everything rises from the bottom (SKILL.md rule 10), so there is no per-group option
// glow = the hero blurs in with a soft light halo instead of rising (the reference's glowing "don't")
// hide = no caption for this phrase, because the shot itself sets the words as type (counter, roll)
export type Group = {from: number; to: number; hero: [number, number]; voice: Voice; glow?: boolean; hide?: boolean};

// word index ranges (inclusive) from words.ts
export const GROUPS: Group[] = [
  {from: 0, to: 3, hero: [3, 3], voice: 'grotesk'}, // The number one / predictor
  {from: 4, to: 8, hero: [8, 8], voice: 'serif'}, // of a man being / successful
  {from: 9, to: 12, hero: [12, 12], voice: 'grotesk'}, // is seeing his / father
  {from: 13, to: 15, hero: [13, 13], voice: 'serif'}, // loving / his mother.
  {from: 16, to: 22, hero: [21, 22], voice: 'grotesk'}, // If you want to raise / successful kids,
  {from: 23, to: 24, hero: [24, 24], voice: 'serif'}, // especially / boys,
  {from: 25, to: 28, hero: [27, 28], voice: 'grotesk'}, // you have / one job,
  {from: 29, to: 31, hero: [31, 31], voice: 'serif'}, // love his / mom.  (blue card)
  {from: 32, to: 34, hero: [34, 34], voice: 'grotesk'}, // People often / ask,
  {from: 35, to: 40, hero: [38, 38], voice: 'serif'}, // what should I / teach / my kids?
  {from: 41, to: 47, hero: [43, 43], voice: 'grotesk'}, // It doesn't / matter / what you tell them.  (merged: "matter" alone held only 4 fr)
  {from: 48, to: 52, hero: [50, 50], voice: 'grotesk'}, // You could / talk / to them
  {from: 53, to: 56, hero: [55, 56], voice: 'serif'}, // in a / foreign language.
  {from: 57, to: 63, hero: [63, 63], voice: 'serif'}, // All that matters is what you / do.  (paper card; merged: "matters" held only 7 fr)
  {from: 64, to: 66, hero: [66, 66], voice: 'grotesk'}, // Be the / person
  {from: 67, to: 70, hero: [70, 70], voice: 'serif'}, // you want your / kids
  {from: 71, to: 74, hero: [73, 74], voice: 'grotesk'}, // to actually / turn into,
  {from: 75, to: 79, hero: [78, 78], voice: 'box'}, // and they will / become / that.
];

// captionY (0-1) moves the captions for the whole shot, e.g. off a face in a close-up or under a stack of prints;
// ink = a light picture (a white room): it keeps its brightness (no dimming grade, no dark bed) and the captions turn
// to ink, with a serif hero in the accent colour
export type Shot = {at: number; captionY?: number; ink?: boolean} & (
  | {kind: 'dark'}
  | {kind: 'image'; src: string; focusX?: number; focusY?: number; punch?: number; bed?: boolean; rack?: boolean; still?: boolean} // painting / photo still (Ken Burns push-in); focusX 0-1 = which part of a wide image to keep; rack = opens soft and pulls into focus, like a macro lens; still = no camera move at all
  | {kind: 'video'; src: string; startFrom?: number; punch?: number; focusX?: number; rate?: number; broll?: boolean} // broll = graded down + slow push-in; rate = playback speed // real person: talking head or stock footage; punch = punch-in scale (e.g. 1.12)
  | {kind: 'anim2d'; motif: 'orb' | 'path' | 'ring'} // code-drawn 2D animation
  | {kind: 'blue'}
  | {kind: 'paper'}
  // photo burst: a new still every `every` frames, each with a 1-frame flash, frozen on the current one from holdAt (s)
  | {kind: 'montage'; srcs: string[]; every: number; holdAt?: number}
  // instant photos land one on top of another in the middle, over a blurred copy of the newest; at = seconds;
  // surface 'table' = they land on a dark table under a warm pool of light instead of the blurred photo
  | {kind: 'prints'; items: {src: string; at: number}[]; surface?: 'blur' | 'table'}
  // triptych: vertical strips slide in from alternate ends and keep drifting
  | {kind: 'strips'; srcs: string[]}
  // slow lateral camera move across a wide still; from/to = horizontal position 0-1
  | {kind: 'pan'; src: string; from?: number; to?: number}
  // camera viewfinder over srcs[0]; each snap (s) fires the shutter and moves on to the next still;
  // after the last snap every still taken drops in as a print, stacked in the upper middle
  | {kind: 'camera'; srcs: string[]; snaps: number[]}
  // big number counting up over a dimmed photo, landing on `to` at `land` (s); pre = small line above, post = word under it from postAt (s)
  | {kind: 'counter'; src: string; to: number; land: number; pre?: string; post?: string; postAt?: number}
  // passport page: the full-frame portrait shrinks into a photo on cream paper, then ink seals land on it, one per `at` (s);
  // label = the name typed under the photo (shown in capitals)
  | {kind: 'passport'; src: string; label?: string; focusX?: number; seals: {title: string; sub: string; at: number}[]}
  // roll call: a small title, then names stacking up one by one in big serif type over a dimmed photo; at = seconds
  | {kind: 'roll'; src: string; title: string; items: {text: string; at: number}[]}
  // line drawing of the photo (light lines on espresso) that draws on, then the real photo wipes in from `reveal` (s)
  | {kind: 'sketch'; src: string; reveal: number; focusX?: number}
  // architect's blueprint: a floor plan (walls, openings, furniture, dimension lines, title block) draws on line by
  // line in white on blueprint blue while the camera eases back; from `reveal` (s) the real photo of that room wipes in.
  // plan = which drawn plan (Blueprints in Reel.tsx); title = the title-block line
  | {kind: 'blueprint'; plan: 'higueron'; src: string; reveal: number; focusX?: number; title?: string}
  // a line with one dot per unit (e.g. per year) drawing left to right while the camera follows its tip, then
  // pulling back to show the whole line; land (s) = when the last dot lands; pre/post = words set above and under it
  | {kind: 'timeline'; count: number; land: number; pre?: string; post?: string; postAt?: number}
  // dot map with a route: a dotted line draws from stop to stop while the camera follows its tip, each stop gets a
  // marker and a label as the line arrives; at = when the line reaches that stop (s), from = when it leaves the stop
  // before (s); side = which side of the marker its label sits on (default right); bounds = [[west lon, south lat], [east lon, north lat]] of the area the map shows when pulled back
  | {kind: 'route'; stops: {lon: number; lat: number; name: string; sub: string; at: number; from?: number; side?: 'left' | 'right'}[]; bounds: [[number, number], [number, number]]}
  // client page: a tracked title, then each client lands as a row: a small print of their place and the name in serif
  | {kind: 'clients'; title: string; items: {text: string; sub: string; src: string; at: number}[]}
  // sample board: square material swatches cut from photos land one by one on cream paper, each with a small label;
  // x/y = which point of the photo (0-1) sits in the middle of the swatch, zoom = how many swatch-widths wide the
  // whole photo is drawn, ar = the photo's width / height
  | {kind: 'swatches'; items: {src: string; ar: number; x: number; y: number; zoom: number; label: string; at: number; room?: boolean}[]}
  // --- built for Luxury Residence (2026-12-04, concept "The key") ---
  // a closed double door; the camera pushes in on the brass keyhole, a key flies in and lands at keyAt (s), turns at
  // turnAt (s), and the doors swing open at openAt (s) onto src (a photo, or a clip with video: true)
  | {kind: 'door'; src: string; video?: boolean; startFrom?: number; keyAt: number; turnAt: number; openAt: number; focusX?: number}
  // key rail on a porcelain wall: each key drops onto its hook at `at` (s) and swings to rest, with a paper tag of the
  // place (photo, name, small line); the camera glides from key to key. One item + zoom > 1 = a close single key
  | {kind: 'keys'; items: {src: string; label: string; sub: string; at: number}[]; zoom?: number}
  // the picture seen through a keyhole on navy, the hole slowly widening; from open (s) it opens out to full frame
  | {kind: 'keyhole'; src: string; video?: boolean; startFrom?: number; open?: number; focusX?: number}
  // a big brass key whose teeth are cut one by one, one per step; cuts = when each tooth is cut (s), labels = the step
  // names (shown one at a time under the key); the camera starts on the bit and eases back to the whole key
  | {kind: 'keycut'; cuts: number[]; labels: string[]}
);
// shots drawn on a light ground: captions switch to ink, the vignette turns into a faint warm edge
export const LIGHT_KINDS = new Set<Shot['kind']>(['paper', 'passport', 'route', 'clients', 'swatches', 'keys']);
export const isLight = (shot: Shot) => LIGHT_KINDS.has(shot.kind) || !!shot.ink;

// location stamp: city name flips in letter by letter like a departures board, a second line types on
export type Stamp = {at: number; until: number; title: string; sub: string};

// the speaker's own footage, captions removed; same clip as the audio, so startFrom = the shot time keeps lip sync
const SPEAKER = 'speaker.mp4';

// seconds; each shot runs until the next one
export const SHOTS: Shot[] = [
  {at: 0.0, kind: 'video', src: SPEAKER, startFrom: f(0.0)}, // the speaker (opening zoom-out runs on top)
  {at: 1.36, kind: 'image', src: 'img/gentleman.jpg'}, // "a man being successful"
  {at: 2.94, kind: 'image', src: 'img/father.jpg'}, // on "father"
  {at: 3.34, kind: 'image', src: 'img/couple.jpg'}, // on "loving his mother"
  {at: 4.34, kind: 'video', src: SPEAKER, startFrom: f(4.34), punch: 1.12}, // new sentence -> punch-in reframe
  {at: 4.92, kind: 'image', src: 'img/children.jpg'}, // "successful kids"
  {at: 5.72, kind: 'image', src: 'img/boy.jpg'}, // "especially boys"
  {at: 6.52, kind: 'anim2d', motif: 'orb'}, // "you have one job" -> one dot grows into one glowing orb
  {at: 7.28, kind: 'blue'}, // punchline card: "love his mom."
  {at: 7.94, kind: 'video', src: SPEAKER, startFrom: f(7.94)}, // "People often ask"
  {at: 9.1, kind: 'image', src: 'img/school.jpg'}, // on "teach"
  {at: 9.88, kind: 'anim2d', motif: 'ring'}, // "It doesn't matter what you tell them" -> ring of tick marks drawing on
  {at: 11.84, kind: 'image', src: 'img/rosetta.jpg'}, // on "foreign language"
  {at: 12.78, kind: 'paper'}, // thesis card: "All that matters is what you do."
  {at: 14.02, kind: 'image', src: 'img/family.jpg'}, // "Be the person…"
  {at: 15.48, kind: 'image', src: 'img/mother.jpg'}, // on "kids"
  {at: 17.06, kind: 'video', src: SPEAKER, startFrom: f(17.06), punch: 1.1}, // close on the speaker, boxed hero
];

export const FLASHES = [12.78]; // one 4-frame white flash at the topic change into the thesis card

export {WORDS};

export type Word = {w: string; s: number; e: number};
// one complete edit: everything the renderer needs
// music bed sits ~14 dB under the voice for the whole video (measured on the references: quiet floor 11-18 dB below speech)
export type Music = {src: string; volume: number; loop?: boolean}; // loop = repeat a bed shorter than the edit
// one-shot sound effect; `at` = seconds where the file starts playing
export type Sfx = {src: string; at: number; volume: number};
// texture 'film' = heavier grain + dust and hairs + a drifting warm light leak + paper fibre, over the whole video
// texture 'clean' = one layer of fine, faint grain and a soft vignette only: no coarse mottling, dust, hairs, streaks or leaks
// signature.at (s) = when the name appears (default: just after the last shot starts); url = a lowercase line under it
// gain = master volume on everything (voice, music, sfx), so the balance stays and the peaks get headroom
// texture 'grain' = 'clean' with a stronger, slightly larger fine grain that moves every frame and a soft matte (blacks
// lifted a touch): it reads as shot on film, still with no dust, hairs, mottling or leaks
// 'grain' also lights cream pages unevenly (a smooth warm falloff, no mottle). A still paper sheet under the graphics
// ('paper', Holmquist v5) read as "dirt and dust" and was removed: never put mottle or static specks on the picture.
export type Edit = {words: Word[]; groups: Group[]; shots: Shot[]; flashes: number[]; audio?: string; duration: number; fadeOut?: number; music?: Music; sfx?: Sfx[]; theme?: Theme; signature?: {title: string; sub: string; at?: number; url?: string}; stamps?: Stamp[]; texture?: 'film' | 'clean' | 'grain'; gain?: number};
export const V19_EDIT: Edit = {words: WORDS, groups: GROUPS, shots: SHOTS, flashes: FLASHES, audio: 'audio.m4a', duration: DURATION};
