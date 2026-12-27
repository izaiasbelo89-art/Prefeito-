import React from "react";
import { Img, staticFile } from "remotion";
import { Pista } from "./Ato1";
import { CONTATO, COR } from "./config";
import { F } from "./fonts";
import { clamp, inn, inOut, Letras, lin, mix, mola, out, pr, rnd, TAU, useF } from "./lib";
import { CORPO, crina, D_, Ouro, P_, pescoco } from "./Logo";
import { LOGO } from "./logoPaths";

const SOL = { x: 540, y: 740, r: 300 };
const BADGE = { x: 540, y: 492, r: 215 };
const HS = 1.62; // escala do cavalo na arte
const HX = 540 - 385 * HS, HY = 800 - 235 * HS;

const morro = (f: number, y: number, a: number, k: number, v: number, ph: number) => {
  let p = "M-40 1960";
  for (let x = -40; x <= 1120; x += 20) p += `L${x} ${(y + Math.sin((x + f * v) * k + ph) * a + Math.sin((x + f * v) * k * 2.3) * a * 0.25).toFixed(1)}`;
  return p + "L1120 1960Z";
};
const MORROS = [
  { y: 985, a: 46, k: 0.0062, v: 2.2, ph: 0.6, cor: "#2F9163" }, { y: 1080, a: 38, k: 0.0078, v: 4.4, ph: 2, cor: "#1D6E49" }, { y: 1190, a: 30, k: 0.0096, v: 7.5, ph: 4, cor: "#114B32" },
];

const Rascunho: React.FC<{ f: number }> = ({ f }) => {
  const risco = (d: string, a: number, b: number, k: string, w = 4, o = 0.9, extra: object = {}) => {
    const p = pr(f, a, b, lin);
    return p > 0 ? <path key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeWidth={w} opacity={o} {...extra} /> : null;
  };
  const nota = (x: number, y: number, t: string, a: number, r: number, s = 62) => <text key={t} x={x} y={y} transform={`rotate(${r} ${x} ${y})`} fontFamily={F.mao} fontWeight="700" fontSize={s} fill="#3B4A43" stroke="none" style={{ clipPath: `inset(-20% ${100 - pr(f, a, a + 12, lin) * 100}% -40% 0)` }}>{t}</text>;
  const circ = (r: number, dx: number, dy: number) => `M${SOL.x + dx} ${SOL.y - r + dy}A${r} ${r * 0.985} 0 1 1 ${SOL.x + dx - 1} ${SOL.y - r + dy}`;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      <g fill="none" stroke="#3B4A43" strokeLinecap="round" strokeLinejoin="round">
        {risco(`M150 ${SOL.y}H930`, 757, 764, "c1", 2, 0.3)}{risco(`M540 340V1290`, 759, 766, "c2", 2, 0.3)}
        {risco(circ(300, 0, 0), 758, 774, "s1", 5, 0.75)}{risco(circ(306, 5, -4), 762, 778, "s2", 3, 0.5)}
        {Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return risco(`M${540 + Math.cos(a) * 326} ${740 + Math.sin(a) * 326}L${540 + Math.cos(a) * (i % 2 ? 368 : 384)} ${740 + Math.sin(a) * (i % 2 ? 368 : 384)}`, 768 + i, 772 + i, "r" + i, 5, 0.7); })}
        {MORROS.map((m, i) => risco(morro(818, m.y, m.a, m.k, m.v, m.ph).replace("M-40 1960L", "M").replace("L1120 1960Z", ""), 768 + i * 4, 786 + i * 4, "m" + i, 4, 0.7))}
        {Array.from({ length: 16 }, (_, i) => risco(`M${170 + i * 48} ${1240 + (i % 3) * 14}l${8 + (i % 4) * 3} -46`, 786 + i * 0.8, 790 + i * 0.8, "g" + i, 4, 0.55))}
        <g transform={`translate(${HX} ${HY}) scale(${HS})`}>
          {risco(crina(818, 0), 768, 804, "h1", 3.2, 0.95)}{risco(pescoco(818, 0), 782, 802, "h2", 3.2, 0.95)}
          {risco(crina(818, 0), 774, 808, "h3", 1.5, 0.5, { transform: "translate(3 -2) rotate(.5)" })}
        </g>
        {nota(170, 392, "minha ideia:", 756, -3, 74)}
        {nota(684, 462, "sol gigante", 786, 4)}{risco("M800 486C808 512 790 540 762 556M762 556l6 -22M762 556l24 0", 794, 802, "a1", 4, 0.9)}
        {nota(166, 1000, "vento na crina!", 794, -5)}
      </g>
    </svg>
  );
};

