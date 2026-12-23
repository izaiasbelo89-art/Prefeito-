import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/barlow-condensed/900.css';
import '@fontsource/barlow-condensed/800-italic.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/playfair-display/900.css';
import fotos from './fotos.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const s2f = (s: number) => Math.round(s * FPS);

// paleta tirada das fotos e dos brasões
export const C = {
  areia: '#EAD7B4',
  creme: '#FFF6E6',
  terra: '#8B5A32',
  cafe: '#2E1B0E',
  marinho: '#16295A',
  verde: '#2E7A34',
  ouro: '#E9B868',
};

export const F = {
  cond: 'Barlow Condensed',
  sans: 'Barlow',
  serif: 'Playfair Display',
};

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inn = Easing.bezier(0.7, 0, 0.84, 0);

export const lerp = (f: number, a: number[], b: number[], e = ease) =>
  interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const win = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// sequência de quadros (rotoscopia): pasta com 001.jpg / 001.webp ...
export const Frames: React.FC<{dir: string; ext: string; n: number; rate?: number; offset?: number; style?: React.CSSProperties}> = ({
  dir,
  ext,
  n,
  rate = 1,
  offset = 0,
  style,
}) => {
  const f = useCurrentFrame();
  const i = Math.max(1, Math.min(n, Math.floor(f * rate) + 1 + offset));
  return (
    <Img
      src={staticFile(`${dir}/${String(i).padStart(3, '0')}.${ext}`)}
      style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover', ...style}}
    />
  );
};

// foto em planos (2.5D). cx/cy: ponto da foto (px da foto) que fica no centro da tela; s: escala base
export type Plano = {i: number; z: number; extra?: React.ReactNode};
type FotoKey = keyof typeof fotos;
export const Multiplano: React.FC<{
  foto: FotoKey;
  cx: number;
  cy: number;
  s: number;
  push: number; // 0..1 avanço da câmera (dolly)
  truck?: number; // deslocamento lateral da câmera em px de tela
  pedestal?: number; // deslocamento vertical
  depth?: number[]; // fator de paralaxe por plano (0 = fundo)
  between?: Record<number, React.ReactNode>; // elementos inseridos depois do plano i (ficam na frente de i e atrás de i+1)
  blurFar?: number;
  filter?: string;
}> = ({foto, cx, cy, s, push, truck = 0, pedestal = 0, depth = [0, 0.35, 0.7, 1], between = {}, blurFar = 0, filter}) => {
  const m = fotos[foto];
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter}}>
      {m.layers.map((src, i) => {
        const d = depth[i] ?? 1;
        const sc = s * (1 + push * (0.06 + d * 0.22));
        const tx = W / 2 - cx * sc + truck * (0.3 + d);
        const ty = H / 2 - cy * sc + pedestal * (0.3 + d);
        return (
          <React.Fragment key={src}>
            <Img
              src={staticFile(src)}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: m.w,
                height: m.h,
                transformOrigin: '0 0',
                transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
                filter: i === 0 && blurFar ? `blur(${blurFar}px)` : undefined,
              }}
            />
            {between[i] ?? null}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// grade de cor comum (quente, fim de tarde) + vinheta terrosa
export const Grade: React.FC<{warm?: number; vignette?: number}> = ({warm = 1, vignette = 0.45}) => (
  <>
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 70% at 80% 0%, rgba(255,176,90,${0.3 * warm}), rgba(255,176,90,0) 60%)`,
        mixBlendMode: 'soft-light',
        pointerEvents: 'none',
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(150% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(58,30,12,${vignette}) 100%)`,
        pointerEvents: 'none',
      }}
    />
  </>
);

// poeira: véu de areia que atravessa a tela (transição física, sem partículas decorativas)
export const Poeira: React.FC<{p: number; dir?: 1 | -1; color?: string}> = ({p, dir = 1, color = '234,215,180'}) => {
  if (p <= 0 || p >= 1) return null;
  const x = interpolate(p, [0, 1], [-140, 140]) * dir;
  const op = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: op}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(70% 55% at ${50 + x * 0.25}% 62%, rgba(${color},0.98), rgba(${color},0.85) 40%, rgba(${color},0) 80%)`,
          filter: 'blur(30px)',
          transform: `scale(${1.3 + p * 0.4}) translateX(${x}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${dir > 0 ? 100 : 80}deg, rgba(${color},0) ${10 + p * 30}%, rgba(${color},0.9) ${40 + p * 20}%, rgba(${color},0) ${80 + p * 20}%)`,
          filter: 'blur(40px)',
        }}
      />
    </AbsoluteFill>
  );
};

// texto revelado por máscara que corre (wipe macio), sem fade simples
export const wipe = (p: number, angle = 90) => {
  const a = p * 140 - 20;
  return {
    WebkitMaskImage: `linear-gradient(${angle}deg, #000 ${a}%, transparent ${a + 20}%)`,
    maskImage: `linear-gradient(${angle}deg, #000 ${a}%, transparent ${a + 20}%)`,
  } as React.CSSProperties;
};
