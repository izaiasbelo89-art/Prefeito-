// Abertura "PORTÃO DE LARGADA": faixas diagonais com fio dourado abrem, fecham e trocam as imagens reais
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, FPS, W, H} from './lib';
import T4 from './tempos4.json';

export const DURACAO_V4 = Math.round(T4.dur * FPS);
const f = (s: number) => Math.round(s * FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FUNDO = '#0c0805';
const FIO = C.ouro;
const INCL = 110; // desnível da diagonal (px) de um lado ao outro da tela

// mola com peso: entra rápido, passa do ponto e assenta
const useMola = (at: number, cfg = {damping: 11, stiffness: 170, mass: 0.7}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: fr - f(at), fps, config: cfg});
};

const V: React.FC<{src: string; de?: number; w?: number; h?: number; style?: React.CSSProperties}> = ({src, de = 0, w = W, h = H, style}) => (
  <OffthreadVideo src={staticFile(`v4/${src}.mp4`)} startFrom={f(de)} muted style={{position: 'absolute', width: w, height: h, objectFit: 'cover', ...style}} />
);

// polígono de faixa diagonal: centro yc, altura h (borda de cima sobe para a direita)
const poly = (yc: number, h: number) => {
  const a = yc - h / 2, b = yc + h / 2, d = INCL / 2;
  return {pts: [[0, a + d], [W, a - d], [W, b - d], [0, b + d]] as [number, number][], a, b, d};
};
const clip = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')})`;

// fios dourados nas duas bordas da faixa
const Fios: React.FC<{yc: number; h: number; op?: number; dx?: number}> = ({yc, h, op = 1, dx = 0}) => {
  const {a, b, d} = poly(yc, h);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: dx, top: 0, opacity: op, overflow: 'visible'}}>
      <line x1={-200} y1={a + d + (200 * INCL) / W} x2={W + 200} y2={a - d - (200 * INCL) / W} stroke={FIO} strokeWidth={4} />
      <line x1={-200} y1={b + d + (200 * INCL) / W} x2={W + 200} y2={b - d - (200 * INCL) / W} stroke={FIO} strokeWidth={4} />
    </svg>
  );
};

// faixa com vídeo: entra deslizando (de cima/baixo/esquerda/direita) com mola
type Dir = 'cima' | 'baixo' | 'esq' | 'dir';
const Faixa: React.FC<{
  src: string; at: number; yc: number; h: number; de?: Dir; vw?: number; vh?: number; fecha?: number; deriva?: number; children?: React.ReactNode;
}> = ({src, at, yc, h, de = 'esq', vw = W, vh, fecha, deriva = 0}) => {
  const t = useCurrentFrame() / FPS;
  const p = useMola(at);
  const q = 1 - p;
  const off = {cima: [0, -H * 0.7], baixo: [0, H * 0.7], esq: [-W * 1.1, 0], dir: [W * 1.1, 0]}[de];
  const [ox, oy] = [off[0] * q, off[1] * q];
  // fechar: altura vai a zero no próprio eixo
  const kf = fecha !== undefined ? interpolate(t, [fecha, fecha + 0.16], [1, 0], cl) : 1;
  const hh = Math.max(0.01, h * kf);
  const {pts} = poly(yc, hh);
  const altura = vh ?? h + INCL + 40;
  const drift = deriva * (t - at);
  if (t < at - 0.02 || hh < 2) return null;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${ox}px, ${oy}px)`, clipPath: clip(pts)}}>
        <Sequence from={f(at)} layout="none">
          <V src={src} w={vw * 1.08} h={altura * 1.08} style={{left: (W - vw * 1.08) / 2 + drift, top: yc - (altura * 1.08) / 2}} />
        </Sequence>
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${ox}px, ${oy}px)`}}>
        {hh > 8 ? <Fios yc={yc} h={hh} /> : null}
      </div>
    </>
  );
};

