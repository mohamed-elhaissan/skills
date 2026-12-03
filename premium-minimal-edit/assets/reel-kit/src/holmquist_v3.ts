// Edit plan #6 (2026-12-03): studio promo for Victoria Holmquist Interiors (victoriaholmquist.com), narrator version v3.
// The user's notes on v2: too short (needs 30 s or more), it never said who she is or what she does, and the texture
// was not clean. So v3 is a ~41 s script built from her own site (home, /studio, /services): who she is (Swedish-born,
// trained in London, based in Marbella, 25 years), what the studio does (hotels, restaurants, homes, yachts, from first
// sketch to last detail, materials chosen by hand), who trusts her (Nobu, Marbella Club, Puente Romano), where she works
// (Marrakech, Mexico City, Marbella), and the CTA with the website. Texture is 'clean': one faint fine grain, no dust.
// Kept from v2 because the user asked for them: camera shutters instead of whooshes, Playfair italic heroes, the photo
// burst hook, the prints, the departure-board stamps, the triptych, the dolly, the viewfinder CTA.
// Voice: Higgsfield Seed Audio 1.5, Maeve (take5-maeve-long.wav; take4 is a slower read of the same script).
// Words are timed by scripts/align-voice.mjs; every cut and caption hangs off word indices.
// Earlier versions: holmquist_v2_short.ts (21.8 s), holmquist_v1_first_person.ts.
import {Edit, Group, Sfx, Shot, Stamp, Theme} from './timeline';
import {VOICE, WORDS} from './holmquist_words';

const s = (i: number) => WORDS[i].s;
const e = (i: number) => WORDS[i].e;
const cut = (i: number) => Math.max(0, s(i) - 0.1); // picture cut lands 3 fr before the word
const I = (n: string) => `holmquist/img/${n}`;

