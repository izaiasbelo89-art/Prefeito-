import React from "react";
import { F } from "./fonts";
import { Abs, clamp, inn, mola, rnd, TAU } from "./lib";

/** Flyers inventados, 540x960. on: 0 parado, 1 animado · t: tempo da animação · z: camadas separadas em 3D */
export type FlyerProps = { t: number; on: number; z?: number };
const W = 540, H = 960;
const Camada: React.FC<{ z: number; children: React.ReactNode; tr?: string; o?: string }> = ({ z, children, tr = "", o }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translateZ(${z}px) ${tr}`, transformOrigin: o, transformStyle: "preserve-3d" }}>{children}</div>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);
const raios = (n: number, r: number, k = 0.5) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, b = a + (TAU / n) * k; return `M0 0L${Math.cos(a) * r} ${Math.sin(a) * r}L${Math.cos(b) * r} ${Math.sin(b) * r}Z`; }).join("");

const Palma: React.FC<{ x: number; y: number; r: number; s: number; cor: string; veio: string }> = ({ x, y, r, s, cor, veio }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {Array.from({ length: 11 }, (_, i) => {
      const px = 30 + i * 27, py = -Math.sin((i / 11) * 2.4) * 34, L = 135 * Math.sin(((i + 2.5) / 13.5) * Math.PI) + 22;
      return [-1, 1].map((sd) => <path key={i + "" + sd} transform={`translate(${px} ${py}) rotate(${sd * (66 - i * 4)})`} d={`M0 0C${L * 0.3} ${-15} ${L * 0.75} ${-11} ${L} 0C${L * 0.75} ${9} ${L * 0.3} ${11} 0 0Z`} fill={cor} />);
    })}
    <path d="M0 0C90 -36 200 -44 330 -14" stroke={veio} strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
);
const Flor: React.FC<{ x: number; y: number; s: number; r: number; cor: string }> = ({ x, y, s, r, cor }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-40 -30 -38 -84 0 -88C38 -84 40 -30 0 0Z" fill={cor} />)}
    {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -14V-52" stroke="#A3123F" strokeWidth="5" strokeLinecap="round" />)}
    <circle r="15" fill="#FFD84D" />
  </g>
);

export const Festa: React.FC<FlyerProps> = ({ t, on, z = 0 }) => {
  const s = (v: number, p = 0) => Math.sin(t * v + p) * on;
  const onda = (y: number, a: number, ph: number) => {
    let q = `M-20 ${H}L-20 ${y}`;
    for (let x = -20; x <= 560; x += 20) q += `L${x} ${(y + Math.sin(x * 0.024 + ph + t * 0.13 * on) * a).toFixed(1)}`;
    return q + `L560 ${H}Z`;
  };
  return (
    <div style={{ position: "absolute", width: W, height: H, transformStyle: "preserve-3d" }}>
      <Camada z={0}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(#2A0B4F 0%,#7A1272 34%,#E62E6B 62%,#FF7A3C 100%)" }}>
          <Svg>
            <g transform={`translate(270 430) rotate(${t * 0.5 * on})`} opacity=".2"><path d={raios(18, 900)} fill="#FFB65C" /></g>
            {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rnd("sx" + i, 10, 530)} cy={rnd("sy" + i, 10, 330)} r={rnd("sr" + i, 1.2, 3.4)} fill="#FFE9C2" opacity={0.75 + 0.25 * s(0.3, i)} />)}
          </Svg>
        </div>
      </Camada>
      <Camada z={z * 60} tr={`translateY(${s(0.1) * 9}px)`}>
        <Svg>
          <defs>
            <linearGradient id="fsol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE15A" /><stop offset="1" stopColor="#FF6A3A" /></linearGradient>
            <mask id="flist"><rect width="540" height="960" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x="0" width="540" y={492 + i * 32 + ((t * 0.7 * on) % 32)} height={5 + i * 4} fill="#000" />)}</mask>
          </defs>
          <g mask="url(#flist)"><circle cx="270" cy="450" r="196" fill="url(#fsol)" /></g>
        </Svg>
      </Camada>
      <Camada z={z * 35}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}><Svg>
          <path d={onda(652, 9, 0)} fill="#B3185F" /><path d={onda(696, 12, 2)} fill="#7C1267" /><path d={onda(748, 12, 4)} fill="#4B0E58" /><path d={onda(806, 9, 1)} fill="#2A0B45" />
        </Svg></div>
      </Camada>
      <Camada z={z * 120}><div style={{ position: "absolute", inset: 0, overflow: z > 0.02 ? "visible" : "hidden" }}><Svg>
        <Palma x={-34} y={196} r={-16 + s(0.13) * 7} s={0.82} cor="#0C7A5A" veio="#075540" />
        <Palma x={-46} y={250} r={30 + s(0.15, 1) * 7} s={0.7} cor="#12A06F" veio="#0A6B4B" />
        <Palma x={576} y={180} r={196 + s(0.14, 2) * 7} s={0.8} cor="#0C7A5A" veio="#075540" />
        <Palma x={586} y={250} r={150 + s(0.12, 3) * 7} s={0.7} cor="#12A06F" veio="#0A6B4B" />
        <Palma x={-30} y={890} r={-34 + s(0.12, 4) * 5} s={0.72} cor="#0A6048" veio="#053E2E" />
        <Palma x={570} y={890} r={214 + s(0.12, 5) * 5} s={0.72} cor="#0A6048" veio="#053E2E" />
        <Flor x={62} y={676} s={0.74} r={t * 1.1 * on} cor="#FF4E7E" />
        <Flor x={486} y={640} s={0.6} r={-t * 1.3 * on + 20} cor="#FFF0D2" />
      </Svg></div></Camada>
      <Camada z={z * 200}>
        <div style={{ position: "absolute", top: 60, width: W, textAlign: "center", fontFamily: F.corpo, fontWeight: 800, fontSize: 27, letterSpacing: ".2em", color: "#FFE9C2" }}>QUINTAL DA MARÉ</div>
        {["Noite", "Tropical"].map((p, l) => (
          <div key={p} style={{ position: "absolute", top: 348 + l * 108, width: W, display: "flex", justifyContent: "center", fontFamily: F.shrik, fontSize: l ? 106 : 124, lineHeight: 1, color: "#FFF6E0", textShadow: "0 5px 0 #A3123F,0 10px 0 #5B0F55" }}>
            {[...p].map((c, i) => <span key={i} style={{ display: "inline-block", transform: `translateY(${s(0.24, -i * 0.6 - l) * 11}px) rotate(${s(0.24, -i * 0.6 - l + 1) * 3}deg)` }}>{c}</span>)}
          </div>
        ))}
      </Camada>
      <Camada z={z * 150} tr={`scale(${1 + Math.max(0, s(0.42)) * 0.05})`} o="270px 770px">
        <div style={{ position: "absolute", top: 738, left: 120, width: 300, textAlign: "center", background: "#FFD84D", color: "#4B0E58", borderRadius: 50, fontFamily: F.corpo, fontWeight: 800, fontSize: 34, padding: "9px 0 12px" }}>sábado, 22h</div>
        <div style={{ position: "absolute", top: 834, width: W, textAlign: "center", color: "#FFF6E0", fontFamily: F.corpo, fontWeight: 700, fontSize: 29, lineHeight: 1.25 }}>DJ Caju<br />Banda Maresia</div>
      </Camada>
    </div>
  );
};

export const Promo: React.FC<FlyerProps> = ({ t, on, z = 0 }) => {
  // ingredientes caem e quicam em ciclo
  const ciclo = t % 84;
  const cai = (i: number) => (on ? (Math.abs(1 - mola(ciclo, i * 3, 0.38, 0.5)) * -760 - inn(clamp((ciclo - 68 - (6 - i) * 1.2) / 9)) * 760) * on : 0);
  const g = (i: number, el: React.ReactNode) => <g transform={`translate(0 ${cai(i)})`}>{el}</g>;
  const sq = on * Math.sin(t * 0.36) * 0.018;
  return (
    <div style={{ position: "absolute", width: W, height: H, transformStyle: "preserve-3d" }}>
      <Camada z={0}><div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#E3271C" }}><Svg>
        <g transform={`translate(270 590) rotate(${t * 0.7 * on})`}><path d={raios(16, 1000)} fill="#F2402B" /></g>
        <circle cx="270" cy="590" r={236 + sq * 500} fill="#FFC42E" />
        <circle cx="270" cy="590" r={258 + sq * 700} fill="none" stroke="#FFC42E" strokeWidth="5" strokeDasharray="3 17" strokeLinecap="round" />
      </Svg></div></Camada>
      <Camada z={z * 90}><div style={{ position: "absolute", inset: 0, overflow: "hidden" }}><Svg>
        <g transform={`translate(270 742) scale(${1 + sq} ${1 - sq}) translate(-270 -742)`}>
          <ellipse cx="270" cy="752" rx="190" ry="15" fill="#C98A12" />
          {g(0, <path d="M92 690H448V712C448 738 428 748 404 748H136C112 748 92 738 92 712Z" fill="#E08A33" />)}
          {g(1, <rect x="82" y="650" width="376" height="46" rx="23" fill="#5A2614" />)}
          {g(2, <path d="M84 640H456L420 668L392 646L352 682L306 646L250 676L204 646L150 672Z" fill="#FFD23D" />)}
          {g(3, <><rect x="100" y="616" width="160" height="27" rx="13" fill="#D9341F" /><rect x="278" y="616" width="164" height="27" rx="13" fill="#D9341F" /></>)}
          {g(4, <rect x="82" y="574" width="376" height="46" rx="23" fill="#6B2E18" />)}
          {g(5, <path d="M70 572C88 548 104 588 128 570C152 550 168 592 194 572C218 552 238 592 264 572C290 552 306 592 332 572C356 552 374 592 400 572C424 552 448 588 470 566L462 552H78Z" fill="#5DB534" />)}
          {g(6, <><path d="M88 552C84 446 170 420 270 420C370 420 456 446 452 552C452 558 446 562 440 562H100C94 562 88 558 88 552Z" fill="#F0A045" /><path d="M118 510C124 460 176 442 226 440" stroke="#FFCB82" strokeWidth="13" fill="none" strokeLinecap="round" />
            {[[200, 470, -20], [262, 452, 10], [322, 474, 24], [380, 494, 30], [246, 500, -8], [308, 520, 12]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="11" ry="6" transform={`rotate(${r} ${x} ${y})`} fill="#FFF1D0" />)}</>)}
        </g>
      </Svg></div></Camada>
      <Camada z={z * 150}>
        <div style={{ position: "absolute", top: 58, width: W, textAlign: "center", fontFamily: F.titan, fontSize: 50, color: "#FFF3DC" }}>Semana do</div>
        <div style={{ position: "absolute", top: 112, width: W, display: "flex", justifyContent: "center", fontFamily: F.titan, fontSize: 126, lineHeight: 1.15, color: "#FFC42E", textShadow: "0 9px 0 #8E1009" }}>
          {[..."Burger"].map((c, i) => <span key={i} style={{ display: "inline-block", transform: `translateY(${-Math.max(0, Math.sin(t * 0.3 - i * 0.55)) * 20 * on}px)` }}>{c}</span>)}
        </div>
      </Camada>
      <Camada z={z * 200} tr={`rotate(${-10 + on * Math.sin(t * 0.3) * 6}deg)`} o="436px 372px"><Svg>
        <path transform={`translate(432 368) rotate(${t * on})`} d={Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 72 : 86, a = (i / 28) * TAU; return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join("") + "Z"} fill="#FFF3DC" />
        <text x="432" y="370" textAnchor="middle" fontFamily={F.titan} fontSize="37" fill="#E3271C">2 por 1</text>
      </Svg></Camada>
      <Camada z={z * 100}>
        <div style={{ position: "absolute", top: 836, width: W, textAlign: "center", fontFamily: F.titan, fontSize: 40, color: "#FFF3DC" }}>só até domingo</div>
        <div style={{ position: "absolute", top: 890, width: W, textAlign: "center", fontFamily: F.corpo, fontWeight: 700, fontSize: 26, color: "#FFD9A8" }}>Lanchonete Faísca</div>
      </Camada>
    </div>
  );
};

/** Este fica sempre parado, de propósito. */
export const Evento: React.FC = () => {
  const N = "#13233F", C = "#F6EAD2", V = "#F1552E", T = "#1C8C87", M = "#F2B632", q = 135;
  const tl = (c: number, r: number, bg: string, el: React.ReactNode) => <g key={c + "-" + r} transform={`translate(${c * q} ${r * q})`}><rect width={q + 0.6} height={q + 0.6} fill={bg} />{el}</g>;
  const quarto = (cor: string, cx: number, cy: number) => <path d={`M${cx} ${cy}L${cx ? 0 : q} ${cy}A${q} ${q} 0 0 ${cx === cy ? 1 : 0} ${cx} ${cy ? 0 : q}Z`} fill={cor} />;
  const arcos = (a: string, b: string, cx: number, cy: number) => <><clipPath id={`cl${cx}${cy}`}><rect width={q} height={q} /></clipPath><g clipPath={`url(#cl${cx}${cy})`}>{[135, 101, 67, 33].map((r, i) => <circle key={r} cx={cx} cy={cy} r={r} fill={i % 2 ? b : a} />)}</g></>;
  const teclas = <>{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 33.75 + 1.5} width="30.75" height={q} fill={C} />)}{[0, 1, 2].map((i) => <rect key={i} x={i * 33.75 + 23} width="21" height="82" fill={N} />)}</>;
  return (
    <div style={{ position: "absolute", width: W, height: H, background: C, overflow: "hidden", color: N }}>
      <Svg>
        {tl(0, 0, V, quarto(C, 0, 0))}{tl(1, 0, N, <circle cx={q / 2} cy={q / 2} r="50" fill={M} />)}{tl(2, 0, T, quarto(N, q, q))}{tl(3, 0, M, arcos(V, M, q, 0))}
        {tl(0, 1, N, teclas)}{tl(1, 1, M, quarto(V, q, q))}{tl(2, 1, C, arcos(N, C, 0, 0))}{tl(3, 1, V, quarto(N, 0, q))}
        {tl(0, 2, T, arcos(C, T, 0, q))}{tl(1, 2, C, <><circle cx={q / 2} cy={q / 2} r="58" fill={N} /><circle cx={q / 2} cy={q / 2} r="38" fill="none" stroke={C} strokeWidth="2" /><circle cx={q / 2} cy={q / 2} r="22" fill={V} /><circle cx={q / 2} cy={q / 2} r="5" fill={C} /></>)}{tl(2, 2, V, quarto(M, q, 0))}{tl(3, 2, N, teclas)}
        {tl(0, 3, M, quarto(N, 0, 0))}{tl(1, 3, V, quarto(C, q, 0))}{tl(2, 3, N, <circle cx={q / 2} cy={q / 2} r="50" fill={T} />)}{tl(3, 3, C, quarto(T, q, q))}
      </Svg>
      <div style={{ position: "absolute", left: 34, top: 560, fontFamily: F.archivo, fontSize: 166, lineHeight: 0.86, letterSpacing: "-.05em" }}>JAZZ</div>
      <div style={{ position: "absolute", left: 38, top: 708, fontFamily: F.archivo, fontSize: 66, letterSpacing: "-.03em", color: V }}>na praça</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 812, borderTop: `5px solid ${N}`, paddingTop: 14, display: "flex", justifyContent: "space-between", fontFamily: F.corpo, fontWeight: 700, fontSize: 29, lineHeight: 1.25 }}>
        <span>domingo<br />17h</span><span style={{ textAlign: "right" }}>Praça do Coreto<br />entrada livre</span>
      </div>
    </div>
  );
};
export { Abs };
