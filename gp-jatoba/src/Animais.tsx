import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F, FPS, Frames, Grade, H, W, lerp, out, wipe} from './lib';

// dados da ficha oficial (pai de todos: Must Go Reason)
export type Animal = {
  id: string;
  n: number; // quadros da rotoscopia
  nome: string[];
  chave: string;
  mae: string;
  avo: string;
  prop: string;
};

export const ANIMAIS: Record<string, Animal> = {
  cheetara: {id: 'cheetara', n: 73, nome: ['CHEETARA', 'REASON WCP'], chave: '01', mae: 'Princess Kremlin H2C', avo: 'Kremlin Daring', prop: 'Stud Canaã / Juju do Peixe / IP Ranch'},
  iconic: {id: 'iconic', n: 73, nome: ['ICONIC', 'REASON'], chave: '01', mae: 'Jet Opener For Me', avo: 'Corona For Me', prop: 'Stud Canaã / Juju do Peixe / IP Ranch'},
  cleopatra: {id: 'cleopatra', n: 72, nome: ['CLEOPATRA', 'REASON'], chave: '02', mae: 'Ipanema Jess DRB', avo: 'Gold Medal Jess', prop: 'Stud Favela'},
  luiz: {id: 'luiz', n: 73, nome: ['LUIZ', 'REASON FHSP'], chave: '03', mae: 'La Coronita RLT', avo: 'Fantastic Corona JR', prop: 'Fabio do Churros'},
  it: {id: 'it', n: 72, nome: ['IT', 'REASON'], chave: '04', mae: 'Viva Granite', avo: 'Granite Lake', prop: 'Stud Maximo / NR Assessoria'},
  luis: {id: 'luis', n: 73, nome: ['LUIS', 'REASON'], chave: '05', mae: 'Aruna Stone Manata', avo: 'SC Chiseled In Stone', prop: 'Sony Nunes'},
};

const Ficha: React.FC<{a: Animal; p: number; align?: 'left' | 'right'; top?: number; dark?: boolean}> = ({a, p, align = 'left', top = 1560, dark}) => {
  const col = dark ? C.cafe : C.creme;
  const shadow = dark ? 'none' : '0 3px 16px rgba(46,27,14,0.75)';
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, textAlign: align, color: col, textShadow: shadow, ...wipe(p, align === 'left' ? 90 : 270)}}>
      <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 46, letterSpacing: 10, color: dark ? C.terra : C.ouro}}>CHAVE {a.chave}</div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, lineHeight: 1.35, marginTop: 6}}>
        Mãe {a.mae} · Avô materno {a.avo}
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 30, lineHeight: 1.35, opacity: 0.9}}>Proprietário {a.prop}</div>
    </div>
  );
};

// fundo real com profundidade de campo + animal recortado por cima
const Palco: React.FC<{a: Animal; rate: number; children: React.ReactNode; blur?: number; grade?: string; offset?: number}> = ({a, rate, children, blur = 7, grade, offset = 0}) => (
  <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
    <Frames dir={`animais/${a.id}/f`} ext="jpg" n={a.n} rate={rate} offset={offset} style={{filter: `blur(${blur}px) brightness(0.9) saturate(1.05) ${grade ?? ''}`, transform: 'scale(1.04)'}} />
    {children}
    <Frames dir={`animais/${a.id}/m`} ext="webp" n={a.n} rate={rate} offset={offset} style={{filter: `saturate(1.05) contrast(1.04) ${grade ?? ''}`}} />
  </AbsoluteFill>
);

const big = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: F.cond,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 0.84,
  color: C.creme,
  whiteSpace: 'nowrap',
  ...extra,
});

// 1. CHEETARA: nome vertical, sobe pela lateral enquanto ela atravessa
export const Cheetara: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.cheetara;
  const p = lerp(t, [0.05, 0.55], [0, 1], out);
  const p2 = lerp(t, [0.45, 0.95], [0, 1], out);
  return (
    <Palco a={a} rate={1}>
      <div style={{position: 'absolute', left: 1050, top: 1840 + (1 - p) * 200, transform: 'rotate(-90deg)', transformOrigin: '0 0'}}>
        <div style={big(330, {...wipe(p)})}>{a.nome[0]}</div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 470 - t * 20, ...big(130, {letterSpacing: 6, ...wipe(p2)})}}>{a.nome[1]}</div>
      <Ficha a={a} p={lerp(t, [0.7, 1.2], [0, 1], out)} align="left" top={1570} />
      <Grade />
    </Palco>
  );
};

