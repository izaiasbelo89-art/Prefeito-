import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO_EM, n, s} from '../dados';
import {Fundo, P} from './Fundo';
import {Prefeitura} from './Prefeitura';
import {PROG} from './Programacao';
import planos from './planos-prog.json';
import {Fantasma} from './Fantasma';
import {Fio, I, K, L as L0, T, entra, m, p, some} from './tipo';
// Vídeo da PROGRAMAÇÃO. n(x) = instante x da narração (public/narracao-programacao.mp3)
export const DUR3 = 1980;
/** títulos entram mais secos que no primeiro filme */
const L: typeof L0 = (q) => <L0 dur={11} {...q} />;
// batida da trilha: 108,75 bpm, primeira em 0,422 s
const BAT = 1800 / 108.75; export const pulso = (f: number) => { const u = f - 12.66; return u < 0 ? 0 : Math.exp(-(u % BAT) / 3.2) * (Math.floor(u / BAT) % 2 ? 0.55 : 1); };
const X = 70, FIM = n(55.95);
export const LEG: [number, number, string][] = [
  [0.05, 1.28, 'Atenção, Amajari!'], [1.32, 2.66, 'Atenção, Roraima!'], [2.7, 4.8, 'Saiu a programação do XXV'], [4.82, 7.05, 'Festejo da Comunidade Juracy!'],
  [7.15, 9.25, 'São XXV edições de uma tradição'], [9.27, 11.2, 'que reúne famílias, amigos'], [11.22, 13.15, 'e apaixonados por cavalo.'], [13.22, 15.7, 'E este ano, a festa tá completa!'],
  [15.8, 17.44, 'Sexta-feira, 8 de janeiro,'], [17.46, 19.6, 'quem abre a festa é Forró Medonho!'], [19.66, 20.98, 'E no sábado, dia 9,'], [21, 22.42, 'ninguém fica parado!'], [22.46, 23.42, 'Tem Sacolejo!'], [23.44, 24.38, 'Tem Balançado!'], [24.4, 25.78, 'E tem Bixo de Pé!'],
  [25.82, 27.46, 'Tem também as corridas de cavalo,'], [27.48, 29.85, 'com muita disputa e emoção na pista!'], [29.9, 32.4, 'E ainda tem bingo, valendo R$ 1.000!'],
  [32.48, 34.26, 'E uma festa assim só acontece'], [34.28, 36.1, 'com a força de quem acredita.'], [36.18, 38.1, 'Por isso, agradecemos a cada um'], [38.12, 39.7, 'dos nossos patrocinadores,'], [39.72, 42.35, 'que ajudaram a realizar esse grande evento!'], [42.4, 45.4, 'A Comunidade Juracy agradece de coração!'],
  [45.46, 47.7, 'A realização é da Comunidade Juracy'], [47.72, 49.3, 'e da Prefeitura de Amajari,'], [49.32, 51.34, 'com a organização da Tuxaua Mirian'], [51.36, 52.72, 'e do Rancho Celeiro.'],
  [52.76, 54.02, 'Então já se programe,'], [54.04, 56, 'traga a família e chame os amigos!'], [56.04, 57.66, 'Dias 8 e 9 de janeiro,'], [57.68, 60.1, 'na Comunidade Juracy, em Amajari.'], [60.2, 61.9, 'A gente se encontra lá!'],
];
const LUZ3: [number[], number[]] = [[0, 405, 416, 570, 580, 690, 700, 790, 800, 912, 922, 988, 1000, 1100, 1116, 1376, 1388, 1600, 1610, 1690, 1716, 1980], [0.14, 0.14, 0.18, 0.18, 0.22, 0.22, 0.26, 0.26, 0.08, 0.08, 0.18, 0.18, 0.2, 0.2, 0.5, 0.5, 0.18, 0.18, 0.12, 0.12, 0.42, 0.46]];
/** Base de madeira com a marca do evento em cima: entra com a marca e fica até o fim */
const SUBIDA = 96; // quanto os títulos sobem para dar lugar à base
const quique = (f: number, a: number) => { const u = (f - a) / 30; return u <= 0 ? 0 : 1 - Math.exp(-6.5 * u) * Math.cos(13 * u); };
const Base = () => { const f = useCurrentFrame(), a = n(7.05); if (f < a) return null; const e = quique(f, a);
  return <div style={{position: 'absolute', left: 0, top: 1626 + 330 * (1 - e), width: 1080, height: 360, filter: 'drop-shadow(0 -10px 22px rgba(0,0,0,.6))'}}><Img src={staticFile('moldura-madeira.png')} style={{position: 'absolute', top: 0, left: 0, width: 1080}} /><div style={{position: 'absolute', left: 0, right: 0, top: 309, height: 60, background: '#3a2110'}} /></div>; };
