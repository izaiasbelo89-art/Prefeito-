import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, W, H} from './lib';
import tempos from './tempos3.json';
import batidas from './batidas.json';
import {Localizacao} from './Localizacao';

// ================= base =================
const TOPO = 300;
const ESQ = 70;
const LARG = 860;
const s2f = (s: number) => Math.round(s * FPS);
const useT = () => useCurrentFrame() / FPS;
type SegKey = keyof typeof tempos.seg;
const seg = (k: SegKey) => tempos.seg[k] as {ini: number; fim: number; palavras: Record<string, number>};
const P = (k: SegKey, w: string) => seg(k).palavras[w] ?? seg(k).ini;
// batida mais próxima (tempo absoluto)
const BT = batidas as number[];
const snap = (t: number) => BT.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), BT[0]);

const expo = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const prog = (t: number, at: number, d: number, e = expo) => interpolate(t, [at, at + d], [0, 1], {...cl, easing: e});
const sombra = '0 6px 22px rgba(15,8,3,0.6)';

const cond = (size: number, x: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F.cond, fontWeight: 900, fontSize: size, lineHeight: 0.95, ...x});
const rotulo = (size: number, x: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F.sans, fontWeight: 700, fontSize: size, letterSpacing: size * 0.28, ...x});

// ---------- tipografia cinética: letra por letra, com rastro (desfoque) ----------
const Letras: React.FC<{txt: string; at: number; st?: number; d?: number; style?: React.CSSProperties; modo?: 'sobe' | 'bate' | 'gira'}> = ({
  txt,
  at,
  st = 0.025,
  d = 0.42,
  style,
  modo = 'sobe',
}) => {
  const t = useT();
  let i = 0;
  return (
    <div style={style}>
      {txt.split(' ').map((w, wi) => (
        <span key={wi} style={{display: 'inline-block', whiteSpace: 'nowrap'}}>
          {w.split('').map((ch, ci) => {
            const p = prog(t, at + i++ * st, d);
            const q = 1 - p;
            const tr =
              modo === 'bate'
                ? `scale(${1 + q * 1.8})`
                : modo === 'gira'
                  ? `translateY(${q * 50}px) rotateX(${q * 90}deg)`
                  : `translateY(${q * 70}px) scale(${1 + q * 0.4})`;
            return (
              <span key={ci} style={{display: 'inline-block', opacity: Math.min(1, p * 1.6), transform: tr, filter: q > 0.02 ? `blur(${q * 10}px)` : undefined}}>
                {ch}
              </span>
            );
          })}
          {wi < txt.split(' ').length - 1 ? <span style={{display: 'inline-block', width: '0.25em'}} /> : null}
        </span>
      ))}
    </div>
  );
};

// revelação por máscara com barra dourada na ponta
const Revela: React.FC<{at: number; d?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, d = 0.45, children, style}) => {
  const t = useT();
  const p = prog(t, at, d);
  return (
    <div style={{position: 'relative', display: 'inline-block', ...style}}>
      <div style={{clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`}}>{children}</div>
      {p > 0 && p < 1 ? <div style={{position: 'absolute', top: '-6%', bottom: '-6%', left: `${p * 100}%`, width: 10, background: C.ouro, boxShadow: `0 0 24px ${C.ouro}`}} /> : null}
    </div>
  );
};

// linha dourada que se desenha
const Linha: React.FC<{at: number; w: number; d?: number; h?: number; centro?: boolean}> = ({at, w, d = 0.5, h = 6, centro = true}) => {
  const t = useT();
  const p = prog(t, at, d);
  return <div style={{width: w, height: h, margin: centro ? '0 auto' : 0, background: `linear-gradient(90deg, ${C.ouro}, #FFE3A6, ${C.ouro})`, transform: `scaleX(${p})`, transformOrigin: centro ? '50% 50%' : '0 50%', borderRadius: h}} />;
};

// tremida de câmera que decai depois de cada impacto
const Tremor: React.FC<{em: number[]; forca?: number; children: React.ReactNode}> = ({em, forca = 14, children}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let x = 0;
  let y = 0;
  let s = 1;
  for (const a of em) {
    const dt = t - a;
    if (dt >= 0 && dt < 0.4) {
      const k = Math.pow(1 - dt / 0.4, 2);
      x += (random(`x${f}${a}`) - 0.5) * 2 * forca * k;
      y += (random(`y${f}${a}`) - 0.5) * 2 * forca * k;
      s += 0.05 * k;
    }
  }
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`}}>{children}</AbsoluteFill>;
};

// vídeo com rampa de velocidade: trechos [início, fim, velocidade] do arquivo
const Rampa: React.FC<{src: string; segs: [number, number, number][]; style?: React.CSSProperties}> = ({src, segs, style}) => {
  let acc = 0;
  return (
    <>
      {segs.map(([a, b, r], i) => {
        const dur = Math.max(1, Math.round(((b - a) / r) * FPS));
        const from = acc;
        acc += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <OffthreadVideo src={staticFile(src)} startFrom={Math.round(a * FPS)} playbackRate={r} muted style={{width: W, height: H, objectFit: 'cover', ...style}} />
          </Sequence>
        );
      })}
    </>
  );
};

// movimento de câmera contínuo com aceleração
const Camera: React.FC<{dur: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; origin?: string; children: React.ReactNode}> = ({
  dur,
  z = [1.08, 1.18],
  x = [0, 0],
  y = [0, 0],
  origin = '50% 50%',
  children,
}) => {
  const t = useT();
  const e = Easing.bezier(0.33, 0, 0.2, 1);
  const p = interpolate(t, [0, dur], [0, 1], {...cl, easing: e});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${x[0] + (x[1] - x[0]) * p}px, ${y[0] + (y[1] - y[0]) * p}px) scale(${z[0] + (z[1] - z[0]) * p})`, transformOrigin: origin}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Vid: React.FC<{src: string; from?: number; rate?: number; style?: React.CSSProperties}> = ({src, from = 0, rate = 1, style}) => (
  <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={{width: W, height: H, objectFit: 'cover', filter: 'saturate(1.08) contrast(1.06)', ...style}} />
);

// degradês de leitura
const Escuro: React.FC<{de: number; ate: number; forca?: number}> = ({de, ate, forca = 0.75}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: de, height: ate - de, background: `linear-gradient(to bottom, rgba(22,12,5,0), rgba(22,12,5,${forca}) 22%, rgba(22,12,5,${forca}) 78%, rgba(22,12,5,0))`}} />
);

// faixas diagonais animadas (fundo gráfico)
const Listras: React.FC<{cor?: string; op?: number; vel?: number}> = ({cor = C.ouro, op = 0.08, vel = 60}) => {
  const t = useT();
  return (
    <AbsoluteFill
      style={{
        opacity: op,
        backgroundImage: `repeating-linear-gradient(-35deg, ${cor} 0 26px, transparent 26px 90px)`,
        backgroundPosition: `${t * vel}px 0`,
      }}
    />
  );
};

// partículas douradas subindo
const Particulas: React.FC<{n?: number; seed: string; op?: number}> = ({n = 40, seed, op = 0.7}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = random(`${seed}x${i}`) * W;
        const sp = 40 + random(`${seed}s${i}`) * 120;
        const y = (((random(`${seed}y${i}`) * H - t * sp) % H) + H) % H;
        const r = 2 + random(`${seed}r${i}`) * 5;
        const tw = 0.5 + 0.5 * Math.sin(t * 4 + i);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#FFE0A0', opacity: op * tw, boxShadow: `0 0 ${r * 3}px ${C.ouro}`}} />;
      })}
    </AbsoluteFill>
  );
};

// feixes de luz de palco (sem flash: girando devagar)
const Feixes: React.FC<{op?: number}> = ({op = 0.35}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: op}}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 140 + i * 400,
            top: -200,
            width: 10,
            height: 10,
            transform: `rotate(${Math.sin(t * 1.3 + i * 2) * 25}deg)`,
            transformOrigin: '0 0',
          }}
        >
          <div style={{position: 'absolute', left: -260, top: 0, width: 520, height: 2000, background: 'linear-gradient(to bottom, rgba(255,214,150,0.9), rgba(255,214,150,0))', clipPath: 'polygon(48% 0, 52% 0, 100% 100%, 0 100%)'}} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// reflexo de brilho atravessando
