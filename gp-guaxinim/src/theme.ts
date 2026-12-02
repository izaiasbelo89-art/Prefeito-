import '@fontsource/barlow/800-italic.css';
import '@fontsource/barlow/900-italic.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800-italic.css';
import '@fontsource/jetbrains-mono/700.css';
import {Easing, interpolate, spring} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
/** Fator de tempo: narração desacelerada para 87% (tempo 0.87) → linha do tempo 1/0.87 mais longa */
export const K = 1 / 0.87;
export const s = (sec: number) => Math.round(sec * FPS * K);

export const C = {
	ink: '#0E0E0F',
	coal: '#17171A',
	cream: '#F7F2EA',
	orange: '#F26A1B',
	orange2: '#FF8A3D',
	ember: '#B8420C',
	white: '#FFFFFF',
	muted: 'rgba(255,255,255,0.62)',
};

export const F = {
	display: "'Barlow', sans-serif",
	cond: "'Barlow Condensed', sans-serif",
	mono: "'JetBrains Mono', monospace",
};

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // easeOutQuint-ish
export const easeIn = Easing.bezier(0.64, 0, 0.78, 0);
export const easeInOut = Easing.bezier(0.83, 0, 0.17, 1);

/** 0→1 between two frames with easing, clamped */
export const prog = (f: number, a: number, b: number, e = ease) =>
	interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const pop = (f: number, at: number, fps = FPS, damping = 12, mass = 0.6) =>
	spring({frame: f - at, fps, config: {damping, mass, stiffness: 180}});
