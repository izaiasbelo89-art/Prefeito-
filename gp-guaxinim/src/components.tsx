import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F, prog, ease, pop, s, W} from './theme';
import {Horse} from './data';

/* ---------- Fundo: vídeo de drone com ken-burns ---------- */
export const Footage: React.FC<{
	src: string;
	dur: number; // frames do segmento
	rate?: number;
	startFrom?: number; // segundos
	zoom?: [number, number];
	x?: [number, number];
	y?: [number, number];
	dim?: number;
	blur?: number;
	fadeIn?: number;
	fadeOut?: number;
	position?: string;
}> = ({src, dur, rate = 1, startFrom = 0, zoom = [1.08, 1.22], x = [0, 0], y = [0, 0], dim = 0.45, blur = 0, fadeIn = 10, fadeOut = 0, position = 'center'}) => {
	const f = useCurrentFrame();
	const t = f / dur;
	const z = interpolate(t, [0, 1], zoom);
	const tx = interpolate(t, [0, 1], x);
	const ty = interpolate(t, [0, 1], y);
	const op = Math.min(
		fadeIn ? prog(f, 0, fadeIn) : 1,
		fadeOut ? 1 - prog(f, dur - fadeOut, dur) : 1,
	);
	return (
		<AbsoluteFill style={{opacity: op, overflow: 'hidden'}}>
			<OffthreadVideo
				src={staticFile(src)}
				muted
				playbackRate={rate}
				startFrom={Math.round(startFrom * 30)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: position,
					transform: `translate(${tx}px, ${ty}px) scale(${z})`,
					filter: `${blur ? `blur(${blur}px) ` : ''}saturate(1.08) contrast(1.06)`,
				}}
			/>
			<AbsoluteFill style={{background: `rgba(10,10,12,${dim})`}} />
		</AbsoluteFill>
	);
};

/* ---------- Texturas Guaxinim ---------- */
export const Stripes: React.FC<{opacity?: number; color?: string}> = ({opacity = 0.07, color = '#fff'}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill
			style={{
				opacity,
				backgroundImage: `repeating-linear-gradient(115deg, ${color} 0 1.5px, transparent 1.5px 46px)`,
				backgroundPosition: `${f * 0.6}px 0`,
			}}
		/>
	);
};

export const Grain: React.FC = () => {
	const f = useCurrentFrame();
	const seed = f % 6;
	return (
		<AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.22, pointerEvents: 'none'}}>
			<svg width="100%" height="100%">
				<filter id={`n${seed}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#n${seed})`} />
			</svg>
		</AbsoluteFill>
	);
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
	<AbsoluteFill
		style={{
			background: `radial-gradient(ellipse 85% 70% at 50% 45%, transparent 40%, rgba(0,0,0,${strength}) 100%)`,
		}}
	/>
);

/** Gradiente de identidade: base escura com brasa laranja embaixo */
export const BrandWash: React.FC<{amount?: number}> = ({amount = 1}) => (
	<AbsoluteFill style={{opacity: amount}}>
		<AbsoluteFill
			style={{
				background: `linear-gradient(180deg, rgba(14,14,15,0.55) 0%, rgba(14,14,15,0.05) 35%, rgba(14,14,15,0.25) 62%, rgba(14,14,15,0.92) 100%)`,
			}}
		/>
		<AbsoluteFill
			style={{
				background: `radial-gradient(ellipse 90% 35% at 50% 108%, rgba(242,106,27,0.55), transparent 70%)`,
				mixBlendMode: 'screen',
			}}
		/>
	</AbsoluteFill>
);

/* ---------- Texto ---------- */

/** Revela texto com máscara subindo (estilo cinema) */
export const Reveal: React.FC<{
	at: number;
	dur?: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
	dir?: 'up' | 'down' | 'left';
	out?: number; // frame de saída
}> = ({at, dur = 14, children, style, dir = 'up', out}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + dur);
	const o = out !== undefined ? prog(f, out, out + 10) : 0;
	const off = (1 - p) * 110 + o * -110;
	const tr = dir === 'left' ? `translateX(${-off}%)` : dir === 'down' ? `translateY(${-off}%)` : `translateY(${off}%)`;
	return (
		<div style={{overflow: 'hidden', ...style}}>
			<div style={{transform: tr}}>{children}</div>
		</div>
	);
};

/** Letras entrando uma a uma */
export const Letters: React.FC<{text: string; at: number; stagger?: number; style?: React.CSSProperties}> = ({text, at, stagger = 1.2, style}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'flex', ...style}}>
			{text.split('').map((ch, i) => {
				const p = pop(f, at + i * stagger, 30, 11, 0.5);
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							transform: `translateY(${(1 - p) * 60}px) scale(${0.6 + 0.4 * p})`,
							opacity: Math.min(1, p * 1.5),
							whiteSpace: 'pre',
						}}
					>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.orange, size = 30, style}) => (
	<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: size, letterSpacing: size * 0.22, color, ...style}}>{children}</div>
);

