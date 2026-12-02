import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {C, F} from './theme';
import {Logo} from './Logo';
import {Grain, Stripes, Vignette} from './components';
import {PATROCINADORES} from './data';

const chamfer = (c: number) =>
	`polygon(0 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% 100%, ${c}px 100%, 0 calc(100% - ${c}px))`;
const BIG: React.CSSProperties = {fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, lineHeight: 0.9, color: C.white};
const mono = (size: number, color: string = C.orange): React.CSSProperties => ({fontFamily: F.mono, fontWeight: 700, fontSize: size, letterSpacing: size * 0.2, color});

const DIAS: Array<{dia: string; data: string; itens: Array<[string, string]>}> = [
	{dia: 'SEXTA', data: '04', itens: [['17H', 'APRESENTAÇÃO DOS ANIMAIS'], ['19H', 'JOGO DA PEDRA (ENFRENE)']]},
	{dia: 'SÁBADO', data: '05', itens: [['15H40', '1ª CLASSIFICATÓRIA'], ['16H20', '2ª CLASSIFICATÓRIA'], ['17H', '3ª CLASSIFICATÓRIA']]},
	{dia: 'DOMINGO', data: '06', itens: [['15H20', '1º DESAFIO'], ['16H20', '2º DESAFIO'], ['17H', 'GRANDE FINAL']]},
];

export const Capa: React.FC = () => (
	<AbsoluteFill style={{background: C.ink}}>
		{/* foto de corrida no topo, sumindo no escuro */}
		<AbsoluteFill style={{height: 1100}}>
			<OffthreadVideo src={staticFile('bg/race_a.mp4')} muted startFrom={60} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.1) contrast(1.08)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,15,0.55) 0%, rgba(14,14,15,0.35) 35%, rgba(14,14,15,0.92) 75%, #0E0E0F 100%)'}} />
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 30% at 50% 104%, rgba(242,106,27,0.45), transparent 70%)'}} />
		<Stripes opacity={0.06} />
		<Vignette strength={0.55} />

		{/* topo: logo */}
		<div style={{position: 'absolute', top: 40, width: '100%', display: 'flex', justifyContent: 'center'}}>
			<Logo size={330} eyeGlow={0.6} />
		</div>

		{/* título */}
		<div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
			<div style={{...BIG, fontSize: 330, color: C.orange, textShadow: '0 20px 80px rgba(242,106,27,0.55)'}}>V</div>
			<div>
				<div style={{...mono(26, C.white)}}>CHAMADA OFICIAL</div>
				<div style={{...BIG, fontSize: 112, marginTop: 6}}>GRANDE</div>
				<div style={{...BIG, fontSize: 112}}>PRÊMIO</div>
				<div style={{...BIG, fontSize: 70, color: C.orange, marginTop: 6}}>HARAS GUAXINIM</div>
			</div>
		</div>

		{/* datas + local */}
		<div style={{position: 'absolute', top: 735, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
				{['04', '05', '06'].map((d, i) => (
					<div key={d} style={{background: i === 1 ? C.orange : 'rgba(14,14,15,0.7)', border: `3px solid ${C.orange}`, padding: '4px 22px', clipPath: chamfer(12)}}>
						<div style={{...BIG, fontSize: 84, color: i === 1 ? C.ink : C.white}}>{d}</div>
					</div>
				))}
				<div style={{...BIG, fontSize: 84, marginLeft: 6}}>DEZ</div>
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 26}}>
				<Img src={staticFile('logos/jockey.png')} style={{width: 92, height: 92, borderRadius: '50%', boxShadow: `0 0 0 4px ${C.orange}`}} />
				<div>
					<div style={{...BIG, fontSize: 56}}>JOCKEY CLUB CEARENSE</div>
					<div style={{...mono(24)}}>AQUIRAZ · CEARÁ</div>
				</div>
			</div>
		</div>

		{/* programação */}
		<div style={{position: 'absolute', top: 980, left: 60, right: 60}}>
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<div style={{background: C.orange, padding: '10px 34px', clipPath: chamfer(18)}}>
					<div style={{...BIG, fontSize: 58, color: C.ink}}>PROGRAMAÇÃO OFICIAL</div>
				</div>
			</div>
			<div style={{marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
				{DIAS.map((d) => (
					<div key={d.dia} style={{display: 'flex', background: 'rgba(14,14,15,0.78)', clipPath: chamfer(20), borderLeft: `8px solid ${C.orange}`}}>
						<div style={{width: 230, padding: '18px 0 18px 26px', boxSizing: 'border-box', borderRight: '2px solid rgba(242,106,27,0.35)'}}>
							<div style={{...BIG, fontSize: 46}}>{d.dia}</div>
							<div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4}}>
								<div style={{...BIG, fontSize: 64, color: C.orange}}>{d.data}</div>
								<div style={{...mono(20, C.white)}}>DEZ</div>
							</div>
						</div>
						<div style={{flex: 1, padding: '16px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6}}>
							{d.itens.map(([h, t]) => (
								<div key={t} style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
									<div style={{...BIG, fontSize: 40, color: C.orange, width: 140, lineHeight: 1.1}}>{h}</div>
									<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: 38, color: t === 'GRANDE FINAL' ? C.orange : C.white, lineHeight: 1.1}}>{t}</div>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
		</div>

		{/* rodapé: frase, patrocinadores, organização */}
		<div style={{position: 'absolute', top: 1652, width: '100%', textAlign: 'center'}}>
			<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: 40, color: C.white}}>
				UM GRANDE ENCONTRO PARA OS <span style={{color: C.orange}}>TURFISTAS!</span>
			</div>
		</div>
		<div style={{position: 'absolute', bottom: 48, left: 60, right: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
			<div style={{display: 'flex', gap: 16}}>
				{PATROCINADORES.map((p) => (
					<Img key={p} src={staticFile(`logos/${p}.png`)} style={{width: 150, height: 150, borderRadius: '50%', boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}} />
				))}
			</div>
			<div style={{textAlign: 'right'}}>
				<div style={{...mono(18, C.muted)}}>ORGANIZAÇÃO</div>
				<div style={{...BIG, fontSize: 58, marginTop: 4}}>CAPISTRANO</div>
				<div style={{background: '#1C4FA0', padding: '4px 10px', marginTop: 4}}>
					<div style={{...mono(14, C.white)}}>QUARTO DE MILHA DE CORRIDA</div>
				</div>
			</div>
		</div>
		<Grain />
	</AbsoluteFill>
);
