import React from 'react';
import { INK } from './HistoricalCast';

export type RiverLightMode = 'sunset' | 'day' | 'night_stealth' | 'battle_fire';

/**
 * Bạch Đằng River & Limestone Karst Sky Backdrop (Zero-CPU-blur, fast Remotion render)
 * Brand palette: Deep Crimson, Imperial Gold, Ink Black + authentic Bạch Đằng karst mountains!
 */
export const BachDangBackdrop: React.FC<{
  mode: RiverLightMode;
  frame: number;
  parallaxX?: number;
  hazeOpacity?: number;
}> = ({ mode, frame, parallaxX = 0, hazeOpacity = 0 }) => {
  const palettes: Record<
    RiverLightMode,
    {
      skyTop: string;
      skyMid: string;
      skyBot: string;
      sun: string;
      farKarst: string;
      midKarst: string;
      midShade: string;
      bank: string;
      cloud: string;
    }
  > = {
    sunset: {
      skyTop: '#261326',
      skyMid: '#8E2430',
      skyBot: '#F5B553',
      sun: '#FFE88A',
      farKarst: '#5A283A',
      midKarst: '#3D1E32',
      midShade: '#261224',
      bank: '#38422B',
      cloud: '#F29F67',
    },
    day: {
      skyTop: '#2C598E',
      skyMid: '#6E9CC4',
      skyBot: '#F2DFC2',
      sun: '#FFF5CC',
      farKarst: '#63809E',
      midKarst: '#446368',
      midShade: '#2B424D',
      bank: '#4D7D44',
      cloud: '#FFF8EB',
    },
    night_stealth: {
      skyTop: '#0B1226',
      skyMid: '#15254A',
      skyBot: '#243C6E',
      sun: '#DCEBFF',
      farKarst: '#182A52',
      midKarst: '#111E3D',
      midShade: '#0A1329',
      bank: '#182E3A',
      cloud: '#2E497A',
    },
    battle_fire: {
      skyTop: '#1F0D18',
      skyMid: '#7A1B24',
      skyBot: '#E3642B',
      sun: '#FFD05B',
      farKarst: '#471824',
      midKarst: '#30121E',
      midShade: '#1D0A14',
      bank: '#332820',
      cloud: '#A63A2E',
    },
  };

  const p = palettes[mode];
  const drift = (frame * 0.4) % 1500;

  return (
    <g>
      <defs>
        <linearGradient id={`bd-sky-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="52%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
        <radialGradient id={`bd-sun-${mode}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.sun} stopOpacity="0.95" />
          <stop offset="48%" stopColor={p.sun} stopOpacity="0.32" />
          <stop offset="100%" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x={-320} y={-200} width={1920} height={2320} fill={`url(#bd-sky-${mode})`} />

      {/* Dramatic Setting Sun or Crescent Moon */}
      <circle cx={540 - parallaxX * 0.06} cy={mode === 'night_stealth' ? 320 : 690} r={290} fill={`url(#bd-sun-${mode})`} />
      {mode === 'night_stealth' ? (
        <g transform={`translate(${810 - parallaxX * 0.06}, 300)`}>
          <circle cx={0} cy={0} r={54} fill="#EAF3FF" />
          <circle cx={18} cy={-10} r={46} fill={p.skyMid} />
        </g>
      ) : (
        <circle cx={540 - parallaxX * 0.06} cy={690} r={96} fill={p.sun} opacity={0.92} />
      )}

      {/* Drifting comic clouds */}
      {[
        { x: 180, y: 240, s: 1.0 },
        { x: 840, y: 310, s: 1.1 },
        { x: -240, y: 380, s: 0.9 },
      ].map((c, idx) => {
        const cx = ((c.x + drift * (0.35 + idx * 0.1) + 320) % 1650) - 260 - parallaxX * 0.12;
        return (
          <path
            key={idx}
            d="M -90 22 C -104 22, -104 0, -86 -4 C -82 -32, -46 -40, -22 -24 C -8 -50, 42 -48, 56 -20 C 84 -22, 104 2, 86 22 Z"
            fill={p.cloud}
            stroke={mode === 'night_stealth' ? 'none' : INK}
            strokeWidth={3}
            opacity={mode === 'night_stealth' ? 0.32 : 0.78}
            transform={`translate(${cx}, ${c.y}) scale(${c.s})`}
          />
        );
      })}

      {/* Authentic Bạch Đằng / Hạ Long rounded limestone karst hills (far + mid) */}
      <g transform={`translate(${-parallaxX * 0.2}, 0)`}>
        <path
          d="M -280 1050 Q -120 710 40 940 Q 210 660 390 920 Q 560 740 730 930 Q 940 650 1140 920 Q 1340 730 1560 1050 Z"
          fill={p.farKarst}
          opacity={0.82}
        />
      </g>
      <g transform={`translate(${-parallaxX * 0.38}, 0)`}>
        {[
          { x: 110, y: 760, w: 240 },
          { x: 960, y: 740, w: 280 },
          { x: 1380, y: 790, w: 230 },
        ].map((k, i) => (
          <g key={i}>
            <path
              d={`M ${k.x - k.w} 1110 Q ${k.x - k.w * 0.5} ${k.y + 40} ${k.x} ${k.y} Q ${k.x + k.w * 0.5} ${k.y + 40} ${k.x + k.w} 1110 Z`}
              fill={p.midKarst}
              stroke={INK}
              strokeWidth={4}
            />
            <path
              d={`M ${k.x - k.w} 1110 Q ${k.x - k.w * 0.5} ${k.y + 40} ${k.x} ${k.y} L ${k.x - 18} 1110 Z`}
              fill={p.midShade}
            />
          </g>
        ))}
      </g>

      {/* Distant Bamboo/Reed Riverbank Strip */}
      <path
        d="M -320 1060 Q 180 1020 540 1045 T 1560 1035 L 1560 1160 L -320 1160 Z"
        fill={p.bank}
        stroke={INK}
        strokeWidth={4}
      />

      {hazeOpacity > 0.01 && (
        <rect x={-320} y={-200} width={1920} height={2320} fill={p.skyMid} opacity={hazeOpacity} />
      )}
    </g>
  );
};

