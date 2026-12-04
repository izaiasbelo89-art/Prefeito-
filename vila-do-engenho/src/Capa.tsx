import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F, goldText} from './theme';
import {Badge} from './Scenes';
import {BrandWash, Vignette} from './components';

/** Capa (thumbnail) do vídeo */
export const Capa: React.FC = () => (
	<AbsoluteFill style={{background: C.ink}}>
		<Img src={staticFile('horses/ruanda.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(6px) brightness(0.45) sepia(0.3)'}} />
		<BrandWash />
		<Vignette />
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 220}}>
				<Badge w={1000} />
			</div>
			<div style={{position: 'absolute', top: 960, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
				<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 78, color: C.cream, letterSpacing: 6}}>SEXTA 04/12 • 16H30</div>
				<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 54, color: C.gold2, letterSpacing: 4}}>APRESENTAÇÃO DOS ANIMAIS</div>
				<div style={{height: 20}} />
				<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 78, color: C.cream, letterSpacing: 6}}>SÁBADO 05/12 • 15H</div>
				<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 54, color: C.gold2, letterSpacing: 4}}>CORRIDAS + FORRÓ</div>
				<div style={{height: 40}} />
				<div style={{fontFamily: F.western, fontSize: 96, ...goldText}}>VILA DO ENGENHO</div>
				<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 50, color: C.cream, letterSpacing: 10}}>ITACOATIARA • AM</div>
			</div>
		</AbsoluteFill>
	</AbsoluteFill>
);
