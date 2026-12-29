import React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COR, INFO, TITULO} from './dados';

export const suave = Easing.bezier(0.62, 0, 0.14, 1);
export const chega = Easing.bezier(0.16, 1, 0.3, 1);
export const pr = (f: number, a: number, b: number, e = suave) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Timeline de um objeto persistente: cada passo leva os valores do anterior até o novo. */
export function linha<T extends Record<string, number>>(f: number, ini: T, passos: [number, number, Partial<T>][]): T {
  let v = {...ini};
  for (const [a, b, alvo] of passos) {
    const t = pr(f, a, b);
    if (t <= 0) break;
    const o = {...v};
    for (const k in alvo) (o as any)[k] = mix((v as any)[k], (alvo as any)[k], t);
    v = o;
  }
  return v;
}

export const Palco: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, ...style}}>{children}</svg>
);

export const Defs = () => (
  <defs>
    <linearGradient id="ouroV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F3D07A" /><stop offset=".45" stopColor="#E0A93E" /><stop offset="1" stopColor="#B4751F" />
    </linearGradient>
    <linearGradient id="ouroH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#B87A24" /><stop offset=".14" stopColor="#E5B04A" /><stop offset=".5" stopColor="#F4D282" />
      <stop offset=".86" stopColor="#E2AA42" /><stop offset="1" stopColor="#AD6F1E" />
    </linearGradient>
    <linearGradient id="dobra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E5A17" /><stop offset="1" stopColor="#C68A2E" /></linearGradient>
    <linearGradient id="sombraV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
    <radialGradient id="terraR" cx=".5" cy=".38" r=".7"><stop offset="0" stopColor="#8E3E20" /><stop offset="1" stopColor="#4A1C0F" /></radialGradient>
    <radialGradient id="grafR" cx=".5" cy=".3" r=".9"><stop offset="0" stopColor="#38312B" /><stop offset="1" stopColor="#191716" /></radialGradient>
  </defs>
);

let uid = 0;
/** Texto revelado por máscara: sobe para a linha de base e fica parado. */
export const Txt: React.FC<{x: number; y: number; t: string; tam: number; em: number; sai?: number; cor?: string; fonte?: string;
  peso?: number; ls?: number; ancora?: 'middle' | 'start' | 'end'; dur?: number; de?: 1 | -1; traco?: string; sombra?: boolean; k?: number}> =
  ({x, y, t, tam, em, sai = 99999, cor = COR.marfim, fonte = TITULO, peso = 800, ls = 0, ancora = 'middle', dur = 14, de = 1, traco, sombra, k = 1}) => {
    const f = useCurrentFrame();
    const id = React.useMemo(() => `t${uid++}`, []);
    if (f < em || f > sai + 9) return null;
    const e = pr(f, em, em + dur, chega), o = pr(f, sai, sai + 9, Easing.in(Easing.cubic));
    const h = tam * 1.12 * k, dy = de * h * (1 - e) - de * h * o;
    const p = {x: x + (ancora === 'middle' ? ls / 2 : 0), y: 0, fontSize: tam, fontFamily: fonte, fontWeight: peso, letterSpacing: ls, textAnchor: ancora} as const;
    return (
      <g>
        <clipPath id={id}><rect x={-600} width={2300} y={y - tam * 0.86 * k} height={h} /></clipPath>
        <g clipPath={`url(#${id})`}><g transform={`translate(0 ${y + dy}) scale(1 ${k})`}>
          {sombra && <text {...p} fill="#000" opacity={0.38} transform={`translate(0 ${tam * 0.035})`}>{t}</text>}
          <text {...p} fill={cor} stroke={traco} strokeWidth={traco ? 2 : 0}>{t}</text>
        </g></g>
      </g>
    );
  };

