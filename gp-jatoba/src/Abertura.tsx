import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, Grade, H, Multiplano, Poeira, W, lerp, out, win, wipe} from './lib';

const sh = (a = 0.55) => `0 6px 28px rgba(46,27,14,${a})`;

// ---------- 1. ABERTURA: dentro do hipódromo; o brasão nasce atrás do horizonte da pista ----------
export const Abertura: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const push = lerp(t, [0, 5.8], [0, 1]);
  // brasão sobe por trás da pista (ocluído pela pista e pelo público)
  const rise = lerp(t, [0.15, 2.0], [0, 1], out);
  const bW = 470;
  const horizonte = 700; // y da linha onde a pista encontra o fundo
  const bY = horizonte - rise * 600 + 20 - push * 40;

  // datas pintadas no chão da pista, em profundidade (25 longe, 27 perto)
  const num = (txt: string, at: number, depth: number, x: number) => {
    const p = lerp(t, [at - 0.22, at + 0.25], [0, 1], out);
    return (
      <div
        style={{
          position: 'absolute',
          left: x,
          top: -depth,
          transform: `translate(-50%, -50%) scaleY(${0.6 + p * 0.4})`,
          transformOrigin: '50% 100%',
          fontFamily: F.cond,
          fontWeight: 900,
          fontSize: 430,
          lineHeight: 1,
          color: C.creme,
          opacity: p,
          textShadow: '0 0 40px rgba(255,240,210,0.25)',
          ...wipe(p, 0),
        }}
      >
        {txt}
      </div>
    );
  };
  const camZ = push * 420;
  const dez = lerp(t, [4.85, 5.35], [0, 1], out);

  const pista = (
    <AbsoluteFill style={{perspective: 900, perspectiveOrigin: '50% 34%'}}>
      <div
        style={{
          position: 'absolute',
          left: W * 0.58,
          top: H * 0.62,
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          transform: `rotateX(72deg) rotateZ(-24deg) translateY(${camZ}px)`,
          mixBlendMode: 'soft-light',
        }}
      >
        {num('25', 2.38, 950, -30)}
        {num('26', 3.4, 580, 0)}
        {num('27', 4.26, 230, 30)}
      </div>
      <div
        style={{
          position: 'absolute',
          left: W * 0.58,
          top: H * 0.62,
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          transform: `rotateX(72deg) rotateZ(-24deg) translateY(${camZ}px)`,
          opacity: 0.72,
        }}
      >
        {num('25', 2.38, 950, -30)}
        {num('26', 3.4, 580, 0)}
        {num('27', 4.26, 230, 30)}
      </div>
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{background: C.areia}}>
      <Multiplano
        foto="corrida2"
        cx={1330}
        cy={900}
        s={1.16}
        push={push}
        truck={-push * 50}
        blurFar={1.2}
        filter="saturate(1.05) contrast(1.04) sepia(0.08)"
        between={{
          0: (
            <div style={{position: 'absolute', left: 0, top: 0, width: W, height: horizonte - push * 30, overflow: 'hidden'}}>
              <Img
                src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')}
                style={{
                  position: 'absolute',
                  left: W / 2 - bW / 2 - 60,
                  top: bY,
                  width: bW,
                  filter: 'drop-shadow(0 18px 30px rgba(46,27,14,0.45))',
                }}
              />
            </div>
          ),
          1: pista,
        }}
      />
      {/* "DE DEZEMBRO" assentado sobre a cerca, entra pela esquerda com a câmera */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * 0.81,
          textAlign: 'center',
          fontFamily: F.cond,
          fontWeight: 800,
          fontSize: 120,
          letterSpacing: 34 - dez * 10,
          color: C.creme,
          textShadow: sh(0.7),
          ...wipe(dez),
        }}
      >
        DE DEZEMBRO
      </div>
      <Grade />
      <Poeira p={lerp(t, [5.2, 5.9], [0, 1], (x) => x)} />
    </AbsoluteFill>
  );
};

