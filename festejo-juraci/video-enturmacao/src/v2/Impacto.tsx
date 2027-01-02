import React from 'react';
import {Img, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {m, p} from './tipo';
export const S = 'Alfa Slab One';
/** batida da trilha: 108,75 bpm, primeira em 0,422 s */
export const BAT = 1800 / 108.75;
export const pulso = (f: number, des = 0) => { const u = f + des - 12.66; return u < 0 ? 0 : Math.exp(-(u % BAT) / 3.2) * (Math.floor(u / BAT) % 2 ? 0.55 : 1); };
const mola = (u: number, k = 9, w = 22) => (u <= 0 ? 0 : 1 - Math.exp(-k * u) * Math.cos(w * u));
let ctx: CanvasRenderingContext2D | null = null;
const larg = (t: string) => { ctx = ctx ?? document.createElement('canvas').getContext('2d')!; ctx.font = `100px "${S}"`; return ctx.measureText(t).width / 100; };
const COR = {
  ouro: {f: 'linear-gradient(180deg,#FFF3B8 22%,#FFD23F 40%,#F2A516 51%,#FFE07A 56%,#C96F0A 74%)', e: '#5A2506', b: '#2A0F03'},
  branco: {f: 'linear-gradient(180deg,#FFFFFF 30%,#F6EBD2 53%,#D9C29A 76%)', e: '#6B2A0B', b: '#2A0F03'},
  fogo: {f: 'linear-gradient(180deg,#FFB24A 8%,#F0531C 48%,#B3200C 92%)', e: '#4A0B04', b: '#200402'},
};
export type Linha = {t: string; em: number; w?: number; max?: number; cor?: keyof typeof COR; rot?: number; conta?: number};
/** Uma linha de letras 3D que bate na tela letra por letra */
const Bloco: React.FC<Linha & {sai: number; i: number}> = ({t, em, w = 980, max = 400, cor = 'ouro', sai, i, conta}) => { const f = useCurrentFrame();
  const z = Math.min(max, w * 0.91 / larg(t)), c = COR[cor]; if (f < em) return <div style={{height: z * 0.98}} />;
  let txt = t; if (conta !== undefined) { const q = p(f, em, em + 16); txt = `R$ ${Math.round(conta * q).toLocaleString('pt-BR')}`; }
  const L = [...txt], prof = Math.max(5, z * 0.05), n = Math.round(prof / 1.5), sh = Array.from({length: n}, (_, k) => `${(k + 1) * 0.55}px ${(k + 1) * 1.5}px 0 ${c.e}`).join(','), br = ((f - em) * 26) % 1500 - 260;
  const base: React.CSSProperties = {fontFamily: S, fontSize: z, lineHeight: 0.98, height: z * 0.98, whiteSpace: 'pre', display: 'flex', justifyContent: 'center'};
  const letra = (k: number): React.CSSProperties => { if (conta !== undefined && f > em + 1) return {display: 'inline-block', padding: '.3em .06em', margin: '-.3em -.06em'}; const u = (f - em - k * 1.1) / 30, a = mola(u), out = (f - sai - k * 0.5) / 9, o = out > 0 ? out * out : 0, s = random(`${t}${k}`) - 0.5;
    return {display: 'inline-block', padding: '.3em .06em', margin: '-.3em -.06em', opacity: u <= 0 ? 0 : Math.max(0, 1 - o * 1.1), transform: `translate(${s * 260 * o}px, ${(1 - a) * -46 + o * (260 + 300 * Math.abs(s))}px) rotate(${s * 50 * (1 - a) + s * 120 * o}deg) scale(${m(2.5, 1, a)})`, filter: u < 0.07 ? `blur(${9 * (1 - u / 0.07)}px)` : undefined}; };
  const pu = 1 + 0.035 * pulso(f) * (i % 2 ? 0.6 : 1);
  return (<div style={{position: 'relative', height: z * 0.98, transform: `scale(${pu})`}}>
    <div style={{...base, color: c.b, WebkitTextStroke: `${z * 0.075}px ${c.b}`, textShadow: `0 ${prof * 1.5}px 0 ${c.b}, 0 ${prof * 2.4}px ${prof * 2.2}px rgba(0,0,0,.75)`}}>{L.map((x, k) => <span key={k} style={letra(k)}>{x}</span>)}</div>
    <div style={{...base, position: 'absolute', inset: 0, color: c.e, textShadow: sh}}>{L.map((x, k) => <span key={k} style={letra(k)}>{x}</span>)}</div>
    <div style={{...base, position: 'absolute', inset: 0}}>{L.map((x, k) => <span key={k} style={{...letra(k), color: 'transparent', backgroundImage: c.f, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>{x}</span>)}</div>
    {f < sai && <div style={{...base, position: 'absolute', inset: 0, color: 'rgba(255,255,255,.85)', WebkitMaskImage: `linear-gradient(105deg, transparent ${br}px, #000 ${br + 60}px, transparent ${br + 130}px)`}}>{L.map((x, k) => <span key={k} style={letra(k)}>{x}</span>)}</div>}
  </div>); };
/** Grupo de linhas em perspectiva, que nunca fica parado. y = centro do grupo */
export const Impacto: React.FC<{y: number; sai: number; linhas: Linha[]; rot?: number; x?: number; vao?: number}> = ({y, sai, linhas, rot = -4, x = 540, vao = 14}) => { const f = useCurrentFrame(), de = linhas[0].em; if (f < de || f > sai + 16) return null;
  const u = f - de, bate = linhas.reduce((a, l) => a + (f >= l.em + 3 ? Math.exp(-(f - l.em - 3) / 2.6) : 0), 0);
  return <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, perspective: 1300}}><div style={{position: 'absolute', width: 1080, left: -540, transform: `translateY(-50%) translate(${Math.sin(f * 2.1) * 9 * bate}px,${Math.cos(f * 2.7) * 9 * bate}px) rotate(${rot + Math.sin(f / 19) * 0.8}deg) rotateY(${Math.sin(f / 23) * 9}deg) rotateX(${8 + Math.cos(f / 27) * 4}deg) scale(${1 + u * 0.0011})`, display: 'flex', flexDirection: 'column', gap: vao}}>{linhas.map((l, i) => <Bloco key={l.t} {...l} i={i} sai={sai} />)}</div></div>; };
/** Cartelinha em formato de ingresso, com picote: cai girando e balança */
export const Cartela: React.FC<{t: string; em: number; sai: number; y: number; x?: number; w?: number; z?: number; rot?: number; cor?: 'vermelha' | 'creme'}> = ({t, em, sai, y, x = 540, w = 560, z = 60, rot = -3, cor = 'vermelha'}) => { const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const u = (f - em + 1) / 30, a = mola(u, 8, 19), o = p(f, sai, sai + 10), h = z * 1.75, V = cor === 'vermelha';
  const furo = `radial-gradient(circle at 0 50%, transparent ${h * 0.17}px, #000 ${h * 0.17 + 1}px) left/51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent ${h * 0.17}px, #000 ${h * 0.17 + 1}px) right/51% 100% no-repeat`;
  return <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity: Math.min(1, u * 15) * (1 - o), transform: `translateX(${o * 700 * (rot < 0 ? -1 : 1)}px) rotate(${rot + (1 - a) * 26 + Math.sin(f / 17) * 0.9}deg) scale(${m(2.1, 1, a) * (1 + 0.025 * pulso(f))})`, filter: 'drop-shadow(0 11px 12px rgba(0,0,0,.6))'}}>
    <div style={{position: 'absolute', inset: 0, background: V ? 'linear-gradient(180deg,#E23A1B,#A3160B)' : 'linear-gradient(180deg,#FFF6DF,#EBD5A6)', WebkitMask: furo}} /><div style={{position: 'absolute', inset: h * 0.1, left: h * 0.28, right: h * 0.28, border: `3px dashed ${V ? 'rgba(255,226,160,.75)' : 'rgba(150,40,15,.6)'}`, borderRadius: 6}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: S, fontSize: z, color: V ? '#FFF1CF' : '#A3160B', textShadow: V ? '0 3px 0 rgba(70,8,2,.7)' : undefined, whiteSpace: 'nowrap'}}>{t}</div></div>; };
