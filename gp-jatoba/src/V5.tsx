// Abertura v5: tipografia protagonista, corte diagonal como assinatura, vídeos reais escurecidos em câmera lenta
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {F, FPS, W, H} from './lib';
import BR from './brasao.json';
import MP from './mapa5.json';
import LEG from './legenda_linhas.json';
import {CORTES, VARRE, XADREZ, Varredura, Chegada as Xadrez, Acabamento, DURACAO_V3, FICHAS, ANI0, AD} from './V3';

export const DURACAO_V5 = DURACAO_V3;
// marca d'água: brasão fixo no canto superior direito
const MARCA = {w: 150, x: W - 46 - 150, y: 64};
export const f = (s: number) => Math.round(s * FPS);
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const NAVY = '#070d1c';
export const CREME = '#F3E7CF';
export const OURO = '#F2B632';
const SK = -11; // inclinação da letra
export const useT = () => useCurrentFrame() / FPS;

// mola: entra rápido, passa do ponto e assenta
export const mola = (t: number, at: number, cfg = {damping: 11, stiffness: 190, mass: 0.6}) =>
  spring({frame: Math.round((t - at) * FPS), fps: FPS, config: cfg});
const easeIO = Easing.bezier(0.65, 0, 0.35, 1);

export const letra = (size: number, cor = CREME, x: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: F.cond, fontWeight: 900, fontSize: size, lineHeight: 0.84, color: cor, whiteSpace: 'nowrap',
  textTransform: 'uppercase', letterSpacing: size * -0.005, textShadow: '0 10px 40px rgba(0,0,0,0.45)', ...x,
});

// fundo: vídeo real em tela cheia, escurecido ~50%, com leve aproximação contínua
export const Fundo: React.FC<{src: string; de: number; zoom?: [number, number]; dur?: number; y?: number}> = ({src, de, zoom = [1.04, 1.12], dur = 3, y = 0}) => {
  const t = useT();
  const k = Math.max(interpolate(t, [de, de + dur], zoom, cl), 1 + (2 * Math.abs(y)) / H + 0.01); // nunca deixa borda vazia
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Sequence from={f(de)} layout="none">
        <OffthreadVideo src={staticFile(`v5/${src}.mp4`)} muted style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `translateY(${y}px) scale(${k})`}} />
      </Sequence>
      <AbsoluteFill style={{background: 'rgba(7,13,28,0.5)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,13,28,0.35) 0%, rgba(7,13,28,0) 30%, rgba(7,13,28,0) 60%, rgba(7,13,28,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

// corte diagonal: a cena nova entra por uma máscara inclinada com fio dourado na borda
export const Corte: React.FC<{at: number; dur?: number; children: React.ReactNode; dir?: 1 | -1}> = ({at, dur = 0.28, children, dir = 1}) => {
  const t = useT();
  if (t < at) return null;
  const p = interpolate(t, [at, at + dur], [0, 1], {...cl, easing: Easing.bezier(0.7, 0, 0.2, 1)});
  const D = 700; // inclinação
  const x = -D + p * (W + 2 * D);
  const pts = dir === 1 ? `0 0, ${x + D}px 0, ${x}px ${H}px, 0 ${H}px` : `${W}px 0, ${W - x - D}px 0, ${W - x}px ${H}px, ${W}px ${H}px`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: p >= 1 ? undefined : `polygon(${pts})`}}>{children}</AbsoluteFill>
      {p < 1 ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {dir === 1 ? <line x1={x + D} y1={0} x2={x} y2={H} stroke={OURO} strokeWidth={10} /> : <line x1={W - x - D} y1={0} x2={W - x} y2={H} stroke={OURO} strokeWidth={10} />}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// texto que sobe de dentro de uma máscara
export const Sobe: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const t = useT();
  const p = mola(t, at, {damping: 13, stiffness: 200, mass: 0.6});
  if (t < at) return null;
  return (
    <div style={{overflow: 'hidden', paddingTop: 10, paddingBottom: 10, ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div>
    </div>
  );
};

// texto que bate (vem grande e trava)
export const Bate: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; de?: number}> = ({at, children, style, de = 2.2}) => {
  const t = useT();
  if (t < at) return null;
  const p = mola(t, at, {damping: 10, stiffness: 230, mass: 0.6});
  const op = interpolate(t, [at, at + 0.05], [0, 1], cl);
  return <div style={{transform: `scale(${de - (de - 1) * p})`, opacity: op, ...style}}>{children}</div>;
};

export const Inclina: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{transform: `skewX(${SK}deg)`, ...style}}>{children}</div>
);

