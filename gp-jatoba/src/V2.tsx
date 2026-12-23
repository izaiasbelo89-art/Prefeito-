import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, FPS, W, H} from './lib';
import tempos from './tempos.json';
import anim from './animais2.json';

// ---------- regras de layout (versão 2) ----------
// área segura: nada importante acima de 15% (288 px), abaixo de 80% (1536 px) ou perto da borda direita
const TOPO = 300;
const BASE = 1530;
const ESQ = 70;
const LARG = 860; // texto vai de 70 a 930 (margem direita de 150)
const s2f = (s: number) => Math.round(s * FPS);

type SegKey = keyof typeof tempos.seg;
const seg = (k: SegKey) => tempos.seg[k] as {ini: number; fim: number; palavras: Record<string, number>};
// instante (s, absoluto) em que uma palavra é dita
const P = (k: SegKey, palavra: string) => seg(k).palavras[palavra] ?? seg(k).ini;

const sombra = '0 4px 18px rgba(20,10,4,0.55)';

// entrada curta: sobe 24 px e aparece em 0,25 s
const entra = (t: number, at: number, d = 0.25): React.CSSProperties => {
  const p = interpolate(t, [at, at + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {opacity: p, transform: `translateY(${(1 - p) * 24}px)`};
};

// faixa escura semitransparente atrás do texto
const Faixa: React.FC<{top: number; h: number; forca?: number}> = ({top, h, forca = 0.62}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top,
      height: h,
      background: `linear-gradient(to bottom, rgba(24,14,6,0), rgba(24,14,6,${forca}) 20%, rgba(24,14,6,${forca}) 80%, rgba(24,14,6,0))`,
    }}
  />
);

const Bloco: React.FC<{top: number; children: React.ReactNode; align?: 'center' | 'left'}> = ({top, children, align = 'center'}) => (
  <div style={{position: 'absolute', left: ESQ, width: LARG, top, textAlign: align, color: C.creme, textShadow: sombra}}>{children}</div>
);

const cond = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: F.cond,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 0.95,
  ...extra,
});
const ouro = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: F.cond,
  fontWeight: 800,
  fontSize: size,
  letterSpacing: 4,
  color: C.ouro,
  ...extra,
});

const Video: React.FC<{src: string; from?: number; zoom?: [number, number]; dur: number; origin?: string; rate?: number; filter?: string}> = ({
  src,
  from = 0,
  zoom = [1.04, 1.1],
  dur,
  origin = '50% 50%',
  rate = 1,
  filter = 'saturate(1.05) contrast(1.04)',
}) => {
  const t = useCurrentFrame() / FPS;
  const z = interpolate(t, [0, dur], zoom, {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={from} playbackRate={rate} muted style={{width: W, height: H, transform: `scale(${z})`, transformOrigin: origin, filter}} />
    </AbsoluteFill>
  );
};

const Foto: React.FC<{src: string; w: number; h: number; cx: number; cy: number; s: [number, number]; dur: number; blur?: number; escurece?: number}> = ({
  src,
  w,
  h,
  cx,
  cy,
  s,
  dur,
  blur = 0,
  escurece = 0,
}) => {
  const t = useCurrentFrame() / FPS;
  const sc = interpolate(t, [0, dur], s, {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.cafe}}>
      <Img
        src={staticFile(src)}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: h,
          transformOrigin: '0 0',
          transform: `translate(${W / 2 - cx * sc}px, ${H / 2 - cy * sc}px) scale(${sc})`,
          filter: `saturate(1.04) contrast(1.04) ${blur ? `blur(${blur}px)` : ''}`,
        }}
      />
      {escurece ? <AbsoluteFill style={{background: `rgba(30,18,8,${escurece})`}} /> : null}
    </AbsoluteFill>
  );
};