// 2. ICONIC: duas linhas que correm em sentidos opostos atrás do animal
export const Iconic: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.iconic;
  const p = lerp(t, [0, 0.4], [0, 1], out);
  return (
    <Palco a={a} rate={1} offset={6}>
      <div style={{position: 'absolute', left: 0, top: 560}}>
        <div style={big(400, {transform: `translateX(${-120 + t * 160 - (1 - p) * 300}px)`, ...wipe(p)})}>{a.nome[0]}</div>
        <div style={big(200, {transform: `translateX(${380 - t * 140 + (1 - p) * 300}px)`, color: C.creme, marginTop: -590, ...wipe(p, 270)})}>{a.nome[1]}</div>
      </div>
      <Ficha a={a} p={lerp(t, [0.4, 0.8], [0, 1], out)} top={1010} align="right" />
      <Grade />
    </Palco>
  );
};

// 3. CLEOPATRA: nome deitado na areia, sob as patas
export const Cleopatra: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.cleopatra;
  const p = lerp(t, [0, 0.35], [0, 1], out);
  return (
    <Palco a={a} rate={1}>
      <AbsoluteFill style={{perspective: 700, perspectiveOrigin: '50% 40%'}}>
        <div
          style={{
            position: 'absolute',
            left: W / 2,
            top: 1380,
            transform: `translate(-50%,-50%) rotateX(62deg) translateY(${-t * 120}px)`,
            textAlign: 'center',
            ...wipe(p, 0),
          }}
        >
          <div style={big(300, {color: C.creme, opacity: 0.92})}>{a.nome[0]}</div>
          <div style={big(220, {color: C.creme, opacity: 0.92})}>{a.nome[1]}</div>
        </div>
      </AbsoluteFill>
      <Ficha a={a} p={lerp(t, [0.3, 0.7], [0, 1], out)} top={300} align="left" />
      <Grade />
    </Palco>
  );
};

// 4. LUIZ REASON FHSP: contorno que se preenche conforme ele avança
export const Luiz: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.luiz;
  const p = lerp(t, [0, 0.45], [0, 1], out);
  const fill = lerp(t, [0.4, 1.6], [0, 1]);
  return (
    <Palco a={a} rate={0.86}>
      <div style={{position: 'absolute', left: 60, top: 190}}>
        <div style={big(140, {letterSpacing: 4, marginBottom: 14, ...wipe(lerp(t, [0.3, 0.8], [0, 1], out))})}>{a.nome[1]}</div>
        <div style={{position: 'relative'}}>
          <div style={big(460, {color: 'transparent', WebkitTextStroke: `4px ${C.creme}`, ...wipe(p)})}>{a.nome[0]}</div>
          <div style={{position: 'absolute', inset: 0, ...big(460), ...wipe(fill)}}>{a.nome[0]}</div>
        </div>
      </div>
      <Ficha a={a} p={lerp(t, [0.8, 1.3], [0, 1], out)} top={1560} />
      <Grade />
    </Palco>
  );
};

// 5. IT REASON: duas letras do tamanho da tela atrás do animal
export const It: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.it;
  const p = lerp(t, [0, 0.3], [0, 1], out);
  return (
    <Palco a={a} rate={1} offset={8}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', ...big(130, {letterSpacing: 60, ...wipe(lerp(t, [0.2, 0.5], [0, 1], out))})}}>{a.nome[1]}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center'}}>
        <div style={big(1050, {lineHeight: 0.8, transform: `scale(${1.15 - p * 0.15 + t * 0.03})`, ...wipe(p, 180)})}>{a.nome[0]}</div>
      </div>
      <Ficha a={a} p={lerp(t, [0.3, 0.6], [0, 1], out)} top={1600} align="right" />
      <Grade />
    </Palco>
  );
};

// 6. LUIS REASON: nome revelado da direita para a esquerda, no sentido do movimento
export const Luis: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = ANIMAIS.luis;
  const p = lerp(t, [0, 0.55], [0, 1], out);
  return (
    <Palco a={a} rate={1} offset={4}>
      <div style={{position: 'absolute', right: 70, top: 160, textAlign: 'right'}}>
        <div style={big(200, {color: C.creme, letterSpacing: 8, ...wipe(lerp(t, [0.2, 0.7], [0, 1], out), 270)})}>{a.nome[1]}</div>
        <div style={big(440, wipe(p, 270))}>{a.nome[0]}</div>
      </div>
      <Ficha a={a} p={lerp(t, [0.35, 0.8], [0, 1], out)} top={1560} />
      <Grade />
    </Palco>
  );
};
