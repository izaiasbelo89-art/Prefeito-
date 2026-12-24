// Versão com a narração nova: o vídeo base (V5 sem legenda) é reajustado por trechos ao ritmo da fala nova,
// com o final novo (organização e apoio) e a legenda da fala nova.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Bate, Corte, CREME, f, Fundo, Inclina, Legenda, letra, Marca, OURO, Sobe, useT} from './V5';
import LEG2 from './legenda2_linhas.json';
import T6 from './tempo6.json';

// tempo do corte anterior (narração sem pausas) -> tempo final (com os animais espaçados e a pausa da final)
const mp = (cur: number) => {
  const r = cur - T6.D + 0.05;
  let d = T6.D;
  for (const [c, x] of T6.cortes) if (r >= c) d = x;
  return cur - T6.D + d;
};
const S_FIM = T6.cortes[T6.cortes.length - 1][1] - T6.D;

// [tempo no vídeo base, tempo no vídeo novo] — âncoras no início de cada frase
const A1: [number, number][] = [[0, 0], [0.45, 0.45], [4.69, 4.15], [11.05, 10.15], [15.47, 14.45], [19.36, 17.91], [21.89, 19.83],
  [24.48, 20.95], [26.73, 22.15], [29.47, 24.11], [31.71, 24.63], [34.46, 25.65], [38.2, 29.39], [40.17, 31.15], [43.09, 33.99],
  [46.08, 36.33], [46.94, 37.11], [48.0, 38.07], [49.43, 38.77], [54.57, 44.09], [55.3, 44.75]];
const A2: [number, number][] = [[60.8, 44.75], [60.82, 44.85], [66.63, 49.95], [68.91, 51.81], [71.43, 54.45], [72.12, 55.0]];
const A3: [number, number][] = [[55.45, 55.0], [55.74, 55.17], [58.36, 57.87], [60.74, 59.85]];
const NOVO0 = 59.85, NOVO1 = 65.4;
const A4: [number, number][] = [[72.12, NOVO1], [74.6, NOVO1 + 2.0]];
export const DURACAO_V6 = f(mp(NOVO1) + 2.0);

const pedacos = [A1, A2, A3, A4].flatMap((A) => A.slice(1).map((b, i) => [A[i][0], b[0], mp(A[i][1]), mp(b[1])] as const));

const Base: React.FC = () => (
  <>
    {pedacos.map(([oa, ob, na, nb], i) => (
      <Sequence key={i} from={f(na)} durationInFrames={Math.max(1, f(nb) - f(na))} layout="none">
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('base_v5.mp4')} startFrom={Math.round(oa * 30)} playbackRate={(ob - oa) / (nb - na)} muted style={{width: '100%', height: '100%'}} />
        </AbsoluteFill>
      </Sequence>
    ))}
  </>
);

// final novo: organização e apoio
const Fim: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo src="apoio" de={NOVO0 - 0.1} dur={5.8} zoom={[1.06, 1.16]} y={240} />
      {t < 61.75 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${(t - 60.5) * -10}px)`}}>
          <Sobe at={NOVO0 + 0.05}><Inclina><div style={letra(110, OURO, {letterSpacing: 10})}>ORGANIZAÇÃO</div></Inclina></Sobe>
          <Bate at={60.05} de={1.8}><Inclina><div style={letra(170)}>NATANAEL</div></Inclina></Bate>
          <Bate at={60.5} de={1.8}><Inclina><div style={letra(170)}>RIBEIRO</div></Inclina></Bate>
          <Bate at={61.13} de={1.8}><Inclina><div style={letra(200, OURO)}>& MAMI</div></Inclina></Bate>
        </div>
      ) : null}
      {t >= 61.6 ? (
        <Corte at={61.6}>
          <AbsoluteFill>
            <Fundo src="apoio" de={60.0} dur={5.8} zoom={[1.2, 1.28]} y={300} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${(t - 63) * -10}px)`}}>
              <Sobe at={61.69}><Inclina><div style={letra(130, OURO, {letterSpacing: 14})}>APOIO</div></Inclina></Sobe>
              <Bate at={62.31} de={1.8}><Inclina><div style={letra(132, CREME, {lineHeight: 0.95})}>PREFEITURA</div></Inclina></Bate>
              <Bate at={62.79} de={1.8}><Inclina><div style={letra(132, CREME, {lineHeight: 0.95})}>MUNICIPAL</div></Inclina></Bate>
              <Bate at={63.4} de={1.8}><Inclina><div style={letra(190, OURO)}>DE QUIXELÔ</div></Inclina></Bate>
              <Bate at={64.13} de={1.8}><Inclina><div style={letra(140, CREME, {marginTop: 30})}>PREFEITO ADIL</div></Inclina></Bate>
            </div>
          </AbsoluteFill>
        </Corte>
      ) : null}
    </AbsoluteFill>
  );
};

const Janela: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  return t >= a && t < b ? <AbsoluteFill>{children}</AbsoluteFill> : null;
};

export const VideoV6: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#070d1c'}}>
      <Base />
      <Sequence from={f(S_FIM)} layout="none">
        <Janela a={NOVO0} b={NOVO1}><Corte at={NOVO0}><Fim /></Corte><Marca /></Janela>
      </Sequence>
      <Legenda linhas={LEG2 as never} />
      <Audio src={staticFile('audio/narracao6.wav')} />
    </AbsoluteFill>
  );
};