// texto: vem de perto da câmera e trava (com mola)
const Trava: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; de?: 'perto' | 'esq' | 'dir' | 'baixo'; escala?: number}> = ({at, children, style, de = 'perto', escala = 2.4}) => {
  const t = useCurrentFrame() / FPS;
  const p = useMola(at, {damping: 12, stiffness: 210, mass: 0.6});
  if (t < at - 0.01) return null;
  const q = 1 - p;
  const tr =
    de === 'perto' ? `scale(${1 + q * (escala - 1)})` : de === 'esq' ? `translateX(${-q * 900}px)` : de === 'dir' ? `translateX(${q * 900}px)` : `translateY(${q * 500}px)`;
  const op = interpolate(t, [at, at + 0.06], [0, 1], cl);
  return <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', transform: tr, opacity: op, ...style}}>{children}</div>;
};

const titulo = (size: number, cor: string = C.creme, x: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: F.cond, fontWeight: 900, fontSize: size, lineHeight: 0.9, color: cor, letterSpacing: size * 0.01,
  textShadow: '0 4px 18px rgba(0,0,0,0.55), 0 2px 3px rgba(0,0,0,0.6)', ...x,
});

// ============ cenas ============
const Cortes: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = Math.min(2, Math.floor(t / 0.2));
  const k = (t % 0.2) / 0.2;
  const src = ['olho', 'patas', 'poeira'][i];
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.1 - 0.08 * k})`}}>
        <Sequence from={f(i * 0.2)} durationInFrames={f(0.2)} layout="none">
          <V src={src} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

// 0,6–2,0: três faixas, uma por batida, alternando de cima e de baixo; depois fecham
const TresFaixas: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const linhaOp = interpolate(t, [1.66, 1.85], [1, 0], cl);
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      <Faixa src="s1" at={0.6} yc={330} h={640} de="cima" vh={700} fecha={1.5} deriva={-30} />
      <Faixa src="s2" at={0.902} yc={960} h={640} de="baixo" vh={700} fecha={1.53} deriva={30} />
      <Faixa src="s3" at={1.204} yc={1590} h={640} de="cima" vh={700} fecha={1.56} deriva={-30} />
      {t > 1.5 ? (
        <div style={{opacity: linhaOp}}>
          <Fios yc={330} h={4} />
          <Fios yc={960} h={4} />
          <Fios yc={1590} h={4} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 2,0–5,75: as faixas se abrem e revelam o herói em tela cheia; título trava
const Heroi: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const ab = useMola(2.036, {damping: 14, stiffness: 120, mass: 0.8});
  const meia = 60 + ab * (H * 0.75);
  const {pts} = poly(H * 0.47, meia * 2);
  const lento = 1.25; // segundos de câmera lenta
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      <div style={{position: 'absolute', inset: 0, clipPath: clip(pts)}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1.12 - 0.08 * Math.min(1, (t - 2) / 3.7)})`}}>
          {t < 2.036 + lento ? <Sequence from={f(2.0)} layout="none"><V src="heroi_lento" /></Sequence> : <Sequence from={f(2.036 + lento)} layout="none"><V src="heroi" /></Sequence>}
        </div>
      </div>
      {ab < 0.995 ? <Fios yc={H * 0.47} h={meia * 2} op={1 - ab} /> : null}
      <Trava at={2.338} style={{top: 300}} escala={3}>
        <div style={titulo(134)}>VI GRANDE PRÊMIO</div>
      </Trava>
      <Trava at={2.639} style={{top: 440}} de="dir">
        <div style={titulo(118, C.ouro)}>LAGOA DO JATOBÁ</div>
      </Trava>
      <Trava at={2.941} style={{top: 572}} escala={1.7}>
        <div style={titulo(66, C.creme, {fontWeight: 800, letterSpacing: 4})}>25, 26 E 27 DE DEZEMBRO</div>
      </Trava>
    </AbsoluteFill>
  );
};

