import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO_EM, LEGENDAS, TRILHA, VOLUME_TRILHA, n, s} from '../dados';
import {Satelite} from './Satelite';
import {Fio, I, K, L, T, entra, m, p, some, vai} from './tipo';

// Marcos (frames). n(x) = instante x da narração.
export const Q = {marca: n(0.78), nome: n(3.2), mapa: n(6.58), antes: n(9.0), ent: n(11.62), disp: n(17.3), forro: n(19.2), real: n(21.42), tux: n(23.95), rancho: n(25.04), breve: n(26.34), fim: n(30.45)};
type Cena = {v: string; de: number; ate: number; esc: number; z: [number, number]; y?: number; corte?: 'fusao' | 'faixa'};
// esc = quanto o fundo escurece (0 a 1)
const CENAS: Cena[] = [
  {v: '01-joqueis', de: 0, ate: Q.nome + 14, esc: 0.3, z: [1.08, 1.0]},
  {v: '02-torcida', de: Q.nome, ate: Q.mapa + 14, esc: 0.46, z: [1.0, 1.06]},
  {v: '03-pista', de: Q.antes, ate: Q.ent + 16, esc: 0.36, z: [1.06, 1.0]},
  {v: '04-enturmacao', de: Q.ent, ate: Q.disp + 14, esc: 0.62, z: [1.0, 1.07], corte: 'faixa'},
  {v: '05-disputa-a', de: Q.disp, ate: Q.disp + 40, esc: 0.12, z: [1.0, 1.05], corte: 'faixa'},
  {v: '06-disputa-b', de: Q.disp + 27, ate: Q.forro + 14, esc: 0.12, z: [1.08, 1.03]},
  {v: '07-forro', de: Q.forro, ate: Q.real + 14, esc: 0.28, z: [1.0, 1.06], corte: 'faixa'},
  {v: '08-comunidade', de: Q.real, ate: n(23.1) + 14, esc: 0.42, z: [1.06, 1.0]},
  {v: '09-cavalo-tuxaua', de: n(23.1), ate: Q.rancho + 14, esc: 0.14, z: [1.0, 1.04]},
  {v: '10-rancho', de: Q.rancho, ate: Q.breve + 14, esc: 0.44, z: [1.05, 1.0]},
  {v: '11-breve', de: Q.breve, ate: Q.fim + 14, esc: 0.44, z: [1.0, 1.07], corte: 'faixa'},
  {v: '12-final', de: Q.fim, ate: 1080, esc: 0.5, z: [1.07, 1.0]},
];
const passagem = (f: number, de: number, corte?: string): React.CSSProperties => { if (de === 0) return {}; const t = p(f, de, de + 14);
  if (corte === 'faixa') { const x = m(-420, 1100, p(f, de, de + 15)); return {clipPath: `polygon(-10px 0, ${x + 400}px 0, ${x}px 1920px, -10px 1920px)`}; } return {opacity: t}; };
const Fundo: React.FC<{c: Cena}> = ({c}) => { const f = useCurrentFrame(); if (f < c.de || f >= c.ate) return null; const z = interpolate(f, [c.de, c.ate], c.z);
  return (<AbsoluteFill style={passagem(f, c.de, c.corte)}><Sequence from={c.de} layout="none"><OffthreadVideo muted src={staticFile(`fundo/${c.v}.mp4`)} style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${z})`}} /></Sequence>
    <AbsoluteFill style={{background: `rgba(20,10,5,${c.esc})`}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,6,3,.5) 0%, rgba(12,6,3,0) 24%, rgba(12,6,3,0) 40%, rgba(12,6,3,.54) 72%, rgba(12,6,3,.8) 100%)'}} /></AbsoluteFill>); };
/** Fio inclinado que corre na frente do corte de faixa */
const Corte: React.FC<{de: number}> = ({de}) => { const f = useCurrentFrame(); if (f < de || f > de + 15) return null; const x = m(-420, 1100, p(f, de, de + 15));
  return <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><polygon points={`${x + 400},0 ${x + 414},0 ${x + 14},1920 ${x},1920`} fill={K.ouro} /><polygon points={`${x + 440},0 ${x + 443},0 ${x + 43},1920 ${x + 40},1920`} fill={K.marfim} opacity={0.6} /></svg>; };

const VemAi = () => { const f = useCurrentFrame(); if (f > Q.marca + 12) return null;
  const tr = p(f, 0, 18, Easing.out(Easing.quad)), sai = p(f, Q.marca - 3, Q.marca + 9, some);
  const linha = (t: string, y: number, em: number, id: string, z: number) => { const g = p(f, em, em + 13), a = {x: 58, y, fontFamily: T, fontWeight: 900, fontSize: z, letterSpacing: -4} as const; const dy = -sai * 640;
    return (<g key={id}><clipPath id={id + 'm'}><rect x={0} y={y - z * 0.93} width={1080} height={z * 0.95} /></clipPath><clipPath id={id}><polygon points={`-50,${y - 640} ${m(-50, 1330, g)},${y - 640} ${m(-210, 1170, g)},${y + 40} -50,${y + 40}`} /></clipPath>
      <mask id={id + 'f'} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect width={1080} height={1920} fill="#fff" /><text {...a} fill="#000">{t}</text></mask>
      <g clipPath={`url(#${id}m)`}><g transform={`translate(0 ${dy})`}><text {...a} mask={`url(#${id}f)`} fill="none" stroke={K.ouro} strokeWidth={9} strokeDasharray={2600} strokeDashoffset={2600 * (1 - tr)} opacity={1 - p(f, em + 10, em + 18)}>{t}</text>
        <g clipPath={`url(#${id})`}><text {...a} fill={id === 'v1' ? K.marfim : K.ouro}>{t}</text></g></g></g></g>); };
  return <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 8px 22px rgba(0,0,0,.45))'}}>{linha('VEM', 850, 13, 'v1', 700)}{linha('AÍ', 1400, 19, 'v2', 560)}</svg>; };

