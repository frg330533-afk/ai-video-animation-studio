import React from 'react';

export type Expression =
  | 'deadpan'
  | 'happy'
  | 'nervous'
  | 'shocked'
  | 'smug'
  | 'shouting'
  | 'awkward'
  | 'wink';

export type Role = 'soldier' | 'commander' | 'austrian';

export type PropType =
  | 'none'
  | 'rifle'
  | 'binoculars'
  | 'wine'
  | 'cards'
  | 'clipboard'
  | 'suitcase'
  | 'thumbsup'
  | 'wave';

export interface Character2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  role?: Role;
  expression?: Expression;
  frame: number;
  walkPhase?: number; // >0 animates walk cycle
  isWalking?: boolean;
  isSitting?: boolean;
  isSpeaking?: boolean;
  mouthOpen?: number; // 0..1 from real voice envelope
  prop?: PropType;
  headTiltDeg?: number;
  bodyLeanDeg?: number;
  showShadow?: boolean;
  seed?: number;
}

const INK = '#201628';
const HEAD_FILL = '#FAF8F5';
const HEAD_SHADE = '#E7E0D8';

/**
 * Rick's Clips inspired flat 2D bean-head comic puppet:
 * - Organic bean-shaped white head (h/w ~0.93, narrower chin, soft tapered crown)
 * - Bold dark plum comic ink outlines (#201628), heavier on shadow rim
 * - Crisp stick-cartoon limbs (~0.055 head width) with ink-dot hands
 * - Head anticipation leads torso bounce by 1-2 frames
 * - Mouth swaps cleanly every 2 frames when speaking; blinking suppressed during speech
 */