const Brilho: React.FC<{at: number; d?: number}> = ({at, d = 0.8}) => {
  const t = useT();
  const p = interpolate(t, [at, at + d], [-0.4, 1.4], cl);
  if (t < at || t > at + d) return null;
  return <AbsoluteFill style={{background: `linear-gradient(105deg, transparent ${p * 100 - 12}%, rgba(255,240,200,0.55) ${p * 100}%, transparent ${p * 100 + 12}%)`, mixBlendMode: 'overlay'}} />;
};

// moldura dourada que se desenha
const Moldura: React.FC<{x: number; y: number; w: number; h: number; at: number; d?: number; cor?: string; sw?: number}> = ({x, y, w, h, at, d = 0.7, cor = C.ouro, sw = 4}) => {
  const t = useT();
  const per = 2 * (w + h);
  const p = prog(t, at, d);
  return (
    <svg style={{position: 'absolute', left: x - sw, top: y - sw, overflow: 'visible'}} width={w + sw * 2} height={h + sw * 2}>
      <rect x={sw} y={sw} width={w} height={h} fill="none" stroke={cor} strokeWidth={sw} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
};

// cantoneiras de transmissão
const Cantos: React.FC<{x: number; y: number; w: number; h: number; at: number; l?: number}> = ({x, y, w, h, at, l = 70}) => {
  const t = useT();
  const p = prog(t, at, 0.4, back);
  const off = (1 - p) * 40;
  const b = `6px solid ${C.ouro}`;
  const c: React.CSSProperties = {position: 'absolute', width: l, height: l, opacity: p};
  return (
    <>
      <div style={{...c, left: x - off, top: y - off, borderLeft: b, borderTop: b}} />
      <div style={{...c, left: x + w - l + off, top: y - off, borderRight: b, borderTop: b}} />
      <div style={{...c, left: x - off, top: y + h - l + off, borderLeft: b, borderBottom: b}} />
      <div style={{...c, left: x + w - l + off, top: y + h - l + off, borderRight: b, borderBottom: b}} />
    </>
  );
};

// vídeo DENTRO das letras (o texto continua na frente: a imagem aparece pelas letras)
const TextoVideo: React.FC<{children: React.ReactNode; video: React.ReactNode; fundo?: string}> = ({children, video, fundo = '#3B2513'}) => (
  <AbsoluteFill style={{background: fundo, isolation: 'isolate'}}>
    <AbsoluteFill style={{background: '#553923'}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{mixBlendMode: 'multiply'}}>{video}</AbsoluteFill>
  </AbsoluteFill>
);

// transição: faixas diagonais da identidade varrendo a tela (cobre o corte)
const Varredura: React.FC = () => {
  const t = useT();
  const cores = [C.terra, C.ouro, C.creme];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {cores.map((c, i) => {
        const p = interpolate(t, [i * 0.04, 0.5 + i * 0.04], [0, 1], {...cl, easing: Easing.bezier(0.7, 0, 0.3, 1)});
        const x = -1900 + p * 3900;
        return <div key={i} style={{position: 'absolute', top: -400, left: x, width: 700 - i * 160, height: H + 800, background: c, transform: 'skewX(-18deg)'}} />;
      })}
    </AbsoluteFill>
  );
};

// transição: faixa quadriculada de linha de chegada
const Chegada: React.FC = () => {
  const t = useT();
  const p = interpolate(t, [0, 0.45], [0, 1], {...cl, easing: Easing.bezier(0.6, 0, 0.4, 1)});
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: -500 + p * (H + 1000) - 250,
          height: 500,
          transform: 'skewY(-8deg)',
          backgroundColor: C.cafe,
          backgroundImage: `conic-gradient(${C.creme} 25%, ${C.cafe} 0 50%, ${C.creme} 0 75%, ${C.cafe} 0)`,
          backgroundSize: '100px 100px',
          boxShadow: `0 0 0 14px ${C.ouro}`,
        }}
      />
    </AbsoluteFill>
  );
};

// acabamento: granulação + vinheta
const Acabamento: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,10,4,0.45) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id="gr">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 50} />
        </filter>
        <rect width={W} height={H} filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

const Bloco: React.FC<{top: number; children: React.ReactNode; align?: 'center' | 'left'}> = ({top, children, align = 'center'}) => (
  <div style={{position: 'absolute', left: ESQ, width: LARG, top, textAlign: align, color: C.creme, textShadow: sombra}}>{children}</div>
);

// ================= 1. ABERTURA =================
const Abertura: React.FC = () => {
  const t = useT();
  const brasao = prog(t, 0.05, 0.6, back);
  return (
    <AbsoluteFill>
      <Tremor em={[0.2, 0.75]}>
        <Camera dur={4.4} z={[1.25, 1.12]} origin="50% 60%">
          <Rampa src="video/chegada.mp4" segs={[[0, 0.6, 0.45], [0.6, 5.5, 1.5]]} />
        </Camera>
      </Tremor>
      <Escuro de={640} ate={1420} forca={0.7} />
      <div style={{position: 'absolute', left: ESQ + LARG / 2 - 90, top: TOPO, width: 180, transform: `translateY(${(1 - brasao) * -160}px) scale(${0.6 + brasao * 0.4})`, opacity: Math.min(1, brasao * 2)}}>
        <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 180, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))'}} />
      </div>
      <Bloco top={700}>
        <div style={{...cond(90, {color: C.ouro}), transform: `scale(${1 + (1 - prog(t, 0.15, 0.35)) * 2.5})`, opacity: prog(t, 0.15, 0.15)}}>VI</div>
        <Letras txt="GRANDE PRÊMIO" at={0.25} st={0.03} style={cond(138)} modo="bate" />
        <Letras txt="LAGOA DO JATOBÁ" at={0.55} st={0.03} style={cond(112)} modo="sobe" />
        <div style={{marginTop: 18}}>
          <Linha at={0.9} w={620} />
        </div>
        <div style={{marginTop: 22}}>
          <Revela at={1.15}>
            <div style={cond(72, {color: C.ouro, letterSpacing: 3})}>25, 26 E 27 DE DEZEMBRO</div>
          </Revela>
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ================= 2. LOCAL =================
const Pino: React.FC = () => (
  <svg width={74} height={96} viewBox="0 0 40 52" style={{display: 'block', filter: 'drop-shadow(0 6px 12px rgba(20,10,4,0.6))'}}>
    <path d="M20 1C9.5 1 1 9.4 1 19.8 1 33.5 20 51 20 51s19-17.5 19-31.2C39 9.4 30.5 1 20 1z" fill={C.ouro} />
    <circle cx="20" cy="19.5" r="7.5" fill={C.cafe} />
  </svg>
);
const Local: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const a = (k: string) => P('local', k) - t0 - 0.1;
  const pin = prog(t, a('chelou') - 0.1, 0.55, back);
  return (
    <AbsoluteFill>
      <Camera dur={6.4} z={[1.04, 1.2]} x={[0, -30]} origin="45% 45%">
        <Vid src="video/torcida_a.mp4" />
      </Camera>
      <Escuro de={950} ate={1560} forca={0.72} />
      {/* pino cai e ondas se espalham */}
      <div style={{position: 'absolute', left: ESQ + LARG / 2 - 37, top: 990, transform: `translateY(${(1 - pin) * -260}px)`, opacity: Math.min(1, pin * 3)}}>
        <Pino />
      </div>
      {[0, 1, 2].map((i) => {
        const p = ((t - a('chelou') - 0.35 - i * 0.35) % 1.05) / 1.05;
        if (t < a('chelou') + 0.35 + i * 0.35) return null;
        return (
          <div
            key={i}
            style={{position: 'absolute', left: ESQ + LARG / 2 - 90 * p - 10, top: 1083 - 22 * p, width: 180 * p + 20, height: 44 * p + 6, borderRadius: '50%', border: `4px solid ${C.ouro}`, opacity: 1 - p}}
          />
        );
      })}
      <Bloco top={1110}>
        <Revela at={a('chelou') + 0.1} d={0.5}>
          <div style={cond(120)}>QUIXELÔ - CEARÁ</div>
        </Revela>
        <Letras txt="Hipódromo Lagoa do Jatobá" at={a('hipódromo')} st={0.018} style={{fontFamily: F.serif, fontWeight: 900, fontSize: 60, marginTop: 14}} />
        <div style={{marginTop: 12}}>
          <Linha at={a('diássis') - 0.1} w={360} h={4} />
        </div>
        <div style={{...rotulo(34), marginTop: 12, opacity: prog(t, a('diássis'), 0.3), letterSpacing: interpolate(prog(t, a('diássis'), 0.8), [0, 1], [30, 9])}}>DIASSIS FERREIRA LIMA</div>
      </Bloco>
      <Cantos x={50} y={TOPO - 20} w={980} h={1260} at={0.05} />
    </AbsoluteFill>
  );
};