/** Marca: nasce grande, assina no canto superior direito e volta a crescer no fim */
const Marca = () => { const f = useCurrentFrame(), a = Q.marca + 4; if (f < a) return null; const e = p(f, a, a + 20, entra), c = p(f, Q.nome - 9, Q.nome + 13), z = p(f, Q.fim + 2, Q.fim + 26);
  const resp = interpolate(f, [a, Q.nome], [0.985, 1.02], {extrapolateRight: 'clamp'}); const W = 1000; const w = m(m(980 * m(0.9, 1, e) * resp, 262, c), 560, z), x = m(m(540, 905, c), 540, z), y = m(m(820, 262, c), 430, z), r = 989 / 1492;
  return <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 0, top: 0, width: W, height: W * r, transformOrigin: '0 0', transform: `translate(${x - w / 2}px,${y - (w * r) / 2}px) scale(${w / W})`, clipPath: `inset(0 0 ${100 * (1 - e)}% 0)`, filter: 'drop-shadow(0 10px 22px rgba(0,0,0,.55))'}} />; };

const Escudo: React.FC<{em: number; sai: number; x: number; y: number}> = ({em, sai, x, y}) => { const f = useCurrentFrame(); const a = p(f, em, em + 12) * (1 - p(f, sai, sai + 8)); return (<svg viewBox="-60 -66 120 134" style={{position: 'absolute', left: x, top: y, width: 78, opacity: a}}>
  <path d="M0 -56 C14 -46 34 -46 48 -52 C58 -30 58 14 0 58 C-58 14 -58 -30 -48 -52 C-34 -46 -14 -46 0 -56Z" fill="#fff" stroke="#111" strokeWidth={6} /><text textAnchor="middle" y={-13} fontFamily={I} fontWeight={700} fontSize={25}>BR</text><text textAnchor="middle" y={23} fontFamily={I} fontWeight={700} fontSize={38}>174</text></svg>); };

