import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fantasma} from './Fantasma';
import {LEG} from './Filme3';
import {Fundo, P} from './Fundo';
import {BAT, Cartela, Fagulhas, Falada, Impacto, pulso, S} from './Impacto';
import planos from './planos-prog.json';
import {K, m, p, vai} from './tipo';
// Cena dos patrocinadores: carrossel 3D que gira na batida, depois o painel com todos e papel picado
type L = {id: string; nome: string; r: number; cor: [string, string]; k?: number};
const ESC: [string, string] = ['#7A140A', '#2A0703'], CRE: [string, string] = ['#FFFDF5', '#F0D9A8'];
export const LOGOS: L[] = [
  {id: 'joner-chagas', nome: 'JONER CHAGAS', r: 829 / 710, cor: ['#2B1A10', '#0B0503']}, {id: 'darbi-de-jesus', nome: 'DARBI DE JESUS', r: 1517 / 647, cor: ['#3B1030', '#12040E']},
  {id: 'marcos-jorge', nome: 'MARCOS JORGE', r: 1729 / 350, cor: ['#FFF25A', '#FFD400']}, {id: 'stelio-dener', nome: 'STÉLIO DENER', r: 534 / 235, cor: ['#0E5A35', '#04210F']},
  {id: 'rondinelli', nome: 'RONDINELLI', r: 1, cor: CRE}, {id: 'haras-hgt', nome: 'HARAS HGT', r: 1, cor: CRE}, {id: 'eder-lourinho', nome: 'EDER LOURINHO', r: 1794 / 513, cor: ['#123C7A', '#050F24']}];
/** Placa com moldura dourada e lâmpadas correndo em volta */
const Painel: React.FC<{l: L; w: number; h: number; aceso?: number}> = ({l, w, h, aceso = 1}) => { const f = useCurrentFrame(), b = w * 0.052, lw = w - 2 * b, lh = h - 2 * b, nx = Math.round(w / (w * 0.075)), ny = Math.round(h / (w * 0.075));
  const pts: [number, number][] = []; for (let i = 0; i < nx; i++) pts.push([b / 2 + (w - b) * i / nx, b / 2]); for (let i = 0; i < ny; i++) pts.push([w - b / 2, b / 2 + (h - b) * i / ny]); for (let i = 0; i < nx; i++) pts.push([w - b / 2 - (w - b) * i / nx, h - b / 2]); for (let i = 0; i < ny; i++) pts.push([b / 2, h - b / 2 - (h - b) * i / ny]);
  const aw = lw * 0.86, ah = lh * 0.84, iw = Math.min(aw, ah * l.r), brilho = ((f * 5) % 260) - 80;
  return <div style={{position: 'relative', width: w, height: h, borderRadius: b * 0.9, background: 'linear-gradient(180deg,#FFE07A,#C96F0A 55%,#7A3A05)', boxShadow: `0 ${b * 0.7}px ${b * 1.4}px rgba(0,0,0,.65), 0 0 ${b * 2 * aceso}px rgba(255,190,60,${0.55 * aceso})`}}>
    <div style={{position: 'absolute', inset: b, borderRadius: b * 0.4, overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, ${l.cor[0]}, ${l.cor[1]})`, boxShadow: `inset 0 0 ${b}px rgba(0,0,0,.45)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile(`patrocinadores/${l.id}.png`)} style={{width: iw, height: iw / l.r, transform: `scale(${1 + 0.045 * aceso * pulso(f)})`}} />
      <div style={{position: 'absolute', top: '-30%', height: '160%', width: '16%', left: `${brilho}%`, transform: 'rotate(18deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.32),transparent)'}} /></div>
    {pts.map(([x, y], i) => { const on = (i + Math.floor(f / 3)) % 3 === 0, d = b * 0.5; return <div key={i} style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d, background: on ? '#FFFBE0' : '#B5480F', boxShadow: on ? `0 0 ${d * 1.2}px ${d * 0.35}px rgba(255,215,90,.9)` : 'none'}} />; })}</div>; };
/** Papel picado: estoura dos dois lados e cai girando */
const Papel: React.FC<{em: number; n?: number}> = ({em, n = 130}) => { const f = useCurrentFrame(), u = (f - em) / 30; if (u < 0) return null; const C = ['#FFD23F', '#E5401E', '#FFF6DF', '#2F9E44', '#1C7ED6'];
  return <>{Array.from({length: n}, (_, i) => { const r = (q: string) => random(`${q}${i}`), d = i % 2 ? 1 : -1, t = Math.max(0, u - r('a') * 0.5), vx = -d * (250 + r('b') * 950), vy = -(1300 + r('c') * 1500), fr = 1 - Math.exp(-2.2 * t); if (t <= 0) return null;
    const x = 540 + d * 600 + vx * fr / 1.25 + Math.sin(t * 5 + i) * 26, y = 1250 + vy * fr / 2.2 + 330 * t * t * 0.55 + 130 * t, z = 16 + r('d') * 18;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: z, height: z * 1.6, background: C[i % 5], transform: `rotate(${r('e') * 360 + t * 200 * d}deg) scaleY(${Math.cos(t * (5 + r('g') * 7) + i)})`}} />; })}</>; };