const Lapis: React.FC<{ f: number }> = ({ f }) => {
  const c = LOGO.crina[0];
  const pt = (t: number): [number, number] => {
    if (t < 770) { const a = -Math.PI / 2 + pr(t, 758, 774, lin) * TAU; return [540 + Math.cos(a) * 300, 740 + Math.sin(a) * 300]; }
    const i = pr(t, 768, 804, lin) * (c.length - 1), a = Math.floor(i), b = Math.min(c.length - 1, a + 1);
    return [HX + mix(c[a][0], c[b][0], i - a) * HS, HY + mix(c[a][1], c[b][1], i - a) * HS];
  };
  // suaviza a troca de traço
  const A = [0, 1, 2, 3].map((k) => pt(f - k * 0.8)), x = A.reduce((s, q) => s + q[0], 0) / 4, y = A.reduce((s, q) => s + q[1], 0) / 4;
  const e = mola(f, 750, 0.3, 0.75), s = pr(f, 804, 818, inn);
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", overflow: "visible" }}>
      <g transform={`translate(${x + (1 - e) * 600 + s * 700} ${y + (1 - e) * 500 - s * 300}) rotate(${38 + Math.sin(f * 0.9) * 3})`}>
        <path d="M0 0L-22 -58H22Z" fill="#F0CFA0" /><path d="M0 0L-7 -19H7Z" fill="#26332D" />
        <rect x="-22" y="-330" width="44" height="273" fill={COR.vibrante} /><rect x="-22" y="-330" width="14" height="273" fill="#FFD069" /><rect x="8" y="-330" width="14" height="273" fill="#D98F0A" />
        <rect x="-22" y="-362" width="44" height="34" fill="#C9D2CC" /><rect x="-22" y="-404" width="44" height="44" rx="12" fill="#F2766B" />
      </g>
    </svg>
  );
};

