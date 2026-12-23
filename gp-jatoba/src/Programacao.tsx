import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, Frames, Grade, H, Poeira, W, lerp, out, wipe} from './lib';

const sh = (a = 0.6) => `0 5px 24px rgba(46,27,14,${a})`;

const Dia: React.FC<{dia: string; num: string; p: number; color?: string; top?: number; left?: number}> = ({dia, num, p, color = C.creme, top = 170, left = 70}) => (
  <div style={{position: 'absolute', left, top, display: 'flex', alignItems: 'flex-end', gap: 22, color, textShadow: sh(0.55)}}>
    <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 300, lineHeight: 0.8, ...wipe(p)}}>{num}</div>
    <div style={{paddingBottom: 14, ...wipe(lerp(p, [0.3, 1], [0, 1]))}}>
      <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 96, lineHeight: 0.9, letterSpacing: 4}}>{dia}</div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: 12, marginTop: 6}}>DEZEMBRO</div>
    </div>
  </div>
);

const Item: React.FC<{hora: string; txt: string; sub?: string; p: number; top: number; size?: number}> = ({hora, txt, sub, p, top, size = 78}) => (
  <div style={{position: 'absolute', left: 70, right: 60, top, color: C.creme, textShadow: sh(0.7), ...wipe(p)}}>
    <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 52, color: C.ouro, letterSpacing: 4}}>{hora}</div>
    <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: size, lineHeight: 0.95}}>{txt}</div>
    {sub ? <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 44, marginTop: 4}}>{sub}</div> : null}
  </div>
);

// ---------- SEXTA: desfile real na areia ----------
export const Sexta: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile('video/desfile.mp4')} muted style={{width: W, height: H, transform: `scale(${1.05 + t * 0.02})`, filter: 'saturate(1.05) contrast(1.04)'}} />
      {/* SEXTA deitado na areia em primeiro plano */}
      <AbsoluteFill style={{perspective: 800, perspectiveOrigin: '50% 30%'}}>
        <div
          style={{
            position: 'absolute',
            left: W / 2,
            top: 1500,
            transform: `translate(-50%,-50%) rotateX(58deg) translateY(${-t * 60}px)`,
            fontFamily: F.cond,
            fontWeight: 900,
            fontSize: 380,
            color: C.cafe,
            opacity: 0.62,
            mixBlendMode: 'multiply',
            whiteSpace: 'nowrap',
            ...wipe(lerp(t, [0.05, 0.6], [0, 1], out), 0),
          }}
        >
          SEXTA
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(46,27,14,0.45), rgba(46,27,14,0) 32%)'}} />
      <Dia dia="SEXTA" num="25" p={lerp(t, [0, 0.5], [0, 1], out)} />
      <Item hora="17h20" txt="APRESENTAÇÃO DOS ANIMAIS" p={lerp(t, [0.95, 1.45], [0, 1], out)} top={470} size={72} />
      <Item hora="19h00" txt="JOGO DA PEDRA" sub="Enfrene" p={lerp(t, [2.3, 2.8], [0, 1], out)} top={680} />
      <Grade />
    </AbsoluteFill>
  );
};

// ---------- SÁBADO: classificatórias na poeira; poeira vira fumaça de palco ----------
export const Sabado: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const noite = lerp(t, [1.9, 2.55], [0, 1], (x) => x);
  return (
    <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('video/chegada.mp4')}
        muted
        style={{width: W, height: H, transform: `scale(${1.12 + t * 0.03})`, transformOrigin: '50% 60%', filter: `saturate(1.05) contrast(1.06) brightness(${1 - noite * 0.5}) hue-rotate(${-noite * 12}deg)`}}
      />
      <Dia dia="SÁBADO" num="26" p={lerp(t, [0, 0.45], [0, 1], out)} top={1180} />
      <div style={{position: 'absolute', left: 70, top: 1440, color: C.creme, textShadow: sh(0.7)}}>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 112, lineHeight: 0.9, ...wipe(lerp(t, [0.8, 1.25], [0, 1], out))}}>CLASSIFICATÓRIAS</div>
        <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 60, color: C.ouro, letterSpacing: 6, marginTop: 10, ...wipe(lerp(t, [1.05, 1.5], [0, 1], out))}}>
          16h00 · 16h40 · 17h20
        </div>
      </div>
      {/* a poeira da pista se torna fumaça iluminada */}
      <AbsoluteFill
        style={{
          opacity: noite,
          background: `radial-gradient(80% 60% at 50% ${70 - noite * 25}%, rgba(255,170,90,${0.55 * noite}), rgba(120,60,40,0.85) 55%, rgba(40,22,30,0.95) 100%)`,
          filter: 'blur(20px)',
        }}
      />
      <Grade />
    </AbsoluteFill>
  );
};