// ---------- brasão desenhado em linha dourada ----------
const BrasaoLinha: React.FC<{t: number; w: number}> = ({t, w}) => {
  const s = w / BR.w;
  const draw = interpolate(t, [0.05, 0.62], [0, 1], {...cl, easing: easeIO});
  const fill = interpolate(t, [0.5, 0.72], [0, 1], cl);
  return (
    <div style={{position: 'relative', width: w, height: BR.h * s}}>
      <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{position: 'absolute', width: w, opacity: fill}} />
      <svg width={w} height={BR.h * s} viewBox={`0 0 ${BR.w} ${BR.h}`} style={{position: 'absolute', overflow: 'visible', opacity: 1 - fill * 0.85}}>
        {BR.ext.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={OURO} strokeWidth={i < BR.ext.length ? 9 : 5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, draw * 1.25 - (i % 5) * 0.06))} strokeLinejoin="round" />
        ))}
      </svg>
    </div>
  );
};

// ================= CENA 1: 0–2,6 =================
const Cena1: React.FC = () => {
  const t = useT();
  // brasão: desenha no centro (0–0,9), sobe e diminui na batida
  const sb = mola(t, 0.929, {damping: 14, stiffness: 160, mass: 0.7});
  const bw = 440 - (440 - MARCA.w) * sb;
  const y0 = 960 - (BR.h * (440 / BR.w)) / 2;
  const by = y0 + (MARCA.y - y0) * sb;
  const bx = (W / 2 - 220) + (MARCA.x - (W / 2 - 220)) * sb;
  // risco de luz diagonal (0,62–0,95) que revela o cavalo
  const rp = interpolate(t, [0.62, 0.95], [0, 1], {...cl, easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const D = 760;
  const rx = -D - 200 + rp * (W + 2 * D + 400);
  const drift = (t - 1.8) * -14;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <AbsoluteFill style={{clipPath: rp >= 1 ? undefined : `polygon(0 0, ${rx + D}px 0, ${rx}px ${H}px, 0 ${H}px)`}}>
        <Fundo src="corre" de={0.62} dur={2.2} zoom={[1.16, 1.06]} y={-140} />
      </AbsoluteFill>
      {rp > 0 && rp < 1 ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="risco" x1="0" x2="1">
              <stop offset="0" stopColor={OURO} stopOpacity="0" />
              <stop offset="0.78" stopColor={OURO} stopOpacity="0.55" />
              <stop offset="1" stopColor="#FFF4D6" stopOpacity="1" />
            </linearGradient>
          </defs>
          <polygon points={`${rx + D - 160},0 ${rx + D},0 ${rx},${H} ${rx - 160},${H}`} fill="url(#risco)" />
        </svg>
      ) : null}
      {t < 1.5 ? (
        <div style={{position: 'absolute', left: bx, top: by}}>
          <BrasaoLinha t={t} w={bw} />
        </div>
      ) : null}
      {/* VI gigante */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', transform: `translateX(${drift}px)`}}>
        <Bate at={1.231} de={2.6}>
          <Inclina><div style={letra(560, OURO, {lineHeight: 0.78})}>VI</div></Inclina>
        </Bate>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1452, display: 'flex', justifyContent: 'center', transform: `translateX(${-drift * 0.6}px)`}}>
        <Sobe at={1.532}><Inclina><div style={letra(150)}>GRANDE PRÊMIO</div></Inclina></Sobe>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1600, display: 'flex', justifyContent: 'center', transform: `translateX(${drift * 0.4}px)`}}>
        <Sobe at={1.834}><Inclina><div style={letra(132, OURO)}>LAGOA DO JATOBÁ</div></Inclina></Sobe>
      </div>
    </AbsoluteFill>
  );
};

