import React from "react";
import { Img } from "remotion";
import { COR } from "./config";
import { F } from "./fonts";
import { Evento, Festa, Promo } from "./flyers";
import { clamp, inn, inOut, lin, mix, mola, out, pr, rnd, TAU, useF } from "./lib";

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
const P = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1): Pose => ({ x, y, z, rx, ry, rz, s });
const mp = (a: Pose, b: Pose, t: number): Pose => Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map((k) => [k, mix(a[k], b[k], t)])) as Pose;
const css = (p: Pose) => `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`;
/** encadeia poses com molas */
const seq = (f: number, base: Pose, ks: [number, Pose, number?, number?][]) => ks.reduce((p, [t, q, w = 0.2, z = 0.72]) => mp(p, q, mola(f, t, w, z)), base);

export const Pista: React.FC<{ f: number; cor: string; o?: number }> = ({ f, cor, o = 1 }) => (
  <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o }}>
    <g transform="translate(540 960) rotate(-24)" fill="none" stroke={cor}>
      {Array.from({ length: 9 }, (_, i) => {
        const w = 260 + i * 210, h = 900 + i * 210;
        return <rect key={i} x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2} strokeWidth="3" pathLength={100} strokeDasharray={`${36 + i * 3} 7`} strokeDashoffset={-f * (0.16 + i * 0.012)} />;
      })}
    </g>
  </svg>
);

const Faixa: React.FC<{ y: number; x: number; texto: string; cor: string; contorno?: boolean }> = ({ y, x, texto, cor, contorno }) => (
  <div style={{ position: "absolute", top: y, left: 0, transform: `translateX(${x}px)`, whiteSpace: "pre", fontFamily: F.anton, fontSize: 330, lineHeight: 1, color: contorno ? "transparent" : cor, WebkitTextStroke: contorno ? `4px ${cor}` : undefined }}>{(texto + "  ").repeat(5)}</div>
);

const Celular: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: -252, top: -512, width: 504, height: 1024, transformStyle: "preserve-3d" }}>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ position: "absolute", inset: 0, borderRadius: 72, background: i === 0 ? "#050807" : i === 6 ? "#0A0F0D" : "#5b6660", transform: `translateZ(${-34 + i * 5}px)`, boxShadow: i === 0 ? "0 60px 120px 20px rgba(0,0,0,.5)" : undefined }} />)}
    <div style={{ position: "absolute", inset: 0, transform: "translateZ(-3px)", borderRadius: 72, background: "#0A0F0D", border: "3px solid #87948d", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 15, top: 15, width: 468, height: 988, borderRadius: 56, overflow: "hidden", background: "#111815", color: COR.creme, fontFamily: F.corpo }}>
        <div style={{ position: "absolute", left: 170, top: 14, width: 128, height: 30, borderRadius: 20, background: "#000" }} />
        <div style={{ position: "absolute", left: 26, top: 36, fontSize: 25, fontWeight: 700 }}>seu evento</div>
        <div style={{ position: "absolute", right: 26, top: 36, fontSize: 25, opacity: 0.6 }}>agora</div>
        <div style={{ position: "absolute", left: 0, top: 78, width: 468, height: 832, background: `radial-gradient(circle at 50% 50%, ${COR.vibrante}, ${COR.verdeMedio} 70%)`, opacity: pr(f, 140, 150) }} />
        <div style={{ position: "absolute", left: 22, bottom: 17, width: 330, height: 46, borderRadius: 30, border: "2px solid #ffffff55", fontSize: 22, lineHeight: "42px", paddingLeft: 20, boxSizing: "border-box", opacity: 0.8 }}>Enviar mensagem</div>
        <svg style={{ position: "absolute", right: 30, bottom: 20 }} width="42" height="40" viewBox="0 0 42 40"><path d="M21 36C-6 18 6 2 14 3C18 3 21 8 21 8C21 8 24 3 28 3C36 2 48 18 21 36Z" fill="none" stroke={COR.creme} strokeWidth="3" /></svg>
      </div>
    </div>
  </div>
);

const Etiqueta: React.FC<{ f: number; de: number; ate: number; x: number; texto: string; parado?: boolean }> = ({ f, de, ate, x, texto, parado }) => {
  const p = mola(f, de, 0.4, 0.5) * (1 - pr(f, ate, ate + 6, inn));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 150, top: 1236, width: 300, display: "flex", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * -14}deg)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: parado ? COR.creme : COR.vibrante, color: COR.tinta, borderRadius: 50, padding: "12px 30px 15px 24px", fontFamily: F.corpo, fontWeight: 800, fontSize: 40, boxShadow: "0 14px 34px rgba(8,21,15,.38)" }}>
        <svg width="30" height="32" viewBox="0 0 30 32">{parado ? <path d="M3 2H11V30H3ZM19 2H27V30H19Z" fill={COR.tinta} /> : <path d="M3 1L29 16L3 31Z" fill={COR.tinta} />}</svg>{texto}
      </div>
    </div>
  );
};