/** Luz de palco: brilho quente atrás da placa e pontos de luz desfocados subindo devagar */
const LuzPalco: React.FC<{op: number}> = ({op}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{opacity: op, mixBlendMode: 'screen'}}>
  <div style={{position: 'absolute', left: -260, top: 140, width: 1600, height: 1500, opacity: 0.5 + 0.22 * pulso(f), background: 'radial-gradient(closest-side, rgba(255,150,40,.75), rgba(200,70,15,.3) 50%, transparent)'}} />
  {Array.from({length: 26}, (_, i) => { const r = (q: string) => random(`luz${q}${i}`), d = 26 + r('a') * 120, y = 1980 - ((r('b') * 2100 + f * (0.8 + r('c') * 2.2)) % 2160), x = r('d') * 1180 - 50 + Math.sin(f / 40 + i) * 30, o = (0.1 + 0.28 * r('e')) * (0.65 + 0.35 * Math.sin(f / 11 + i * 2)), c = i % 4 ? '255,180,70' : '255,90,40';
    return <div key={i} style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d, background: `radial-gradient(circle, rgba(${c},${o}) 62%, rgba(${c},${o * 1.5}) 86%, transparent 100%)`, filter: `blur(${1 + d / 45}px)`}} />; })}</AbsoluteFill>; };
const R = 860, PASSO = 360 / LOGOS.length, snap = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-9 * u) * Math.cos(15 * u));
/** t0 = quadro (numa batida) em que o primeiro para na frente; cada um fica 2 batidas; depois o painel */
export const CenaPatrocinadores: React.FC<{t0: number; fim: number}> = ({t0, fim}) => { const f = useCurrentFrame(), q = 2 * BAT, tp = t0 + LOGOS.length * q; if (f < t0 - 10) return null;
  const pos = -1 + Array.from({length: LOGOS.length}, (_, i) => snap((f - (t0 + i * q - 4)) / 30)).reduce((a, b) => a + b, 0), sai = p(f, tp - 4, tp + 8, vai), ent = p(f, t0 - 10, t0 + 4), so = 1 - p(f, fim - 8, fim);
  return (<AbsoluteFill style={{opacity: so}}>
    <LuzPalco op={ent} />
    {LOGOS.map((l, i) => <Fantasma key={l.id} t={l.nome} de={Math.round(t0 + i * q)} ate={Math.round(t0 + (i + 1) * q) - 7} y={i % 2 ? 1270 : 330} tam={250} dir={i % 2 ? 1 : -1} cor={i % 2 ? K.ouro : K.marfim} vel={12} />)}
    {sai < 1 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1800, perspective: 1700, perspectiveOrigin: '50% 48%', opacity: ent * (1 - sai), transform: `scale(${1 - 0.5 * sai})`}}><div style={{position: 'absolute', left: 540, top: 890, transformStyle: 'preserve-3d', transform: `translateZ(${-R - 500 * (1 - ent)}px) rotateX(${-3 + Math.sin(f / 22) * 2}deg) rotateY(${-pos * PASSO}deg)`}}>
      {LOGOS.map((l, i) => { const a = (i - pos) * PASSO, c = Math.cos(a * Math.PI / 180), fr = Math.max(0, c); if (c < 0.1) return null; const g = f - (t0 + i * q), bate = g >= 0 ? 0.1 * Math.exp(-g / 4) : 0;
        return <div key={l.id} style={{position: 'absolute', left: -400, top: -290, width: 800, height: 580, transform: `rotateY(${i * PASSO}deg) translateZ(${R}px) scale(${1 + bate})`, filter: `brightness(${0.35 + 0.7 * Math.pow(fr, 3)})`}}><Painel l={l} w={800} h={580} aceso={Math.pow(fr, 6)} /></div>; })}</div></div>}
    <Papel em={tp - 2} /><Papel em={tp + 40} n={90} />
    {f >= tp - 2 && LOGOS.map((l, i) => { const w = 496, h = 248, u = (f - (tp + i * 2.5)) / 30, a = snap(u), x = i === 6 ? 540 : i % 2 ? 802 : 278, y = 510 + Math.floor(i / 2) * 264; if (u <= 0) return null;
      return <div key={l.id} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, opacity: Math.min(1, u * 12), transform: `translate(${(540 - x) * (1 - a)}px,${(890 - y) * (1 - a)}px) rotate(${(1 - a) * (i % 2 ? 50 : -50) + Math.sin(f / 16 + i) * 0.8}deg) scale(${m(0.2, 1, a) * (1 + 0.022 * pulso(f, i % 2 ? 8 : 0))})`}}><Painel l={l} w={w} h={h} /></div>; })}
    <Papel em={tp + 4} n={26} />
  </AbsoluteFill>); };
