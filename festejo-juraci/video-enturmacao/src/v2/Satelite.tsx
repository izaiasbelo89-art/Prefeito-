import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import meta from './sat.json';
import dados from '../rota.json';
import {I, K, entra, m, p, vai} from './tipo';
// Base real: imagem de satélite (Esri World Imagery) + rota OSRM/OpenStreetMap até a coordenada enviada.
const merc = ([lo, la]: number[], z: number) => { const n = 256 * 2 ** z; return [((lo + 180) / 360) * n, ((1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2) * n]; };
const D = merc(dados.destino, 0), R = dados.rota.map((q) => merc(q, 0)), C0 = merc([-60.80, 3.23], 0);
export const Satelite: React.FC<{ini: number; ritmo?: number}> = ({ini, ritmo = 1}) => {
  const f = (useCurrentFrame() - ini) / ritmo;
  const z = m(10.42, 15.9, p(f, 24, 74, vai)), n = 2 ** z, u = p(f, 20, 58, vai);
  // o destino caminha na tela da posição inicial até o ponto focal
  const o0 = [(D[0] - C0[0]) * 2 ** 10.42 + 540, (D[1] - C0[1]) * 2 ** 10.42 + 610], alvo = [540, 800];
  const dx = m(o0[0], alvo[0], u), dy = m(o0[1], alvo[1], u);
  const S = (q: number[]) => [(q[0] - D[0]) * n + dx, (q[1] - D[1]) * n + dy];
  const cam = (k: '11' | '12' | '14' | '16', op: number, pena: boolean) => { const b = (meta as any)[k], e = 2 ** (z - Number(k)); const dd = [D[0] * 2 ** Number(k), D[1] * 2 ** Number(k)];
    return op <= 0 ? null : <Img src={staticFile(`sat${k}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: b.w, height: b.h, maxWidth: 'none', transformOrigin: '0 0', opacity: op,
      transform: `translate(${dx - (dd[0] - b.x0) * e}px,${dy - (dd[1] - b.y0) * e}px) scale(${e})`, WebkitMaskImage: pena ? 'radial-gradient(closest-side, #000 72%, transparent)' : undefined}} />; };
  const d = R.map((q, i) => { const s = S(q); return `${i ? 'L' : 'M'}${s[0].toFixed(1)} ${s[1].toFixed(1)}`; }).join('');
  const t = p(f, 2, 32, vai), pin = p(f, 40, 56, entra), bv = S(R[0]), lab = 1 - p(f, 19, 27);
  return (<AbsoluteFill style={{background: '#1a140c', overflow: 'hidden'}}>
    <AbsoluteFill style={{filter: 'saturate(.85) contrast(1.12) brightness(1.02) sepia(.12)'}}>{cam('11', 1, false)}{cam('12', p(z, 11.2, 11.7), true)}{cam('14', p(z, 12.6, 13.3), true)}{cam('16', p(z, 14.4, 15.1), true)}</AbsoluteFill>
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={15} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      <path d={d} fill="none" stroke={K.ouro} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      <g opacity={lab}><circle cx={bv[0]} cy={bv[1]} r={11} fill="#fff" stroke={K.tinta} strokeWidth={5} /><text x={bv[0] + 28} y={bv[1] + 13} fontFamily={I} fontWeight={700} fontSize={40} fill="#fff" stroke="#000" strokeOpacity={0.55} strokeWidth={6} paintOrder="stroke">Boa Vista</text></g>
      {pin > 0 && <g transform={`translate(${dx} ${dy - 60 * (1 - pin)})`} opacity={Math.min(1, pin * 2)}>
        <ellipse rx={26} ry={9} fill="#000" opacity={0.45} />
        <path d="M0 0 C-12 -34 -54 -58 -54 -104 A54 54 0 1 1 54 -104 C54 -58 12 -34 0 0Z" fill={K.ouro} stroke="#fff" strokeWidth={6} /><circle cy={-104} r={20} fill={K.tinta} /></g>}
    </svg>
  </AbsoluteFill>);
};