const Marca = () => { const f = useCurrentFrame(), a = n(3.7), v = n(7.05); if (f < a) return null; const e = p(f, a, a + 20, entra), c = p(f, v - 8, v + 14), r = 989 / 1492, W = 1000;
  const bat = f > v + 20 ? 1 + 0.03 * pulso(f) : 1, w = m(900 * m(0.9, 1, e), 440, c) * bat, x = 540, y = m(600, 1640, c);
  return <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 0, top: 0, width: W, height: W * r, transformOrigin: '0 0', transform: `translate(${x - w / 2}px,${y - (w * r) / 2}px) scale(${w / W})`, clipPath: `inset(0 0 ${100 * (1 - e)}% 0)`, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,.7))'}} />; };
const Legenda = () => { const f = useCurrentFrame(); const l = LEG.find(([a, b]) => f >= n(a) && f < n(b)); return l ? <div style={{position: 'absolute', left: 60, right: 60, top: 1494 - SUBIDA, textAlign: 'center', fontFamily: I, fontWeight: 600, fontSize: 43, lineHeight: '54px', color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.75)'}}>{l[2]}</div> : null; };
/** Selo do dia: fica parado enquanto as bandas trocam */
const Dia: React.FC<{em: number; num: number; sai: number; dia: string; d: string}> = ({em, num, sai, dia, d}) => (<>
  <L x={X - 4} y={1100} t={d} tam={230} em={num} sai={sai} peso={900} cor={K.ouro} ls={-2} />
  <L x={288} y={1008} t={dia} tam={124} em={em} sai={sai} peso={900} /><L x={290} y={1098} t="DE JANEIRO" tam={84} em={num + 4} sai={sai} peso={700} />
  <Fio x={X} y={1136} w={940} h={6} em={num + 5} sai={sai} /></>);
/** [palavra, de, até, topo, tamanho, direção, cor] */
const G: [string, number, number, number, number, (1 | -1)?, string?][] = [
  ['AMAJARI', n(0.45), n(1.75), 190, 560], ['RORAIMA', n(1.85), n(2.55), 190, 560, 1],
  ['XXV FESTEJO', n(7.3), n(13.05), 300, 420, 1], ['FESTA', n(13.3), n(15.6), 250, 560],
  ['SEXTA-FEIRA', n(15.85), n(18.3), 230, 500, 1], ['FORRÓ MEDONHO', n(18.4), n(19.5), 230, 560, -1, K.ouro], ['SÁBADO', n(19.95), n(22.35), 230, 500, 1],
  ['SACOLEJO', n(22.45), n(23.3), 120, 480, -1, K.ouro], ['BALANÇADO', n(23.4), n(24.3), 120, 480, 1, K.ouro], ['BIXO DE PÉ', n(24.45), n(25.65), 120, 480, -1, K.ouro],
  ['CORRIDA', n(26.0), n(27.5), 260, 540, 1], ['SERGINHO RORAIMA', n(27.75), n(29.7), 90, 460, -1, K.ouro], ['R$ 1.000', n(30.4), n(32.2), 260, 540, -1, K.ouro], ['OBRIGADO', n(32.7), n(35.95), 260, 540, 1],
  ...PROG.patro.map((x, i) => [x.toUpperCase(), 1124 + i * 27, i < 6 ? 1124 + i * 27 + 20 : n(45.2), 110, 420, i % 2 ? 1 : -1, K.ouro] as [string, number, number, number, number, 1 | -1, string]),
  ['JURACY', n(45.6), n(47.55), 330, 540], ['AMAJARI', n(47.8), n(49.15), 330, 540, 1], ['MIRIAN', n(50.2), n(51.3), 330, 540, -1], ['CELEIRO', n(51.5), n(52.5), 330, 540, 1],
  ['VEM PRA FESTA', n(53.0), n(55.75), 300, 540], ['FESTEJO JURACY', FIM + 20, 1990, 1580, 300, 1],
];
export const Filme3: React.FC = () => { const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => { Promise.all([`700 90px "${T}"`, `800 90px "${T}"`, `900 90px "${T}"`, `600 40px "${I}"`, `700 40px "${I}"`].map((x) => document.fonts.load(x, 'AÇÃOÍª'))).then(() => continueRender(h)); }, [h]);
  const sA = n(2.36), sP = n(7.0), sX = n(13.1), sC = n(15.6), sS = n(19.5), sB = n(25.65), sK = n(29.75), sG = n(32.4), sO = n(36.0), sT = n(45.25), sR = n(49.2), sQ = n(52.6), sF = FIM - 7;
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    <AbsoluteFill style={{zIndex: 0, isolation: 'isolate', transform: `scale(${1 + 0.032 * pulso(f)})`, filter: `brightness(${1.13 + 0.1 * pulso(f)}) saturate(1.28) contrast(1.05)`}}><Fundo planos={planos as P[]} luz={LUZ3} faixa={574} /></AbsoluteFill>
    {G.map(([t, de, ate, y, tam, dir, cor]) => <Fantasma key={t + de} t={t} de={de} ate={ate} y={y} tam={tam * 0.86} dir={dir} cor={cor} />)}
    <AbsoluteFill style={{transform: `translateY(${-SUBIDA}px)`}}>
    <L x={X - 6} y={1080} t="ATENÇÃO" tam={318} em={6} sai={sA} peso={900} /><Fio x={X} y={1126} w={940} h={7} em={12} sai={sA} />
    <L x={X - 4} y={1386} t="AMAJARI" tam={270} em={n(0.5)} sai={n(1.72)} peso={900} cor={K.ouro} /><L x={X - 4} y={1386} t="RORAIMA" tam={270} em={n(1.88)} sai={sA} peso={900} cor={K.ouro} />

    <L x={X} y={1170} t="SAIU A" tam={176} em={n(2.72)} sai={sP} peso={700} /><L x={X - 4} y={1376} t="PROGRAMAÇÃO" tam={198} em={n(3.05)} sai={sP} peso={900} cor={K.ouro} />

    <L x={X - 8} y={1010} t="XXV" tam={470} em={n(7.45)} sai={sX} peso={900} cor={K.ouro} /><L x={X} y={1206} t="EDIÇÕES DE" tam={196} em={n(8.0)} sai={sX} peso={700} /><L x={X - 4} y={1404} t="TRADIÇÃO" tam={232} em={n(8.75)} sai={sX} peso={900} />
    <L x={X} y={1160} t="A FESTA TÁ" tam={210} em={n(14.0)} sai={sC} peso={700} /><L x={X - 4} y={1386} t="COMPLETA" tam={270} em={n(14.75)} sai={sC} peso={900} cor={K.ouro} />

    <Dia em={n(15.8)} num={n(16.55)} sai={sS} dia="SEXTA" d="08" /><L x={X - 2} y={1392} t="FORRÓ MEDONHO" tam={178} em={n(18.45)} sai={sS} peso={900} />
    <Dia em={n(19.95)} num={n(20.5)} sai={sB} dia="SÁBADO" d="09" /><L x={X - 4} y={1394} t="SACOLEJO" tam={274} em={n(22.5)} sai={n(23.3)} peso={900} /><L x={X - 4} y={1394} t="BALANÇADO" tam={244} em={n(23.48)} sai={n(24.36)} peso={900} /><L x={X - 4} y={1394} t="BIXO DE PÉ" tam={244} em={n(24.6)} sai={sB} peso={900} />

    <L x={X - 4} y={1170} t="CORRIDAS" tam={270} em={n(26.35)} sai={n(27.5)} peso={900} /><L x={X - 4} y={1390} t="DE CAVALO" tam={244} em={n(26.85)} sai={n(27.5)} peso={900} cor={K.ouro} />
    <L x={X} y={1040} t="NARRAÇÃO" tam={66} em={n(27.75)} sai={sK} peso={700} ls={8} cor={K.ouro} /><Fio x={X} y={1066} w={940} h={4} em={n(27.77)} sai={sK} />
    <L x={X - 2} y={1220} t="SERGINHO" tam={186} em={n(27.85)} sai={sK} peso={700} /><L x={X - 4} y={1408} t="RORAIMA" tam={232} em={n(28.0)} sai={sK} peso={900} cor={K.ouro} />
    {f > n(27.8) && f < n(29.8) && <div style={{position: 'absolute', left: X, top: 1432, fontFamily: I, fontSize: 24, color: '#fff', opacity: 0.65}}>Imagens: Mix TV Boa Vista</div>}
    <L x={X - 4} y={1020} t="BINGO" tam={280} em={n(30.45)} sai={sG} peso={900} /><L x={X} y={1164} t="SÁBADO, À MEIA-NOITE" tam={132} em={n(30.8)} sai={sG} peso={700} /><L x={X - 4} y={1420} t="R$ 1.000" tam={270} em={n(31.45)} sai={sG} peso={900} cor={K.ouro} />

    <L x={X} y={1150} t="NOSSO MUITO" tam={200} em={n(32.6)} sai={sO} peso={700} /><L x={X - 4} y={1384} t="OBRIGADO" tam={278} em={n(33.1)} sai={sO} peso={900} cor={K.ouro} />
    <L x={X} y={596} t="PATROCINADORES" tam={112} em={n(36.3)} sai={sT} peso={700} ls={3} cor={K.ouro} /><Fio x={X} y={630} w={940} h={6} em={n(36.35)} sai={sT} />
    {PROG.patro.map((x, i) => <L key={x} x={X} y={752 + i * 110} t={x.toUpperCase()} tam={108} em={1124 + i * 27} sai={sT} peso={900} />)}

    <L x={X} y={1010} t="REALIZAÇÃO" tam={66} em={n(45.5)} sai={sR} peso={700} ls={8} cor={K.ouro} /><Fio x={X} y={1036} w={940} h={4} em={n(45.52)} sai={sR} />
    <L x={X} y={1190} t="COMUNIDADE" tam={176} em={n(46.35)} sai={n(47.5)} peso={700} /><L x={X - 4} y={1390} t="JURACY" tam={256} cor={K.ouro} em={n(46.95)} sai={n(47.5)} peso={900} />
    <Prefeitura em={n(47.76)} sai={sR} />
    <L x={X} y={1010} t="ORGANIZAÇÃO" tam={66} em={n(49.45)} sai={sQ} peso={700} ls={8} cor={K.ouro} /><Fio x={X} y={1036} w={940} h={4} em={n(49.47)} sai={sQ} />
    <L x={X} y={1190} t="TUXAUA" tam={176} em={n(50.25)} sai={n(51.33)} peso={700} /><L x={X - 4} y={1390} t="MIRIAN" tam={256} cor={K.ouro} em={n(50.6)} sai={n(51.33)} peso={900} />
    {f > n(51.5) && f < sQ + 12 && (() => { const a = p(f, n(51.5), n(51.5) + 17, entra), o = p(f, sQ, sQ + 9, some); return <Img src={staticFile('logo-celeiro.png')} style={{position: 'absolute', left: X, top: 1068, width: 432, clipPath: `inset(${100 * (1 - a)}% 0 ${100 * o}% 0)`, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.5))'}} />; })()}
    <L x={548} y={1254} t="RANCHO" tam={138} em={n(51.6)} sai={sQ} peso={700} /><L x={546} y={1398} t="CELEIRO" tam={168} cor={K.ouro} em={n(51.8)} sai={sQ} peso={900} />

    <L x={X} y={1160} t="TRAGA A FAMÍLIA" tam={176} em={n(53.95)} sai={sF} peso={700} /><L x={X - 2} y={1364} t="E OS AMIGOS" tam={236} em={n(54.9)} sai={sF} peso={900} cor={K.ouro} />

    <L x={64} y={876} t="08 E 09" tam={300} em={FIM + 12} peso={900} cor={K.ouro} /><L x={742} y={752} t="DE" tam={120} em={FIM + 20} peso={700} /><L x={740} y={874} t="JANEIRO" tam={112} em={FIM + 23} peso={900} />
    <Fio x={X} y={922} w={940} h={6} em={FIM + 18} />
    <L x={X} y={1046} t="COMUNIDADE JURACY" tam={130} em={n(57.75)} peso={900} /><L x={X} y={1146} t="AMAJARI — RR" tam={98} em={n(59.0)} peso={700} />
    <Fio x={X} y={1186} w={940} h={3} em={n(59.3)} cor={K.marfim} />
    {[['SEXTA', 'FORRÓ MEDONHO'], ['SÁBADO', 'SACOLEJO, BALANÇADO E BIXO DE PÉ'], ['BINGO', 'SÁBADO, À MEIA-NOITE — R$ 1.000']].map(([a, b], i) => <React.Fragment key={a}><L x={X} y={1266 + i * 82} t={a} tam={70} em={n(59.5 + i * 0.3)} peso={700} cor={K.ouro} /><L x={270} y={1266 + i * 82} t={b} tam={68} em={n(59.6 + i * 0.3)} peso={800} /></React.Fragment>)}
    </AbsoluteFill><Base /><Marca /><Legenda />
    <Sequence from={s(AUDIO_EM)} layout="none"><Audio src={staticFile('narracao-programacao.mp3')} /></Sequence>
    <Audio src={staticFile('instrumental-programacao.mp3')} volume={(q) => interpolate(q, [0, 14, 24, n(61.7), n(62.2), 1935, 1978], [0.55, 0.55, 0.29, 0.29, 0.6, 0.58, 0], {extrapolateRight: 'clamp'})} />
    {([[100, 'faixa', 0.14], [231, 'faixa', 0.08], [491, 'faixa', 0.1], [n(16.55) + 4, 'encaixe', 0.3], [574, 'faixa', 0.18], [608, 'faixa', 0.1], [n(20.5) + 4, 'encaixe', 0.3], [792, 'faixa', 0.09], [915, 'faixa', 0.09], [n(31.45) + 4, 'encaixe', 0.28], [1380, 'faixa', 0.08], [1497, 'faixa', 0.08], [1601, 'faixa', 0.08], [FIM + 16, 'encaixe', 0.28]] as [number, string, number][]).map(([q, a, v]) => <Sequence key={q + a} from={q} layout="none"><Audio src={staticFile(`sfx-${a}.wav`)} volume={v} /></Sequence>)}
  </AbsoluteFill>); };
