import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fantasma} from './Fantasma';
import {Fundo, P} from './Fundo';
import {BAT, Cartao, Cartela, Fagulhas, Falada, Folhinha, Impacto, pulso, S, Selo} from './Impacto';
import {CenaPatrocinadores, LOGOS, TituloFio} from './Patrocinadores';
import planos from './planos-prog.json';
import {I, K, m, p, vai} from './tipo';
// Vídeo final da PROGRAMAÇÃO. Voz em public/narracao-gil.mp3, começando no quadro 10.
export const DUR4 = 1860; const n = (s: number) => Math.round(s * 30) + 10;
const T0 = 12.66 + 60 * BAT, TP = Math.round(T0 + 14 * BAT), FP = 1306, FIM = 1692;
// [plano, entrada no filme, transição, direção]
const CORTES: [string, number, string?, number?][] = [['p01', 0], ['p02', 50], ['p03', 96, 'desloca'], ['p05', 150], ['p36', 187, 'desloca', -1], ['p16', 224], ['p26', 262], ['p04', 302], ['p09', 336], ['p07', 362, 'desloca'], ['p13', 407], ['p10', 437], ['p15', 471, 'desloca', -1], ['p28', 512],
  ['p17', 553], ['p18', 581], ['p19', 611], ['p08', 648, 'desloca'], ['p24', 688], ['p38', 724], ['p20', 745, 'desloca', -1], ['p40', 782], ['p42', 832], ['p39', 890, 'desloca'], ['p37', 918], ['p27', 952],
  ['p03', 998], ['p28', 1056], ['p26', 1120], ['p15', 1176], ['p16', 1217], ['p23', 1258], ['p24', 1295], ['p30', FP], ['p32', 1370], ['p34', 1402, 'desloca'], ['p29', 1441], ['p06', 1494, 'desloca', -1], ['p23', 1540], ['p35', 1572], ['mapa', 1596, 'desloca'], ['p41', 1688]];
const P1 = planos as P[], lista: P[] = CORTES.map(([id, de, entra = 'corte', dir = 1], i) => ({...P1.find((c) => c.id === id)!, id, de, ate: CORTES[i + 1]?.[1] ?? DUR4, entra, dir}));
export const LEG4: [number, number, string][] = [[3.3, 4.85, 'Dias 8 e 9 de janeiro,'], [4.86, 5.75, 'em Amajari!'], [5.9, 8.05, 'É a XXV edição de uma tradição'], [8.08, 9.7, 'que reúne famílias, amigos'], [9.7, 11.6, 'e apaixonados por cavalo!'], [11.74, 13.2, 'Sexta-feira, 8 de janeiro,'], [13.24, 15.25, 'quem abre a festa é Forró Medonho!'], [15.36, 16.68, 'E no sábado, dia 9,'], [16.72, 18, 'ninguém fica parado!'], [18.1, 19, 'Tem Sacolejo!'], [19.06, 19.93, 'Tem Balançado!'], [19.96, 21.2, 'E tem Bixo de Pé!'],
  [21.26, 22.7, 'E à meia-noite, tem bingo,'], [22.74, 24.1, 'valendo mil reais!'], [24.2, 25.82, 'Tem também as corridas de cavalo,'], [25.86, 27.32, 'com muita disputa na pista'], [27.36, 29.25, 'e a narração de Serginho Roraima!'], [29.36, 30.1, 'E atenção:'], [30.16, 32.85, 'a taxa de rolha é de R$ 50 por rolha!'], [32.96, 34.7, 'E uma festa assim só acontece'], [34.76, 36.4, 'com a força de quem acredita.'], [36.6, 38.45, 'Por isso, agradecemos a cada um'], [38.48, 39.95, 'dos nossos patrocinadores,'], [39.98, 42.4, 'que ajudaram a realizar esse grande evento!'],
  [42.52, 44.65, 'A realização é da Comunidade Juracy'], [44.7, 46.2, 'e da Prefeitura de Amajari,'], [46.24, 48.15, 'com a organização da Tuxaua Mirian'], [48.2, 49.4, 'e do Rancho Celeiro.'], [49.48, 50.8, 'Então já se programe,'], [50.84, 52.7, 'traga a família e chame os amigos!'], [52.8, 54.35, 'Dias 8 e 9 de janeiro,'], [54.4, 55.95, 'na Comunidade Juracy.']];
