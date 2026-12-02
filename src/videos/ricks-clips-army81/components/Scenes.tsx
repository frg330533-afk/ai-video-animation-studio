import React from 'react';
import { interpolate, spring } from 'remotion';
import { Character2D } from './Character2D';
import { ComicCampfire, ComicGround, ComicPineTree, SkyAndAlps, VaduzCastle } from './WorldLayers';

const INK = '#1E1528';

export interface SceneCommonProps {
  frame: number;
  fps: number;
  timeSec: number;
  sceneStart: number;
  sceneEnd: number;
  mouthOpen: number;
  cues: {
    t80Hook: number;
    t81Hook: number;
    tCannon: number;
    tWine: number;
    t79: number;
    t80Count: number;
    t81Boom: number;
    tAustrian: number;
    tStamp: number;
  };
}

/** Quintic smootherstep for buttery Rick's Clips studio dolly glides */
function smootherstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Camera transform wrapper around 1080x1920 SVG stage */
const CameraRig: React.FC<{
  zoom: number;
  panX: number;
  panY: number;
  tiltDeg?: number;
  shakeAmp?: number;
  frame: number;
  children: React.ReactNode;
}> = ({ zoom, panX, panY, tiltDeg = 0, shakeAmp = 0, frame, children }) => {
  const sx = shakeAmp > 0.1 ? Math.sin(frame * 3.7) * shakeAmp : 0;
  const sy = shakeAmp > 0.1 ? Math.cos(frame * 4.3) * shakeAmp * 0.8 : 0;
  return (
    <g
      transform={`translate(${540 + sx}, ${960 + sy}) rotate(${tiltDeg}) scale(${zoom}) translate(${-540 - panX}, ${-960 - panY})`}
    >
      {children}
    </g>
  );
};

