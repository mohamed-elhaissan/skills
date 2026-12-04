import React from 'react';
import {Composition} from 'remotion';
import {LaunchVideo} from './Video';
import {dims, fpsOf, totalFrames, type Spec} from './spec';
import example from '../spec.example.json';

// One composition. `--props=spec.json` replaces the example; size, fps and length follow the spec.
export const Root: React.FC = () => (
  <Composition
    id="LaunchVideo"
    component={LaunchVideo as unknown as React.FC<Record<string, unknown>>}
    defaultProps={example as unknown as Record<string, unknown>}
    durationInFrames={totalFrames(example as unknown as Spec)}
    fps={30}
    {...dims(example as unknown as Spec)}
    calculateMetadata={({props}) => {
      const s = props as unknown as Spec;
      return {durationInFrames: totalFrames(s), fps: fpsOf(s), ...dims(s)};
    }}
  />
);
