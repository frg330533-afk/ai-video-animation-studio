import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Character2D, Expression, PropType, Role } from './Character2D';
import { INK, ShockLines } from './ComicFX';
import { LightingMode, SkyAndAlps, VaduzCastle } from './WorldLayers';

export type RicksClipsThumbnailProps = {
  variant?: '16x9' | '9x16';
  headlineTop?: string;
  headlineHighlight?: string;
  badgeText?: string;
  lighting?: LightingMode;
  heroRole?: Role;
  heroExpression?: Expression;
  heroProp?: PropType;
  sidekickRole?: Role;
  sidekickExpression?: Expression;
  sidekickProp?: PropType;
  pointerLabel?: string;
};

/**
 * High-CTR Rick's Clips 2D Code-Rendered Thumbnail (1280x720 16:9 & 1080x1920 9:16).
 * Uses the exact same vector 2D puppet rig and comic world as the video!
 */
export const RicksClipsThumbnail: React.FC<RicksClipsThumbnailProps> = ({
  variant = '16x9',
  headlineTop = 'ĐI 80 NGƯỜI',
  headlineHighlight = 'VỀ 81?!',
  badgeText = 'CHUYỆN CÓ THẬT',
  lighting = 'golden',
  heroRole = 'commander',
  heroExpression = 'shocked',
  heroProp = 'clipboard',
  sidekickRole = 'austrian',
  sidekickExpression = 'awkward',
  sidekickProp = 'wave',
  pointerLabel = '+1 AI ĐÂY?!',
}) => {
  const isWide = variant === '16x9';
  const W = isWide ? 1280 : 1080;
  const H = isWide ? 720 : 1920;

  return (
    <AbsoluteFill style={{ backgroundColor: '#141B33', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {isWide ? (
          <>
            {/* 16:9 Scaled Alpine Golden Backdrop */}
            <g transform="translate(0, -600) scale(1.18, 0.92)">
              <SkyAndAlps mode={lighting} frame={12} parallaxX={20} blurFar={2.2} />
            </g>
            <VaduzCastle x={640} y={660} scale={0.96} frame={10} festive />
            <rect x={-40} y={630} width={1360} height={140} fill="#B7AEBD" stroke={INK} strokeWidth={5} />

            {/* High-impact radial comic shock burst behind twist side */}
            <ShockLines cx={1020} cy={410} frame={1} color="#FF4D5A" opacity={0.42} />

            {/* Left side: Oversized shocked Hero Commander */}
            <Character2D
              x={205}
              y={712}
              scale={1.76}
              facing={1}
              role={heroRole}
              expression={heroExpression}
              frame={10}
              prop={heroProp}
              headTiltDeg={-7}
              showShadow={false}
              seed={1}
            />

            {/* Right side: Smiling outsider sidekick */}
            <Character2D
              x={1065}
              y={712}
              scale={1.68}
              facing={-1}
              role={sidekickRole}
              expression={sidekickExpression}
              frame={12}
              prop={sidekickProp}
              headTiltDeg={6}
              showShadow={false}
              seed={2}
            />

            {/* Top Center Pill Badge (generous padding for long Vietnamese text) */}
            <g transform="translate(595, 76) rotate(-1.5)">
              <rect x={-255 + 6} y={-34 + 6} width={510} height={68} rx={18} fill={INK} />
              <rect x={-255} y={-34} width={510} height={68} rx={18} fill="#FFE44D" stroke={INK} strokeWidth={5} />
              <text x={0} y={13} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={32} fill={INK}>
                {badgeText}
              </text>
            </g>

            {/* Giant High-CTR Center Headline with generous Vietnamese diacritic line-height */}
            <g transform="translate(625, 224) rotate(-2)">
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={72}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={18}
                paintOrder="stroke fill"
              >
                {headlineTop}
              </text>
              <text
                x={0}
                y={144}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={120}
                fill="#FFE44D"
                stroke={INK}
                strokeWidth={22}
                paintOrder="stroke fill"
              >
                {headlineHighlight}
              </text>
            </g>

            {/* Pointer comic arrow badge aimed squarely at sidekick */}
            <g transform="translate(1060, 118) rotate(4)">
              <rect x={-148 + 6} y={-36 + 6} width={296} height={72} rx={18} fill={INK} />
              <rect x={-148} y={-36} width={296} height={72} rx={18} fill="#FF4D5A" stroke={INK} strokeWidth={5} />
              <text x={0} y={12} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={35} fill="#FFFFFF">
                {pointerLabel}
              </text>
              <polygon points="-16,36 16,36 0,70" fill="#FF4D5A" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            </g>
          </>
        ) : (
          <>
            {/* 9:16 Vertical Shorts Cover (1080x1920) */}
            <SkyAndAlps mode={lighting} frame={12} parallaxX={15} blurFar={2.0} />
            <VaduzCastle x={540} y={1340} scale={1.15} frame={10} festive />
            <rect x={-60} y={1325} width={1200} height={660} fill="#B7AEBD" stroke={INK} strokeWidth={5} />

            {/* Radial comic shock burst */}
            <ShockLines cx={540} cy={1040} frame={1} color="#FF4D5A" opacity={0.44} />

            {/* Top Safe-Zone Badge (generous padding) */}
            <g transform="translate(540, 225) rotate(-1.5)">
              <rect x={-295 + 7} y={-38 + 7} width={590} height={76} rx={20} fill={INK} />
              <rect x={-295} y={-38} width={590} height={76} rx={20} fill="#FFE44D" stroke={INK} strokeWidth={5.5} />
              <text x={0} y={14} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={36} fill={INK}>
                {badgeText}
              </text>
            </g>

            {/* Giant Bold Headline in Upper Third with generous diacritic spacing */}
            <g transform="translate(540, 420) rotate(-2)">
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={92}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={22}
                paintOrder="stroke fill"
              >
                {headlineTop}
              </text>
              <text
                x={0}
                y={192}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={160}
                fill="#FFE44D"
                stroke={INK}
                strokeWidth={26}
                paintOrder="stroke fill"
              >
                {headlineHighlight}
              </text>
            </g>

            {/* Expressive Duo in Center Stage */}
            <Character2D
              x={305}
              y={1495}
              scale={1.8}
              facing={1}
              role={heroRole}
              expression={heroExpression}
              frame={10}
              prop={heroProp}
              headTiltDeg={-8}
              seed={1}
            />
            <Character2D
              x={775}
              y={1495}
              scale={1.72}
              facing={-1}
              role={sidekickRole}
              expression={sidekickExpression}
              frame={12}
              prop={sidekickProp}
              headTiltDeg={6}
              seed={2}
            />

            {/* Pointer Tag above Outsider */}
            <g transform="translate(775, 845) rotate(4)">
              <rect x={-160 + 7} y={-40 + 7} width={320} height={80} rx={20} fill={INK} />
              <rect x={-160} y={-40} width={320} height={80} rx={20} fill="#FF4D5A" stroke={INK} strokeWidth={5.5} />
              <text x={0} y={14} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={38} fill="#FFFFFF">
                {pointerLabel}
              </text>
              <polygon points="-18,40 18,40 0,78" fill="#FF4D5A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          </>
        )}
      </svg>

      {/* Subtle comic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(20, 14, 34, 0.38) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
