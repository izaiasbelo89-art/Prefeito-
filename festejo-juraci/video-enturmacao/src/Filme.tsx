import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {AUDIO_EM, COR, INFO, LEGENDAS, TITULO, TRILHA, VOLUME_TRILHA, n, s} from './dados';
import {Arco, ArcoV, Defs, Div, Faixa, FaixaV, Ferradura, Ficha, FichaV, NaFaixa, Palco, Txt, chega, linha, mix, pr, suave} from './base';
import {Mapa, Escudo} from './Mapa';

// Marcos do filme (frames)
export const C = {faixa1: 15, marca: 42, datas: 116, mapa: 207, ficha: 290, disputa: 535, forro: 594, credito: 660, breve: 806, fim: 934};

const Logo: React.FC<{src: string; x: number; y: number; w: number; r: number; clip?: string; op?: number}> = ({src, x, y, w, r, clip, op = 1}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', width: w, height: w * r, left: x - w / 2, top: y - (w * r) / 2, clipPath: clip, opacity: op}} />);
const RF = 989 / 1492, RC = 901 / 1130;

const Legenda = () => {
  const f = useCurrentFrame();
  const l = LEGENDAS.find(([a, b]) => f >= n(a) && f < n(b)); if (!l) return null;
  return (<div style={{position: 'absolute', left: 70, right: 70, top: 1484, height: 60, textAlign: 'center', fontFamily: INFO, fontWeight: 600, fontSize: 43, lineHeight: '56px', color: '#fff',
    textShadow: '0 2px 3px rgba(0,0,0,.85), 0 0 16px rgba(0,0,0,.7)'}}>{l[2]}</div>);
};

/** Estacas e raias da pista em perspectiva */
const Raias: React.FC<{op: number}> = ({op}) => {
  const f = useCurrentFrame(); const vx = 700, vy = 560;
  return (<g opacity={op}>
    <rect x={-300} width={1700} y={-200} height={2400} fill="url(#terraR)" />
    {[-1500, -760, -120, 520, 1160, 1900].map((x) => <line key={x} x1={vx} y1={vy} x2={x} y2={1960} stroke={COR.ouro} strokeWidth={3} opacity={0.4} />)}
    {[-760, 520, 1160].map((x) => Array.from({length: 9}, (_, i) => { const u = ((i + f / 11) % 9) / 9, k = u ** 2.6; const px = mix(vx, x, k), py = mix(vy, 1960, k);
      return <rect key={x + '-' + i} x={px - 9 * k} y={py - 330 * k} width={18 * k} height={330 * k} fill={COR.marfim} opacity={Math.min(1, u * 2) * (py > 1420 ? 0.22 : 0.75)} />; }))}
  </g>);
};

const Sanfona: React.FC<{em: number}> = ({em}) => {
  const f = useCurrentFrame(); const a = pr(f, em, em + 14, chega);
  const ab = interpolate(f, [em + 4, em + 20, em + 34, em + 48], [0.25, 1, 0.78, 0.86], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const W = 420 * ab, N = 11, p = W / N;
  const caixa = (k: 1 | -1, esq: boolean) => (<g transform={`translate(${(k * W) / 2} 0) rotate(${k * 5 * ab})`}>
    <rect x={k > 0 ? 0 : -170} y={-215} width={170} height={430} rx={26} fill="#3A1710" stroke="url(#ouroV)" strokeWidth={9} />
    <rect x={k > 0 ? 16 : -154} y={-199} width={138} height={398} rx={15} fill="none" stroke={COR.ouro} strokeWidth={2} opacity={0.7} />
    {esq ? <g>{Array.from({length: 9}, (_, i) => <rect key={i} x={-206} y={-184 + i * 41} width={92} height={38} rx={5} fill={COR.marfim} stroke="#26150B" strokeWidth={3} />)}
      {[0, 1, 3, 4, 5, 7].map((i) => <rect key={i} x={-168} y={-156 + i * 41} width={54} height={22} rx={3} fill={COR.grafite} />)}
      <g stroke={COR.ouro} strokeWidth={5} strokeLinecap="round">{[-120, -80, -40, 0, 40, 80, 120].map((y) => <line key={y} x1={-88} x2={-44} y1={y} y2={y - 18} />)}</g></g>
      : <g fill={COR.ouroClaro}>{Array.from({length: 24}, (_, i) => <circle key={i} cx={52 + (i % 3) * 33} cy={-140 + Math.floor(i / 3) * 40} r={9} />)}</g>}
  </g>);
  return (<g transform={`translate(540 ${mix(1090, 742, a)}) rotate(-6)`}>
    {Array.from({length: N}, (_, i) => { const x = -W / 2 + i * p, o = Math.abs(i + 0.5 - N / 2) * 2.4 * ab; return (<g key={i}>
      <path d={`M${x} ${-172 - o} L${x + p / 2} ${-194 - o} L${x + p / 2} ${194 + o} L${x} ${172 + o}Z`} fill="#A5401F" /><path d={`M${x + p / 2} ${-194 - o} L${x + p} ${-172 - o} L${x + p} ${172 + o} L${x + p / 2} ${194 + o}Z`} fill="#6E2612" />
      <path d={`M${x} ${-172 - o} L${x + p / 2} ${-194 - o} L${x + p} ${-172 - o} M${x} ${172 + o} L${x + p / 2} ${194 + o} L${x + p} ${172 + o}`} fill="none" stroke={COR.ouro} strokeWidth={6} strokeLinejoin="round" /></g>); })}
    {caixa(-1, true)}{caixa(1, false)}
  </g>);
};

export const Filme: React.FC<{filmagens: boolean}> = ({filmagens}) => {
  const f = useCurrentFrame();
  const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => { Promise.all([`800 90px "${TITULO}"`, `700 90px "${TITULO}"`, `500 40px "${INFO}"`, `600 40px "${INFO}"`, `700 40px "${INFO}"`].map((x) => document.fonts.load(x, 'AÇÃOÍª'))).then(() => continueRender(h)); }, [h]);

  const fx = linha<FaixaV>(f, {x: 540, y: 250, w: 60, h: 120, bow: 0, cauda: 0, rot: -5, op: 1}, [
    [2, 14, {w: 1240}],
    [C.faixa1, 38, {y: 1190, rot: 0, bow: 12}],
    [38, 58, {y: 1240, w: 640, h: 104, cauda: 88, bow: 14}],
    [C.datas - 4, C.datas + 16, {y: 742, w: 720, h: 132, cauda: 100}],
    [C.mapa, C.mapa + 18, {y: 1222, w: 800, h: 124, cauda: 86, bow: 13}],
    [C.ficha - 6, C.ficha + 14, {y: 322, w: 940, h: 124, cauda: 34, bow: 0}],
    [C.disputa - 6, C.disputa + 10, {y: 1090, w: 1500, h: 176, cauda: 0, rot: -8}],
    [C.forro - 4, C.forro + 12, {y: 1170, w: 800, h: 176, cauda: 96, rot: 0, bow: 16}],
    [C.credito - 2, C.credito + 16, {y: 640, w: 640, h: 96, cauda: 60, bow: 0}],
    [C.breve - 4, C.breve + 14, {y: 652, w: 780, h: 186, cauda: 110, bow: 16}],
    [C.fim - 2, C.fim + 18, {y: 778, w: 900, h: 164, cauda: 62, bow: 10}],
  ]);
  const arco = linha<ArcoV>(f, {x: 540, y: 760, r: 1150, op: 0.25, fundo: 0, g: 9}, [
    [C.faixa1 + 6, 56, {r: 455, op: 0.9, fundo: 1, g: 13}],
    [C.datas - 4, C.datas + 18, {y: 1098, r: 330}],
    [C.mapa, C.mapa + 20, {y: 730, r: 470}],
    [C.ficha - 8, C.ficha + 16, {y: 860, r: 1250, fundo: 0, op: 0.22}],
    [C.disputa, C.disputa + 8, {op: 0}],
    [C.forro, C.forro + 16, {y: 760, r: 440, op: 0.95, fundo: 1}],
    [C.credito, C.credito + 14, {r: 1200, op: 0, fundo: 0}],
    [C.breve, C.breve + 20, {y: 700, r: 400, op: 1, fundo: 1}],
    [C.fim, C.fim + 20, {y: 470, r: 860, op: 0.22, fundo: 0}],
  ]);
  const fc = linha<FichaV>(f, {x: 540, y: 322, w: 900, h: 0, esc: 0, op: 1}, [
    [C.ficha + 6, C.ficha + 30, {h: 1100}],
    [C.disputa - 10, C.disputa + 2, {h: 0}],
    [C.credito, C.credito + 1, {y: 640, w: 900, esc: 1}],
    [C.credito + 6, C.credito + 24, {y: 262, h: 1160}],
    [C.breve - 6, C.breve + 12, {y: 652, h: 610, w: 940, esc: 0}],
    [C.fim - 4, C.fim + 8, {h: 0}],
  ]);

  const terra = pr(f, C.datas, C.datas + 20) * (1 - pr(f, C.ficha - 6, C.ficha + 14)) + pr(f, C.breve - 6, C.breve + 12) * (1 - pr(f, C.fim, C.fim + 16));
  const luz = 50 + 14 * Math.sin(f / 140);

  // cena 1: a faixa desce e preenche as letras; depois elas recolhem para trás dela
  const some1 = pr(f, C.marca - 5, C.marca + 5, Easing.inOut(Easing.quad));
  const traco = pr(f, 0, 17, Easing.out(Easing.quad));
  const vem = (extra: any) => (<g fontFamily={TITULO} fontWeight={800} textAnchor="middle" transform="scale(1 1.16)">
    <text x={540} y={640} fontSize={425} letterSpacing={-2} {...extra}>VEM</text><text x={540} y={1020} fontSize={425} {...extra}>AÍ</text></g>);

  // marca
  const mk = linha(f, {y: 1500, w: 900, z: 1}, [[C.marca, C.marca + 20, {y: 760}], [C.marca + 20, C.datas - 6, {w: 936}], [C.datas - 4, C.datas + 18, {y: 455, w: 640}], [C.mapa - 2, C.mapa + 12, {y: 60, w: 520}]]);
  const mkOp = f >= C.marca && f < C.mapa + 12;
  const cortaMarca = f < C.datas - 4 ? `inset(-20px -200px ${Math.max(-40, mk.y + (mk.w * RF) / 2 - (fx.y - 20))}px -200px)` : undefined;

  const quad = (t0: number) => pr(f, t0, t0 + 9);
  const dA = C.disputa + 2, dB = C.disputa + 30, dF = C.forro;
  const saiD = pr(f, dF - 5, dF + 5);
  const banda = (k: number, sai: number) => `polygon(0 ${mix(1250, 330, k) + 76 * (1 - 0) + sai * 900}px, 1080px ${mix(1100, 330, k) - 76 + sai * 900}px, 1080px 1010px, 0 1162px)`;

  return (
    <AbsoluteFill style={{backgroundColor: COR.marrom, overflow: 'hidden'}}>
      <Img src={staticFile('madeira.jpg')} style={{position: 'absolute', width: 1130, height: 2009, left: -25, top: -40 + f * 0.02}} />
      <AbsoluteFill style={{background: `radial-gradient(90% 60% at ${luz}% 36%, rgba(226,160,80,.24), rgba(12,6,3,.62))`}} />
      <AbsoluteFill style={{opacity: terra * 0.72, background: 'radial-gradient(100% 70% at 50% 40%, #8a4122, #3b170c)', mixBlendMode: 'normal'}} />

      <Palco><Defs />
        <Arco v={arco} giro={f * 0.12} />
        {f < C.marca + 6 && <g>
          <clipPath id="ab"><rect x={-100} width={1300} y={mix(200, 1190, some1)} height={Math.max(0, fx.y - mix(200, 1190, some1))} /></clipPath>
          <mask id="fora" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect width={1080} height={1920} fill="#fff" />{vem({fill: '#000'})}</mask>
          <g opacity={1 - pr(f, 28, 38)} mask="url(#fora)">{vem({fill: 'none', stroke: COR.ouroClaro, strokeWidth: 8, strokeDasharray: 2400, strokeDashoffset: 2400 * (1 - traco)})}</g>
          <g clipPath="url(#ab)"><g transform="translate(0 9)" opacity={0.45}>{vem({fill: '#000'})}</g>{vem({fill: 'url(#ouroV)', stroke: '#5B340E', strokeWidth: 6, paintOrder: 'stroke'})}</g>
        </g>}
        {/* cena 2: linhas de apoio */}
        {f > C.marca && f < C.datas + 10 && Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, k = pr(f, C.marca + 6 + (i % 6), C.marca + 30) * (1 - pr(f, C.datas - 6, C.datas + 6));
          return <line key={i} x1={540 + Math.cos(a) * 500} y1={760 + Math.sin(a) * 500} x2={540 + Math.cos(a) * (500 + 90 * k)} y2={760 + Math.sin(a) * (500 + 90 * k)} stroke={COR.ouro} strokeWidth={i % 2 ? 2 : 5} opacity={0.5 * k} />; })}

        {/* cena 3: datas do festejo dentro do arco */}
        <Txt x={540} y={910} t="FESTEJO" tam={62} fonte={INFO} peso={700} ls={12} em={C.datas + 18} sai={C.mapa - 6} cor={COR.ouroClaro} />
        <Div x1={540} y1={945} x2={540} y2={1180} em={C.datas + 22} sai={C.mapa - 6} cor={COR.ouro} />
        <Txt x={398} y={1160} t="08" tam={200} k={1.25} em={n(5.0)} sai={C.mapa - 5} sombra /><Txt x={682} y={1160} t="09" tam={200} k={1.25} em={n(5.45)} sai={C.mapa - 5} sombra />
        <Div x1={290} y1={1208} x2={790} y2={1208} em={C.datas + 26} sai={C.mapa - 6} cor={COR.ouro} meio />
        <Txt x={540} y={1285} t="DE JANEIRO" tam={66} k={1.2} em={n(5.85)} sai={C.mapa - 5} cor={COR.ouroClaro} />
        <Txt x={540} y={1320} t="AMAJARI" tam={44} fonte={INFO} peso={700} ls={8} em={C.datas + 34} sai={C.mapa - 5} />
        {/* cena 3b: mapa */}
        {f >= C.mapa + 4 && f < C.ficha + 8 && <g opacity={pr(f, C.mapa + 4, C.mapa + 16) * (1 - pr(f, C.ficha - 8, C.ficha + 2))}><Mapa cx={arco.x} cy={arco.y} r={Math.min(arco.r, 520)} ini={C.mapa + 4} /></g>}
      </Palco>

      {mkOp && <Logo src="logo-festejo.png" x={540} y={mk.y} w={mk.w} r={RF} clip={cortaMarca} op={1 - pr(f, C.mapa + 2, C.mapa + 11)} />}

      {/* cena 5: pista */}
      {f > C.disputa - 6 && f < C.forro + 8 && <Palco style={{opacity: pr(f, C.disputa - 6, C.disputa + 4) * (1 - pr(f, C.forro - 2, C.forro + 8))}}><Raias op={1} />
        <rect x={-10} width={1100} y={1400} height={530} fill="url(#sombraV)" transform="rotate(180 540 1665)" /></Palco>}
      {filmagens && <>
        <Sequence from={dA} durationInFrames={28} layout="none"><div style={{position: 'absolute', inset: 0, clipPath: banda(quad(dA), 0)}}>
          <OffthreadVideo muted src={staticFile('pista-joqueis.mp4')} style={{position: 'absolute', left: -115, top: 250, height: 912, width: 1585 * 1}} /></div></Sequence>
        <Sequence from={dB - 4} durationInFrames={dF + 5 - dB + 4} layout="none"><div style={{position: 'absolute', inset: 0, clipPath: banda(quad(dB - 4), saiD)}}>
          <OffthreadVideo muted src={staticFile('pista-torcida.mp4')} style={{position: 'absolute', left: -250, top: 250, height: 912, width: 1585}} /></div></Sequence></>}
      {f > dA && f < dF + 6 && <Palco><g opacity={1 - saiD}>
        <line x1={0} y1={mix(1250, 330, quad(dA)) + 76} x2={1080} y2={mix(1100, 330, quad(dA)) - 76} stroke="url(#ouroV)" strokeWidth={10} /><line x1={0} y1={394} x2={1080} y2={242} stroke={COR.ouro} strokeWidth={2} opacity={quad(dA)} /></g></Palco>}

      <Ficha v={fc} />

      <Palco><Defs />
        {/* cena 4: ENTURMAÇÃO */}
        <Txt x={540} y={562} t="ENTURMAÇÃO" tam={114} k={1.48} em={n(9.5)} sai={C.disputa - 14} cor={COR.terraEsc} dur={16} />
        <Div x1={118} y1={610} x2={962} y2={610} em={C.ficha + 24} sai={C.disputa - 12} meio esp={4} /><Div x1={118} y1={620} x2={962} y2={620} em={C.ficha + 26} sai={C.disputa - 12} meio esp={1.5} />
        <Txt x={540} y={1015} t="02" tam={540} k={1.1} em={n(11.98)} sai={C.disputa - 14} cor={COR.tinta} dur={16} ls={-8} />
        <Txt x={540} y={1160} t="DE JANEIRO" tam={116} k={1.2} em={n(12.4)} sai={C.disputa - 14} cor={COR.terraEsc} />
        <Div x1={118} y1={1212} x2={962} y2={1212} em={C.ficha + 32} sai={C.disputa - 12} meio esp={4} />
        <Div x1={296} y1={1212} x2={296} y2={1400} em={C.ficha + 40} sai={C.disputa - 12} />
        {f > C.ficha + 44 && f < C.disputa - 4 && <g opacity={1 - pr(f, C.disputa - 14, C.disputa - 6)}><Ferradura x={206} y={1308} e={pr(f, C.ficha + 44, C.ficha + 58, chega)} cor="#8C5A17" furo="#F0E4C6" /></g>}
        <Txt x={630} y={1296} t="CORRIDAS" tam={88} em={n(13.86)} sai={C.disputa - 14} cor={COR.tinta} /><Txt x={630} y={1376} t="DE CAVALO" tam={83} em={n(14.2)} sai={C.disputa - 14} cor={COR.tinta} />

        {/* cena 5b */}
        {f > C.forro - 2 && f < C.credito + 6 && <g opacity={1 - pr(f, C.credito - 3, C.credito + 5)}><Sanfona em={C.forro} /></g>}

        {/* cena 6: créditos */}
        <Txt x={540} y={378} t="REALIZAÇÃO" tam={54} fonte={INFO} peso={700} ls={10} em={n(21.55)} sai={C.breve - 10} cor={COR.ouro} />
        <Txt x={540} y={500} t="COMUNIDADE JURACY" tam={70} k={1.45} em={n(22.2)} sai={C.breve - 10} sombra />
        <Div x1={540} y1={730} x2={540} y2={1360} em={C.credito + 26} sai={C.breve - 10} cor={COR.ouro} />
        {f > n(23.5) && f < C.breve + 2 && (() => { const k = pr(f, n(23.5), n(23.5) + 14, chega) * (1 - pr(f, C.breve - 10, C.breve)); return <g transform={`translate(326 925) scale(${k})`}>
          <circle r={160} fill="url(#terraR)" /><Ferradura x={0} y={4} e={1.7} cor={COR.ouro} furo="#4A1C0F" /></g>; })()}
        <Txt x={326} y={1194} t="TUXAUA" tam={58} fonte={INFO} peso={700} ls={8} em={n(24.05)} sai={C.breve - 10} cor={COR.ouro} />
        <Txt x={326} y={1312} t="MIRIAN" tam={88} k={1.35} em={n(24.45)} sai={C.breve - 10} sombra />
      </Palco>
      {filmagens && <Sequence from={n(23.5)} durationInFrames={C.breve - n(23.5)} layout="none">{(() => { const k = pr(f, n(23.5), n(23.5) + 14, chega) * (1 - pr(f, C.breve - 10, C.breve)); return (
        <div style={{position: 'absolute', left: 326 - 160, top: 925 - 160, width: 320, height: 320, borderRadius: '50%', overflow: 'hidden', transform: `scale(${k})`}}>
          <OffthreadVideo muted src={staticFile('cavalo-tuxaua.mp4')} style={{width: 320, height: 320, objectFit: 'cover'}} /></div>); })()}</Sequence>}
      <Palco><Defs />
        {f > n(23.5) && f < C.breve + 2 && (() => { const k = pr(f, n(23.5), n(23.5) + 14, chega) * (1 - pr(f, C.breve - 10, C.breve)); return <g transform={`translate(326 925) scale(${k})`} fill="none"><circle r={164} stroke="url(#ouroV)" strokeWidth={11} /><circle r={177} stroke={COR.ouro} strokeWidth={2} /></g>; })()}
      </Palco>
      {f > n(25.1) && f < C.breve + 2 && (() => { const k = pr(f, n(25.1), n(25.1) + 15, chega), o = pr(f, C.breve - 10, C.breve - 1); return <Logo src="logo-celeiro.png" x={768} y={1040} w={390} r={RC} clip={`inset(${(1 - k) * 100}% 0 ${o * 100}% 0)`} />; })()}

      {/* cena 7 e 8 */}
      <Palco><Defs />
        {f > C.breve + 6 && f < C.fim + 6 && <Ferradura x={540} y={455} e={1.5 * pr(f, C.breve + 6, C.breve + 22, chega) * (1 - pr(f, C.fim - 4, C.fim + 6))} cor={COR.ouro} furo="#6a2a16" />}
        <Txt x={540} y={952} t="PROGRAMAÇÃO" tam={104} k={1.4} em={n(27.05)} sai={C.fim - 10} cor={COR.terraEsc} /><Div x1={150} y1={994} x2={930} y2={994} em={n(27.2)} sai={C.fim - 8} meio />
        <Txt x={540} y={1160} t="COMPLETA" tam={142} k={1.3} em={n(27.45)} sai={C.fim - 10} cor={COR.tinta} />

        <Txt x={540} y={1096} t="02" tam={280} k={1.15} em={C.fim + 14} cor={COR.marfim} sombra ls={-4} />
        <Txt x={540} y={1206} t="DE JANEIRO" tam={100} k={1.15} em={C.fim + 20} cor={COR.ouroClaro} sombra />
        <Div x1={210} y1={1256} x2={870} y2={1256} em={C.fim + 26} cor={COR.ouro} meio />
        <Txt x={540} y={1322} t="XXV FESTEJO JURACY" tam={56} fonte={INFO} peso={700} ls={3} em={C.fim + 30} />
        <Txt x={540} y={1384} t="FESTEJO: 08 E 09 DE JANEIRO" tam={48} fonte={INFO} peso={600} ls={1} em={C.fim + 35} cor={COR.ouroClaro} />

        {/* placa de acesso, na frente do mapa */}
        {f > C.mapa + 24 && f < C.ficha + 6 && (() => { const k = pr(f, C.mapa + 24, C.mapa + 40, chega), o = pr(f, C.ficha - 10, C.ficha + 2); return <g transform={`translate(540 ${mix(1230, 1362, k * (1 - o))})`} opacity={1 - o}>
          <rect x={-330} y={-52} width={660} height={104} rx={14} fill="#1E1B19" stroke={COR.ouro} strokeWidth={4} /><Escudo x={-262} y={0} e={0.72} />
          <text x={-200} y={-7} fontFamily={INFO} fontWeight={600} fontSize={33} fill={COR.ouroClaro} letterSpacing={2}>AMAJARI — RR</text><text x={-200} y={34} fontFamily={INFO} fontWeight={700} fontSize={40} fill="#fff" letterSpacing={1}>ACESSO PELA BR-174</text></g>; })()}

        <Faixa v={fx}>
          <NaFaixa v={fx} t="VEM AÍ" tam={62} em={C.marca + 22} sai={C.datas - 12} ls={8} />
          <NaFaixa v={fx} t="25ª EDIÇÃO" tam={84} em={C.datas + 8} sai={C.mapa - 8} ls={3} />
          <NaFaixa v={fx} t="COMUNIDADE JURACY" tam={64} em={C.mapa + 12} sai={C.ficha - 12} />
          <NaFaixa v={fx} t="ANTES DA FESTA" tam={76} em={C.ficha + 12} sai={C.disputa - 12} ls={6} />
          <NaFaixa v={fx} t="DISPUTA NA PISTA" tam={98} em={C.disputa + 8} sai={C.forro - 9} />
          <NaFaixa v={fx} t="MUITO FORRÓ" tam={98} k={1.4} em={C.forro + 6} sai={C.credito - 8} />
          <NaFaixa v={fx} t="ORGANIZAÇÃO" tam={58} em={n(23.2)} sai={C.breve - 10} ls={6} />
          <NaFaixa v={fx} t="EM BREVE" tam={116} em={C.breve + 10} sai={C.fim - 9} ls={6} />
          <NaFaixa v={fx} t="ENTURMAÇÃO" tam={112} em={C.fim + 10} ls={3} />
        </Faixa>
      </Palco>
      {f > C.fim && <Logo src="logo-festejo.png" x={540} y={mix(700, 452, pr(f, C.fim + 4, C.fim + 24))} w={620} r={RF} clip={`inset(-10px -10px ${Math.max(-10, mix(700, 452, pr(f, C.fim + 4, C.fim + 24)) + 205 - 690)}px -10px)`} op={pr(f, C.fim + 4, C.fim + 8)} />}

      <AbsoluteFill style={{background: 'linear-gradient(transparent 73%, rgba(10,5,2,.5) 79%, rgba(10,5,2,.62))'}} />
      <Legenda />

      <Sequence from={s(AUDIO_EM)} layout="none"><Audio src={staticFile('narracao.mp3')} /></Sequence>
      {TRILHA && <Audio src={staticFile(TRILHA)} loop volume={(q) => VOLUME_TRILHA * interpolate(q, [0, 12, 1030, 1078], [0, 1, 1, 0], {extrapolateRight: 'clamp'}) * (q > n(32) ? 1.6 : 1)} />}
      {([[C.faixa1 - 2, 'faixa', 0.3], [C.datas - 4, 'faixa', 0.16], [C.mapa, 'faixa', 0.14], [C.ficha - 4, 'faixa', 0.16], [C.ficha + 8, 'papel', 0.22], [n(11.98) + 6, 'encaixe', 0.4], [C.disputa - 4, 'faixa', 0.22], [C.credito, 'papel', 0.16], [C.breve - 4, 'papel', 0.18], [C.fim, 'faixa', 0.16], [C.fim + 20, 'encaixe', 0.32]] as [number, string, number][])
        .map(([q, a, v]) => <Sequence key={q + a} from={q} layout="none"><Audio src={staticFile(`sfx-${a}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>);
};