// ---------- 1. ABERTURA ----------
const Abertura: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Video src="video/chegada.mp4" dur={4.4} zoom={[1.12, 1.2]} origin="50% 55%" />
      <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{position: 'absolute', left: ESQ + LARG / 2 - 85, top: TOPO, width: 170, ...entra(t, 0.05)}} />
      <Faixa top={700} h={620} />
      <Bloco top={760}>
        <div style={{...ouro(64, {letterSpacing: 10}), ...entra(t, 0.15)}}>VI</div>
        <div style={{...cond(150), ...entra(t, 0.2)}}>GRANDE PRÊMIO</div>
        <div style={{...cond(124), ...entra(t, 0.35)}}>LAGOA DO JATOBÁ</div>
        <div style={{...ouro(68, {marginTop: 26}), ...entra(t, 1.15)}}>25, 26 E 27 DE DEZEMBRO</div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ícone de localização (desenhado em SVG)
const Pino: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{display: 'block', margin: '0 auto', filter: 'drop-shadow(0 4px 10px rgba(20,10,4,0.6))'}}>
    <path d="M20 1C9.5 1 1 9.4 1 19.8 1 33.5 20 51 20 51s19-17.5 19-31.2C39 9.4 30.5 1 20 1z" fill={C.ouro} />
    <circle cx="20" cy="19.5" r="7.5" fill={C.cafe} />
  </svg>
);

// ---------- 2. LOCAL ----------
const Local: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const a = (k: string) => P('local', k) - t0 - 0.1;
  return (
    <AbsoluteFill>
      <Video src="video/torcida_a.mp4" dur={6.4} zoom={[1.03, 1.14]} origin="45% 45%" />
      <Faixa top={1000} h={560} forca={0.66} />
      <Bloco top={1050}>
        <div style={entra(t, a('chelou'))}>
          <Pino size={64} />
        </div>
        <div style={{...cond(118, {marginTop: 14}), ...entra(t, a('chelou'))}}>QUIXELÔ - CEARÁ</div>
        <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 58, lineHeight: 1.1, marginTop: 14, whiteSpace: 'nowrap', ...entra(t, a('hipódromo'))}}>Hipódromo Lagoa do Jatobá</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 8, marginTop: 10, ...entra(t, a('diássis'))}}>DIASSIS FERREIRA LIMA</div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ---------- 3. CHAVES / COMPETIDORES / METROS (um por vez) ----------
const Chaves: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const c = P('chaves', 'Cinco') - t0 - 0.05;
  const s = P('chaves', 'seis') - t0 - 0.05;
  const m = P('chaves', '300') - t0 - 0.05;
  const um = t < s ? 0 : t < m ? 1 : 2;
  const itens = [
    ['5', 'CHAVES', c],
    ['6', 'GRANDES COMPETIDORES', s],
    ['300', 'METROS', m],
  ] as const;
  const [n, txt, at] = itens[um];
  return (
    <AbsoluteFill>
      <Foto src="fotos/corrida2_full.jpg" w={2250} h={1744} cx={1300} cy={900} s={[1.16, 1.26]} dur={4.5} />
      <Faixa top={640} h={640} />
      <Bloco top={700} key={um}>
        <div style={{...cond(um === 2 ? 340 : 300, {lineHeight: 0.85}), ...entra(t, at, 0.2)}}>{n}</div>
        <div style={{...cond(txt.length > 10 ? 92 : 120, {letterSpacing: 4, marginTop: 10}), ...entra(t, at + 0.05, 0.2)}}>{txt}</div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ---------- 4. MUST GO REASON (foto oficial do garanhão) ----------
const MustGo: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const pw = 1080;
  const ph = (1500 * pw) / 1125;
  const z = interpolate(t, [0, 3.9], [1, 1.03]);
  return (
    <AbsoluteFill style={{background: C.cafe, overflow: 'hidden'}}>
      <Img src={staticFile('fotos/must_go_reason.jpg')} style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, objectFit: 'cover', filter: 'blur(30px) brightness(0.55)'}} />
      <Img src={staticFile('fotos/must_go_reason.jpg')} style={{position: 'absolute', left: 0, top: H - ph, width: pw, height: ph, transform: `scale(${z})`, transformOrigin: '50% 30%'}} />
      <Faixa top={240} h={250} forca={0.55} />
      <Bloco top={TOPO}>
        <div style={{...ouro(52, {letterSpacing: 8}), ...entra(t, P('mustgo', 'todos') - t0 - 0.1)}}>TODOS FILHOS DO</div>
        <div style={{...cond(76, {letterSpacing: 1}), whiteSpace: 'nowrap', ...entra(t, P('mustgo', 'consagrado') - t0 - 0.1)}}>CONSAGRADO REPRODUTOR</div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ---------- 5. OS SEIS ANIMAIS: 4,5 s cada, sem pausa; ficha parada por 3,5 s ----------
