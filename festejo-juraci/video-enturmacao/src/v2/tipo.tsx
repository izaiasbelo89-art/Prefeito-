import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
export const T = 'Saira Extra Condensed', I = 'Barlow Semi Condensed';
export const K = {marfim: '#F7F1E3', ouro: '#F0B73C', ouroEsc: '#B97818', tinta: '#120B07', terra: '#8E2F14'};
export const entra = Easing.bezier(0.16, 1, 0.3, 1), vai = Easing.bezier(0.65, 0, 0.15, 1), some = Easing.bezier(0.6, 0, 0.9, 0.4);
export const p = (f: number, a: number, b: number, e: (n: number) => number = vai) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const m = (a: number, b: number, t: number) => a + (b - a) * t;
/** Título revelado por máscara, alinhado pela linha de base. lado: de onde vem o texto. */
export const L: React.FC<{x: number; y: number; t: string; tam: number; em: number; sai?: number; cor?: string; peso?: number; fonte?: string; ls?: number;
  anc?: 'left' | 'center' | 'right'; lado?: 'baixo' | 'cima' | 'esq'; dur?: number; linha?: number}> =
  ({x, y, t, tam, em, sai = 1e6, cor = K.marfim, peso = 800, fonte = T, ls = 0, anc = 'left', lado = 'baixo', dur = 17}) => {
    const f = useCurrentFrame(); if (f < em || f > sai + 10) return null;
    const a = p(f, em, em + dur, entra), s = p(f, sai, sai + 10, some), alt = tam * 1.08;
    const tr = lado === 'esq' ? `translateX(${-104 * (1 - a) - 104 * s}%)` : `translateY(${(lado === 'baixo' ? 1 : -1) * 104 * (1 - a) - 104 * s}%)`;
    return (<div style={{position: 'absolute', left: x, top: y - tam * 0.93, height: alt, overflow: 'hidden', padding: '0 14px', margin: '0 -14px', transform: anc === 'center' ? 'translateX(-50%)' : anc === 'right' ? 'translateX(-100%)' : undefined}}>
      <div style={{fontFamily: fonte, fontWeight: peso, fontSize: tam, lineHeight: `${alt}px`, letterSpacing: ls, whiteSpace: 'nowrap', color: cor, transform: tr, textShadow: `0 ${tam * 0.012 + 1}px ${tam * 0.05 + 4}px rgba(0,0,0,.38)`}}>{t}</div></div>);
  };
/** Fio que organiza a informação */
export const Fio: React.FC<{x: number; y: number; w: number; em: number; sai?: number; h?: number; cor?: string; dir?: 'left' | 'right'}> = ({x, y, w, em, sai = 1e6, h = 5, cor = K.ouro, dir = 'left'}) => {
  const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const a = p(f, em, em + 18, entra), s = p(f, sai, sai + 9, some);
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: cor, transformOrigin: s > 0 ? (dir === 'left' ? 'right' : 'left') : dir, transform: `scaleX(${a * (1 - s)})`}} />;
};
