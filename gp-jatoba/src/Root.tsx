import React from 'react';
import {Composition} from 'remotion';
import {Localizacao} from './Localizacao';

export const Root: React.FC = () => (
  <Composition id="Localizacao" component={Localizacao} durationInFrames={240} fps={30} width={1080} height={1920} />
);