// bloco de canto cortado
const Bloco: React.FC<{at: number; num: string; dia: string; ouro?: boolean; lado: 1 | -1}> = ({at, num, dia, ouro, lado}) => {
  const t = useT();
  if (t < at) return null;
  const p = mola(t, at, {damping: 11, stiffness: 210, mass: 0.6});
  const c = 54;
  const bg = ouro ? OURO : 'rgba(7,13,28,0.86)';
  const fg = ouro ? NAVY : CREME;
  const drift = (t - at) * 10 * lado;
  return (
    <div style={{transform: `translateX(${(1 - p) * 1100 * lado + drift}px) skewX(${SK}deg)`, width: 880, height: 220, background: bg,
      clipPath: `polygon(${c}px 0, 100% 0, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, 0 100%, 0 ${c}px)`,
      border: ouro ? undefined : `0px solid ${OURO}`, display: 'flex', alignItems: 'center', gap: 36, paddingLeft: 70, boxSizing: 'border-box', boxShadow: ouro ? undefined : `inset 0 0 0 4px ${OURO}`}}>
      <div style={letra(210, ouro ? NAVY : OURO, {textShadow: 'none'})}>{num}</div>
      <div style={letra(120, fg, {textShadow: 'none'})}>{dia}</div>
    </div>
  );
};

