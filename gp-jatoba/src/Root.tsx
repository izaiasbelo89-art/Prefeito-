import React from 'react';
import {Composition} from 'remotion';
import {Localizacao} from './Localizacao';
import {DURACAO, Video} from './Video';

export const Root: React.FC = () => (
  <>
    <Composition id="GPJatoba" component={Video} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Localizacao" component={Localizacao} durationInFrames={240} fps={30} width={1080} height={1920} />
  </>
);