// ================= 3. 5 CHAVES / 6 COMPETIDORES / 300 METROS =================
const Chaves: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const at = [P('chaves', 'Cinco'), P('chaves', 'seis'), P('chaves', '300')].map((x) => x - t0 - 0.08);
  const i = t < at[1] ? 0 : t < at[2] ? 1 : 2;
  const itens = [
    [5, 'CHAVES'],
    [6, 'GRANDES COMPETIDORES'],
    [300, 'METROS'],
  ] as const;
  const [n, txt] = itens[i];
  const p = prog(t, at[i], 0.45);
  const val = Math.round(n * prog(t, at[i], 0.5, Easing.out(Easing.cubic)));
  const big = i === 2 ? 470 : 640;
  const conteudo = (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: i === 2 ? 470 : 330, textAlign: 'center', color: '#fff', ...cond(big, {lineHeight: 0.8, letterSpacing: -6}), transform: `scale(${1.5 - p * 0.5})`, opacity: p}}>{val}</div>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      <Tremor em={at} forca={10}>
        <TextoVideo
          video={
            <Camera dur={4.5} z={[1.15, 1.3]}>
              <Rampa src="video/torcida_b.mp4" segs={[[4.5, 6.0, 0.6], [6.0, 9.6, 1.4]]} />
            </Camera>
          }
        >
          {conteudo}
        </TextoVideo>
        <Listras op={0.05} />
      </Tremor>
      {/* contorno dourado deslocado, para dar volume ao número */}
      <div style={{position: 'absolute', left: 0, right: 0, top: (i === 2 ? 470 : 330) + 14, textAlign: 'center', color: 'transparent', WebkitTextStroke: `4px ${C.ouro}`, ...cond(big, {lineHeight: 0.8, letterSpacing: -6}), transform: `translateX(14px) scale(${1.5 - p * 0.5})`, opacity: p * 0.9}}>
        {val}
      </div>
      <Bloco top={i === 2 ? 900 : 1010} key={i}>
        <Letras txt={txt} at={at[i] + 0.12} st={0.02} style={cond(txt.length > 10 ? 104 : 150, {letterSpacing: 4})} modo="gira" />
        <div style={{marginTop: 16}}>
          <Linha at={at[i] + 0.3} w={300} />
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ================= 4. MUST GO REASON =================
const MustGo: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const pw = 860;
  const ph = (1500 * pw) / 1125;
  const px = (W - pw) / 2;
  const py = 560;
  const e = prog(t, 0, 0.6);
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      <Img src={staticFile('fotos/must_go_reason.jpg')} style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, objectFit: 'cover', filter: 'blur(34px) brightness(0.45)'}} />
      <Listras op={0.06} vel={30} />
      <Particulas seed="mg" n={50} />
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, transform: `translateX(${(1 - e) * 500}px) scale(${1.08 - 0.05 * prog(t, 0, 3.9, Easing.linear)}) rotate(${(1 - e) * 6}deg)`, opacity: e, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
        <Img src={staticFile('fotos/must_go_reason.jpg')} style={{width: pw, height: ph}} />
        <Brilho at={P('mustgo', 'Must') - t0 - 0.15} d={0.9} />
      </div>
      <Moldura x={px - 16} y={py - 16} w={pw + 32} h={Math.min(ph + 32, 1536 - py + 16)} at={0.25} d={0.9} />
      <Bloco top={TOPO - 10}>
        <Letras txt="TODOS FILHOS DO" at={P('mustgo', 'todos') - t0 - 0.1} st={0.02} style={rotulo(46, {color: C.ouro})} />
        <Letras txt="CONSAGRADO REPRODUTOR" at={P('mustgo', 'consagrado') - t0 - 0.1} st={0.02} style={cond(68, {letterSpacing: 1})} modo="bate" />
      </Bloco>
    </AbsoluteFill>
  );
};

// ================= 5. ANIMAIS: 2,5 s cada, dois ângulos, card de competidor =================
type Ficha = {id: string; seg: SegKey; chave: string; nome: string; filiacao: string; rep: string; treinador: string};
const FICHAS: Ficha[] = [
  {id: 'cheetara', seg: 'cheetara', chave: '01', nome: 'CHEETARA REASON WCP', filiacao: 'Must Go Reason SA x Princess Kremlin H2C (Kremlin Daring)', rep: 'Stud Canaã / Juju do Peixe / IP Ranch', treinador: 'Ninha'},
  {id: 'iconic', seg: 'iconic', chave: '01', nome: 'ICONIC REASON', filiacao: 'Must Go Reason SA x Jet Opener For Me (Corona For Me)', rep: 'Stud Canaã / Juju do Peixe / IP Ranch', treinador: 'Ninha'},
  {id: 'cleopatra', seg: 'cleopatra', chave: '02', nome: 'CLEOPATRA REASON', filiacao: 'Must Go Reason SA x Ipanema Jess DRB (Gold Medal Jess)', rep: 'Stud Favela', treinador: 'Leonardo (Leleco)'},
  {id: 'luiz', seg: 'luiz', chave: '03', nome: 'LUIZ REASON FHSP', filiacao: 'Must Go Reason SA x La Coronita RLT (Fantastic Corona JR)', rep: 'Fabio do Churros', treinador: 'Diego'},
  {id: 'it', seg: 'it', chave: '04', nome: 'IT REASON', filiacao: 'Must Go Reason SA x Viva Granite (Granite Lake)', rep: 'Stud Maximo / NR Assessoria', treinador: 'T. Cunha'},
  {id: 'luis', seg: 'luis', chave: '05', nome: 'LUIS REASON', filiacao: 'Must Go Reason SA x Aruna Stone Manata (SC Chiseled In Stone)', rep: 'Sony Nunes', treinador: 'Edilson / Berg'},
];
const ANI0 = 19.2;
const AD = 2.5;
const JX = 70;
const JY = 300;
const JW = 940;
const JH = 820;
const recorte = 'polygon(0 0, calc(100% - 60px) 0, 100% 60px, 100% 100%, 60px 100%, 0 calc(100% - 60px))';

const LinhaFicha: React.FC<{r: string; txt: string; at: number}> = ({r, txt, at}) => {
  const t = useT();
  const p = prog(t, at, 0.22);
  return (
    <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 33, lineHeight: 1.2, marginTop: 7, opacity: p, transform: `translateX(${(1 - p) * -40}px)`}}>
      <span style={{color: C.ouro, fontWeight: 800}}>{r}: </span>
      {txt}
    </div>
  );
};

