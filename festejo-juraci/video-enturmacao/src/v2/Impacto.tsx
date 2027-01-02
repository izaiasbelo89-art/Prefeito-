import React from 'react';
import {Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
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
/** Plaquinha de madeira pendurada em corda, que cai e balança */
export const Placa: React.FC<{t: string; em: number; sai: number; y: number; x?: number; w?: number; z?: number}> = ({t, em, sai, y, x = 540, w = 560, z = 66}) => { const f = useCurrentFrame(); if (f < em || f > sai + 12) return null; const u = (f - em) / 30, a = mola(u, 5, 11), g = Math.exp(-1.5 * u) * Math.sin(8.5 * u) * 9 + Math.sin(f / 21) * 1.1, o = p(f, sai, sai + 12), h = z * 1.62;
  return <div style={{opacity: Math.min(1, u * 12) * (1 - o), position: 'absolute', left: x - w / 2, top: y - 620, width: w, height: 620 + h, transformOrigin: '50% 500px', transform: `translateY(${-(1 - a) * 150 + o * 500}px) rotate(${g}deg)`}}>
    {[0.14, 0.86].map((q) => <div key={q} style={{position: 'absolute', left: w * q - 5, top: 530, width: 10, height: 100, background: 'repeating-linear-gradient(155deg,#c9a468 0 5px,#8a6433 5px 9px)', borderRadius: 5, boxShadow: '2px 0 5px rgba(0,0,0,.5)'}} />)}
    <div style={{position: 'absolute', top: 620, width: w, height: h, borderRadius: 7, overflow: 'hidden', boxShadow: '0 12px 22px rgba(0,0,0,.6), inset 0 0 0 3px rgba(40,18,6,.7)'}}><Img src={staticFile('moldura-madeira.png')} style={{position: 'absolute', left: -60, top: -78, width: 1080}} /><div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 4px 5px rgba(255,220,160,.35), inset 0 -7px 9px rgba(0,0,0,.5)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: S, fontSize: z, color: '#FFF1CF', textShadow: '0 -2px 1px rgba(40,16,4,.9), 0 3px 5px rgba(30,12,2,.9)', whiteSpace: 'nowrap'}}>{t}</div></div></div>; };
/** Fagulhas subindo e estouro nos impactos */
export const Fagulhas: React.FC<{golpes: [number, number][]}> = ({golpes}) => { const f = useCurrentFrame();
  return <>{Array.from({length: 26}, (_, i) => { const r = (k: string) => random(`${i}${k}`), per = 70 + r('p') * 80, u = ((f + r('o') * per) % per) / per, t = 3 + r('t') * 6; return <div key={i} style={{position: 'absolute', left: r('x') * 1080 + Math.sin(u * 7 + i) * 40, top: 1650 - u * (900 + r('h') * 700), width: t, height: t, borderRadius: 9, background: '#FFC85A', boxShadow: '0 0 12px 3px rgba(255,150,40,.7)', opacity: Math.sin(Math.PI * u) * 0.75}} />; })}
    {golpes.flatMap(([q, y]) => f < q || f > q + 20 ? [] : Array.from({length: 30}, (_, i) => { const r = (k: string) => random(`g${q}${i}${k}`), u = (f - q) / 20, e = 1 - Math.pow(1 - u, 3), an = r('a') * 6.283, d = (260 + r('d') * 520) * e; return <div key={`${q}-${i}`} style={{position: 'absolute', left: 540 + Math.cos(an) * d, top: y + Math.sin(an) * d * 0.6 + u * u * 160, width: 20 * (1 - u) + 3, height: 5, borderRadius: 4, background: '#FFD874', boxShadow: '0 0 12px 3px rgba(255,140,30,.8)', transform: `rotate(${an}rad)`, opacity: 1 - u}} />; }))}</>; };
/** Legenda com a palavra falada em destaque */
export const Falada: React.FC<{leg: [number, number, string][]; n: (s: number) => number; y?: number}> = ({leg, n, y = 1428}) => { const f = useCurrentFrame(), l = leg.find(([a, b]) => f >= n(a) && f < n(b)); if (!l) return null; const a = n(l[0]), b = n(l[1]) - 3, ws = l[2].split(' '), tot = l[2].length; let c = 0;
  const e = mola((f - a + 1) / 30, 12, 18); return <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', fontFamily: 'Barlow Semi Condensed', fontWeight: 700, fontSize: 47, lineHeight: '56px', transform: `scale(${m(0.86, 1, e)})`, textShadow: '0 3px 4px rgba(0,0,0,.95), 0 0 20px rgba(0,0,0,.85)'}}>{ws.map((w, i) => { const t0 = a + (b - a) * c / tot; c += w.length + 1; const on = f >= t0 && f < a + (b - a) * c / tot; return <span key={i} style={{display: 'inline-block', marginRight: 13, color: on ? '#FFCB45' : '#fff', transform: on ? 'scale(1.05)' : undefined}}>{w}</span>; })}</div>; };