/** Individual sharpened iron-tipped Bạch Đằng wooden stake (Cọc gỗ lim đầu bịt sắt) */
export const BachDangStake: React.FC<{
  x: number;
  yBase: number;
  height?: number;
  tiltDeg?: number;
  glowTip?: boolean;
}> = ({ x, yBase, height = 270, tiltDeg = 0, glowTip = false }) => (
  <g transform={`translate(${x}, ${yBase}) rotate(${tiltDeg})`}>
    {/* Timber shaft */}
    <path
      d={`M -18 10 L -14 ${-height + 68} L 14 ${-height + 68} L 18 10 Z`}
      fill="#6B4026"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    {/* Shadow side + wood grain */}
    <path d={`M -18 10 L -14 ${-height + 68} L -3 ${-height + 68} L -5 10 Z`} fill="#4D2B17" />
    <line x1={3} y1={-30} x2={2} y2={-height + 90} stroke="#4D2B17" strokeWidth={2.5} opacity={0.7} />
    {/* Iron collar band */}
    <rect x={-16} y={-height + 64} width={32} height={14} rx={3} fill="#475569" stroke={INK} strokeWidth={3.2} />
    {/* Razor-sharp iron spear point */}
    <path
      d={`M -15 ${-height + 66} L 0 ${-height} L 15 ${-height + 66} Z`}
      fill={glowTip ? '#F8FAFC' : '#CBD5E1'}
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <path d={`M -15 ${-height + 66} L 0 ${-height} L 0 ${-height + 66} Z`} fill="#94A3B8" />
    {glowTip && (
      <polygon
        points={`0,${-height - 26} 6,${-height - 6} 26,${-height} 6,${-height + 6} 0,${-height + 26} -6,${-height + 6} -26,${-height} -6,${-height - 6}`}
        fill="#FFE44D"
        stroke={INK}
        strokeWidth={2.5}
      />
    )}
  </g>
);

/**
 * River Cross-Section Layer:
 * Draws riverbed mud + rows of iron-tipped stakes + translucent animated river surface
 * so viewers can see the underwater stake trap clearly!
 */
