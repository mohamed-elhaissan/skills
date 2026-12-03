// Edit plan #2: a new speaker and new audio, built by following premium-minimal-edit/SKILL.md.
// Source: "Interview on extreme weather with physical geographer Hannah Cloke – The Royal Society"
// (Wikimedia Commons, CC BY 3.0), section 5:31.5–5:56.85 ("flash floods").
// The source cuts to a wide two-shot for the first 14 s, so that stretch is carried by real b-roll footage
// (densest b-roll at the start = the pace curve); her close-up holds the argument.
import {CLOKE_WORDS} from './cloke_words';
import {Edit, f, FPS, Group, Shot} from './timeline';

const CLIP = 'cloke/clip.mp4';

// word index ranges (inclusive) into CLOKE_WORDS; one hero per phrase, voices rotate
const GROUPS: Group[] = [
  {from: 0, to: 8, hero: [6, 7], voice: 'serif'}, // And some of the things we're / most worried / about
  {from: 9, to: 12, hero: [11, 12], voice: 'box'}, // actually are / flash floods,   (key term)
  {from: 13, to: 18, hero: [18, 18], voice: 'grotesk'}, // those ones that are really / difficult
  {from: 19, to: 24, hero: [20, 20], voice: 'serif'}, // to / predict / in the short term.
  {from: 25, to: 29, hero: [26, 26], voice: 'grotesk'}, // And / sometimes / they come along
  {from: 30, to: 34, hero: [32, 32], voice: 'serif'}, // in an / hour / or something,
  {from: 35, to: 38, hero: [37, 37], voice: 'grotesk'}, // a big / thunderstorm / happens
  {from: 39, to: 44, hero: [41, 41], voice: 'serif'}, // and it / sweeps / through the streets
  {from: 45, to: 48, hero: [48, 48], voice: 'grotesk'}, // or along a / river.
  {from: 49, to: 54, hero: [51, 51], voice: 'serif'}, // But we / know / that they are
  {from: 55, to: 60, hero: [56, 57], voice: 'grotesk'}, // getting / more likely / in the future.
  {from: 61, to: 66, hero: [62, 63], voice: 'box'}, // And / warming climate / means we're holding
  {from: 67, to: 71, hero: [71, 71], voice: 'serif'}, // more water in the / atmosphere,
  {from: 72, to: 73, hero: [72, 73], voice: 'grotesk'}, // heavier rainfall,
  {from: 74, to: 76, hero: [75, 75], voice: 'serif'}, // more / intense / rainfall,
  {from: 77, to: 79, hero: [78, 79], voice: 'box'}, // more / flash floods.   (callback to G2, over the flash-flood footage)
];

// seconds in the clip; cuts land ~3 fr before a phrase, or on the spoken noun.
// Every b-roll shot is real footage of exactly what she says (SKILL.md rule 4b, mute test). Clips: public/cloke/broll/*.json
const B = (n: string) => `cloke/broll/${n}.mp4`;
const SHOTS: Shot[] = [
  {at: 0.0, kind: 'video', src: CLIP, startFrom: 0, focusX: 0.82}, // source wide shot, reframed on her (opening zoom-out on top)
  {at: 2.4, kind: 'video', src: B('flash1'), broll: true, focusX: 0.45}, // "flash floods" -> muddy flash flood pouring down a trail (NPS, PD)
  {at: 3.28, kind: 'video', src: B('radar'), broll: true, focusX: 0.6, rate: 0.95}, // "difficult to predict" -> weather radar loop of a storm (PD)
  {at: 6.66, kind: 'video', src: B('clouds'), broll: true, focusX: 0.62}, // "they come along in an hour" -> time-lapse of clouds rolling in (NPS, PD)
  {at: 9.1, kind: 'video', src: B('lightning'), broll: true, startFrom: f(0.5), focusX: 0.84}, // "a big thunderstorm" -> lightning storm at night (CC0)
  {at: 11.4, kind: 'video', src: B('streets'), broll: true, focusX: 0.62}, // on "streets" -> people wading through a flooded city street (CC BY 3.0)
  {at: 12.6, kind: 'video', src: B('river'), broll: true, focusX: 0.35}, // on "river" -> river in flood under a bridge (CC BY 4.0)
  {at: 13.97, kind: 'video', src: CLIP, startFrom: f(13.97), focusX: 0.73}, // real camera cut to her close-up
  {at: 18.02, kind: 'video', src: B('warming'), broll: true, rate: 8}, // on "warming climate" -> NASA map of the world turning blue -> red (PD)
  {at: 19.2, kind: 'video', src: CLIP, startFrom: f(19.2), focusX: 0.73, punch: 1.12}, // back to her: "we're holding"
  {at: 20.16, kind: 'video', src: B('atmos'), broll: true, punch: 1.6}, // "more water in the atmosphere" -> satellite loop of water vapour streaming in (PD); punch hides letterbox + logo
  {at: 22.2, kind: 'video', src: B('rain_street'), broll: true, focusX: 0.66}, // "heavier rainfall" -> people under umbrellas in a downpour (CC BY 3.0)
  {at: 23.22, kind: 'video', src: CLIP, startFrom: f(23.22), focusX: 0.73, punch: 1.12}, // "more intense rainfall" -> back to her
  {at: 24.16, kind: 'video', src: B('flash2'), broll: true, focusX: 0.5}, // "more flash floods." -> a flash flood surging down a creek (CC BY 2.0)
];

const DURATION = Math.ceil(25.35 * FPS);

export const CLOKE_EDIT: Edit = {
  words: CLOKE_WORDS,
  groups: GROUPS,
  shots: SHOTS,
  flashes: [], // hard cuts only
  audio: 'cloke/audio.mp4',
  duration: DURATION,
  fadeOut: 8,
  // Scott Buckley, "The Long Dark (Ambient Neoclassical Piano)", CC BY 3.0 (Wikimedia Commons), from 0:00.5
  music: {src: 'cloke/music.mp4', volume: 0.38},
  // no sound effects: cuts are silent (SKILL.md "Sound")
};