/** Marca: bate grande na abertura, assina pequena no canto e volta grande no fim */
const Marca = () => { const f = useCurrentFrame(), a = 40; if (f < a) return null; const u = (f - a) / 30, e = 1 - Math.exp(-8 * u) * Math.cos(20 * u), c = p(f, 98, 116, vai) * (1 - p(f, FIM - 4, FIM + 10, vai)), fim = f > FIM, w = m((fim ? 860 : 1000) * m(2.2, 1, e), 190, c) * (1 + 0.025 * pulso(f)), x = m(540, 938, c), y = m(fim ? 640 : 760, 186, c), r = 989 / 1492;
  return <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: x - w / 2, top: y - w * r / 2, width: w, opacity: Math.min(1, (f - a + 1) / 3), transform: `rotate(${(1 - e) * 14}deg)`, filter: 'drop-shadow(0 14px 22px rgba(0,0,0,.75))'}} />; };
/** Logo da Prefeitura sobre cartão claro (as letras escuras somem direto no vídeo) */
const CartaoPref: React.FC<{em: number; sai: number}> = ({em, sai}) => { const f = useCurrentFrame(); if (f < em || f > sai + 10) return null; const u = (f - em + 1) / 30, a = 1 - Math.exp(-8 * u) * Math.cos(18 * u), o = p(f, sai, sai + 10);
  return <div style={{position: 'absolute', left: 290, top: 1010, width: 500, opacity: Math.min(1, u * 12) * (1 - o), transform: `rotate(${2 + (1 - a) * 20}deg) scale(${m(2, 1, a) * (1 + 0.02 * pulso(f))})`, background: '#fff', borderRadius: 26, padding: 24, boxSizing: 'border-box', boxShadow: '0 18px 34px rgba(0,0,0,.55), 0 0 0 8px #F2A516'}}><Img src={staticFile('logo-prefeitura.png')} style={{width: '100%', display: 'block'}} /></div>; };