type Ficha = {id: keyof typeof anim; seg: SegKey; chave: string; nome: string; filiacao: string; rep: string; treinador: string};
const FICHAS: Ficha[] = [
  {id: 'cheetara', seg: 'cheetara', chave: '01', nome: 'CHEETARA REASON WCP', filiacao: 'Must Go Reason SA x Princess Kremlin H2C (Kremlin Daring)', rep: 'Stud Canaã / Juju do Peixe / IP Ranch', treinador: 'Ninha'},
  {id: 'iconic', seg: 'iconic', chave: '01', nome: 'ICONIC REASON', filiacao: 'Must Go Reason SA x Jet Opener For Me (Corona For Me)', rep: 'Stud Canaã / Juju do Peixe / IP Ranch', treinador: 'Ninha'},
  {id: 'cleopatra', seg: 'cleopatra', chave: '02', nome: 'CLEOPATRA REASON', filiacao: 'Must Go Reason SA x Ipanema Jess DRB (Gold Medal Jess)', rep: 'Stud Favela', treinador: 'Leonardo (Leleco)'},
  {id: 'luiz', seg: 'luiz', chave: '03', nome: 'LUIZ REASON FHSP', filiacao: 'Must Go Reason SA x La Coronita RLT (Fantastic Corona JR)', rep: 'Fabio do Churros', treinador: 'Diego'},
  {id: 'it', seg: 'it', chave: '04', nome: 'IT REASON', filiacao: 'Must Go Reason SA x Viva Granite (Granite Lake)', rep: 'Stud Maximo / NR Assessoria', treinador: 'T. Cunha'},
  {id: 'luis', seg: 'luis', chave: '05', nome: 'LUIS REASON', filiacao: 'Must Go Reason SA x Aruna Stone Manata (SC Chiseled In Stone)', rep: 'Sony Nunes', treinador: 'Edilson / Berg'},
];

const Linha: React.FC<{rotulo: string; txt: string}> = ({rotulo, txt}) => (
  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, lineHeight: 1.22, marginTop: 8}}>
    <span style={{color: C.ouro, fontWeight: 700}}>{rotulo}: </span>
    {txt}
  </div>
);

