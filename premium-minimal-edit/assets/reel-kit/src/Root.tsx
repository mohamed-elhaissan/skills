import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {FPS, H, V19_EDIT, W} from './timeline';
import {CLOKE_EDIT} from './cloke';
import {HOLMQUIST_EDIT} from './holmquist';
import {Sheet} from './Sheet';
import {Compare, compareSize, letter, setFrames, Single} from './Options';
import {OPTION_SETS} from './choices';

const ReelV19: React.FC = () => <Reel edit={V19_EDIT} />;
const ReelCloke: React.FC = () => <Reel edit={CLOKE_EDIT} />;
const ReelHolmquist: React.FC = () => <Reel edit={HOLMQUIST_EDIT} />;

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={ReelV19} durationInFrames={V19_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Cloke" component={ReelCloke} durationInFrames={CLOKE_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Holmquist" component={ReelHolmquist} durationInFrames={HOLMQUIST_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    {/* option previews for the user to pick from (src/choices.ts, npm run options) */}
    {OPTION_SETS.map((set) => {
      const {width, height} = compareSize(set.options.length);
      return (
        <React.Fragment key={set.id}>
          <Composition id={`Compare-${set.id}`} component={() => <Compare set={set} />} defaultProps={{kind: set.kind}} durationInFrames={setFrames(set)} fps={FPS} width={width} height={height} />
          {set.options.map((o, i) => (
            <Composition key={i} id={`Option-${set.id}-${letter(i)}`} component={() => <Single edit={o.edit} from={set.from} />} defaultProps={{kind: set.kind}} durationInFrames={setFrames(set)} fps={FPS} width={W} height={H} />
          ))}
        </React.Fragment>
      );
    })}
  </>
);
