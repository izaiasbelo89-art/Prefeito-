import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, s} from './theme';
import {BrandWash, Footage, Grain, Stripes, Vignette} from './components';
import {Logo} from './Logo';
import {Agradecimento, Animais, Datas, Domingo, Final, Geracao, Intro, Mapa, Org, Pedigrees, Sabado, Sexta} from './Scenes';

export const DURATION = s(57);
const NARR_OFFSET = s(0.5);

/** Camada de fundo: imagens de drone/pista passando por trás (sec início, sec fim, props) */
const BG: Array<[number, number, React.ComponentProps<typeof Footage>['src'], Partial<React.ComponentProps<typeof Footage>>]> = [
	[1.2, 3.35, 'bg/drone_race_guax.mp4', {rate: 0.75, dim: 0.6, zoom: [1.25, 1.1], fadeIn: 14}],
	[3.2, 7.35, 'bg/jcc_gate.mp4', {rate: 0.85, dim: 0.55, zoom: [1.0, 1.15], x: [60, -60]}],
	[7.2, 9.85, 'bg/race_a.mp4', {dim: 0.5, zoom: [1.05, 1.2]}],
	[9.7, 13.5, 'bg/walk_close.mp4', {rate: 0.8, dim: 0.7, blur: 10, zoom: [1.15, 1.25]}],
	[13.4, 15.4, 'bg/race_b.mp4', {dim: 0.78, blur: 8, zoom: [1.2, 1.3]}],
	[15.3, 16.75, 'bg/race_b.mp4', {startFrom: 2.2, dim: 0.35, zoom: [1.3, 1.05], fadeIn: 6}],
	[16.6, 22.35, 'bg/walk_a.mp4', {dim: 0.62, blur: 5, zoom: [1.1, 1.25]}],
	[22.2, 24.7, 'bg/jcc_track1.mp4', {rate: 0.45, dim: 0.5, zoom: [1.05, 1.2]}],
	[24.6, 29.95, 'bg/race_b.mp4', {startFrom: 0.4, dim: 0.55, zoom: [1.05, 1.2], x: [-40, 40]}],
	[29.8, 30.75, 'bg/jcc_heli.mp4', {dim: 0.45, zoom: [1.1, 1.2], fadeIn: 4}],
	[30.7, 35.4, 'bg/race_a.mp4', {dim: 0.6, zoom: [1.1, 1.3]}],
	[35.3, 40.2, 'horses/infinito.mp4', {dim: 0.62, blur: 4, zoom: [1.0, 1.12]}],
	[40.1, 42.75, 'bg/drone_race_guax.mp4', {rate: 0.6, dim: 0.42, zoom: [1.3, 1.1], fadeIn: 2}],
	[45.0, 50.95, 'bg/drone_crowd.mp4', {dim: 0.62, zoom: [1.05, 1.18]}],
	[50.8, 53.75, 'bg/crowd_front.mp4', {rate: 0.65, dim: 0.58, zoom: [1.05, 1.2]}],
	[53.6, 57, 'bg/drone_race_guax.mp4', {startFrom: 1.6, rate: 0.5, dim: 0.66, blur: 3, zoom: [1.1, 1.25]}],
];

const SCENES: Array<[number, number, React.FC, string]> = [
	[0, 3.2, Intro, 'Abertura'],
	[3.2, 5.2, Datas, 'Datas'],
	[5.0, 7.45, Mapa, 'Mapa até o Jockey'],
	[7.3, 9.7, Geracao, 'Geração 2024'],
	[9.7, 13.4, Animais, '9 animais'],
	[13.4, 16.6, Pedigrees, 'Pedigrees'],
	[16.6, 22.2, Sexta, 'Sexta'],
	[22.2, 29.8, Sabado, 'Sábado'],
	[29.8, 42.6, Domingo, 'Domingo'],
	[42.6, 45.0, Org, 'Organização'],
	[45.0, 50.8, Agradecimento, 'Agradecimento'],
	[50.8, 57, Final, 'Final'],
];

const SFX: Array<[number, string, number]> = [
	[0.15, 'riser', 0.35],
	[1.75, 'impact', 0.52],
	[2.95, 'whoosh', 0.35],
	[3.5, 'tick', 0.28],
	[3.85, 'tick', 0.28],
	[4.15, 'tick', 0.28],
	[4.95, 'whoosh', 0.35],
	[6.75, 'impact', 0.32],
	[7.05, 'whoosh', 0.32],
	[9.45, 'whoosh', 0.39],
	[9.7, 'impact', 0.32],
	...Array.from({length: 9}, (_, i) => [9.95 + i * 0.1, 'swipe', 0.35] as [number, string, number]),
	[11.15, 'whoosh', 0.28],
	[13.3, 'whoosh', 0.35],
	[15.35, 'whoosh', 0.32],
	[15.4, 'impact', 0.28],
	[16.45, 'whoosh', 0.35],
	[17.6, 'tick', 0.24],
	[19.9, 'tick', 0.24],
	[22.05, 'whoosh', 0.35],
	[24.9, 'tick', 0.24],
	[26.4, 'tick', 0.24],
	[27.8, 'tick', 0.24],
	[29.65, 'whoosh', 0.35],
	[32.4, 'impact', 0.24],
	[36.3, 'tick', 0.24],
	[38.1, 'tick', 0.24],
	[38.6, 'riser', 0.39],
	[40.4, 'impact', 0.59],
	[42.4, 'whoosh', 0.35],
	[44.8, 'whoosh', 0.32],
	[50.6, 'whoosh', 0.35],
	[50.8, 'impact', 0.35],
	[53.55, 'whoosh', 0.32],
	[54.4, 'impact', 0.39],
];

const BaseLayer: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse 120% 80% at 50% 30%, ${C.coal}, ${C.ink})`}}>
			<Stripes opacity={0.06} />
			{/* marca d'água G gigante girando devagar */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.05}}>
				<div style={{transform: `rotate(${f * 0.05}deg) scale(2.2)`}}>
					<Logo size={900} word={0} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Main: React.FC = () => {
	return (
		<AbsoluteFill style={{background: C.ink}}>
			<BaseLayer />
			{BG.map(([a, b, src, p], i) => (
				<Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a)} name={`bg ${src}`}>
					<Footage src={src} dur={s(b) - s(a)} {...p} />
				</Sequence>
			))}
			<BrandWash />
			<Stripes opacity={0.05} />
			<Vignette />
			{SCENES.map(([a, b, Comp, name]) => (
				<Sequence key={name} from={s(a)} durationInFrames={s(b) - s(a)} name={name}>
					<Comp />
				</Sequence>
			))}
			<Grain />
			{/* ÁUDIO */}
			<Sequence from={NARR_OFFSET} name="narração">
				<Audio src={staticFile('narracao.wav')} volume={1} />
			</Sequence>
			<Audio
				src={staticFile('musica.wav')}
				volume={(f) => interpolate(f, [0, s(0.45), s(0.9), s(53.2), s(53.9), s(55.5), s(57)], [0.75, 0.75, 0.2, 0.2, 0.6, 0.6, 0], {extrapolateRight: 'clamp'})}
			/>
			{SFX.map(([t, name, v], i) => (
				<Sequence key={`sfx${i}`} from={s(t)} durationInFrames={s(2)} name={`sfx ${name}`}>
					<Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