export const Ato1: React.FC<{ flyerPng: string | null }> = ({ flyerPng }) => {
  const f = useF();
  if (f > 432) return null;
  const vivo = pr(f, 119, 136, out);
  const t = Math.max(0, f - 119);
  // pose do conjunto celular+flyer
  const fl = Math.sin(f * 0.05);
  let g = seq(f, P(60, 620, -200, 34, -46, 10, 0.95), [[-7, P(0, -10, 0, 6, -17, 3, 0.95), 0.2, 0.68], [62, P(0, -10, 30, 3, 13, -2, 0.95), 0.09, 0.85], [119, P(0, -6, 0, 8, -30, 5, 0.95), 0.17, 0.62]]);
  g = { ...g, y: g.y + fl * 7, ry: g.ry + fl * 2 };
  // toque no play: o celular afunda
  const toque = Math.exp(-(((f - 118) / 3.2) ** 2));
  g.z -= toque * 60;
  const cai = pr(f, 160, 194, inn);
  const cel = { ...g, x: g.x - cai * 320, y: g.y + cai * 260, z: g.z - cai * 1700, rz: g.rz - cai * 50, rx: g.rx + cai * 50 };
  const naTela = { ...g, s: g.s * (468 / 540) };
  const solto = P(0, 0, 60, -4 + Math.sin(f * 0.07) * 4, 20 * Math.sin((f - 168) * 0.062), Math.sin(f * 0.05) * 2, 0.93);
  let festa = mp(naTela, solto, mola(f, 148, 0.17, 0.62));
  const explode = mola(f, 146, 0.16, 0.6) * (1 - pr(f, 222, 246));

  // carrossel
  const L = P(-306, 14, -190, 0, 30, -3, 0.66), R = P(306, 14, -190, 0, -30, 3, 0.66), C0 = P(0, 0, 40, 0, 0, 0, 0.74);
  const frente = P(0, -18, 110, 0, 0, 0, 0.84);
  const bL = P(-256, -10, 60, 0, 12, -3, 0.77), bR = P(256, -10, 60, 0, -12, 3, 0.77);
  festa = seq(f, festa, [[226, C0, 0.2, 0.7], [284, L, 0.24, 0.74], [328, { ...L, z: -320, s: 0.62 }, 0.24, 0.8], [364, bL, 0.24, 0.66]]);
  const promo = seq(f, P(0, 0, -260, 0, 0, 0, 0.6), [[238, L, 0.2, 0.62], [284, frente, 0.24, 0.7], [328, { ...R, z: -320, s: 0.62 }, 0.24, 0.8], [364, bR, 0.24, 0.66]]);
  const evento = seq(f, P(0, 0, -260, 0, 0, 0, 0.6), [[243, R, 0.2, 0.62], [328, frente, 0.24, 0.7], [364, P(0, -60, -420, 0, 0, 0, 0.8), 0.22, 0.8]]);
  // recolhe tudo num cartão só, que vira o disco da contagem
  const rec = pr(f, 402, 415, inn);
  const alvo = P(0, 0, 0, 0, 0, 0, 0.6);
  const F1 = { ...mp(festa, alvo, rec), ry: mix(festa.ry, 90, rec) }, F2 = { ...mp(promo, alvo, rec), ry: mix(promo.ry, 90, rec), z: mix(promo.z, -600, rec) }, F3 = { ...mp(evento, alvo, rec), ry: mix(evento.ry, 90, rec), z: mix(evento.z, -1100, rec) };

  const cremeR = pr(f, 226, 250, inOut) * 1250;
  // no "parado" (328-368), tudo congela
  const cong = clamp(f - 328, 0, 40); // frames congelados
  const tf = t - cong;
  const tb = f < 368 ? f - 198 - cong : Math.min(f - 238, 150);
  const ord = (p: Pose) => Math.round(p.z + 1000);
  const card = (p: Pose, el: React.ReactNode, k: string, sombra = 1, o = 1) => (
    <div key={k} style={{ position: "absolute", left: 0, top: 0, transform: css(p), transformStyle: "preserve-3d", opacity: o === 1 ? undefined : o }}>
      <div style={{ position: "absolute", left: -270, top: -480, width: 540, height: 960, transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: 10, transform: "translateZ(-14px)", boxShadow: `0 50px 90px 8px rgba(4,16,10,${0.5 * sombra})` }} />
        {el}
      </div>
    </div>
  );
  const mov = pr(f, 172, 184);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, #14503A 0%, ${COR.verde} 48%, ${COR.verdeFundo} 100%)` }} />
      <Pista f={f} cor="#1D5A40" o={0.55} />
      {/* tipografia gigante ao fundo */}
      {[0, 1, 2].map((i) => {
        const dir = i % 2 ? 1 : -1, y = 300 + i * 345;
        const sai = pr(f, 160 + i * 4, 182 + i * 4, inn), ent = mola(f, 170 + i * 5, 0.2, 0.75);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: y, width: 1080, height: 345, overflow: "hidden" }}>
            <Faixa y={0 - sai * 360} x={-700 + dir * f * 2.1} texto={i % 2 ? "PROMOÇÃO" : "EVENTO"} cor="#1C5B41" contorno={i === 1} />
            {f > 168 && <Faixa y={(1 - ent) * 360} x={-900 + dir * (f - 168) * 9} texto="MOVIMENTO" cor={i === 1 ? COR.vibrante : "#23704F"} contorno={i !== 1} />}
          </div>
        );
      })}
      {f > 224 && <div style={{ position: "absolute", inset: 0, clipPath: `circle(${cremeR}px at 540px 815px)`, background: `radial-gradient(circle at 50% 42%, #FFFaf0, ${COR.creme} 60%, #EADFC4)` }}><Pista f={f} cor="#E3D5B4" /></div>}
      {/* mundo 3D */}
      <div style={{ position: "absolute", left: 540, top: 812, width: 0, height: 0, perspective: 1900, transformStyle: "flat" }}>
        <div style={{ position: "absolute", transformStyle: "preserve-3d" }}>
          {f < 196 && <div style={{ position: "absolute", transform: css(cel), transformStyle: "preserve-3d" }}><Celular f={f} /></div>}
          {f > 236 && [{ k: "e", p: F3, el: <Evento />, }, { k: "p", p: F2, el: <Promo t={tb} on={1} z={0} /> }].sort((a, b) => ord(a.p) - ord(b.p)).map((c) => card(c.p, c.el, c.k, 0.8))}
          {card(F1, flyerPng && f < 240 ? <Img src={flyerPng} style={{ width: 540, height: 960, objectFit: "cover" }} /> : <Festa t={tf} on={vivo} z={explode} />, "f", pr(f, 148, 170) * 0.9)}
          {/* reflexo no vidro, só enquanto está parado */}
          {f < 122 && <div style={{ position: "absolute", transform: css(naTela) }}><div style={{ position: "absolute", left: -270, top: -480, width: 540, height: 960, transform: "translateZ(3px)", background: `linear-gradient(115deg,transparent ${mix(-30, 100, pr(f, 8, 70, inOut))}%,rgba(255,255,255,.34) ${mix(-15, 115, pr(f, 8, 70, inOut))}%,transparent ${mix(0, 130, pr(f, 8, 70, inOut))}%)` }} /></div>}
          {f > 88 && f < 134 && <div style={{ position: "absolute", transform: css({ ...naTela, z: naTela.z + 60 }) }}>
            <div style={{ position: "absolute", left: -90, top: -90, width: 180, height: 180, borderRadius: 90, background: COR.vibrante, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mola(f, 90, 0.36, 0.5) * (1 - toque * 0.28) * (1 - pr(f, 121, 130, inn))})`, boxShadow: "0 16px 50px rgba(0,0,0,.45)" }}><svg width="76" height="84" viewBox="0 0 76 84" style={{ marginLeft: 14 }}><path d="M4 8C4 2 8 1 13 4L70 38C74 41 74 44 70 47L13 80C8 83 4 81 4 76Z" fill={COR.tinta} /></svg></div>
            {[0, 5].map((d) => { const r = pr(f, 119 + d, 134 + d, out); return <div key={d} style={{ position: "absolute", left: -330 * r, top: -330 * r, width: 660 * r, height: 660 * r, borderRadius: "50%", border: `${14 * (1 - r)}px solid ${COR.creme}`, boxSizing: "border-box", opacity: r > 0 ? 1 - r : 0 }} />; })}
          </div>}
        </div>
      </div>
      {/* confete na saída da tela */}
      {f > 148 && f < 236 && <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 46 }, (_, i) => {
          const a = rnd("ca" + i, 0, TAU), v = rnd("cv" + i, 12, 34), k = f - 150 - rnd("cd" + i, 0, 5);
          if (k < 0) return null;
          const dd = v * (1 - Math.exp(-k * 0.05)) * 20, x = 540 + Math.cos(a) * dd * 0.8, y = 800 + Math.sin(a) * dd + k * k * 0.055, o = clamp((74 - k) / 14);
          return <g key={i} transform={`translate(${x} ${y}) rotate(${k * rnd("cr" + i, -14, 14)}) scale(${o} ${o * Math.cos(k * 0.24 + i)})`}>{i % 3 ? <rect x="-13" y="-7" width="26" height="14" rx="3" fill={["#FFB422", "#FF4E7E", "#F7EFDD", "#2FC38A"][i % 4]} /> : <circle r="9" fill={["#FFB422", "#FF4E7E", "#F7EFDD", "#2FC38A"][i % 4]} />}</g>;
        })}
      </svg>}
      <Etiqueta f={f} de={292} ate={326} x={540} texto="animado" />
      <Etiqueta f={f} de={336} ate={362} x={540} texto="parado" parado />
      <Etiqueta f={f} de={373} ate={400} x={274} texto="animado" />
      <Etiqueta f={f} de={377} ate={400} x={806} texto="animado" />
    </div>
  );
};
void lin;
