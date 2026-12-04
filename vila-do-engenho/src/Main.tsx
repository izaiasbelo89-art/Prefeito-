import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {C, NARR_OFFSET, s, t} from './theme';
import {BrandWash, Footage, Grain, Vignette} from './components';
import {Agradecimento, Animais, Final, Forro, Intro, Locutor, Mapa, Sabado, Sexta, Titulo} from './Scenes';

/** Narração termina em ~62,05 s; mais 1,6 s de respiro no final. */
export const DURATION = t(62.05) + s(1.6);

/** Fundos de drone (Vila do Engenho, 2024). Tempos em segundos da narração. */
const BG: Array<[number, number, string, Partial<React.ComponentProps<typeof Footage>>]> = [
	[-0.4, 2.0, 'bg/crowd_air.mp4', {startFrom: 2, dim: 0.5, zoom: [1.25, 1.1], fadeIn: 1}],
	[1.9, 4.9, 'bg/race_straight.mp4', {startFrom: 1, dim: 0.5, zoom: [1.05, 1.2]}],
	[4.85, 9.6, 'bg/gates_race.mp4', {startFrom: 8, dim: 0.62, blur: 3, zoom: [1.1, 1.22]}],
	[9.55, 14.0, 'bg/walk_white.mp4', {dim: 0.6, blur: 2, zoom: [1.05, 1.18]}],
	[13.9, 18.4, 'bg/walk_green.mp4', {startFrom: 2, dim: 0.62, blur: 2, zoom: [1.05, 1.18]}],
	[18.35, 20.8, 'bg/gates_b.mp4', {startFrom: 0.5, dim: 0.58, zoom: [1.05, 1.2]}],
	[20.75, 22.3, 'bg/race_front.mp4', {startFrom: 2, dim: 0.5, zoom: [1.15, 1.3], fadeIn: 3}],
	[22.25, 25.3, 'bg/serginho.mp4', {dim: 0.72, blur: 10, zoom: [1.15, 1.25]}],
	[25.25, 30.5, 'bg/gates_race.mp4', {startFrom: 11, dim: 0.62, blur: 4, zoom: [1.1, 1.25]}],
	[30.4, 34.8, 'bg/race_front.mp4', {startFrom: 5, dim: 0.6, blur: 4, zoom: [1.1, 1.25]}],
	[50.7, 53.8, 'bg/crowd_air.mp4', {startFrom: 6, dim: 0.62, blur: 3, zoom: [1.05, 1.18]}],
	[53.7, 56.7, 'bg/celebra.mp4', {startFrom: 3, dim: 0.62, blur: 3, zoom: [1.05, 1.18]}],
	[56.6, 64, 'bg/race_straight.mp4', {startFrom: 4, rate: 0.6, dim: 0.66, blur: 3, zoom: [1.1, 1.25]}],
];

export const Main: React.FC = () => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse 120% 80% at 50% 30%, ${C.wood}, ${C.ink})`}}>
		{BG.map(([a, b, src, p], i) => {
			const from = Math.max(0, t(a));
			const dur = t(b) - from;
			return (
				<Sequence key={i} from={from} durationInFrames={dur} name={`bg ${src}`}>
					<Footage src={src} dur={dur} {...p} />
				</Sequence>
			);
		})}
		<BrandWash />
		<Vignette />
		<Intro />
		<Titulo />
		<Sexta />
		<Sabado />
		<Locutor />
		<Animais />
		<Forro />
		<Mapa />
		<Agradecimento />
		<Final />
		<Grain />
		{/* ÁUDIO */}
		<Sequence from={s(NARR_OFFSET)} name="narração">
			<Audio src={staticFile('narracao.wav')} volume={1} />
		</Sequence>
		<Audio
			src={staticFile('musica.wav')}
			volume={(f) => interpolate(f, [0, s(0.35), s(0.8), t(61.9), t(62.3), DURATION - s(0.9), DURATION], [0.6, 0.6, 0.17, 0.17, 0.5, 0.5, 0], {extrapolateRight: 'clamp'})}
		/>
	</AbsoluteFill>
);
