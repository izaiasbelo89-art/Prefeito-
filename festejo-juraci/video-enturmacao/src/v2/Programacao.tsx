import React from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {I, K, T} from './tipo';
export const PROG = {
  dias: [{dia: 'SEXTA', n: '08', bandas: ['FORRÓ MEDONHO']}, {dia: 'SÁBADO', n: '09', bandas: ['SACOLEJO', 'BALANÇADO', 'BIXO DE PÉ']}],
  patro: ['Joner Chagas', 'Darbi de Jesus', 'Marcos Jorge', 'Stélio Dener', 'Rondinelli', 'Haras HGT / Alto Alegre', 'Eder Lourinho'],
};
const t = (fontSize: number, fontWeight = 900, color = K.marfim, x: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: T, fontWeight, fontSize, lineHeight: 0.86, color, whiteSpace: 'nowrap', ...x});
const rot = (z: number): React.CSSProperties => ({fontFamily: I, fontWeight: 700, fontSize: z, lineHeight: 1.1, color: K.ouro, letterSpacing: z * 0.02});
/** Arte da programação. alta = story 9:16; senão feed 4:5 */
export const Programacao: React.FC<{alta: boolean}> = ({alta}) => {
  const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => { Promise.all([`700 90px "${T}"`, `800 90px "${T}"`, `900 90px "${T}"`, `600 40px "${I}"`, `700 40px "${I}"`].map((x) => document.fonts.load(x, 'AÇÃOÍÉ'))).then(() => continueRender(h)); }, [h]);
  const a = alta, hero = a ? 860 : 540, w = hero * 2002 / 890, z = a ? 1 : 0.7;
  return (<AbsoluteFill style={{background: '#170d07'}}>
    <Img src={staticFile('programacao-fundo.jpg')} style={{position: 'absolute', top: 0, left: 540 - w * 0.535, width: w, height: hero, WebkitMaskImage: 'linear-gradient(180deg,#000 52%,transparent 98%)'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(23,13,7,.5) 0, rgba(23,13,7,0) ${hero * 0.4}px)`}} />
    <Img src={staticFile('logo-festejo.png')} style={{position: 'absolute', left: 540 - (a ? 205 : 125), top: a ? 96 : 22, width: a ? 410 : 250, filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.6))'}} />
    <div style={{position: 'absolute', left: 64, right: 64, top: a ? 620 : 316, bottom: a ? 120 : 34, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
      <div style={t(a ? 200 : 198, 900, K.marfim, {marginLeft: -4, paddingBottom: a ? 26 : 20})}>PROGRAMAÇÃO</div>
      {PROG.dias.map((d) => <div key={d.n} style={{display: 'flex', alignItems: 'center', borderTop: `4px solid ${K.ouro}`, paddingTop: 22 * z}}>
        <div style={{width: a ? 366 : 300, flexShrink: 0, display: 'flex', alignItems: 'flex-end', gap: 14}}><div style={t(210 * z, 900, K.ouro)}>{d.n}</div><div style={{paddingBottom: 12 * z}}><div style={t(46 * z, 700)}>DE JANEIRO</div><div style={t((a ? 70 : 78) * z, 900, K.marfim, {marginTop: 10 * z})}>{d.dia}</div></div></div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 24 * z, paddingLeft: 26}}>{d.bandas.map((b) => <div key={b} style={t((a ? 104 : 152) * z * (d.bandas.length > 1 ? (a ? 1 : 0.72) : 1), 900)}>{b}</div>)}{d.bandas.length > 1 && <div style={t(a ? 59 : 60, 800, K.ouro)}>BINGO À MEIA-NOITE: R$ 1.000</div>}</div></div>)}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: `4px solid ${K.ouro}`, paddingTop: 20 * z}}><div style={t(a ? 76 : 70, 800)}>CORRIDAS DE CAVALO</div><div style={{textAlign: 'right'}}><div style={rot(a ? 28 : 25)}>Narração</div><div style={t(a ? 70 : 66, 800, K.marfim, {marginTop: 4})}>SERGINHO RORAIMA</div></div></div>
      <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: a ? 14 : 8}}>
        <div style={{flex: 1}}><div style={rot(30 * (a ? 1 : 0.84))}>Realização</div><div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 8}}><div style={t(62 * z, 800, K.marfim, {lineHeight: 0.92})}>COMUNIDADE<br />JURACY</div><div style={{background: '#fff', padding: 8, height: 130 * z, boxSizing: 'content-box'}}><Img src={staticFile('logo-prefeitura.png')} style={{height: '100%', display: 'block'}} /></div></div></div>
        <div><div style={rot(30 * (a ? 1 : 0.84))}>Organização</div><div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 8}}><div style={t(62 * z, 800, K.marfim, {lineHeight: 0.92})}>TUXAUA<br />MIRIAN</div><Img src={staticFile('logo-celeiro.png')} style={{height: 146 * z}} /></div></div>
      </div>
      <div><div style={rot(30 * (a ? 1 : 0.84))}>Patrocínio</div><div style={{display: 'flex', flexWrap: 'wrap', columnGap: 34, rowGap: 4, marginTop: 6, fontFamily: I, fontWeight: 600, fontSize: a ? 40 : 29, lineHeight: 1.22, color: K.marfim}}>{PROG.patro.map((x) => <span key={x} style={{whiteSpace: 'nowrap'}}>{x}</span>)}</div></div>
    </div>
  </AbsoluteFill>); };
