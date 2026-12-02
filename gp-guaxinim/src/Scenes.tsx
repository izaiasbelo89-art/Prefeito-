import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, F, prog, pop, s, ease, easeIn, easeInOut} from './theme';
import {Flash, HorseCard, Label, Letters, LightSweep, Reveal, Roll} from './components';
import {Logo} from './Logo';
import mapData from './map.json';
import {byId, EQUIPES, HORSES, LINHAGENS, PATROCINADORES} from './data';

const chamfer = (c: number) =>
	`polygon(0 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% 100%, ${c}px 100%, 0 calc(100% - ${c}px))`;

const BIG: React.CSSProperties = {fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, lineHeight: 0.9, color: C.white};

/** Saída padrão de cena: whip para cima com blur */
const useExit = (start: number, dur = 7) => {
	const f = useCurrentFrame();
	const p = prog(f, start, start + dur, easeIn);
	return {
		transform: `translateY(${-p * 260}px) scale(${1 + p * 0.08})`,
		filter: p > 0 ? `blur(${p * 18}px)` : undefined,
		opacity: 1 - p,
	} as React.CSSProperties;
};

/* =========================================================
   1. ABERTURA — logo + V GP
   ========================================================= */
export const Intro: React.FC = () => {
	const f = useCurrentFrame();
	const draw = prog(f, s(0.1), s(1.0), easeInOut);
	const fill = prog(f, s(0.85), s(1.2));
	const word = prog(f, s(0.95), s(1.45));
	const glow = interpolate(f, [s(1.15), s(1.35), s(1.9)], [0, 1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const up = prog(f, s(1.5), s(1.95), easeInOut);
	const logoScale = interpolate(up, [0, 1], [1, 0.5]);
	const logoY = interpolate(up, [0, 1], [0, -470]);
	const slam = pop(f, s(1.75), 30, 9, 0.7);
	const shake = f > s(1.75) && f < s(2.05) ? Math.sin(f * 7.3) * (1 - prog(f, s(1.75), s(2.05))) * 14 : 0;
	return (
		<AbsoluteFill style={{...useExit(s(2.95)), transform: `${useExit(s(2.95)).transform} translateX(${shake}px)`}}>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div style={{transform: `translateY(${logoY - 120}px) scale(${logoScale})`}}>
					<Logo size={760} draw={draw} fill={fill} word={word} eyeGlow={glow} />
				</div>
			</AbsoluteFill>
			{/* V GRANDE PRÊMIO */}
			<AbsoluteFill style={{alignItems: 'center', top: 640}}>
				<div
					style={{
						...BIG,
						fontSize: 560,
						lineHeight: 0.8,
						color: 'transparent',
						WebkitTextStroke: `10px ${C.orange}`,
						transform: `scale(${interpolate(slam, [0, 1], [2.6, 1])})`,
						opacity: Math.min(1, slam * 2),
						textShadow: `0 0 60px rgba(242,106,27,${0.6 * slam})`,
						position: 'relative',
					}}
				>
					V
					<div
						style={{
							position: 'absolute',
							inset: 0,
							color: C.orange,
							WebkitTextStroke: '0px',
							clipPath: `inset(${(1 - prog(f, s(1.9), s(2.4))) * 100}% 0 0 0)`,
						}}
					>
						V
					</div>
				</div>
				<Reveal at={s(1.95)} style={{marginTop: 40}}>
					<div style={{...BIG, fontSize: 118, letterSpacing: 2}}>GRANDE PRÊMIO</div>
				</Reveal>
				<Reveal at={s(2.1)}>
					<div style={{...BIG, fontSize: 104, color: C.orange}}>HARAS GUAXINIM</div>
				</Reveal>
			</AbsoluteFill>
			<LightSweep at={s(0.95)} dur={18} />
			<Flash at={s(1.75)} max={0.55} />
		</AbsoluteFill>
	);
};

/* =========================================================
   2. DATAS + LOCAL
   ========================================================= */
export const Datas: React.FC = () => {
	const f = useCurrentFrame();
	const days = [
		{n: '04', d: 'SEXTA', at: s(0.3)},
		{n: '05', d: 'SÁBADO', at: s(0.65)},
		{n: '06', d: 'DOMINGO', at: s(0.95)},
	];
	return (
		<AbsoluteFill style={{...useExit(s(1.75)), alignItems: 'center'}}>
			<Reveal at={0} style={{marginTop: 520}}>
				<Label size={34}>DIAS</Label>
			</Reveal>
			<div style={{display: 'flex', gap: 26, marginTop: 30}}>
				{days.map((d, i) => {
					const p = pop(f, d.at, 30, 10, 0.6);
					return (
						<div
							key={i}
							style={{
								width: 300,
								height: 360,
								background: i === 1 ? C.orange : 'rgba(14,14,15,0.82)',
								border: i === 1 ? 'none' : `3px solid ${C.orange}`,
								clipPath: chamfer(30),
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								justifyContent: 'center',
								transform: `translateY(${(1 - p) * 300}px) rotate(${(1 - p) * (i - 1) * 14}deg) scale(${0.7 + 0.3 * p})`,
								opacity: Math.min(1, p * 2),
							}}
						>
							<div style={{...BIG, fontSize: 210, lineHeight: 0.85}}>{d.n}</div>
							<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: i === 1 ? C.ink : C.orange, marginTop: 14}}>
								{d.d}
							</div>
						</div>
					);
				})}
			</div>
			<Reveal at={s(1.35)} style={{marginTop: 36}}>
				<div style={{...BIG, fontSize: 150, letterSpacing: 4}}>DEZEMBRO</div>
			</Reveal>
		</AbsoluteFill>
	);
};