/** Bold hand-drawn comic badge / callout number */
const ComicBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  subtext?: string;
  bg?: string;
  color?: string;
  scale?: number;
  rotate?: number;
}> = ({ x, y, text, subtext, bg = '#FFE44D', color = INK, scale = 1, rotate = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
    {/* Hard comic offset shadow */}
    <rect x={-122 + 8} y={-62 + 8} width={244} height={subtext ? 142 : 114} rx={24} fill={INK} />
    <rect x={-122} y={-62} width={244} height={subtext ? 142 : 114} rx={24} fill={bg} stroke={INK} strokeWidth={6} />
    <text
      x={0}
      y={subtext ? 8 : 22}
      textAnchor="middle"
      fontFamily="BeVietnamPro, sans-serif"
      fontWeight={900}
      fontSize={76}
      fill={color}
      stroke={color === '#FFFFFF' ? INK : 'none'}
      strokeWidth={color === '#FFFFFF' ? 10 : 0}
      paintOrder="stroke fill"
    >
      {text}
    </text>
    {subtext && (
      <text
        x={0}
        y={58}
        textAnchor="middle"
        fontFamily="BeVietnamPro, sans-serif"
        fontWeight={800}
        fontSize={27}
        fill={color === '#FFFFFF' ? '#FFE44D' : '#4A3142'}
      >
        {subtext}
      </text>
    )}
  </g>
);

/** Radial comic shock burst lines behind dramatic twists */
const ShockLines: React.FC<{ cx: number; cy: number; frame: number; color?: string; opacity?: number }> = ({
  cx,
  cy,
  frame,
  color = '#FFE44D',
  opacity = 0.85,
}) => {
  const rot = (frame % 4) * 3.5;
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rot})`} opacity={opacity}>
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * 360;
        const inner = i % 2 === 0 ? 185 : 230;
        return (
          <polygon
            key={i}
            points={`${inner},-10 680,-24 680,24 ${inner},10`}
            fill={color}
            stroke={INK}
            strokeWidth={3}
            transform={`rotate(${angle})`}
          />
        );
      })}
    </g>
  );
};

// ============================================================================
// SCENE 1: HOOK (Golden Alpine Pass → Shocking 80 -> 81?! Counter Flip)
// ============================================================================
export const HookScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const hit80 = timeSec >= cues.t80Hook;
  const hit81 = timeSec >= cues.t81Hook;

  // Smooth studio dolly: wide pass -> glides to close-up on commander when 81 hits!
  const glideToTwist = smootherstep((timeSec - (cues.t81Hook - 0.55)) / 0.72);
  const steadyDrift = localT * 0.022;
  const zoom = 1.0 + steadyDrift + glideToTwist * 0.36;
  const panX = glideToTwist * 110;
  const panY = glideToTwist * -18;
  const tilt = glideToTwist * -3.5;

  const shake = hit81 ? Math.max(0, 1 - (timeSec - cues.t81Hook) / 0.42) * 18 : 0;

  const pop80 = hit80
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.t80Hook) * fps)), fps, config: { damping: 11, stiffness: 210 } })
    : 0;
  const pop81 = hit81
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.t81Hook) * fps)), fps, config: { damping: 10, stiffness: 240 } })
    : 0;

  // Soldiers marching left-to-right across mountain pass
  const marchOffset = localT * 72;

  return (
    <CameraRig zoom={zoom} panX={panX} panY={panY} tiltDeg={tilt} shakeAmp={shake} frame={frame}>
      <SkyAndAlps mode="golden" frame={frame} parallaxX={localT * 35 + glideToTwist * 90} blurFar={glideToTwist * 4.5} />

      {/* Midground pine silhouettes */}
      <ComicPineTree x={115} y={1255} scale={1.05} />
      <ComicPineTree x={965} y={1270} scale={1.18} />
      <ComicGround y={1255} variant="trail" parallaxX={marchOffset} />

      {/* Dramatic shock burst right when 81?! hits */}
      {hit81 && <ShockLines cx={680} cy={880} frame={frame} color="#FF5C4D" opacity={0.42 * pop81} />}

      {/* Background marching soldiers */}
      {!hit81 &&
        [0, 1, 2, 3].map((i) => {
          const sx = 140 + i * 165 + (marchOffset % 140) - 70;
          return (
            <Character2D
              key={i}
              x={sx}
              y={1282 + (i % 2) * 16}
              scale={0.86}
              facing={1}
              role="soldier"
              expression="deadpan"
              frame={frame}
              isWalking
              walkPhase={frame * 0.25 + i * 0.7}
              prop="rifle"
              seed={i + 1}
            />
          );
        })}

      {/* Hero Commander in foreground right */}
      <Character2D
        x={680}
        y={1325}
        scale={1.36}
        facing={hit81 ? -1 : 1}
        role="commander"
        expression={hit81 ? 'shocked' : 'deadpan'}
        frame={frame}
        isWalking={!hit81}
        walkPhase={frame * 0.25}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop={hit81 ? 'clipboard' : 'rifle'}
        headTiltDeg={hit81 ? -8 : 0}
        seed={9}
      />

      {/* Year & Counter Callouts */}
      {!hit81 && (
        <g transform={`translate(230, 315) rotate(-4) scale(${spring({ frame, fps, config: { damping: 14, stiffness: 150 } })})`}>
          <rect x={-136} y={-40} width={272} height={80} rx={18} fill="#FFF7E2" stroke={INK} strokeWidth={5} />
          <text
            x={0}
            y={16}
            textAnchor="middle"
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={900}
            fontSize={46}
            fill={INK}
          >
            NĂM 1866
          </text>
        </g>
      )}

      {hit80 && !hit81 && (
        <ComicBadge x={360} y={550} text="80" subtext="LÍNH RA TRẬN" bg="#FFE44D" scale={pop80 * 1.05} rotate={-4} />
      )}
      {hit81 && (
        <ComicBadge
          x={645}
          y={585}
          text="81?!"
          subtext="LÚC TRỞ VỀ"
          bg="#FF4D5A"
          color="#FFFFFF"
          scale={pop81 * 1.08}
          rotate={4}
        />
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 2: SETTING (Sunny Vaduz Castle Gate + Marching Liechtenstein Column)
// ============================================================================
export const SettingScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));

  // Smooth lateral tracking glide following the marching army
  const track = smootherstep(localT / 6.4);
  const zoom = 1.02 + track * 0.14;
  const panX = interpolate(track, [0, 1], [-80, 120]);
  const panY = interpolate(track, [0, 1], [-20, 22]);

  const cardPop = spring({ frame: localF, fps, config: { damping: 13, stiffness: 170 } });

  return (
    <CameraRig zoom={zoom} panX={panX} panY={panY} frame={frame}>
      <SkyAndAlps mode="day" frame={frame} parallaxX={track * 160} blurFar={1.2} />
      <VaduzCastle x={360 - track * 60} y={1230} scale={1.12} frame={frame} />
      <ComicPineTree x={895 - track * 45} y={1245} scale={1.12} />
      <ComicPineTree x={1020 - track * 45} y={1255} scale={0.9} />
      <ComicGround y={1230} variant="cobble" parallaxX={localT * 115} />

      {/* Marching column of 5 soldiers + Commander leading */}
      {[0, 1, 2, 3, 4].map((i) => {
        const baseX = -110 + i * 185 + localT * 78;
        const stepDust = Math.abs(Math.sin(frame * 0.27 + i * 0.85));
        return (
          <g key={i}>
            {/* Puff of marching boot dust */}
            <circle
              cx={baseX - 28}
              cy={1315}
              r={10 + stepDust * 12}
              fill="#EFE7D8"
              stroke={INK}
              strokeWidth={2.5}
              opacity={stepDust * 0.65}
            />
            <Character2D
              x={baseX}
              y={1312 + (i % 2) * 14}
              scale={1.06}
              facing={1}
              role={i === 4 ? 'commander' : 'soldier'}
              expression={i === 4 ? 'smug' : 'deadpan'}
              frame={frame}
              isWalking
              walkPhase={frame * 0.27 + i * 0.85}
              isSpeaking={i === 4 && mouthOpen > 0.15}
              mouthOpen={mouthOpen}
              prop="rifle"
              seed={i + 12}
            />
          </g>
        );
      })}

      {/* Illustrated Country Map Card */}
      <g transform={`translate(335, 315) rotate(-2.2) scale(${cardPop})`}>
        <rect x={-255 + 7} y={-78 + 7} width={510} height={156} rx={22} fill={INK} />
        <rect x={-255} y={-78} width={510} height={156} rx={22} fill="#FFFDF5" stroke={INK} strokeWidth={5.5} />
        {/* Tiny Liechtenstein flag */}
        <rect x={-226} y={-50} width={92} height={29} fill="#224E9E" stroke={INK} strokeWidth={3} />
        <rect x={-226} y={-21} width={92} height={29} fill="#D42F38" stroke={INK} strokeWidth={3} />
        <path d="M -209 -29 L -205 -40 L -199 -33 L -193 -40 L -189 -29 Z" fill="#F6C84C" stroke={INK} strokeWidth={1.6} />
        <text x={-114} y={-14} fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={36} fill={INK}>
          LIECHTENSTEIN
        </text>
        <text x={-114} y={24} fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={23} fill="#D93B3E">
          QUÂN SỐ: ĐÚNG 80 NGƯỜI
        </text>
        <text x={-224} y={56} fontFamily="BeVietnamPro, sans-serif" fontWeight={700} fontSize={20} fill="#5C5266">
          160 km² · ĐÈO NÚI ALPS · 1866
        </text>
      </g>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 3: DREAD (Stormy Sky, Trembling Soldier with Binoculars, Cannon Flash!)
// ============================================================================
export const DreadScene: React.FC<SceneCommonProps> = ({ frame, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const cannonAge = timeSec - cues.tCannon;
  const cannonActive = cannonAge >= 0 && cannonAge < 1.25;
  const flash = cannonActive ? Math.max(0, 1 - cannonAge / 0.45) : 0;

  // Tight tense push-in on nervous soldier + impact shake on cannon boom
  const zoom = 1.12 + smootherstep(localT / 4.2) * 0.18;
  const shake = cannonActive ? Math.max(0, 1 - cannonAge / 0.55) * 19 : 0;

  return (
    <CameraRig zoom={zoom} panX={-20} panY={-25} tiltDeg={2.2} shakeAmp={shake} frame={frame}>
      <defs>
        <radialGradient id="cannonFireGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF08A" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#FF6B35" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FF4020" stopOpacity="0" />
        </radialGradient>
      </defs>
      <SkyAndAlps mode="storm" frame={frame} parallaxX={localT * 18} blurFar={3.8} />

      {/* Fiery radial cannon muzzle flash glow + spiky comic burst */}
      {flash > 0.02 && (
        <g transform="translate(305, 1085)" opacity={flash}>
          <circle cx={0} cy={0} r={320 * (1.15 - flash * 0.35)} fill="url(#cannonFireGlow)" />
          <polygon
            points="0,-110 26,-36 96,-68 48,-8 118,22 44,32 58,92 2,42 -58,76 -34,12 -98,-26 -24,-28"
            fill="#FF7D33"
            stroke={INK}
            strokeWidth={4}
            transform={`scale(${0.7 + flash * 0.5})`}
          />
          <polygon
            points="0,-64 16,-20 56,-36 28,-4 66,14 26,18 32,52 0,24 -34,42 -18,8 -54,-14 -14,-16"
            fill="#FFF275"
            transform={`scale(${0.7 + flash * 0.5})`}
          />
        </g>
      )}

      {/* Dramatic silhouette cannons on distant ridge */}
      <g transform="translate(220, 1140) scale(0.95)">
        <circle cx={-10} cy={12} r={42} fill="#1E1833" stroke="#140F24" strokeWidth={5} />
        <rect x={-40} y={-24} width={118} height={34} rx={14} fill="#261E3D" stroke="#140F24" strokeWidth={5} transform="rotate(-14)" />
        {/* Cartoon smoke cloud when cannon fires */}
        {cannonActive && (
          <g transform={`translate(${92 + cannonAge * 60}, ${-46 - cannonAge * 45}) scale(${0.6 + cannonAge * 0.9})`} opacity={Math.max(0, 1 - cannonAge / 1.1)}>
            <circle cx={0} cy={0} r={42} fill="#C6BDD6" stroke={INK} strokeWidth={4} />
            <circle cx={34} cy={-16} r={32} fill="#E0D8EB" stroke={INK} strokeWidth={4} />
            <circle cx={-26} cy={-20} r={26} fill="#B2A8C4" stroke={INK} strokeWidth={4} />
          </g>
        )}
      </g>

      <ComicGround y={1255} variant="dark" />

      {/* Diagonal wind/rain ink streaks */}
      <g stroke="#B8C7E8" strokeWidth={3} strokeLinecap="round" opacity={0.35}>
        {Array.from({ length: 14 }).map((_, i) => {
          const rx = ((i * 97 + frame * 18) % 1200) - 60;
          const ry = ((i * 151 + frame * 36) % 1400) + 120;
          return <line key={i} x1={rx} y1={ry} x2={rx - 32} y2={ry + 78} />;
        })}
      </g>

      {/* Nervous Soldier Close-Up holding binoculars */}
      <Character2D
        x={645}
        y={1355}
        scale={1.58}
        facing={-1}
        role="soldier"
        expression="nervous"
        frame={frame}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="binoculars"
        bodyLeanDeg={-4}
        headTiltDeg={Math.sin(frame * 0.9) * 2.5}
        seed={22}
      />

      {/* Comic "BOOM!" callout synced with cannon */}
      {cannonActive && (
        <g transform={`translate(300, 620) rotate(-11) scale(${Math.min(1.15, 0.55 + cannonAge * 3.2)})`} opacity={Math.max(0, 1 - cannonAge / 1.15)}>
          <polygon
            points="0,-95 34,-45 110,-65 65,-8 122,38 46,36 28,96 -16,42 -96,60 -58,2 -112,-42 -36,-38"
            fill="#FF5C35"
            stroke={INK}
            strokeWidth={6}
          />
          <text
            x={0}
            y={18}
            textAnchor="middle"
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={900}
            fontSize={52}
            fill="#FFE44D"
            stroke={INK}
            strokeWidth={9}
            paintOrder="stroke fill"
          >
            BÙM!!
          </text>
        </g>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 4: BLUESHIFT ("Nhưng sự thật là..." Signature Deep Navy-Blue Shift!)
// ============================================================================
export const BlueShiftScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));

  const zoom = 1.06 + smootherstep(localT / 5.0) * 0.14;
  const signDrop = spring({
    frame: Math.max(0, localF - 32),
    fps,
    config: { damping: 12, stiffness: 165 },
  });

  // Lonely rolling tumbleweed across empty Alpine pass!
  const weedX = -120 + ((localT * 190) % 1400);
  const weedRot = localT * 260;

  return (
    <CameraRig zoom={zoom} panX={0} panY={-25} frame={frame}>
      <SkyAndAlps mode="blueshift" frame={frame} parallaxX={localT * 15} blurFar={3.5} />

      {/* Signature Rick's Clips cool theatrical spotlight beam */}
      <polygon points="360,-100 720,-100 940,1480 140,1480" fill="#89C4FF" opacity={0.14} />

      <ComicGround y={1295} variant="dark" />

      {/* Lonely rolling cartoon tumbleweed */}
      <g transform={`translate(${weedX}, ${1262 - Math.abs(Math.sin(localT * 5.2)) * 28}) rotate(${weedRot})`}>
        <circle cx={0} cy={0} r={34} fill="none" stroke="#85A7D6" strokeWidth={4} />
        <path d="M -26 -14 Q 0 18 28 -8 M -18 22 Q 4 -24 22 18 M -30 4 Q 2 -12 30 6" fill="none" stroke="#85A7D6" strokeWidth={3.5} />
      </g>

      {/* Deadpan Protagonist staring directly into camera */}
      <Character2D
        x={540}
        y={1345}
        scale={1.58}
        facing={1}
        role="soldier"
        expression="deadpan"
        frame={frame}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="none"
        headTiltDeg={Math.sin(localT * 1.4) * 3}
        seed={33}
      />

      {/* Crisp deadpan floating stats badge */}
      {localF >= 32 && (
        <g transform={`translate(540, ${450 - (1 - signDrop) * 90}) scale(${signDrop})`}>
          <rect x={-268 + 7} y={-62 + 7} width={536} height={124} rx={24} fill="#0B132B" />
          <rect x={-268} y={-62} width={536} height={124} rx={24} fill="#1E3563" stroke="#7FC4FF" strokeWidth={5} />
          <text
            x={0}
            y={-6}
            textAnchor="middle"
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={900}
            fontSize={44}
            fill="#FFE44D"
          >
            6 TUẦN CANH GÁC
          </text>
          <text
            x={0}
            y={42}
            textAnchor="middle"
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={800}
            fontSize={34}
            fill="#FFFFFF"
          >
            0 TRẬN ĐÁNH · 0 TÊN ĐỊCH
          </text>
        </g>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 5: PICNIC (Sunny Alpine Meadow, Campfire, Clinking Wine & Playing Cards!)
// ============================================================================
export const PicnicScene: React.FC<SceneCommonProps> = ({ frame, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const zoom = 1.02 + smootherstep(localT / 4.1) * 0.14;
  const panX = interpolate(smootherstep(localT / 4.1), [0, 1], [-35, 35]);

  const clinkAge = timeSec - cues.tWine;
  const showClink = clinkAge >= 0 && clinkAge < 0.75;

  return (
    <CameraRig zoom={zoom} panX={panX} panY={15} frame={frame}>
      <SkyAndAlps mode="day" frame={frame} parallaxX={localT * 28} blurFar={0.8} />
      <ComicPineTree x={110} y={1220} scale={1.18} />
      <ComicPineTree x={965} y={1210} scale={1.25} />
      <ComicGround y={1215} variant="meadow" />

      {/* Propped-up unused rifles leaning lazily on a boulder! */}
      <g transform="translate(880, 1240)">
        <ellipse cx={0} cy={-16} rx={68} ry={46} fill="#8E96A8" stroke={INK} strokeWidth={4.5} />
        <ellipse cx={-16} cy={-12} rx={36} ry={34} fill="#727A91" />
        <rect x={-18} y={-148} width={10} height={135} rx={4} fill="#8C5332" stroke={INK} strokeWidth={3.2} transform="rotate(18)" />
        <rect x={6} y={-145} width={10} height={135} rx={4} fill="#8C5332" stroke={INK} strokeWidth={3.2} transform="rotate(-14)" />
      </g>

      {/* Wooden supply crates as picnic seats */}
      <rect x={148} y={1214} width={118} height={82} rx={8} fill="#B87A48" stroke={INK} strokeWidth={4.2} />
      <line x1={148} y1={1254} x2={266} y2={1254} stroke={INK} strokeWidth={3} />
      <rect x={315} y={1200} width={104} height={70} rx={8} fill="#A66B3D" stroke={INK} strokeWidth={4.2} />
      <rect x={650} y={1200} width={104} height={70} rx={8} fill="#A66B3D" stroke={INK} strokeWidth={4.2} />
      <rect x={785} y={1214} width={118} height={82} rx={8} fill="#B87A48" stroke={INK} strokeWidth={4.2} />
      <line x1={785} y1={1254} x2={903} y2={1254} stroke={INK} strokeWidth={3} />

      {/* Four cheerful soldiers relaxing, drinking wine & playing cards */}
      <Character2D
        x={206}
        y={1282}
        scale={1.1}
        facing={1}
        role="soldier"
        expression="happy"
        frame={frame}
        isSitting
        isSpeaking={mouthOpen > 0.18}
        mouthOpen={mouthOpen}
        prop="wine"
        seed={41}
      />
      <Character2D
        x={368}
        y={1256}
        scale={1.04}
        facing={-1}
        role="soldier"
        expression="happy"
        frame={frame}
        isSitting
        prop="wine"
        seed={42}
      />
      <Character2D
        x={702}
        y={1256}
        scale={1.04}
        facing={1}
        role="soldier"
        expression="smug"
        frame={frame}
        isSitting
        prop="cards"
        seed={43}
      />
      <Character2D
        x={844}
        y={1282}
        scale={1.1}
        facing={-1}
        role="commander"
        expression="happy"
        frame={frame}
        isSitting
        prop="cards"
        seed={44}
      />

      {/* Crackling animated campfire in foreground center */}
      <ComicCampfire x={538} y={1338} frame={frame} scale={1.12} />

      {/* Wine clink star sparkle right between the two clinking glasses! */}
      {showClink && (
        <g transform={`translate(290, 1020) scale(${0.6 + Math.sin((clinkAge / 0.75) * Math.PI) * 0.75})`}>
          <polygon
            points="0,-46 11,-12 46,0 11,12 0,46 -11,12 -46,0 -11,-12"
            fill="#FFE44D"
            stroke={INK}
            strokeWidth={4}
          />
          <text
            x={0}
            y={-58}
            textAnchor="middle"
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={900}
            fontSize={38}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={8}
            paintOrder="stroke fill"
          >
            KENG!!
          </text>
        </g>
      )}

      {/* Floating playful musical notes */}
      {[0, 1, 2].map((i) => {
        const p = (localT * 0.55 + i * 0.34) % 1;
        const nx = 300 + i * 235 + Math.sin(p * 6) * 24;
        const ny = 960 - p * 260;
        return (
          <text
            key={i}
            x={nx}
            y={ny}
            fontFamily="BeVietnamPro, sans-serif"
            fontWeight={900}
            fontSize={52}
            fill={i % 2 === 0 ? '#FFE44D' : '#FF7885'}
            stroke={INK}
            strokeWidth={6}
            paintOrder="stroke fill"
            opacity={Math.sin(p * Math.PI)}
          >
            {i % 2 === 0 ? '♪' : '♫'}
          </text>
        );
      })}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 6: COUNTING CLIMAX (Homecoming Castle → 79... 80... TÁM MỐT?!)
// ============================================================================
export const CountingScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const hit79 = timeSec >= cues.t79;
  const hit80 = timeSec >= cues.t80Count;
  const hit81 = timeSec >= cues.t81Boom;

  // Smooth zoom building on 79 -> 80, then snappy dramatic push-in on 81?!
  const stepZoom = (hit79 ? 0.06 : 0) + (hit80 ? 0.06 : 0);
  const boomEase = hit81 ? smootherstep((timeSec - cues.t81Boom) / 0.28) : 0;
  const zoom = 1.0 + localT * 0.012 + stepZoom + boomEase * 0.18;
  const panX = boomEase * -48;
  const panY = boomEase * -30;
  const tilt = boomEase * 3.8;
  const shake = hit81 ? Math.max(0, 1 - (timeSec - cues.t81Boom) / 0.52) * 22 : 0;

  const pop79 = hit79 ? spring({ frame: Math.max(0, Math.round((timeSec - cues.t79) * fps)), fps, config: { damping: 12, stiffness: 220 } }) : 0;
  const pop80 = hit80 ? spring({ frame: Math.max(0, Math.round((timeSec - cues.t80Count) * fps)), fps, config: { damping: 12, stiffness: 220 } }) : 0;
  const pop81 = hit81 ? spring({ frame: Math.max(0, Math.round((timeSec - cues.t81Boom) * fps)), fps, config: { damping: 9, stiffness: 260 } }) : 0;

  return (
    <CameraRig zoom={zoom} panX={panX} panY={panY} tiltDeg={tilt} shakeAmp={shake} frame={frame}>
      <SkyAndAlps mode="day" frame={frame} parallaxX={localT * 12} blurFar={boomEase * 4.5} />
      <VaduzCastle x={540} y={1225} scale={1.16} frame={frame} festive />
      <ComicGround y={1225} variant="cobble" />

      {/* Dramatic shock burst behind Commander on TÁM MỐT?! */}
      {hit81 && <ShockLines cx={325} cy={1040} frame={frame} color="#FF4D5A" opacity={0.52 * pop81} />}

      {/* Line of returning soldiers (including sneaky Austrian #81 on the far right!) */}
      {[
        { x: 545, role: 'soldier' as const, num: '79', show: hit79, pop: pop79, expr: 'happy' as const },
        { x: 710, role: 'soldier' as const, num: '80', show: hit80, pop: pop80, expr: 'happy' as const },
        { x: 880, role: 'austrian' as const, num: '81?!', show: hit81, pop: pop81, expr: 'awkward' as const },
      ].map((s, idx) => (
        <g key={idx}>
          <Character2D
            x={s.x}
            y={1285}
            scale={1.06}
            facing={-1}
            role={s.role}
            expression={s.expr}
            frame={frame}
            isWalking={localT < 2.2}
            walkPhase={frame * 0.26 + idx * 0.8}
            prop={s.role === 'austrian' ? 'wave' : 'rifle'}
            seed={60 + idx}
          />
          {s.show && (
            <g transform={`translate(${s.x}, 910) scale(${s.pop})`}>
              <rect
                x={s.num === '81?!' ? -84 : -52}
                y={-42}
                width={s.num === '81?!' ? 168 : 104}
                height={76}
                rx={18}
                fill={s.num === '81?!' ? '#FF4D5A' : '#FFE44D'}
                stroke={INK}
                strokeWidth={5}
              />
              <text
                x={0}
                y={16}
                textAnchor="middle"
                fontFamily="BeVietnamPro, sans-serif"
                fontWeight={900}
                fontSize={46}
                fill={s.num === '81?!' ? '#FFFFFF' : INK}
              >
                {s.num}
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Commander foreground left holding clipboard */}
      <Character2D
        x={295}
        y={1335}
        scale={1.38}
        facing={1}
        role="commander"
        expression={hit81 ? 'shocked' : hit79 ? 'deadpan' : 'smug'}
        frame={frame}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="clipboard"
        headTiltDeg={hit81 ? -10 : 0}
        seed={69}
      />

      {/* Huge floating 81?! punch badge cleanly centered above the scene */}
      {hit81 && (
        <ComicBadge
          x={480}
          y={540}
          text="81?!"
          subtext="AI ĐÂY?!"
          bg="#FF4D5A"
          color="#FFFFFF"
          scale={pop81 * 1.1}
          rotate={-5}
        />
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 7: REVEAL (Warm Golden Spotlight on Awkward Smiling Austrian Officer #81!)
// ============================================================================
export const RevealScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const hitAustrian = timeSec >= cues.tAustrian;
  const glide = smootherstep(localT / 1.1);
  const zoom = 1.08 + glide * 0.24 + localT * 0.015;
  const panX = glide * 70;

  const tagPop = hitAustrian
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.tAustrian) * fps)), fps, config: { damping: 11, stiffness: 200 } })
    : 0;

  return (
    <CameraRig zoom={zoom} panX={panX} panY={-25} frame={frame}>
      <SkyAndAlps mode="golden" frame={frame} parallaxX={40} blurFar={3.6} />
      <VaduzCastle x={240} y={1220} scale={0.95} frame={frame} />
      <ComicGround y={1225} variant="cobble" />

      {/* Warm spotlight beam isolating the cheerful white-coated Austrian officer */}
      <polygon points="480,-80 780,-80 980,1450 320,1450" fill="#FFF3B8" opacity={0.34} />

      {/* Two baffled deadpan blue Liechtenstein soldiers staring sideways at him */}
      <Character2D x={250} y={1315} scale={1.16} facing={1} role="soldier" expression="deadpan" frame={frame} seed={71} />
      <Character2D x={400} y={1325} scale={1.16} facing={1} role="commander" expression="deadpan" frame={frame} seed={72} />

      {/* Hero of the punchline: The White-and-Gold Austrian Liaison Officer waving happily! */}
      <Character2D
        x={675}
        y={1355}
        scale={1.48}
        facing={-1}
        role="austrian"
        expression="awkward"
        frame={frame}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="wave"
        headTiltDeg={Math.sin(localT * 4.5) * 6}
        seed={81}
      />

      {/* Little brown suitcase sitting right beside his boots */}
      <g transform="translate(805, 1320)">
        <ellipse cx={0} cy={38} rx={44} ry={10} fill="rgba(32, 22, 54, 0.25)" />
        <path d="M -14 -14 L -14 -28 L 14 -28 L 14 -14" fill="none" stroke={INK} strokeWidth={4.5} />
        <rect x={-42} y={-14} width={84} height={54} rx={10} fill="#A36136" stroke={INK} strokeWidth={4.5} />
        <line x1={-20} y1={-14} x2={-20} y2={40} stroke="#E4B23A" strokeWidth={6} />
        <line x1={20} y1={-14} x2={20} y2={40} stroke="#E4B23A" strokeWidth={6} />
        <rect x={-10} y={4} width={20} height={14} rx={3} fill="#FFF7D6" stroke={INK} strokeWidth={2.5} />
      </g>

      {/* Floating Comic Arrow Badge pointing at him */}
      {hitAustrian && (
        <g transform={`translate(665, 625) scale(${tagPop})`}>
          <rect x={-186 + 6} y={-50 + 6} width={372} height={100} rx={22} fill={INK} />
          <rect x={-186} y={-50} width={372} height={100} rx={22} fill="#FFE44D" stroke={INK} strokeWidth={5.5} />
          <text x={0} y={-4} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={36} fill={INK}>
            SĨ QUAN ÁO (+1)
          </text>
          <text x={0} y={32} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={23} fill="#B8293A">
            “CHO MÌNH ĐI KÉ VỀ NHÉ!”
          </text>
          {/* Downward arrow pointer */}
          <polygon points="-18,50 18,50 0,88" fill="#FFE44D" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 8: FINALE (1868 Decree Parchment + Heavy "GIẢI TÁN!" Stamp + Smug Wink)
// ============================================================================
export const FinaleScene: React.FC<SceneCommonProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));
  const hitStamp = timeSec >= cues.tStamp;

  const zoom = 1.0 + smootherstep(localT / 6.2) * 0.14;
  const shake = hitStamp ? Math.max(0, 1 - (timeSec - cues.tStamp) / 0.36) * 20 : 0;

  const scrollPop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 160 } });
  const stampProgress = hitStamp
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.tStamp) * fps)), fps, config: { damping: 11, stiffness: 290 } })
    : 0;
  const stampScale = hitStamp ? interpolate(stampProgress, [0, 1], [2.4, 1.0]) : 0;

  return (
    <CameraRig zoom={zoom} panX={0} panY={-10} shakeAmp={shake} frame={frame}>
      <SkyAndAlps mode="golden" frame={frame} parallaxX={localT * 20} blurFar={1.5} />
      <VaduzCastle x={540} y={1225} scale={1.08} frame={frame} festive />
      <ComicGround y={1225} variant="cobble" />

      {/* Vintage 1868 Decree Parchment Card in upper half */}
      <g transform={`translate(540, 520) scale(${scrollPop})`}>
        <rect x={-330 + 10} y={-225 + 10} width={660} height={450} rx={26} fill={INK} />
        <rect x={-330} y={-225} width={660} height={450} rx={26} fill="#FFF8E6" stroke={INK} strokeWidth={6} />
        <rect x={-306} y={-201} width={612} height={402} rx={18} fill="none" stroke="#D4B888" strokeWidth={4} strokeDasharray="10 8" />
        <text x={0} y={-146} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={28} fill="#7A5B3A">
          SẮC LỆNH HOÀNG GIA · NĂM 1868
        </text>
        <text x={0} y={-94} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={38} fill={INK}>
          QUÂN ĐỘI LIECHTENSTEIN
        </text>
        <line x1={-240} y1={-68} x2={240} y2={-68} stroke={INK} strokeWidth={3.5} opacity={0.35} />
        <text x={0} y={-24} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={29} fill="#3E354A">
          Ra trận: 80  ·  Trở về: 81
        </text>
        <text x={0} y={18} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={29} fill="#2A7B4F">
          Thương vong: 0  ·  Bạn mới: +1
        </text>

        {/* Heavy Crimson Rubber Stamp SLAM cleanly below the summary rows! */}
        {hitStamp && (
          <g transform={`translate(0, 114) rotate(-6) scale(${stampScale})`} opacity={Math.min(1, stampProgress * 2)}>
            <rect x={-246} y={-52} width={492} height={104} rx={16} fill="#FFF2F0" stroke="#D92D3A" strokeWidth={10} />
            <rect x={-232} y={-40} width={464} height={80} rx={10} fill="none" stroke="#D92D3A" strokeWidth={3.5} />
            <text
              x={0}
              y={17}
              textAnchor="middle"
              fontFamily="BeVietnamPro, sans-serif"
              fontWeight={900}
              fontSize={48}
              fill="#D92D3A"
              letterSpacing={2}
            >
              GIẢI TÁN! 1868
            </text>
          </g>
        )}
      </g>

      {/* Two buddies in foreground: Liechtenstein hero winking + thumbs-up & Austrian friend cheering! */}
      <Character2D
        x={385}
        y={1355}
        scale={1.32}
        facing={1}
        role="soldier"
        expression={hitStamp ? 'wink' : 'smug'}
        frame={frame}
        isSpeaking={mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="thumbsup"
        seed={91}
      />
      <Character2D
        x={705}
        y={1355}
        scale={1.32}
        facing={-1}
        role="austrian"
        expression="happy"
        frame={frame}
        prop="wine"
        seed={92}
      />

      {/* Celebratory confetti sparkles after stamp */}
      {hitStamp &&
        Array.from({ length: 18 }).map((_, i) => {
          const age = timeSec - cues.tStamp;
          const cx = 120 + ((i * 137) % 840) + Math.sin(age * 3 + i) * 35;
          const cy = ((220 + i * 71 + age * (180 + (i % 4) * 55)) % 1200) + 120;
          const colors = ['#FFE44D', '#FF4D5A', '#4CC9F0', '#52D17A'];
          return (
            <rect
              key={i}
              x={cx}
              y={cy}
              width={18}
              height={10}
              rx={3}
              fill={colors[i % colors.length]}
              stroke={INK}
              strokeWidth={2}
              transform={`rotate(${age * 160 + i * 45}, ${cx}, ${cy})`}
            />
          );
        })}
    </CameraRig>
  );
};