// ---------- feixes de luz de palco (iluminação cênica sobre fumaça) ----------
const Feixes: React.FC<{t: number; op?: number}> = ({t, op = 1}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', opacity: op, pointerEvents: 'none'}}>
    {[
      [-9, 230, 'rgba(255,190,120,0.32)'],
      [2, 560, 'rgba(255,220,170,0.26)'],
      [11, 880, 'rgba(255,170,110,0.3)'],
    ].map(([ang, x, col], i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: (x as number) - 260,
          top: -200,
          width: 520,
          height: 2400,
          transformOrigin: '50% 0',
          transform: `rotate(${(ang as number) + Math.sin(t * 0.9 + i * 2) * 3}deg)`,
          background: `linear-gradient(to bottom, ${col}, rgba(255,200,140,0) 75%)`,
          filter: 'blur(46px)',
          clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
        }}
      />
    ))}
  </AbsoluteFill>
);

// ---------- MEDEIROS CLUB ----------
export const Medeiros: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const logo = lerp(t, [0.85, 1.45], [0, 1], out);
  return (
    <AbsoluteFill style={{background: '#3A1F22', overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('video/palco_fundo.mp4')}
        muted
        style={{width: W, height: H, transform: `scale(${1.3 - t * 0.05})`, filter: 'blur(14px) brightness(0.8) saturate(1.2) sepia(0.25)'}}
      />
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 40%, rgba(255,160,90,0.18), rgba(40,20,25,0.55) 90%)'}} />
      <Feixes t={t} op={0.55} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', color: C.creme, textShadow: sh(0.6)}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: 14, ...wipe(lerp(t, [0, 0.4], [0, 1], out))}}>SÁBADO À NOITE</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 130, lineHeight: 1.05, ...wipe(lerp(t, [0.1, 0.6], [0, 1], out))}}>muito forró</div>
      </div>
      <div style={{position: 'absolute', left: W / 2 - 330, top: 640, width: 660}}>
        <Img
          src={staticFile('logos/medeiros_club.png')}
          style={{
            width: 660,
            transform: `scale(${0.94 + logo * 0.06})`,
            filter: 'drop-shadow(0 30px 50px rgba(20,10,10,0.6))',
            WebkitMaskImage: `radial-gradient(circle at 50% 50%, #000 ${logo * 75}%, transparent ${logo * 75 + 12}%)`,
            maskImage: `radial-gradient(circle at 50% 50%, #000 ${logo * 75}%, transparent ${logo * 75 + 12}%)`,
          }}
        />
      </div>
      <Grade warm={0.6} />
    </AbsoluteFill>
  );
};

