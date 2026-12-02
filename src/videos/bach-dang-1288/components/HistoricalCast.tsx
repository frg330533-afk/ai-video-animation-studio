import React from 'react';

export type HistExpression =
  | 'deadpan'
  | 'determined'
  | 'smug'
  | 'happy'
  | 'shocked'
  | 'shouting'
  | 'nervous';

export type HistRole = 'mascot' | 'tran_hung_dao' | 'viet_soldier' | 'mongol_general';

export type HistProp =
  | 'none'
  | 'scroll'
  | 'point_down'
  | 'sword'
  | 'mallet'
  | 'oar'
  | 'bow'
  | 'bound';

export interface HistoricalCharacterProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  role: HistRole;
  expression?: HistExpression;
  frame: number;
  isSpeaking?: boolean;
  mouthOpen?: number;
  prop?: HistProp;
  actionPhase?: number; // drives hammering / rowing / walking
  headTiltDeg?: number;
  bodyLeanDeg?: number;
  showShadow?: boolean;
  seed?: number;
}

export const INK = '#1C1422';
const HEAD_FILL = '#FAF6EE';
const HEAD_SHADE = '#E6DDD0';

/**
 * "Sử Việt 60 Giây" 2D Bean-Head Historical Puppet Rig (Rick's Clips Style):
 * - Brand palette: Deep Crimson (#8E1B24 / #B5232E), Imperial Gold (#F2C249), Ink Black (#1C1422)
 * - Roles:
 *   1. mascot: Stickman đội nón lá, cầm cuộn sách sử
 *   2. tran_hung_dao: Hưng Đạo Vương giáp đỏ sẫm-vàng, áo choàng, chỉ tay xuống nước / cầm kiếm
 *   3. viet_soldier: Quân dân nhà Trần đội nón lá cầm vồ đóng cọc / chèo thuyền / bắn tên lửa
 *   4. mongol_general: Tướng giặc Ô Mã Nhi mũ sắt lông thú, giáp xám đậm (có trạng thái bị trói)
 */