const Animal: React.FC<{f: Ficha; idx: number}> = ({f, idx}) => {
  const t = useT();
  const t0 = ANI0 + idx * AD;
  const corte = snap(t0 + 1.15) - t0; // troca de ângulo na batida
  const b = t >= corte;
  const k = b ? 1 : 0;
  const tk = b ? t - corte : t;
  const punch = 1 + 0.07 * (1 - prog(tk, 0, 0.3)); // soco de câmera em cada corte
  const entra = idx === 0 ? prog(t, 0, 0.45) : 1;
  const nomeSize = Math.min(118, Math.floor(LARG / (f.nome.length * 0.52)));
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      {/* fundo: o mesmo take desfocado + listras */}
      <Sequence from={b ? s2f(corte) : 0} layout="none" key={`bg${k}`}>
        <OffthreadVideo src={staticFile(`animais3/${f.id}_${k}_bg.mp4`)} muted style={{position: 'absolute', left: -60, top: -100, width: W + 120, height: H + 200, objectFit: 'cover', filter: 'brightness(0.5) saturate(1.2)'}} />
      </Sequence>
      <Listras op={0.07} vel={80} />
      {/* janela de transmissão com o cavalo */}
      <div style={{position: 'absolute', left: JX, top: JY, width: JW, height: JH, clipPath: recorte, overflow: 'hidden', transform: `scale(${0.85 + 0.15 * entra})`, opacity: entra}}>
        <Sequence from={b ? s2f(corte) : 0} layout="none" key={`v${k}`}>
          <OffthreadVideo src={staticFile(`animais3/${f.id}_${k}.mp4`)} muted style={{width: JW, height: JH, transform: `scale(${punch * (1 + tk * 0.02)})`}} />
        </Sequence>
      </div>
      <Cantos x={JX - 14} y={JY - 14} w={JW + 28} h={JH + 28} at={0} l={60} />
      {/* selo da chave */}
      <div style={{position: 'absolute', left: JX + 30, top: JY + 26, padding: '6px 18px 4px', background: C.ouro, color: C.cafe, clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)', ...rotulo(34, {letterSpacing: 6, fontWeight: 800}), transform: `translateX(${(1 - prog(t, 0.05, 0.3, back)) * -260}px)`}}>
        CHAVE {f.chave}
      </div>
      {/* card do competidor */}
      <div style={{position: 'absolute', left: 40, width: 1000, top: 1145, height: 388, background: 'rgba(22,12,5,0.86)', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 40px 100%, 0 calc(100% - 40px))'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: 6, width: '100%', background: C.ouro, transform: `scaleX(${prog(t, 0, 0.4)})`, transformOrigin: '0 0'}} />
        {/* barra de tempo do animal */}
        <div style={{position: 'absolute', left: 40, bottom: 0, height: 5, width: 960, background: 'rgba(233,184,104,0.25)'}}>
          <div style={{height: '100%', width: `${interpolate(t, [0, AD], [0, 100], cl)}%`, background: C.ouro}} />
        </div>
      </div>
      <Bloco top={1172} align="left">
        <Letras txt={f.nome} at={0.03} st={0.014} d={0.3} style={cond(nomeSize, {lineHeight: 1})} modo="bate" />
        <div style={{marginTop: 6}}>
          <LinhaFicha r="Filiação" txt={f.filiacao} at={0.28} />
          <LinhaFicha r="Representação" txt={f.rep} at={0.36} />
          <LinhaFicha r="Treinador" txt={f.treinador} at={0.44} />
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ================= PROGRAMAÇÃO =================
// calendário que vira a folha
const Calendario: React.FC<{num: string; dia: string}> = ({num, dia}) => {
  const t = useT();
  const p = prog(t, 0, 0.5, back);
  return (
    <div style={{position: 'absolute', left: ESQ, top: TOPO, display: 'flex', alignItems: 'center', gap: 26, perspective: 900}}>
      <div style={{width: 230, height: 250, borderRadius: 22, background: C.creme, boxShadow: '0 20px 40px rgba(0,0,0,0.45)', overflow: 'hidden', transform: `rotateX(${(1 - p) * -95}deg)`, transformOrigin: '50% 0'}}>
        <div style={{height: 64, background: C.terra, color: C.creme, textAlign: 'center', ...rotulo(26, {lineHeight: '64px', letterSpacing: 5})}}>DEZEMBRO</div>
        <div style={{textAlign: 'center', color: C.cafe, ...cond(170, {lineHeight: '186px'})}}>{num}</div>
      </div>
      <div style={{color: C.creme, textShadow: sombra}}>
        <Letras txt={dia} at={0.15} st={0.03} style={cond(120)} modo="bate" />
        <div style={{marginTop: 8}}>
          <Linha at={0.3} w={260} centro={false} />
        </div>
      </div>
    </div>
  );
};
// linha do tempo dos horários
const Agenda: React.FC<{top: number; itens: {h: string; txt: string; sub?: string; at: number; destaque?: boolean}[]}> = ({top, itens}) => {
  const t = useT();
  const fim = itens[itens.length - 1].at;
  const alt = itens.length * 190;
  return (
    <div style={{position: 'absolute', left: ESQ, top, width: LARG, color: C.creme, textShadow: sombra}}>
      <div style={{position: 'absolute', left: 18, top: 20, width: 5, height: alt - 70, background: 'rgba(255,246,230,0.3)'}}>
        <div style={{width: '100%', height: `${interpolate(t, [itens[0].at, fim + 0.3], [0, 100], cl)}%`, background: C.ouro}} />
      </div>
      {itens.map((it, i) => {
        const p = prog(t, it.at, 0.4);
        const dot = prog(t, it.at, 0.3, back);
        return (
          <div key={i} style={{position: 'relative', paddingLeft: 70, marginBottom: 36, minHeight: 150}}>
            <div style={{position: 'absolute', left: 0, top: 10, width: 40, height: 40, borderRadius: 40, background: C.ouro, transform: `scale(${dot})`, boxShadow: `0 0 26px ${C.ouro}`}} />
            <div style={{clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`}}>
              <div style={{...cond(58, {color: C.ouro, letterSpacing: 2})}}>{it.h}</div>
              <div style={cond(it.destaque ? 118 : 88, {color: it.destaque ? C.ouro : C.creme})}>{it.txt}</div>
              {it.sub ? <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 46}}>{it.sub}</div> : null}
            </div>
            {it.destaque ? <Brilho at={it.at + 0.4} d={0.8} /> : null}
          </div>
        );
      })}
    </div>
  );
};

const Sexta: React.FC<{t0: number}> = ({t0}) => (
  <AbsoluteFill>
    <Camera dur={3.8} z={[1.06, 1.16]} x={[20, -20]}>
      <Vid src="video/desfile.mp4" />
    </Camera>
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.55), rgba(22,12,5,0) 30%, rgba(22,12,5,0) 45%, rgba(22,12,5,0.85) 70%)'}} />
    <Calendario num="25" dia="SEXTA" />
    <Agenda
      top={1020}
      itens={[
        {h: '17h20', txt: 'APRESENTAÇÃO DOS ANIMAIS', at: P('sexta', 'apresentação') - t0 - 0.1},
        {h: '19h00', txt: 'JOGO DA PEDRA', sub: 'Enfrene', at: P('sexta', 'jogo') - t0 - 0.1},
      ]}
    />
  </AbsoluteFill>
);

const Sabado: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const at = P('sabado', 'classificatórias') - t0 - 0.15;
  return (
    <AbsoluteFill>
      <Camera dur={2.2} z={[1.08, 1.16]}>
        <Rampa src="video/torcida_b.mp4" segs={[[8.0, 8.5, 0.5], [8.5, 11, 1.3]]} />
      </Camera>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.55), rgba(22,12,5,0) 30%, rgba(22,12,5,0) 50%, rgba(22,12,5,0.85) 72%)'}} />
      <Calendario num="26" dia="SÁBADO" />
      <Bloco top={1110}>
        <Letras txt="CLASSIFICATÓRIAS" at={at} st={0.02} style={cond(118)} modo="bate" />
        <div style={{display: 'flex', justifyContent: 'center', gap: 24, marginTop: 20}}>
          {['16h00', '16h40', '17h20'].map((h, i) => {
            const p = prog(t, at + 0.25 + i * 0.12, 0.3, back);
            return (
              <div key={h} style={{padding: '8px 22px', borderRadius: 12, border: `4px solid ${C.ouro}`, color: C.ouro, ...cond(60), transform: `scale(${p})`, textShadow: 'none', background: 'rgba(22,12,5,0.5)'}}>
                {h}
              </div>
            );
          })}
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

const Noite: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const logo = prog(t, P('noite', 'Medeiros') - t0 - 0.25, 0.55, back);
  const bate = BT.filter((b) => b > t0 && b < t0 + 2.9).map((b) => b - t0);
  const pulse = bate.reduce((a, b) => (t >= b && t - b < 0.2 ? 1 - (t - b) / 0.2 : a), 0);
  return (
    <AbsoluteFill style={{background: '#24130E'}}>
      <Camera dur={2.9} z={[1.35, 1.25]}>
        <Vid src="video/palco_fundo.mp4" style={{filter: 'blur(14px) brightness(0.6) saturate(1.3) sepia(0.2)'}} />
      </Camera>
      <Feixes op={0.4} />
      <Particulas seed="nt" n={30} op={0.5} />
      <Bloco top={TOPO}>
        <Letras txt="SÁBADO À NOITE" at={0} st={0.02} style={rotulo(44)} />
        <div style={{transform: `scale(${1 + pulse * 0.04})`}}>
          <Letras txt="MUITO FORRÓ" at={P('noite', 'muito') - t0 - 0.1} st={0.03} style={cond(160, {color: C.ouro})} modo="bate" />
        </div>
      </Bloco>
      <div style={{position: 'absolute', left: ESQ + LARG / 2 - 300, top: 680, width: 600, transform: `scale(${logo}) rotate(${(1 - logo) * -12}deg)`}}>
        <Img src={staticFile('logos/medeiros_club.png')} style={{width: 600, filter: 'drop-shadow(0 24px 40px rgba(10,5,5,0.6))'}} />
      </div>
    </AbsoluteFill>
  );
};

const Cantor: React.FC<{src: string; from?: number; nome: string; kicker: string; dur: number; z?: [number, number]; origin?: string; rate?: number; extra?: React.ReactNode}> = ({
  src,
  from = 0,
  nome,
  kicker,
  dur,
  z = [1.12, 1.04],
  origin = '50% 40%',
  rate = 1,
  extra,
}) => {
  const t = useT();
  const size = Math.min(150, Math.floor(LARG / (nome.length * 0.5)));
  return (
    <AbsoluteFill style={{background: '#24130E'}}>
      <Tremor em={[0.05]} forca={10}>
        <Camera dur={dur} z={z} origin={origin}>
          <Vid src={src} from={from} rate={rate} />
        </Camera>
      </Tremor>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.4), rgba(22,12,5,0) 20%, rgba(22,12,5,0) 55%, rgba(22,12,5,0.88) 75%)'}} />
      <Bloco top={1190}>
        <Revela at={0}>
          <div style={rotulo(34, {color: C.ouro})}>{kicker}</div>
        </Revela>
        <Letras txt={nome} at={0.04} st={0.02} d={0.35} style={cond(size)} modo="bate" />
        <div style={{marginTop: 10}}>
          <Linha at={0.25} w={420} />
        </div>
        {extra}
      </Bloco>
    </AbsoluteFill>
  );
};

const Domingo: React.FC<{t0: number}> = ({t0}) => (
  <AbsoluteFill>
    <Camera dur={3.3} z={[1.06, 1.16]} origin="50% 65%">
      <Rampa src="video/torcida_b.mp4" segs={[[0, 4, 1]]} />
    </Camera>
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.55), rgba(22,12,5,0) 30%, rgba(22,12,5,0) 42%, rgba(22,12,5,0.88) 66%)'}} />
    <Calendario num="27" dia="DOMINGO" />
    <Agenda
      top={930}
      itens={[
        {h: '16h20', txt: 'CONSOLAÇÃO', at: P('domingo', 'consolação') - t0 - 0.15},
        {h: '17h20', txt: 'A GRANDE FINAL', at: P('domingo', 'grande') - t0 - 0.15, destaque: true},
      ]}
    />
  </AbsoluteFill>
);

const Shows: React.FC = () => {
  const t = useT();
  const eco = [0, 1, 2].map((i) => {
    const p = ((t - 0.55 - i * 0.25) % 0.9) / 0.9;
    return t < 0.55 + i * 0.25 ? null : p;
  });
  return (
    <AbsoluteFill style={{background: '#24130E'}}>
      <Camera dur={2} z={[1.15, 1.05]}>
        <Vid src="video/palco.mp4" from={1} />
      </Camera>
      <Feixes op={0.3} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.7), rgba(22,12,5,0) 40%)'}} />
      <Bloco top={TOPO}>
        <Letras txt="ENCERRANDO A PROGRAMAÇÃO" at={0} st={0.012} style={rotulo(38)} />
        <div style={{position: 'relative'}}>
          {eco.map((p, i) =>
            p === null ? null : (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 0, color: 'transparent', WebkitTextStroke: `3px ${C.ouro}`, ...cond(240), transform: `scale(${1 + p * 0.35})`, opacity: (1 - p) * 0.7, textShadow: 'none'}}>
                SHOWS
              </div>
            ),
          )}
          <Letras txt="SHOWS" at={0.35} st={0.04} style={cond(240, {color: C.ouro})} modo="bate" />
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ================= realização / organização =================
const Creditos: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const troca = P('creditos', 'com') - t0 - 0.1;
  const org = t >= troca;
  const tl = org ? t - troca : t;
  const lp = prog(tl, 0.1, 0.55, back);
  return (
    <AbsoluteFill style={{background: C.cafe}}>
      <Camera dur={5.5} z={[1.25, 1.35]}>
        <Img src={staticFile('fotos/corrida2_full.jpg')} style={{position: 'absolute', left: -600, top: 0, width: 2250 * (H / 1744), height: H, filter: 'blur(8px) brightness(0.4) saturate(1.1)'}} />
      </Camera>
      <Listras op={0.06} vel={40} />
      <Particulas seed="cr" n={36} op={0.55} />
      <Moldura x={110} y={TOPO + 120} w={860} h={900} at={0.1} d={1} />
      <Bloco top={TOPO + 190} key={org ? 'o' : 'r'}>
        <Letras txt={org ? 'ORGANIZAÇÃO' : 'REALIZAÇÃO'} at={0} st={0.03} style={rotulo(48)} />
        <div style={{marginTop: 14}}>
          <Linha at={0.15} w={300} />
        </div>
        <div style={{position: 'relative', marginTop: org ? 150 : 50, transform: `scale(${lp})`}}>
          {org ? (
            <Img src={staticFile('logos/capistrano.png')} style={{width: 780, filter: 'drop-shadow(0 14px 26px rgba(10,5,2,0.6))'}} />
          ) : (
            <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 520, filter: 'drop-shadow(0 20px 36px rgba(10,5,2,0.55))'}} />
          )}
        </div>
      </Bloco>
      <Brilho at={(org ? troca : 0) + 0.6} d={0.9} />
    </AbsoluteFill>
  );
};

// ================= torcida: velocidade, emoção, tradição =================
const PalavraVideo: React.FC<{txt: string; video: React.ReactNode}> = ({txt, video}) => {
  const t = useT();
  const p = prog(t, 0, 0.3);
  const size = txt.length > 8 ? 230 : 280;
  return (
    <AbsoluteFill>
      <Tremor em={[0]} forca={16}>
        <TextoVideo video={video}>
          <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{...cond(size, {color: '#fff', letterSpacing: -2}), transform: `scale(${1.6 - 0.6 * p}) rotate(-4deg)`, opacity: Math.min(1, p * 2)}}>{txt}</div>
          </AbsoluteFill>
        </TextoVideo>
      </Tremor>
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
        <div style={{...cond(size, {color: 'transparent', letterSpacing: -2}), WebkitTextStroke: `4px ${C.ouro}`, transform: `translate(12px, 12px) scale(${1.6 - 0.6 * p}) rotate(-4deg)`, opacity: p * 0.9}}>{txt}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Torcida: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const v = snap(P('torcida', 'velocidade') - 0.08) - t0;
  const e = snap(P('torcida', 'emoção') - 0.08) - t0;
  const r = snap(P('torcida', 'tradição') - 0.08) - t0;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s2f(v)}>
        <Camera dur={v} z={[1.1, 1.2]} origin="50% 70%">
          <Rampa src="video/torcida_b.mp4" segs={[[4, 6, 0.6], [6, 12, 1]]} />
        </Camera>
        <Escuro de={600} ate={1400} forca={0.65} />
        <Bloco top={680}>
          <Letras txt="PREPARE SUA" at={0} st={0.02} style={rotulo(52)} />
          <Letras txt="TORCIDA" at={P('torcida', 'torcida') - t0 - 0.2} st={0.035} style={cond(230)} modo="bate" />
          <div style={{marginTop: 14}}>
            <Revela at={P('torcida', 'três') - t0 - 0.1}>
              <div style={cond(80, {color: C.ouro})}>3 DIAS DE</div>
            </Revela>
          </div>
        </Bloco>
      </Sequence>
      <Sequence from={s2f(v)} durationInFrames={s2f(e) - s2f(v)}>
        <PalavraVideo txt="VELOCIDADE" video={<Camera dur={1} z={[1.2, 1.3]}><Rampa src="video/chegada.mp4" segs={[[0.8, 3, 1.6]]} /></Camera>} />
      </Sequence>
      <Sequence from={s2f(e)} durationInFrames={s2f(r) - s2f(e)}>
        <PalavraVideo txt="EMOÇÃO" video={<Camera dur={1} z={[1.2, 1.3]} origin="50% 75%"><Vid src="video/torcida_b.mp4" from={8.6} /></Camera>} />
      </Sequence>
      <Sequence from={s2f(r)}>
        <PalavraVideo
          txt="TRADIÇÃO"
          video={
            <Camera dur={1.5} z={[1.15, 1.25]}>
              <Img src={staticFile('fotos/corrida1_full.jpg')} style={{position: 'absolute', left: -800, top: 0, width: 2250 * (H / 1348), height: H}} />
            </Camera>
          }
        />
      </Sequence>
      {t < 0 ? null : null}
    </AbsoluteFill>
  );
};

// ================= final: monta na batida e fica parado nos últimos 3 s =================
const Final: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const a = (k: SegKey, w: string) => snap(P(k, w) - 0.1) - t0;
  const br = prog(t, 0, 0.6, back);
  const marca = prog(t, a('turfe', 'Ceará') + 0.25, 0.45, back);
  return (
    <AbsoluteFill style={{background: C.cafe}}>
      <Camera dur={4} z={[1.3, 1.2]}>
        <Img src={staticFile('fotos/corrida2_full.jpg')} style={{position: 'absolute', left: -700, top: 0, width: 2250 * (H / 1744), height: H, filter: 'brightness(0.5) saturate(1.1)'}} />
      </Camera>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.3), rgba(22,12,5,0.75) 35%, rgba(22,12,5,0.88) 100%)'}} />
      <Listras op={0.05} vel={30} />
      <Particulas seed="fn" n={40} op={0.5} />
      <div style={{position: 'absolute', left: ESQ + LARG / 2 - 115, top: TOPO - 10, width: 230, transform: `scale(${br})`}}>
        <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 230, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.5))'}} />
      </div>
      <Bloco top={590}>
        <div style={{...cond(70, {color: C.ouro}), transform: `scale(${1 + (1 - prog(t, a('titulo', 'Grande'), 0.35)) * 2})`, opacity: prog(t, a('titulo', 'Grande'), 0.15)}}>VI</div>
        <Letras txt="GRANDE PRÊMIO" at={a('titulo', 'Grande')} st={0.025} style={cond(140)} modo="bate" />
        <Letras txt="LAGOA DO JATOBÁ" at={a('titulo', 'Lagoa')} st={0.025} style={cond(116)} />
        <div style={{marginTop: 16}}>
          <Linha at={a('titulo', 'Lagoa') + 0.3} w={560} />
        </div>
        <div style={{marginTop: 18}}>
          <Revela at={a('turfe', 'encontro')}>
            <div style={cond(66, {color: C.ouro, letterSpacing: 2})}>25, 26 E 27 DE DEZEMBRO</div>
          </Revela>
        </div>
        <Letras txt="QUIXELÔ - CEARÁ" at={a('turfe', 'Quichelo')} st={0.02} style={rotulo(46, {marginTop: 10})} />
        <div style={{display: 'inline-block', marginTop: 28, padding: '12px 36px', borderRadius: 14, background: C.ouro, color: C.cafe, textShadow: 'none', ...cond(64, {letterSpacing: 3}), transform: `scale(${marca})`, position: 'relative', overflow: 'hidden'}}>
          MARQUE SUA TURMA!
        </div>
      </Bloco>
      <div style={{position: 'absolute', left: ESQ, width: LARG, top: 1300, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', opacity: prog(t, a('turfe', 'Ceará') + 0.45, 0.4), transform: `translateY(${(1 - prog(t, a('turfe', 'Ceará') + 0.45, 0.4)) * 40}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, color: C.creme}}>
          <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{height: 170}} />
          <div>
            <div style={rotulo(24, {color: C.ouro, letterSpacing: 6})}>REALIZAÇÃO</div>
            <div style={cond(40, {lineHeight: 1.05})}>
              Hipódromo
              <br />
              Lagoa do Jatobá
            </div>
          </div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={rotulo(24, {color: C.ouro, letterSpacing: 6, marginBottom: 12})}>ORGANIZAÇÃO</div>
          <Img src={staticFile('logos/capistrano.png')} style={{height: 118}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

function EdsonLocal({t0}: {t0: number}) {
  const at = P('shows', 'no') - t0 - 0.1;
  return <Letras txt="no Hipódromo Lagoa do Jatobá" at={at} st={0.012} style={{fontFamily: F.serif, fontWeight: 900, fontSize: 50, marginTop: 10}} />;
}


// ================= ABERTURA NOVA (0 a 10,85 s) =================
const extr = (n = 9) =>
  Array.from({length: n}, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < n - 3 ? C.terra : C.cafe}`).join(', ') + ', 14px 22px 30px rgba(0,0,0,0.55)';

// raios girando atrás da medalha
const Raios: React.FC<{cx: number; cy: number; op?: number}> = ({cx, cy, op = 0.22}) => {
  const t = useT();
  return (
    <AbsoluteFill
      style={{
        opacity: op,
        mixBlendMode: 'screen',
        background: `repeating-conic-gradient(from ${t * 12}deg at ${cx}px ${cy}px, rgba(255,214,150,0.9) 0deg 4deg, transparent 4deg 15deg)`,
        WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, #000 0, #000 30%, transparent 70%)`,
      }}
    />
  );
};

// riscos de velocidade passando
const Velocidade: React.FC<{op?: number; seed: string}> = ({op = 0.3, seed}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 26}).map((_, i) => {
        const y = random(`${seed}y${i}`) * H;
        const w = 160 + random(`${seed}w${i}`) * 420;
        const v = 1600 + random(`${seed}v${i}`) * 1800;
        const x = W + 300 - ((random(`${seed}x${i}`) * (W + 900) + t * v) % (W + 900));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: 3, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${i % 3 ? C.creme : C.ouro})`, opacity: op}} />;
      })}
    </AbsoluteFill>
  );
};

// medalha dourada com o vídeo dentro, anéis girando
const MCX = 540;
const MCY = 905;
const MR = 330;
const Medalha: React.FC<{cortes: {at: number; el: React.ReactNode}[]}> = ({cortes}) => {
  const t = useT();
  const e = prog(t, 0.08, 0.6, back);
  const atual = cortes.filter((c) => t >= c.at).length - 1;
  const c = cortes[Math.max(0, atual)];
  const tk = t - c.at;
  const punch = 1 + 0.12 * (1 - prog(tk, 0, 0.3));
  const ticks = Array.from({length: 72});
  return (
    <div style={{position: 'absolute', left: MCX - MR - 60, top: MCY - MR - 60, width: (MR + 60) * 2, height: (MR + 60) * 2, transform: `scale(${e}) rotate(${(1 - e) * -40}deg)`}}>
      <svg width={(MR + 60) * 2} height={(MR + 60) * 2} style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${t * 18}deg)`}}>
        {ticks.map((_, i) => {
          const a = (i / ticks.length) * Math.PI * 2;
          const r1 = MR + 30;
          const r2 = MR + (i % 6 === 0 ? 56 : 42);
          return <line key={i} x1={MR + 60 + Math.cos(a) * r1} y1={MR + 60 + Math.sin(a) * r1} x2={MR + 60 + Math.cos(a) * r2} y2={MR + 60 + Math.sin(a) * r2} stroke={C.ouro} strokeWidth={i % 6 === 0 ? 5 : 2.5} />;
        })}
      </svg>
      <svg width={(MR + 60) * 2} height={(MR + 60) * 2} style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${-t * 30}deg)`}}>
        <circle cx={MR + 60} cy={MR + 60} r={MR + 18} fill="none" stroke={C.creme} strokeWidth={3} strokeDasharray="18 14" opacity={0.8} />
      </svg>
      <div style={{position: 'absolute', left: 60, top: 60, width: MR * 2, height: MR * 2, borderRadius: '50%', overflow: 'hidden', border: `10px solid ${C.ouro}`, boxShadow: `0 0 60px rgba(233,184,104,0.5), inset 0 0 40px rgba(0,0,0,0.5)`, background: C.cafe}}>
        <Sequence from={s2f(c.at)} layout="none" key={atual}>
          <div style={{position: 'absolute', inset: -10, transform: `scale(${punch})`}}>{c.el}</div>
        </Sequence>
      </div>
    </div>
  );
};
const NaMedalha: React.FC<{src: string; from?: number; ox?: string}> = ({src, from = 0, ox = '50%'}) => (
  <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${ox} 50%`, filter: 'saturate(1.1) contrast(1.06)'}} />
);