const GOLPES: [number, number][] = [[17, 820], [43, 760], [121, 850], [131, 850], [160, 1000], [193, 900], [239, 1000], [305, 900], [366, 900], [440, 1000], [474, 900], [563, 1130], [590, 1130], [624, 1130], [681, 900], [703, 1100], [756, 1000], [856, 1100], [895, 1000], [952, 1100], [1319, 800], [1431, 850], [1513, 900], [1603, 850], [1613, 850], [1650, 950], [1697, 1200]];
export const Filme4: React.FC = () => { const f = useCurrentFrame(); const [h] = React.useState(() => delayRender('fontes')); const [ok, setOk] = React.useState(false);
  React.useEffect(() => { Promise.all([`400 90px "${S}"`, `700 90px "Saira Extra Condensed"`, `700 40px "Barlow Semi Condensed"`].map((x) => document.fonts.load(x, 'AÇÃOÍÉR$'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const tre = GOLPES.reduce((a, [q]) => a + (f >= q ? Math.exp(-(f - q) / 2.4) : 0), 0), fl = GOLPES.reduce((a, [q]) => a + (f >= q && f < q + 4 ? 0.24 * (1 - (f - q) / 4) : 0), 0), e = p(f, 994, 1006) * (1 - p(f, FP - 4, FP + 6)); if (!ok) return null;
  const ghost: [string, number, number, number][] = [['FESTEJO', 46, 98, 1400], ['AMAJARI', 158, 182, 250], ['XXV', 190, 232, 250], ['TRADIÇÃO', 237, 298, 250], ['CAVALO', 304, 356, 250], ['SEXTA', 364, 404, 250], ['FORRÓ MEDONHO', 438, 466, 250], ['SÁBADO', 474, 548, 250], ['SACOLEJO', 556, 578, 250], ['BALANÇADO', 584, 608, 250], ['BIXO DE PÉ', 615, 643, 250], ['BINGO', 682, 731, 250], ['CORRIDA', 750, 828, 250], ['SERGINHO RORAIMA', 850, 886, 250], ['FESTEJO', 1508, 1588, 250]];
  return (<AbsoluteFill style={{background: K.tinta, overflow: 'hidden'}}>
    <AbsoluteFill style={{isolation: 'isolate', transform: `translate(${Math.sin(f * 2.3) * 14 * tre}px,${Math.cos(f * 2.9) * 14 * tre}px) scale(${1.04 + 0.03 * pulso(f) * (1 - e)})`, filter: `brightness(${m(1.1 + 0.08 * pulso(f), 0.72, e)}) saturate(1.25) contrast(1.04)${e > 0.02 ? ` blur(${12 * e}px)` : ''}`}}><Fundo planos={lista} luz={[[0, 994, 1008, FP, FP + 8, FIM, FIM + 14, DUR4], [0.1, 0.1, 0.46, 0.46, 0.26, 0.16, 0.36, 0.36]]} faixa={-99} /></AbsoluteFill>
    {ghost.map(([t, a, b, y], i) => <Fantasma key={a} t={t} de={a} ate={b} y={y} tam={400} dir={i % 2 ? 1 : -1} cor={i % 2 ? K.ouro : K.marfim} vel={10} op={0.75} />)}
    <Fagulhas golpes={GOLPES} />
    <Cartao clipe="p09" t="CORRIDA" em={0} sai={36} x={250} y={360} w={430} rot={-9} /><Cartao clipe="p42" t="EMOÇÃO" em={3} sai={36} x={815} y={380} w={450} rot={8} /><Cartao clipe="p18" t="FORRÓ" em={6} sai={36} x={225} y={1390} w={440} rot={7} /><Cartao clipe="p10" t="FESTA" em={9} sai={36} x={840} y={1400} w={450} rot={-8} />
    <Impacto y={860} sai={36} rot={-6} linhas={[{t: 'VEM', em: 13, max: 360, w: 900, cor: 'branco'}, {t: 'AÍ!', em: 19, max: 470, w: 900}]} vao={50} />
    <Cartela t="COMUNIDADE JURACY" em={66} sai={97} y={1130} w={800} z={60} /><Cartela t="AMAJARI, RORAIMA" em={82} sai={97} y={1260} w={690} z={52} rot={3} cor="creme" />
    <Folhinha dia="SEXTA" num="08" em={118} sai={152} x={288} y={800} rot={-7} /><Folhinha dia="SÁBADO" num="09" em={128} sai={152} x={792} y={830} rot={6} /><Impacto y={1240} sai={152} rot={-3} linhas={[{t: 'JANEIRO', em: 139, w: 1000}]} />
    <Impacto y={1000} sai={182} linhas={[{t: 'AMAJARI', em: 157, w: 1040}]} /><Cartela t="RORAIMA" em={166} sai={182} y={1130} w={480} z={58} rot={3} />
    <Impacto y={960} sai={234} rot={-5} linhas={[{t: 'XXV', em: 190, max: 470, w: 940}, {t: 'EDIÇÃO', em: 214, w: 900, cor: 'branco'}]} vao={30} />
    <Impacto y={1060} sai={262} rot={3} linhas={[{t: 'TRADIÇÃO', em: 236, w: 1040}]} />
    <Impacto y={1020} sai={301} linhas={[{t: 'FAMÍLIAS', em: 265, w: 1000, cor: 'branco'}, {t: 'E AMIGOS', em: 284, w: 1000}]} vao={34} />
    <Impacto y={1040} sai={359} rot={-5} linhas={[{t: 'APAIXONADOS', em: 302, w: 1000, cor: 'branco'}, {t: 'POR CAVALO', em: 332, w: 1000}]} vao={30} />
    <Impacto y={980} sai={405} linhas={[{t: 'SEXTA', em: 363, w: 980}, {t: '08 DE JANEIRO', em: 383, w: 900, cor: 'branco'}]} vao={36} />
    <Cartela t="QUEM ABRE A FESTA" em={408} sai={467} y={690} w={760} z={60} /><Impacto y={1020} sai={467} linhas={[{t: 'FORRÓ', em: 436, w: 900, max: 300, cor: 'branco'}, {t: 'MEDONHO', em: 447, w: 1040}]} vao={24} />
    <Impacto y={980} sai={549} linhas={[{t: 'SÁBADO', em: 471, w: 1040}, {t: '09 DE JANEIRO', em: 496, w: 900, cor: 'branco'}]} vao={36} />
    <Cartela t="SÁBADO, DIA 09" em={557} sai={643} y={1220} w={640} z={56} />
    <Impacto y={1100} sai={579} linhas={[{t: 'SACOLEJO', em: 558, w: 1040}]} /><Impacto y={1100} sai={609} rot={4} linhas={[{t: 'BALANÇADO', em: 585, w: 1040}]} /><Impacto y={1100} sai={643} linhas={[{t: 'BIXO DE PÉ', em: 619, w: 1040}]} />
    <Cartela t="SÁBADO À MEIA-NOITE" em={654} sai={731} y={1226} w={900} z={60} /><Impacto y={980} sai={731} linhas={[{t: 'BINGO', em: 678, w: 940, max: 300, cor: 'branco'}, {t: 'R$ 1.000', em: 700, w: 1020, conta: 1000}]} />
    <Impacto y={1040} sai={829} rot={-5} linhas={[{t: 'CORRIDAS', em: 753, w: 1020, cor: 'branco'}, {t: 'DE CAVALO', em: 767, w: 1020}]} />
    <Selo img="serginho-roraima.png" em={853} sai={888} x={540} y={1110} w={540} /><Cartela t="NARRADOR" em={866} sai={888} y={1374} w={420} z={48} rot={3} />
    <div style={{position: 'absolute', left: 60, top: 1640, fontFamily: I, fontWeight: 600, fontSize: 26, color: '#FFF3D6', opacity: 0.8 * p(f, 836, 842) * (1 - p(f, 882, 888))}}>Imagens: Mix TV Boa Vista</div>
    <Impacto y={1020} sai={917} linhas={[{t: 'ATENÇÃO!', em: 892, w: 1040, cor: 'branco'}]} />
    <Impacto y={980} sai={996} linhas={[{t: 'TAXA DE ROLHA', em: 919, w: 1000, cor: 'branco'}, {t: 'R$ 50', em: 949, w: 940, max: 330}]} vao={34} /><Cartela t="POR ROLHA" em={974} sai={996} y={1240} w={500} z={62} rot={3} />
    <CenaPatrocinadores t0={T0} fim={FP} /><TituloFio t="Nossos patrocinadores" em={Math.round(T0)} sai={TP - 8} y={400} /><TituloFio t="Muito obrigado!" em={TP} sai={FP - 8} y={360} z={74} />
    <Cartela t="REALIZAÇÃO" em={FP} sai={1396} y={430} w={540} z={60} /><Impacto y={790} sai={1396} linhas={[{t: 'COMUNIDADE', em: 1316, w: 960, cor: 'branco'}, {t: 'JURACY', em: 1333, w: 940}]} vao={24} /><CartaoPref em={1352} sai={1396} />
    <Cartela t="ORGANIZAÇÃO" em={1403} sai={1489} y={430} w={580} z={60} rot={3} /><Impacto y={800} sai={1489} rot={3} linhas={[{t: 'TUXAUA', em: 1428, w: 900, cor: 'branco'}, {t: 'MIRIAN', em: 1440, w: 980}]} vao={24} /><Selo img="logo-celeiro.png" em={1462} sai={1489} x={540} y={1215} w={520} />
    <Impacto y={700} sai={1589} linhas={[{t: 'JÁ SE', em: 1504, w: 620, cor: 'branco'}, {t: 'PROGRAME!', em: 1512, w: 960}]} vao={20} /><Cartao clipe="p26" t="FAMÍLIA" em={1543} sai={1589} x={290} y={1170} w={430} rot={-7} /><Cartao clipe="p10" t="AMIGOS" em={1570} sai={1589} x={790} y={1180} w={430} rot={6} />
    <Cartela t="SEXTA, 08" em={1600} sai={1688} x={300} y={390} w={430} z={60} rot={-4} /><Cartela t="SÁBADO, 09" em={1610} sai={1688} x={775} y={400} w={480} z={60} rot={3} cor="creme" />
    <Impacto y={1160} sai={1688} rot={-4} linhas={[{t: 'COMUNIDADE', em: 1646, w: 940, cor: 'branco'}, {t: 'JURACY', em: 1666, w: 960}]} vao={24} />
    <div style={{position: 'absolute', left: 60, top: 1640, fontFamily: I, fontWeight: 600, fontSize: 24, color: '#FFF3D6', opacity: 0.75 * p(f, 1606, 1612) * (1 - p(f, 1684, 1690))}}>Imagem: Esri, Maxar · Rota: © OpenStreetMap</div>
    <Impacto y={1120} sai={DUR4 + 30} rot={-3} linhas={[{t: 'A GENTE SE', em: 1696, w: 690, cor: 'branco'}, {t: 'ENCONTRA LÁ!', em: 1707, w: 860}]} vao={22} /><Cartela t="08 E 09 DE JANEIRO" em={1745} sai={DUR4 + 30} y={1310} w={820} z={60} /><Cartela t="AMAJARI, RORAIMA" em={1757} sai={DUR4 + 30} y={1440} w={690} z={52} rot={2} cor="creme" />
    <Marca /><Falada leg={LEG4} n={n} />
    <AbsoluteFill style={{background: '#FFE9B0', opacity: fl}} />
    <Sequence from={10} layout="none"><Audio src={staticFile('narracao-gil.mp3')} /></Sequence><Audio src={staticFile('instrumental-programacao.mp3')} volume={(q) => 0.3 + 0.22 * p(q, 1738, 1760)} />
    {GOLPES.map(([q], i) => <Sequence key={q} from={Math.max(0, q - 3)} layout="none"><Audio src={staticFile(i % 3 ? 'sfx-encaixe.wav' : 'sfx-faixa.wav')} volume={0.24} /></Sequence>)}{[...LOGOS.keys(), 7].map((i) => <Sequence key={`l${i}`} from={Math.round(T0 + i * 2 * BAT) - 6} layout="none"><Audio src={staticFile('sfx-faixa.wav')} volume={0.13} /></Sequence>)}
  </AbsoluteFill>); };
/** Capa do Reels: tudo importante entre y=240 e y=1680 (grade 3:4 do perfil) */
export const CapaProg: React.FC = () => { const [h] = React.useState(() => delayRender('fontes')); const [ok, setOk] = React.useState(false);
  React.useEffect(() => { document.fonts.load(`400 90px "${S}"`, 'AÇÃOÍ').then(() => { setOk(true); continueRender(h); }); }, [h]); if (!ok) return null;
  return (<AbsoluteFill style={{background: 'linear-gradient(180deg,#6f6a62 0,#3a2a1e 30%,#170d07 70%)'}}><Img src={staticFile('programacao-fundo.jpg')} style={{position: 'absolute', height: 1300, width: 1300 * 2002 / 890, left: 540 - 1300 * 2002 / 890 * 0.545, top: 180, maxWidth: 'none', filter: 'saturate(1.3) contrast(1.08) brightness(1.08)', WebkitMaskImage: 'linear-gradient(180deg,transparent 0,#000 230px,#000 80%,transparent)'}} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(12,6,3,.55) 0%, rgba(12,6,3,0) 34%, rgba(12,6,3,.1) 50%, rgba(12,6,3,.82) 78%, rgba(12,6,3,.95) 100%)'}} />
    <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 265, top: 245, width: 550, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.7))'}} />
    <Impacto y={1195} sai={9999} rot={-4} linhas={[{t: 'PROGRAMAÇÃO', em: -90, w: 1000}, {t: 'COMPLETA', em: -90, w: 800, cor: 'branco'}]} vao={18} />
    <Cartela t="08 E 09 DE JANEIRO" em={-90} sai={9999} y={1400} w={860} z={64} rot={-2} /><Cartela t="AMAJARI, RORAIMA" em={-90} sai={9999} y={1536} w={690} z={52} rot={2} cor="creme" /></AbsoluteFill>); };
