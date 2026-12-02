import React from 'react';
import {Composition, Still} from 'remotion';
import {DURATION, Main} from './Main';
import {Capa} from './Capa';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
	<>
		<Composition id="Chamada" component={Main} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
		<Still id="Capa" component={Capa} width={W} height={H} />
	</>
);
