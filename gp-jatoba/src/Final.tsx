import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, Grade, H, Multiplano, Poeira, W, lerp, out, s2f, wipe} from './lib';

const sh = (a = 0.6) => `0 5px 24px rgba(46,27,14,${a})`;

// ---------- REALIZAÇÃO e ORGANIZAÇÃO: brasão e logo sobre a pista ----------
export const Creditos: React.FC = () => {
  const t = useCurrentFrame() / FPS; // 0 = 49.4s
  const push = lerp(t, [0, 5.35], [0, 1], (x) => x);
  const b = lerp(t, [0.15, 0.95], [0, 1], out);
  const troca = lerp(t, [2.45, 2.95], [0, 1]);
  const cap = lerp(t, [2.75, 3.5], [0, 1], out);
  const escurece = 0.25 + troca * 0.35;
  const mask = (p: number) => ({
    WebkitMaskImage: `radial-gradient(ellipse 70% 60% at 50% 55%, #000 ${p * 80}%, transparent ${p * 80 + 18}%)`,
    maskImage: `radial-gradient(ellipse 70% 60% at 50% 55%, #000 ${p * 80}%, transparent ${p * 80 + 18}%)`,
  });
  return (
    <AbsoluteFill style={{background: C.areia}}>
      <Multiplano foto="corrida2" cx={1150} cy={760} s={1.2} push={0.3 + push * 0.5} truck={push * 60} blurFar={3} filter="saturate(1.02) sepia(0.12) blur(2px)" />
      <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(46,27,14,${escurece}) 0%, rgba(46,27,14,${escurece + 0.15}) 100%)`}} />
      {/* realização */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: 1 - troca, transform: `translateY(${-troca * 80}px)`}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: 16, color: C.creme, textShadow: sh(), ...wipe(lerp(t, [0, 0.4], [0, 1], out))}}>REALIZAÇÃO</div>
        <Img
          src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')}
          style={{width: 620, marginTop: 50, filter: 'drop-shadow(0 26px 40px rgba(30,15,5,0.55))', transform: `scale(${0.95 + b * 0.05})`, ...mask(b)}}
        />
      </div>
      {/* organização */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: troca}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: 16, color: C.creme, textShadow: sh(), ...wipe(cap)}}>ORGANIZAÇÃO</div>
        <Img
          src={staticFile('logos/capistrano.png')}
          style={{width: 880, marginTop: 60, filter: 'drop-shadow(0 16px 30px rgba(20,10,5,0.6))', transform: `scale(${0.96 + cap * 0.04})`, ...wipe(cap)}}
        />
      </div>
      <Grade />
    </AbsoluteFill>
  );
};

// ---------- PREPARE SUA TORCIDA ----------
const Palavra: React.FC<{txt: string; size?: number; top?: number; color?: string}> = ({txt, size = 250, top = 760, color = C.creme}) => {
  const t = useCurrentFrame() / FPS;
  const p = lerp(t, [0, 0.28], [0, 1], out);
  return (
    <div
      style={{
        position: 'absolute',
        left: -40,
        right: -40,
        top,
        textAlign: 'center',
        fontFamily: F.cond,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.9,
        color,
        letterSpacing: (1 - p) * 30,
        transform: `scale(${1.08 - p * 0.08 + t * 0.03})`,
        textShadow: sh(0.55),
        ...wipe(p),
      }}
    >
      {txt}
    </div>
  );
};

export const Torcida: React.FC = () => {
  const t = useCurrentFrame() / FPS; // 0 = 54.75s
  const prep = lerp(t, [0.05, 0.5], [0, 1], out);
  const tres = lerp(t, [1.95, 2.4], [0, 1], out);
  const v0 = 57.7 - 54.75;
  const e0 = 58.7 - 54.75;
  const r0 = 59.4 - 54.75;
  return (
    <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
      <Sequence durationInFrames={s2f(v0)}>
        <OffthreadVideo src={staticFile('video/torcida_b.mp4')} muted style={{width: W, height: H, transform: `scale(${1.1 + t * 0.03})`, filter: 'saturate(1.05) contrast(1.05)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(46,27,14,0.45), rgba(46,27,14,0) 40%)'}} />
        <div style={{position: 'absolute', left: 70, top: 200, color: C.creme, textShadow: sh(0.6)}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 44, letterSpacing: 14, ...wipe(prep)}}>PREPARE SUA</div>
          <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 250, lineHeight: 0.85, ...wipe(lerp(t, [0.35, 0.8], [0, 1], out))}}>TORCIDA</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 30, ...wipe(tres)}}>
            <span style={{fontFamily: F.cond, fontWeight: 900, fontSize: 200, lineHeight: 0.8, color: C.ouro}}>3</span>
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 92}}>dias de</span>
          </div>
        </div>
      </Sequence>
      <Sequence from={s2f(v0)} durationInFrames={s2f(e0 - v0)}>
        <OffthreadVideo src={staticFile('video/chegada.mp4')} startFrom={20} muted style={{width: W, height: H, transform: 'scale(1.18)', filter: 'saturate(1.05) contrast(1.08)'}} />
        <Palavra txt="VELOCIDADE" size={215} />
      </Sequence>
      <Sequence from={s2f(e0)} durationInFrames={s2f(r0 - e0)}>
        <OffthreadVideo src={staticFile('video/torcida_b.mp4')} startFrom={240} muted style={{width: W, height: H, transform: 'scale(1.2)', transformOrigin: '50% 75%', filter: 'saturate(1.08) contrast(1.05)'}} />
        <Palavra txt="EMOÇÃO" size={300} top={420} />
      </Sequence>
      <Sequence from={s2f(r0)}>
        <TradicaoFoto />
      </Sequence>
      <Grade />
    </AbsoluteFill>
  );
};

const TradicaoFoto: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Multiplano
        foto="corrida1"
        cx={1150}
        cy={720}
        s={1.45}
        push={0.2 + t * 0.4}
        truck={t * 60}
        blurFar={2}
        between={{1: <Palavra txt="TRADIÇÃO" size={250} top={430} />}}
        filter="saturate(1.05) contrast(1.05) sepia(0.06)"
      />
    </AbsoluteFill>
  );
};

// ---------- ENCERRAMENTO ----------
export const Encerramento: React.FC = () => {
  const t = useCurrentFrame() / FPS; // 0 = 60.4s
  const push = lerp(t, [0, 8.6], [0, 1], out);
  const rise = lerp(t, [0, 1.2], [0, 1], out);
  const ti1 = lerp(t, [0.05, 0.5], [0, 1], out);
  const ti2 = lerp(t, [0.85, 1.4], [0, 1], out);
  const dt = lerp(t, [2.2, 2.7], [0, 1], out);
  const lc = lerp(t, [4.0, 4.5], [0, 1], out);
  const cr = lerp(t, [5.2, 5.9], [0, 1], out);
  const bW = 330;
  return (
    <AbsoluteFill style={{background: C.areia}}>
      <Multiplano
        foto="corrida2"
        cx={1330}
        cy={930}
        s={1.16}
        push={push * 0.7}
        truck={-push * 40}
        blurFar={1.5}
        filter="saturate(1.03) contrast(1.03) sepia(0.1)"
        between={{
          0: (
            <Img
              src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')}
              style={{position: 'absolute', left: W / 2 - bW / 2 - 40, top: 720 - rise * 420, width: bW, filter: 'drop-shadow(0 16px 26px rgba(46,27,14,0.45))'}}
            />
          ),
        }}
      />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(46,27,14,0) 45%, rgba(46,27,14,0.72) 78%, rgba(46,27,14,0.85) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', color: C.creme, textShadow: sh(0.6)}}>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 168, lineHeight: 0.88, ...wipe(ti1)}}>
          <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 130, marginRight: 24}}>VI</span>GRANDE PRÊMIO
        </div>
        <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 126, lineHeight: 1.05, ...wipe(ti2)}}>Lagoa do Jatobá</div>
        <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 76, letterSpacing: 6, marginTop: 34, color: C.ouro, ...wipe(dt)}}>25, 26 E 27 DE DEZEMBRO</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 44, letterSpacing: 16, marginTop: 14, ...wipe(lc)}}>QUIXELÔ — CEARÁ</div>
      </div>
      {/* créditos */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...wipe(cr)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{height: 150}} />
          <div style={{color: C.creme}}>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 22, letterSpacing: 6, opacity: 0.85}}>REALIZAÇÃO</div>
            <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 38, lineHeight: 1.05}}>
              Hipódromo
              <br />
              Lagoa do Jatobá
            </div>
          </div>
        </div>
        <div style={{textAlign: 'right', color: C.creme}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 22, letterSpacing: 6, opacity: 0.85, marginBottom: 10}}>ORGANIZAÇÃO</div>
          <Img src={staticFile('logos/capistrano.png')} style={{height: 110}} />
        </div>
      </div>
      <Grade />
    </AbsoluteFill>
  );
};