// ================= CENA 2: 2,6–4,0 =================
const Cena2: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo src="troca" de={2.45} dur={1.8} zoom={[1.06, 1.14]} y={-200} />
      <div style={{position: 'absolute', left: 100, top: 770, display: 'flex', flexDirection: 'column', gap: 34}}>
        <Bloco at={2.74} num="25" dia="SEXTA" lado={-1} />
        <Bloco at={3.042} num="26" dia="SÁBADO" ouro lado={1} />
        <Bloco at={3.344} num="27" dia="DOMINGO" lado={-1} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1580, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 3.6) * -12}px)`}}>
        <Sobe at={3.646}><Inclina><div style={letra(200)}>DEZEMBRO</div></Inclina></Sobe>
      </div>
    </AbsoluteFill>
  );
};

// ================= CENA 3: mapa 4,0–7,9 =================
const ROTA = MP.rota as number[][];
const ACC: number[] = [0];
for (let i = 1; i < ROTA.length; i++) ACC.push(ACC[i - 1] + Math.hypot(ROTA[i][0] - ROTA[i - 1][0], ROTA[i][1] - ROTA[i - 1][1]));
const LEN = ACC[ACC.length - 1];
const noPonto = (d: number) => {
  let i = ACC.findIndex((a) => a >= d);
  if (i <= 0) return ROTA[Math.max(0, i)];
  const k = (d - ACC[i - 1]) / (ACC[i] - ACC[i - 1]);
  return [ROTA[i - 1][0] + (ROTA[i][0] - ROTA[i - 1][0]) * k, ROTA[i - 1][1] + (ROTA[i][1] - ROTA[i - 1][1]) * k];
};
const PTS = ROTA.map((p) => p.join(',')).join(' ');
const L0 = 4.75, L1 = 7.15; // linha dourada percorre a estrada
const prog = (t: number) => interpolate(t, [L0, L1], [0, 1], {...cl, easing: easeIO});
const camera = (t: number) => {
  // centro segue a ponta da linha com um pequeno atraso (média), escala aproxima no fim
  const sm = [0, 0.04, 0.08, 0.12].map((d) => noPonto(prog(t - d) * LEN));
  let cx = sm.reduce((a, p) => a + p[0], 0) / sm.length;
  let cy = sm.reduce((a, p) => a + p[1], 0) / sm.length;
  const s = interpolate(t, [3.9, L0, L1, 7.9], [1.5, 1.2, 1.15, 1.75], {...cl, easing: easeIO});
  cx = Math.min(MP.w - W / 2 / s, Math.max(W / 2 / s, cx));
  cy = Math.min(MP.h - H / 2 / s, Math.max(H / 2 / s, cy - 120 / s));
  return {cx, cy, s};
};

const Mapa: React.FC<{t: number}> = ({t}) => {
  const {cx, cy, s} = camera(t);
  const p = prog(t);
  const [hx, hy] = MP.hipodromo;
  // pino: cai e quica
  const pin = mola(t, 7.268, {damping: 7, stiffness: 220, mass: 0.7});
  const pinY = (1 - pin) * -900;
  const sq = t > 7.268 ? 1 + Math.max(0, Math.sin((t - 7.268) * 30)) * 0.12 * Math.exp(-(t - 7.268) * 6) : 1;
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: MP.w, height: MP.h, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${s}) translate(${-cx}px, ${-cy}px)`}}>
        <Img src={staticFile('map5/mapa.jpg')} style={{position: 'absolute', width: MP.w, height: MP.h}} />
        <svg width={MP.w} height={MP.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <polyline points={PTS} fill="none" stroke="#465c86" strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={PTS} fill="none" stroke={OURO} strokeWidth={11 / s} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - p)} />
          <circle cx={MP.cidade[0]} cy={MP.cidade[1]} r={13 / s} fill={OURO} />
          {p > 0 && p < 1 ? (() => { const [x, y] = noPonto(p * LEN); return <circle cx={x} cy={y} r={15 / s} fill="#FFF2CF" />; })() : null}
        </svg>
        {/* pino do hipódromo */}
        {t >= 7.2 ? (
          <div style={{position: 'absolute', left: hx, top: hy, transform: `scale(${1 / s})`, transformOrigin: '0 0'}}>
            <div style={{position: 'absolute', left: -60, top: -12, width: 120, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', transform: `scale(${0.5 + pin * 0.5})`}} />
            <svg width={120} height={170} viewBox="0 0 120 170" style={{position: 'absolute', left: -60, top: -170 + pinY, transform: `scaleY(${1 / sq}) scaleX(${sq})`, transformOrigin: '50% 100%'}}>
              <path d="M60 168 C60 168 8 98 8 58 A52 52 0 1 1 112 58 C112 98 60 168 60 168 Z" fill={OURO} />
              <circle cx={60} cy={58} r={22} fill={NAVY} />
            </svg>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const Cena3: React.FC = () => {
  const t = useT();
  const sai = interpolate(t, [5.0, 5.25], [0, 1], {...cl, easing: Easing.bezier(0.7, 0, 0.84, 0)});
  return (
    <AbsoluteFill>
      <Mapa t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, transform: `translateX(${-sai * 1300}px)`}}>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <Sobe at={4.249}><Inclina><div style={letra(230)}>QUIXELÔ</div></Inclina></Sobe>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: -6}}>
          <Sobe at={4.551}><Inclina><div style={letra(150, OURO, {letterSpacing: 10})}>CEARÁ</div></Inclina></Sobe>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ================= CENA 4: mapa abre em diagonal e mostra a pista (7,87–10,8) =================
const Cena4: React.FC = () => {
  const t = useT();
  const ab = interpolate(t, [7.872, 8.2], [0, 1], {...cl, easing: Easing.bezier(0.7, 0, 0.2, 1)});
  const D = 420;
  const meio = (x: number) => H / 2 + D / 2 - (x / W) * D;
  const off = ab * 1300;
  const sb = mola(t, 8.173, {damping: 10, stiffness: 200, mass: 0.6});
  return (
    <AbsoluteFill>
      <Fundo src="pista2" de={7.75} dur={3.2} zoom={[1.06, 1.16]} y={260} />
      {/* metades do mapa se afastam */}
      {ab < 1 ? (
        <>
          <AbsoluteFill style={{clipPath: `polygon(0 0, ${W}px 0, ${W}px ${meio(W)}px, 0 ${meio(0)}px)`, transform: `translate(${off * 0.25}px, ${-off}px)`}}>
            <Mapa t={t} />
          </AbsoluteFill>
          <AbsoluteFill style={{clipPath: `polygon(0 ${meio(0)}px, ${W}px ${meio(W)}px, ${W}px ${H}px, 0 ${H}px)`, transform: `translate(${-off * 0.25}px, ${off}px)`}}>
            <Mapa t={t} />
          </AbsoluteFill>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <line x1={off * 0.25} y1={meio(0) - off} x2={W + off * 0.25} y2={meio(W) - off} stroke={OURO} strokeWidth={10} />
            <line x1={-off * 0.25} y1={meio(0) + off} x2={W - off * 0.25} y2={meio(W) + off} stroke={OURO} strokeWidth={10} />
          </svg>
        </>
      ) : null}
      {t >= 8.173 ? (
        <div style={{position: 'absolute', left: W / 2 - 115, top: 300, transform: `scale(${0.3 + 0.7 * sb})`}}>
          <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 230}} />
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${(t - 9) * -10}px)`}}>
        <Sobe at={8.777}><Inclina><div style={letra(150, OURO, {letterSpacing: 12})}>HIPÓDROMO</div></Inclina></Sobe>
        <Bate at={9.381} de={1.8}><Inclina><div style={letra(250)}>DIASSIS</div></Inclina></Bate>
        <Bate at={9.985} de={1.8}><Inclina><div style={letra(250)}>FERREIRA</div></Inclina></Bate>
        <Bate at={10.286} de={1.8}><Inclina><div style={letra(250, OURO)}>LIMA</div></Inclina></Bate>
      </div>
    </AbsoluteFill>
  );
};

// ================= CENA 5: 10,8–12 =================
const Cena5: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo src="chaves" de={10.55} dur={1.6} zoom={[1.1, 1.16]} y={-80} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 11) * -14}px)`}}>
        <Bate at={10.89} de={2.8}><Inclina><div style={letra(900, OURO, {lineHeight: 0.74})}>5</div></Inclina></Bate>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1390, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 11) * 10}px)`}}>
        <Sobe at={11.192}><Inclina><div style={letra(250)}>CHAVES</div></Inclina></Sobe>
      </div>
    </AbsoluteFill>
  );
};

// ================= CENA 6: 12,1–15,3 — 6 competidores, 300 metros =================
const Cena6: React.FC = () => {
  const t = useT();
  const b = t >= 13.909;
  return (
    <AbsoluteFill>
      <Fundo src="luiz" de={12.0} dur={2.0} zoom={[1.06, 1.14]} y={-60} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 12.5) * -14}px)`}}>
        <Bate at={12.098} de={2.8}><Inclina><div style={letra(720, OURO, {lineHeight: 0.74})}>6</div></Inclina></Bate>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1380, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 12.5) * 10}px)`}}>
        <Sobe at={12.701}><Inclina><div style={letra(180)}>COMPETIDORES</div></Inclina></Sobe>
      </div>
      {b ? (
        <Corte at={13.909} dir={-1}>
          <AbsoluteFill>
            <Fundo src="corrida" de={13.85} dur={1.6} zoom={[1.12, 1.22]} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 14.3) * -14}px)`}}>
              <Bate at={14.211} de={2.6}><Inclina><div style={letra(470, OURO, {lineHeight: 0.76})}>300</div></Inclina></Bate>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1030, display: 'flex', justifyContent: 'center', transform: `translateX(${(t - 14.3) * 10}px)`}}>
              <Sobe at={14.512}><Inclina><div style={letra(230)}>METROS</div></Inclina></Sobe>
            </div>
          </AbsoluteFill>
        </Corte>
      ) : null}
    </AbsoluteFill>
  );
};