// Prévia da cena, com a narração já gravada
export const DURP = 396; const T0 = 12.66 + 2 * BAT, TP = T0 + 7 * 2 * BAT, n = (s: number) => Math.round((s - 32.4) * 30) + 2;
const P1 = planos as P[], cl = (id: string, de: number, ate: number): P => ({...P1.find((c) => c.id === id)!, de, ate, entra: 'corte'});
const FU = (() => { const ids = ['p08', 'p24', 'p33', 'p39', 'p10', 'p03', 'p23', 'p20', 'p05']; const o: P[] = []; let t = 0; for (const id of ids) { const c = P1.find((x) => x.id === id)!, d = Math.min(c.ate - c.de, 55); if (t >= DURP) break; o.push(cl(id, t, Math.min(DURP, t + d))); t += d; } o[o.length - 1].ate = DURP; return o; })();
export const PatroPrevia: React.FC = () => { const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes')); const [ok, setOk] = React.useState(false);
  React.useEffect(() => { Promise.all([`400 90px "${S}"`, `700 90px "Saira Extra Condensed"`, `700 40px "Barlow Semi Condensed"`].map((x) => document.fonts.load(x, 'AÇÃOÍÉR$'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const golpes: [number, number][] = [[9, 800], [19, 1000], ...Array.from({length: 7}, (_, i) => [Math.round(T0 + i * 2 * BAT), 890] as [number, number]), [Math.round(TP), 890]];
  const tre = golpes.reduce((a, [q]) => a + (f >= q ? Math.exp(-(f - q) / 2.4) : 0), 0), fl = golpes.reduce((a, [q]) => a + (f >= q && f < q + 4 ? 0.15 * (1 - (f - q) / 4) : 0), 0); if (!ok) return null;
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    <AbsoluteFill style={{isolation: 'isolate', transform: `translate(${Math.sin(f * 2.3) * 14 * tre}px,${Math.cos(f * 2.9) * 14 * tre}px) scale(${1.06 + 0.03 * pulso(f)})`, filter: `brightness(${m(1, 0.8, p(f, 30, 46))}) saturate(1.25) blur(${m(0, 11, p(f, 30, 46))}px)`}}><Fundo planos={FU} luz={[[0, 30, 44, DURP], [0.15, 0.15, 0.42, 0.42]]} faixa={-99} /></AbsoluteFill>
    <CenaPatrocinadores t0={T0} fim={DURP + 20} /><Fagulhas golpes={golpes} />
    <Impacto y={900} sai={36} rot={-4} linhas={[{t: 'NOSSOS', em: 5, w: 760, cor: 'branco'}, {t: 'PATROCINADORES', em: 14, w: 1000}]} vao={34} />
    <Cartela t="NOSSOS PATROCINADORES" em={Math.round(T0) + 4} sai={Math.round(TP) - 6} y={1330} w={800} z={52} rot={-2} />
    <Cartela t="MUITO OBRIGADO!" em={Math.round(TP) + 22} sai={DURP + 20} x={370} y={250} w={640} z={58} rot={-3} />
    <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 738, top: 137, width: 300, transform: `scale(${1 + 0.03 * pulso(f)})`, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.7))'}} />
    <Falada leg={LEG.filter(([a]) => a >= 32.4 && a < 45.3)} n={n} />
    <AbsoluteFill style={{background: '#FFE9B0', opacity: fl}} />
    <Sequence from={2} layout="none"><Audio src={staticFile('narracao-programacao.mp3')} startFrom={972} endAt={1358} /></Sequence>
    <Audio src={staticFile('instrumental-programacao.mp3')} volume={0.32} />
    {golpes.map(([q], i) => <Sequence key={q} from={Math.max(0, q - 3)} layout="none"><Audio src={staticFile(i % 3 ? 'sfx-encaixe.wav' : 'sfx-faixa.wav')} volume={0.26} /></Sequence>)}
  </AbsoluteFill>); };