export const Character2D: React.FC<Character2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  role = 'soldier',
  expression = 'deadpan',
  frame,
  walkPhase = 0,
  isWalking = false,
  isSitting = false,
  isSpeaking = false,
  mouthOpen = 0,
  prop = 'none',
  headTiltDeg = 0,
  bodyLeanDeg = 0,
  showShadow = true,
  seed = 0,
}) => {
  // Subtle organic breathing & walk anticipation (head leads body by 2 frames!)
  const breatheBody = Math.sin((frame + seed * 17) * 0.11) * 1.6;
  const breatheHead = Math.sin((frame + 2 + seed * 17) * 0.11) * 2.1;

  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const bounceBody = isWalking ? Math.abs(Math.cos(walkPhase)) * -10 : breatheBody;
  const bounceHead = isWalking ? Math.abs(Math.cos(walkPhase + 0.22)) * -11 : breatheHead;

  // Quantize mouth shape every 2 frames for authentic snappy 2D cartoon lip-sync
  const qFrame = Math.floor(frame / 2);
  const mouthLevel = isSpeaking ? (mouthOpen > 0.45 ? 2 : mouthOpen > 0.16 ? 1 : qFrame % 3 === 0 ? 1 : 0) : 0;

  // Deterministic natural blink every ~95 frames, suppressed while talking or shocked
  const blinkCycle = (frame + seed * 31) % 98;
  const isBlinking =
    !isSpeaking &&
    expression !== 'shocked' &&
    expression !== 'wink' &&
    blinkCycle >= 94;

  // Costume palette per role
  const coatColor =
    role === 'austrian' ? '#F4EEE2' : role === 'commander' ? '#244A8C' : '#2E5DA8';
  const coatShade =
    role === 'austrian' ? '#DDD4C3' : role === 'commander' ? '#193568' : '#214582';
  const trimColor =
    role === 'austrian' ? '#E4B23A' : '#D93B3E';
  const pantsColor =
    role === 'austrian' ? '#5889C4' : '#2B3552';

  // Limb angles
  const legL = isSitting ? -62 : isWalking ? stride * 28 : -5;
  const legR = isSitting ? -48 : isWalking ? -stride * 28 : 5;

  const armBackAngle = isWalking ? -stride * 24 : prop === 'binoculars' ? -138 : -18;
  const armFrontAngle =
    prop === 'rifle'
      ? -52
      : prop === 'binoculars'
        ? -142
        : prop === 'wine'
          ? -82 + Math.sin(frame * 0.14 + seed) * 7
          : prop === 'cards'
            ? -62
            : prop === 'clipboard'
              ? -68
              : prop === 'thumbsup'
                ? -96 + Math.sin(frame * 0.2) * 4
                : prop === 'wave'
                  ? -128 + Math.sin(frame * 0.45) * 18
                  : prop === 'suitcase'
                    ? 12
                    : isWalking
                      ? stride * 24
                      : 16;

  // Nervous tremble offset
  const shiverX = expression === 'nervous' ? Math.sin(frame * 1.9 + seed) * 2.2 : 0;

  const renderFace = () => {
    const eyeY = -6;
    const eyeLX = -15;
    const eyeRX = 19;

    // Eyes
    let eyes: React.ReactNode;
    if (isBlinking) {
      eyes = (
        <g stroke={INK} strokeWidth={4} strokeLinecap="round">
          <line x1={eyeLX - 6} y1={eyeY} x2={eyeLX + 6} y2={eyeY} />
          <line x1={eyeRX - 6} y1={eyeY} x2={eyeRX + 6} y2={eyeY} />
        </g>
      );
    } else if (expression === 'shocked') {
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY - 2} rx={11} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <ellipse cx={eyeRX} cy={eyeY - 2} rx={11.5} ry={13.5} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <circle cx={eyeLX + 1} cy={eyeY - 1} r={3.2} fill={INK} />
          <circle cx={eyeRX + 1} cy={eyeY - 1} r={3.2} fill={INK} />
        </g>
      );
    } else if (expression === 'nervous') {
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY} rx={8.5} ry={10} fill="#FFFFFF" stroke={INK} strokeWidth={3.2} />
          <ellipse cx={eyeRX} cy={eyeY} rx={7.5} ry={9} fill="#FFFFFF" stroke={INK} strokeWidth={3.2} />
          <circle cx={eyeLX + 2} cy={eyeY + 1} r={3} fill={INK} />
          <circle cx={eyeRX + 2} cy={eyeY + 1} r={2.8} fill={INK} />
        </g>
      );
    } else if (expression === 'happy') {
      eyes = (
        <g fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round">
          <path d={`M ${eyeLX - 7} ${eyeY + 2} Q ${eyeLX} ${eyeY - 9} ${eyeLX + 7} ${eyeY + 2}`} />
          <path d={`M ${eyeRX - 7} ${eyeY + 2} Q ${eyeRX} ${eyeY - 9} ${eyeRX + 7} ${eyeY + 2}`} />
        </g>
      );
    } else if (expression === 'wink') {
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY} rx={4.5} ry={6.5} fill={INK} />
          <path
            d={`M ${eyeRX - 7} ${eyeY + 1} Q ${eyeRX} ${eyeY - 7} ${eyeRX + 7} ${eyeY + 1}`}
            fill="none"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
        </g>
      );
    } else if (expression === 'smug') {
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY + 2} rx={4.8} ry={4.8} fill={INK} />
          <ellipse cx={eyeRX} cy={eyeY + 2} rx={4.8} ry={4.8} fill={INK} />
          <line x1={eyeLX - 8} y1={eyeY - 2} x2={eyeLX + 8} y2={eyeY - 1} stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
          <line x1={eyeRX - 8} y1={eyeY - 1} x2={eyeRX + 8} y2={eyeY - 2} stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
        </g>
      );
    } else {
      // deadpan, shouting, awkward
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY} rx={4.6} ry={6.6} fill={INK} />
          <ellipse cx={eyeRX} cy={eyeY} rx={4.6} ry={6.6} fill={INK} />
        </g>
      );
    }

    // Eyebrows
    let brows: React.ReactNode = null;
    if (expression === 'deadpan') {
      brows = (
        <g stroke={INK} strokeWidth={3.6} strokeLinecap="round">
          <line x1={eyeLX - 9} y1={eyeY - 14} x2={eyeLX + 8} y2={eyeY - 14} />
          <line x1={eyeRX - 8} y1={eyeY - 14} x2={eyeRX + 9} y2={eyeY - 14} />
        </g>
      );
    } else if (expression === 'shocked') {
      brows = (
        <g fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round">
          <path d={`M ${eyeLX - 10} ${eyeY - 22} Q ${eyeLX} ${eyeY - 30} ${eyeLX + 9} ${eyeY - 23}`} />
          <path d={`M ${eyeRX - 9} ${eyeY - 23} Q ${eyeRX} ${eyeY - 30} ${eyeRX + 10} ${eyeY - 22}`} />
        </g>
      );
    } else if (expression === 'nervous') {
      brows = (
        <g stroke={INK} strokeWidth={3.6} strokeLinecap="round">
          <line x1={eyeLX - 9} y1={eyeY - 15} x2={eyeLX + 7} y2={eyeY - 21} />
          <line x1={eyeRX - 7} y1={eyeY - 21} x2={eyeRX + 9} y2={eyeY - 15} />
        </g>
      );
    } else if (expression === 'shouting') {
      brows = (
        <g stroke={INK} strokeWidth={4.2} strokeLinecap="round">
          <line x1={eyeLX - 10} y1={eyeY - 20} x2={eyeLX + 8} y2={eyeY - 11} />
          <line x1={eyeRX - 8} y1={eyeY - 11} x2={eyeRX + 10} y2={eyeY - 20} />
        </g>
      );
    } else if (expression === 'smug' || expression === 'wink') {
      brows = (
        <g stroke={INK} strokeWidth={3.6} strokeLinecap="round">
          <line x1={eyeLX - 8} y1={eyeY - 14} x2={eyeLX + 8} y2={eyeY - 13} />
          <path d={`M ${eyeRX - 8} ${eyeY - 16} Q ${eyeRX} ${eyeY - 23} ${eyeRX + 9} ${eyeY - 17}`} fill="none" />
        </g>
      );
    } else if (expression === 'awkward' || expression === 'happy') {
      brows = (
        <g fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round">
          <path d={`M ${eyeLX - 8} ${eyeY - 16} Q ${eyeLX} ${eyeY - 22} ${eyeLX + 8} ${eyeY - 16}`} />
          <path d={`M ${eyeRX - 8} ${eyeY - 16} Q ${eyeRX} ${eyeY - 22} ${eyeRX + 8} ${eyeY - 16}`} />
        </g>
      );
    }

    // Mouth (live lip-sync when speaking, expressive idle shapes otherwise)
    const mouthY = 20;
    let mouth: React.ReactNode;
    if (mouthLevel === 2) {
      mouth = (
        <g>
          <path
            d={`M -11 ${mouthY - 2} Q 3 ${mouthY - 5} 15 ${mouthY - 2} Q 14 ${mouthY + 15} 2 ${mouthY + 15} Q -10 ${mouthY + 15} -11 ${mouthY - 2} Z`}
            fill="#562231"
            stroke={INK}
            strokeWidth={3.4}
          />
          <path d={`M -5 ${mouthY + 11} Q 2 ${mouthY + 6} 9 ${mouthY + 11}`} fill="#D8616F" />
        </g>
      );
    } else if (mouthLevel === 1) {
      mouth = (
        <ellipse
          cx={2}
          cy={mouthY + 3}
          rx={9}
          ry={5.5}
          fill="#562231"
          stroke={INK}
          strokeWidth={3.4}
        />
      );
    } else if (expression === 'shocked') {
      mouth = (
        <ellipse
          cx={2}
          cy={mouthY + 5}
          rx={12}
          ry={15}
          fill="#4A1D2C"
          stroke={INK}
          strokeWidth={3.8}
        />
      );
    } else if (expression === 'shouting') {
      mouth = (
        <path
          d={`M -14 ${mouthY - 1} Q 2 ${mouthY - 6} 18 ${mouthY - 1} Q 15 ${mouthY + 17} 2 ${mouthY + 17} Q -12 ${mouthY + 17} -14 ${mouthY - 1} Z`}
          fill="#4A1D2C"
          stroke={INK}
          strokeWidth={3.6}
        />
      );
    } else if (expression === 'nervous') {
      mouth = (
        <path
          d={`M -12 ${mouthY + 4} Q -6 ${mouthY - 2} 0 ${mouthY + 4} Q 6 ${mouthY + 10} 13 ${mouthY + 3}`}
          fill="none"
          stroke={INK}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      );
    } else if (expression === 'happy' || expression === 'awkward') {
      mouth = (
        <path
          d={`M -13 ${mouthY - 1} Q 2 ${mouthY + 14} 17 ${mouthY - 2}`}
          fill={expression === 'awkward' ? '#FFFFFF' : 'none'}
          stroke={INK}
          strokeWidth={3.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    } else if (expression === 'smug' || expression === 'wink') {
      mouth = (
        <path
          d={`M -9 ${mouthY + 3} Q 5 ${mouthY + 7} 15 ${mouthY - 3}`}
          fill="none"
          stroke={INK}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      );
    } else {
      // Iconic deadpan line
      mouth = (
        <line
          x1={-10}
          y1={mouthY + 2}
          x2={14}
          y2={mouthY + 1}
          stroke={INK}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      );
    }

    // Commander mustache
    const mustache =
      role === 'commander' ? (
        <path
          d={`M 2 ${mouthY - 7} C -8 ${mouthY - 14}, -24 ${mouthY - 8}, -26 ${mouthY + 3} C -16 ${mouthY + 2}, -6 ${mouthY + 2}, 2 ${mouthY - 2} C 10 ${mouthY + 2}, 20 ${mouthY + 2}, 30 ${mouthY + 3} C 28 ${mouthY - 8}, 12 ${mouthY - 14}, 2 ${mouthY - 7} Z`}
          fill="#63535D"
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ) : null;

    // Animated comic sweat drop when nervous or shocked
    const sweatY = ((frame * 1.4 + seed * 11) % 34);
    const sweat =
      expression === 'nervous' ? (
        <g transform={`translate(-40, ${-24 + sweatY * 0.55})`} opacity={1 - sweatY / 36}>
          <path
            d="M 0 0 C 5 8, 7 14, 0 18 C -7 14, -5 8, 0 0 Z"
            fill="#69C8FF"
            stroke={INK}
            strokeWidth={2.6}
          />
        </g>
      ) : null;

    return (
      <g>
        {eyes}
        {brows}
        {mouth}
        {mustache}
        {sweat}
      </g>
    );
  };

  const renderHat = () => {
    if (role === 'austrian') {
      // Distinctive Austrian officer peaked cap (white crown, gold band, green plume)
      return (
        <g transform="translate(0, -48)">
          <path
            d="M -32 8 L -38 -18 Q 0 -30 38 -18 L 32 8 Z"
            fill="#F4EEE2"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          <rect x={-33} y={0} width={66} height={10} rx={3} fill="#E4B23A" stroke={INK} strokeWidth={3.5} />
          <path d="M -28 9 Q 8 18 44 10 Q 14 2 -28 9 Z" fill="#23192C" stroke={INK} strokeWidth={3.2} />
          {/* Little cheerful feather */}
          <path
            d="M 18 -18 C 32 -36, 46 -30, 34 -12"
            fill="#48B56A"
            stroke={INK}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
        </g>
      );
    }

    // Liechtenstein 1866 tall shako military hat
    const isCmd = role === 'commander';
    return (
      <g transform="translate(0, -48)">
        <path
          d={`M -30 8 L -35 ${isCmd ? -42 : -32} Q 0 ${isCmd ? -50 : -39} 35 ${isCmd ? -42 : -32} L 30 8 Z`}
          fill="#262033"
          stroke={INK}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {/* Gold military badge on front */}
        <circle cx={4} cy={isCmd ? -16 : -12} r={8} fill="#F2C249" stroke={INK} strokeWidth={3} />
        {/* Brim */}
        <path d="M -31 7 Q 6 17 42 9 Q 10 1 -31 7 Z" fill="#1B1526" stroke={INK} strokeWidth={3.2} />
        {/* Plume */}
        <path
          d={
            isCmd
              ? 'M 4 -44 C -4 -74, 24 -76, 18 -44 Z'
              : 'M 4 -35 C -1 -54, 14 -55, 11 -35 Z'
          }
          fill={isCmd ? '#E63D42' : '#F2C249'}
          stroke={INK}
          strokeWidth={3.2}
        />
      </g>
    );
  };

  const renderFrontHandProp = () => {
    switch (prop) {
      case 'rifle':
        return (
          <g transform="translate(2, -4) rotate(-52)">
            <rect x={-10} y={-88} width={11} height={140} rx={4} fill="#8C5332" stroke={INK} strokeWidth={3.4} />
            <rect x={-8} y={-114} width={7} height={74} rx={2} fill="#7B859A" stroke={INK} strokeWidth={3} />
            <path d="M -10 42 L -20 62 L -2 62 L 2 42 Z" fill="#703E22" stroke={INK} strokeWidth={3.4} />
          </g>
        );
      case 'binoculars':
        return (
          <g transform="translate(6, -10) rotate(-75)">
            <rect x={-16} y={-22} width={34} height={24} rx={6} fill="#363B4F" stroke={INK} strokeWidth={3.5} />
            <circle cx={18} cy={-16} r={9} fill="#7BD6FF" stroke={INK} strokeWidth={3.2} />
            <circle cx={18} cy={-4} r={9} fill="#7BD6FF" stroke={INK} strokeWidth={3.2} />
          </g>
        );
      case 'wine':
        return (
          <g transform="translate(0, -18) rotate(82)">
            {/* Stem & base */}
            <line x1={0} y1={-4} x2={0} y2={-22} stroke={INK} strokeWidth={3.2} />
            <line x1={-10} y1={-2} x2={10} y2={-2} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            {/* Bowl */}
            <path
              d="M -14 -46 L 14 -46 C 14 -28, 7 -20, 0 -20 C -7 -20, -14 -28, -14 -46 Z"
              fill="rgba(235, 248, 255, 0.85)"
              stroke={INK}
              strokeWidth={3.2}
            />
            {/* Ruby wine inside */}
            <path
              d="M -11 -35 L 11 -35 C 10 -25, 5 -22, 0 -22 C -5 -22, -10 -25, -11 -35 Z"
              fill="#B91E3A"
            />
          </g>
        );
      case 'cards':
        return (
          <g transform="translate(4, -6) rotate(56)">
            <rect x={-14} y={-28} width={22} height={30} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={2.8} transform="rotate(-14)" />
            <rect x={-6} y={-30} width={22} height={30} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={2.8} transform="rotate(6)" />
            <circle cx={5} cy={-14} r={4} fill="#D93B3E" />
          </g>
        );
      case 'clipboard':
        return (
          <g transform="translate(8, -10) rotate(68)">
            <rect x={-18} y={-34} width={42} height={54} rx={5} fill="#BA7B45" stroke={INK} strokeWidth={3.6} />
            <rect x={-12} y={-26} width={30} height={40} rx={2} fill="#FFFDF7" stroke={INK} strokeWidth={2.6} />
            <rect x={-5} y={-39} width={16} height={10} rx={3} fill="#8A92A6" stroke={INK} strokeWidth={2.8} />
            <line x1={-7} y1={-14} x2={12} y2={-14} stroke={INK} strokeWidth={2.6} />
            <line x1={-7} y1={-4} x2={10} y2={-4} stroke={INK} strokeWidth={2.6} />
            <line x1={-7} y1={6} x2={13} y2={6} stroke="#D93B3E" strokeWidth={3} />
          </g>
        );
      case 'suitcase':
        return (
          <g transform="translate(2, 16) rotate(-12)">
            <path d="M -10 -12 L -10 -20 L 10 -20 L 10 -12" fill="none" stroke={INK} strokeWidth={3.4} />
            <rect x={-28} y={-12} width={56} height={38} rx={7} fill="#A36136" stroke={INK} strokeWidth={3.8} />
            <line x1={-14} y1={-12} x2={-14} y2={26} stroke="#E4B23A" strokeWidth={4} />
            <line x1={14} y1={-12} x2={14} y2={26} stroke="#E4B23A" strokeWidth={4} />
          </g>
        );
      case 'thumbsup':
        return (
          <g transform="translate(4, 2) rotate(96)">
            <path
              d="M -6 0 L -6 -16 C -6 -24, 3 -24, 3 -14 L 3 -6 L 12 -6 C 17 -6, 17 8, 10 8 L -6 8 Z"
              fill={HEAD_FILL}
              stroke={INK}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <g transform={`translate(${x + shiverX}, ${y}) scale(${scale * facing}, ${scale})`}>
      {/* Soft violet-blue grounded contact shadow */}
      {showShadow && (
        <ellipse
          cx={0}
          cy={4}
          rx={isSitting ? 52 : 44}
          ry={12}
          fill="rgba(32, 22, 54, 0.28)"
        />
      )}

      {/* Entire body group with lean & walk bounce */}
      <g transform={`translate(0, ${bounceBody + (isSitting ? 38 : 0)}) rotate(${bodyLeanDeg})`}>
        {/* Back leg */}
        <g transform={`translate(-12, -92) rotate(${legL})`}>
          <line x1={0} y1={0} x2={0} y2={84} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={84} stroke={pantsColor} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={8} cy={86} rx={15} ry={8} fill={INK} />
        </g>

        {/* Front leg */}
        <g transform={`translate(12, -92) rotate(${legR})`}>
          <line x1={0} y1={0} x2={0} y2={84} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={84} stroke={pantsColor} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={8} cy={86} rx={15} ry={8} fill={INK} />
        </g>

        {/* Back arm */}
        <g transform={`translate(-22, -162) rotate(${armBackAngle})`}>
          <line x1={0} y1={0} x2={0} y2={62} stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
          <circle cx={0} cy={64} r={7.5} fill={HEAD_FILL} stroke={INK} strokeWidth={3.4} />
        </g>

        {/* Torso / 1866 Uniform Tunic */}
        <g>
          <path
            d="M -28 -172 Q 0 -180 28 -172 L 36 -90 Q 0 -82 -36 -90 Z"
            fill={coatColor}
            stroke={INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />
          {/* Cel-shaded shadow side on torso */}
          <path
            d="M -28 -172 L -10 -174 L -14 -87 L -36 -90 Z"
            fill={coatShade}
          />
          {/* Re-stroke outer torso edge cleanly */}
          <path
            d="M -28 -172 Q 0 -180 28 -172 L 36 -90 Q 0 -82 -36 -90 Z"
            fill="none"
            stroke={INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />
          {/* White military cross-belt & brass buttons */}
          <path d="M -23 -169 L 25 -96" stroke={role === 'austrian' ? '#E4B23A' : '#F8F5EE'} strokeWidth={9} strokeLinecap="round" />
          <path d="M -23 -169 L 25 -96" stroke={INK} strokeWidth={2.2} strokeDasharray="1 0" opacity={0.35} />
          <rect x={-35} y={-104} width={70} height={11} rx={3} fill={INK} />
          <rect x={-8} y={-105} width={16} height={13} rx={2} fill="#F2C249" stroke={INK} strokeWidth={2.5} />
          {/* Collar trim */}
          <path d="M -18 -174 Q 0 -164 18 -174" fill="none" stroke={trimColor} strokeWidth={7} strokeLinecap="round" />
          {/* Commander epaulettes */}
          {role === 'commander' && (
            <>
              <ellipse cx={-28} cy={-168} rx={11} ry={6} fill="#F2C249" stroke={INK} strokeWidth={3} />
              <ellipse cx={28} cy={-168} rx={11} ry={6} fill="#F2C249" stroke={INK} strokeWidth={3} />
            </>
          )}
        </g>

        {/* Front arm + held prop */}
        <g transform={`translate(22, -162) rotate(${armFrontAngle})`}>
          <line x1={0} y1={0} x2={0} y2={62} stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
          <g transform="translate(0, 64)">
            {renderFrontHandProp()}
            <circle cx={0} cy={0} r={7.5} fill={HEAD_FILL} stroke={INK} strokeWidth={3.4} />
          </g>
        </g>

        {/* Bean-shaped White Comic Head (leads body bounce by 2 frames for liveliness!) */}
        <g transform={`translate(0, ${-226 + (bounceHead - bounceBody)}) rotate(${headTiltDeg})`}>
          {/* Signature Rick's Clips bean silhouette (h/w ~0.93, tapered crown, narrower chin) */}
          <path
            d="M -48 -8 C -50 -44, -24 -56, 2 -55 C 30 -54, 52 -38, 49 -4 C 47 26, 28 45, 0 46 C -28 47, -46 28, -48 -8 Z"
            fill={HEAD_FILL}
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          {/* Subtle shadow crescent on back/bottom side of head */}
          <path
            d="M -46 -6 C -47 24, -26 43, 0 43 C 14 43, 25 38, 33 30 C 14 35, -18 33, -30 8 C -36 -4, -36 -26, -26 -44 C -40 -36, -46 -22, -46 -6 Z"
            fill={HEAD_SHADE}
          />
          {/* Crisp comic ink re-outline (heavier bottom-shadow feel) */}
          <path
            d="M -48 -8 C -50 -44, -24 -56, 2 -55 C 30 -54, 52 -38, 49 -4 C 47 26, 28 45, 0 46 C -28 47, -46 28, -48 -8 Z"
            fill="none"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          {renderFace()}
          {renderHat()}
        </g>
      </g>
    </g>
  );
};
