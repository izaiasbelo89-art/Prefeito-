import React from "react";
import { COR } from "./config";
import { F } from "./fonts";
import { clamp, inn, inOut, mix, mola, out, pr, rnd, TAU, useF } from "./lib";

const TELA = { x: 70, y: 372, w: 940, h: 560 };
const BOOM = 510;

/** Vídeo de abertura inventado, exibido no telão. 940x560 */
const Abertura: React.FC<{ f: number }> = ({ f }) => {
  const k = f - BOOM;
  const faixa = (y: number, a: number, v: number, cor: string, alt: number) => {
    let p = "";
    for (let x = 0; x <= 940; x += 20) p += `${x ? "L" : "M"}${x} ${(y + Math.sin(x * 0.0075 + k * v) * a + Math.sin(x * 0.017 - k * v * 1.4) * a * 0.4).toFixed(1)}`;
    for (let x = 940; x >= 0; x -= 20) p += `L${x} ${(y + alt + Math.sin(x * 0.009 + k * v * 1.2) * a * 0.7).toFixed(1)}`;
    return <path d={p + "Z"} fill={cor} />;
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 940, height: 560, background: "linear-gradient(#0A0B2E,#1B1457 60%,#3A1A78)", overflow: "hidden" }}>
      <svg width="940" height="560" style={{ position: "absolute" }}>
        {Array.from({ length: 50 }, (_, i) => { const a = rnd("ea" + i, 0, TAU), r = ((rnd("er" + i, 0, 600) + k * 7) % 600); return <circle key={i} cx={470 + Math.cos(a) * r} cy={250 + Math.sin(a) * r * 0.7} r={0.8 + r / 170} fill="#fff" opacity={0.85} />; })}
        <g style={{ mixBlendMode: "screen" }}>{faixa(120, 60, 0.07, "#15C8A0AA", 120)}{faixa(200, 70, 0.09, "#4B6BFF99", 110)}{faixa(290, 56, 0.06, "#FF3E9D99", 100)}</g>
        {Array.from({ length: 38 }, (_, i) => { const h = 16 + Math.abs(Math.sin(k * 0.21 + i * 0.9) * Math.sin(k * 0.13 + i * 0.35)) * 92; return <rect key={i} x={12 + i * 24.3} y={560 - h} width="16" height={h} rx="4" fill="#FFD25A" opacity=".92" />; })}
      </svg>
      <div style={{ position: "absolute", top: 98, width: 940, textAlign: "center", color: "#fff", fontFamily: F.corpo, fontWeight: 800, fontSize: 46, letterSpacing: `${mix(1.1, 0.42, pr(f, 516, 546, out))}em`, textIndent: ".42em", opacity: pr(f, 516, 530) }}>FESTIVAL</div>
      <div style={{ position: "absolute", top: 152, width: 940, display: "flex", justifyContent: "center", fontFamily: F.anton, fontSize: 252, lineHeight: 1.12, color: "#fff", textShadow: "0 0 50px #7C5CFFcc" }}>
        {[..."AURORA"].map((c, i) => { const p = mola(f, 516 + i * 2.6, 0.34, 0.5); return <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 330}px) scaleY(${1 + (1 - p) * 0.9}) translateY(${Math.sin(k * 0.16 - i * 0.7) * 5}px)` }}>{c}</span>; })}
      </div>
    </div>
  );
};

const Plateia: React.FC<{ f: number; y: number; n: number; r: number; cor: string; seed: string; braco: number }> = ({ f, y, n, r, cor, seed, braco }) => (
  <g fill={cor} stroke={cor}>
    {Array.from({ length: n }, (_, i) => {
      const x = (i + 0.5) * (1240 / n) - 80 + rnd(seed + i, -14, 14), pulo = Math.abs(Math.sin(f * 0.21 + rnd(seed + "p" + i, 0, 1.4))) * r * 0.36, yy = y + rnd(seed + "y" + i, -14, 16) - pulo;
      const m = Math.sin(f * 0.21 + i) * 9;
      return (
        <g key={i}>
          <circle cx={x} cy={yy} r={r} stroke="none" /><path d={`M${x - r * 1.9} ${yy + r * 5}C${x - r * 1.9} ${yy + r * 1.2} ${x + r * 1.9} ${yy + r * 1.2} ${x + r * 1.9} ${yy + r * 5}Z`} stroke="none" />
          {rnd(seed + "b" + i) < braco && <g strokeWidth={r * 0.52} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M${x - r * 1.4} ${yy + r * 2}L${x - r * 1.9} ${yy - r * 0.3}L${x - r * 1.5 + m} ${yy - r * 2.5}`} />{i % 2 === 0 && <path d={`M${x + r * 1.4} ${yy + r * 2}L${x + r * 1.9} ${yy - r * 0.3}L${x + r * 1.6 + m} ${yy - r * 2.5}`} />}</g>}
        </g>
      );
    })}
    <rect x="-100" y={y + r * 3} width="1280" height="900" stroke="none" />
  </g>
);