// 5,6–7,8: poeira cobre e, ao baixar, revela o cavalo chegando com o tratador
const Chegada: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cobre = interpolate(t, [5.6, 5.85], [0, 1], cl);
  const baixa = interpolate(t, [6.0, 6.6], [0, 1], {...cl});
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      {t >= 5.92 ? (
        <Sequence from={f(5.92)} layout="none">
          <div style={{position: 'absolute', inset: 0, transform: `scale(${1.06 - 0.05 * Math.min(1, (t - 5.92) / 1.9)})`, transformOrigin: '50% 30%'}}>
            <V src="chega" />
          </div>
        </Sequence>
      ) : null}
      <div style={{position: 'absolute', inset: 0, opacity: cobre * (1 - baixa), transform: `translateY(${baixa * 700}px) scale(${1.15 + baixa * 0.2})`}}>
        <Sequence from={f(5.5)} layout="none"><V src="nuvem" /></Sequence>
      </div>
      <Trava at={6.564} style={{top: 70}} escala={2.6}>
        <div style={titulo(230)}>QUIXELÔ</div>
      </Trava>
      <Trava at={7.167} style={{top: 278}} de="esq">
        <div style={titulo(92, C.ouro, {letterSpacing: 26})}>CEARÁ</div>
      </Trava>
    </AbsoluteFill>
  );
};

// troca por faixas: a imagem nova entra em N faixas diagonais alternadas
const Troca: React.FC<{at: number; n?: number; children: React.ReactNode; gap?: number}> = ({at, n = 3, children, gap = 0.05}) => {
  const t = useCurrentFrame() / FPS;
  const hh = H / n + INCL;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const yc = (H / n) * (i + 0.5);
        const p = spring({frame: Math.round((t - at - i * gap) * FPS), fps: FPS, config: {damping: 13, stiffness: 190, mass: 0.6}});
        const ox = (i % 2 ? 1 : -1) * (1 - p) * W * 1.15;
        const {pts} = poly(yc, hh);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', inset: 0, clipPath: clip(pts.map(([x, y]) => [x + ox, y] as [number, number]))}}>{children}</div>
            {p < 0.99 ? <Fios yc={yc} h={hh} dx={ox} op={1 - p} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// 7,77–9,3: pista cheia em plano aberto, câmera avançando (única vez da torcida)
const Torcida: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Troca at={7.772}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1.02 + 0.16 * Math.min(1, (t - 7.772) / 1.6)})`, transformOrigin: '50% 40%'}}>
          <Sequence from={f(7.772)} layout="none"><V src="torcida" /></Sequence>
        </div>
      </Troca>
    </AbsoluteFill>
  );
};

// 9,28–12,3: duas faixas largas deslizando em sentidos opostos; nome do hipódromo no vão escuro
const Hipodromo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const TOP = {yc: 470, h: 760};
  const BOT = {yc: 1480, h: 760};
  const sw = 10.79;
  const p1 = useMola(9.281);
  const p2 = useMola(9.32);
  const s1 = useMola(sw, {damping: 13, stiffness: 200, mass: 0.6});
  const faixa = (yc: number, h: number, a: string, b: string, sentido: number, pIn: number, entra: number) => {
    const {pts} = poly(yc, h);
    const slide = sentido * 70 * (t - 9.28);
    const inX = entra * (1 - pIn) * W * 1.1;
    const swX = -sentido * (1 - s1) * W * 1.1;
    return (
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${inX}px)`}}>
        <div style={{position: 'absolute', inset: 0, clipPath: clip(pts)}}>
          <Sequence from={f(9.281)} layout="none"><V src={a} w={W * 1.25} h={(h + INCL) * 1.25} style={{left: (W - W * 1.25) / 2 + slide, top: yc - ((h + INCL) * 1.25) / 2}} /></Sequence>
          {t >= sw - 0.02 ? (
            <Sequence from={f(sw)} layout="none">
              <div style={{position: 'absolute', inset: 0, transform: `translateX(${swX}px)`}}>
                <V src={b} w={W * 1.25} h={(h + INCL) * 1.25} style={{left: (W - W * 1.25) / 2 - slide * 0.6, top: yc - ((h + INCL) * 1.25) / 2}} />
              </div>
            </Sequence>
          ) : null}
        </div>
        <Fios yc={yc} h={h} />
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      {faixa(TOP.yc, TOP.h, 'top1', 'top2', -1, p1, 1)}
      {faixa(BOT.yc, BOT.h, 'bot1', 'bot2', 1, p2, -1)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 975 - 115, height: 230, transform: `rotate(${(-Math.atan(INCL / W) * 180) / Math.PI}deg)`}}>
        <Trava at={10.488} style={{top: 0}} de="esq">
          <div style={titulo(64, C.ouro, {letterSpacing: 22, textShadow: 'none'})}>HIPÓDROMO</div>
        </Trava>
        <Trava at={10.488 + 0.1} style={{top: 70}} de="dir">
          <div style={titulo(116, C.creme, {textShadow: 'none'})}>DIASSIS FERREIRA LIMA</div>
        </Trava>
      </div>
    </AbsoluteFill>
  );
};

