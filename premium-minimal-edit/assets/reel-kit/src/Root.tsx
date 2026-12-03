import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {FPS, H, V19_EDIT, W} from './timeline';
import {CLOKE_EDIT} from './cloke';
import {HOLMQUIST_EDIT} from './holmquist';
import {Sheet} from './Sheet';
import {PaperTex} from './PaperTex';

const ReelV19: React.FC = () => <Reel edit={V19_EDIT} />;
const ReelCloke: React.FC = () => <Reel edit={CLOKE_EDIT} />;
const ReelHolmquist: React.FC = () => <Reel edit={HOLMQUIST_EDIT} />;

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={ReelV19} durationInFrames={V19_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Cloke" component={ReelCloke} durationInFrames={CLOKE_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Holmquist" component={ReelHolmquist} durationInFrames={HOLMQUIST_EDIT.duration} fps={FPS} width={W} height={H} />
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="PaperTex" component={PaperTex} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