export const HistoricalCharacter: React.FC<HistoricalCharacterProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  role,
  expression = 'determined',
  frame,
  isSpeaking = false,
  mouthOpen = 0,
  prop = 'none',
  actionPhase = 0,
  headTiltDeg = 0,
  bodyLeanDeg = 0,
  showShadow = true,
  seed = 0,
}) => {
  const breatheBody = Math.sin((frame + seed * 17) * 0.11) * 1.6;
  const breatheHead = Math.sin((frame + 2 + seed * 17) * 0.11) * 2.1;

  // 2-frame quantized speech lip-sync
  const qFrame = Math.floor(frame / 2);
  const mouthLevel = isSpeaking ? (mouthOpen > 0.44 ? 2 : mouthOpen > 0.16 ? 1 : qFrame % 3 === 0 ? 1 : 0) : 0;

  // Natural blinks suppressed during speech or shock
  const blinkCycle = (frame + seed * 29) % 98;
  const isBlinking = !isSpeaking && expression !== 'shocked' && blinkCycle >= 94;

  // Costume palette aligned with Sử Việt 60 Giây brand (đỏ sẫm, vàng, đen)
  const palette = {
    mascot: { coat: '#8E1B24', shade: '#661119', accent: '#F2C249', pants: '#231D2B' },
    tran_hung_dao: { coat: '#9E1F2A', shade: '#6E121B', accent: '#F2C249', pants: '#251C2B' },
    viet_soldier: { coat: '#73252C', shade: '#52181E', accent: '#D9A74A', pants: '#2C242B' },
    mongol_general: { coat: '#3E4252', shade: '#282A36', accent: '#B07D42', pants: '#23242E' },
  }[role];

  // Dynamic limb angles
  const malletSwing = prop === 'mallet' ? Math.sin(actionPhase) * 62 - 68 : 0;
  const oarSwing = prop === 'oar' ? Math.sin(actionPhase) * 24 - 38 : 0;

  const armBackAngle =
    prop === 'bound'
      ? 24
      : prop === 'mallet'
        ? malletSwing - 12
        : prop === 'scroll'
          ? -44
          : prop === 'bow'
            ? -86
            : prop === 'point_down'
              ? 22
              : -18;

  const armFrontAngle =
    prop === 'bound'
      ? -24
      : prop === 'point_down'
        ? -48 // points cleanly downward-forward!
        : prop === 'scroll'
          ? -62
          : prop === 'sword'
            ? -112 + Math.sin(frame * 0.15) * 4
            : prop === 'mallet'
              ? malletSwing
              : prop === 'oar'
                ? oarSwing
                : prop === 'bow'
                  ? -72
                  : 14;

  const shiverX = expression === 'nervous' || prop === 'bound' ? Math.sin(frame * 1.8 + seed) * 2.0 : 0;

  const renderFace = () => {
    const eyeY = -6;
    const eyeLX = -15;
    const eyeRX = 19;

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
      eyes = (
        <g>
          <ellipse cx={eyeLX} cy={eyeY} rx={4.6} ry={6.6} fill={INK} />
          <ellipse cx={eyeRX} cy={eyeY} rx={4.6} ry={6.6} fill={INK} />
        </g>
      );
    }

    let brows: React.ReactNode = null;
    if (expression === 'determined' || expression === 'shouting') {
      brows = (
        <g stroke={INK} strokeWidth={4.2} strokeLinecap="round">
          <line x1={eyeLX - 10} y1={eyeY - 19} x2={eyeLX + 8} y2={eyeY - 12} />
          <line x1={eyeRX - 8} y1={eyeY - 12} x2={eyeRX + 10} y2={eyeY - 19} />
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
    } else if (expression === 'smug') {
      brows = (
        <g stroke={INK} strokeWidth={3.6} strokeLinecap="round">
          <line x1={eyeLX - 8} y1={eyeY - 14} x2={eyeLX + 8} y2={eyeY - 13} />
          <path d={`M ${eyeRX - 8} ${eyeY - 16} Q ${eyeRX} ${eyeY - 23} ${eyeRX + 9} ${eyeY - 17}`} fill="none" />
        </g>
      );
    } else {
      brows = (
        <g stroke={INK} strokeWidth={3.6} strokeLinecap="round">
          <line x1={eyeLX - 9} y1={eyeY - 14} x2={eyeLX + 8} y2={eyeY - 14} />
          <line x1={eyeRX - 8} y1={eyeY - 14} x2={eyeRX + 9} y2={eyeY - 14} />
        </g>
      );
    }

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
      mouth = <ellipse cx={2} cy={mouthY + 3} rx={9} ry={5.5} fill="#562231" stroke={INK} strokeWidth={3.4} />;
    } else if (expression === 'shocked') {
      mouth = <ellipse cx={2} cy={mouthY + 5} rx={12} ry={15} fill="#4A1D2C" stroke={INK} strokeWidth={3.8} />;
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
    } else if (expression === 'happy') {
      mouth = (
        <path
          d={`M -13 ${mouthY - 1} Q 2 ${mouthY + 13} 17 ${mouthY - 2}`}
          fill="none"
          stroke={INK}
          strokeWidth={3.8}
          strokeLinecap="round"
        />
      );
    } else if (expression === 'smug') {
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
      mouth = <line x1={-10} y1={mouthY + 2} x2={14} y2={mouthY + 1} stroke={INK} strokeWidth={3.8} strokeLinecap="round" />;
    }

    // Distinguished beard/mustache for Trần Hưng Đạo & Mongol General
    const beard =
      role === 'tran_hung_dao' ? (
        <g>
          <path
            d={`M 2 ${mouthY - 6} Q -10 ${mouthY - 10} -22 ${mouthY + 2} Q -10 ${mouthY - 1} 2 ${mouthY - 2} Q 14 ${mouthY - 1} 26 ${mouthY + 2} Q 14 ${mouthY - 10} 2 ${mouthY - 6} Z`}
            fill="#2B2330"
            stroke={INK}
            strokeWidth={2.4}
          />
          <path d={`M -6 ${mouthY + 18} Q 2 ${mouthY + 38} 10 ${mouthY + 18} Z`} fill="#2B2330" stroke={INK} strokeWidth={2.4} />
        </g>
      ) : role === 'mongol_general' ? (
        <g>
          <path
            d={`M 2 ${mouthY - 5} C -12 ${mouthY - 10}, -24 ${mouthY + 8}, -22 ${mouthY + 20} C -16 ${mouthY + 10}, -8 ${mouthY + 2}, 2 ${mouthY - 1} C 12 ${mouthY + 2}, 20 ${mouthY + 10}, 26 ${mouthY + 20} C 28 ${mouthY + 8}, 16 ${mouthY - 10}, 2 ${mouthY - 5} Z`}
            fill="#27242E"
            stroke={INK}
            strokeWidth={2.4}
          />
        </g>
      ) : null;

    const sweatY = (frame * 1.4 + seed * 11) % 34;
    const sweat =
      expression === 'nervous' || prop === 'bound' ? (
        <g transform={`translate(-40, ${-24 + sweatY * 0.55})`} opacity={1 - sweatY / 36}>
          <path d="M 0 0 C 5 8, 7 14, 0 18 C -7 14, -5 8, 0 0 Z" fill="#69C8FF" stroke={INK} strokeWidth={2.6} />
        </g>
      ) : null;

    return (
      <g>
        {eyes}
        {brows}
        {mouth}
        {beard}
        {sweat}
      </g>
    );
  };

  const renderHeadgear = () => {
    if (role === 'mascot' || role === 'viet_soldier') {
      // Iconic Vietnamese Nón Lá (conical woven palm hat with crimson ribbon!)
      return (
        <g transform="translate(0, -40)">
          {/* Chin strap */}
          <path d="M -32 8 Q 0 58 32 8" fill="none" stroke="#B5232E" strokeWidth={3.2} opacity={0.85} />
          {/* Conical hat body */}
          <path
            d="M -78 10 L 0 -54 L 78 10 Q 0 22 -78 10 Z"
            fill="#F2D184"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Shadow half */}
          <path d="M -78 10 L 0 -54 L -8 15 Q -44 16 -78 10 Z" fill="#D4AB57" />
          {/* Woven bamboo rings */}
          <path d="M -52 -12 Q 0 -3 52 -12" fill="none" stroke="#8C6726" strokeWidth={2.2} opacity={0.65} />
          <path d="M -28 -32 Q 0 -26 28 -32" fill="none" stroke="#8C6726" strokeWidth={2.2} opacity={0.65} />
          {/* Re-stroke crisp comic outline */}
          <path
            d="M -78 10 L 0 -54 L 78 10 Q 0 22 -78 10 Z"
            fill="none"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Crimson silk band for the channel mascot */}
          {role === 'mascot' && (
            <path d="M -42 -20 Q 0 -12 42 -20" fill="none" stroke="#B5232E" strokeWidth={5.5} strokeLinecap="round" />
          )}
        </g>
      );
    }

    if (role === 'tran_hung_dao') {
      // Trần Dynasty Supreme Commander Golden Helmet / War Crown (Mũ trụ vàng-đỏ)
      return (
        <g transform="translate(0, -44)">
          <path
            d="M -42 12 C -46 -26, -24 -48, 0 -50 C 24 -48, 46 -26, 42 12 Z"
            fill="#F2C249"
            stroke={INK}
            strokeWidth={4.4}
            strokeLinejoin="round"
          />
          {/* Crimson brow band + central dragon jewel */}
          <path d="M -42 4 Q 0 14 42 4 L 40 16 Q 0 24 -40 16 Z" fill="#9E1F2A" stroke={INK} strokeWidth={3.6} />
          <circle cx={0} cy={8} r={8.5} fill="#FFE270" stroke={INK} strokeWidth={3} />
          {/* Top spike & flowing crimson plume */}
          <path d="M -6 -49 L 0 -72 L 6 -49 Z" fill="#F2C249" stroke={INK} strokeWidth={3.2} />
          <path
            d={`M 0 -66 C 22 -84, 52 -66, ${58 + Math.sin(frame * 0.25) * 6} -36 C 36 -48, 18 -46, 2 -54 Z`}
            fill="#C92632"
            stroke={INK}
            strokeWidth={3.2}
          />
        </g>
      );
    }

    // Mongol General Ô Mã Nhi iron spiked fur helmet
    return (
      <g transform="translate(0, -44)">
        {/* Neck/ear iron flaps */}
        <path d="M -44 6 L -54 34 L -34 32 L -34 8 Z" fill="#474B5E" stroke={INK} strokeWidth={3.5} />
        <path d="M 44 6 L 54 34 L 34 32 L 34 8 Z" fill="#474B5E" stroke={INK} strokeWidth={3.5} />
        {/* Iron dome */}
        <path
          d="M -44 10 C -44 -28, -20 -46, 0 -52 C 20 -46, 44 -28, 44 10 Z"
          fill="#555B70"
          stroke={INK}
          strokeWidth={4.4}
        />
        {/* Fur rim */}
        <rect x={-48} y={0} width={96} height={16} rx={8} fill="#7B624B" stroke={INK} strokeWidth={3.8} />
        {/* Top iron spike & horsehair tuft */}
        <path d="M -5 -50 L 0 -76 L 5 -50 Z" fill="#C4CADB" stroke={INK} strokeWidth={3} />
        <path d="M -3 -66 Q -18 -76 -16 -52 Q -8 -58 -2 -60 Z" fill="#9E2B36" stroke={INK} strokeWidth={2.5} />
      </g>
    );
  };

  const renderFrontHandProp = () => {
    switch (prop) {
      case 'scroll':
        // Opened golden-cream Vietnamese history scroll ("Cuộn sách sử")
        return (
          <g transform="translate(10, -8) rotate(62)">
            <rect x={-26} y={-24} width={52} height={44} rx={4} fill="#FFF4D4" stroke={INK} strokeWidth={3.4} />
            {/* Wooden scroll rollers top & bottom */}
            <rect x={-32} y={-29} width={64} height={9} rx={4} fill="#8E1B24" stroke={INK} strokeWidth={3} />
            <rect x={-32} y={16} width={64} height={9} rx={4} fill="#8E1B24" stroke={INK} strokeWidth={3} />
            {/* Gold calligraphy lines */}
            <line x1={-16} y1={-10} x2={16} y2={-10} stroke="#8E1B24" strokeWidth={3} strokeLinecap="round" />
            <line x1={-16} y1={0} x2={12} y2={0} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            <line x1={-16} y1={9} x2={14} y2={9} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      case 'point_down':
        // Expressive pointing comic hand aimed down toward river trap!
        return (
          <g transform="translate(8, 12) rotate(36)">
            <path
              d="M -6 -8 L 28 -4 C 35 -3, 35 6, 27 7 L 6 8 L 4 15 L -10 12 Z"
              fill={HEAD_FILL}
              stroke={INK}
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          </g>
        );
      case 'sword':
        return (
          <g transform="translate(4, -6) rotate(112)">
            <rect x={-6} y={-10} width={12} height={24} rx={3} fill="#8E1B24" stroke={INK} strokeWidth={3} />
            <rect x={-18} y={-16} width={36} height={9} rx={3} fill="#F2C249" stroke={INK} strokeWidth={3} />
            <path d="M -7 -16 L -5 -120 L 0 -138 L 5 -120 L 7 -16 Z" fill="#E2E8F0" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
          </g>
        );
      case 'mallet':
        return (
          <g transform="translate(4, -6) rotate(90)">
            <rect x={-5} y={-78} width={10} height={92} rx={4} fill="#8C5332" stroke={INK} strokeWidth={3.2} />
            <rect x={-26} y={-98} width={52} height={30} rx={7} fill="#6E3D22" stroke={INK} strokeWidth={3.8} />
            <line x1={-10} y1={-98} x2={-10} y2={-68} stroke="#472615" strokeWidth={3} />
            <line x1={10} y1={-98} x2={10} y2={-68} stroke="#472615" strokeWidth={3} />
          </g>
        );
      case 'oar':
        return (
          <g transform="translate(4, 2) rotate(32)">
            <rect x={-4} y={-30} width={8} height={125} rx={3} fill="#8C5332" stroke={INK} strokeWidth={3} />
            <path d="M -12 85 L 12 85 L 16 125 Q 0 135 -16 125 Z" fill="#A6673F" stroke={INK} strokeWidth={3.2} />
          </g>
        );
      case 'bow':
        return (
          <g transform="translate(10, -4) rotate(72)">
            <path d="M 0 -52 Q 36 0 0 52" fill="none" stroke="#8C5332" strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={-50} x2={0} y2={50} stroke="#E2D6C0" strokeWidth={2.5} />
            {/* Flaming arrow nocked */}
            <line x1={-12} y1={0} x2={44} y2={0} stroke={INK} strokeWidth={3.6} />
            <circle cx={46} cy={0} r={9} fill="#FF6B2B" stroke={INK} strokeWidth={2.5} />
            <circle cx={48} cy={0} r={4.5} fill="#FFE44D" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <g transform={`translate(${x + shiverX}, ${y}) scale(${scale * facing}, ${scale})`}>
      {showShadow && <ellipse cx={0} cy={4} rx={44} ry={12} fill="rgba(28, 20, 34, 0.30)" />}

      <g transform={`translate(0, ${breatheBody}) rotate(${bodyLeanDeg})`}>
        {/* Flowing crimson cape behind Trần Hưng Đạo */}
        {role === 'tran_hung_dao' && (
          <path
            d={`M -26 -166 Q -62 -118 ${-72 + Math.sin(frame * 0.22) * 8} -52 L -18 -64 L 18 -166 Z`}
            fill="#7D141D"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        )}

        {/* Legs */}
        <g transform="translate(-12, -92) rotate(-5)">
          <line x1={0} y1={0} x2={0} y2={84} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={84} stroke={palette.pants} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={8} cy={86} rx={15} ry={8} fill={INK} />
        </g>
        <g transform="translate(12, -92) rotate(5)">
          <line x1={0} y1={0} x2={0} y2={84} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={84} stroke={palette.pants} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={8} cy={86} rx={15} ry={8} fill={INK} />
        </g>

        {/* Back arm */}
        <g transform={`translate(-22, -162) rotate(${armBackAngle})`}>
          <line x1={0} y1={0} x2={0} y2={62} stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
          <circle cx={0} cy={64} r={7.5} fill={HEAD_FILL} stroke={INK} strokeWidth={3.4} />
        </g>

        {/* Torso / Vietnamese Historical Tunic or Armor */}
        <g>
          <path
            d="M -29 -172 Q 0 -180 29 -172 L 38 -88 Q 0 -80 -38 -88 Z"
            fill={palette.coat}
            stroke={INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />
          <path d="M -29 -172 L -10 -174 L -14 -86 L -38 -88 Z" fill={palette.shade} />
          <path
            d="M -29 -172 Q 0 -180 29 -172 L 38 -88 Q 0 -80 -38 -88 Z"
            fill="none"
            stroke={INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />

          {/* Áo giao lĩnh diagonal collar or Trần Armor Gold Emblem */}
          {role === 'tran_hung_dao' ? (
            <>
              <circle cx={2} cy={-136} r={16} fill="#F2C249" stroke={INK} strokeWidth={3.2} />
              <circle cx={2} cy={-136} r={7} fill="#B5232E" />
              <ellipse cx={-30} cy={-166} rx={13} ry={8} fill="#F2C249" stroke={INK} strokeWidth={3.2} />
              <ellipse cx={30} cy={-166} rx={13} ry={8} fill="#F2C249" stroke={INK} strokeWidth={3.2} />
            </>
          ) : (
            <path d="M -20 -171 L 18 -118" stroke={palette.accent} strokeWidth={7} strokeLinecap="round" />
          )}

          {/* Waist belt */}
          <rect x={-36} y={-105} width={72} height={11} rx={3} fill={INK} />
          <rect x={-9} y={-106} width={18} height={13} rx={2} fill={palette.accent} stroke={INK} strokeWidth={2.5} />

          {/* Capture rope coiled around Ô Mã Nhi when bound */}
          {prop === 'bound' && (
            <g stroke="#D9A85B" strokeWidth={7} strokeLinecap="round">
              <line x1={-36} y1={-146} x2={36} y2={-142} />
              <line x1={-38} y1={-128} x2={38} y2={-124} />
              <line x1={-38} y1={-112} x2={38} y2={-108} />
            </g>
          )}
        </g>

        {/* Front arm + prop */}
        <g transform={`translate(22, -162) rotate(${armFrontAngle})`}>
          <line x1={0} y1={0} x2={0} y2={62} stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
          <g transform="translate(0, 64)">
            {renderFrontHandProp()}
            {prop !== 'point_down' && <circle cx={0} cy={0} r={7.5} fill={HEAD_FILL} stroke={INK} strokeWidth={3.4} />}
          </g>
        </g>

        {/* Signature Bean-Head (2-frame anticipation lead) */}
        <g transform={`translate(0, ${-226 + (breatheHead - breatheBody)}) rotate(${headTiltDeg})`}>
          <path
            d="M -48 -8 C -50 -44, -24 -56, 2 -55 C 30 -54, 52 -38, 49 -4 C 47 26, 28 45, 0 46 C -28 47, -46 28, -48 -8 Z"
            fill={HEAD_FILL}
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <path
            d="M -46 -6 C -47 24, -26 43, 0 43 C 14 43, 25 38, 33 30 C 14 35, -18 33, -30 8 C -36 -4, -36 -26, -26 -44 C -40 -36, -46 -22, -46 -6 Z"
            fill={HEAD_SHADE}
          />
          <path
            d="M -48 -8 C -50 -44, -24 -56, 2 -55 C 30 -54, 52 -38, 49 -4 C 47 26, 28 45, 0 46 C -28 47, -46 28, -48 -8 Z"
            fill="none"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          {renderFace()}
          {renderHeadgear()}
        </g>
      </g>
    </g>
  );
};
