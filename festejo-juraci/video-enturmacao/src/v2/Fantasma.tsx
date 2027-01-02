import React from 'react';
import {useCurrentFrame} from 'remotion';
import {K, T, entra, p, some} from './tipo';
/** Nome em contorno fino, como marca d'água, correndo por trás dos títulos */
export const Fantasma: React.FC<{t: string; de: number; ate: number; y: number; tam: number; dir?: 1 | -1; cor?: string; vel?: number; op?: number}> = ({t, de, ate, y, tam, dir = -1, cor = K.marfim, vel = 9, op = 0.92}) => {
  const f = useCurrentFrame(); if (f < de || f > ate + 8) return null; const u = f - de, a = p(f, de, de + 12, entra), o = p(f, ate, ate + 8, some);
  // chega rápido e assenta numa corrida constante
  const x = (dir < 0 ? 40 : -vel * (ate - de) - 620) + dir * (u * vel - 520 * (1 - a));
  return <div style={{position: 'absolute', left: 0, top: y, whiteSpace: 'pre', fontFamily: T, fontWeight: 700, fontSize: tam, lineHeight: 1, color: 'transparent', WebkitTextStroke: `3.5px ${cor}`, opacity: op * a * (1 - o), transform: `translateX(${x}px)`}}>{Array(14).fill(t).join('   ')}</div>; };
