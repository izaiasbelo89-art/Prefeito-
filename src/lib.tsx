import React, { createContext, useContext } from "react";
import { random, useCurrentFrame } from "remotion";
import { visual } from "./tempo";

/** Quantas subamostras por frame (motion blur real). 1 = sem blur. */
export const Sub = createContext(1);
/** Tempo real em frames de 30 fps, com fração quando há motion blur (obturador de 180°). */
export const useReal = () => {
  const i = useCurrentFrame();
  const n = useContext(Sub);
  return n === 1 ? i : Math.floor(i / n) + ((i % n) / n) * 0.5;
};

/** Tempo visual das cenas, já sincronizado com a narração. */
export const useF = () => visual(useReal());

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const inOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
export const out = (t: number) => 1 - (1 - t) ** 4;
export const inn = (t: number) => t ** 3;
export const lin = (t: number) => t;
/** Progresso 0→1 entre os frames a e b. */
export const pr = (f: number, a: number, b: number, e: (t: number) => number = inOut) => e(clamp((f - a) / (b - a)));

/** Mola analítica (contínua, aceita frame fracionado). w = velocidade, z = amortecimento. */
export const mola = (f: number, start: number, w = 0.32, z = 0.55) => {
  const t = f - start;
  if (t <= 0) return 0;
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
};

export const rnd = (seed: string | number, a = 0, b = 1) => a + random(String(seed)) * (b - a);
export const TAU = Math.PI * 2;

export const Abs: React.FC<{ x?: number; y?: number; w?: number | string; h?: number | string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 0, y = 0, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);

/** Texto que sobe letra a letra de dentro de uma máscara. */
export const Letras: React.FC<{ f: number; de: number; ate?: number; texto: string; passo?: number; style?: React.CSSProperties; w?: number; z?: number }> = ({ f, de, ate, texto, passo = 1.4, style, w = 0.34, z = 0.6 }) => (
  <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre", overflow: "hidden", padding: "0.14em 0.08em 0.2em", margin: "-0.14em 0 -0.2em", ...style }}>
    {[...texto].map((c, i) => {
      const p = mola(f, de + i * passo, w, z);
      const s = ate === undefined ? 0 : pr(f, ate + i * passo * 0.4, ate + 8 + i * passo * 0.4, inn);
      return (
        <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 125 - s * 130}%) rotate(${(1 - p) * 10}deg)`, transformOrigin: "0% 100%" }}>{c}</span>
      );
    })}
  </div>
);