const Legenda = () => { const f = useCurrentFrame(); const l = LEGENDAS.find(([a, b]) => f >= n(a) && f < n(b)); return l ? <div style={{position: 'absolute', left: 60, right: 60, top: 1494, textAlign: 'center', fontFamily: I, fontWeight: 600, fontSize: 43, lineHeight: '54px', color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.75)'}}>{l[2]}</div> : null; };

export const Filme2: React.FC = () => {
  const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => { Promise.all([`700 90px "${T}"`, `800 90px "${T}"`, `900 90px "${T}"`, `600 40px "${I}"`, `700 40px "${I}"`].map((x) => document.fonts.load(x, 'AÇÃOÍª'))).then(() => continueRender(h)); }, [h]);
  const X = 70, sN = Q.mapa - 7, sM = Q.antes - 6, sE = Q.disp - 7, sT = Q.breve - 7, sB = Q.fim - 7;
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    {CENAS.slice(0, 2).map((c) => <Fundo key={c.v} c={c} />)}
    {f >= Q.mapa && f < Q.antes + 14 && <AbsoluteFill style={passagem(f, Q.mapa, 'faixa')}><Satelite ini={Q.mapa} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,3,.55), rgba(10,6,3,0) 24%, rgba(10,6,3,0) 46%, rgba(10,6,3,.66) 66%, rgba(10,6,3,.9))'}} /></AbsoluteFill>}
    {CENAS.slice(2).map((c) => <Fundo key={c.v} c={c} />)}
    {[Q.mapa, ...CENAS.filter((c) => c.corte).map((c) => c.de)].map((d) => <Corte key={d} de={d} />)}

    <VemAi />

    {/* Festejo: nome, edição, data e local */}
    <L x={X} y={786} t="XXV FESTEJO" tam={150} em={Q.nome + 6} sai={sN} peso={700} />
    <L x={X - 6} y={1068} t="JURACY" tam={366} em={Q.nome + 10} sai={sN} peso={900} />
    <Fio x={X} y={1112} w={940} em={n(4.7)} sai={sN} />
    <L x={X} y={1336} t="08 E 09" tam={262} em={n(4.95)} sai={sN} cor={K.ouro} peso={900} />
    <L x={682} y={1222} t="DE JANEIRO" tam={98} em={n(5.7)} sai={sN} peso={700} />
    <L x={684} y={1330} t="AMAJARI" tam={82} em={n(5.95)} sai={sN} peso={700} ls={3} />

    {/* Local */}
    <L x={X} y={1130} t="COMUNIDADE" tam={150} em={Q.mapa + 25} sai={sM} peso={700} />
    <L x={X - 4} y={1318} t="JURACY" tam={218} em={Q.mapa + 28} sai={sM} peso={900} cor={K.ouro} />
    <L x={606} y={1230} t="AMAJARI — RR" tam={80} em={n(7.95)} sai={sM} peso={700} />
    <Escudo em={n(8.05)} sai={sM} x={600} y={1246} /><L x={694} y={1307} t="Acesso pela BR-174" tam={41} em={n(8.05)} sai={sM} peso={600} fonte={I} />
    {f > Q.mapa + 10 && f < Q.antes && <div style={{position: 'absolute', left: X, top: 1392, fontFamily: I, fontSize: 21, color: '#fff', opacity: 0.6}}>Imagem: Esri, Maxar · Rota: © OpenStreetMap</div>}

    {/* Antes da festa */}
    <Fio x={X} y={1050} w={150} h={8} em={Q.antes + 6} sai={Q.ent - 5} />
    <L x={X} y={1200} t="ANTES" tam={190} em={Q.antes + 8} sai={Q.ent - 5} peso={900} /><L x={X} y={1366} t="DA FESTA" tam={190} em={Q.antes + 12} sai={Q.ent - 5} peso={900} cor={K.ouro} />

    {/* ENTURMAÇÃO: momento principal */}
    <L x={X - 6} y={686} t="ENTURMAÇÃO" tam={228} em={Q.ent + 4} sai={sE} peso={900} dur={20} />
    <Fio x={X} y={738} w={940} h={7} em={Q.ent + 9} sai={sE} />
    <L x={X - 14} y={1212} t="02" tam={632} em={n(11.98)} sai={sE} peso={900} cor={K.ouro} dur={16} ls={-6} />
    <L x={566} y={1034} t="DE" tam={150} em={n(12.36)} sai={sE} peso={700} /><L x={563} y={1206} t="JANEIRO" tam={178} em={n(12.5)} sai={sE} peso={900} />
    <Fio x={X} y={1258} w={940} h={3} em={n(13.5)} sai={sE} cor={K.marfim} />
    <L x={X} y={1376} t="CORRIDAS DE CAVALO" tam={144} em={n(13.86)} sai={sE} peso={700} ls={1} />

    {/* Disputa / forró */}
    <L x={X} y={1180} t="DISPUTA" tam={270} em={n(17.95)} sai={Q.forro - 5} peso={900} /><L x={X} y={1386} t="NA PISTA" tam={226} em={n(18.4)} sai={Q.forro - 5} peso={900} cor={K.ouro} lado="esq" />
    <L x={1010} y={1036} t="MUITO" tam={210} em={n(19.36)} sai={Q.real - 6} peso={700} anc="right" /><L x={1016} y={1392} t="FORRÓ" tam={372} em={n(19.72)} sai={Q.real - 6} peso={900} anc="right" cor={K.ouro} />

    {/* Realização e organização */}
    <L x={X} y={1010} t="REALIZAÇÃO" tam={66} em={Q.real + 7} sai={n(23.1) - 6} peso={700} ls={8} cor={K.ouro} /><Fio x={X} y={1036} w={940} h={4} em={Q.real + 8} sai={n(23.1) - 6} />
    <L x={X} y={1190} t="COMUNIDADE" tam={176} em={n(21.95)} sai={n(23.1) - 6} peso={700} /><L x={X - 4} y={1390} t="JURACY" tam={256} em={n(22.2)} sai={n(23.1) - 6} peso={900} />
    <L x={X} y={1010} t="ORGANIZAÇÃO" tam={66} em={n(23.2)} sai={sT} peso={700} ls={8} cor={K.ouro} /><Fio x={X} y={1036} w={940} h={4} em={n(23.22)} sai={sT} />
    <L x={X} y={1190} t="TUXAUA" tam={176} em={n(23.95)} sai={Q.rancho - 3} peso={700} /><L x={X - 4} y={1390} t="MIRIAN" tam={256} em={n(24.3)} sai={Q.rancho - 3} peso={900} />
    {f > Q.rancho + 2 && f < Q.breve + 4 && (() => { const a = p(f, Q.rancho + 3, Q.rancho + 20, entra), o = p(f, sT, sT + 9, some); return <Img src={staticFile('logo-celeiro.png')} style={{position: 'absolute', left: X, top: 1068, width: 432, clipPath: `inset(${100 * (1 - a)}% 0 ${100 * o}% 0)`, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.5))'}} />; })()}
    <L x={548} y={1254} t="RANCHO" tam={138} em={Q.rancho + 8} sai={sT} peso={700} /><L x={546} y={1398} t="CELEIRO" tam={168} em={Q.rancho + 11} sai={sT} peso={900} />

    {/* Em breve */}
    <L x={X} y={700} t="EM BREVE" tam={262} em={Q.breve + 8} sai={sB} peso={900} cor={K.ouro} />
    <Fio x={X} y={748} w={560} h={6} em={n(27.3)} sai={sB} />
    <L x={X} y={910} t="PROGRAMAÇÃO" tam={168} em={n(27.4)} sai={sB} peso={700} /><L x={X} y={1076} t="COMPLETA" tam={168} em={n(27.65)} sai={sB} peso={700} />

    {/* Fixação */}
    <L x={64} y={858} t="ENTURMAÇÃO" tam={228} em={Q.fim + 14} peso={900} />
    <Fio x={70} y={896} w={940} h={6} em={Q.fim + 18} />
    <L x={66} y={1196} t="02" tam={376} em={Q.fim + 21} peso={900} cor={K.ouro} /><L x={398} y={1018} t="DE" tam={120} em={Q.fim + 25} peso={700} /><L x={394} y={1192} t="JANEIRO" tam={218} em={Q.fim + 27} peso={900} />
    <Fio x={70} y={1240} w={940} h={3} em={Q.fim + 34} cor={K.marfim} />
    <L x={70} y={1326} t="XXV FESTEJO JURACY" tam={80} em={Q.fim + 38} peso={700} ls={1} /><L x={70} y={1404} t="FESTEJO: 08 E 09 DE JANEIRO" tam={72} em={Q.fim + 42} peso={700} cor={K.ouro} ls={1} />

    <Marca /><Legenda />
    <AbsoluteFill style={{background: '#000', opacity: 1 - p(f, 0, 6) }} />

    <Sequence from={s(AUDIO_EM)} layout="none"><Audio src={staticFile('narracao.mp3')} /></Sequence>
    {TRILHA && <Audio src={staticFile(TRILHA)} volume={(q) => interpolate(q, [0, 6, 16, 24, n(31.8), n(32.3), 1035, 1078], [0.5, 0.5, 0.5, VOLUME_TRILHA, VOLUME_TRILHA, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} />}
    {([[11, 'faixa', 0.22], [Q.mapa, 'faixa', 0.13], [Q.ent, 'faixa', 0.18], [n(11.98) + 4, 'encaixe', 0.34], [Q.disp, 'faixa', 0.18], [Q.forro, 'faixa', 0.14], [Q.breve, 'faixa', 0.14], [Q.fim + 24, 'encaixe', 0.28]] as [number, string, number][]).map(([q, a, v]) => <Sequence key={q + a} from={q} layout="none"><Audio src={staticFile(`sfx-${a}.wav`)} volume={v} /></Sequence>)}
  </AbsoluteFill>);
};