/** Folhinha de calendário com o dia */
export const Folhinha: React.FC<{dia: string; num: string; em: number; sai: number; x: number; y: number; rot: number}> = ({dia, num, em, sai, x, y, rot}) => { const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const u = (f - em + 1) / 30, a = mola(u, 8, 18), o = p(f, sai, sai + 10), d = x < 540 ? -1 : 1;
  return <div style={{position: 'absolute', left: x - 215, top: y - 250, width: 430, height: 500, transform: `translate(${d * (1 - a) * 700 + d * o * 900}px,${(1 - a) * -200}px) rotate(${rot + d * (1 - a) * 40 + Math.sin(f / 15 + x) * 1.2}deg) scale(${1 + 0.03 * pulso(f)})`, filter: 'drop-shadow(0 20px 22px rgba(0,0,0,.65))'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(170deg,#FFFBEF 30%,#EBD7AE)', overflow: 'hidden'}}><div style={{height: 132, background: 'linear-gradient(180deg,#E5401E,#A3160B)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: S, fontSize: 78, color: '#FFF1CF', textShadow: '0 4px 0 rgba(70,8,2,.7)'}}>{dia}</div>
      <div style={{textAlign: 'center', fontFamily: S, fontSize: 318, lineHeight: '348px', color: '#3A1406', letterSpacing: -6}}>{num}</div></div>
    {[100, 330].map((q) => <div key={q} style={{position: 'absolute', left: q - 11, top: -26, width: 22, height: 62, borderRadius: 11, background: 'linear-gradient(90deg,#8a8a8a,#f4f4f4 45%,#6d6d6d)', boxShadow: '0 4px 6px rgba(0,0,0,.5)'}} />)}</div>; };
/** Cartão com vídeo dentro e etiqueta, para a colagem da abertura */
export const Cartao: React.FC<{clipe: string; t: string; em: number; sai: number; x: number; y: number; w: number; rot: number}> = ({clipe, t, em, sai, x, y, w, rot}) => { const f = useCurrentFrame(); if (f < em || f > sai + 12) return null; const u = (f - em + 1) / 30, a = mola(u, 9, 17), o = p(f, sai, sai + 12), h = w * 1.22, an = Math.atan2(y - 860, x - 540);
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, u * 15), transform: `translate(${Math.cos(an) * o * 1100}px,${Math.sin(an) * o * 1300}px) rotate(${rot + (1 - a) * rot * 5 + o * rot * 6}deg) scale(${m(2.3, 1, a) * (1 + (f - em) * 0.0012)})`, filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.6))'}}>
    <div style={{position: 'absolute', inset: 0, background: '#FFF6DF', borderRadius: 14}} /><div style={{position: 'absolute', left: 13, right: 13, top: 13, bottom: w * 0.2, overflow: 'hidden', borderRadius: 6}}><Sequence from={em} layout="none"><OffthreadVideo muted src={staticFile(`planos/${clipe}.mp4`)} style={{position: 'absolute', width: '100%', top: '-28%', filter: 'saturate(1.3) brightness(1.1)'}} /></Sequence></div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: w * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: S, fontSize: w * 0.115, color: '#A3160B'}}>{t}</div></div>; };