// 12,3–14,3: cinco faixas batem em sequência; na quinta, abre o vão e "5 CHAVES" trava
const CincoFaixas: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const B = [12.299, 12.601, 12.903, 13.205, 13.507];
  const lock = 13.507;
  const ab = spring({frame: Math.round((t - lock) * FPS), fps: FPS, config: {damping: 13, stiffness: 180, mass: 0.7}});
  const hBase = H / 5 + 40;
  return (
    <AbsoluteFill style={{background: FUNDO}}>
      {['f1', 'f2', 'f3', 'f4', 'f5'].map((s, i) => {
        // ordem de entrada: 1,5,2,4,3 (de fora para o meio)
        const ordem = [0, 2, 4, 3, 1][i];
        const at = B[ordem];
        let yc = (H / 5) * (i + 0.5);
        let h = hBase;
        // abre o vão: as de cima sobem, as de baixo descem, a do meio fecha
        if (i < 2) { yc -= ab * (i === 0 ? 120 : 230); h = hBase - ab * 60; }
        if (i > 2) { yc += ab * (i === 4 ? 120 : 230); h = hBase - ab * 60; }
        if (i === 2) h = Math.max(0.01, hBase * (1 - ab));
        return (
          <Faixa key={s} src={s} at={at} yc={yc} h={h} de={i % 2 ? 'dir' : 'esq'} vh={460} deriva={(i % 2 ? 1 : -1) * 40} />
        );
      })}
      <Trava at={lock + 0.03} style={{top: 960 - 112}} escala={2.8}>
        <div style={titulo(250, C.creme, {whiteSpace: 'nowrap'})}>
          <span style={{color: C.ouro}}>5</span> CHAVES
        </div>
      </Trava>
    </AbsoluteFill>
  );
};

const Janela: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const t = useCurrentFrame() / FPS;
  return t >= a && t < b ? <AbsoluteFill>{children}</AbsoluteFill> : null;
};

export const VideoV4: React.FC = () => (
  <AbsoluteFill style={{background: FUNDO}}>
    <Janela a={0} b={0.6}><Cortes /></Janela>
    <Janela a={0.6} b={2.0}><TresFaixas /></Janela>
    <Janela a={2.0} b={5.75}><Heroi /></Janela>
    <Janela a={5.6} b={7.85}><Chegada /></Janela>
    <Janela a={7.772} b={9.4}><Torcida /></Janela>
    <Janela a={9.281} b={12.4}><Hipodromo /></Janela>
    <Janela a={12.299} b={99}><CincoFaixas /></Janela>
    <Audio src={staticFile('audio/abertura4.wav')} />
  </AbsoluteFill>
);