const Animal: React.FC<{f: Ficha}> = ({f}) => {
  const t = useCurrentFrame() / FPS;
  // cavalo inteiro na faixa y 320–1040 (acima da ficha); sobra preenchida com o próprio vídeo desfocado
  const [x0, y0, x1, y1] = anim[f.id].box;
  const s = Math.min(1.3, 900 / (x1 - x0), 720 / (y1 - y0));
  const tx = 520 - ((x0 + x1) / 2) * s;
  const ty = 680 - ((y0 + y1) / 2) * s;
  const z = interpolate(t, [0, 4.5], [1, 1.03]);
  const nomeSize = Math.min(124, Math.floor(LARG / (f.nome.length * 0.52)));
  const src = staticFile(`animais2/${f.id}.mp4`);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.cafe}}>
      <OffthreadVideo src={src} muted style={{position: 'absolute', left: -120, top: -200, width: W + 240, height: H + 400, filter: 'blur(28px) brightness(0.6) saturate(1.1)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s * z})`, boxShadow: '0 0 60px 30px rgba(20,12,6,0.35)'}}>
        <OffthreadVideo src={src} muted style={{width: W, height: H, filter: 'saturate(1.05) contrast(1.04)'}} />
      </div>
      <Faixa top={1070} h={500} forca={0.72} />
      <Bloco top={1110} align="left">
        <div style={{...ouro(50, {letterSpacing: 8}), ...entra(t, 0, 0.15)}}>CHAVE {f.chave}</div>
        <div style={{...cond(nomeSize, {lineHeight: 1}), ...entra(t, 0.05, 0.2)}}>{f.nome}</div>
        {/* ficha: entra inteira de uma vez em 0,3 s depois de 1 s e fica parada */}
        <div style={{opacity: interpolate(t, [1, 1.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <Linha rotulo="Filiação" txt={f.filiacao} />
          <Linha rotulo="Representação" txt={f.rep} />
          <Linha rotulo="Treinador" txt={f.treinador} />
        </div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ---------- programação ----------
const Dia: React.FC<{num: string; dia: string; t: number; at: number}> = ({num, dia, t, at}) => (
  <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 22, ...entra(t, at)}}>
    <div style={cond(230, {lineHeight: 0.8})}>{num}</div>
    <div style={{textAlign: 'left', paddingBottom: 8}}>
      <div style={cond(100, {lineHeight: 0.9})}>{dia}</div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 32, letterSpacing: 12}}>DEZEMBRO</div>
    </div>
  </div>
);
const Hora: React.FC<{h: string; txt: string; sub?: string; t: number; at: number; destaque?: boolean}> = ({h, txt, sub, t, at, destaque}) => (
  <div style={{marginTop: 26, ...entra(t, at)}}>
    <div style={ouro(destaque ? 64 : 54)}>{h}</div>
    <div style={cond(destaque ? 132 : 84, {color: destaque ? C.ouro : C.creme})}>{txt}</div>
    {sub ? <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 48}}>{sub}</div> : null}
  </div>
);

const Sexta: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Video src="video/desfile.mp4" dur={3.8} zoom={[1.04, 1.09]} />
      <Faixa top={250} h={380} forca={0.55} />
      <Bloco top={TOPO + 20}>
        <Dia num="25" dia="SEXTA" t={t} at={0} />
      </Bloco>
      <Faixa top={1030} h={540} forca={0.66} />
      <Bloco top={1050}>
        <Hora h="17h20" txt="APRESENTAÇÃO DOS ANIMAIS" t={t} at={P('sexta', 'apresentação') - t0 - 0.1} />
        <Hora h="19h00" txt="JOGO DA PEDRA" sub="Enfrene" t={t} at={P('sexta', 'jogo') - t0 - 0.1} />
      </Bloco>
    </AbsoluteFill>
  );
};

const Sabado: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Video src="video/torcida_b.mp4" from={240} dur={2.2} zoom={[1.06, 1.1]} />
      <Faixa top={250} h={380} forca={0.55} />
      <Bloco top={TOPO + 20}>
        <Dia num="26" dia="SÁBADO" t={t} at={0} />
      </Bloco>
      <Faixa top={1080} h={460} forca={0.66} />
      <Bloco top={1120}>
        <div style={{...cond(116), ...entra(t, P('sabado', 'classificatórias') - t0 - 0.15)}}>CLASSIFICATÓRIAS</div>
        <div style={{...ouro(66, {marginTop: 14}), ...entra(t, P('sabado', 'classificatórias') - t0 + 0.1)}}>16h00 · 16h40 · 17h20</div>
      </Bloco>
    </AbsoluteFill>
  );
};

