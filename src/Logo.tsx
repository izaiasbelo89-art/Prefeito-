import React from "react";
import { LOGO, Pt } from "./logoPaths";

export const d = (ps: Pt[][], fn?: (p: Pt) => Pt) =>
  ps.map((p) => "M" + p.map((q) => { const [x, y] = fn ? fn(q) : q; return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join("L") + "Z").join("");

/** Vento na crina: quanto mais longe da cabeça, maior a onda. */
export const vento = (f: number, amp: number) => ([x, y]: Pt): Pt => {
  const k = Math.max(0, (430 - x) / 260) ** 1.5;
  const a = f * 0.42 + x * 0.022;
  return [x + Math.cos(a) * amp * 0.4 * k, y + Math.sin(a) * amp * k];
};
export const crina = (f: number, amp: number) => d(LOGO.crina, vento(f, amp));
// o pescoço (à direita, x > 360) fica firme
export const pescoco = (f: number, amp: number) => d(LOGO.pescoco, vento(f, amp));
export const D_ = d(LOGO.D);
export const P_ = d(LOGO.P);
/** Massa escura da cabeça, por baixo do traço. */
export const CORPO = "M470 150L500 168L524 200L552 232L570 250L566 278L548 278L520 258L470 256L432 262L378 276C330 330 330 380 340 470L60 470C80 390 130 320 200 262L300 205L420 166Z";

export const Ouro: React.FC<{ id: string }> = ({ id }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#F9D76C" /><stop offset=".25" stopColor="#D9A441" /><stop offset=".45" stopColor="#FFE58A" />
    <stop offset=".65" stopColor="#C58F31" /><stop offset=".85" stopColor="#F6CF63" /><stop offset="1" stopColor="#C9933A" />
  </linearGradient>
);