/* =========================================================
   3. GERAÇÃO 2024
   ========================================================= */
export const Geracao: React.FC = () => {
	const f = useCurrentFrame();
	const thru = prog(f, s(2.2), s(2.55), easeIn);
	return (
		<AbsoluteFill
			style={{
				alignItems: 'center',
				justifyContent: 'center',
				transform: `scale(${1 + thru * 2.5})`,
				opacity: 1 - thru,
				filter: thru > 0 ? `blur(${thru * 10}px)` : undefined,
			}}
		>
			<Reveal at={s(0.05)}>
				<Label size={40} color={C.white}>O PRIMEIRO GP DA</Label>
			</Reveal>
			<Letters text="GERAÇÃO" at={s(0.2)} stagger={1.5} style={{...BIG, fontSize: 190, marginTop: 10}} />
			<div style={{...BIG, fontSize: 420, color: C.orange, marginTop: -10, textShadow: '0 20px 80px rgba(242,106,27,0.45)'}}>
				<Roll value="2024" at={s(0.75)} h={380} />
			</div>
		</AbsoluteFill>
	);
};

/* =========================================================
   4. OS 9 ANIMAIS — cards dando cartas + força das equipes
   ========================================================= */
const CW = 300;
const GAP = 24;
export const Animais: React.FC = () => {
	const f = useCurrentFrame();
	const head = pop(f, 0, 30, 10);
	// fase 2: a parede recua
	const back = prog(f, s(1.45), s(2.0), easeInOut);
	const tilt = interpolate(f, [0, s(1.45), s(3.7)], [0, 6, 14]);
	const exit = prog(f, s(3.45), s(3.75), easeIn);
	const gridW = CW * 3 + GAP * 2;
	return (
		<AbsoluteFill>
			{/* cabeçalho 9 ANIMAIS */}
			<div
				style={{
					position: 'absolute',
					top: 120,
					width: '100%',
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'flex-end',
					gap: 26,
					opacity: 1 - back,
					transform: `translateY(${-back * 120}px)`,
				}}
			>
				<div style={{...BIG, fontSize: 250, color: C.orange, transform: `scale(${interpolate(head, [0, 1], [2.2, 1])})`, opacity: Math.min(1, head * 2)}}>9</div>
				<div style={{paddingBottom: 30}}>
					<Reveal at={s(0.12)}>
						<div style={{...BIG, fontSize: 120}}>ANIMAIS</div>
					</Reveal>
					<Reveal at={s(0.3)}>
						<Label size={30} color={C.white}>NA DISPUTA DO GP</Label>
					</Reveal>
				</div>
			</div>
			{/* parede de cards */}
			<AbsoluteFill style={{perspective: 2400}}>
				<div
					style={{
						position: 'absolute',
						left: (1080 - gridW) / 2,
						top: 430,
						width: gridW,
						height: 420 * 3 + GAP * 2,
						transformStyle: 'preserve-3d',
						transformOrigin: '50% 40%',
						transform: `translateY(${back * -420 - exit * 400}px) translateZ(${-back * 1350 - exit * 1800}px) rotateX(${tilt}deg) rotateY(${-tilt * 0.6}deg)`,
						opacity: 1 - exit,
					}}
				>
					{HORSES.map((h, i) => {
						const col = i % 3;
						const row = Math.floor(i / 3);
						const at = s(0.28) + i * 3;
						const p = pop(f, at, 30, 13, 0.55);
						const fromX = (1 - col) * 120 + (i % 2 ? 260 : -260);
						const spin = (i % 2 ? 1 : -1) * (18 + (i * 7) % 14);
						const hl = interpolate(f, [s(2.0) + i * 2, s(2.0) + i * 2 + 6, s(2.0) + i * 2 + 16], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
						return (
							<div
								key={h.id}
								style={{
									position: 'absolute',
									left: col * (CW + GAP),
									top: row * (420 + GAP),
									transform: `translate(${(1 - p) * fromX}px, ${(1 - p) * 1500}px) rotateZ(${(1 - p) * spin}deg) rotateY(${(1 - p) * 75}deg)`,
									opacity: p > 0.01 ? 1 : 0,
								}}
							>
								<HorseCard h={h} w={CW} glow={hl} videoStart={i * 20} />
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
			{/* fase 2 — força das equipes */}
			<div style={{position: 'absolute', top: 1200, width: '100%', opacity: 1 - exit}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Reveal at={s(1.6)}>
						<Label size={34} color={C.white}>TRAZENDO A</Label>
					</Reveal>
					<Reveal at={s(1.7)}>
						<div style={{...BIG, fontSize: 108, whiteSpace: 'nowrap'}}>
							FORÇA DAS <span style={{color: C.orange}}>EQUIPES</span>
						</div>
					</Reveal>
				</div>
				<Marquee at={s(1.8)} y={40} dir={1} />
				<Marquee at={s(1.9)} y={10} dir={-1} offset={7} dark />
				<Marquee at={s(2.0)} y={10} dir={1} offset={13} />
			</div>
			<Flash at={s(0.0)} max={0.35} color={C.orange} />
		</AbsoluteFill>
	);
};

const Marquee: React.FC<{at: number; y: number; dir: 1 | -1; offset?: number; dark?: boolean}> = ({at, y, dir, offset = 0, dark}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + 10);
	const list = [...EQUIPES.slice(offset), ...EQUIPES.slice(0, offset)];
	const text = [...list, ...list].join('  ✦  ');
	const shift = (f - at) * 16 * dir;
	return (
		<div
			style={{
				marginTop: y,
				width: 1400,
				marginLeft: -160,
				transform: `rotate(${dir === 1 ? -4 : 3}deg) scaleY(${p})`,
				background: dark ? C.ink : C.orange,
				padding: '14px 0',
				overflow: 'hidden',
				whiteSpace: 'nowrap',
			}}
		>
			<div
				style={{
					fontFamily: F.cond,
					fontWeight: 700,
					fontSize: 38,
					letterSpacing: 3,
					color: dark ? C.orange : C.ink,
					transform: `translateX(${dir === 1 ? -1400 + shift : shift}px)`,
				}}
			>
				{text}
			</div>
		</div>
	);
};

/* =========================================================
   5. PEDIGREES — linhagens em destaque
   ========================================================= */
export const Pedigrees: React.FC = () => {
	const f = useCurrentFrame();
	const out = prog(f, s(1.75), s(2.1), easeIn);
	const rowsY = [640, 1000, 1360];
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${1 + out * 0.6})`, opacity: 1 - out, filter: out > 0 ? `blur(${out * 14}px)` : undefined}}>
				<div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Reveal at={0}>
						<Label size={32} color={C.white}>A QUALIDADE DOS</Label>
					</Reveal>
					<div style={{position: 'relative'}}>
						<Letters text="PEDIGREES" at={s(0.05)} stagger={1.1} style={{...BIG, fontSize: 196, color: 'transparent', WebkitTextStroke: `4px ${C.orange}`}} />
						<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - prog(f, s(0.3), s(0.9))) * 100}% 0 0)`}}>
							<div style={{...BIG, fontSize: 196, color: C.orange}}>PEDIGREES</div>
						</div>
					</div>
					<Reveal at={s(0.4)}>
						<Label size={26}>LINHAGENS QUE SE REPETEM NO PÁREO</Label>
					</Reveal>
				</div>
				{LINHAGENS.map((L, r) => (
					<LinhagemRow key={r} y={rowsY[r]} at={s(0.35) + r * s(0.3)} rel={L.rel} nome={L.nome} filhos={L.filhos} />
				))}
			</AbsoluteFill>
			{/* grandes disputas na pista */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				{['GRANDES', 'DISPUTAS', 'NA PISTA'].map((w, i) => {
					const p = pop(f, s(1.95) + i * 6, 30, 10, 0.6);
					return (
						<div
							key={w}
							style={{
								...BIG,
								fontSize: i === 1 ? 230 : 160,
								color: i === 1 ? C.orange : C.white,
								transform: `scale(${interpolate(p, [0, 1], [1.8, 1])})`,
								opacity: Math.min(1, p * 2),
								textShadow: '0 12px 50px rgba(0,0,0,0.6)',
							}}
						>
							{w}
						</div>
					);
				})}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const LinhagemRow: React.FC<{y: number; at: number; rel: string; nome: string; filhos: string[]}> = ({y, at, rel, nome, filhos}) => {
	const f = useCurrentFrame();
	const p = pop(f, at, 30, 12);
	const line = prog(f, at + 5, at + 16, easeInOut);
	return (
		<div style={{position: 'absolute', top: y - 150, left: 0, width: 1080, height: 300}}>
			<svg width={1080} height={300} style={{position: 'absolute', inset: 0}}>
				{[70, 230].map((ty, i) => (
					<path
						key={i}
						d={`M 470 150 C 540 150, 520 ${ty}, 590 ${ty}`}
						stroke={C.orange}
						strokeWidth={5}
						fill="none"
						pathLength={1}
						strokeDasharray={1}
						strokeDashoffset={1 - line}
					/>
				))}
				<circle cx={470} cy={150} r={10 * line} fill={C.orange} />
			</svg>
			{/* nó do ancestral */}
			<div
				style={{
					position: 'absolute',
					left: 40,
					top: 75,
					width: 430,
					height: 150,
					background: 'rgba(14,14,15,0.85)',
					borderLeft: `10px solid ${C.orange}`,
					clipPath: chamfer(22),
					padding: '22px 26px',
					boxSizing: 'border-box',
					transform: `translateX(${(1 - p) * -500}px)`,
				}}
			>
				<Label size={20}>{rel}</Label>
				<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: nome.length > 14 ? 40 : 52, color: C.white, lineHeight: 1.0, marginTop: 6}}>
					{nome}
				</div>
			</div>
			{/* filhos */}
			{filhos.map((id, i) => {
				const h = byId(id);
				const q = pop(f, at + 12 + i * 3, 30, 12);
				return (
					<div
						key={id}
						style={{
							position: 'absolute',
							left: 590,
							top: i === 0 ? 10 : 170,
							width: 460,
							height: 120,
							display: 'flex',
							alignItems: 'center',
							gap: 18,
							background: C.cream,
							clipPath: chamfer(18),
							paddingLeft: 10,
							transform: `translateX(${(1 - q) * 600}px)`,
						}}
					>
						<div style={{width: 100, height: 100, borderRadius: '50%', overflow: 'hidden', border: `4px solid ${C.orange}`, flexShrink: 0}}>
							<OffthreadVideo src={staticFile(`horses/${h.id}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						</div>
						<div>
							<div style={{fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, fontSize: 40, lineHeight: 0.95, color: C.ink}}>{h.l1}</div>
							<div style={{fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, fontSize: 30, lineHeight: 1, color: C.orange}}>{h.l2}</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};

/* =========================================================
   Programação — componentes
   ========================================================= */
const DayHeader: React.FC<{dia: string; data: string}> = ({dia, data}) => {
	const f = useCurrentFrame();
	const p = prog(f, 0, 12);
	const b = pop(f, 6, 30, 10);
	return (
		<div style={{position: 'absolute', top: 170, left: 70, display: 'flex', alignItems: 'center', gap: 30}}>
			<div
				style={{
					...BIG,
					fontSize: dia.length > 6 ? 170 : 190,
					color: 'transparent',
					WebkitTextStroke: `4px ${C.white}`,
					transform: `translateX(${(1 - p) * -700}px)`,
				}}
			>
				{dia}
			</div>
			<div
				style={{
					background: C.orange,
					clipPath: chamfer(16),
					padding: '14px 22px',
					transform: `scale(${b})`,
					textAlign: 'center',
				}}
			>
				<div style={{...BIG, fontSize: 74, lineHeight: 0.9, color: C.ink}}>{data}</div>
				<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: C.ink}}>DEZ</div>
			</div>
		</div>
	);
};

const ScheduleRow: React.FC<{y: number; at: number; hora: string; titulo: string; sub?: string; big?: boolean}> = ({y, at, hora, titulo, sub, big}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + 12);
	const q = pop(f, at + 4, 30, 11);
	return (
		<div
			style={{
				position: 'absolute',
				top: y,
				left: 60,
				width: 960,
				height: big ? 190 : 160,
				display: 'flex',
				alignItems: 'stretch',
				transform: `translateX(${(1 - p) * 1100}px)`,
			}}
		>
			<div
				style={{
					width: big ? 330 : 290,
					background: C.orange,
					clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0 100%)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					paddingRight: 30,
				}}
			>
				<div style={{...BIG, fontSize: big ? 112 : 96, color: C.ink, transform: `scale(${0.6 + 0.4 * q})`}}>{hora}</div>
			</div>
			<div
				style={{
					flex: 1,
					marginLeft: -24,
					background: 'rgba(14,14,15,0.86)',
					clipPath: 'polygon(6% 0, 100% 0, 100% 100%, 0 100%)',
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					paddingLeft: 70,
				}}
			>
				{sub ? <Label size={22}>{sub}</Label> : null}
				<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: big ? 66 : 58, color: C.white, lineHeight: 1}}>{titulo}</div>
			</div>
		</div>
	);
};

/* =========================================================
   6. SEXTA
   ========================================================= */
const PANEL_CLIPS = ['tequila', 'heroina', 'kamala'];
export const Sexta: React.FC = () => {
	const f = useCurrentFrame();
	const per = s(1.9);
	const idx = Math.min(2, Math.floor(f / per));
	const local = f - idx * per;
	const wipe = idx > 0 ? prog(local, 0, 8, easeInOut) : prog(f, s(0.15), s(0.6), easeInOut);
	return (
		<AbsoluteFill style={useExit(s(5.4))}>
			<DayHeader dia="SEXTA" data="04" />
			<div style={{position: 'absolute', top: 470, left: 60, width: 960, height: 560, clipPath: chamfer(40), background: C.ink}}>
				{idx > 0 ? (
					<OffthreadVideo src={staticFile(`horses/${PANEL_CLIPS[idx - 1]}.mp4`)} muted startFrom={(idx - 1) * per + 30} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
				) : null}
				<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}>
					<OffthreadVideo src={staticFile(`horses/${PANEL_CLIPS[idx]}.mp4`)} muted startFrom={idx * per + 30} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
				<div style={{position: 'absolute', left: `${wipe * 100}%`, top: 0, width: 8, height: '100%', background: C.orange, opacity: wipe < 1 ? 1 : 0}} />
				<div style={{position: 'absolute', left: 30, bottom: 26, background: C.orange, padding: '6px 14px'}}>
					<Label size={20} color={C.ink}>APRESENTAÇÃO · {byId(PANEL_CLIPS[idx]).l1}</Label>
				</div>
			</div>
			<ScheduleRow y={1120} at={s(1.0)} hora="17H" titulo="APRESENTAÇÃO DOS ANIMAIS" sub="A PARTIR DAS" />
			<ScheduleRow y={1320} at={s(3.3)} hora="19H" titulo="JOGO DA PEDRA" sub="À NOITE" />
		</AbsoluteFill>
	);
};

/* =========================================================
   7. SÁBADO — classificatórias
   ========================================================= */
export const Sabado: React.FC = () => {
	const f = useCurrentFrame();
	const line = prog(f, s(2.5), s(6.2), easeInOut);
	return (
		<AbsoluteFill style={useExit(s(7.4))}>
			<DayHeader dia="SÁBADO" data="05" />
			<div style={{position: 'absolute', top: 460, left: 70}}>
				<Reveal at={s(0.6)}>
					<Label size={34} color={C.white}>COMEÇAM AS</Label>
				</Reveal>
				<Letters text="CLASSIFICATÓRIAS" at={s(0.75)} stagger={1} style={{...BIG, fontSize: 108, color: C.orange}} />
			</div>
			<div style={{position: 'absolute', left: 44, top: 860, width: 6, height: 820 * line, background: C.orange}} />
			<ScheduleRow y={860} at={s(2.7)} hora="15H40" titulo="1ª CLASSIFICATÓRIA" />
			<ScheduleRow y={1100} at={s(4.2)} hora="16H20" titulo="2ª CLASSIFICATÓRIA" />
			<ScheduleRow y={1340} at={s(5.6)} hora="17H" titulo="3ª CLASSIFICATÓRIA" />
		</AbsoluteFill>
	);
};

/* =========================================================
   8. DOMINGO — final + desafios
   ========================================================= */
export const Domingo: React.FC = () => {
	const f = useCurrentFrame();
	const partA = 1 - prog(f, s(6.0), s(6.4));
	const final = s(10.3);
	const fin = f >= final;
	const slam = pop(f, final + 8, 30, 8, 0.8);
	const shake = f > final + 8 && f < final + 18 ? Math.sin(f * 9.1) * (1 - prog(f, final + 8, final + 18)) * 22 : 0;
	return (
		<AbsoluteFill style={useExit(s(12.55))}>
			{!fin ? (
				<>
					<DayHeader dia="DOMINGO" data="06" />
					<div style={{opacity: partA}}>
						<div style={{position: 'absolute', top: 500, left: 70}}>
							<Reveal at={s(1.0)}>
								<Label size={34} color={C.white}>ALÉM DA</Label>
							</Reveal>
							<Reveal at={s(1.1)}>
								<div style={{...BIG, fontSize: 150}}>GRANDE FINAL</div>
							</Reveal>
							<Reveal at={s(1.25)}>
								<div style={{...BIG, fontSize: 150, color: C.orange}}>DO GP</div>
							</Reveal>
						</div>
						<div style={{position: 'absolute', top: 1010, left: 70, display: 'flex', alignItems: 'center', gap: 30}}>
							<div style={{...BIG, fontSize: 380, color: C.orange, transform: `scale(${pop(f, s(2.6), 30, 9)})`}}>2</div>
							<div>
								<Reveal at={s(2.75)}>
									<div style={{...BIG, fontSize: 120}}>DESAFIOS</div>
								</Reveal>
								<Reveal at={s(2.9)}>
									<div style={{...BIG, fontSize: 82, color: 'transparent', WebkitTextStroke: `3px ${C.white}`}}>CONFIRMADOS</div>
								</Reveal>
							</div>
						</div>
						<Reveal at={s(4.2)} style={{position: 'absolute', top: 1480, left: 70}}>
							<div style={{background: C.white, padding: '14px 26px', clipPath: chamfer(16)}}>
								<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: 52, color: C.ink}}>
									AINDA MAIS EMOÇÃO PARA A PISTA!
								</div>
							</div>
						</Reveal>
					</div>
					<ScheduleRow y={720} at={s(6.5)} hora="15H20" titulo="1º DESAFIO" sub="DOMINGO" />
					<ScheduleRow y={950} at={s(8.3)} hora="16H20" titulo="2º DESAFIO" sub="DOMINGO" />
					<div style={{position: 'absolute', top: 1210, left: 60, width: 960, opacity: prog(f, s(9.0), s(9.4))}}>
						<div style={{height: 160, border: `4px dashed ${C.orange}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<Label size={40} color={C.white}>E ÀS 17H…</Label>
						</div>
					</div>
				</>
			) : (
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
					<Reveal at={final + 2}>
						<Label size={40} color={C.white}>DOMINGO · 06 DEZ · ÀS</Label>
					</Reveal>
					<div
						style={{
							...BIG,
							fontSize: 520,
							color: C.orange,
							transform: `scale(${interpolate(slam, [0, 1], [3, 1])})`,
							opacity: Math.min(1, slam * 2),
							textShadow: '0 30px 120px rgba(242,106,27,0.7)',
						}}
					>
						17H
					</div>
					<Reveal at={final + 16}>
						<div style={{...BIG, fontSize: 92}}>É HORA DA</div>
					</Reveal>
					<Reveal at={final + 20}>
						<div style={{...BIG, fontSize: 136, background: C.orange, color: C.ink, padding: '10px 34px', clipPath: chamfer(24)}}>GRANDE FINAL</div>
					</Reveal>
				</AbsoluteFill>
			)}
			<Flash at={final} dur={10} max={0.9} />
			<LightSweep at={final + 8} dur={16} angle={-20} width={340} />
		</AbsoluteFill>
	);
};

/* =========================================================
   9. ORGANIZAÇÃO / REALIZAÇÃO
   ========================================================= */
export const Org: React.FC = () => {
	const f = useCurrentFrame();
	const line = prog(f, s(0.8), s(1.3), easeInOut);
	const lg = prog(f, s(1.2), s(2.0), easeInOut);
	return (
		<AbsoluteFill style={{...useExit(s(2.2), 6), alignItems: 'center'}}>
			<div style={{marginTop: 330, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Reveal at={0}>
					<Label size={34} color={C.white}>ORGANIZAÇÃO</Label>
				</Reveal>
				<Reveal at={s(0.1)} style={{marginTop: 20}}>
					<div style={{fontFamily: F.display, fontStyle: 'italic', fontWeight: 900, fontSize: 150, color: C.white, letterSpacing: 2}}>CAPISTRANO</div>
				</Reveal>
				<Reveal at={s(0.3)}>
					<div style={{background: '#1C4FA0', padding: '8px 26px'}}>
						<Label size={28} color={C.white}>QUARTO DE MILHA DE CORRIDA</Label>
					</div>
				</Reveal>
			</div>
			<div style={{width: 700 * line, height: 4, background: C.orange, marginTop: 90}} />
			<div style={{marginTop: 80, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Reveal at={s(1.2)}>
					<Label size={34} color={C.white}>REALIZAÇÃO</Label>
				</Reveal>
				<div style={{marginTop: 10}}>
					<Logo size={560} draw={lg} fill={prog(f, s(1.6), s(1.9))} word={prog(f, s(1.6), s(2.0))} badge eyeGlow={prog(f, s(1.8), s(2.0))} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* =========================================================
   10. AGRADECIMENTO — parceiros
   ========================================================= */
export const Agradecimento: React.FC = () => {
	const f = useCurrentFrame();
	const rows = [PATROCINADORES.slice(0, 2), PATROCINADORES.slice(2)];
	return (
		<AbsoluteFill style={{...useExit(s(5.6), 6), alignItems: 'center'}}>
			<div style={{marginTop: 210, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Reveal at={0}>
					<Label size={34} color={C.white}>NOSSO</Label>
				</Reveal>
				<Letters text="AGRADECIMENTO" at={s(0.1)} stagger={1} style={{...BIG, fontSize: 128, color: C.orange}} />
				<Reveal at={s(0.8)} style={{marginTop: 20}}>
					<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 40, color: C.white, textAlign: 'center', letterSpacing: 1}}>
						AOS PARCEIROS, COLABORADORES
					</div>
				</Reveal>
				<Reveal at={s(1.2)}>
					<div style={{fontFamily: F.cond, fontWeight: 700, fontSize: 40, color: C.white, textAlign: 'center', letterSpacing: 1}}>
						E A TODOS QUE CONTRIBUÍRAM
					</div>
				</Reveal>
			</div>
			<Reveal at={s(1.4)} style={{marginTop: 70}}>
				<div style={{background: C.orange, padding: '6px 24px'}}>
					<Label size={30} color={C.ink}>PATROCINADORES</Label>
				</div>
			</Reveal>
			<div style={{marginTop: 50}}>
				{rows.map((r, ri) => (
					<div key={ri} style={{display: 'flex', justifyContent: 'center', gap: 60, marginBottom: 30}}>
						{r.map((l, i) => {
							const k = ri * 2 + i;
							const p = pop(f, s(1.55) + k * 6, 30, 9, 0.5);
							const fl = Math.sin((f + k * 13) / 22) * 8;
							return (
								<Img
									key={l}
									src={staticFile(`logos/${l}.png`)}
									style={{
										width: 380,
										height: 380,
										borderRadius: '50%',
										objectFit: 'cover',
										transform: `translateY(${fl}px) scale(${p}) rotate(${(1 - p) * -120}deg)`,
										boxShadow: `0 0 0 6px rgba(242,106,27,0.9), 0 22px 60px rgba(0,0,0,0.6)`,
									}}
								/>
							);
						})}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

/* =========================================================
   11. CTA + ASSINATURA
   ========================================================= */
export const Final: React.FC = () => {
	const f = useCurrentFrame();
	const endAt = s(2.85);
	const partA = 1 - prog(f, endAt - 4, endAt + 4, easeIn);
	const words = ['PREPARE', 'SUA', 'TORCIDA'];
	const fade = prog(f, s(5.7), s(6.2));
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: partA, transform: `scale(${1 + (1 - partA) * 0.3})`}}>
				{words.map((w, i) => {
					const p = pop(f, i * 7, 30, 9, 0.7);
					return (
						<div
							key={w}
							style={{
								...BIG,
								fontSize: i === 2 ? 250 : 180,
								color: i === 2 ? C.orange : C.white,
								transform: `scale(${interpolate(p, [0, 1], [2, 1])}) rotate(${(1 - p) * -6}deg)`,
								opacity: Math.min(1, p * 2),
							}}
						>
							{w}
						</div>
					);
				})}
				<Reveal at={s(1.2)} style={{marginTop: 40}}>
					<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: 64, color: C.white, textAlign: 'center'}}>
						E VENHA VIVER ESSA EMOÇÃO
					</div>
				</Reveal>
				<Reveal at={s(1.5)}>
					<div style={{fontFamily: F.cond, fontStyle: 'italic', fontWeight: 800, fontSize: 64, color: C.orange, textAlign: 'center'}}>COM A GENTE!</div>
				</Reveal>
			</AbsoluteFill>
			{f >= endAt - 4 ? (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{marginTop: 220}}>
						<Logo size={600} draw={prog(f, endAt, endAt + 20, easeInOut)} fill={prog(f, endAt + 14, endAt + 22)} word={prog(f, endAt + 16, endAt + 30)} eyeGlow={prog(f, endAt + 22, endAt + 30)} />
					</div>
					<Reveal at={endAt + 24}>
						<div style={{...BIG, fontSize: 96, textAlign: 'center'}}>
							<span style={{color: C.orange}}>V</span> GRANDE PRÊMIO
						</div>
					</Reveal>
					<Reveal at={endAt + 30} style={{marginTop: 40}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
							{['04', '05', '06'].map((d, i) => (
								<div key={d} style={{background: i === 1 ? C.orange : 'transparent', border: `3px solid ${C.orange}`, padding: '4px 22px', clipPath: chamfer(12)}}>
									<div style={{...BIG, fontSize: 86, color: i === 1 ? C.ink : C.white}}>{d}</div>
								</div>
							))}
							<div style={{...BIG, fontSize: 86}}>DEZ</div>
						</div>
					</Reveal>
					<Reveal at={endAt + 36} style={{marginTop: 40}}>
						<Label size={34} color={C.white}>JOCKEY CLUB CEARENSE · AQUIRAZ-CE</Label>
					</Reveal>
					<div style={{position: 'absolute', bottom: 120, opacity: prog(f, endAt + 40, endAt + 52)}}>
						<Label size={22} color={C.muted} style={{textAlign: 'center'}}>
							ORGANIZAÇÃO CAPISTRANO · REALIZAÇÃO HARAS GUAXINIM
						</Label>
						<Label size={18} color={C.muted} style={{textAlign: 'center', marginTop: 14}}>
							IMAGENS · TV INÁCIO DO CAVALO
						</Label>
					</div>
					<LightSweep at={endAt + 30} dur={22} />
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{background: '#000', opacity: fade}} />
		</AbsoluteFill>
	);
};

/* =========================================================
   2b. MAPA — rota animada até o Jockey Club Cearense
   ========================================================= */

const lerpLog = (a: number, b: number, t: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);

export const Mapa: React.FC = () => {
	const f = useCurrentFrame();
	const M = mapData;
	const [sx, sy] = M.start;
	const [jx, jy] = M.jockeyWide;
	const [nx, ny] = M.jockeyNear;
	const mid = [(sx + jx) / 2 + 40, (sy + jy) / 2];
	// câmera: Fortaleza → visão geral → mergulho no Jockey
	const a = prog(f, 0, s(0.6), easeInOut);
	const b = prog(f, s(0.6), s(1.1), easeInOut);
	const c = prog(f, s(1.05), s(1.6), easeInOut);
	const d = prog(f, s(1.6), s(2.45));
	let cx = interpolate(a, [0, 1], [sx, mid[0]]);
	let cy = interpolate(a, [0, 1], [sy, mid[1]]);
	cx = interpolate(b, [0, 1], [cx, jx]);
	cy = interpolate(b, [0, 1], [cy, jy]);
	let Z = lerpLog(1.5, 0.72, a);
	Z = lerpLog(Z, 1.1, b);
	Z = lerpLog(Z, M.scale, c);
	Z = Z * (1 + d * 0.12);
	const near = prog(f, s(1.3), s(1.55));
	// rota
	const draw = prog(f, s(0.08), s(1.05), easeInOut);
	const pts = M.route;
	const n = Math.max(1, Math.floor(draw * (pts.length - 1)));
	const head = pts[n];
	const dPath = 'M' + pts.slice(0, n + 1).map((p) => p.join(',')).join(' L');
	const tx = 540 - cx * Z;
	const ty = 960 - cy * Z;
	const sjx = 540 + (jx - cx) * Z;
	const sjy = 960 + (jy - cy) * Z;
	const pin = pop(f, s(1.45), 30, 9, 0.6);
	const ring = (f - s(1.5)) / 24;
	const mapFilter = 'grayscale(1) brightness(0.62) contrast(1.15)';
	const exit = prog(f, s(2.3), s(2.45), easeIn);
	return (
		<AbsoluteFill style={{background: C.ink, opacity: 1 - exit, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${Z})`}}>
				<Img src={staticFile('map/wide.jpg')} style={{width: M.wide.w, height: M.wide.h, filter: mapFilter, display: 'block'}} />
				<svg width={M.wide.w} height={M.wide.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d={dPath} fill="none" stroke={C.orange} strokeOpacity={0.45} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{filter: 'blur(6px)'}} />
					<path d={dPath} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
				</svg>
			</div>
			{/* detalhe zoom 16 sobre o Jockey */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					transformOrigin: '0 0',
					transform: `translate(${sjx - nx * (Z / M.scale)}px, ${sjy - ny * (Z / M.scale)}px) scale(${Z / M.scale})`,
					opacity: near,
				}}
			>
				<Img src={staticFile('map/near.jpg')} style={{width: M.near.w, height: M.near.h, filter: mapFilter, display: 'block'}} />
			</div>
			{/* tinta da marca sobre o mapa */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,15,0.75), rgba(14,14,15,0.1) 30%, rgba(14,14,15,0.1) 65%, rgba(14,14,15,0.85))'}} />
			<AbsoluteFill style={{background: C.orange, mixBlendMode: 'color', opacity: 0.18}} />
			{/* ponto que percorre a rota */}
			{draw > 0 && draw < 1 ? (
				<div
					style={{
						position: 'absolute',
						left: 540 + (head[0] - cx) * Z - 16,
						top: 960 + (head[1] - cy) * Z - 16,
						width: 32,
						height: 32,
						borderRadius: '50%',
						background: C.white,
						boxShadow: `0 0 0 8px rgba(242,106,27,0.6), 0 0 40px ${C.orange}`,
					}}
				/>
			) : null}
			{/* origem */}
			<div style={{position: 'absolute', left: 540 + (sx - cx) * Z - 14, top: 960 + (sy - cy) * Z - 14, width: 28, height: 28, borderRadius: '50%', background: C.white, border: `6px solid ${C.orange}`, opacity: 1 - c}} />
			<div style={{position: 'absolute', left: 540 + (sx - cx) * Z + 30, top: 960 + (sy - cy) * Z - 30, opacity: (1 - c) * prog(f, s(0.05), s(0.3))}}>
				<div style={{background: C.ink, padding: '8px 18px'}}>
					<Label size={30} color={C.white}>FORTALEZA</Label>
				</div>
			</div>
			{/* pino no Jockey */}
			{f > s(1.42) ? (
				<>
					{[0, 0.5].map((o) => {
						const r = ((ring + o) % 1 + 1) % 1;
						return (
							<div
								key={o}
								style={{
									position: 'absolute',
									left: sjx - 160 * r,
									top: sjy - 160 * r,
									width: 320 * r,
									height: 320 * r,
									borderRadius: '50%',
									border: `5px solid ${C.orange}`,
									opacity: 1 - r,
								}}
							/>
						);
					})}
					<svg width={130} height={174} viewBox="0 0 24 32" style={{position: 'absolute', left: sjx - 65, top: sjy - 174, transform: `translateY(${(1 - pin) * -300}px) scale(${pin})`, transformOrigin: '50% 100%'}}>
						<path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z" fill={C.orange} />
						<circle cx="12" cy="12" r="4.6" fill={C.ink} />
					</svg>
				</>
			) : null}
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 200, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Reveal at={s(1.5)}>
					<Label size={30} color={C.white}>O PALCO DO GP</Label>
				</Reveal>
				<Img
					src={staticFile('logos/jockey.png')}
					style={{
						width: 380,
						height: 380,
						marginTop: 16,
						borderRadius: '50%',
						boxShadow: `0 0 0 8px ${C.orange}, 0 24px 70px rgba(0,0,0,0.6)`,
						transform: `scale(${pop(f, s(1.55), 30, 9, 0.6)}) rotate(${(1 - pop(f, s(1.55), 30, 9, 0.6)) * -40}deg)`,
					}}
				/>
				<Reveal at={s(1.7)} style={{marginTop: 30}}>
					<div style={{background: C.orange, padding: '6px 22px'}}>
						<Label size={32} color={C.ink}>AQUIRAZ · CEARÁ</Label>
					</div>
				</Reveal>
			</div>
		</AbsoluteFill>
	);
};