// ---------- título sobre o voo do mapa ----------
export const TituloMapa: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS; // local da cena do mapa (começa em 5.75s)
  const vi = lerp(t, [1.7, 2.2], [0, 1], out);
  const gp = lerp(t, [1.9, 2.6], [0, 1], out);
  const lj = lerp(t, [2.6, 3.3], [0, 1], out);
  const sai = lerp(t, [3.75, 4.15], [0, 1]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 230 - sai * 60,
          textAlign: 'center',
          opacity: 1 - sai,
          filter: `blur(${sai * 8}px)`,
        }}
      >
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 120, color: C.creme, lineHeight: 1, textShadow: sh(0.6), ...wipe(vi)}}>
          VI
        </div>
        <div
          style={{
            fontFamily: F.cond,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 0.92,
            color: C.creme,
            letterSpacing: 2,
            textShadow: sh(0.6),
            ...wipe(gp),
          }}
        >
          GRANDE PRÊMIO
        </div>
        <div
          style={{
            fontFamily: F.serif,
            fontWeight: 900,
            fontSize: 104,
            lineHeight: 1.05,
            color: C.creme,
            textShadow: sh(0.6),
            ...wipe(lj),
          }}
        >
          Lagoa do Jatobá
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. 300 METROS: o número deitado na pista real ----------
export const Metros: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c5 = lerp(t, [0.45, 0.85], [0, 1], out);
  const c6 = lerp(t, [1.1, 1.6], [0, 1], out);
  const sobe = lerp(t, [2.9, 3.3], [0, 1]);
  const m3 = lerp(t, [3.25, 3.75], [0, 1], out);
  const mt = lerp(t, [3.55, 4.0], [0, 1], out);
  const zoom = 1.08 + t * 0.025;
  return (
    <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('video/torcida_a.mp4')}
        muted
        style={{width: W, height: H, transform: `scale(${zoom})`, transformOrigin: '60% 40%', filter: 'saturate(1.04) contrast(1.05) sepia(0.06)'}}
      />
      {/* 5 chaves / 6 competidores no céu, entre as nuvens */}
      <div style={{position: 'absolute', left: 70, top: 200 - sobe * 40, opacity: 1 - sobe}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 26, ...wipe(c5)}}>
          <span style={{fontFamily: F.cond, fontWeight: 900, fontSize: 250, lineHeight: 0.85, color: C.creme, textShadow: sh(0.45)}}>5</span>
          <span style={{fontFamily: F.cond, fontWeight: 800, fontSize: 92, color: C.creme, letterSpacing: 6, textShadow: sh(0.45)}}>CHAVES</span>
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 10, ...wipe(c6)}}>
          <span style={{fontFamily: F.cond, fontWeight: 900, fontSize: 250, lineHeight: 0.85, color: C.creme, textShadow: sh(0.45)}}>6</span>
          <span style={{fontFamily: F.cond, fontWeight: 800, fontSize: 92, color: C.creme, letterSpacing: 6, lineHeight: 0.9, textShadow: sh(0.45)}}>
            GRANDES
            <br />
            COMPETIDORES
          </span>
        </div>
      </div>
      {/* 300 METROS: ocupa o céu sobre a pista */}
      <div style={{position: 'absolute', left: 50, top: 150, transform: `translateY(${(1 - m3) * 40}px)`}}>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 470, lineHeight: 0.8, color: C.creme, letterSpacing: -6, textShadow: sh(0.4), ...wipe(m3)}}>300</div>
        <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 104, letterSpacing: 38, color: C.creme, marginTop: 8, textShadow: sh(0.5), ...wipe(mt)}}>METROS</div>
      </div>
      <Grade />
    </AbsoluteFill>
  );
};

// ---------- 3. MUST GO REASON: o cavalo passa na frente do nome ----------
export const MustGo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const push = lerp(t, [0, 3.5], [0, 1], (x) => x);
  const filhos = lerp(t, [0.1, 0.6], [0, 1], out);
  const rep = lerp(t, [0.9, 1.4], [0, 1], out);
  const n1 = lerp(t, [2.05, 2.4], [0, 1], out);
  const n2 = lerp(t, [2.5, 2.8], [0, 1], out);
  const n3 = lerp(t, [2.75, 3.1], [0, 1], out);
  const nome = (
    <div style={{position: 'absolute', left: -60, right: 0, top: 360, textAlign: 'left', paddingLeft: 40, transform: `translateX(${-push * 60}px)`}}>
      {[
        ['MUST', n1],
        ['GO', n2],
        ['REASON', n3],
      ].map(([s, p]) => (
        <div
          key={s as string}
          style={{
            fontFamily: F.cond,
            fontWeight: 900,
            fontSize: 330,
            lineHeight: 0.82,
            color: C.creme,
            textShadow: '0 10px 40px rgba(46,27,14,0.35)',
            ...wipe(p as number),
          }}
        >
          {s}
        </div>
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{background: C.areia}}>
      <Multiplano
        foto="corrida1"
        cx={1080}
        cy={700}
        s={1.5}
        push={push * 0.8}
        truck={push * 70}
        blurFar={2.5}
        depth={[0, 0.3, 0.75, 1]}
        between={{1: nome}}
        filter="saturate(1.06) contrast(1.05) sepia(0.06)"
      />
      <div style={{position: 'absolute', left: 80, right: 80, top: 150, textAlign: 'center'}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: 12, color: C.cafe, ...wipe(filhos)}}>TODOS FILHOS DO</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 78, color: C.cafe, lineHeight: 1.1, ...wipe(rep)}}>
          consagrado reprodutor
        </div>
      </div>
      <Grade />
      <Poeira p={lerp(t, [3.15, 3.75], [0, 1], (x) => x)} dir={-1} />
    </AbsoluteFill>
  );
};

export const _dims = {W, H, win};
