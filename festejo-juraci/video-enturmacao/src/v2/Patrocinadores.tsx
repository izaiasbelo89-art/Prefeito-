import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fantasma} from './Fantasma';
import {LEG} from './Filme3';
import {Fundo, P} from './Fundo';
import {BAT, Falada, Impacto, S} from './Impacto';
import planos from './planos-prog.json';
import {K, m, p} from './tipo';
// Cena dos patrocinadores: uma logo por vez, grande, com passagem suave na batida; no fim, todas juntas
type L = {id: string; nome: string; r: number; w: number};
export const LOGOS: L[] = [
  {id: 'joner-chagas', nome: 'JONER CHAGAS', r: 829 / 710, w: 620}, {id: 'darbi-de-jesus', nome: 'DARBI DE JESUS', r: 1517 / 647, w: 820}, {id: 'marcos-jorge', nome: 'MARCOS JORGE', r: 1729 / 350, w: 900}, {id: 'stelio-dener', nome: 'STÉLIO DENER', r: 534 / 235, w: 860},
  {id: 'rondinelli', nome: 'RONDINELLI', r: 1, w: 560}, {id: 'haras-hgt', nome: 'HARAS HGT', r: 1, w: 560}, {id: 'eder-lourinho', nome: 'EDER LOURINHO', r: 1794 / 513, w: 880}];
