import React from 'react';
import {H, W} from './timeline';

// Baked once to public/tex/paper.png (`npx remotion still src/index.ts PaperTex public/tex/paper.png`).
// A still sheet of paper, centred on mid-grey so it can be blended (multiply on light pages, soft-light on dark):
// large soft clouds (uneven pulp and light), a mid mottle, and a fine static tooth. It never moves: the references'
// paper cards (V01, V04) hold their texture still and only the film grain on top moves. No dust, hairs or fibres.
const grey = '0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1';
const Layer: React.FC<{id: string; freq: string; oct: number; seed: number; slope: number; opacity: number}> = ({id, freq, oct, seed, slope, opacity}) => (
  <>
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={oct} seed={seed} />
      <feColorMatrix type="matrix" values={grey} />
      <feComponentTransfer>
        <feFuncR type="linear" slope={slope} intercept={0.5 - slope / 2} />
        <feFuncG type="linear" slope={slope} intercept={0.5 - slope / 2} />
        <feFuncB type="linear" slope={slope} intercept={0.5 - slope / 2} />
      </feComponentTransfer>
    </filter>
    <rect width={W} height={H} filter={`url(#${id})`} opacity={opacity} />
  </>
);

export const PaperTex: React.FC = () => (
  <svg width={W} height={H} style={{display: 'block'}}>
    <rect width={W} height={H} fill="#808080" />
    <Layer id="clouds" freq="0.0028" oct={5} seed={7} slope={3.2} opacity={0.75} />
    <Layer id="mottle" freq="0.022" oct={4} seed={19} slope={3} opacity={0.45} />
    <Layer id="tooth" freq="0.38" oct={2} seed={31} slope={2.4} opacity={0.3} />
  </svg>
);
