import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {s2f} from './lib';
import {Localizacao} from './Localizacao';
import {Abertura, Metros, MustGo, TituloMapa} from './Abertura';
import {Cheetara, Cleopatra, Iconic, It, Luis, Luiz} from './Animais';
import {Cantor, Domingo, Encerrando, Medeiros, Sabado, Sexta} from './Programacao';
import {Creditos, Encerramento, Torcida} from './Final';

// cortes em segundos do áudio final (narração do usuário + trilha), alinhados às palavras
const CORTES: [number, number, React.FC][] = [
  [0, 5.75, Abertura],
  [5.75, 12.05, () => (
    <>
      <Localizacao speed={1.25} />
      <TituloMapa />
    </>
  )],
  [12.05, 16.55, Metros],
  [16.55, 20.05, MustGo],
  [20.05, 22.15, Cheetara],
  [22.15, 23.62, Iconic],
  [23.62, 24.62, Cleopatra],
  [24.62, 27.4, Luiz],
  [27.4, 28.62, It],
  [28.62, 30.0, Luis],
  [30.0, 33.4, Sexta],
  [33.4, 35.95, Sabado],
  [35.95, 38.05, Medeiros],
  [38.05, 39.22, () => <Cantor id="bem" n={66} nome={['BEM', 'FORROZEIRIM']} zoom={1.2} origin="50% 100%" top={40} dark band="linear-gradient(to bottom, #EFE6D8 0%, #EFE6D8 300px, rgba(239,230,216,0) 460px)" />],
  [39.22, 40.5, () => <Cantor id="bota" n={66} nome={['BOTA', 'PRA MOER']} zoom={1.1} origin="45% 35%" top={150} />],
  [40.5, 43.55, Domingo],
  [43.55, 45.05, Encerrando],
  [45.05, 46.35, () => <Cantor id="paulo" n={67} nome={['PAULO JÚNIOR']} size={176} zoom={1.05} top={70} />],
  [46.35, 49.4, () => <Cantor id="edson" n={EDSON_N} nome={['EDSON', 'VIEIRA']} rate={EDSON_N / 92} zoom={1.05} top={110} sub="Lagoa do Jatobá" subAt={1.05} />],
  [49.4, 54.75, Creditos],
  [54.75, 60.4, Torcida],
  [60.4, 69.0, Encerramento],
];
export const EDSON_N = 86;
export const DURACAO = s2f(69.0);

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#EAD7B4'}}>
    {CORTES.map(([a, b, Cena], i) => (
      <Sequence key={i} from={s2f(a)} durationInFrames={s2f(b) - s2f(a)}>
        <Cena />
      </Sequence>
    ))}
    <Audio src={staticFile('audio/narracao_final.wav')} />
  </AbsoluteFill>
);