/** Rolo numérico tipo placar */
export const Roll: React.FC<{value: string; at: number; style?: React.CSSProperties; h: number}> = ({value, at, style, h}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'flex', height: h, overflow: 'hidden', opacity: f >= at ? 1 : 0, ...style}}>
			{value.split('').map((ch, i) => {
				if (!/[0-9]/.test(ch)) return <span key={i}>{ch}</span>;
				const n = Number(ch);
				const p = prog(f, at + i * 3, at + i * 3 + 18);
				const steps = 10 + n;
				const pos = p * steps;
				return (
					<div key={i} style={{height: h, overflow: 'hidden'}}>
						<div style={{transform: `translateY(${-pos * h}px)`}}>
							{Array.from({length: steps + 1}).map((_, k) => (
								<div key={k} style={{height: h, lineHeight: `${h}px`}}>
									{k % 10}
								</div>
							))}
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Faixa de luz laranja que corta a tela (transição) */
export const LightSweep: React.FC<{at: number; dur?: number; angle?: number; width?: number}> = ({at, dur = 16, angle = -28, width = 260}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + dur, ease);
	if (f < at || f > at + dur) return null;
	const x = interpolate(p, [0, 1], [-900, 1900]);
	return (
		<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
			<div
				style={{
					position: 'absolute',
					left: x,
					top: -600,
					width,
					height: 3200,
					transform: `rotate(${angle}deg)`,
					background: `linear-gradient(90deg, transparent, rgba(242,106,27,0.0) 10%, rgba(255,138,61,0.85) 50%, rgba(255,255,255,0.9) 54%, rgba(242,106,27,0.0) 90%, transparent)`,
					filter: 'blur(14px)',
				}}
			/>
		</AbsoluteFill>
	);
};

export const Flash: React.FC<{at: number; dur?: number; color?: string; max?: number}> = ({at, dur = 8, color = '#fff', max = 0.85}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return <AbsoluteFill style={{background: color, opacity: o, pointerEvents: 'none'}} />;
};

/* ---------- Card do animal (padrão anterior, versão compacta) ---------- */
export const HorseCard: React.FC<{h: Horse; w: number; showInfo?: number; videoStart?: number; glow?: number}> = ({h, w, showInfo = 0, videoStart = 0, glow = 0}) => {
	const sc = w / 300;
	const vidH = 200 * sc;
	return (
		<div
			style={{
				width: w,
				height: 420 * sc,
				background: C.cream,
				position: 'relative',
				overflow: 'hidden',
				clipPath: `polygon(0 0, calc(100% - ${22 * sc}px) 0, 100% ${22 * sc}px, 100% 100%, ${22 * sc}px 100%, 0 calc(100% - ${22 * sc}px))`,
				boxShadow: `0 ${30 * sc}px ${60 * sc}px rgba(0,0,0,0.5)`,
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					backgroundImage: `repeating-linear-gradient(115deg, rgba(242,106,27,0.18) 0 1px, transparent 1px ${16 * sc}px)`,
				}}
			/>
			<div style={{position: 'absolute', left: 0, top: 0, width: w, height: vidH, overflow: 'hidden'}}>
				<OffthreadVideo
					src={staticFile(`horses/${h.id}.mp4`)}
					muted
					startFrom={videoStart}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</div>
			<div style={{position: 'absolute', left: 0, top: vidH, width: w, height: 3 * sc, background: C.orange}} />
			{/* número gigante de fundo */}
			<div
				style={{
					position: 'absolute',
					right: 10 * sc,
					bottom: -26 * sc,
					fontFamily: F.display,
					fontStyle: 'italic',
					fontWeight: 900,
					fontSize: 170 * sc,
					color: 'rgba(242,106,27,0.16)',
					lineHeight: 1,
				}}
			>
				{h.chave}
			</div>
			<div style={{position: 'absolute', left: 16 * sc, top: vidH + 14 * sc, right: 12 * sc}}>
				<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 12 * sc, letterSpacing: 2 * sc, color: C.orange}}>CHAVE {h.chave}</div>
				<div
					style={{
						fontFamily: F.display,
						fontStyle: 'italic',
						fontWeight: 900,
						fontSize: (h.l1.length > 9 ? 33 : 40) * sc,
						lineHeight: 1,
						color: C.ink,
						marginTop: 6 * sc,
					}}
				>
					{h.l1}
				</div>
				<div style={{fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, fontSize: 30 * sc, lineHeight: 1.05, color: C.orange}}>{h.l2}</div>
				<div style={{opacity: showInfo, marginTop: 10 * sc}}>
					<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 9 * sc, letterSpacing: 1.6 * sc, color: C.orange}}>FILIAÇÃO</div>
					<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 15 * sc, color: C.ink, lineHeight: 1.15}}>
						{h.pai} × {h.mae}
					</div>
				</div>
			</div>
			{glow > 0 ? (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						boxShadow: `inset 0 0 0 ${4 * sc}px rgba(242,106,27,${glow})`,
					}}
				/>
			) : null}
		</div>
	);
};

export const At: React.FC<{from: number; dur: number; children: React.ReactNode; name?: string}> = ({from, dur, children, name}) => (
	<Sequence from={from} durationInFrames={dur} name={name} layout="none">
		{children}
	</Sequence>
);

export {s, W};
