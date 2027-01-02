import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import planos from './planos.json';
import {Satelite} from './Satelite';
import {K, m, p, vai} from './tipo';
// Montagem do fundo, independente dos textos. Três famílias: corte seco, deslocamento com desfoque e máscara
// (o cavalo branco que cruza o quadro). A faixa dourada aparece uma única vez, na entrada de ENTURMAÇÃO.
export type P = {id: string; de: number; ate: number; entra: string; dir?: number};
const DUR: Record<string, number> = {desloca: 9, faixa: 15, fusao: 16, corte: 0, passante: 30};
const passo = Easing.bezier(0.72, 0, 0.18, 1);
/** posição do cavalo branco na tela (medida no material), em função do frame do filme */
const passante = (f: number) => interpolate(f, [411, 412, 413, 414, 415, 416, 417, 418, 419], [-60, -40, 40, 290, 290, 530, 730, 950, 1200]);
const Desfoque = ({id, v}: {id: string; v: number}) => <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-10%" width="120%" y="0" height="100%"><feGaussianBlur stdDeviation={`${v} 0`} edgeMode="duplicate" /></filter></svg>;
export const Fundo: React.FC<{planos?: P[]; luz?: [number[], number[]]; faixa?: number}> = ({planos: L = planos as P[], luz = LUZ, faixa = 369}) => { const f = useCurrentFrame();
  return (<>{L.map((c, i) => { const prox = L[i + 1], cauda = prox && prox.entra !== 'passante' ? DUR[prox.entra] : 0; const fim = c.id === '08' ? c.ate + 2 : c.ate + cauda;
    if (f < c.de || f >= fim) return null;
    const st: React.CSSProperties = {}; let blur = 0, tx = 0;
    if (c.entra === 'desloca' && f < c.de + 9) { const u = (f - c.de + 1) / 10, e = passo(u); tx = (c.dir ?? 1) * 1080 * (1 - e); blur = 46 * Math.sin(Math.PI * u); }
    if (prox?.entra === 'desloca' && f >= c.ate) { const u = (f - c.ate + 1) / 10, e = passo(u); tx = -(prox.dir ?? 1) * 1080 * e; blur = 46 * Math.sin(Math.PI * u); }
    if (c.entra === 'fusao') st.opacity = p(f, c.de, c.de + 16);
    if (c.entra === 'faixa') { const x = m(-420, 1100, p(f, c.de, c.de + 15)); st.clipPath = `polygon(-10px 0, ${x + 400}px 0, ${x}px 1920px, -10px 1920px)`; }
    if (c.id === '09' && f < 420) { const x = Math.max(-60, passante(f)); st.WebkitMaskImage = `linear-gradient(94deg, #000 ${x - 45}px, transparent ${x + 45}px)`; }
    // respiro de câmera: assenta depois do corte e segue devagar
    const z = 1.02 + 0.05 * (1 - p(f, c.de, c.de + 12, Easing.out(Easing.cubic))) * (c.entra === 'corte' && c.de > 0 ? 1 : 0) + 0.03 * ((f - c.de) / (fim - c.de)) * (i % 2 ? 1 : -0.6);
    return (<AbsoluteFill key={c.id} style={{...st, zIndex: c.id === '09' ? 1 : undefined}}><Desfoque id={`d${c.id}`} v={blur} />
      <AbsoluteFill style={{transform: `translateX(${tx}px)`, filter: blur > 0.5 ? `url(#d${c.id})` : undefined}}>
        {c.id === 'mapa' ? <Satelite ini={c.de} ritmo={c.ate - c.de > 120 ? 1.35 : 1} /> : <Sequence from={c.de} layout="none"><OffthreadVideo muted src={staticFile(`planos/${c.id}.mp4`)} style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${Math.max(1, z)})`}} /></Sequence>}
      </AbsoluteFill></AbsoluteFill>); })}
    <Luz luz={luz} />
    {f >= faixa && f < faixa + 16 && (() => { const x = m(-420, 1100, p(f, faixa, faixa + 15)); return <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, zIndex: 3}}><polygon points={`${x + 400},0 ${x + 412},0 ${x + 12},1920 ${x},1920`} fill={K.ouro} /></svg>; })()}
  </>); };
const LUZ: [number[], number[]] = [[0, 44, 60, 112, 124, 214, 222, 286, 296, 366, 380, 534, 543, 592, 606, 660, 672, 762, 772, 822, 832, 982, 1004, 1134], [0.26, 0.26, 0.4, 0.4, 0.42, 0.42, 0.08, 0.08, 0.3, 0.3, 0.42, 0.42, 0.1, 0.1, 0.2, 0.2, 0.34, 0.34, 0.12, 0.12, 0.38, 0.4, 0.44, 0.46]];
/** Escurecimento por cena (acompanha o texto, não o corte) */
const Luz: React.FC<{luz: [number[], number[]]}> = ({luz}) => { const f = useCurrentFrame(); const e = interpolate(f, luz[0], luz[1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{zIndex: 2, background: `linear-gradient(180deg, rgba(12,6,3,.46) 0%, rgba(12,6,3,0) 24%, rgba(12,6,3,0) 40%, rgba(12,6,3,.54) 72%, rgba(12,6,3,.82) 100%), rgba(20,10,5,${e})`}} />; };