export type FaixaV = {x: number; y: number; w: number; h: number; bow: number; cauda: number; rot: number; op: number};
/** FAIXA: a fita dourada do brasão. Uma só, do primeiro ao último quadro. */
export const Faixa: React.FC<{v: FaixaV; children?: React.ReactNode}> = ({v, children}) => {
  const {w, h, bow: b, cauda: c} = v; const L = w / 2, H = h / 2, d = Math.min(46, h * 0.36), dd = h * 0.27;
  const corpo = `M${-L} ${-H} Q0 ${-H + 2 * b} ${L} ${-H} L${L} ${H} Q0 ${H + 2 * b} ${-L} ${H}Z`;
  const lado = (k: 1 | -1) => (
    <g key={k} transform={`scale(${k} 1)`}>
      <path d={`M${L - d * 1.5} ${-H + dd} L${L + c} ${-H + dd - b * 0.5} L${L + c - h * 0.34} ${dd - b * 0.5} L${L + c} ${H + dd - b * 0.5} L${L - d * 1.5} ${H + dd}Z`} fill="url(#ouroH)" stroke="#4A2A0C" strokeWidth={3} />
      <path d={`M${L - d * 1.5} ${-H + dd} L${L + c} ${-H + dd - b * 0.5} L${L + c - h * 0.34} ${dd - b * 0.5} L${L + c} ${H + dd - b * 0.5} L${L - d * 1.5} ${H + dd}Z`} fill="#3a1c06" opacity={0.3} />
      <path d={`M${L} ${H - 1} L${L - d * 1.5} ${H + dd} L${L - d * 1.5} ${H - 8}Z`} fill="#4A2809" />
    </g>);
  return (
    <g transform={`translate(${v.x} ${v.y}) rotate(${v.rot})`} opacity={v.op}>
      <path d={corpo} transform="translate(0 16)" fill="#000" opacity={0.2} /><path d={corpo} transform="translate(0 8)" fill="#000" opacity={0.25} />
      {c > 4 && [lado(1), lado(-1)]}
      <path d={corpo} fill="url(#ouroH)" stroke="#4A2A0C" strokeWidth={3} />
      <g fill="none" stroke="#5B340E" strokeWidth={2} opacity={0.65}>
        <path d={`M${-L} ${-H + 11} Q0 ${-H + 11 + 2 * b} ${L} ${-H + 11}`} /><path d={`M${-L} ${H - 11} Q0 ${H - 11 + 2 * b} ${L} ${H - 11}`} />
      </g>
      <path d={`M${-L} ${-H + 4} Q0 ${-H + 4 + 2 * b} ${L} ${-H + 4}`} fill="none" stroke="#FFEFC0" strokeWidth={2} opacity={0.7} />
      {children}
    </g>);
};
/** Texto que acompanha a curva da faixa; revelado do centro para fora. */
export const NaFaixa: React.FC<{v: FaixaV; t: string; tam: number; em: number; sai?: number; ls?: number; peso?: number; k?: number}> = ({v, t, tam, em, sai = 99999, ls = 2, peso = 800, k = 1.3}) => {
  const f = useCurrentFrame(); const id = React.useMemo(() => `n${uid++}`, []);
  if (f < em || f > sai + 7) return null;
  const a = pr(f, em, em + 13, chega) * (1 - pr(f, sai, sai + 7)); const L = v.w / 2, y = tam * 0.31;
  return (<g><path id={id} d={`M${-L} ${y} Q0 ${y + (2 * v.bow) / k} ${L} ${y}`} fill="none" />
    <clipPath id={id + 'c'}><rect x={-L * a} width={2 * L * a} y={-v.h} height={v.h * 2.4} /></clipPath>
    <g clipPath={`url(#${id}c)`}><text transform={`scale(1 ${k})`} fontFamily={TITULO} fontWeight={peso} fontSize={tam} letterSpacing={ls} textAnchor="middle" fill={COR.tinta}><textPath href={`#${id}`} startOffset="50%">{t}</textPath></text></g></g>);
};