export const RiverCrossSection: React.FC<{
  waterY: number;
  bedY?: number;
  frame: number;
  mode: RiverLightMode;
  stakes?: { x: number; h: number; tilt?: number; glow?: boolean }[];
  waterOpacity?: number;
  children?: React.ReactNode; // ships placed between back water & front waves!
}> = ({
  waterY,
  bedY = 1480,
  frame,
  mode,
  stakes = [],
  waterOpacity = 0.72,
  children,
}) => {
  const waveShift = Math.sin(frame * 0.14) * 18;
  const waterColor =
    mode === 'sunset'
      ? '#4B2A47'
      : mode === 'battle_fire'
        ? '#45202E'
        : mode === 'night_stealth'
          ? '#122E4A'
          : '#1D5E78';
  const waterDeep =
    mode === 'sunset'
      ? '#26142A'
      : mode === 'battle_fire'
        ? '#24101B'
        : mode === 'night_stealth'
          ? '#0A192E'
          : '#113A4F';
  const crestColor = mode === 'sunset' || mode === 'battle_fire' ? '#FFD485' : '#A9E2F5';

  return (
    <g>
      <defs>
        <linearGradient id={`river-grad-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={waterColor} stopOpacity={waterOpacity} />
          <stop offset="100%" stopColor={waterDeep} stopOpacity={Math.min(0.95, waterOpacity + 0.18)} />
        </linearGradient>
      </defs>

      {/* Riverbed underwater mud */}
      <rect x={-320} y={bedY} width={1920} height={600} fill="#362624" stroke={INK} strokeWidth={4.5} />
      <path d={`M -320 ${bedY} Q 180 ${bedY - 18} 540 ${bedY + 8} T 1560 ${bedY - 6} L 1560 ${bedY + 42} L -320 ${bedY + 42} Z`} fill="#4D3731" />

      {/* Ships / floating objects rendered BEFORE front translucent water so hull sits realistically IN the river! */}
      {children}

      {/* Iron-tipped Bạch Đằng stakes planted in the riverbed */}
      {stakes.map((st, idx) => (
        <BachDangStake key={idx} x={st.x} yBase={bedY + 18} height={st.h} tiltDeg={st.tilt ?? 0} glowTip={st.glow} />
      ))}

      {/* Translucent animated river body covering underwater stakes */}
      <path
        d={`M -320 ${waterY} Q ${-60 + waveShift} ${waterY - 16} ${200 + waveShift} ${waterY} T ${720 + waveShift} ${waterY} T ${1240 + waveShift} ${waterY} T 1700 ${waterY} L 1700 ${bedY + 6} L -320 ${bedY + 6} Z`}
        fill={`url(#river-grad-${mode})`}
      />

      {/* Crisp bright comic waterline surface stroke */}
      <path
        d={`M -320 ${waterY} Q ${-60 + waveShift} ${waterY - 16} ${200 + waveShift} ${waterY} T ${720 + waveShift} ${waterY} T ${1240 + waveShift} ${waterY} T 1700 ${waterY}`}
        fill="none"
        stroke={crestColor}
        strokeWidth={6}
        opacity={0.85}
      />

      {/* Shimmering horizontal surface ripples */}
      {[0, 1, 2, 3].map((i) => {
        const rx = ((i * 290 + frame * 3.5) % 1280) - 80;
        const ry = waterY + 34 + (i % 2) * 38;
        return <line key={i} x1={rx} y1={ry} x2={rx + 85} y2={ry} stroke={crestColor} strokeWidth={4} strokeLinecap="round" opacity={0.35} />;
      })}
    </g>
  );
};

/** Towering Mongol War Junk (Chiến thuyền lớn Nguyên Mông) — supports impaled hull breach + flames! */
export const MongolWarship: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tiltDeg?: number;
  frame: number;
  isImpaled?: boolean;
  onFire?: boolean;
  facing?: 1 | -1;
}> = ({ x, y, scale = 1, tiltDeg = 0, frame, isImpaled = false, onFire = false, facing = 1 }) => {
  const bob = Math.sin(frame * 0.14) * (isImpaled ? 3 : 7);
  const f1 = Math.sin(frame * 0.55) * 9;
  const f2 = Math.cos(frame * 0.72) * 7;

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale * facing}, ${scale}) rotate(${tiltDeg})`}>
      {/* Tall Main Mast & Ribbed Dark Mongol Junk Sail */}
      <rect x={-10} y={-350} width={18} height={295} fill="#4D2E1B" stroke={INK} strokeWidth={4.2} />
      <path
        d="M 8 -328 C 122 -308, 146 -185, 118 -96 L 8 -108 Z"
        fill="#3B2A38"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Sail bamboo ribs */}
      {[-285, -242, -198, -154].map((ry, i) => (
        <path key={i} d={`M 8 ${ry} Q 72 ${ry + 8} ${124 - i * 2} ${ry + 4}`} fill="none" stroke="#6E5263" strokeWidth={4} />
      ))}
      {/* Front secondary sail */}
      <path
        d="M -10 -308 C -88 -282, -104 -180, -82 -112 L -10 -120 Z"
        fill="#2D202C"
        stroke={INK}
        strokeWidth={4.2}
      />
      {/* Mongol crimson war pennant at mast top */}
      <path
        d={`M 8 -350 L 82 ${-340 + Math.sin(frame * 0.25) * 8} L 8 -318 Z`}
        fill="#B5232E"
        stroke={INK}
        strokeWidth={3.4}
      />

      {/* Heavy Multi-Deck Wooden Warship Hull */}
      <path
        d="M -225 -95 L 235 -95 L 185 28 Q 0 54 -182 28 Z"
        fill="#75472B"
        stroke={INK}
        strokeWidth={5.2}
        strokeLinejoin="round"
      />
      {/* Plank trim & upper stern castle */}
      <rect x={-215} y={-142} width={118} height={50} rx={6} fill="#5C351E" stroke={INK} strokeWidth={4.5} />
      <path d="M -204 -55 L 214 -55" stroke="#4D2B18" strokeWidth={5} />
      <path d="M -190 -18 L 198 -18" stroke="#4D2B18" strokeWidth={5} />
      {/* Round iron war shields along gunwale */}
      {[-90, -35, 20, 75, 130].map((sx, i) => (
        <circle key={i} cx={sx} cy={-86} r={17} fill="#474E63" stroke={INK} strokeWidth={3.5} />
      ))}

      {/* Jagged splintered hull breach + water spray when impaled on Bạch Đằng stakes! */}
      {isImpaled && (
        <g transform="translate(20, 26)">
          {/* Jagged dark breach */}
          <polygon
            points="-58,8 -34,-34 -12,-14 14,-44 36,-10 56,-28 66,12"
            fill="#24131B"
            stroke={INK}
            strokeWidth={4.5}
          />
          {/* Flying wood splinters */}
          <polygon points="-44,-46 -18,-66 -12,-54" fill="#9E633D" stroke={INK} strokeWidth={3} />
          <polygon points="32,-48 64,-68 54,-46" fill="#9E633D" stroke={INK} strokeWidth={3} />
          {/* White foaming water splash around impact */}
          <path
            d="M -110 8 Q -74 -44 -38 -6 Q -6 -48 28 -4 Q 68 -42 112 10 Z"
            fill="#E6F4FA"
            stroke={INK}
            strokeWidth={3.5}
            opacity={0.9}
          />
        </g>
      )}

      {/* Crackling comic battle flames on deck & sail */}
      {onFire && (
        <g>
          {[
            { fx: -65, fy: -98, s: 1.05 },
            { fx: 65, fy: -102, s: 1.25 },
            { fx: 25, fy: -215, s: 0.9 },
          ].map((fl, i) => (
            <g key={i} transform={`translate(${fl.fx}, ${fl.fy}) scale(${fl.s})`}>
              <path
                d={`M -34 6 C -38 -36, -14 -64, ${f1 * 0.7} ${-98 - f2} C 18 -64, 42 -36, 34 6 Z`}
                fill="#FF5A24"
                stroke={INK}
                strokeWidth={3.8}
              />
              <path
                d={`M -18 4 C -20 -24, -6 -44, ${-f2 * 0.6} ${-66 - f1 * 0.5} C 10 -44, 20 -24, 18 4 Z`}
                fill="#FFE254"
              />
            </g>
          ))}
        </g>
      )}
    </g>
  );
};

/** Fast Agile Vietnamese River Sampan (Thuyền nhẹ quân Việt) */
export const VietSampan: React.FC<{
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  frame: number;
}> = ({ x, y, scale = 1, facing = 1, frame }) => {
  const bob = Math.sin(frame * 0.24) * 5;
  const flagWave = Math.sin(frame * 0.3) * 6;
  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale * facing}, ${scale})`}>
      {/* Crimson-gold Trần pennant */}
      <line x1={-66} y1={-12} x2={-66} y2={-118} stroke={INK} strokeWidth={4.5} />
      <path
        d={`M -66 -116 Q -32 ${-122 + flagWave} 2 -112 L 2 -78 Q -32 ${-88 + flagWave} -66 -80 Z`}
        fill="#B5232E"
        stroke={INK}
        strokeWidth={3.2}
      />
      <circle cx={-38} cy={-98} r={9} fill="#F2C249" />
      {/* Sleek curved wooden hull */}
      <path
        d="M -112 -18 Q 0 -6 118 -26 Q 94 22 0 24 Q -92 22 -112 -18 Z"
        fill="#8E5431"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M -88 -4 Q 0 6 92 -8" fill="none" stroke="#F2C249" strokeWidth={4} />
    </g>
  );
};

/** Arcing Flaming Fire Arrows Volley (Mũi tên lửa từ hai bên bờ) */
export const FireArrowVolley: React.FC<{ frame: number; ageSec: number }> = ({ ageSec }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const p = Math.min(1, Math.max(0, (ageSec - i * 0.14) * 1.45));
      if (p <= 0 || p >= 1) return null;
      const fromLeft = i % 2 === 0;
      const x = fromLeft ? -40 + p * 680 : 1120 - p * 660;
      const y = 780 - Math.sin(p * Math.PI) * 320 + p * 260;
      const angle = fromLeft ? -24 + p * 54 : 204 - p * 54;
      return (
        <g key={i} transform={`translate(${x}, ${y}) rotate(${angle})`}>
          <line x1={-56} y1={0} x2={16} y2={0} stroke={INK} strokeWidth={4.5} />
          <path d="M 8 -10 C 22 -12, 34 -4, 42 0 C 34 4, 22 12, 8 10 Z" fill="#FF6424" stroke={INK} strokeWidth={2.5} />
          <circle cx={20} cy={0} r={5} fill="#FFE44D" />
        </g>
      );
    })}
  </g>
);