// word indices:
//  0 Anyone 1 can 2 make 3 a 4 room 5 look 6 expensive. · 7 Making 8 it 9 feel 10 like 11 home? · 12 That 13 takes 14 25 15 years.
// 16 Meet 17 Victoria 18 Holmquist. · 19 Swedish-born 20 interior 21 architect. · 22 Trained 23 in 24 London. · 25 Based 26 in 27 Marbella.
// 28 Hotels. 29 Restaurants. 30 Homes. 31 Even 32 yachts. · 33 Trusted 34 by 35 Nobu, 36 Marbella 37 Club 38 and 39 Puente 40 Romano.
// 41 From 42 Marrakech… 43 to 44 Mexico 45 City… 46 to 47 Marbella. · 48 One 49 studio, 50 from 51 the 52 first 53 sketch 54 to 55 the
// 56 last 57 detail. · 58 Every 59 fabric, 60 every 61 stone, 62 chosen 63 by 64 hand. · 65 Beautiful. · 66 And 67 effortless 68 to
// 69 live 70 in. · 71 Victoria 72 Holmquist 73 Interiors. · 74 Let's 75 shape 76 your 77 next 78 space.
const GROUPS: Group[] = [
  {from: 0, to: 2, hero: [0, 0], voice: 'grotesk'}, // Anyone / can make            (photo burst)
  {from: 3, to: 6, hero: [6, 6], voice: 'serif'}, // a room look / expensive.        (burst freezes)
  {from: 7, to: 11, hero: [9, 9], voice: 'serif', glow: true}, // Making it / feel / like home?
  {from: 12, to: 15, hero: [14, 15], voice: 'box', hide: true}, // That takes 25 years.  (the counter sets it as type)
  {from: 16, to: 18, hero: [17, 18], voice: 'serif'}, // Meet / Victoria Holmquist.   (her portrait)
  {from: 19, to: 21, hero: [21, 21], voice: 'box'}, // Swedish-born interior / architect.   (passport page, SWEDEN seal)
  {from: 22, to: 24, hero: [24, 24], voice: 'serif'}, // Trained in / London.           (LONDON seal)
  {from: 25, to: 27, hero: [27, 27], voice: 'serif'}, // Based in / Marbella.          (MARBELLA seal)
  {from: 28, to: 28, hero: [28, 28], voice: 'serif'}, // Hotels.        (a print lands under each word)
  {from: 29, to: 29, hero: [29, 29], voice: 'serif'}, // Restaurants.
  {from: 30, to: 30, hero: [30, 30], voice: 'serif'}, // Homes.
  {from: 31, to: 32, hero: [32, 32], voice: 'serif'}, // Even / yachts.
  {from: 33, to: 40, hero: [35, 35], voice: 'serif', hide: true}, // Trusted by Nobu, Marbella Club and Puente Romano. (roll call)
  {from: 41, to: 42, hero: [42, 42], voice: 'serif'}, // From / Marrakech…   (stamp MARRAKECH)
  {from: 43, to: 45, hero: [44, 45], voice: 'serif'}, // to / Mexico City…    (stamp MEXICO CITY)
  {from: 46, to: 47, hero: [47, 47], voice: 'serif'}, // to / Marbella.       (stamp MARBELLA)
  {from: 48, to: 49, hero: [48, 49], voice: 'box'}, // One studio,              (line drawing draws on)
  {from: 50, to: 53, hero: [52, 53], voice: 'serif'}, // from the / first sketch
  {from: 54, to: 57, hero: [56, 57], voice: 'serif'}, // to the / last detail.   (the photo wipes in over the drawing)
  {from: 58, to: 59, hero: [59, 59], voice: 'serif'}, // Every / fabric,     (focus pulls)
  {from: 60, to: 61, hero: [61, 61], voice: 'serif'}, // every / stone,
  {from: 62, to: 64, hero: [63, 64], voice: 'box'}, // chosen / by hand.
  {from: 65, to: 65, hero: [65, 65], voice: 'serif'}, // Beautiful.     (triptych)
  {from: 66, to: 70, hero: [67, 67], voice: 'serif', glow: true}, // And / effortless / to live in.   (slow dolly)
  {from: 71, to: 73, hero: [71, 72], voice: 'serif'}, // Victoria Holmquist / Interiors.   (viewfinder live view)
  {from: 74, to: 78, hero: [77, 78], voice: 'box'}, // Let's shape your / next space.     (three snaps, then the prints)
];

// hook: a photographer's burst of her most polished rooms, one every 5 frames, freezing on the white salon at "expensive."
const BURST = ['marea-bar.jpg', 'sea-grill-terrace.jpg', 'tai-pan-1.jpg', 'home-hero-6.jpg', 'coya-03.jpg', 'mare-nostrum-bedroom.png', 'ocean-clinic-1.jpg', 'nobu-marbella-dining.jpg', 'home-hero-4.jpg'].map(I);
const EVERY = 5;
const HOLD = cut(6);
const PRINTS = [
  {src: I('nobu-hotel-hab.jpg'), at: cut(28)}, // "Hotels." -> Nobu Hotel Marbella room
  {src: I('maribel-dining.jpg'), at: cut(29)}, // "Restaurants." -> Maribel, Sierra Nevada
  {src: I('villa-aurea-1.jpg'), at: cut(30)}, // "Homes." -> Villa Aurea, Marbella
  {src: I('custom-boat-exterior.jpg'), at: cut(32)}, // "Even yachts." -> lands on "yachts"
];
// passport seals: SWEDEN once the portrait has shrunk onto the page, then one on each place as it is said
const SEALS = [
  {title: 'SWEDEN', sub: 'BORN SWEDISH', at: Math.max(e(19) - 0.1, cut(19) + 0.5)},
  {title: 'LONDON', sub: 'INTERIOR ARCHITECTURE', at: s(24)},
  {title: 'MARBELLA', sub: 'HOME OF THE STUDIO', at: s(27)},
];
// CTA: three of her living rooms shot through a viewfinder: on "shape", on "next", and as "space." ends
const SNAPS = [s(75) - 0.05, s(77) - 0.05, e(78) - 0.05];
const COUNT_LAND = s(14) + 0.05; // the number settles on 25 as "twenty-five" is said

