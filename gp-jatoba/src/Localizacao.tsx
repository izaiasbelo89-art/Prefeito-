import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/800.css';
import map from './map.json';

// Coordenadas: pixel global z17 (Web Mercator), deslocadas para a origem no hipódromo (evita perda de precisão na GPU)
const [OX, OY] = map.hipodromo as number[];
const L = (p: number[]) => [p[0] - OX, p[1] - OY];
const CIDADE = L(map.cidade as number[]);
const HIP = [0, 0];
const ROUTE = (map.route as number[][]).map(L);

// comprimento acumulado da rota, para seguir a estrada
const ACC: number[] = [0];
for (let i = 1; i < ROUTE.length; i++) {
  ACC.push(ACC[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
}
const TOTAL = ACC[ACC.length - 1];
const along = (u: number) => {
  const d = Math.max(0, Math.min(1, u)) * TOTAL;
  let i = ACC.findIndex((v) => v >= d);
  if (i <= 0) return ROUTE[Math.max(0, i)];
  const k = (d - ACC[i - 1]) / (ACC[i] - ACC[i - 1] || 1);
  return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * k, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * k];
};
// média móvel da rota para a câmera não tremer nas curvas
const smoothAlong = (u: number) => {
  let x = 0, y = 0, n = 0;
  for (let j = -6; j <= 6; j++) {
    const p = along(u + j * 0.012);
    x += p[0]; y += p[1]; n++;
  }
  return [x / n, y / n];
};

const TRACK_ROT = 6.8; // gira o mundo para a pista apontar para o fundo da tela

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const W = 1080, H = 1920;

const fade = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Localizacao: React.FC<{speed?: number; rotulos?: boolean}> = ({speed = 1, rotulos = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame / fps) * speed;

  // ---------- câmera de drone ----------
  // progresso ao longo da estrada (cidade -> hipódromo)
  const travel = interpolate(t, [1.2, 5.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const onRoad = smoothAlong(travel * 0.97);
  const settle = interpolate(t, [4.4, 5.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  // ponto final: um pouco ao sul da pista para ela correr para o fundo
  const endC = [HIP[0] + 10, HIP[1] + 40 + interpolate(t, [5.8, 8], [0, -110], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})];
  const cx = onRoad[0] + (endC[0] - onRoad[0]) * settle;
  const cy = onRoad[1] + (endC[1] - onRoad[1]) * settle;

  const logZ = interpolate(t, [0, 1.4, 4.2, 5.7, 8], [Math.log(0.075), Math.log(0.1), Math.log(0.5), Math.log(1.45), Math.log(1.75)], {
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const zoom = Math.exp(logZ);
  const tilt = interpolate(t, [0, 1.4, 4.2, 5.7, 8], [8, 30, 46, 56, 60], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const rot = interpolate(t, [0, 1.6, 4.2, 5.7, 8], [-14, -4, 2, TRACK_ROT, TRACK_ROT + 4], {
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const lz = Math.log(zoom);
  const midOp = interpolate(lz, [Math.log(0.16), Math.log(0.3)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const nearOp = interpolate(lz, [Math.log(0.6), Math.log(1.1)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ---------- estrada (traço discreto, cor de areia) ----------
  const roadDraw = interpolate(t, [1.0, 5.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const roadOp = fade(t, 1.0, 1.5, 5.0, 5.9) * 0.9;
  const pathD = 'M' + ROUTE.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
  const sw = 4.5 / zoom;

  // ---------- rótulos no terreno ----------
  const qOp = rotulos ? fade(t, 0.5, 1.4, 2.9, 3.6) : 0;
  const qRise = interpolate(t, [0.5, 1.6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const hOp = rotulos ? interpolate(t, [5.2, 6.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const hReveal = interpolate(t, [5.2, 6.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const dOp = rotulos ? interpolate(t, [6.2, 6.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  const layer = (l: (typeof map.layers)[number], op: number, feather: number) => (
    <Img
      key={l.src}
      src={staticFile(l.src)}
      style={{
        position: 'absolute',
        left: l.x - OX,
        top: l.y - OY,
        width: l.w,
        height: l.h,
        opacity: op,
        WebkitMaskImage: `linear-gradient(to right, transparent, #000 ${feather}%, #000 ${100 - feather}%, transparent), linear-gradient(to bottom, transparent, #000 ${feather}%, #000 ${100 - feather}%, transparent)`,
        WebkitMaskComposite: 'source-in',
        maskComposite: 'intersect',
      }}
    />
  );

  // tamanho do rótulo da cidade em unidades do mundo (~ escala da tela na hora em que aparece)
  const QS = 1 / 0.1;
  const HS = 1 / 1.6;

  return (
    <AbsoluteFill style={{background: '#C9A77A', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, perspective: 1500, perspectiveOrigin: `${W / 2}px ${H * 0.36}px`}}>
        <div
          style={{
            position: 'absolute',
            left: W / 2,
            top: H * 0.6,
            transformOrigin: '0 0',
            transform: `rotateX(${tilt}deg) rotateZ(${rot}deg) scale(${zoom}) translate(${-cx}px, ${-cy}px)`,
            filter: 'saturate(1.06) contrast(1.06) sepia(0.14) brightness(1.04)',
          }}
        >
          {layer(map.layers[0], 1, 4)}
          {layer(map.layers[1], midOp, 3)}
          {layer(map.layers[2], nearOp, 8)}

          {/* estrada Quixelô -> Lagoa do Jatobá */}
          <svg
            style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: roadOp}}
            width={1}
            height={1}
          >
            <path d={pathD} fill="none" stroke="rgba(60,35,15,0.45)" strokeWidth={sw * 2.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${roadDraw} 1`} />
            <path d={pathD} fill="none" stroke="#F4DFB4" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${roadDraw} 1`} />
          </svg>

          {/* QUIXELÔ deitado no terreno */}
          <div
            style={{
              position: 'absolute',
              left: CIDADE[0],
              top: CIDADE[1],
              transform: `rotateZ(${4}deg) translate(-50%, ${-120 * QS}px) scale(${QS}) translateY(${qRise * 30}px)`,
              transformOrigin: '0 0',
              opacity: qOp,
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{fontFamily: 'Barlow', fontWeight: 600, fontSize: 30, letterSpacing: 14, color: '#FFF4E0', textShadow: '0 2px 10px rgba(50,25,5,0.8)'}}>
              CEARÁ
            </div>
            <div
              style={{
                fontFamily: 'Playfair Display',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 150,
                lineHeight: 1,
                color: '#FFF6E6',
                textShadow: '0 4px 24px rgba(50,25,5,0.75)',
              }}
            >
              Quixelô
            </div>
          </div>

          {/* HIPÓDROMO ao lado da pista, acompanhando o chão */}
          <div
            style={{
              position: 'absolute',
              left: HIP[0],
              top: HIP[1],
              transform: `rotateZ(${-TRACK_ROT}deg) translate(${40 * HS}px, ${70 * HS}px) scale(${HS})`,
              transformOrigin: '0 0',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{position: 'absolute', left: 0, top: 0, transform: 'translateX(-50%)', textAlign: 'center', opacity: hOp}}>
              <div
                style={{
                  fontFamily: 'Barlow',
                  fontWeight: 800,
                  fontSize: 34,
                  letterSpacing: 18,
                  color: '#FFE7B8',
                  textShadow: '0 3px 14px rgba(40,20,5,0.85)',
                  clipPath: `inset(0 ${(1 - hReveal) * 100}% 0 0)`,
                }}
              >
                HIPÓDROMO
              </div>
              <div
                style={{
                  fontFamily: 'Playfair Display',
                  fontWeight: 900,
                  fontSize: 80,
                  lineHeight: 0.95,
                  color: '#FFF7EA',
                  textShadow: '0 5px 26px rgba(40,20,5,0.8)',
                  clipPath: `inset(0 ${(1 - hReveal) * 100}% 0 0)`,
                }}
              >
                Diassis Ferreira Lima
              </div>
              <div
                style={{
                  marginTop: 26,
                  height: 3,
                  background: 'linear-gradient(90deg, transparent, #F2C27A, transparent)',
                  transform: `scaleX(${hReveal})`,
                }}
              />
              <div
                style={{
                  marginTop: 22,
                  fontFamily: 'Barlow',
                  fontWeight: 600,
                  fontSize: 30,
                  letterSpacing: 10,
                  color: '#FFF1DA',
                  opacity: dOp,
                  textShadow: '0 3px 12px rgba(40,20,5,0.85)',
                }}
              >
                QUIXELÔ · CEARÁ
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* atmosfera: névoa quente no horizonte, luz de fim de tarde */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, rgba(244,206,150,${interpolate(tilt, [8, 60], [0.15, 0.7])}) 0%, rgba(240,196,140,${interpolate(tilt, [8, 60], [0.05, 0.35])}) 18%, rgba(0,0,0,0) 40%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(120% 70% at 85% 0%, rgba(255,170,80,0.35), rgba(255,170,80,0) 60%)',
          mixBlendMode: 'soft-light',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(140% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,30,10,0.35) 100%)'}} />
    </AbsoluteFill>
  );
};

// posição do hipódromo na tela no instante t (segundos do mapa, já com a velocidade aplicada)
export const hipNaTela = (t: number) => {
  const c = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const travel = interpolate(t, [1.2, 5.4], [0, 1], {...c, easing: ease});
  const onRoad = smoothAlong(travel * 0.97);
  const settle = interpolate(t, [4.4, 5.8], [0, 1], {...c, easing: ease});
  const endC = [HIP[0] + 10, HIP[1] + 40 + interpolate(t, [5.8, 8], [0, -110], c)];
  const cx = onRoad[0] + (endC[0] - onRoad[0]) * settle;
  const cy = onRoad[1] + (endC[1] - onRoad[1]) * settle;
  const zoom = Math.exp(interpolate(t, [0, 1.4, 4.2, 5.7, 8], [Math.log(0.075), Math.log(0.1), Math.log(0.5), Math.log(1.45), Math.log(1.75)], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)}));
  const tilt = (interpolate(t, [0, 1.4, 4.2, 5.7, 8], [8, 30, 46, 56, 60], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)}) * Math.PI) / 180;
  const rot = (interpolate(t, [0, 1.6, 4.2, 5.7, 8], [-14, -4, 2, TRACK_ROT, TRACK_ROT + 4], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)}) * Math.PI) / 180;
  const px = (HIP[0] - cx) * zoom;
  const py = (HIP[1] - cy) * zoom;
  const x1 = px * Math.cos(rot) - py * Math.sin(rot);
  const y1 = px * Math.sin(rot) + py * Math.cos(rot);
  const y2 = y1 * Math.cos(tilt);
  const z = y1 * Math.sin(tilt);
  const k = 1500 / (1500 - z);
  const ox = W / 2;
  const oy = H * 0.36;
  return [ox + (W / 2 + x1 - ox) * k, oy + (H * 0.6 + y2 - oy) * k];
};
