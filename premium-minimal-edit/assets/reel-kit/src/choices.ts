// The choices to show the user for the current edit (see SKILL.md, "Ask before you build").
// Rendered with: npm run options -- out/options [<id> ...]
// Each set becomes Compare-<id> (side by side) and Option-<id>-<A|B|C> (one version each) in Root.
// Replace these Holmquist examples with the current project's sets.
import {HOLMQUIST_EDIT as E} from './holmquist';
import {WORDS} from './holmquist_words';
import {OptionSet, variant, withShot} from './Options';

const I = (n: string) => `holmquist/img/${n}`;
const s = (i: number) => WORDS[i].s;
const HOOK_END = E.shots[1].at; // the hook runs until the second shot

export const OPTION_SETS: OptionSet[] = [
  {
    id: 'hook',
    title: 'Scene 1, the hook: "Anyone can make a room look expensive."',
    kind: 'look',
    from: 0,
    to: HOOK_END,
    options: [
      {label: 'Photo burst', edit: E},
      {label: 'Viewfinder snaps', edit: withShot(E, 0, {at: 0, kind: 'camera', srcs: [I('marea-bar.jpg'), I('tai-pan-1.jpg'), I('home-hero-4.jpg')], snaps: [s(2) - 0.05, s(4) - 0.05, s(6) - 0.05]})},
      {label: 'One room, focus pull', edit: withShot(E, 0, {at: 0, kind: 'image', src: I('home-hero-4.jpg'), rack: true})},
    ],
  },
  {
    id: 'music',
    title: 'Music under the voice (first 12 s)',
    kind: 'sound',
    from: 0,
    to: 12,
    options: [
      {label: 'Bass pulse, 90 BPM', edit: E},
      {label: 'No music', edit: variant(E, {music: undefined})},
    ],
  },
];