// ingressos das datas
const Ingresso: React.FC<{dia: string; num: string; at: number}> = ({dia, num, at}) => {
  const t = useT();
  const p = prog(t, at, 0.45, back);
  return (
    <div
      style={{
        width: 250,
        height: 112,
        position: 'relative',
        transform: `perspective(700px) rotateY(${(1 - p) * 100}deg) scale(${0.6 + 0.4 * p})`,
        opacity: Math.min(1, p * 3),
        background: `radial-gradient(circle at 0 50%, transparent 16px, ${C.creme} 17px), radial-gradient(circle at 100% 50%, transparent 16px, ${C.creme} 17px)`,
        backgroundSize: '51% 100%',
        backgroundPosition: 'left, right',
        backgroundRepeat: 'no-repeat',
        boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div style={{width: 78, height: '100%', borderRight: `3px dashed ${C.terra}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...rotulo(24, {color: C.terra, letterSpacing: 3}), transform: 'rotate(-90deg)'}}>{dia}</div>
      </div>
      <div style={{flex: 1, textAlign: 'center', color: C.cafe, ...cond(96, {lineHeight: 1})}}>{num}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, background: C.ouro}} />
    </div>
  );
};

const Abertura4: React.FC = () => {
  const t = useT();
  const d = seg('datas').palavras;
  const a25 = snap(d['25'] - 0.05);
  const a26 = snap(d['26'] - 0.05);
  const a27 = snap(d['27'] - 0.05);
  const br = prog(t, 0.05, 0.6, back);
  const vi = prog(t, 0.3, 0.35);
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      {/* fundo: a chegada correndo, escurecida e aquecida */}
      <Tremor em={[0.3, a25, a26, a27]} forca={9}>
        <Camera dur={4.4} z={[1.35, 1.15]} origin="50% 35%">
          <Rampa src="video/chegada.mp4" segs={[[0.5, 1.0, 0.4], [1.0, 5.5, 1.6]]} style={{filter: 'brightness(0.42) sepia(0.45) saturate(1.3) blur(2px)'}} />
        </Camera>
      </Tremor>
      <Raios cx={MCX} cy={MCY} />
      <Listras op={0.05} vel={120} />
      <Velocidade seed="ab" op={0.28} />
      <Particulas seed="ab" n={45} op={0.7} />
      <Medalha
        cortes={[
          {at: 0, el: <OffthreadVideo src={staticFile('video/chegada.mp4')} startFrom={20} playbackRate={0.6} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: 'scale(1.6)', transformOrigin: '50% 30%'}} />},
          {at: a25, el: <NaMedalha src="animais3/cheetara_1.mp4" from={0.3} />},
          {at: a26, el: <NaMedalha src="animais3/iconic_1.mp4" from={0.2} />},
          {at: a27, el: <NaMedalha src="animais3/luis_1.mp4" from={0.4} ox="40%" />},
        ]}
      />
      {/* brasão */}
      <div style={{position: 'absolute', left: MCX - 62, top: TOPO - 8, width: 124, transform: `translateY(${(1 - br) * -200}px) rotate(${(1 - br) * 200}deg) scale(${br})`}}>
        <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 124, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.6))'}} />
      </div>
      {/* VI GRANDE PRÊMIO */}
      <div style={{position: 'absolute', left: ESQ, width: LARG, top: 432, textAlign: 'center', color: C.creme, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22}}>
        <div style={{...cond(120, {color: C.ouro, textShadow: extr()}), transform: `scale(${1 + (1 - vi) * 3})`, opacity: Math.min(1, vi * 3)}}>VI</div>
        <Letras txt="GRANDE PRÊMIO" at={0.45} st={0.03} style={cond(104, {textShadow: extr()})} modo="bate" />
      </div>
      {/* LAGOA DO JATOBÁ */}
      <div style={{position: 'absolute', left: ESQ - 20, width: LARG + 40, top: 1262, textAlign: 'center', color: C.creme}}>
        <Letras txt="LAGOA DO JATOBÁ" at={0.7} st={0.03} style={cond(112, {textShadow: extr()})} modo="gira" />
      </div>
      {/* ingressos */}
      <div style={{position: 'absolute', left: ESQ, width: LARG, top: 1392, display: 'flex', justifyContent: 'center', gap: 34}}>
        <Ingresso dia="SEX" num="25" at={a25} />
        <Ingresso dia="SÁB" num="26" at={a26} />
        <Ingresso dia="DOM" num="27" at={a27} />
      </div>
      <div style={{position: 'absolute', left: ESQ, width: LARG, top: 1508, textAlign: 'center'}}>
        <Revela at={snap(d['dezembro'] - 0.05)} d={0.35}>
          <div style={rotulo(28, {color: C.ouro, letterSpacing: 16})}>DEZEMBRO</div>
        </Revela>
      </div>
    </AbsoluteFill>
  );
};

// mapa: cerca de 3,5 s até o hipódromo
const COORD = '6°03\'12"S  ·  39°04\'08"W';
const Mapa4: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const l = seg('local').palavras;
  const q = l['chelou'] - t0 - 0.12;
  const hip = l['lagoa'] - t0 - 0.1;
  const pin = prog(t, hip - 0.35, 0.5, back);
  const typed = Math.floor(interpolate(t, [0.6, 1.6], [0, COORD.length], cl));
  const sai = prog(t, 3.3, 0.2, Easing.in(Easing.cubic));
  const PX = 525;
  const PY = 1090;
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1 + sai * 0.8})`, filter: sai > 0 ? `blur(${sai * 14}px)` : undefined}}>
        <Localizacao speed={1.7} rotulos={false} />
        <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.7), rgba(22,12,5,0) 30%, rgba(22,12,5,0) 65%, rgba(22,12,5,0.7))'}} />
        {/* pino no hipódromo */}
        {[0, 1, 2].map((i) => {
          const st = hip + 0.1 + i * 0.3;
          if (t < st) return null;
          const p = ((t - st) % 0.9) / 0.9;
          return <div key={i} style={{position: 'absolute', left: PX - 110 * p - 10, top: PY - 30 * p - 4, width: 220 * p + 20, height: 60 * p + 8, borderRadius: '50%', border: `5px solid ${C.ouro}`, opacity: 1 - p}} />;
        })}
        <div style={{position: 'absolute', left: PX - 45, top: PY - 116, transform: `translateY(${(1 - pin) * -400}px)`, opacity: Math.min(1, pin * 3)}}>
          <svg width={90} height={117} viewBox="0 0 40 52" style={{filter: 'drop-shadow(0 8px 14px rgba(20,10,4,0.7))'}}>
            <path d="M20 1C9.5 1 1 9.4 1 19.8 1 33.5 20 51 20 51s19-17.5 19-31.2C39 9.4 30.5 1 20 1z" fill={C.ouro} />
            <circle cx="20" cy="19.5" r="7.5" fill={C.cafe} />
          </svg>
        </div>
        {/* cartão do local, abre ao lado do pino */}
        <div style={{position: 'absolute', left: PX - 330, width: 660, top: PY + 40, textAlign: 'center', color: C.creme, textShadow: sombra}}>
          <Revela at={hip + 0.05} d={0.4}>
            <div style={{padding: '12px 26px 10px', background: 'rgba(22,12,5,0.82)', borderTop: `5px solid ${C.ouro}`}}>
              <div style={rotulo(26, {color: C.ouro})}>HIPÓDROMO</div>
              <div style={cond(66)}>LAGOA DO JATOBÁ</div>
            </div>
          </Revela>
        </div>
      </AbsoluteFill>
      {/* topo: localização */}
      <Bloco top={TOPO}>
        <Revela at={0.05} d={0.35}>
          <div style={rotulo(32, {color: C.ouro})}>LOCALIZAÇÃO</div>
        </Revela>
        <Letras txt="QUIXELÔ · CEARÁ" at={q} st={0.025} style={cond(116, {textShadow: extr(7)})} modo="bate" />
        <div style={{marginTop: 14, display: 'inline-block', padding: '6px 18px', background: 'rgba(22,12,5,0.7)', borderRadius: 8, fontFamily: F.sans, fontWeight: 700, fontSize: 32, letterSpacing: 3, opacity: t > 0.55 ? 1 : 0}}>
          {COORD.slice(0, typed)}
          <span style={{opacity: Math.floor(t * 4) % 2 ? 1 : 0, color: C.ouro}}>|</span>
        </div>
      </Bloco>
      <Cantos x={50} y={TOPO - 30} w={980} h={1270} at={0.05} />
    </AbsoluteFill>
  );
};

