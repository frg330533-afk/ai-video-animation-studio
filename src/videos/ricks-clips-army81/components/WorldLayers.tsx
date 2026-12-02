import React from 'react';

const INK = '#1E1528';

export type LightingMode = 'golden' | 'day' | 'storm' | 'blueshift';

interface SkyAndAlpsProps {
  mode: LightingMode;
  frame: number;
  parallaxX?: number;
  blurFar?: number;
}

/**
 * 3-Layer Illustrated Comic World (Rick's Clips palette rules):
 * - Warm sunlit highlights paired with cool violet-blue shadows (never brown or flat black!)
 * - Subtle atmospheric haze on far mountains + optional DOF blur during close-ups
 * - Bold comic ink lines (~3-4px) on mid/foreground geometry, soft painterly sky
 */
export const SkyAndAlps: React.FC<SkyAndAlpsProps> = ({
  mode,
  frame,
  parallaxX = 0,
  blurFar = 0,
}) => {
  const palettes: Record<
    LightingMode,
    {
      skyTop: string;
      skyMid: string;
      skyBot: string;
      sunColor: string;
      farMtn: string;
      midMtn: string;
      midShadow: string;
      snowLit: string;
      snowShade: string;
      hillBack: string;
      hillFront: string;
      cloudFill: string;
      cloudShade: string;
    }
  > = {
    golden: {
      skyTop: '#4A7BC7',
      skyMid: '#8CB6E8',
      skyBot: '#FFD08A',
      sunColor: '#FFF5CC',
      farMtn: '#7C86B8',
      midMtn: '#5B6294',
      midShadow: '#3A3E6B',
      snowLit: '#FFF6E8',
      snowShade: '#B6BBE0',
      hillBack: '#5D9959',
      hillFront: '#468449',
      cloudFill: '#FFF5E4',
      cloudShade: '#E2C3B8',
    },
    day: {
      skyTop: '#4A83D4',
      skyMid: '#7BB6F0',
      skyBot: '#D6EEFF',
      sunColor: '#FFFBE0',
      farMtn: '#7FA2CF',
      midMtn: '#5974A3',
      midShadow: '#384A7A',
      snowLit: '#FFFFFF',
      snowShade: '#BBD0EC',
      hillBack: '#60AA5A',
      hillFront: '#438A47',
      cloudFill: '#FFFFFF',
      cloudShade: '#C7DCF2',
    },
    storm: {
      skyTop: '#242340',
      skyMid: '#3C3761',
      skyBot: '#6C5478',
      sunColor: '#FF8652',
      farMtn: '#342F52',
      midMtn: '#2A2544',
      midShadow: '#1D1833',
      snowLit: '#9D93B8',
      snowShade: '#5A527A',
      hillBack: '#394D4D',
      hillFront: '#2A3B40',
      cloudFill: '#544B73',
      cloudShade: '#352E52',
    },
    blueshift: {
      skyTop: '#101B38',
      skyMid: '#182A54',
      skyBot: '#25417A',
      sunColor: '#9ED2FF',
      farMtn: '#1E3363',
      midMtn: '#17274F',
      midShadow: '#101B3A',
      snowLit: '#86B4E8',
      snowShade: '#3D5F99',
      hillBack: '#1B355C',
      hillFront: '#142747',
      cloudFill: '#34528A',
      cloudShade: '#203661',
    },
  };

  const p = palettes[mode];
  const cloudDrift = (frame * 0.45) % 1400;

  return (
    <g>
      <defs>
        <linearGradient id={`sky-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
        <radialGradient id={`sunGlow-${mode}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.sunColor} stopOpacity="0.95" />
          <stop offset="45%" stopColor={p.sunColor} stopOpacity="0.35" />
          <stop offset="100%" stopColor={p.sunColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky backdrop */}
      <rect x={-300} y={-200} width={1700} height={2300} fill={`url(#sky-${mode})`} />

      {/* Distant sky + mountains layer */}
      <g>
        {/* Backlit sun / moon halo */}
        <circle
          cx={mode === 'golden' ? 840 - parallaxX * 0.05 : 240 - parallaxX * 0.05}
          cy={mode === 'golden' ? 560 : 340}
          r={mode === 'blueshift' ? 210 : 280}
          fill={`url(#sunGlow-${mode})`}
        />
        {mode !== 'storm' && (
          <circle
            cx={mode === 'golden' ? 840 - parallaxX * 0.05 : 240 - parallaxX * 0.05}
            cy={mode === 'golden' ? 560 : 340}
            r={mode === 'blueshift' ? 54 : 68}
            fill={p.sunColor}
            opacity={mode === 'blueshift' ? 0.55 : 0.92}
          />
        )}

        {/* Fluffy comic clouds */}
        {[
          { x: 140, y: 240, s: 1.05 },
          { x: 760, y: 185, s: 0.85 },
          { x: 1180, y: 310, s: 1.15 },
          { x: -240, y: 310, s: 1.15 },
        ].map((c, idx) => {
          const cx = ((c.x + cloudDrift * (0.4 + idx * 0.08) + 300) % 1500) - 220 - parallaxX * 0.12;
          return (
            <g key={idx} transform={`translate(${cx}, ${c.y}) scale(${c.s})`}>
              <path
                d="M -90 22 C -102 22, -106 2, -88 -4 C -84 -32, -46 -42, -22 -24 C -8 -52, 42 -50, 56 -20 C 84 -22, 104 2, 86 22 Z"
                fill={p.cloudFill}
                stroke={mode === 'blueshift' ? 'none' : INK}
                strokeWidth={3}
                opacity={mode === 'blueshift' ? 0.35 : 0.95}
              />
              <path
                d="M -86 21 C -64 10, 54 10, 84 21 Z"
                fill={p.cloudShade}
                opacity={0.7}
              />
            </g>
          );
        })}

        {/* Far hazy Alps silhouette (no harsh outline for aerial perspective) */}
        <g transform={`translate(${-parallaxX * 0.18}, 0)`}>
          <path
            d="M -260 1120 L -60 720 L 160 880 L 420 620 L 670 860 L 940 580 L 1220 840 L 1460 690 L 1600 1120 Z"
            fill={p.farMtn}
            opacity={0.78}
          />
        </g>

        {/* Midground Alpine Peaks with crisp sunlit/shadow cel-shading */}
        <g transform={`translate(${-parallaxX * 0.35}, 0)`}>
          {[
            { x: 80, peakY: 670, w: 340 },
            { x: 520, peakY: 590, w: 420 },
            { x: 980, peakY: 650, w: 390 },
          ].map((m, idx) => (
            <g key={idx}>
              {/* Lit face */}
              <path
                d={`M ${m.x - m.w} 1260 L ${m.x} ${m.peakY} L ${m.x + m.w} 1260 Z`}
                fill={p.midMtn}
                stroke={INK}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
              {/* Violet-blue shadow face */}
              <path
                d={`M ${m.x} ${m.peakY} L ${m.x - m.w * 0.12} 960 L ${m.x - m.w} 1260 L ${m.x - m.w * 0.1} 1260 Z`}
                fill={p.midShadow}
              />
              {/* Snow cap */}
              <path
                d={`M ${m.x} ${m.peakY} L ${m.x + m.w * 0.34} ${m.peakY + 170} L ${m.x + m.w * 0.14} ${m.peakY + 140} L ${m.x} ${m.peakY + 185} L ${m.x - m.w * 0.14} ${m.peakY + 145} L ${m.x - m.w * 0.32} ${m.peakY + 170} Z`}
                fill={p.snowLit}
                stroke={INK}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path
                d={`M ${m.x} ${m.peakY} L ${m.x} ${m.peakY + 185} L ${m.x - m.w * 0.14} ${m.peakY + 145} L ${m.x - m.w * 0.32} ${m.peakY + 170} Z`}
                fill={p.snowShade}
              />
            </g>
          ))}
        </g>

        {/* Rolling Alpine foothills */}
        <g transform={`translate(${-parallaxX * 0.52}, 0)`}>
          <path
            d="M -260 1240 Q 120 1060 540 1160 T 1420 1120 L 1540 1980 L -260 1980 Z"
            fill={p.hillBack}
            stroke={INK}
            strokeWidth={4}
          />
          <path
            d="M -260 1320 Q 340 1190 780 1270 T 1540 1240 L 1540 1980 L -260 1980 Z"
            fill={p.hillFront}
            stroke={INK}
            strokeWidth={4}
          />
        </g>

        {/* Lightweight atmospheric depth veil during close-ups (zero CPU blur cost) */}
        {blurFar > 0.2 && (
          <rect
            x={-300}
            y={-200}
            width={1700}
            height={2300}
            fill={p.skyMid}
            opacity={Math.min(0.28, blurFar * 0.055)}
          />
        )}
      </g>
    </g>
  );
};