const SHOTS: Shot[] = [
  {at: 0, kind: 'montage', srcs: BURST, every: EVERY, holdAt: HOLD},
  {at: cut(7), kind: 'image', src: I('cortijo-jerez-1.jpg'), focusX: 0.5, bed: true}, // "feel like home" -> warm timber living room
  {at: cut(12), kind: 'counter', src: I('maribel-room-13.jpg'), to: 25, land: COUNT_LAND, pre: 'That takes', post: 'Years', postAt: s(15)},
  // "Meet Victoria Holmquist" -> her. Her face sits right of centre in a 3:4 selfie, so keep the right edge (focusX 0.9)
  // and drop the captions to her chin (captionY 0.8) instead of across her mouth
  {at: cut(16), kind: 'image', src: I('victoria-new.jpg'), focusX: 0.9, focusY: 0.3, bed: true, captionY: 0.8},
  // who she is: the same portrait shrinks into a passport photo and the places of her life land on it as ink seals
  {at: cut(19), kind: 'passport', src: I('victoria-new.jpg'), label: 'Victoria Holmquist', focusX: 0.9, seals: SEALS, captionY: 0.85},
  {at: cut(28), kind: 'prints', items: PRINTS, captionY: 0.77}, // what she designs: instant photos stack up
  // who trusts her: a roll call over the Nobu pool (no caption: the names are the type)
  {at: cut(33), kind: 'roll', src: I('hero-projects.jpg'), title: 'Trusted by', items: [{text: 'Nobu', at: s(35)}, {text: 'Marbella Club', at: s(36)}, {text: 'Puente Romano', at: s(39)}]},
  // where she works: each city gets its own project and a departures-board stamp
  {at: cut(41), kind: 'image', src: I('nobu-mk-dining-eve.jpg'), focusX: 0.5, bed: true}, // Nobu Marrakech
  {at: cut(43), kind: 'image', src: I('puntarena-dining-hall.jpg'), focusX: 0.5, bed: true}, // Puntarena, Mexico City
  {at: cut(46), kind: 'image', src: I('villa-pereza-aerial.jpg'), focusX: 0.5, bed: true}, // Villa La Pereza, Marbella
  // how she works: the room as a line drawing, then the finished photo wipes in on "last detail"
  {at: cut(48), kind: 'sketch', src: I('higueron-living.jpg'), reveal: s(56) - 0.1, focusX: 0.5},
  // materials, chosen by hand: each still opens soft and pulls into focus on its word
  {at: cut(58), kind: 'image', src: I('home-hero-1.jpg'), focusX: 0.5, focusY: 0.55, bed: true, rack: true}, // fabric: upholstered headboard and bench
  {at: cut(60), kind: 'image', src: I('celicioso-1.jpg'), focusX: 0.4, focusY: 0.6, bed: true, rack: true}, // stone: the marble counter
  {at: cut(62), kind: 'image', src: I('chiringuito-table.jpg'), focusX: 0.5, bed: true, rack: true}, // by hand: the long hand-set table
  {at: cut(65), kind: 'strips', srcs: [I('gallery-ibiza-1.jpg'), I('villa-anil-exterior.jpg'), I('cheat-pool-puente-romano-2.jpg')]}, // "Beautiful."
  {at: cut(66), kind: 'pan', src: I('hero-studio.jpg'), from: 0.12, to: 0.88}, // "effortless to live in" -> slow dolly
  {at: cut(71), kind: 'camera', srcs: [I('lomas-virrey-1.jpg'), I('puerto-banus-living-wide.jpg'), I('home-hero-2.jpg')], snaps: SNAPS, captionY: 0.72},
];

