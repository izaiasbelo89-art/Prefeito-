import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, goldText, prog, pop, s, t, ease, easeIn} from './theme';
import {Flash, LightSweep, Reveal} from './components';
import mapa from './mapa.json';

/* ============ utilitários ============ */

/** Janela de uma cena em tempos da narração (segundos). */
const Win: React.FC<{a: number; b: number; fin?: number; fout?: number; children: (f: number) => React.ReactNode}> = ({a, b, fin = 6, fout = 6, children}) => {
	const f = useCurrentFrame();
	const A = t(a);
	const B = t(b);
	if (f < A - 1 || f > B + fout) return null;
	const o = Math.min(prog(f, A, A + fin), 1 - prog(f, B, B + fout));
	return <AbsoluteFill style={{opacity: o}}>{children(f)}</AbsoluteFill>;
};

const Shadow = '0 6px 0 rgba(0,0,0,0.45), 0 18px 40px rgba(0,0,0,0.7)';

/** Placa de madeira com borda dourada */
const Plate: React.FC<{children: React.ReactNode; style?: React.CSSProperties; pad?: string}> = ({children, style, pad = '18px 46px'}) => (
	<div
		style={{
			padding: pad,
			background: `linear-gradient(180deg, ${C.wood2}, ${C.wood})`,
			border: `4px solid ${C.gold}`,
			boxShadow: `inset 0 0 0 3px ${C.ink}, inset 0 0 0 5px rgba(255,215,122,0.35), 0 20px 50px rgba(0,0,0,0.6)`,
			borderRadius: 14,
			...style,
		}}
	>
		{children}
	</div>
);

/** Faixa (fita) com texto, entra deslizando */
const Ribbon: React.FC<{at: number; text: string; size?: number; color?: string; bg?: string}> = ({at, text, size = 54, color = C.ink, bg = C.gold}) => {
	const f = useCurrentFrame();
	const p = pop(f, at, 30, 13, 0.6);
	return (
		<div
			style={{
				transform: `scaleX(${p}) rotate(-2deg)`,
				opacity: Math.min(1, p * 2),
				background: `linear-gradient(180deg, ${C.gold2}, ${bg} 55%, ${C.goldDeep})`,
				color,
				fontFamily: F.cond,
				fontWeight: 800,
				fontSize: size,
				letterSpacing: size * 0.06,
				padding: `${size * 0.16}px ${size * 0.6}px`,
				boxShadow: '0 14px 30px rgba(0,0,0,0.55)',
				clipPath: 'polygon(3% 0, 97% 0, 100% 50%, 97% 100%, 3% 100%, 0 50%)',
				whiteSpace: 'nowrap',
			}}
		>
			{text}
		</div>
	);
};

const Western: React.FC<{size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, children, style}) => (
	<div style={{fontFamily: F.western, fontSize: size, lineHeight: 1.02, textAlign: 'center', ...goldText, ...style}}>{children}</div>
);

const Cond: React.FC<{size: number; children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({size, children, color = C.cream, style}) => (
	<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: size, lineHeight: 1, color, textShadow: Shadow, textAlign: 'center', ...style}}>{children}</div>
);

/** Palavra que "bate" na tela (escala grande → normal) */
const Punch: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
	const f = useCurrentFrame();
	const p = pop(f, at, 30, 9, 0.5);
	if (f < at) return null;
	return <div style={{transform: `scale(${interpolate(p, [0, 1], [2.4, 1])})`, opacity: Math.min(1, p * 2.5), ...style}}>{children}</div>;
};

const Stars: React.FC<{at: number; n?: number; size?: number}> = ({at, n = 5, size = 40}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'flex', gap: size * 0.35, justifyContent: 'center'}}>
			{Array.from({length: n}).map((_, i) => {
				const p = pop(f, at + i * 2, 30, 10, 0.5);
				return (
					<span key={i} style={{fontSize: size * (i === 2 ? 1.3 : 1), color: C.gold2, transform: `scale(${p})`, display: 'inline-block', textShadow: '0 4px 10px rgba(0,0,0,0.6)'}}>
						★
					</span>
				);
			})}
		</div>
	);
};

/** Logo da IV Corrida (recorte do material oficial) */
export const Badge: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => (
	<Img
		src={staticFile('art/logo_badge.jpg')}
		style={{
			width: w,
			WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 78%, transparent 100%)',
			maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 78%, transparent 100%)',
			filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.7)) saturate(1.1) contrast(1.05)',
			...style,
		}}
	/>
);

