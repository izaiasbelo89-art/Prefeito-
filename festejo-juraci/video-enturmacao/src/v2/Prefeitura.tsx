import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {entra, K, L, p, some} from './tipo';
/** Marca original da Prefeitura sobre base clara (as letras escuras somem direto no vídeo) */
export const Prefeitura: React.FC<{em: number; sai: number}> = ({em, sai}) => { const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const a = p(f, em, em + 17, entra), o = p(f, sai, sai + 9, some);
  return (<><div style={{position: 'absolute', left: 70, top: 1076, width: 452, height: 354, background: '#fff', clipPath: `inset(${100 * (1 - a)}% 0 ${100 * o}% 0)`}}><Img src={staticFile('logo-prefeitura.png')} style={{position: 'absolute', left: 20, top: 20, width: 412}} /></div>
    <L x={556} y={1246} t="PREFEITURA" tam={126} em={em + 5} sai={sai} peso={700} /><L x={554} y={1386} t="DE AMAJARI" tam={122} em={em + 8} sai={sai} peso={900} cor={K.ouro} /></>); };