const chega = Easing.bezier(0.12, 0.85, 0.2, 1), parte = Easing.bezier(0.7, 0, 0.85, 0.3), SOM = 'drop-shadow(0 14px 26px rgba(0,0,0,.55))';
/** Logo com um brilho que passa uma vez, recortado no próprio desenho */
const Logo: React.FC<{l: L; w: number; brilho: number}> = ({l, w, brilho}) => { const src = staticFile(`patrocinadores/${l.id}.png`), h = w / l.r;
  return <div style={{position: 'relative', width: w, height: h, filter: SOM}}><Img src={src} style={{width: w, height: h, display: 'block'}} />
    <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(105deg, transparent ${brilho - 14}%, rgba(255,255,255,.6) ${brilho}%, transparent ${brilho + 14}%)`}} /></div>; };
/** t0 = quadro (numa batida) da primeira logo; cada uma fica 2 batidas; depois todas juntas */
export const CenaPatrocinadores: React.FC<{t0: number; fim: number}> = ({t0, fim}) => { const f = useCurrentFrame(), q = 2 * BAT, tp = t0 + LOGOS.length * q; if (f < t0 - 6) return null;
  return (<AbsoluteFill style={{opacity: 1 - p(f, fim - 8, fim)}}>
    {LOGOS.map((l, i) => <Fantasma key={l.id} t={l.nome} de={Math.round(t0 + i * q)} ate={Math.round(t0 + (i + 1) * q) - 8} y={1180} tam={250} dir={-1} cor={K.ouro} vel={6} op={0.5} />)}
    {LOGOS.map((l, i) => { const a0 = t0 + i * q - 5, b0 = a0 + q - 6, a = p(f, a0, a0 + 13, chega), o = p(f, b0, b0 + 7, parte); if (f < a0 || f > b0 + 7) return null; const d = i % 2 ? -1 : 1;
      return <div key={l.id} style={{position: 'absolute', left: 540 - l.w / 2, top: 860 - l.w / l.r / 2, perspective: 1400, opacity: Math.min(1, a * 1.6) * (1 - o)}}><div style={{transform: `translateX(${d * (1 - a) * 420 - d * o * 300}px) rotateY(${-d * (1 - a) * 38 + d * o * 22}deg) scale(${m(0.86, 1, a) + (f - a0) * 0.0011})`, filter: `blur(${(1 - a) * 9 + o * 8}px)`}}><Logo l={l} w={l.w} brilho={m(-20, 120, p(f, a0 + 9, a0 + 27))} /></div></div>; })}
    {LOGOS.map((l, i) => { const [x, y] = [[285, 600], [795, 600], [285, 865], [795, 865], [285, 1110], [795, 1110], [540, 1340]][[0, 1, 2, 3, 4, 5, 6][i]], k = [0.4, 0.49, 0.47, 0.49, 0.38, 0.38, 0.6][i], a = p(f, tp - 2 + i * 2.5, tp + 14 + i * 2.5, chega); if (a <= 0) return null; const w = l.w * k;
      return <div key={l.id} style={{position: 'absolute', left: x - w / 2, top: y - w / l.r / 2, opacity: a, transform: `translateY(${(1 - a) * 60}px) scale(${m(0.92, 1, a)})`}}><Logo l={l} w={w} brilho={m(-20, 120, p(f, tp + 34 + i * 3, tp + 58 + i * 3))} /></div>; })}
  </AbsoluteFill>); };
/** Título discreto com fio dourado que abre do meio */
export const TituloFio: React.FC<{t: string; em: number; sai: number; y: number; z?: number}> = ({t, em, sai, y, z = 62}) => { const f = useCurrentFrame(); if (f < em || f > sai + 8) return null; const a = p(f, em, em + 14, chega), o = p(f, sai, sai + 8);
  return <div style={{position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', opacity: a * (1 - o)}}><div style={{fontFamily: S, fontSize: z, lineHeight: 1.1, color: '#FFF3D6', textShadow: '0 4px 14px rgba(0,0,0,.7)', transform: `translateY(${(1 - a) * 30}px)`}}>{t}</div><div style={{margin: '14px auto 0', height: 5, width: 420 * a, background: 'linear-gradient(90deg,transparent,#FFD23F,transparent)'}} /></div>; };
// Prévia da cena, com a narração já gravada
export const DURP = 396; const T0 = 12.66 + 2 * BAT, TP = Math.round(T0 + 14 * BAT), n = (s: number) => Math.round((s - 32.4) * 30) + 2;
const P1 = planos as P[], FU = (() => { const o: P[] = []; let t = 0; for (const id of ['p08', 'p24', 'p33', 'p39', 'p10', 'p03', 'p23', 'p20', 'p05']) { const c = P1.find((x) => x.id === id)!, d = Math.min(c.ate - c.de, 55); if (t >= DURP) break; o.push({...c, de: t, ate: Math.min(DURP, t + d), entra: 'corte'}); t += d; } o[o.length - 1].ate = DURP; return o; })();
export const PatroPrevia: React.FC = () => { const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes')); const [ok, setOk] = React.useState(false);
  React.useEffect(() => { Promise.all([`400 90px "${S}"`, `700 90px "Saira Extra Condensed"`, `700 40px "Barlow Semi Condensed"`].map((x) => document.fonts.load(x, 'AÇÃOÍÉR$'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  if (!ok) return null; const e = p(f, 30, 46);
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    <AbsoluteFill style={{isolation: 'isolate', transform: 'scale(1.05)', filter: `brightness(${m(1, 0.8, e)}) saturate(1.2) blur(${m(0, 12, e)}px)`}}><Fundo planos={FU} luz={[[0, 30, 44, DURP], [0.15, 0.15, 0.48, 0.48]]} faixa={-99} /></AbsoluteFill>
    <CenaPatrocinadores t0={T0} fim={DURP + 20} />
    <Impacto y={900} sai={29} rot={-3} linhas={[{t: 'NOSSOS', em: 5, w: 700, cor: 'branco'}, {t: 'PATROCINADORES', em: 13, w: 990}]} vao={34} />
    <TituloFio t="Nossos patrocinadores" em={Math.round(T0) + 2} sai={TP - 8} y={400} /><TituloFio t="Muito obrigado!" em={TP} sai={DURP + 20} y={360} z={74} />
    <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 738, top: 120, width: 300, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.7))'}} />
    <Falada leg={LEG.filter(([a]) => a >= 32.4 && a < 45.3)} n={n} />
    <Sequence from={2} layout="none"><Audio src={staticFile('narracao-programacao.mp3')} startFrom={972} endAt={1358} /></Sequence>
    <Audio src={staticFile('instrumental-programacao.mp3')} volume={0.32} />
    {[2, 10].map((q) => <Sequence key={q} from={q} layout="none"><Audio src={staticFile('sfx-encaixe.wav')} volume={0.22} /></Sequence>)}{[...LOGOS.keys(), 7].map((i) => <Sequence key={i} from={Math.round(T0 + i * 2 * BAT) - 6} layout="none"><Audio src={staticFile('sfx-faixa.wav')} volume={0.14} /></Sequence>)}
  </AbsoluteFill>); };