// she names three cities that need showing: the board flips MARRAKECH -> MEXICO CITY -> MARBELLA on each cut
const STAMPS: Stamp[] = [
  {at: cut(41), until: cut(43), title: 'MARRAKECH', sub: 'MOROCCO · 31.63° N · 7.99° W'},
  {at: cut(43), until: cut(46), title: 'MEXICO CITY', sub: 'MEXICO · 19.43° N · 99.13° W'},
  {at: cut(46), until: cut(48), title: 'MARBELLA', sub: 'SPAIN · 36.51° N · 4.88° W'},
];

// sound design: camera sounds only (the user turned whooshes down twice). Peaks measured on the files:
// Sony click peaks 0.24 s in, Canon 5D shutter 0.48 s in, boom swells to 0.65 s; each starts so its peak lands on the picture.
const CLICK = 'holmquist/sfx/shutter-click-sony.mp3';
const SHUTTER = 'holmquist/sfx/shutter-canon-5d.mp3';
const BOOM = 'holmquist/sfx/low-boom.mp3';
const burstChanges = Math.min(BURST.length - 1, Math.floor((HOLD * 30) / EVERY));
const SFX: Sfx[] = [
  // burst: a light click on every new still, quiet enough to sit ~11 dB under the voice
  ...Array.from({length: burstChanges}, (_, j): Sfx => ({src: CLICK, at: Math.max(0, ((j + 1) * EVERY) / 30 - 0.24), volume: 0.4})),
  {src: CLICK, at: COUNT_LAND - 0.24, volume: 0.5}, // the counter locks on 25
  {src: BOOM, at: Math.max(0, cut(16) - 0.65), volume: 0.45}, // the turn onto her portrait
  ...SEALS.map((x): Sfx => ({src: CLICK, at: x.at - 0.24, volume: 0.45})), // each seal lands on a short mechanical click
  ...PRINTS.map((p): Sfx => ({src: SHUTTER, at: Math.max(0, p.at - 0.42), volume: 0.9})), // each print lands on a full shutter
  ...SNAPS.map((t): Sfx => ({src: SHUTTER, at: Math.max(0, t - 0.48), volume: 0.9})), // viewfinder snaps
];

// her brand: terracotta #8B3E2A / #6E2F1F, espresso #2A1D16, cream #F5EFE6 (victoriaholmquist.com CSS)
const THEME: Theme = {
  accent: '#8B3E2A', light: '#A9573D', dark: '#6E2F1F',
  black: '#1A120D', paper: '#F5EFE6', ink: '#2A1D16',
  grade: 'brightness(0.8) saturate(0.92) contrast(1.06) sepia(0.06)', // warm interiors stay warm, just dimmed enough for type
};

export const HOLMQUIST_EDIT: Edit = {
  words: WORDS,
  groups: GROUPS,
  shots: SHOTS,
  flashes: [], // flashes live inside the burst, the prints and the viewfinder
  audio: VOICE,
  duration: Math.ceil((e(78) + 2.4) * 30), // hold the prints + signature ~2.4 s
  fadeOut: 12,
  // Epidemic Sound "Musical, Loop, Bass Pulses, 90 BPM, F, Morphing" (21.3 s, looped): measured -20 dB vs the voice's
  // -18 dB, so 0.3 puts it ~12 dB under the voice, as in the reference
  music: {src: 'holmquist/sfx/bass-pulse-90bpm.mp3', volume: 0.3, loop: true},
  sfx: SFX,
  gain: 0.85, // the Seed Audio take peaks at full scale on its loudest words; -1.4 dB on the whole mix leaves headroom for AAC
  stamps: STAMPS,
  texture: 'clean',
  theme: THEME,
  signature: {title: 'Victoria Holmquist', sub: 'Interior Architecture · Marbella', at: SNAPS[2] + 0.8, url: 'victoriaholmquist.com'},
};
