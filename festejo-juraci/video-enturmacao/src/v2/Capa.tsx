import React from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {Fio, I, K, L, T} from './tipo';
/** Capa do Reels. O conteúdo fica entre y=240 e y=1680, área que aparece na grade 3:4 do perfil. */
export const Capa = () => {
  const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => { Promise.all([`700 90px "${T}"`, `800 90px "${T}"`, `900 90px "${T}"`, `700 40px "${I}"`].map((x) => document.fonts.load(x, 'AÇÃOÍ'))).then(() => continueRender(h)); }, [h]);
  return (<AbsoluteFill style={{background: '#1c110a'}}>
    <Img src={staticFile('capa-fundo.jpg')} style={{position: 'absolute', left: 0, top: 200, width: 1080, filter: 'contrast(1.1) saturate(1.08)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 330px)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,10,5,.55) 0%, rgba(18,10,5,0) 34%, rgba(18,10,5,0) 48%, rgba(18,10,5,.8) 64%, rgba(18,10,5,.95) 100%)'}} />
    <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 315, top: 236, width: 450, filter: 'drop-shadow(0 10px 22px rgba(0,0,0,.6))'}} />
    <L x={64} y={1296} t="ENTURMAÇÃO" tam={228} em={-60} peso={900} />
    <Fio x={64} y={1336} w={946} em={-60} />
    <L x={60} y={1576} t="02" tam={286} em={-60} peso={900} cor={K.ouro} />
    <L x={318} y={1464} t="DE JANEIRO" tam={132} em={-60} />
    <L x={318} y={1574} t="CORRIDAS DE CAVALO" tam={108} em={-60} peso={700} />
    <div style={{position: 'absolute', left: 64, top: 1614, fontFamily: I, fontWeight: 700, fontSize: 44, color: K.marfim}}>Comunidade Juracy, Amajari</div>
  </AbsoluteFill>); };
