import React from 'react';
import {Composition} from 'remotion';
import {DURATION, Main} from './Main';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
	<Composition id="Chamada" component={Main} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
