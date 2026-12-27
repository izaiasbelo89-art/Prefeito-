import React from "react";
import { COR } from "./config";
import { F } from "./fonts";
import { clamp, inn, inOut, Letras, mix, mola, out, pr, rnd, TAU, useF } from "./lib";

const TERRA = "#D9552B", ROSA = "#F7A6A0", VERDE = "#1F6B47";

/** Marca inventada: Flor do Cacto. viewBox 400 */
const Marca: React.FC<{ tr: number; fill: number; flor?: number; cor?: string }> = ({ tr, fill, flor = 1, cor = COR.verde }) => {
  const st = (d0: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - clamp(tr * 1.6 - d0), stroke: cor, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, opacity: clamp(tr * 1.6 - d0) > 0 ? 1 : 0 });
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <circle cx="200" cy="200" r={186 * fill} fill={COR.creme} />
      <circle cx="200" cy="200" r="186" fill="none" {...st(0)} transform="rotate(-90 200 200)" />
      <path d="M78 292H322" fill="none" {...st(0.15)} />
      <path d="M170 292V136C170 96 230 96 230 136V292Z" fill={VERDE} fillOpacity={fill} {...st(0.2)} />
      <path d="M170 238H142C120 238 110 226 110 206V182C110 158 142 158 142 182V200C142 206 146 208 150 208H170" fill={VERDE} fillOpacity={fill} {...st(0.35)} />
      <path d="M230 218H262C284 218 294 206 294 186V166C294 142 262 142 262 166V180C262 186 258 188 254 188H230" fill={VERDE} fillOpacity={fill} {...st(0.42)} />
      <g stroke={COR.creme} strokeWidth="5" strokeLinecap="round" opacity={fill}><path d="M190 140V150M210 164V174M190 190V200M210 216V226M190 242V252M210 264V274" /></g>
      <g transform={`translate(200 100) scale(${flor}) rotate(${(1 - flor) * -120})`}>{[-72, -36, 0, 36, 72].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 4C-18 -12 -15 -40 0 -48C15 -40 18 -12 0 4Z" fill={TERRA} stroke={cor} strokeWidth="5" strokeLinejoin="round" />)}</g>
    </svg>
  );
};

const Vaso: React.FC<{ f: number; de: number; x: number; y: number; s: number; tipo: number }> = ({ f, de, x, y, s, tipo }) => {
  const p = mola(f, de, 0.34, 0.45), q = mola(f, de + 5, 0.3, 0.42), b = Math.sin(f * 0.2 + tipo * 2) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${b * q}) scale(${0.4 + q * 0.6} ${Math.max(0, q)}) `}>
        {tipo === 0 && <><rect x="-44" y="-330" width="88" height="240" rx="44" fill={VERDE} /><path d="M-40 -170H-84C-104 -170 -112 -182 -112 -200V-232" stroke={VERDE} strokeWidth="46" fill="none" strokeLinecap="round" /><path d="M40 -200H80C98 -200 106 -212 106 -228V-262" stroke={VERDE} strokeWidth="46" fill="none" strokeLinecap="round" /></>}
        {tipo === 1 && <><circle cy="-168" r="92" fill="#2C8A5D" />{[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M${x * 0.4} -258Q${x * 1.7} -168 ${x * 0.4} -80`} stroke="#1F6B47" strokeWidth="6" fill="none" />)}</>}
        {tipo === 2 && [-62, -36, -12, 12, 36, 62].map((a) => <path key={a} transform={`translate(0 -90) rotate(${a})`} d="M-20 0C-26 -80 -14 -160 0 -190C14 -160 26 -80 20 0Z" fill={a % 36 ? "#2C8A5D" : "#3DA873"} />)}
        {tipo < 2 && <g transform={`translate(0 ${tipo ? -262 : -332}) scale(${mola(f, de + 13, 0.34, 0.4)})`}>{[-72, -36, 0, 36, 72].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 6C-26 -16 -22 -58 0 -68C22 -58 26 -16 0 6Z" fill={tipo ? "#FFB422" : "#FF5E7A"} />)}</g>}
      </g>
      <g transform={`scale(${p})`}><path d="M-78 -92H78L60 40C58 52 50 58 40 58H-40C-50 58 -58 52 -60 40Z" fill={COR.creme} /><rect x="-90" y="-112" width="180" height="42" rx="12" fill="#FFFaf0" /><path d="M-66 -30L-44 -8L-22 -30L0 -8L22 -30L44 -8L66 -30" stroke={TERRA} strokeWidth="9" fill="none" /></g>
    </g>
  );
};

