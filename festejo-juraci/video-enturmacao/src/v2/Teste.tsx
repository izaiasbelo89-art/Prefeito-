import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fantasma} from './Fantasma';
import {LEG} from './Filme3';
import {Fundo, P} from './Fundo';
import {Cartao, Cartela, Fagulhas, Falada, Folhinha, Impacto, pulso, S} from './Impacto';
import planos from './planos-prog.json';
import {K, m, p, vai} from './tipo';
// Trecho de estilo: abertura + sábado + corridas + bingo
const D = 325, n = (s: number) => Math.round((s + 0.667) * 30) - D; export const DURT = 676;
const P1 = planos as P[], clipe = (id: string, de: number, ate: number, entra = 'corte', dir = 1): P => ({...P1.find((c) => c.id === id)!, de, ate, entra, dir}), lista: P[] = [clipe('p01', 0, 50), clipe('p02', 50, 104), clipe('p20', 104, 142, 'desloca'), clipe('p05', 142, 175), clipe('p03', 175, 230), clipe('p23', 230, 285, 'desloca', -1), ...P1.filter((c) => c.de >= 610 && c.de < 992).map((c) => ({...c, de: c.de - D, ate: c.ate - D}))]; lista[lista.length - 1].ate = DURT;
const LUZT: [number[], number[]] = [[0, DURT], [0.1, 0.1]];
const leg = LEG.filter(([a]) => a >= 19.6 && a < 32.4);
const LA: [number, number, string][] = [[3.2, 4.85, 'A XXV edição é nos dias'], [4.87, 6.5, '8 e 9 de janeiro,'], [6.55, 9, 'na Comunidade Juracy, em Amajari!']], na = (s: number) => Math.round(s * 30) + 10;
/** Marca: bate grande na abertura e depois assina lá em cima */
const Marca = () => { const f = useCurrentFrame(), a = 38; if (f < a) return null; const u = (f - a) / 30, e = 1 - Math.exp(-8 * u) * Math.cos(20 * u), c = p(f, 98, 116, vai), w = m(1000 * m(2.2, 1, e), 300, c) * (1 + 0.03 * pulso(f)), x = m(540, 888, c), y = m(760, 236, c), r = 989 / 1492;
  return <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: x - w / 2, top: y - w * r / 2, width: w, opacity: Math.min(1, (f - a + 1) / 3), transform: `rotate(${(1 - e) * 14}deg)`, filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.75))'}} />; };
