import '@fontsource/rye/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/800-italic.css';
import '@fontsource/barlow/900-italic.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/800.css';
import type React from 'react';
import {Easing, interpolate, spring} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const s = (sec: number) => Math.round(sec * FPS);

/** A narração começa NARR_OFFSET segundos depois do início do vídeo. */
export const NARR_OFFSET = 0.4;
/** Converte um tempo da narração (segundos) em frame do vídeo. */
export const t = (narrSec: number) => s(narrSec + NARR_OFFSET);

export const C = {
	ink: '#120B06',
	wood: '#2E1B0F',
	wood2: '#4A2E19',
	gold: '#E8B547',
	gold2: '#FFD77A',
	goldDeep: '#A9741F',
	cream: '#F6EBD6',
	red: '#C8321E',
	white: '#FFFFFF',
	muted: 'rgba(246,235,214,0.7)',
};

export const F = {
	western: "'Rye', serif",
	display: "'Barlow', sans-serif",
	cond: "'Barlow Condensed', sans-serif",
	mono: "'Barlow Condensed', sans-serif",
};

/** Texto dourado metálico */
export const goldText: React.CSSProperties = {
	background: `linear-gradient(180deg, #FFF3C4 0%, ${C.gold2} 30%, ${C.gold} 55%, ${C.goldDeep} 100%)`,
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
	color: 'transparent',
	filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.55)) drop-shadow(0 14px 24px rgba(0,0,0,0.6))',
};

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIn = Easing.bezier(0.64, 0, 0.78, 0);
export const easeInOut = Easing.bezier(0.83, 0, 0.17, 1);

export const prog = (f: number, a: number, b: number, e = ease) =>
	interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const pop = (f: number, at: number, fps = FPS, damping = 12, mass = 0.6) =>
	spring({frame: f - at, fps, config: {damping, mass, stiffness: 180}});
