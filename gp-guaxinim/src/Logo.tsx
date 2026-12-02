import React, {useId} from 'react';
import logo from './logo.json';
import {C, F} from './theme';

/**
 * Logo Haras Guaxinim vetorizado.
 * draw: 0→1 traça o contorno do ícone; fill: 0→1 preenche; word: 0→1 revela o nome.
 */
export const Logo: React.FC<{
	size: number;
	draw?: number;
	fill?: number;
	word?: number;
	badge?: boolean;
	eyeGlow?: number;
	style?: React.CSSProperties;
}> = ({size, draw = 1, fill = 1, word = 1, badge = false, eyeGlow = 0, style}) => {
	const uid = useId().replace(/:/g, '');
	const S = logo.size;
	const [wx0, wy0, wx1, wy1] = logo.wordBox;
	return (
		<svg viewBox={`0 0 ${S} ${S}`} width={size} height={size} style={{overflow: 'visible', ...style}}>
			<defs>
				<clipPath id={`wc${uid}`}>
					<rect x={wx0 - 20} y={wy0 - 120} width={(wx1 - wx0 + 40) * word} height={wy1 - wy0 + 160} />
				</clipPath>
				<filter id={`eg${uid}`} x="-200%" y="-200%" width="500%" height="500%">
					<feGaussianBlur stdDeviation={18} />
				</filter>
			</defs>
			{badge ? <circle cx={S / 2} cy={S / 2} r={S / 2} fill={C.ink} /> : null}
			{/* contorno sendo desenhado */}
			<path
				d={logo.icon}
				fill="none"
				stroke={C.white}
				strokeWidth={6}
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - draw}
				opacity={draw > 0 && fill < 1 ? 1 : 0}
			/>
			<path d={logo.icon} fill={C.white} fillRule="evenodd" opacity={fill} />
			<g opacity={fill}>
				<path d={logo.eye} fill={C.orange} />
				<path d={logo.eye} fill={C.orange2} filter={`url(#eg${uid})`} opacity={eyeGlow} />
			</g>
			<g clipPath={`url(#wc${uid})`}>
				<path d={logo.word} fill={C.white} fillRule="evenodd" />
				<text
					x={wx0 + 225}
					y={wy0 + 28}
					fill={C.orange}
					fontFamily={F.display}
					fontWeight={800}
					fontSize={50}
					letterSpacing={6}
				>
					HARAS
				</text>
			</g>
		</svg>
	);
};