/* ============ 1. Abertura ============ */
export const Intro: React.FC = () => (
	<Win a={-0.4} b={4.75} fin={1}>
		{(f) => {
			const shake = f >= t(3.71) && f < t(3.71) + 8 ? Math.sin(f * 3) * 10 * (1 - (f - t(3.71)) / 8) : 0;
			return (
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
					<div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
						<Reveal at={t(0.1)} dur={10} out={t(1.7)}>
							<Cond size={84} color={C.gold2} style={{letterSpacing: 18}}>
								ATENÇÃO
							</Cond>
						</Reveal>
						<Reveal at={t(0.45)} dur={12} out={t(1.7)}>
							<Western size={132}>VILA DO</Western>
						</Reveal>
						<Reveal at={t(0.6)} dur={12} out={t(1.7)}>
							<Western size={150}>ENGENHO!</Western>
						</Reveal>
					</div>
					<div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
						<Reveal at={t(1.85)} dur={10} out={t(3.55)}>
							<Cond size={84} color={C.gold2} style={{letterSpacing: 18}}>
								ATENÇÃO
							</Cond>
						</Reveal>
						<Reveal at={t(2.1)} dur={12} out={t(3.55)}>
							<Western size={118}>ITACOATIARA</Western>
						</Reveal>
						<Reveal at={t(2.7)} dur={12} out={t(3.55)}>
							<Cond size={70} style={{letterSpacing: 6}}>E TODO O AMAZONAS!</Cond>
						</Reveal>
					</div>
					{f >= t(3.71) ? (
						<div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Punch at={t(3.71)}>
								<Western size={150}>CHEGOU</Western>
							</Punch>
							<Punch at={t(3.95)}>
								<Western size={150}>A HORA!</Western>
							</Punch>
						</div>
					) : null}
					<Flash at={t(3.71)} dur={7} color={C.gold2} max={0.5} />
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 2. Título ============ */
export const Titulo: React.FC = () => (
	<Win a={4.85} b={9.5}>
		{(f) => {
			const p = pop(f, t(4.92), 30, 14, 0.8);
			const z = interpolate(f, [t(4.92), t(9.5)], [1, 1.08]);
			const words = [
				['TRADIÇÃO', 8.15],
				['PAIXÃO', 8.55],
				['EMOÇÃO!', 8.95],
			] as const;
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: 330, transform: `scale(${p * z})`, opacity: Math.min(1, p * 2)}}>
						<Stars at={t(5.1)} size={44} />
					</div>
					<div style={{position: 'absolute', top: 420, transform: `scale(${(0.4 + 0.6 * p) * z}) rotate(${(1 - p) * -8}deg)`, opacity: Math.min(1, p * 2)}}>
						<Badge w={960} />
					</div>
					<div style={{position: 'absolute', top: 1110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
						<Reveal at={t(5.5)} dur={12}>
							<Cond size={62} style={{letterSpacing: 10}}>A QUARTA</Cond>
						</Reveal>
						<Reveal at={t(5.8)} dur={12}>
							<Western size={86}>CORRIDA DE CAVALO</Western>
						</Reveal>
						<Reveal at={t(6.4)} dur={12}>
							<Western size={104}>DA AMIZADE</Western>
						</Reveal>
					</div>
					<div style={{position: 'absolute', top: 1520, display: 'flex', gap: 22, justifyContent: 'center', width: '100%'}}>
						{words.map(([w, at]) => (
							<Punch key={w} at={t(at)}>
								<Plate pad="12px 22px">
									<Cond size={50} color={C.gold2} style={{textShadow: 'none', letterSpacing: 3}}>
										{w}
									</Cond>
								</Plate>
							</Punch>
						))}
					</div>
					<LightSweep at={t(4.95)} dur={18} />
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 3/4. Datas (sexta e sábado) ============ */
const DateBlock: React.FC<{at: number; dia: string; dd: string; mes: string; hora: string}> = ({at, dia, dd, mes, hora}) => {
	const f = useCurrentFrame();
	const p = pop(f, at, 30, 13, 0.7);
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 2)}}>
			<Ribbon at={at} text={dia} size={64} />
			<div style={{display: 'flex', alignItems: 'center', gap: 34, marginTop: 34}}>
				<Plate pad="10px 34px" style={{textAlign: 'center'}}>
					<Punch at={at + 6}>
						<div style={{fontFamily: F.western, fontSize: 200, lineHeight: 1.1, ...goldText}}>{dd}</div>
					</Punch>
					<Cond size={58} color={C.cream} style={{letterSpacing: 10, marginTop: -4}}>
						{mes}
					</Cond>
				</Plate>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
					<Cond size={44} color={C.gold2} style={{letterSpacing: 8, textAlign: 'left'}}>
						{hora.startsWith('A PARTIR') ? 'A PARTIR DAS' : 'ÀS'}
					</Cond>
					<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 170, lineHeight: 0.95, color: C.cream, textShadow: Shadow}}>{hora.replace('A PARTIR ', '')}</div>
				</div>
			</div>
		</div>
	);
};

export const Sexta: React.FC = () => (
	<Win a={9.55} b={18.3}>
		{(f) => (
			<AbsoluteFill style={{alignItems: 'center'}}>
				<div style={{position: 'absolute', top: 300}}>
					<DateBlock at={t(9.64)} dia="SEXTA-FEIRA" dd="04" mes="DEZEMBRO" hora="16H30" />
				</div>
				<div style={{position: 'absolute', top: 1020, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
					<Reveal at={t(13.72)} dur={12} out={t(15.7)}>
						<Cond size={72} style={{letterSpacing: 4}}>APRESENTAÇÃO OFICIAL</Cond>
					</Reveal>
					<Reveal at={t(14.1)} dur={12} out={t(15.7)}>
						<Western size={124}>DOS ANIMAIS</Western>
					</Reveal>
				</div>
				<div style={{position: 'absolute', top: 1020, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
					<Reveal at={t(15.84)} dur={12}>
						<Cond size={68} style={{letterSpacing: 4}}>VEM CONHECER DE PERTO</Cond>
					</Reveal>
					<Reveal at={t(16.5)} dur={12}>
						<Western size={124}>OS CRAQUES</Western>
					</Reveal>
				</div>
				{/* fita de fotos dos animais passando */}
				<div style={{position: 'absolute', top: 1440, left: 0, width: '100%', height: 300, overflow: 'hidden', opacity: prog(f, t(14.2), t(14.8))}}>
					<div style={{display: 'flex', gap: 18, transform: `translateX(${-((f - t(14)) * 9) % 2400}px)`}}>
						{[...HORSES, ...HORSES].map((h, i) => (
							<div key={i} style={{width: 380, height: 280, flex: 'none', border: `4px solid ${C.gold}`, borderRadius: 10, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.6)'}}>
								<Img src={staticFile(`horses/${h.id}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
							</div>
						))}
					</div>
				</div>
			</AbsoluteFill>
		)}
	</Win>
);

export const Sabado: React.FC = () => (
	<Win a={18.35} b={22.25}>
		{(f) => {
			const fire = prog(f, t(20.83), t(21.2));
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: 300}}>
						<DateBlock at={t(18.41)} dia="SÁBADO" dd="05" mes="DEZEMBRO" hora="A PARTIR 15H" />
					</div>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 40% at 50% 100%, rgba(200,50,30,0.75), transparent 70%)', opacity: fire, mixBlendMode: 'screen'}} />
					<div style={{position: 'absolute', top: 1080, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<Punch at={t(20.83)}>
							<Cond size={78} style={{letterSpacing: 8}}>A RAIA</Cond>
						</Punch>
						<Punch at={t(21.15)}>
							<Western size={160} style={{background: `linear-gradient(180deg, #FFF3C4, ${C.gold2} 35%, #F08A24 65%, ${C.red})`, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>
								PEGA FOGO!
							</Western>
						</Punch>
					</div>
					<Flash at={t(20.83)} dur={8} color="#FF8A3D" max={0.45} />
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 5. Locução ============ */
export const Locutor: React.FC = () => (
	<Win a={22.3} b={25.25}>
		{(f) => {
			const p = pop(f, t(22.4), 30, 14, 0.8);
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: 250}}>
						<Ribbon at={t(22.4)} text="NA NARRAÇÃO" size={60} />
					</div>
					<div
						style={{
							position: 'absolute',
							top: 430,
							width: 780,
							height: 800,
							borderRadius: 20,
							overflow: 'hidden',
							border: `5px solid ${C.gold}`,
							boxShadow: '0 30px 70px rgba(0,0,0,0.7)',
							transform: `translateY(${(1 - p) * 300}px) rotate(${(1 - p) * 6}deg)`,
							opacity: Math.min(1, p * 2),
						}}
					>
						<Img src={staticFile('art/serginho.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%', transformOrigin: '50% 0%', transform: `scale(${interpolate(f, [t(22.3), t(25.3)], [1.0, 1.08])})`}} />
					</div>
					<div style={{position: 'absolute', top: 1380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
						<Reveal at={t(23.2)} dur={10}>
							<Cond size={48} color={C.gold2} style={{letterSpacing: 8}}>O LOCUTOR DOS GRANDES EVENTOS</Cond>
						</Reveal>
						<Punch at={t(24.47)}>
							<Western size={118}>SERGINHO</Western>
						</Punch>
						<Punch at={t(24.75)}>
							<Western size={118}>RORAIMA</Western>
						</Punch>
					</div>
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 6. Animais passando ============ */
export const HORSES = [
	{id: 'coronita', nome: 'CORONITA EASY'},
	{id: 'americana', nome: 'AMERICANA'},
	{id: 'faisca', nome: 'FAÍSCA FLAY'},
	{id: 'duquesa', nome: 'DUQUESA'},
	{id: 'ruanda', nome: 'RUANDA'},
	{id: 'radhija', nome: 'RADHIJA TIME'},
	{id: 'africana', nome: 'AFRICANA FOR ME'},
	{id: 'imperatriz', nome: 'IMPERATRIZ'},
	{id: 'cilada', nome: 'CILADA'},
	{id: 'gata', nome: 'GATA DA HORA'},
	{id: 'granada', nome: 'GRANADA FOR ME'},
	{id: 'speed', nome: 'SPEED FOR ME'},
];

const HorseFly: React.FC<{id: string; nome: string; a: number; b: number; dir: 1 | -1; y: number}> = ({id, nome, a, b, dir, y}) => {
	const f = useCurrentFrame();
	if (f < a - 2 || f > b + 2) return null;
	// entra rápido, desacelera no meio, sai rápido
	const p = interpolate(f, [a, a + (b - a) * 0.3, a + (b - a) * 0.7, b], [0, 0.45, 0.55, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const x = interpolate(p, [0, 1], [1300, -1300]) * dir;
	const blur = Math.abs(p - 0.5) > 0.12 ? 6 : 0;
	return (
		<div style={{position: 'absolute', left: 540 - 430 + x, top: y, width: 860, transform: `skewX(${dir * (p - 0.5) * -18}deg)`, filter: blur ? `blur(${blur}px)` : undefined}}>
			<div style={{width: 860, height: 600, border: `6px solid ${C.gold}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.7)'}}>
				<Img src={staticFile(`horses/${id}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</div>
			<div style={{marginTop: -44, display: 'flex', justifyContent: 'center'}}>
				<Plate pad="10px 40px">
					<Cond size={66} color={C.gold2} style={{textShadow: 'none', letterSpacing: 3}}>
						{nome}
					</Cond>
				</Plate>
			</div>
		</div>
	);
};

/** Programação oficial do sábado (05/12) */
const PAREOS: Array<{n: number; hora: string; cat: string; a?: string; b?: string; an?: string; bn?: string}> = [
	{n: 1, hora: '15:00', cat: 'POTROS INÉDITOS', a: 'coronita', an: 'CORONITA EASY', b: 'americana', bn: 'AMERICANA'},
	{n: 2, hora: '15:20', cat: 'POTROS INÉDITOS', a: 'faisca', an: 'FAÍSCA FLAY', b: 'duquesa', bn: 'DUQUESA'},
	{n: 3, hora: '15:40', cat: 'POTROS CORRIDOS', a: 'ruanda', an: 'RUANDA', b: 'radhija', bn: 'RADHIJA TIME'},
	{n: 4, hora: '16:00', cat: 'POTROS CORRIDOS', a: 'africana', an: 'AFRICANA FOR ME', b: 'imperatriz', bn: 'IMPERATRIZ'},
	{n: 5, hora: '16:20', cat: 'POTROS CORRIDOS', a: 'cilada', an: 'CILADA', b: 'gata', bn: 'GATA DA HORA'},
	{n: 6, hora: '16:50', cat: 'DESAFIO DE IRMÃOS', a: 'granada', an: 'GRANADA FOR ME', b: 'speed', bn: 'SPEED FOR ME'},
	{n: 7, hora: '17:20', cat: 'GRANDE FINAL', an: 'FINAL DOS POTROS INÉDITOS'},
	{n: 8, hora: '17:50', cat: 'GRANDE FINAL', an: 'FINAL DOS POTROS CORRIDOS'},
];

const TREE_TOP = 385;
const ROW = 190;
const TRUNK_X = 120;

const HorseDot: React.FC<{id: string; d: number}> = ({id, d}) => (
	<div style={{width: d, height: d, flex: 'none', borderRadius: '50%', overflow: 'hidden', border: `4px solid ${C.gold}`, boxShadow: '0 6px 14px rgba(0,0,0,0.6)'}}>
		<Img src={staticFile(`horses/${id}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '55% 40%'}} />
	</div>
);

const ParoRow: React.FC<{p: (typeof PAREOS)[number]; at: number; y: number}> = ({p, at, y}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const node = pop(f, at, 30, 10, 0.5);
	const branch = prog(f, at + 3, at + 11);
	const card = pop(f, at + 7, 30, 13, 0.6);
	const final = !p.a;
	const nameSt: React.CSSProperties = {fontFamily: F.cond, fontWeight: 800, fontSize: 31, lineHeight: 1, color: C.cream, textShadow: '0 3px 8px rgba(0,0,0,0.8)'};
	return (
		<>
			{/* galho */}
			<div style={{position: 'absolute', left: TRUNK_X, top: y - 4, width: 150 * branch, height: 8, background: `linear-gradient(90deg, ${C.goldDeep}, ${C.gold2})`, borderRadius: 4, boxShadow: '0 0 12px rgba(255,215,122,0.5)'}} />
			{/* nó com o horário */}
			<div style={{position: 'absolute', left: TRUNK_X - 78, top: y - 78, width: 156, height: 156, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${C.gold2}, ${C.gold} 45%, ${C.goldDeep})`, border: `5px solid ${C.wood}`, boxShadow: `0 0 0 4px ${C.gold}, 0 12px 26px rgba(0,0,0,0.6)`, transform: `scale(${node})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 22, color: C.wood, letterSpacing: 1}}>{p.n}º PÁREO</div>
				<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 50, color: C.ink, lineHeight: 1}}>{p.hora}</div>
			</div>
			{/* cartão */}
			<div
				style={{
					position: 'absolute',
					left: 262,
					top: y - 80,
					width: 790,
					height: 160,
					transform: `translateX(${(1 - card) * 120}px)`,
					opacity: Math.min(1, card * 2),
					background: final ? `linear-gradient(90deg, rgba(169,116,31,0.9), rgba(74,46,25,0.92))` : `linear-gradient(90deg, rgba(74,46,25,0.95), rgba(46,27,15,0.9))`,
					border: `3px solid ${C.gold}`,
					borderRadius: 14,
					boxShadow: '0 14px 30px rgba(0,0,0,0.55)',
					padding: '10px 18px',
					boxSizing: 'border-box',
				}}
			>
				<div style={{fontFamily: F.cond, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: final ? C.cream : C.gold2}}>{p.cat}</div>
				{final ? (
					<div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14}}>
						<div style={{fontSize: 62, lineHeight: 1}}>🏆</div>
						<div style={{...nameSt, fontSize: 44, color: C.white}}>{p.an}</div>
					</div>
				) : (
					<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, width: 330}}>
							<HorseDot id={p.a!} d={96} />
							<div style={nameSt}>{p.an}</div>
						</div>
						<div style={{fontFamily: F.western, fontSize: 40, ...goldText}}>X</div>
						<div style={{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, width: 330}}>
							<div style={{...nameSt, textAlign: 'right'}}>{p.bn}</div>
							<HorseDot id={p.b!} d={96} />
						</div>
					</div>
				)}
			</div>
		</>
	);
};

export const Animais: React.FC = () => (
	<Win a={25.25} b={34.7} fin={4}>
		{(f) => {
			const numOut = prog(f, t(26.75), t(27.15), easeIn);
			const treeIn = prog(f, t(26.9), t(27.2));
			const first = t(27.25);
			const step = s(0.72);
			const lastY = TREE_TOP + (PAREOS.length - 1) * ROW;
			const trunk = prog(f, first - 4, first + step * (PAREOS.length - 1) + 4, (x) => x);
			return (
				<AbsoluteFill>
					{/* 8 páreos */}
					<div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - numOut, transform: `scale(${1 + numOut * 0.4})`}}>
						<Cond size={70} color={C.gold2} style={{letterSpacing: 14}}>SÃO</Cond>
						<Punch at={t(25.55)}>
							<div style={{fontFamily: F.western, fontSize: 400, lineHeight: 1.1, ...goldText}}>8</div>
						</Punch>
						<Western size={130}>PÁREOS</Western>
						<Reveal at={t(26.2)} dur={10}>
							<Cond size={60} style={{letterSpacing: 6}}>DE PURA VELOCIDADE!</Cond>
						</Reveal>
					</div>
					{/* árvore da programação */}
					<AbsoluteFill style={{opacity: treeIn}}>
						<AbsoluteFill style={{background: 'rgba(18,11,6,0.55)'}} />
						<div style={{position: 'absolute', top: 120, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
							<Western size={78}>PROGRAMAÇÃO</Western>
							<Cond size={40} color={C.gold2} style={{letterSpacing: 8}}>SÁBADO • 05 DE DEZEMBRO</Cond>
						</div>
						{/* tronco */}
						<div style={{position: 'absolute', left: TRUNK_X - 6, top: TREE_TOP - 70, width: 12, height: (lastY - TREE_TOP + 70) * trunk, background: `linear-gradient(180deg, ${C.gold2}, ${C.goldDeep})`, borderRadius: 6, boxShadow: '0 0 16px rgba(255,215,122,0.5)'}} />
						{PAREOS.map((p, i) => (
							<ParoRow key={p.n} p={p} at={first + i * step} y={TREE_TOP + i * ROW} />
						))}
					</AbsoluteFill>
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 7. Forró ============ */
const Artist: React.FC<{src: string; at: number; w: number; h: number; x: number; y: number; rot?: number; pos?: string; out?: number}> = ({src, at, w, h, x, y, rot = 0, pos = '50% 20%', out}) => {
	const f = useCurrentFrame();
	const p = pop(f, at, 30, 13, 0.7);
	const o = out ? 1 - prog(f, out, out + 8) : 1;
	if (f < at) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				borderRadius: 18,
				overflow: 'hidden',
				border: `5px solid ${C.gold}`,
				boxShadow: '0 30px 60px rgba(0,0,0,0.75)',
				transform: `translateY(${(1 - p) * 220}px) rotate(${rot + (1 - p) * 10}deg) scale(${0.8 + 0.2 * p})`,
				opacity: Math.min(1, p * 2) * o,
			}}
		>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
		</div>
	);
};

export const Forro: React.FC = () => (
	<Win a={34.75} b={41.75}>
		{(f) => {
			const lights = (f % 40) / 40;
			return (
				<AbsoluteFill>
					{/* palco: fundo escuro com luzes */}
					<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 50% 35%, #5A1A0E, ${C.ink} 75%)`}} />
					{[0, 1, 2, 3].map((i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: 140 + i * 260,
								top: -200,
								width: 120,
								height: 1500,
								background: `linear-gradient(180deg, rgba(255,215,122,0.55), transparent 85%)`,
								transformOrigin: '50% 0',
								transform: `rotate(${Math.sin((f + i * 17) / 14) * 22}deg)`,
								filter: 'blur(18px)',
								mixBlendMode: 'screen',
								opacity: 0.6 + 0.4 * Math.sin(lights * Math.PI * 2 + i),
							}}
						/>
					))}
					{/* título */}
					<div style={{position: 'absolute', top: 230, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - prog(f, t(36.7), t(37.0))}}>
						<Reveal at={t(34.8)} dur={10}>
							<Cond size={64} style={{letterSpacing: 8}}>DEPOIS DAS CORRIDAS</Cond>
						</Reveal>
						<Punch at={t(36.08)}>
							<Western size={150}>O FORRÓ</Western>
						</Punch>
						<Punch at={t(36.4)}>
							<Western size={150}>NÃO PARA!</Western>
						</Punch>
					</div>
					{/* bandas */}
					<Artist src="art/bandars.jpg" at={t(36.87)} w={500} h={640} x={40} y={230} rot={-4} pos="50% 35%" out={t(39.0)} />
					<Artist src="art/cachaca.jpg" at={t(37.62)} w={500} h={560} x={540} y={330} rot={4} pos="50% 0%" out={t(39.0)} />
					{f >= t(36.87) && f < t(39.0) ? (
						<div style={{position: 'absolute', top: 1010, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
							<Punch at={t(36.87)}>
								<Plate>
									<Western size={86}>BANDA RS</Western>
								</Plate>
							</Punch>
							<Punch at={t(37.62)}>
								<Plate>
									<Western size={86}>CACHAÇA COM MEL</Western>
								</Plate>
							</Punch>
						</div>
					) : null}
					{/* atração principal */}
					<Artist src="art/juliana.jpg" at={t(38.9)} w={860} h={980} x={110} y={330} pos="50% 0%" />
					{f >= t(38.9) ? (
						<>
							<div style={{position: 'absolute', top: 190, width: '100%', display: 'flex', justifyContent: 'center'}}>
								<Ribbon at={t(39.0)} text="ATRAÇÃO PRINCIPAL DA NOITE" size={56} />
							</div>
							<div style={{position: 'absolute', top: 1420, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								<Punch at={t(40.63)}>
									<Western size={128}>JULIANA QUEIROZ</Western>
								</Punch>
								<Reveal at={t(41.19)} dur={10}>
									<Cond size={66} color={C.gold2} style={{letterSpacing: 20, marginTop: 10}}>
										✦ DIFERENCIADA ✦
									</Cond>
								</Reveal>
							</div>
						</>
					) : null}
					<Flash at={t(38.9)} dur={8} color={C.gold2} max={0.4} />
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 8. Mapa da rota ============ */
type Pt = [number, number];
const PTS = mapa.pts as Pt[];
const CUM = (() => {
	const c = [0];
	for (let i = 1; i < PTS.length; i++) c.push(c[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1]));
	return c;
})();
const LEN = CUM[CUM.length - 1];
const at = (d: number): Pt => {
	let i = CUM.findIndex((c) => c >= d);
	if (i <= 0) return PTS[0];
	const k = (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1] || 1);
	return [PTS[i - 1][0] + (PTS[i][0] - PTS[i - 1][0]) * k, PTS[i - 1][1] + (PTS[i][1] - PTS[i - 1][1]) * k];
};
// A rota tem ~136,9 km; os últimos ~14,1 km são pela Estrada do Engenho.
const JUNC = at(LEN * (1 - 14.1 / 136.9));
const MID_AM010 = at(LEN * 0.4);
const D = PTS[PTS.length - 1];
const O = PTS[0];
const PATH = 'M' + PTS.map((p) => `${p[0]},${p[1]}`).join(' L');

const MapLabel: React.FC<{x: number; y: number; text: string; show: number; scale: number; color?: string; size?: number}> = ({x, y, text, show, scale, color = C.cream, size = 34}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			transform: `translate(-50%, -140%) scale(${(1 / scale) * show})`,
			transformOrigin: '50% 100%',
			opacity: show,
			fontFamily: F.cond,
			fontWeight: 800,
			fontSize: size,
			letterSpacing: 2,
			color,
			background: 'rgba(18,11,6,0.85)',
			border: `2px solid ${C.gold}`,
			padding: '6px 16px',
			borderRadius: 8,
			whiteSpace: 'nowrap',
		}}
	>
		{text}
	</div>
);

export const Mapa: React.FC = () => (
	<Win a={41.8} b={50.7} fin={8}>
		{(f) => {
			const draw = prog(f, t(42.3), t(47.2), (x) => x * x * (3 - 2 * x));
			const head = at(LEN * draw);
			const minX = Math.min(...PTS.map((p) => p[0]));
			const maxX = Math.max(...PTS.map((p) => p[0]));
			const minY = Math.min(...PTS.map((p) => p[1]));
			const maxY = Math.max(...PTS.map((p) => p[1]));
			const over: Pt = [(minX + maxX) / 2 + 150, (minY + maxY) / 2];
			// câmera: visão geral → acompanha a linha → aproxima no destino
			const zoomIn = prog(f, t(46.6), t(48.6), ease);
			const follow = prog(f, t(43.4), t(45.4));
			const scOver = 880 / (maxX - minX);
			const sc = interpolate(follow, [0, 1], [scOver, 0.95]) * (1 - zoomIn) + 2.1 * zoomIn;
			const cxF = interpolate(follow, [0, 1], [over[0], head[0]]);
			const cyF = interpolate(follow, [0, 1], [over[1], head[1]]);
			const cx = cxF * (1 - zoomIn) + D[0] * zoomIn;
			const cy = cyF * (1 - zoomIn) + D[1] * zoomIn;
			const pin = pop(f, t(47.25), 30, 9, 0.5);
			const pulse = (f % 30) / 30;
			return (
				<AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 540, top: 900, width: 0, height: 0}}>
						<div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${sc}) translate(${-cx}px, ${-cy}px)`}}>
							<Img src={staticFile('art/mapa.png')} style={{position: 'absolute', left: 0, top: 0, width: mapa.w, height: mapa.h, filter: 'sepia(0.7) saturate(1.2) brightness(0.5) contrast(1.25) hue-rotate(-10deg)'}} />
							<svg width={mapa.w} height={mapa.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
								<path d={PATH} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={14 / sc} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
								<path d={PATH} fill="none" stroke={C.gold2} strokeWidth={8 / sc} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} style={{filter: `drop-shadow(0 0 ${6 / sc}px ${C.gold})`}} />
								<circle cx={O[0]} cy={O[1]} r={12 / sc} fill={C.cream} stroke={C.ink} strokeWidth={4 / sc} />
								{draw > 0 && draw < 1 ? <circle cx={head[0]} cy={head[1]} r={13 / sc} fill={C.red} stroke={C.cream} strokeWidth={4 / sc} /> : null}
								{pin > 0 ? (
									<>
										<circle cx={D[0]} cy={D[1]} r={(20 + pulse * 50) / sc} fill="none" stroke={C.gold2} strokeWidth={4 / sc} opacity={1 - pulse} />
										<circle cx={D[0]} cy={D[1]} r={(16 * pin) / sc} fill={C.red} stroke={C.cream} strokeWidth={5 / sc} />
									</>
								) : null}
							</svg>
							<MapLabel x={O[0]} y={O[1]} text="ITACOATIARA" show={prog(f, t(42.0), t(42.5)) * (1 - zoomIn)} scale={sc} size={40} />
							<MapLabel x={MID_AM010[0]} y={MID_AM010[1]} text="AM-010" show={prog(f, t(43.8), t(44.2)) * (1 - zoomIn)} scale={sc} color={C.gold2} />
							<MapLabel x={JUNC[0] + 20} y={JUNC[1]} text="ESTRADA DO ENGENHO" show={prog(f, t(45.6), t(46.0))} scale={sc} color={C.gold2} size={30} />
							<MapLabel x={D[0]} y={D[1] - 14 / sc} text="VILA DO ENGENHO" show={pin} scale={sc} size={46} />
						</div>
					</div>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,11,6,0.85) 0%, transparent 24%, transparent 66%, rgba(18,11,6,0.92) 100%)'}} />
					<div style={{position: 'absolute', top: 170, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
						<Reveal at={t(41.9)} dur={10}>
							<Western size={96}>PRA CHEGAR</Western>
						</Reveal>
						<Reveal at={t(42.4)} dur={10}>
							<Cond size={62} color={C.gold2} style={{letterSpacing: 10}}>É FÁCIL!</Cond>
						</Reveal>
					</div>
					<div style={{position: 'absolute', top: 1440, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
						<Reveal at={t(43.6)} dur={10} out={t(46.45)}>
							<Cond size={56} style={{letterSpacing: 4}}>SIGA RUMO À</Cond>
						</Reveal>
						<Reveal at={t(43.9)} dur={10} out={t(46.45)}>
							<Western size={100}>VILA DO ENGENHO</Western>
						</Reveal>
						<Reveal at={t(45.36)} dur={10} out={t(46.45)}>
							<Cond size={50} color={C.gold2} style={{letterSpacing: 10}}>ITACOATIARA • AM</Cond>
						</Reveal>
					</div>
					<div style={{position: 'absolute', top: 1450, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
						{f >= t(46.59) ? (
							<>
								<Punch at={t(46.59)}>
									<Plate pad="12px 34px">
										<Cond size={58} color={C.gold2} style={{textShadow: 'none'}}>
											VENHA COM A FAMÍLIA
										</Cond>
									</Plate>
								</Punch>
								<Punch at={t(47.61)}>
									<Plate pad="12px 34px">
										<Cond size={58} color={C.gold2} style={{textShadow: 'none'}}>
											E COM OS AMIGOS!
										</Cond>
									</Plate>
								</Punch>
								<Reveal at={t(48.73)} dur={12}>
									<Cond size={50} style={{letterSpacing: 3}}>A FESTA TÁ ESPERANDO POR VOCÊ!</Cond>
								</Reveal>
							</>
						) : null}
					</div>
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 9. Agradecimento + patrocinadores ============ */
const LOGOS = ['edinho', 'studvn', 'norteacai', 'belladanielly', 'reis', 'ferreira', 'harasbk', 'postoengenho', 'alpha', 'adaf', 'richardson', 'danielmendonca', 'badi'];
// posições finais (centro x, centro y, diâmetro): 4 em cima, 1 de cada lado do logo, 3 + 4 embaixo
const SLOTS: Array<[number, number, number]> = [
	[150, 590, 230], [410, 560, 230], [670, 560, 230], [930, 590, 230],
	[100, 960, 185], [980, 960, 185],
	[190, 1340, 250], [540, 1370, 250], [890, 1340, 250],
	[150, 1650, 225], [410, 1675, 225], [670, 1675, 225], [930, 1650, 225],
];
const CENTER: [number, number] = [540, 960];

export const Agradecimento: React.FC = () => (
	<Win a={50.75} b={56.5}>
		{(f) => {
			const bp = pop(f, t(50.85), 30, 13, 0.7);
			const glow = 0.5 + 0.5 * Math.sin(f / 6);
			return (
				<AbsoluteFill>
					<AbsoluteFill style={{background: 'rgba(18,11,6,0.6)'}} />
					{/* raios de luz saindo do centro */}
					<AbsoluteFill style={{opacity: 0.35 * bp, background: `repeating-conic-gradient(from ${f * 0.6}deg at 540px 960px, rgba(255,215,122,0.35) 0deg 6deg, transparent 6deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle at 540px 960px, #000 10%, transparent 65%)', maskImage: 'radial-gradient(circle at 540px 960px, #000 10%, transparent 65%)'}} />
					{/* título */}
					<div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
						<Reveal at={t(50.85)} dur={12}>
							<Western size={96}>AGRADECIMENTO</Western>
						</Reveal>
						<Reveal at={t(51.6)} dur={12}>
							<Cond size={44} color={C.gold2} style={{letterSpacing: 4}}>A TODOS OS AMIGOS E PATROCINADORES</Cond>
						</Reveal>
					</div>
					{/* logos saindo do logo da Vila do Engenho */}
					{LOGOS.map((id, i) => {
						const at0 = t(52.0) + i * 4;
						const p = pop(f, at0, 30, 12, 0.6);
						if (f < at0) return null;
						const [x, y, d] = SLOTS[i];
						const cx = CENTER[0] + (x - CENTER[0]) * p;
						const cy = CENTER[1] + (y - CENTER[1]) * p;
						const sc = 0.2 + 0.8 * Math.min(1, p);
						return (
							<div key={id} style={{position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, transform: `scale(${sc}) rotate(${(1 - Math.min(1, p)) * -200}deg)`, opacity: Math.min(1, p * 3)}}>
								<div style={{width: d, height: d, borderRadius: '50%', border: `5px solid ${C.gold}`, boxShadow: `0 14px 30px rgba(0,0,0,0.65), 0 0 ${14 * glow}px rgba(255,215,122,0.45)`, overflow: 'hidden', background: '#fff'}}>
									<Img src={staticFile(`logos/${id}.png`)} style={{width: '100%', height: '100%', display: 'block'}} />
								</div>
							</div>
						);
					})}
					{/* logo da Vila do Engenho no meio (por cima) */}
					<div style={{position: 'absolute', left: CENTER[0] - 290, top: CENTER[1] - 198, width: 580, transform: `scale(${(0.3 + 0.7 * bp) * (1 + 0.03 * Math.sin(f / 8))})`, opacity: Math.min(1, bp * 2)}}>
						<Badge w={580} />
					</div>
					<Flash at={t(52.0)} dur={8} color={C.gold2} max={0.35} />
				</AbsoluteFill>
			);
		}}
	</Win>
);

/* ============ 10. Final ============ */
export const Final: React.FC = () => (
	<Win a={56.55} b={70} fin={5}>
		{(f) => {
			const p = pop(f, t(56.62), 30, 14, 0.8);
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: 260, transform: `scale(${0.5 + 0.5 * p})`, opacity: Math.min(1, p * 2)}}>
						<Badge w={980} />
					</div>
					<div style={{position: 'absolute', top: 960, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
						<Ribbon at={t(58.62)} text="04 E 05 DE DEZEMBRO" size={78} />
						<Reveal at={t(58.9)} dur={12}>
							<Cond size={54} style={{letterSpacing: 8, marginTop: 8}}>VILA DO ENGENHO • ITACOATIARA-AM</Cond>
						</Reveal>
					</div>
					<div style={{position: 'absolute', top: 1330, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<Punch at={t(60.41)}>
							<Cond size={70} style={{letterSpacing: 6}}>VOCÊ NÃO PODE</Cond>
						</Punch>
						<Punch at={t(60.9)}>
							<Western size={130}>FICAR DE FORA!</Western>
						</Punch>
					</div>
					<LightSweep at={t(56.7)} dur={20} />
				</AbsoluteFill>
			);
		}}
	</Win>
);