/** Logo (patrocinador, narrador) que bate na tela e pulsa na batida */
export const Selo: React.FC<{img: string; em: number; sai: number; x: number; y: number; w: number; rot?: number}> = ({img, em, sai, x, y, w, rot = 0}) => { const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const u = (f - em + 1) / 30, a = mola(u, 8, 19), o = p(f, sai, sai + 10);
  return <Img src={staticFile(img)} style={{position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, u * 12) * (1 - o), transform: `translate(-50%,-50%) rotate(${rot + (1 - a) * 18}deg) scale(${m(2.4, 1, a) * (1 + 0.03 * pulso(f)) * (1 + o * 0.5)})`, filter: 'drop-shadow(0 14px 18px rgba(0,0,0,.7))'}} />; };
/** Fagulhas subindo e estouro nos impactos */
export const Fagulhas: React.FC<{golpes: [number, number][]}> = ({golpes}) => { const f = useCurrentFrame();
  return <>{Array.from({length: 26}, (_, i) => { const r = (k: string) => random(`${i}${k}`), per = 70 + r('p') * 80, u = ((f + r('o') * per) % per) / per, t = 3 + r('t') * 6; return <div key={i} style={{position: 'absolute', left: r('x') * 1080 + Math.sin(u * 7 + i) * 40, top: 1650 - u * (900 + r('h') * 700), width: t, height: t, borderRadius: 9, background: '#FFC85A', boxShadow: '0 0 12px 3px rgba(255,150,40,.7)', opacity: Math.sin(Math.PI * u) * 0.75}} />; })}
    {golpes.flatMap(([q, y]) => f < q || f > q + 20 ? [] : Array.from({length: 30}, (_, i) => { const r = (k: string) => random(`g${q}${i}${k}`), u = (f - q) / 20, e = 1 - Math.pow(1 - u, 3), an = r('a') * 6.283, d = (260 + r('d') * 520) * e; return <div key={`${q}-${i}`} style={{position: 'absolute', left: 540 + Math.cos(an) * d, top: y + Math.sin(an) * d * 0.6 + u * u * 160, width: 20 * (1 - u) + 3, height: 5, borderRadius: 4, background: '#FFD874', boxShadow: '0 0 12px 3px rgba(255,140,30,.8)', transform: `rotate(${an}rad)`, opacity: 1 - u}} />; }))}</>; };
/** Legenda com a palavra falada em destaque */
export const Falada: React.FC<{leg: [number, number, string][]; n: (s: number) => number; y?: number}> = ({leg, n, y = 1490}) => { const f = useCurrentFrame(), l = leg.find(([a, b]) => f >= n(a) && f < n(b)); if (!l) return null; const a = n(l[0]), b = n(l[1]) - 3, ws = l[2].split(' '), tot = l[2].length; let c = 0;
  const e = mola((f - a + 1) / 30, 12, 18); return <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', fontFamily: 'Barlow Semi Condensed', fontWeight: 700, fontSize: 47, lineHeight: '56px', transform: `scale(${m(0.86, 1, e)})`, textShadow: '0 3px 4px rgba(0,0,0,.95), 0 0 20px rgba(0,0,0,.85)'}}>{ws.map((w, i) => { const t0 = a + (b - a) * c / tot; c += w.length + 1; const on = f >= t0 && f < a + (b - a) * c / tot; return <span key={i} style={{display: 'inline-block', marginRight: 13, color: on ? '#FFCB45' : '#fff', transform: on ? 'scale(1.05)' : undefined}}>{w}</span>; })}</div>; };