const Noite: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#2E1A1A'}}>
      <Video src="video/palco_fundo.mp4" dur={2.9} zoom={[1.3, 1.24]} filter="blur(12px) brightness(0.7) saturate(1.2) sepia(0.2)" />
      <Bloco top={TOPO + 10}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 44, letterSpacing: 14, ...entra(t, 0)}}>SÁBADO À NOITE</div>
        <div style={{...cond(150, {color: C.ouro}), ...entra(t, P('noite', 'muito') - t0 - 0.1)}}>MUITO FORRÓ</div>
      </Bloco>
      <Img
        src={staticFile('logos/medeiros_club.png')}
        style={{position: 'absolute', left: ESQ + LARG / 2 - 290, top: 640, width: 580, filter: 'drop-shadow(0 24px 40px rgba(10,5,5,0.6))', ...entra(t, P('noite', 'Medeiros') - t0 - 0.2, 0.3)}}
      />
    </AbsoluteFill>
  );
};

const Cantor: React.FC<{src: string; nome: string; kicker: string; dur: number; zoom?: [number, number]; origin?: string; rate?: number; extra?: React.ReactNode}> = ({
  src,
  nome,
  kicker,
  dur,
  zoom = [1.05, 1.1],
  origin = '50% 40%',
  rate = 1,
  extra,
}) => {
  const t = useCurrentFrame() / FPS;
  const size = Math.min(150, Math.floor(LARG / (nome.length * 0.47)));
  return (
    <AbsoluteFill style={{background: '#2E1A1A'}}>
      <Video src={src} dur={dur} zoom={zoom} origin={origin} rate={rate} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(24,14,6,0.45), rgba(24,14,6,0) 22%)'}} />
      <Faixa top={1150} h={420} forca={0.7} />
      <Bloco top={1200}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: C.ouro, ...entra(t, 0, 0.15)}}>{kicker}</div>
        <div style={{...cond(size), ...entra(t, 0.03, 0.2)}}>{nome}</div>
        {extra}
      </Bloco>
    </AbsoluteFill>
  );
};

const Domingo: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Video src="video/torcida_b.mp4" from={0} dur={3.3} zoom={[1.06, 1.12]} origin="50% 65%" />
      <Faixa top={250} h={380} forca={0.55} />
      <Bloco top={TOPO + 20}>
        <Dia num="27" dia="DOMINGO" t={t} at={0} />
      </Bloco>
      <Faixa top={900} h={660} forca={0.66} />
      <Bloco top={940}>
        <Hora h="16h20" txt="CONSOLAÇÃO" t={t} at={P('domingo', 'consolação') - t0 - 0.15} />
        <Hora h="17h20" txt="A GRANDE FINAL" t={t} at={P('domingo', 'grande') - t0 - 0.15} destaque />
      </Bloco>
    </AbsoluteFill>
  );
};

const Shows: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#2E1A1A'}}>
      <Video src="video/palco.mp4" from={30} dur={2} zoom={[1.12, 1.06]} filter="saturate(1.1) contrast(1.05)" />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(24,14,6,0.5), rgba(24,14,6,0) 35%)'}} />
      <Faixa top={250} h={420} forca={0.55} />
      <Bloco top={TOPO + 10}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 42, letterSpacing: 10, ...entra(t, 0)}}>ENCERRANDO A PROGRAMAÇÃO</div>
        <div style={{...cond(230, {color: C.ouro}), ...entra(t, 0.5)}}>SHOWS</div>
      </Bloco>
    </AbsoluteFill>
  );
};

