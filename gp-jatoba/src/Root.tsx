import React from 'react';
import {Composition} from 'remotion';
import {DURACAO, Video} from './Video';
import {DURACAO_V2, VideoV2} from './V2';

export const Root: React.FC = () => (
  <>
    <Composition id="GPJatobaV2" component={VideoV2} durationInFrames={DURACAO_V2} fps={30} width={1080} height={1920} />
    <Composition id="GPJatoba" component={Video} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
  </>
);