// pista lotada + cartão do hipódromo
const Hipodromo4: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  const l = seg('local').palavras;
  const h = l['hipódromo'] - t0 - 0.12;
  const d = l['diássis'] - t0 - 0.1;
  const ent = prog(t, 0, 0.35);
  const card = prog(t, h - 0.15, 0.4);
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.5 - 0.5 * ent})`, filter: ent < 1 ? `blur(${(1 - ent) * 14}px)` : undefined}}>
        <Camera dur={2.95} z={[1.08, 1.2]} x={[40, -40]} origin="45% 45%">
          <Vid src="video/torcida_a.mp4" from={1} />
        </Camera>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(22,12,5,0.35), rgba(22,12,5,0) 25%, rgba(22,12,5,0) 52%, rgba(22,12,5,0.8) 75%)'}} />
      <Velocidade seed="hp" op={0.18} />
      <Particulas seed="hp" n={30} op={0.6} />
      <div style={{position: 'absolute', left: 50, top: 1150, width: 980, height: 370, background: 'rgba(22,12,5,0.84)', clipPath: `inset(0 ${(1 - card) * 100}% 0 0)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: C.ouro, transform: `scaleY(${card})`}} />
      </div>
      <div style={{position: 'absolute', left: 100, top: 1182, width: 900, color: C.creme, textShadow: sombra}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{transform: `scale(${prog(t, h, 0.4, back)})`}}>
            <svg width={44} height={57} viewBox="0 0 40 52">
              <path d="M20 1C9.5 1 1 9.4 1 19.8 1 33.5 20 51 20 51s19-17.5 19-31.2C39 9.4 30.5 1 20 1z" fill={C.ouro} />
              <circle cx="20" cy="19.5" r="7.5" fill={C.cafe} />
            </svg>
          </div>
          <Letras txt="HIPÓDROMO" at={h} st={0.02} style={rotulo(40, {color: C.ouro})} />
        </div>
        <Letras txt="DIASSIS FERREIRA LIMA" at={d} st={0.02} style={cond(98, {marginTop: 8, textShadow: extr(6)})} modo="bate" />
        <div style={{marginTop: 16}}>
          <Linha at={d + 0.4} w={420} centro={false} />
        </div>
        <div style={{...rotulo(30, {marginTop: 16}), opacity: prog(t, d + 0.55, 0.3)}}>QUIXELÔ · CEARÁ</div>
      </div>
      <Cantos x={50} y={TOPO - 30} w={980} h={1270} at={0.05} />
    </AbsoluteFill>
  );
};