export type ArcoV = {x: number; y: number; r: number; op: number; fundo: number; g: number};
/** ARCO: o aro duplo do emblema. */
export const Arco: React.FC<{v: ArcoV; giro?: number}> = ({v, giro = 0}) => (
  <g transform={`translate(${v.x} ${v.y})`} opacity={v.op}>
    <circle r={v.r} fill="#000" opacity={0.28 * v.fundo} cy={14} />
    <circle r={v.r} fill="url(#terraR)" opacity={v.fundo} />
    <circle r={v.r} fill="none" stroke="#4A2A0C" strokeWidth={v.g + 6} opacity={v.fundo} />
    <circle r={v.r} fill="none" stroke="url(#ouroV)" strokeWidth={v.g} />
    <circle r={v.r - v.g - 9} fill="none" stroke={COR.ouro} strokeWidth={2.5} />
    <circle r={v.r + v.g + 14} fill="none" stroke={COR.ouro} strokeWidth={2} opacity={0.4} strokeDasharray="2 22" transform={`rotate(${giro})`} />
  </g>);

export type FichaV = {x: number; y: number; w: number; h: number; esc: number; op: number};
/** FICHA: papel (esc=0) ou placa grafite (esc=1), sempre com moldura dupla. */
export const Ficha: React.FC<{v: FichaV}> = ({v}) => {
  if (v.h < 3 || v.op <= 0) return null;
  return (<div style={{position: 'absolute', left: v.x - v.w / 2, top: v.y, width: v.w, height: v.h, opacity: v.op, borderRadius: 10, overflow: 'hidden',
    boxShadow: '0 26px 46px rgba(0,0,0,.45), 0 4px 10px rgba(0,0,0,.4)'}}>
    <Img src={staticFile('papel.jpg')} style={{position: 'absolute', width: 1080, height: 1920}} />
    <div style={{position: 'absolute', inset: 0, opacity: v.esc, background: 'radial-gradient(120% 80% at 50% 25%, #3a312a, #191614)'}} />
    <div style={{position: 'absolute', inset: 12, border: `4px solid ${v.esc > 0.5 ? COR.ouro : '#9A6420'}`, borderRadius: 5}} />
    <div style={{position: 'absolute', inset: 22, border: `1.5px solid ${v.esc > 0.5 ? COR.ouro : '#9A6420'}`, opacity: 0.8, borderRadius: 2}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120, background: 'linear-gradient(rgba(30,12,0,.34),transparent)'}} />
  </div>);
};
/** Divisória que se desenha a partir de um ponto. */
export const Div: React.FC<{x1: number; y1: number; x2: number; y2: number; em: number; sai?: number; cor?: string; esp?: number; meio?: boolean}> =
  ({x1, y1, x2, y2, em, sai = 99999, cor = '#9A6420', esp = 3, meio}) => {
    const f = useCurrentFrame(); const t = pr(f, em, em + 14) * (1 - pr(f, sai, sai + 8)); if (t <= 0) return null;
    const a = meio ? 0.5 - t / 2 : 0, b = meio ? 0.5 + t / 2 : t;
    return <line x1={mix(x1, x2, a)} y1={mix(y1, y2, a)} x2={mix(x1, x2, b)} y2={mix(y1, y2, b)} stroke={cor} strokeWidth={esp} />;
  };

export const Ferradura: React.FC<{x: number; y: number; e: number; cor?: string; furo?: string; rot?: number}> = ({x, y, e, cor = '#6B4219', furo = COR.marfim, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>
    <path d="M-46 62 L-20 62 L-20 50 C-34 26 -36 -28 0 -30 C36 -28 34 26 20 50 L20 62 L46 62 L46 50 C76 6 64 -66 0 -66 C-64 -66 -76 6 -46 50Z" fill={cor} />
    {[[-44, 20], [-47, -6], [-37, -30], [-15, -46], [15, -46], [37, -30], [47, -6], [44, 20]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4.6} fill={furo} />)}
  </g>);