export const Ato4: React.FC = () => {
  const f = useF();
  if (f < 742) return null;
  const fundo = pr(f, 742, 760, inOut) * 1300;
  const cor = pr(f, 814, 838, inOut);
  const exp = pr(f, 862, 886, inOut); // papel vira tela cheia
  const k = f - 820, vivo = mola(f, 818, 0.16, 0.8);
  // ida para o logo
  const go = mola(f, 902, 0.2, 0.74), g = clamp(go), desce = pr(f, 896, 920, inn);
  const pw = 830, ph = 1000;
  const L = mix(540 - pw / 2, -30, exp), T = mix(815 - ph / 2, -30, exp), Wd = mix(pw, 1140, exp), Hd = mix(ph, 1980, exp);
  const rot = mix(-2, 0, exp);
  const galope = Math.sin(k * 0.44) * 13 * vivo * (1 - g), arf = Math.sin(k * 0.44 + 1.1) * 2.6 * vivo * (1 - g);
  const bs = (BADGE.r * 2) / 740;
  const hs = mix(HS, bs, go), hx = mix(HX, BADGE.x - BADGE.r, go), hy = mix(HY, BADGE.y - BADGE.r, go);
  const amp = 15 * vivo * (1 - pr(f, 905, 938));
  const sr = mix(SOL.r * (1 + Math.sin(k * 0.22) * 0.018 * vivo), BADGE.r, go), sx = mix(SOL.x, BADGE.x, go), sy = mix(SOL.y, BADGE.y, go);
  const ouro = pr(f, 908, 928);
  const real = pr(f, 944, 954);
  const brilho = pr(f, 952, 978, inOut);
  const tem = [CONTATO.instagram && { t: CONTATO.instagram, i: 0 }, CONTATO.whatsapp && { t: CONTATO.whatsapp, i: 1 }].filter(Boolean) as { t: string; i: number }[];
  const msg = "Quero o meu flyer!";
  const dig = Math.floor(clamp((f - 978) / 22) * msg.length);
  const env = mola(f, 1006, 0.36, 0.5);

  const arte = (
    <div style={{ position: "absolute", left: -L, top: -T, width: 1080, height: 1920, transform: `rotate(${-rot}deg)`, transformOrigin: "540px 815px" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A2F20" /><stop offset=".42" stopColor="#1C6B49" /><stop offset=".6" stopColor="#5DB07A" /></linearGradient>
          <radialGradient id="placa" cx=".3" cy=".12" r="1"><stop offset="0" stopColor="#6b6b6b" /><stop offset=".3" stopColor="#1a1a1a" /><stop offset=".6" stopColor="#000" /></radialGradient>
          <Ouro id="ouro" />
        </defs>
        <rect x="-60" y="-60" width="1200" height="2040" fill="url(#ceu)" opacity={1 - pr(f, 902, 924)} />
        <g transform={`translate(${sx} ${sy}) rotate(${k * 0.5})`} opacity={0.32 * (1 - g)}><path d={Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, b = a + TAU / 32; return `M0 0L${Math.cos(a) * 1500} ${Math.sin(a) * 1500}L${Math.cos(b) * 1500} ${Math.sin(b) * 1500}Z`; }).join("")} fill="#FFC95A" /></g>
        <circle cx={sx} cy={sy} r={sr * 1.16} fill="#FFC95A" opacity={0.28 * (1 - g)} />
        <circle cx={sx} cy={sy} r={sr} fill={COR.vibrante} />
        <circle cx={sx} cy={sy} r={Math.max(0, sr * ouro)} fill="url(#placa)" />
        <circle cx={sx} cy={sy} r={sr - 8} fill="none" stroke="#666" strokeWidth="3" opacity={ouro} />
        {/* riscos de velocidade */}
        <g stroke="#FFF1CC" strokeWidth="7" strokeLinecap="round" opacity={(1 - g) * 0.9}>{Array.from({ length: 12 }, (_, i) => { const L2 = rnd("vl" + i, 90, 260), x = 1300 - ((k * rnd("vv" + i, 22, 40) + rnd("vx" + i, 0, 1700)) % 1700); return <line key={i} x1={x} x2={x + L2} y1={rnd("vy" + i, 400, 960)} y2={rnd("vy" + i, 400, 960)} strokeWidth={rnd("vw" + i, 3, 8)} opacity=".75" />; })}</g>
        <g transform={`translate(0 ${desce * 1000})`}><path d={morro(f, MORROS[0].y, MORROS[0].a, MORROS[0].k, MORROS[0].v, MORROS[0].ph)} fill={MORROS[0].cor} /></g>
        <g transform={`translate(${hx} ${hy + galope}) scale(${hs}) rotate(${arf} 380 250)`}>
          <path d={CORPO} fill="#0A2F20" opacity={1 - pr(f, 898, 908)} />
          <g fill={COR.creme}><path d={crina(f, amp)} /><path d={pescoco(f, amp)} /></g>
          <g fill="url(#ouro)" opacity={ouro}><path d={crina(f, amp)} /><path d={pescoco(f, amp)} /></g>
        </g>
        {[1, 2].map((i) => <g key={i} transform={`translate(0 ${desce * (1000 + i * 120)})`}>
          <path d={morro(f, MORROS[i].y, MORROS[i].a, MORROS[i].k, MORROS[i].v, MORROS[i].ph)} fill={MORROS[i].cor} />
          {i === 2 && <g stroke="#49B47E" strokeWidth="7" strokeLinecap="round" fill="none">{Array.from({ length: 34 }, (_, j) => { const x = 1160 - ((k * 7.5 + j * 38 + 4000) % 1292), m2 = MORROS[2], y = m2.y + Math.sin((1160 - (1160 - x) + f * m2.v) * m2.k + m2.ph) * m2.a + 18, h = rnd("gh" + j, 34, 74), b = Math.sin(k * 0.3 + j * 0.8) * 12 - 16; return <path key={j} d={`M${x} ${y}Q${x} ${y - h * 0.6} ${x + b} ${y - h}`} />; })}</g>}
        </g>)}
        {/* D e P se desenham */}
        {f > 912 && <g transform={`translate(${hx} ${hy}) scale(${hs})`}>
          {[D_, P_].map((p, i) => { const q = pr(f, 914 + i * 5, 934 + i * 5, inOut); return <g key={i}><path d={p} fill="url(#ouro)" fillRule="evenodd" opacity={pr(f, 928 + i * 4, 938 + i * 4)} /><path d={p} fill="none" stroke="#FFE08A" strokeWidth="4" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} opacity={q > 0 ? 1 - pr(f, 936, 946) : 0} /></g>; })}
        </g>}
      </svg>
      {/* logo original por cima, com brilho passando */}
      {real > 0 && <div style={{ position: "absolute", left: BADGE.x - BADGE.r, top: BADGE.y - BADGE.r, width: BADGE.r * 2, height: BADGE.r * 2, borderRadius: "50%", overflow: "hidden", opacity: real, transform: `scale(${1 + 0.05 * Math.sin(pr(f, 950, 970, lin) * Math.PI)})` }}>
        <Img src={staticFile("logo.png")} style={{ width: "100%", height: "100%", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg,transparent ${brilho * 140 - 35}%,rgba(255,250,225,.75) ${brilho * 140 - 20}%,transparent ${brilho * 140 - 5}%)`, mixBlendMode: "overlay" }} />
      </div>}
    </div>
  );

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: f < 762 ? `circle(${fundo}px at 540px 815px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 36%, #14503A 0%, ${COR.verde} 48%, ${COR.verdeFundo} 100%)` }} />
      <Pista f={f} cor="#1D5A40" o={0.55} />
      <div style={{ position: "absolute", left: L, top: T, width: Wd, height: Hd, transform: `rotate(${rot}deg)`, borderRadius: 6 * (1 - exp), overflow: "hidden", background: f > 896 ? undefined : "#FBF5E6", boxShadow: exp < 1 ? "0 40px 90px rgba(0,0,0,.45)" : undefined }}>
        {f < 842 && <div style={{ position: "absolute", left: -L, top: -T, width: 1080, height: 1920 }}><Rascunho f={f} /></div>}
        {f > 814 && <div style={{ position: "absolute", inset: 0, clipPath: cor < 1 ? `polygon(0 0,${cor * 140}% 0,${cor * 140 - 22}% 50%,${cor * 140 - 40}% 100%,0 100%)` : undefined }}>{arte}</div>}
      </div>
      {/* faísca na borda da cor */}
      {f > 814 && f < 846 && <svg width="1080" height="1920" style={{ position: "absolute" }}>{Array.from({ length: 30 }, (_, i) => { const y = rnd("fy" + i, 330, 1300), c0 = 125 + 830 * (cor * 1.4 - ((y - 315) / 1000) * 0.4), b = 818 + rnd("fb" + i, 0, 14), kk = f - b; if (kk < 0 || kk > 14) return null; return <circle key={i} cx={clamp(c0, 125, 955) + kk * rnd("fvx" + i, -3, 10)} cy={y + kk * rnd("fvy" + i, -9, 6)} r={rnd("fr" + i, 5, 15) * (1 - kk / 14)} fill={["#FFB422", "#F7EFDD", "#2F9163"][i % 3]} />; })}</svg>}
      {f < 820 && <Lapis f={f} />}
      {/* nome */}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 716, color: COR.creme, fontFamily: F.serif }}>
        <Letras f={f} de={922} passo={1.7} texto="Design" style={{ fontSize: 204, lineHeight: 0.98, letterSpacing: "-.02em" }} w={0.3} z={0.55} />
        <Letras f={f} de={932} passo={1.7} texto="no Prado" style={{ fontSize: 172, lineHeight: 1, letterSpacing: "-.02em", color: COR.vibrante }} w={0.3} z={0.55} />
      </div>
      {/* contatos (config.ts) ou simulação do direct */}
      {f > 955 && (tem.length ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: tem.length === 2 ? 1142 : 1180, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {tem.map((c, j) => { const p = mola(f, 962 + j * 7, 0.3, 0.6); return (
            <div key={j} style={{ display: "flex", alignItems: "center", gap: 18, height: tem.length === 2 ? 86 : 66, boxSizing: "border-box", padding: "0 34px 0 26px", borderRadius: 40, background: j ? "transparent" : COR.creme, border: `3px solid ${COR.creme}`, color: j ? COR.creme : COR.tinta, fontFamily: F.corpo, fontWeight: 800, fontSize: Math.min(tem.length === 2 ? 56 : 46, 1500 / c.t.length), transform: `translateX(${(1 - p) * (j ? 1000 : -1000)}px) scale(${tem.length === 1 ? 1.42 : 1})` }}>
              <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{c.i ? <><path d="M5 39L8 29A17 17 0 1 1 15 36Z" /><path d="M16 16C16 24 21 29 29 29L30 25L25 23L23 25C21 24 20 23 19 21L21 19L20 14Z" fill="currentColor" stroke="none" /></> : <><rect x="5" y="5" width="34" height="34" rx="10" /><circle cx="22" cy="22" r="8" /><circle cx="32" cy="12" r="1" /></>}</svg>{c.t}
            </div>); })}
        </div>
      ) : (() => { const p = mola(f, 960, 0.26, 0.62), foi = f >= 1005; return (
        <div style={{ position: "absolute", left: 130, top: 1226, width: 820, height: 104, transform: `translateY(${(1 - clamp(p, 0, 1.2)) * 60}px) scale(${mix(0.3, 1, p)})`, opacity: clamp(p * 3) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 60, border: `3px solid ${COR.creme}88`, background: "#071F15", boxSizing: "border-box" }} />
          {!foi && <div style={{ position: "absolute", left: 44, top: 0, lineHeight: "98px", fontFamily: F.corpo, fontWeight: 600, fontSize: 46, color: COR.creme, whiteSpace: "pre" }}>{dig ? msg.slice(0, dig) : <span style={{ opacity: 0.55 }}>Mensagem...</span>}{dig > 0 && <span style={{ color: COR.vibrante }}>|</span>}</div>}
          {foi && <div style={{ position: "absolute", left: 20, top: 12, height: 80, borderRadius: 50, background: COR.creme, color: COR.tinta, fontFamily: F.corpo, fontWeight: 800, fontSize: 44, lineHeight: "74px", padding: "0 36px", whiteSpace: "pre", transform: `scale(${mix(0.8, 1, env)})`, transformOrigin: "100% 50%" }}>{msg}</div>}
          <div style={{ position: "absolute", right: 10, top: 10, width: 84, height: 84, borderRadius: 50, background: COR.vibrante, transform: `scale(${1 - Math.exp(-(((f - 1004) / 2.6) ** 2)) * 0.25})` }}><svg width="84" height="84" viewBox="0 0 84 84" style={{ position: "absolute", transform: foi ? `translate(${(1 - env) * -34}px,${(1 - env) * 34}px)` : undefined }}><path d="M20 24L66 20L42 64L36 42Z M36 42L66 20" fill={COR.tinta} stroke={COR.vibrante} strokeWidth="3" strokeLinejoin="round" /></svg></div>
        </div>); })())}
    </div>
  );
};
void out;