// ================= linha do tempo =================
type Corte = [number, number, React.FC<{t0: number}>];
const CORTES: Corte[] = [
  [0, 4.4, Abertura4],
  [4.4, 7.9, Mapa4],
  [7.9, 10.85, Hipodromo4],
  [10.85, 15.3, Chaves],
  [15.3, ANI0, MustGo],
  ...FICHAS.map((f, i) => [ANI0 + i * AD, ANI0 + (i + 1) * AD, () => <Animal f={f} idx={i} />] as Corte),
  [34.2, 38.0, Sexta],
  [38.0, 40.15, Sabado],
  [40.15, 42.95, Noite],
  [42.95, 44.25, () => <Cantor src="video/bem.mp4" nome="BEM FORROZEIRIM" kicker="SÁBADO · MEDEIROS CLUB" dur={1.3} z={[1.25, 1.18]} origin="50% 100%" />],
  [44.25, 45.85, () => <Cantor src="video/bota.mp4" nome="BOTA PRA MOER" kicker="SÁBADO · MEDEIROS CLUB" dur={1.6} z={[1.3, 1.36]} origin="30% 40%" />],
  [45.85, 49.1, Domingo],
  [49.1, 51.0, Shows],
  [51.0, 52.05, () => <Cantor src="video/paulo.mp4" nome="PAULO JÚNIOR" kicker="DOMINGO · SHOW" dur={1.05} />],
  [52.05, 55.3, () => <Cantor src="video/edson.mp4" nome="EDSON VIEIRA" kicker="DOMINGO · SHOW" dur={3.25} rate={0.86} extra={<EdsonLocal t0={52.05} />} />],
  [55.3, 60.8, Creditos],
  [60.8, 66.4, Torcida],
  [66.4, tempos.total, Final],
];
// transições desenhadas (centradas no corte)
const VARRE = [ANI0, 34.2, 55.3, 66.4];
const XADREZ = [10.85, 45.85];

export const DURACAO_V3 = s2f(tempos.total);
export const VideoV3: React.FC = () => (
  <AbsoluteFill style={{background: C.cafe}}>
    {CORTES.map(([a, b, Cena], i) => (
      <Sequence key={i} from={s2f(a)} durationInFrames={s2f(b) - s2f(a)}>
        <Cena t0={a} />
      </Sequence>
    ))}
    {VARRE.map((a) => (
      <Sequence key={`v${a}`} from={s2f(a) - 8} durationInFrames={20}>
        <Varredura />
      </Sequence>
    ))}
    {XADREZ.map((a) => (
      <Sequence key={`x${a}`} from={s2f(a) - 7} durationInFrames={15}>
        <Chegada />
      </Sequence>
    ))}
    <Acabamento />
    <Audio src={staticFile('audio/narracao_v3.wav')} />
  </AbsoluteFill>
);