export const Teste: React.FC = () => { const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes')); const [ok, setOk] = React.useState(false);
  React.useEffect(() => { Promise.all([`400 90px "${S}"`, `700 90px "Saira Extra Condensed"`, `700 40px "Barlow Semi Condensed"`].map((x) => document.fonts.load(x, 'AÇÃOÍÉR$'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const golpes: [number, number][] = [[15, 820], [40, 760], [107, 900], [161, 900], [166, 900], [219, 1000], [n(19.95) + 3, 900], [n(22.6) + 3, 1130], [n(23.5) + 3, 1130], [n(24.7) + 3, 1130], [n(26.4) + 3, 1000], [n(27.95) + 3, 1130], [n(30.55) + 3, 900], [n(31.45) + 3, 1100]];
  const tre = golpes.reduce((a, [q]) => a + (f >= q ? Math.exp(-(f - q) / 2.4) : 0), 0), fl = golpes.reduce((a, [q]) => a + (f >= q && f < q + 4 ? 0.34 * (1 - (f - q) / 4) : 0), 0);
  if (!ok) return null;
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    <AbsoluteFill style={{isolation: 'isolate', transform: `translate(${Math.sin(f * 2.3) * 16 * tre}px,${Math.cos(f * 2.9) * 16 * tre}px) scale(${1.04 + 0.035 * pulso(f)})`, filter: `brightness(${1.12 + 0.1 * pulso(f)}) saturate(1.3) contrast(1.05)`}}><Fundo planos={lista} luz={LUZT} faixa={-99} /></AbsoluteFill>
    {([['FESTEJO', 42, 98, 1400], ['XXV', 106, 150, 200], ['AMAJARI', 212, 277, 200], ['SÁBADO', n(19.95), n(22.3), 130], ['SACOLEJO', n(22.45), n(23.3), 110], ['BALANÇADO', n(23.4), n(24.3), 110], ['BIXO DE PÉ', n(24.45), n(25.65), 110], ['CORRIDA', n(26), n(27.5), 130], ['SERGINHO RORAIMA', n(27.75), n(29.7), 60], ['BINGO', n(30.4), n(32.2), 130]] as [string, number, number, number][]).map(([t, a, b, y], i) => <Fantasma key={t} t={t} de={a} ate={b} y={y} tam={430} dir={i % 2 ? 1 : -1} cor={i % 2 ? K.ouro : K.marfim} vel={11} />)}
    <Fagulhas golpes={golpes} />
    <Cartao clipe="p21" t="CORRIDA" em={0} sai={33} x={250} y={360} w={430} rot={-9} /><Cartao clipe="p42" t="EMOÇÃO" em={3} sai={33} x={815} y={380} w={450} rot={8} />
    <Cartao clipe="p18" t="FORRÓ" em={6} sai={33} x={225} y={1390} w={440} rot={7} /><Cartao clipe="p10" t="FESTA" em={9} sai={33} x={840} y={1400} w={450} rot={-8} />
    <Impacto y={860} sai={33} rot={-6} linhas={[{t: 'VEM', em: 12, max: 360, w: 900, cor: 'branco'}, {t: 'AÍ!', em: 17, max: 470, w: 900}]} vao={50} />
    <Cartela t="COMUNIDADE JURACY" em={66} sai={97} y={1130} w={800} z={60} /><Cartela t="AMAJARI, RORAIMA" em={78} sai={97} y={1260} w={690} z={52} rot={3} cor="creme" />
    <Impacto y={960} sai={150} rot={-5} linhas={[{t: 'XXV', em: 104, max: 470, w: 940}, {t: 'EDIÇÃO', em: 124, w: 900, cor: 'branco'}]} vao={30} />
    <Folhinha dia="SEXTA" num="08" em={158} sai={205} x={288} y={800} rot={-7} /><Folhinha dia="SÁBADO" num="09" em={164} sai={205} x={792} y={830} rot={6} />
    <Impacto y={1240} sai={205} rot={-3} linhas={[{t: 'JANEIRO', em: 181, w: 1000}]} />
    <Impacto y={960} sai={277} rot={-5} linhas={[{t: 'COMUNIDADE', em: 212, w: 980, cor: 'branco'}, {t: 'JURACY', em: 226, w: 1040}]} vao={26} />
    <Cartela t="AMAJARI, RORAIMA" em={248} sai={277} y={1190} w={760} z={58} rot={3} />
    <Cartela t="SÁBADO, DIA 09" em={n(22.5)} sai={n(25.5)} y={1220} w={640} z={56} /><Cartela t="NARRADOR" em={n(28.45)} sai={n(29.65)} y={1276} w={500} z={56} rot={3} /><Cartela t="SÁBADO À MEIA-NOITE" em={n(30.85)} sai={n(32.35)} y={1226} w={900} z={60} />
    <Impacto y={980} sai={n(22.3)} linhas={[{t: 'SÁBADO', em: n(19.95), w: 1040}, {t: '09 DE JANEIRO', em: n(20.5), w: 900, cor: 'branco'}]} vao={36} />
    <Impacto y={1100} sai={n(23.28)} linhas={[{t: 'SACOLEJO', em: n(22.55), w: 1040}]} />
    <Impacto y={1100} sai={n(24.3)} rot={4} linhas={[{t: 'BALANÇADO', em: n(23.48), w: 1040}]} />
    <Impacto y={1100} sai={n(25.6)} linhas={[{t: 'BIXO DE PÉ', em: n(24.62), w: 1040}]} />
    <Impacto y={1060} sai={n(27.5)} rot={-5} linhas={[{t: 'CORRIDAS', em: n(26.35), w: 1020, cor: 'branco'}, {t: 'DE CAVALO', em: n(26.85), w: 1020}]} />
    <Impacto y={1110} sai={n(29.7)} rot={-3} linhas={[{t: 'SERGINHO', em: n(27.95), w: 780, cor: 'branco'}, {t: 'RORAIMA', em: n(28.25), w: 980}]} />
    <Impacto y={980} sai={n(32.35)} linhas={[{t: 'BINGO', em: n(30.5), w: 940, max: 300, cor: 'branco'}, {t: 'R$ 1.000', em: n(31.4), w: 1020, conta: 1000}]} />
    <Marca /><Falada leg={LA} n={na} /><Falada leg={leg} n={n} />
    <AbsoluteFill style={{background: '#FFE9B0', opacity: fl}} />
    <Sequence from={10} durationInFrames={273} layout="none"><Audio src={staticFile('narracao.mp3')} endAt={271} /></Sequence>
    <Sequence from={n(19.55)} layout="none"><Audio src={staticFile('narracao-programacao.mp3')} startFrom={Math.round(19.55 * 30)} endAt={Math.round(32.35 * 30)} /></Sequence>
    <Audio src={staticFile('instrumental-programacao.mp3')} volume={0.32} />
    {golpes.map(([q], i) => <Sequence key={q} from={Math.max(0, q - 3)} layout="none"><Audio src={staticFile(i % 3 ? 'sfx-encaixe.wav' : 'sfx-faixa.wav')} volume={0.26} /></Sequence>)}
  </AbsoluteFill>); };