// ---------- realização e organização ----------
const Creditos: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const troca = P('creditos', 'com') - t0 - 0.1;
  const org = t >= troca;
  return (
    <AbsoluteFill>
      <Foto src="fotos/corrida2_full.jpg" w={2250} h={1744} cx={1150} cy={800} s={[1.2, 1.24]} dur={5.5} blur={6} escurece={0.5} />
      {!org ? (
        <Bloco top={TOPO + 60}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 46, letterSpacing: 16, ...entra(t, 0)}}>REALIZAÇÃO</div>
          <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{width: 560, marginTop: 40, filter: 'drop-shadow(0 20px 36px rgba(10,5,2,0.55))', ...entra(t, 0.1, 0.3)}} />
        </Bloco>
      ) : (
        <Bloco top={TOPO + 240}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 46, letterSpacing: 16, ...entra(t, troca)}}>ORGANIZAÇÃO</div>
          <Img src={staticFile('logos/capistrano.png')} style={{width: 820, marginTop: 60, filter: 'drop-shadow(0 14px 26px rgba(10,5,2,0.6))', ...entra(t, troca + 0.05, 0.3)}} />
        </Bloco>
      )}
    </AbsoluteFill>
  );
};

// ---------- torcida: velocidade, emoção, tradição ----------
const Palavra: React.FC<{txt: string}> = ({txt}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      <Faixa top={720} h={420} />
      <Bloco top={800}>
        <div style={{...cond(txt.length > 8 ? 190 : 230), ...entra(t, 0, 0.15)}}>{txt}</div>
      </Bloco>
    </>
  );
};
const Torcida: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const v = P('torcida', 'velocidade') - t0 - 0.1;
  const e = P('torcida', 'emoção') - t0 - 0.1;
  const r = P('torcida', 'tradição') - t0 - 0.1;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s2f(v)}>
        <Video src="video/torcida_b.mp4" from={120} dur={v} zoom={[1.08, 1.14]} origin="50% 70%" />
        <Faixa top={640} h={640} />
        <Bloco top={700}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 50, letterSpacing: 14, ...entra(t, 0)}}>PREPARE SUA</div>
          <div style={{...cond(210), ...entra(t, P('torcida', 'torcida') - t0 - 0.2)}}>TORCIDA</div>
          <div style={{...ouro(76, {marginTop: 18}), ...entra(t, P('torcida', 'três') - t0 - 0.1)}}>3 DIAS DE</div>
        </Bloco>
      </Sequence>
      <Sequence from={s2f(v)} durationInFrames={s2f(e) - s2f(v)}>
        <Video src="video/chegada.mp4" from={25} dur={1} zoom={[1.16, 1.2]} />
        <Palavra txt="VELOCIDADE" />
      </Sequence>
      <Sequence from={s2f(e)} durationInFrames={s2f(r) - s2f(e)}>
        <Video src="video/torcida_b.mp4" from={258} dur={1} zoom={[1.16, 1.2]} origin="50% 75%" />
        <Palavra txt="EMOÇÃO" />
      </Sequence>
      <Sequence from={s2f(r)}>
        <Foto src="fotos/corrida1_full.jpg" w={2250} h={1348} cx={1060} cy={700} s={[1.45, 1.5]} dur={1.2} />
        <Palavra txt="TRADIÇÃO" />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- final: tudo parado e legível nos últimos 3 s ----------
