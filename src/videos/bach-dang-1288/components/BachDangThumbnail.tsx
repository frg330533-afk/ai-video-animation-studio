import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ShockLines } from './ComicFX';
import { BachDangBackdrop, MongolWarship, RiverCrossSection } from './BachDangWorld';
import { HistoricalCharacter, INK } from './HistoricalCast';

export type BachDangThumbProps = {
  variant?: '16x9' | '9x16';
};

/**
 * Exact High-CTR Thumbnail for "Sử Việt 60 Giây — Video 2.1: Bạch Đằng 1288":
 * - Thuyền lớn Nguyên Mông bị cọc nhọn xuyên đáy giữa sông lúc hoàng hôn
 * - Stickman Trần Hưng Đạo mặc giáp đỏ sẫm-vàng chỉ xuống nước
 * - Chữ lớn "BẪY DƯỚI NƯỚC" + mũi tên đỏ cong chỉ thẳng xuống bãi cọc xuyên đáy thuyền!
 */
export const BachDangThumbnail: React.FC<BachDangThumbProps> = ({ variant = '16x9' }) => {
  const isWide = variant === '16x9';
  const W = isWide ? 1280 : 1080;
  const H = isWide ? 720 : 1920;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1C1422', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {isWide ? (
          <>
            {/* 16:9 Sunset River Backdrop */}
            <g transform="translate(0, -560) scale(1.18, 0.90)">
              <BachDangBackdrop mode="sunset" frame={10} parallaxX={0} />
            </g>

            {/* Radial fiery shock burst behind the impaled warship */}
            <ShockLines cx={780} cy={410} frame={1} color="#FFE066" opacity={0.3} />

            {/* River Cross-Section showing Iron-Tipped Stakes PIERCING right through bottom of hull! */}
            <RiverCrossSection
              waterY={492}
              bedY={665}
              frame={10}
              mode="sunset"
              waterOpacity={0.62}
              stakes={[
                { x: 645, h: 215, tilt: -5, glow: true },
                { x: 755, h: 240, tilt: -2, glow: true },
                { x: 865, h: 230, tilt: 3, glow: true },
                { x: 980, h: 205, tilt: 6, glow: false },
              ]}
            >
              <MongolWarship x={790} y={455} scale={0.96} tiltDeg={-15} frame={12} isImpaled onFire />
            </RiverCrossSection>

            {/* Left Foreground: Stickman Trần Hưng Đạo pointing decisively down at the underwater stakes! */}
            <path d="M -40 580 L 340 580 L 420 760 L -40 760 Z" fill="#3B2922" stroke={INK} strokeWidth={5} />
            <HistoricalCharacter
              x={210}
              y={695}
              scale={1.58}
              facing={1}
              role="tran_hung_dao"
              expression="determined"
              frame={10}
              prop="point_down"
              headTiltDeg={-4}
              showShadow={false}
              seed={1}
            />

            {/* Channel Brand Badge Top-Left */}
            <g transform="translate(260, 62) rotate(-1.5)">
              <rect x={-215 + 6} y={-28 + 6} width={430} height={56} rx={15} fill={INK} />
              <rect x={-215} y={-28} width={430} height={56} rx={15} fill="#8E1B24" stroke="#F2C249" strokeWidth={4.5} />
              <text x={0} y={10} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={27} fill="#FFE066">
                SỬ VIỆT 60 GIÂY · 1288
              </text>
            </g>

            {/* Giant Bold Headline: "BẪY DƯỚI NƯỚC" */}
            <g transform="translate(525, 196) rotate(-2.5)">
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={88}
                fill="#FFE066"
                stroke={INK}
                strokeWidth={22}
                paintOrder="stroke fill"
              >
                BẪY DƯỚI NƯỚC
              </text>
            </g>

            {/* Bold Curved Bright Red Arrow pointing straight down to the stakes piercing the ship! */}
            <g>
              <path
                d="M 430 278 Q 520 430 658 515"
                fill="none"
                stroke={INK}
                strokeWidth={34}
                strokeLinecap="round"
              />
              <path
                d="M 430 278 Q 520 430 658 515"
                fill="none"
                stroke="#E6242F"
                strokeWidth={20}
                strokeLinecap="round"
              />
              <polygon
                points="688,530 618,546 648,476"
                fill="#E6242F"
                stroke={INK}
                strokeWidth={6}
                strokeLinejoin="round"
              />
            </g>
          </>
        ) : (
          <>
            {/* 9:16 Vertical Shorts Cover (1080x1920) */}
            <BachDangBackdrop mode="sunset" frame={10} parallaxX={0} />
            <ShockLines cx={650} cy={1040} frame={1} color="#FFE066" opacity={0.3} />

            {/* River Cross-Section with Impaled Mongol Warship mid-river */}
            <RiverCrossSection
              waterY={1225}
              bedY={1525}
              frame={10}
              mode="sunset"
              waterOpacity={0.62}
              stakes={[
                { x: 475, h: 320, tilt: -5, glow: true },
                { x: 615, h: 350, tilt: -1, glow: true },
                { x: 750, h: 335, tilt: 3, glow: true },
                { x: 885, h: 305, tilt: 6, glow: false },
              ]}
            >
              <MongolWarship x={680} y={1168} scale={1.12} tiltDeg={-16} frame={12} isImpaled onFire />
            </RiverCrossSection>

            {/* Left Foreground Ledge: Stickman Trần Hưng Đạo pointing straight down toward the water! */}
            <path d="M -40 1320 L 340 1320 L 420 1920 L -40 1920 Z" fill="#3B2922" stroke={INK} strokeWidth={5} />
            <HistoricalCharacter
              x={205}
              y={1495}
              scale={1.68}
              facing={1}
              role="tran_hung_dao"
              expression="determined"
              frame={10}
              prop="point_down"
              headTiltDeg={-5}
              seed={1}
            />

            {/* Channel Brand Pill */}
            <g transform="translate(540, 210) rotate(-1.5)">
              <rect x={-370 + 7} y={-38 + 7} width={740} height={76} rx={20} fill={INK} />
              <rect x={-370} y={-38} width={740} height={76} rx={20} fill="#8E1B24" stroke="#F2C249" strokeWidth={5.5} />
              <text x={0} y={13} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={32} fill="#FFE066">
                SỬ VIỆT 60 GIÂY · BẠCH ĐẰNG 1288
              </text>
            </g>

            {/* Giant Bold Headline: "BẪY DƯỚI NƯỚC" */}
            <g transform="translate(540, 415) rotate(-2.5)">
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={126}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth={24}
                paintOrder="stroke fill"
              >
                BẪY
              </text>
              <text
                x={0}
                y={165}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={132}
                fill="#FFE066"
                stroke={INK}
                strokeWidth={26}
                paintOrder="stroke fill"
              >
                DƯỚI NƯỚC
              </text>
            </g>

            {/* Bold Curved Bright Red Arrow pointing down from headline/hand right onto the stakes! */}
            <g>
              <path
                d="M 380 715 Q 430 1050 565 1275"
                fill="none"
                stroke={INK}
                strokeWidth={42}
                strokeLinecap="round"
              />
              <path
                d="M 380 715 Q 430 1050 565 1275"
                fill="none"
                stroke="#E6242F"
                strokeWidth={26}
                strokeLinecap="round"
              />
              <polygon
                points="595,1318 515,1296 588,1235"
                fill="#E6242F"
                stroke={INK}
                strokeWidth={7}
                strokeLinejoin="round"
              />
            </g>
          </>
        )}
      </svg>

      {/* Subtle warm-crimson cinema edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(22, 12, 26, 0.42) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