export const Ato2: React.FC = () => {
  const f = useF();
  if (f < 408 || f > 612) return null;
  // ---- disco ----
  const vira = pr(f, 415, 426, out);
  const morf = mola(f, 416, 0.3, 0.55);
  const n = f < 453 ? 0 : f < 481 ? 1 : 2; // 3, 2, 1
  const ini = [421, 453, 481][n];
  const soco = Math.exp(-Math.max(0, f - ini) * 0.22) * (f > 424 ? 1 : 0);
  const antec = pr(f, 500, BOOM, inn);
  const dw = mix(324, 640, morf), dh = mix(576, 640, morf);
  const est = [
    { bg: COR.vibrante, fg: COR.tinta }, { bg: COR.creme, fg: COR.verde }, { bg: "#F2542D", fg: COR.creme },
  ];
  const volta = clamp((f - ini) / 28);
  const abre = mola(f, BOOM, 0.27, 0.6);
  const boom = f >= BOOM;
  // ---- câmera entra no telão ----
  const zoom = pr(f, 583, 603, (t) => t ** 2.6);
  const S = mix(1 + pr(f, BOOM, 600, (t) => t) * 0.04, 3.75, zoom);
  const cy = TELA.y + TELA.h / 2;
  const cam = (k: number) => `translate(${0}px,${zoom * (960 - cy)}px) scale(${1 + (S - 1) * k})`;
  const org = `540px ${cy}px`;
  const amb = pr(f, 580, 597, inOut) * 620;
  const luz = pr(f, BOOM, 526, out);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: f < 432 ? `circle(${pr(f, 412, 430, inOut) * 1300}px at 540px 815px)` : undefined, background: "radial-gradient(circle at 50% 42%,#0E3C2A,#061A12 62%,#030D09)" }}>
      {/* anéis que saem do disco a cada batida */}
      {!boom && <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {[421, 453, 481].map((b, j) => [0, 6, 12].map((d) => { const r = pr(f, b + d, b + d + 32, out); return r > 0 && r < 1 ? <circle key={j + "" + d} cx="540" cy="815" r={320 + r * 700} fill="none" stroke={est[j].bg} strokeWidth={34 * (1 - r)} opacity={(1 - r) * 0.8} /> : null; }))}
      </svg>}
      {boom && <>
        <div style={{ position: "absolute", inset: 0, opacity: luz, transform: cam(0.55), transformOrigin: org }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 900px 620px at 540px 650px,#4A2FA6 0%,#1C1450 45%,#070A1C 100%)" }} />
          <svg width="1080" height="1920" style={{ position: "absolute", overflow: "visible" }}>
            <defs>{["#FFD25A", "#FF4FA0", "#38E0B8", "#7C8CFF"].map((c, i) => <linearGradient key={c} id={"lz" + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".85" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient>)}</defs>
            <g style={{ mixBlendMode: "screen" }}>{[60, 210, 380, 540, 700, 870, 1020].map((x, i) => <path key={x} transform={`translate(${x} 322) rotate(${Math.sin(f * 0.075 + i * 1.3) * 25 + (540 - x) * 0.018})`} d="M-9 0H9L96 1000H-96Z" fill={`url(#lz${i % 4})`} />)}</g>
          </svg>
        </div>
        {/* palco */}
        <div style={{ position: "absolute", inset: 0, transform: cam(0.92), transformOrigin: org, opacity: luz }}>
          <svg width="1080" height="1920" style={{ position: "absolute", overflow: "visible" }}>
            <g stroke="#39405F" strokeWidth="6" fill="none"><path d="M-20 318H1100M-20 350H1100" />{Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${i * 40 - 20} 350L${i * 40} 318L${i * 40 + 20} 350`} strokeWidth="4" />)}
              <path d="M22 350V1050M50 350V1050M1030 350V1050M1058 350V1050" />{Array.from({ length: 17 }, (_, i) => <path key={"l" + i} d={`M22 ${352 + i * 41}L50 ${372 + i * 41}L22 ${393 + i * 41}M1030 ${352 + i * 41}L1058 ${372 + i * 41}L1030 ${393 + i * 41}`} strokeWidth="4" />)}</g>
            {[60, 210, 380, 540, 700, 870, 1020].map((x, i) => <g key={x} transform={`translate(${x} 338)`}><rect x="-17" y="-4" width="34" height="26" rx="6" fill="#0C1024" /><circle cy="24" r="11" fill="#FFF7DC" opacity={0.7 + 0.3 * Math.sin(f * 0.3 + i)} /></g>)}
            <path d="M-40 1010H1120V2000H-40Z" fill="#0B0D22" /><path d="M-40 1010H1120" stroke="#FFD25A" strokeWidth="6" /><path d="M120 1010L190 960H890L960 1010Z" fill="#1A1C44" />
          </svg>
        </div>
      </>}
      {/* disco que vira telão */}
      <div style={{ position: "absolute", inset: 0, transform: boom ? cam(1) : undefined, transformOrigin: org, perspective: 1900, perspectiveOrigin: "540px 815px" }}>
        {!boom ? (
          <div style={{ position: "absolute", left: 540 - dw / 2, top: 815 - dh / 2, width: dw, height: dh, borderRadius: `${mix(0, 50, clamp(morf))}%`, overflow: "hidden", transform: `rotateY(${(1 - vira) * -90}deg) scale(${1 + soco * 0.13 - antec * 0.34}) rotate(${antec * Math.sin(f * 2.2) * 5}deg)`, background: est[Math.max(0, n - 1)].bg }}>
            <div style={{ position: "absolute", inset: 0, background: est[n].bg, clipPath: n ? `circle(${pr(f, ini - 1, ini + 9, out) * 75}% at 50% 50%)` : undefined }}>
              <div style={{ position: "absolute", inset: 0, background: `conic-gradient(rgba(8,21,15,.2) ${volta * 360}deg,transparent 0)` }} />
              <svg width={dw} height={dh} style={{ position: "absolute" }}><g stroke={est[n].fg} strokeWidth="4" fill="none" opacity=".4"><path d={`M${dw / 2} 0V${dh}M0 ${dh / 2}H${dw}`} /><circle cx={dw / 2} cy={dh / 2} r="282" /><circle cx={dw / 2} cy={dh / 2} r="250" /></g></svg>
            </div>
            {["3", "2", "1"].map((c, i) => {
              const e = mola(f, [421, 453, 481][i] - 1, 0.42, 0.55), s = i < 2 ? pr(f, [453, 481][i] - 3, [453, 481][i] + 5, inn) : 0;
              return e > 0 && s < 1 ? <div key={c} style={{ position: "absolute", left: 0, width: "100%", top: dh / 2 - 330, textAlign: "center", fontFamily: F.anton, fontSize: 500, lineHeight: "660px", color: est[i].fg, transform: `translateY(${(1 - e) * 640 - s * 660}px)` }}>{c}</div> : null;
            })}
          </div>
        ) : (() => {
          const w = mix(420, TELA.w, abre), h = mix(420, TELA.h, abre), y = mix(815, cy, abre);
          return (
            <div style={{ position: "absolute", left: 540 - w / 2, top: y - h / 2, width: w, height: h, borderRadius: mix(210, 12, clamp(abre)), overflow: "hidden", boxShadow: `0 0 0 10px #0A0C1E, 0 0 ${120}px 20px #7C5CFF88` }}>
              <div style={{ position: "absolute", left: "50%", top: "50%", width: 940, height: 560, transform: `translate(-50%,-50%) scale(${Math.max(w / 940, h / 560)})` }}>
                <Abertura f={f} />
                <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle,transparent 55%,rgba(0,0,10,.35) 60%) 0 0/8px 8px", opacity: 0.5 * (1 - zoom) }} />
                {amb > 0 && <div style={{ position: "absolute", inset: 0, background: COR.vibrante, clipPath: `circle(${amb}px at 50% 50%)` }} />}
              </div>
              <div style={{ position: "absolute", inset: 0, background: "#FFF4D6", opacity: 1 - pr(f, BOOM, 519, out) }} />
            </div>
          );
        })()}
      </div>
      {/* público na frente, com mais paralaxe */}
      {boom && <svg width="1080" height="1920" style={{ position: "absolute", overflow: "visible", transform: `translateY(${(1 - mola(f, BOOM + 2, 0.2, 0.75)) * 700}px) ${cam(1.25)}`, transformOrigin: org }}>
        <Plateia f={f} y={1130} n={17} r={25} cor="#2B2E78" seed="a" braco={0.6} /><Plateia f={f + 5} y={1215} n={12} r={35} cor="#171A4A" seed="b" braco={0.5} /><Plateia f={f + 9} y={1330} n={8} r={50} cor="#080A1C" seed="c" braco={0} />
      </svg>}
      {/* estilhaços */}
      {boom && f < 566 && <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {[0, 4].map((dl) => { const r = pr(f, BOOM + dl, BOOM + 22 + dl, out); return r < 1 ? <circle key={dl} cx="540" cy="815" r={200 + r * 900} fill="none" stroke={dl ? COR.vibrante : "#FFF4D6"} strokeWidth={90 * (1 - r)} /> : null; })}
        {Array.from({ length: 84 }, (_, i) => {
          const a = rnd("ba" + i, 0, TAU), v = rnd("bv" + i, 300, 1050), k = f - BOOM, dd = 160 + v * (1 - Math.exp(-k * 0.085)), o = clamp((52 - k) / 16), s = rnd("bs" + i, 9, 26);
          const c = ["#FFB422", "#F2542D", "#F7EFDD", "#38E0B8", "#FF4FA0"][i % 5];
          return <g key={i} transform={`translate(${540 + Math.cos(a) * dd} ${815 + Math.sin(a) * dd + k * k * 0.16}) rotate(${(a * 360) / TAU + k * rnd("bq" + i, -12, 12)}) scale(${o})`} fill={c}>{i % 3 === 0 ? <path d={`M${-s} ${s}L${s} ${s * 0.7}L0 ${-s}Z`} /> : i % 3 === 1 ? <rect x={-s * 1.4} y={-s * 0.3} width={s * 2.8} height={s * 0.6} rx={s * 0.3} /> : <circle r={s * 0.6} />}</g>;
        })}
      </svg>}
    </div>
  );
};