const Final: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS;
  const a = (k: SegKey, w: string) => P(k, w) - t0 - 0.1;
  return (
    <AbsoluteFill>
      <Foto src="fotos/corrida2_full.jpg" w={2250} h={1744} cx={1250} cy={900} s={[1.18, 1.18]} dur={8} escurece={0.25} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(24,14,6,0.25), rgba(24,14,6,0.7) 40%, rgba(24,14,6,0.8) 100%)'}} />
      <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{position: 'absolute', left: ESQ + LARG / 2 - 115, top: TOPO, width: 230, ...entra(t, 0)}} />
      <Bloco top={590}>
        <div style={{...ouro(56, {letterSpacing: 10}), ...entra(t, a('titulo', 'Grande'))}}>VI</div>
        <div style={{...cond(140), ...entra(t, a('titulo', 'Grande'))}}>GRANDE PRÊMIO</div>
        <div style={{...cond(116), ...entra(t, a('titulo', 'Lagoa'))}}>LAGOA DO JATOBÁ</div>
        <div style={{...ouro(62, {marginTop: 22}), ...entra(t, a('turfe', 'encontro'))}}>25, 26 E 27 DE DEZEMBRO</div>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 46, letterSpacing: 12, marginTop: 12, ...entra(t, a('turfe', 'Quichelo'))}}>QUIXELÔ - CEARÁ</div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 30,
            padding: '12px 34px',
            borderRadius: 14,
            background: C.ouro,
            color: C.cafe,
            textShadow: 'none',
            ...cond(64, {letterSpacing: 3}),
            ...entra(t, a('turfe', 'Ceará') + 0.2),
          }}
        >
          MARQUE SUA TURMA!
        </div>
      </Bloco>
      {/* realização e organização */}
      <div style={{position: 'absolute', left: ESQ, width: LARG, top: 1290, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', ...entra(t, a('turfe', 'Ceará') + 0.4)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, color: C.creme}}>
          <Img src={staticFile('logos/hipodromo_lagoa_do_jatoba.png')} style={{height: 170}} />
          <div>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: C.ouro}}>REALIZAÇÃO</div>
            <div style={cond(40, {lineHeight: 1.05})}>
              Hipódromo
              <br />
              Lagoa do Jatobá
            </div>
          </div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: C.ouro, marginBottom: 12}}>ORGANIZAÇÃO</div>
          <Img src={staticFile('logos/capistrano.png')} style={{height: 118}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- linha do tempo ----------
const ANI0 = 19.2;
const CORTES: [number, number, React.FC<{t0: number}>][] = [
  [0, 4.4, Abertura],
  [4.4, 10.85, Local],
  [10.85, 15.3, Chaves],
  [15.3, 19.2, MustGo],
  ...FICHAS.map((f, i) => [ANI0 + i * 4.5, ANI0 + (i + 1) * 4.5, () => <Animal f={f} />] as [number, number, React.FC<{t0: number}>]),
  [46.2, 50.0, Sexta],
  [50.0, 52.15, Sabado],
  [52.15, 54.95, Noite],
  [54.95, 56.25, () => <Cantor src="video/bem.mp4" nome="BEM FORROZEIRIM" kicker="SÁBADO · MEDEIROS CLUB" dur={1.3} zoom={[1.18, 1.22]} origin="50% 100%" />],
  [56.25, 57.85, () => <Cantor src="video/bota.mp4" nome="BOTA PRA MOER" kicker="SÁBADO · MEDEIROS CLUB" dur={1.6} zoom={[1.05, 1.1]} origin="45% 30%" />],
  [57.85, 61.1, Domingo],
  [61.1, 63.0, Shows],
  [63.0, 64.05, () => <Cantor src="video/paulo.mp4" nome="PAULO JÚNIOR" kicker="DOMINGO · SHOW" dur={1.05} />],
  [
    64.05,
    67.3,
    () => (
      <Cantor
        src="video/edson.mp4"
        nome="EDSON VIEIRA"
        kicker="DOMINGO · SHOW"
        dur={3.25}
        rate={0.86}
        extra={
          <EdsonLocal />
        }
      />
    ),
  ],
  [67.3, 72.8, Creditos],
  [72.8, 78.4, Torcida],
  [78.4, tempos.total, Final],
];

function EdsonLocal() {
  const t = useCurrentFrame() / FPS;
  const at = P('shows', 'no') - 64.05 - 0.1;
  return <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 52, marginTop: 10, ...entra(t, at)}}>no Hipódromo Lagoa do Jatobá</div>;
}

export const DURACAO_V2 = s2f(tempos.total);

export const VideoV2: React.FC = () => (
  <AbsoluteFill style={{background: C.cafe}}>
    {CORTES.map(([a, b, Cena], i) => (
      <Sequence key={i} from={s2f(a)} durationInFrames={s2f(b) - s2f(a)}>
        <Cena t0={a} />
      </Sequence>
    ))}
    <Audio src={staticFile('audio/narracao_v2.wav')} />
  </AbsoluteFill>
);