// ---------- CANTOR: nome atrás do artista ----------
export const Cantor: React.FC<{id: string; n: number; nome: string[]; rate?: number; zoom?: number; origin?: string; top?: number; dark?: boolean; sub?: string; subAt?: number; color?: string; size?: number; band?: string}> = ({
  id,
  n,
  nome,
  rate = 1,
  zoom = 1,
  origin = '50% 50%',
  top = 260,
  dark,
  sub,
  subAt = 0,
  color,
  size,
  band,
}) => {
  const t = useCurrentFrame() / FPS;
  const p = lerp(t, [0, 0.4], [0, 1], out);
  const col = color ?? (dark ? C.marinho : C.creme);
  const tr = `scale(${zoom + t * 0.02})`;
  return (
    <AbsoluteFill style={{background: '#2A1A1A', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: tr, transformOrigin: origin}}>
        <Frames dir={`cantores/${id}/f`} ext="jpg" n={n} rate={rate} style={{filter: 'saturate(1.05) contrast(1.05)'}} />
      </div>
      {band ? <AbsoluteFill style={{background: band}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center'}}>
        {nome.map((s, i) => (
          <div
            key={s}
            style={{
              fontFamily: F.cond,
              fontWeight: 900,
              fontSize: size ?? (s.length > 8 ? 230 : 300),
              lineHeight: 0.84,
              color: col,
              textShadow: dark ? 'none' : '0 8px 40px rgba(30,15,10,0.45)',
              ...wipe(lerp(p, [i * 0.25, 1], [0, 1]), i % 2 ? 270 : 90),
            }}
          >
            {s}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', inset: 0, transform: tr, transformOrigin: origin}}>
        <Frames dir={`cantores/${id}/m`} ext="webp" n={n} rate={rate} style={{filter: 'saturate(1.05) contrast(1.05)'}} />
      </div>
      {sub ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1640,
            textAlign: 'center',
            color: C.creme,
            textShadow: sh(0.9),
            ...wipe(lerp(t, [subAt, subAt + 0.5], [0, 1], out)),
          }}
        >
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, letterSpacing: 12}}>NO HIPÓDROMO</div>
          <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 84, lineHeight: 1.05}}>{sub}</div>
        </div>
      ) : null}
      <Grade warm={0.5} vignette={0.4} />
    </AbsoluteFill>
  );
};

// ---------- DOMINGO: torcida, consolação e a grande final ----------
export const Domingo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const fin = lerp(t, [1.9, 2.4], [0, 1], out);
  return (
    <AbsoluteFill style={{background: C.areia, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('video/torcida_b.mp4')}
        startFrom={150}
        muted
        style={{width: W, height: H, transform: `scale(${1.08 + t * 0.03})`, transformOrigin: '50% 70%', filter: 'saturate(1.05) contrast(1.05)'}}
      />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(46,27,14,0.35), rgba(46,27,14,0) 35%)'}} />
      <Dia dia="DOMINGO" num="27" p={lerp(t, [0, 0.45], [0, 1], out)} />
      <Item hora="16h20" txt="CONSOLAÇÃO" p={lerp(t, [0.8, 1.25], [0, 1], out)} top={470} />
      {/* a grande final ocupa o céu */}
      <div style={{position: 'absolute', left: 70, top: 660, color: C.creme, textShadow: sh(0.6)}}>
        <div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 52, color: C.ouro, letterSpacing: 4, ...wipe(fin)}}>17h20</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 96, lineHeight: 1, ...wipe(fin)}}>a grande</div>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 300, lineHeight: 0.82, transform: `scale(${0.96 + fin * 0.04})`, transformOrigin: '0 100%', ...wipe(lerp(t, [2.05, 2.5], [0, 1], out))}}>
          FINAL
        </div>
      </div>
      <Grade />
    </AbsoluteFill>
  );
};

// ---------- encerrando a programação: o palco do hipódromo ----------
export const Encerrando: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const fromDust = lerp(t, [0, 0.5], [1, 0], (x) => x);
  return (
    <AbsoluteFill style={{background: '#2A1A1A', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile('video/palco.mp4')} startFrom={30} muted style={{width: W, height: H, transform: `scale(${1.15 - t * 0.04})`, filter: 'saturate(1.1) contrast(1.05)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(30,15,15,0.55), rgba(30,15,15,0) 45%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', color: C.creme, textShadow: sh(0.7)}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 38, letterSpacing: 14, ...wipe(lerp(t, [0.05, 0.45], [0, 1], out))}}>ENCERRANDO A PROGRAMAÇÃO</div>
        <div style={{fontFamily: F.cond, fontWeight: 900, fontSize: 280, lineHeight: 0.9, ...wipe(lerp(t, [0.9, 1.3], [0, 1], out))}}>SHOWS</div>
      </div>
      <AbsoluteFill style={{background: `rgba(234,215,180,${fromDust * 0.9})`}} />
      <Grade warm={0.5} />
    </AbsoluteFill>
  );
};

export const _p = {Poeira, interpolate};
