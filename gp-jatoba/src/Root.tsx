import React from 'react';
import {Composition} from 'remotion';
import {DURACAO, Video} from './Video';
import {DURACAO_V2, VideoV2} from './V2';
import {DURACAO_V3, VideoV3} from './V3';
import {DURACAO_V4, VideoV4} from './V4';
import {Capa, CapaCartaz, DURACAO_V5, VideoV5} from './V5';
import {DURACAO_V6, VideoV6} from './V6';
import {Localizacao} from './Localizacao';

export const Root: React.FC = () => (
  <>
    <Composition id="Localizacao" component={Localizacao} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="VideoFinal2" component={VideoV6} durationInFrames={DURACAO_V6} fps={30} width={1080} height={1920} />
    <Composition id="CapaCartaz" component={CapaCartaz} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Capa" component={Capa} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AberturaV5" component={VideoV5} durationInFrames={DURACAO_V5} fps={30} width={1080} height={1920} />
    <Composition id="BaseV5" component={VideoV5} defaultProps={{base: true}} durationInFrames={DURACAO_V5} fps={30} width={1080} height={1920} />
    <Composition id="AberturaV4" component={VideoV4} durationInFrames={DURACAO_V4} fps={30} width={1080} height={1920} />
    <Composition id="GPJatobaV3" component={VideoV3} durationInFrames={DURACAO_V3} fps={30} width={1080} height={1920} />
    <Composition id="GPJatobaV2" component={VideoV2} durationInFrames={DURACAO_V2} fps={30} width={1080} height={1920} />
    <Composition id="GPJatoba" component={Video} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
  </>
);
