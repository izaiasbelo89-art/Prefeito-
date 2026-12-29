import React from 'react';
import {useCurrentFrame} from 'remotion';
import dados from './rota.json';
import {COR, INFO, TITULO, n} from './dados';
import {chega, mix, pr} from './base';

// Rota real (OSRM/OpenStreetMap) de Boa Vista até a coordenada confirmada da Comunidade Juracy.
const K = 860; // px por grau
const P = ([lo, la]: number[]) => [(lo + 60.82) * K * Math.cos((3.23 * Math.PI) / 180), -(la - 3.23) * K] as const;
const pts = dados.rota.map(P);
const acum = pts.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0], []);
const total = acum[acum.length - 1];
const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
const amaj = dados.amajari.map((p, i) => { const q = P(p); return `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('') + 'Z';
const em = (t: number) => { const a = t * total; const i = Math.max(1, acum.findIndex((v) => v >= a)); const u = (a - acum[i - 1]) / (acum[i] - acum[i - 1] || 1);
  return [mix(pts[i - 1][0], pts[i][0], u), mix(pts[i - 1][1], pts[i][1], u)]; };
const dest = P(dados.destino);

export const Escudo: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <path d="M0 -56 C14 -46 34 -46 48 -52 C58 -30 58 14 0 58 C-58 14 -58 -30 -48 -52 C-34 -46 -14 -46 0 -56Z" fill="#F7F2E4" stroke="#1B1A19" strokeWidth={6} />
    <text textAnchor="middle" y={-14} fontFamily={INFO} fontWeight={700} fontSize={25} fill="#1B1A19">BR</text>
    <text textAnchor="middle" y={22} fontFamily={INFO} fontWeight={700} fontSize={38} fill="#1B1A19">174</text>
  </g>);

export const Mapa: React.FC<{cx: number; cy: number; r: number; ini: number}> = ({cx, cy, r, ini}) => {
  const f = useCurrentFrame();
  const t = pr(f, ini + 5, ini + 38), z = pr(f, ini + 22, ini + 64), pin = pr(f, ini + 36, ini + 48, chega);
  const esc = mix(1, 1.42, z), foco = [mix(0, dest[0] * 0.8, z), mix(8, dest[1] * 0.72, z)];
  const cab = em(t);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <clipPath id="mapaC"><circle r={r - 24} /></clipPath>
      <g clipPath="url(#mapaC)">
        <circle r={r} fill="#E9D9B4" />
        <g transform={`scale(${esc}) translate(${-foco[0]} ${-foco[1]})`}>
          <g stroke="#B08D55" strokeWidth={1} opacity={0.4}>{Array.from({length: 21}, (_, i) => (i - 10) * 86).map((v) => <React.Fragment key={v}><line x1={v} x2={v} y1={-900} y2={900} /><line y1={v} y2={v} x1={-900} x2={900} /></React.Fragment>)}</g>
          <path d={amaj} fill="#C98B4A" opacity={0.42} /><path d={amaj} fill="none" stroke="#7C341B" strokeWidth={2.4} strokeDasharray="9 7" />
          <path d={d} fill="none" stroke="#fff" strokeWidth={13} strokeLinejoin="round" opacity={0.75} />
          <path d={d} fill="none" stroke="#8C5A17" strokeWidth={6} strokeLinejoin="round" opacity={0.45} />
          <path d={d} fill="none" stroke="#8E2A12" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
          <g opacity={1 - z}><circle cx={pts[0][0]} cy={pts[0][1]} r={12} fill={COR.grafite} stroke="#fff" strokeWidth={4} />
            <text x={pts[0][0] - 40} y={pts[0][1] + 11} textAnchor="end" fontFamily={INFO} fontWeight={700} fontSize={32} fill={COR.grafite}>BOA VISTA</text></g>
          {t < 1 && <circle cx={cab[0]} cy={cab[1]} r={10} fill="#fff" stroke="#8E2A12" strokeWidth={5} />}
          <Escudo x={44} y={-118} e={0.62} />
          <text x={-215} y={-250} textAnchor="middle" fontFamily={INFO} fontWeight={600} fontSize={26} letterSpacing={6} fill="#7C341B" opacity={0.85}>AMAJARI</text>
          <g transform={`translate(${dest[0]} ${dest[1] - 70 * (1 - pin)}) scale(${pin / Math.sqrt(esc)})`}>
            <ellipse rx={20} ry={7} fill="#000" opacity={0.3} />
            <path d="M0 0 C-10 -26 -40 -44 -40 -78 A40 40 0 1 1 40 -78 C40 -44 10 -26 0 0Z" fill="#8E2A12" stroke="#fff" strokeWidth={5} />
            <g transform="translate(0 -78) scale(.36)"><path d="M-46 62 L-20 62 L-20 50 C-34 26 -36 -28 0 -30 C36 -28 34 26 20 50 L20 62 L46 62 L46 50 C76 6 64 -66 0 -66 C-64 -66 -76 6 -46 50Z" fill="#F6D98A" /></g>
          </g>
        </g>
        <circle r={r - 24} fill="none" stroke="#3b1d08" strokeWidth={26} opacity={0.16} />
        <text x={-120} y={r - 74} textAnchor="middle" fontFamily={INFO} fontSize={17} fontWeight={500} fill="#5B3A17">Mapa: © OpenStreetMap</text>
      </g>
    </g>);
};