// fila dos competidores: o atual em destaque, os próximos já esperando embaixo para ler
const CURTO: Record<string, string> = {cheetara: 'CHEETARA', iconic: 'ICONIC', cleopatra: 'CLEOPATRA', luiz: 'LUIZ FHSP', it: 'IT', luis: 'LUIS'};
const Fila: React.FC = () => {
  const t = useT();
  const fim = ANI0 + FICHAS.length * AD;
  const cw = 160, gap = 8, ch = 206, c = 22;
  const x0 = (W - (FICHAS.length * cw + (FICHAS.length - 1) * gap)) / 2;
  const atual = Math.min(FICHAS.length - 1, Math.floor((t - ANI0) / AD));
  return (
    <div style={{position: 'absolute', left: 0, top: 1556, width: W, height: ch + 40}}>
      {FICHAS.map((fi, i) => {
        const ent = mola(t, ANI0 + 0.15 + i * 0.06, {damping: 12, stiffness: 180, mass: 0.6});
        const sai = interpolate(t, [fim - 0.35 + i * 0.03, fim - 0.1 + i * 0.03], [0, 1], cl);
        const vez = mola(t, ANI0 + i * AD, {damping: 11, stiffness: 200, mass: 0.6}) * (i <= atual ? 1 : 0);
        const ja = i < atual;
        const destaque = i === atual ? vez : 0;
        const y = (1 - ent) * 320 + sai * 320 - destaque * 18;
        return (
          <div key={fi.id} style={{position: 'absolute', left: x0 + i * (cw + gap), top: 0, width: cw, height: ch, transform: `translateY(${y}px) scale(${1 + destaque * 0.08})`, transformOrigin: '50% 100%', opacity: ja ? 0.42 : 1}}>
            <div style={{position: 'absolute', inset: 0, background: i === atual ? OURO : 'rgba(7,13,28,0.82)', clipPath: `polygon(${c}px 0, 100% 0, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, 0 100%, 0 ${c}px)`}} />
            <div style={{position: 'absolute', left: 5, top: 5, width: cw - 10, height: 140, overflow: 'hidden', clipPath: `polygon(${c - 4}px 0, 100% 0, 100% 100%, 0 100%, 0 ${c - 4}px)`}}>
              <Img src={staticFile(`fila/${fi.id}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: ja ? 'grayscale(1)' : undefined}} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 148, textAlign: 'center', ...letra(CURTO[fi.id].length > 8 ? 30 : 34, i === atual ? NAVY : CREME, {textShadow: 'none', lineHeight: 1})}}>{CURTO[fi.id]}</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center', fontFamily: F.cond, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: i === atual ? NAVY : OURO}}>CHAVE {fi.chave}</div>
          </div>
        );
      })}
    </div>
  );
};

// legenda da fala do locutor: palavra dita em dourado
type Linha = {ini: number; fim: number; p: [number, string][]};
export const Legenda: React.FC<{linhas?: Linha[]}> = ({linhas = LEG as Linha[]}) => {
  const t = useT();
  const l = linhas.find((x) => t >= x.ini && t < x.fim);
  if (!l) return null;
  const e = interpolate(t, [l.ini, l.ini + 0.12], [0, 1], cl);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1786, display: 'flex', justifyContent: 'center', opacity: e, transform: `translateY(${(1 - e) * 14}px)`}}>
      <div style={{padding: '10px 26px 8px', background: 'rgba(7,13,28,0.78)', borderRadius: 14, display: 'flex', gap: 14, maxWidth: 1000, flexWrap: 'wrap', justifyContent: 'center'}}>
        {l.p.map(([a, w], i) => (
          <span key={i} style={{fontFamily: F.cond, fontWeight: 800, fontSize: 60, lineHeight: 1.05, letterSpacing: 0.5, color: t >= a - 0.03 ? OURO : CREME, textTransform: 'none'}}>{w}</span>
        ))}
      </div>
    </div>
  );
};

export const Marca: React.FC = () => (
  <div style={{position: 'absolute', left: MARCA.x, top: MARCA.y, width: MARCA.w, opacity: 0.95}}>
    <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: MARCA.w, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.55))'}} />
  </div>
);

const T_V3 = 15.3; // daqui em diante segue o V3 aprovado
const Continua: React.FC = () => (
  <AbsoluteFill>
    {CORTES.filter(([a]) => a >= T_V3).map(([a, b, Cena], i) => (
      <Sequence key={i} from={f(a)} durationInFrames={f(b) - f(a)}>
        <Cena t0={a} />
      </Sequence>
    ))}
    {VARRE.filter((a) => a > T_V3).map((a) => (
      <Sequence key={`v${a}`} from={f(a) - 8} durationInFrames={20}><Varredura /></Sequence>
    ))}
    {XADREZ.filter((a) => a > T_V3).map((a) => (
      <Sequence key={`x${a}`} from={f(a) - 7} durationInFrames={15}><Xadrez /></Sequence>
    ))}
    <Acabamento />
  </AbsoluteFill>
);

const Janela: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useT();
  return t >= a && t < b ? <AbsoluteFill>{children}</AbsoluteFill> : null;
};

export const VideoV5: React.FC<{base?: boolean}> = ({base = false}) => (
  <AbsoluteFill style={{background: NAVY}}>
    <Janela a={0} b={2.8}><Cena1 /></Janela>
    <Janela a={2.45} b={4.3}><Corte at={2.45}><Cena2 /></Corte></Janela>
    <Janela a={3.947} b={7.9}><Corte at={3.947} dir={-1}><Cena3 /></Corte></Janela>
    <Janela a={7.872} b={10.9}><Cena4 /></Janela>
    <Janela a={10.588} b={12.4}><Corte at={10.588}><Cena5 /></Corte></Janela>
    <Janela a={12.098} b={15.6}><Corte at={12.098} dir={-1}><Cena6 /></Corte></Janela>
    <Janela a={T_V3} b={999}><Corte at={T_V3}><Continua /></Corte></Janela>
    <Janela a={ANI0} b={ANI0 + FICHAS.length * AD}><Fila /></Janela>
    <Janela a={1.5} b={999}><Marca /></Janela>
    {base ? null : <Legenda />}
    {base ? null : <Audio src={staticFile('audio/abertura5.wav')} />}
  </AbsoluteFill>
);

// ================= CAPA (quadro único) =================
export const Capa: React.FC = () => (
  <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
    <Img src={staticFile('fotos/corrida1_full.jpg')} style={{position: 'absolute', left: -560, top: 0, width: 2250 * (1420 / 1348), height: 1420, filter: 'saturate(1.1) contrast(1.05)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(7,13,28,0.95) 0%, rgba(7,13,28,0.35) 16%, rgba(7,13,28,0.1) 30%, rgba(7,13,28,0.3) 46%, rgba(7,13,28,0.92) 60%, #070d1c 80%)'}} />
    {/* corte diagonal dourado */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <polygon points={`0,1000 ${W},880 ${W},892 0,1012`} fill={OURO} />
    </svg>
    <div style={{position: 'absolute', left: W / 2 - 110, top: 70}}>
      <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 220, filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.6))'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Inclina><div style={letra(430, OURO, {lineHeight: 0.8})}>VI</div></Inclina>
      <Inclina><div style={letra(158, CREME, {lineHeight: 0.95, marginTop: 6})}>GRANDE PRÊMIO</div></Inclina>
      <Inclina><div style={letra(132, OURO, {lineHeight: 0.95})}>LAGOA DO JATOBÁ</div></Inclina>
    </div>
    <div style={{position: 'absolute', left: 90, right: 90, top: 1600, height: 150, background: OURO, clipPath: 'polygon(28px 0, 100% 0, 100% calc(100% - 28px), calc(100% - 28px) 100%, 0 100%, 0 28px)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Inclina><div style={letra(104, NAVY, {textShadow: 'none', lineHeight: 1})}>25 · 26 · 27 DEZ</div></Inclina>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1790, textAlign: 'center'}}>
      <Inclina><div style={letra(54, CREME, {letterSpacing: 4, lineHeight: 1})}>QUIXELÔ · CEARÁ</div></Inclina>
    </div>
  </AbsoluteFill>
);

// ================= CAPA no estilo cartaz de programação =================
const AZ = '#0a2a8a';
const VERM = 'linear-gradient(to bottom, #f04a3c 0%, #c8161d 55%, #8f0d12 100%)';
const AMAR = '#ffd84a';
const Faixa: React.FC<{txt: string; top: number; w: number; size: number}> = ({txt, top, w, size}) => (
  <div style={{position: 'absolute', left: (W - w) / 2, top, width: w, padding: '6px 0 4px', background: VERM, borderRadius: 999, border: '4px solid #f6d27a', boxShadow: '0 8px 22px rgba(0,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.35)', textAlign: 'center'}}>
    <Inclina><div style={letra(size, '#ffffff', {lineHeight: 1.05, letterSpacing: 1, textShadow: '0 4px 0 rgba(0,0,0,0.35)'})}>{txt}</div></Inclina>
  </div>
);
const Caixa: React.FC<{top: number; itens: [string, string][]}> = ({top, itens}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, padding: '14px 40px 10px', borderRadius: 26, background: 'linear-gradient(to bottom, rgba(6,14,60,0.95), rgba(10,30,110,0.92))', border: '3px solid #4f8dff', boxShadow: '0 0 26px rgba(70,140,255,0.55)'}}>
    {itens.map(([h, txt]) => (
      <div key={h + txt} style={{display: 'flex', alignItems: 'baseline', gap: 30, lineHeight: 1.18}}>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 64, color: AMAR, width: 165, textShadow: '0 3px 0 rgba(0,0,0,0.5)'}}>{h}</div>
        <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 56, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.5)'}}>{txt}</div>
      </div>
    ))}
  </div>
);
export const CapaCartaz: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, #1f5cff 0%, ${AZ} 45%, #030a2e 100%)`, overflow: 'hidden'}}>
    <Img src={staticFile('fotos/corrida1_full.jpg')} style={{position: 'absolute', left: -440, top: -60, width: 2250 * (980 / 1348), height: 980, filter: 'saturate(1.25) contrast(1.08)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(3,10,46,0.55) 0px, rgba(3,10,46,0) 260px, rgba(10,42,138,0) 560px, #0a2a8a 820px, rgba(10,42,138,0) 1200px)'}} />
    {/* feixes de luz azuis nas laterais */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.55}}>
      <defs>
        <linearGradient id="fx" x1="0" x2="1"><stop offset="0" stopColor="#6fb6ff" stopOpacity="0.9" /><stop offset="1" stopColor="#6fb6ff" stopOpacity="0" /></linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => <polygon key={i} points={`0,${980 + i * 140} 460,${900 + i * 160} 460,${912 + i * 160} 0,${996 + i * 140}`} fill="url(#fx)" />)}
      {[0, 1, 2, 3].map((i) => <polygon key={`d${i}`} points={`${W},${980 + i * 140} ${W - 460},${900 + i * 160} ${W - 460},${912 + i * 160} ${W},${996 + i * 140}`} fill="url(#fx)" />)}
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 36, textAlign: 'center'}}>
      <div style={letra(150, '#ffffff', {lineHeight: 1, WebkitTextStroke: '6px #c8161d', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,0.6)'})}>VI GP</div>
    </div>
    <div style={{position: 'absolute', left: W / 2 - 190, top: 200}}>
      <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 380, filter: 'drop-shadow(0 0 30px rgba(255,216,74,0.55)) drop-shadow(0 12px 24px rgba(0,0,0,0.6))'}} />
    </div>
    <Faixa txt="PROGRAMAÇÃO OFICIAL" top={620} w={980} size={104} />
    <Faixa txt="25/12 · SEXTA-FEIRA" top={790} w={760} size={66} />
    <Caixa top={880} itens={[['17:20', 'Apresentação dos Animais'], ['19:00', 'Jogo da Pedra (Enfrene)']]} />
    <Faixa txt="26/12 · SÁBADO" top={1085} w={760} size={66} />
    <Caixa top={1175} itens={[['16:00', '1ª Classificatória'], ['16:40', '2ª Classificatória'], ['17:20', '3ª Classificatória']]} />
    <Faixa txt="27/12 · DOMINGO" top={1460} w={760} size={66} />
    <Caixa top={1550} itens={[['16:20', 'Consolação'], ['17:20', 'Grande Final']]} />
    <div style={{position: 'absolute', left: W / 2 - 165, top: 1742}}>
      <Img src={staticFile('logos/capistrano.png')} style={{width: 330, filter: 'drop-shadow(0 0 18px rgba(255,255,255,0.8))'}} />
    </div>
  </AbsoluteFill>
);