/** Stylized ink-outlined Alpine pine tree */
export const ComicPineTree: React.FC<{ x: number; y: number; scale?: number; dark?: boolean }> = ({
  x,
  y,
  scale = 1,
  dark = false,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <rect x={-10} y={-28} width={20} height={34} fill="#6E4735" stroke={INK} strokeWidth={3.5} />
    <path
      d="M 0 -170 L 44 -92 L 22 -96 L 56 -38 L 28 -44 L 64 4 L -64 4 L -28 -44 L -56 -38 L -22 -96 L -44 -92 Z"
      fill={dark ? '#23463E' : '#32764B'}
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    {/* Shadow half */}
    <path
      d="M 0 -170 L 0 4 L -64 4 L -28 -44 L -56 -38 L -22 -96 L -44 -92 Z"
      fill="rgba(30, 26, 66, 0.28)"
    />
  </g>
);

/** Charming Vaduz Liechtenstein Castle backdrop with fluttering flag */
export const VaduzCastle: React.FC<{ x: number; y: number; scale?: number; frame: number; festive?: boolean }> = ({
  x,
  y,
  scale = 1,
  frame,
  festive = false,
}) => {
  const wave = Math.sin(frame * 0.22) * 8;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Main stone keep */}
      <rect x={-210} y={-260} width={420} height={268} fill="#DFD5C5" stroke={INK} strokeWidth={4.5} />
      {/* Cool violet-blue shadow wing */}
      <rect x={-210} y={-260} width={115} height={268} fill="#B4AEC2" />
      <rect x={-210} y={-260} width={420} height={268} fill="none" stroke={INK} strokeWidth={4.5} />

      {/* Subtle comic stone blocks */}
      {[
        [-165, -210],
        [-130, -140],
        [95, -220],
        [135, -155],
        [-50, -230],
        [60, -110],
      ].map(([bx, by], i) => (
        <rect key={i} x={bx} y={by} width={34} height={14} rx={2} fill="#C2B8AA" stroke={INK} strokeWidth={2.2} opacity={0.75} />
      ))}

      {/* Battlements */}
      {[-205, -145, -85, -25, 35, 95, 155].map((mx, i) => (
        <rect key={i} x={mx} y={-288} width={42} height={30} fill="#DFD5C5" stroke={INK} strokeWidth={4} />
      ))}

      {/* Left & Right round turrets with crimson roofs */}
      {[-215, 215].map((tx, idx) => (
        <g key={idx} transform={`translate(${tx}, 0)`}>
          <rect x={-52} y={-330} width={104} height={338} fill={idx === 0 ? '#C7BED0' : '#E5DCCD'} stroke={INK} strokeWidth={4.5} />
          <path d="M -68 -330 L 0 -460 L 68 -330 Z" fill="#C9453E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M -68 -330 L 0 -460 L -8 -330 Z" fill="#952F38" />
          <path d="M -68 -330 L 0 -460 L 68 -330 Z" fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Tower window */}
          <path d="M -13 -240 A 13 13 0 0 1 13 -240 L 13 -205 L -13 -205 Z" fill="#2A2B4C" stroke={INK} strokeWidth={3.5} />
        </g>
      ))}

      {/* Flagpole & Liechtenstein Blue/Red Flag */}
      <g transform="translate(0, -288)">
        <line x1={0} y1={0} x2={0} y2={-135} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path
          d={`M 0 -130 Q 45 ${-136 + wave} 92 -128 L 92 -98 Q 45 ${-106 + wave} 0 -98 Z`}
          fill="#224E9E"
          stroke={INK}
          strokeWidth={3.2}
        />
        <path
          d={`M 0 -98 Q 45 ${-106 + wave} 92 -98 L 92 -68 Q 45 ${-76 + wave} 0 -68 Z`}
          fill="#D42F38"
          stroke={INK}
          strokeWidth={3.2}
        />
        {/* Tiny gold crown */}
        <path d="M 14 -109 L 18 -120 L 24 -113 L 30 -120 L 34 -109 Z" fill="#F6C84C" stroke={INK} strokeWidth={1.8} />
      </g>

      {/* Main arched castle gate */}
      <path
        d="M -68 8 L -68 -110 A 68 68 0 0 1 68 -110 L 68 8 Z"
        fill="#2A233E"
        stroke={INK}
        strokeWidth={5}
      />
      {/* Wooden open gate doors */}
      <path d="M -64 4 L -64 -108 A 64 64 0 0 1 -16 -166 L -16 4 Z" fill="#7D4C32" stroke={INK} strokeWidth={3.5} opacity={0.5} />

      {/* Festive homecoming bunting flags */}
      {festive && (
        <g>
          <path d="M -215 -260 Q 0 -185 215 -260" fill="none" stroke={INK} strokeWidth={3.5} />
          {[-165, -110, -55, 0, 55, 110, 165].map((fx, i) => {
            const fy = -260 + (1 - (fx / 215) ** 2) * 38;
            const colors = ['#F4C430', '#E04145', '#3B82F6', '#4AC776'];
            return (
              <polygon
                key={i}
                points={`${fx - 18},${fy} ${fx + 18},${fy} ${fx},${fy + 32}`}
                fill={colors[i % colors.length]}
                stroke={INK}
                strokeWidth={2.8}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Ground road / meadow strip with comic cel detail */
export const ComicGround: React.FC<{
  y: number;
  variant: 'trail' | 'cobble' | 'meadow' | 'dark';
  parallaxX?: number;
}> = ({ y, variant, parallaxX = 0 }) => {
  const fill =
    variant === 'trail'
      ? '#C79F6D'
      : variant === 'cobble'
        ? '#B7AEBD'
        : variant === 'dark'
          ? '#1A2D54'
          : '#59A654';
  const topBand =
    variant === 'trail'
      ? '#DFBC8B'
      : variant === 'cobble'
        ? '#D4CCE0'
        : variant === 'dark'
          ? '#243C6E'
          : '#71BE68';

  return (
    <g>
      <rect x={-300} y={y} width={1700} height={850} fill={fill} stroke={INK} strokeWidth={4.5} />
      <rect x={-300} y={y + 2} width={1700} height={36} fill={topBand} opacity={0.85} />
      {/* Ground pebble / cobble texture */}
      <g transform={`translate(${-((parallaxX * 0.85) % 240)}, 0)`} opacity={0.55}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const gx = -180 + idx * 175;
          return variant === 'cobble' ? (
            <g key={idx}>
              <rect x={gx} y={y + 52} width={66} height={24} rx={8} fill="#958CA3" stroke={INK} strokeWidth={2.5} />
              <rect x={gx + 85} y={y + 92} width={58} height={22} rx={8} fill="#958CA3" stroke={INK} strokeWidth={2.5} />
            </g>
          ) : (
            <g key={idx}>
              <ellipse cx={gx + 20} cy={y + 68} rx={26} ry={7} fill="rgba(32, 22, 54, 0.16)" />
              <ellipse cx={gx + 100} cy={y + 112} rx={18} ry={5} fill="rgba(32, 22, 54, 0.12)" />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Animated crackling 2D comic campfire */
export const ComicCampfire: React.FC<{ x: number; y: number; frame: number; scale?: number }> = ({
  x,
  y,
  frame,
  scale = 1,
}) => {
  const f1 = Math.sin(frame * 0.55) * 8;
  const f2 = Math.cos(frame * 0.72) * 6;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Warm firelight glow */}
      <circle cx={0} cy={-38} r={96 + f1 * 0.8} fill="#FFB43B" opacity={0.22} />
      {/* Crossed logs */}
      <rect x={-48} y={-8} width={96} height={18} rx={7} fill="#7B482C" stroke={INK} strokeWidth={3.6} transform="rotate(-11)" />
      <rect x={-48} y={-8} width={96} height={18} rx={7} fill="#663921" stroke={INK} strokeWidth={3.6} transform="rotate(12)" />
      {/* Outer orange flame */}
      <path
        d={`M -34 -4 C -40 -42, -16 -64, ${f1 * 0.7} ${-96 - f2} C 18 -64, 42 -42, 34 -4 Z`}
        fill="#FF6B2B"
        stroke={INK}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      {/* Inner yellow flame */}
      <path
        d={`M -18 -4 C -22 -28, -8 -44, ${-f2 * 0.6} ${-66 - f1 * 0.6} C 10 -44, 22 -28, 18 -4 Z`}
        fill="#FFE052"
      />
      {/* Rising ember sparks */}
      {[0, 1, 2].map((i) => {
        const prog = ((frame * 0.03 + i * 0.33) % 1);
        const ex = Math.sin(prog * 6 + i * 2) * 24;
        const ey = -70 - prog * 110;
        return (
          <circle
            key={i}
            cx={ex}
            cy={ey}
            r={4.5 * (1 - prog)}
            fill="#FFE680"
            opacity={1 - prog}
          />
        );
      })}
    </g>
  );
};