export const Ato3: React.FC = () => {
  const f = useF();
  if (f < 604 || f > 776) return null;
  const tr = pr(f, 601, 625, (t) => t), fill = mola(f, 618, 0.3, 0.6), flor = mola(f, 621, 0.32, 0.42);
  // marca → lacre do envelope
  const v = mola(f, 646, 0.26, 0.72);
  const ENV = { w: 800, h: 520 }; // envelope
  const eY = 1500 + 0;
  const sobe = mola(f, 646, 0.22, 0.72);
  const some = pr(f, 698, 712, inn);
  const envCy = mix(eY + 500, 910, sobe);
  const aba = pr(f, 662, 676, inOut); // 0 fechada, 1 aberta
  const mS = mix(520, 150, v), mY = mix(640, envCy - ENV.h / 2 + 292, v);
  // cartão → post
  const tira = mola(f, 674, 0.24, 0.72);
  const m = mola(f, 700, 0.24, 0.72);
  const pap = pr(f, 742, 758, inOut); // post → papel
  const cw = mix(mix(690, 800, m), 830, pap), ch = mix(mix(560, 980, m), 1000, pap);
  const cY = mix(mix(envCy + 10, 640, tira), mix(832, 815, pap), m);
  const cor = pr(f, 702, 716, inOut);
  const cardS = f > 672;
  const card = cardS && (
    <div style={{ position: "absolute", left: 540 - cw / 2, top: cY - ch / 2, width: cw, height: ch, borderRadius: mix(mix(14, 34, m), 6, pap), overflow: "hidden", background: "#FFFaf0", transform: `rotate(${-3 * (1 - tira) * 0 - 2 * pap + Math.sin(f * 0.08) * 0.8 * m * (1 - pap)}deg)`, boxShadow: `0 ${24 * m + 6}px ${70 * m + 10}px rgba(70,30,0,.35)` }}>
      {/* convite */}
      <div style={{ position: "absolute", left: cw / 2 - 345, top: 0, width: 690, height: 560, textAlign: "center", color: COR.verde, opacity: 1 - pr(f, 712, 716) }}>
        <div style={{ position: "absolute", inset: 20, border: `3px solid ${TERRA}`, borderRadius: 8 }} />
        <div style={{ marginTop: 74, fontFamily: F.corpo, fontWeight: 700, fontSize: 32 }}>você está convidado para a</div>
        <Letras f={f} de={679} passo={0.7} texto="Inauguração" style={{ fontFamily: F.serif, fontSize: 104, lineHeight: 1.2, color: TERRA, marginTop: -8 }} />
        <div style={{ marginTop: 0, fontFamily: F.serif, fontSize: 52 }}>Flor do Cacto</div>
        <div style={{ marginTop: 12, fontFamily: F.corpo, fontWeight: 700, fontSize: 32 }}>sábado, às 16h</div>
      </div>
      {/* post */}
      {f > 700 && <div style={{ position: "absolute", inset: 0, clipPath: `circle(${cor * 760}px at 50% 45%)`, background: "#FFFaf0" }}>
        <div style={{ position: "absolute", left: 26, top: 18, width: 74, height: 74 }}><Marca tr={1} fill={1} /></div>
        <div style={{ position: "absolute", left: 118, top: 30, fontFamily: F.corpo, fontWeight: 800, fontSize: 34, color: COR.tinta }}>flor do cacto</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, height: 774, background: TERRA, overflow: "hidden" }}>
          <svg width={cw} height="774" viewBox={`${(800 - cw) / 2} 0 ${cw} 774`} style={{ position: "absolute", left: 0 }}>
            <g transform={`translate(400 470) rotate(${f * 0.8})`}><path d={Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, b = a + TAU / 28; return `M0 0L${Math.cos(a) * 900} ${Math.sin(a) * 900}L${Math.cos(b) * 900} ${Math.sin(b) * 900}Z`; }).join("")} fill="#E2683C" /></g>
            <circle cx="400" cy="480" r={250 * mola(f, 706, 0.26, 0.5)} fill={ROSA} />
            <path d="M-60 690C160 660 620 660 860 690V800H-60Z" fill="#8E2F14" />
            <Vaso f={f} de={714} x={400} y={668} s={0.98} tipo={0} /><Vaso f={f} de={710} x={168} y={690} s={0.84} tipo={1} /><Vaso f={f} de={718} x={636} y={690} s={0.86} tipo={2} />
          </svg>
          <Letras f={f} de={706} passo={0.8} texto="Muda nova" style={{ position: "absolute", left: 0, right: 0, top: 26, fontFamily: F.serif, fontSize: 136, lineHeight: 1.05, color: COR.creme }} />
          <Letras f={f} de={711} passo={0.8} texto="toda sexta" style={{ position: "absolute", left: 0, right: 0, top: 158, fontFamily: F.serif, fontSize: 82, lineHeight: 1.05, color: "#FFD98A" }} />
        </div>
        <svg style={{ position: "absolute", left: 30, top: 902 }} width="300" height="60" viewBox="0 0 300 60">
          <g transform={`translate(30 30) scale(${f < 726 ? 1 : 0.4 + 0.6 * mola(f, 726, 0.5, 0.32)})`}><path d="M0 24C-38 -4 -22 -28 -10 -26C-4 -26 0 -19 0 -19C0 -19 4 -26 10 -26C22 -28 38 -4 0 24Z" fill={f < 726 ? "none" : "#F0354B"} stroke={f < 726 ? COR.tinta : "#F0354B"} strokeWidth="4" /></g>
          <path d="M92 8H128C136 8 140 13 140 20V32C140 39 136 44 128 44H112L98 54V44H92C84 44 80 39 80 32V20C80 13 84 8 92 8Z" fill="none" stroke={COR.tinta} strokeWidth="4" strokeLinejoin="round" /><path d="M166 12L212 8L188 50L182 30Z" fill="none" stroke={COR.tinta} strokeWidth="4" strokeLinejoin="round" />
        </svg>
      </div>}
      {/* vira papel em branco */}
      {pap > 0 && <div style={{ position: "absolute", inset: 0, background: "#FBF5E6", clipPath: `polygon(0 0,${pap * 150}% 0,${pap * 150 - 50}% 100%,0 100%)` }} />}
    </div>
  );
  const env = sobe > 0 && some < 1;
  const eT = { position: "absolute" as const, left: 540 - ENV.w / 2, top: envCy - ENV.h / 2, width: ENV.w, height: ENV.h, transform: `translateY(${some * 40}px) scale(${1 - some * 0.7})`, transformOrigin: "50% 40%" };
  const abaEl = (
    <div style={{ ...eT, perspective: 1500 }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0", transform: `rotateX(${aba * 178}deg)`, transformStyle: "preserve-3d" }}>
        <svg width="800" height="520" style={{ position: "absolute", overflow: "visible" }}><path d="M6 0H794L424 306C408 318 392 318 376 306Z" fill={aba > 0.5 ? "#8E2F14" : "#E87A4C"} stroke="#B8431E" strokeWidth="3" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `radial-gradient(circle at 50% 42%,#FFC445,${COR.vibrante} 70%)` }}>
      <svg width="1080" height="1920" style={{ position: "absolute" }}><g transform={`translate(540 800) rotate(${f * 0.25})`} fill="none" stroke="#FFCB57" strokeWidth="42">{[340, 480, 620, 760, 900, 1040].map((r, i) => <circle key={r} r={r * mola(f, 600 + i * 2, 0.18, 0.7)} strokeDasharray={`${r * 0.9} ${r * 0.36}`} transform={`rotate(${i * 40 + f * (i % 2 ? 0.3 : -0.3)})`} />)}</g></svg>
      {/* respingos do logo */}
      <svg width="1080" height="1920" style={{ position: "absolute" }}>{Array.from({ length: 16 }, (_, i) => { const p = pr(f, 621, 640, out), a = (i / 16) * TAU; return p > 0 && p < 1 ? <line key={i} x1={540 + Math.cos(a) * (290 + p * 60)} y1={640 + Math.sin(a) * (290 + p * 60)} x2={540 + Math.cos(a) * (300 + p * 110)} y2={640 + Math.sin(a) * (300 + p * 110)} stroke={i % 2 ? COR.verde : TERRA} strokeWidth={14 * (1 - p)} strokeLinecap="round" /> : null; })}</svg>
      <div style={{ position: "absolute", left: 0, top: 960, width: 1080 }}>
        <Letras f={f} de={607} ate={643} passo={0.9} texto="Flor do Cacto" style={{ fontFamily: F.serif, fontSize: 158, color: COR.verde, lineHeight: 1.1 }} />
        <Letras f={f} de={613} ate={643} passo={0.5} texto="plantas e presentes" style={{ fontFamily: F.corpo, fontWeight: 700, fontSize: 46, color: COR.verde, lineHeight: 1.2, marginTop: 6 }} />
      </div>
      {env && <div style={eT}><div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "#A83A1A", boxShadow: "0 40px 80px rgba(90,40,0,.4)" }} /></div>}
      {env && aba > 0.5 && abaEl}
      {f < 706 && card}
      {env && <div style={eT}><svg width="800" height="520" style={{ position: "absolute" }}><path d="M0 16V504C0 513 7 520 16 520H784C793 520 800 513 800 504V16L424 296C408 308 392 308 376 296Z" fill="#D9552B" /><path d="M4 512L340 262M796 512L460 262" stroke="#B8431E" strokeWidth="3" /></svg></div>}
      {env && aba <= 0.5 && abaEl}
      {f >= 706 && card}
      {f < 674 && <div style={{ position: "absolute", left: 540 - mS / 2, top: mY - mS / 2, width: mS, height: mS, transform: `rotate(${(1 - v) * 0 + v * -360}deg) scale(${1 - pr(f, 660, 668, inn)})`, filter: v > 0.3 ? "drop-shadow(0 6px 8px rgba(80,30,0,.4))" : undefined }}><Marca tr={tr} fill={clamp(fill, 0, 1.1)} flor={flor} /></div>}
    </div>
  );
};
void rnd;
