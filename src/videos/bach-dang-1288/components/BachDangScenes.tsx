import React from 'react';
import { interpolate, spring } from 'remotion';
import { CameraRig, ComicBadge, ShockLines, smootherstep, StampSlam, StarburstCallout } from './ComicFX';
import {
  BachDangBackdrop,
  FireArrowVolley,
  MongolWarship,
  RiverCrossSection,
  VietSampan,
} from './BachDangWorld';
import { HistoricalCharacter, INK } from './HistoricalCast';

export interface BachDangSceneProps {
  frame: number;
  fps: number;
  timeSec: number;
  sceneStart: number;
  sceneEnd: number;
  mouthOpen: number;
  cues: {
    tHookTrap: number;
    tInvasionMap: number;
    tTranHungDao: number;
    tStealthCut: number;
    tHammer1: number;
    tHammer2: number;
    tHammer3: number;
    tTideRise: number;
    tLure: number;
    tEbbDrop: number;
    tHullCrack: number;
    tFireArrows: number;
    tCapture: number;
    tFinalLoop: number;
  };
}

// ============================================================================
// SCENE 1: HOOK (0 - 6.46s)
// "Năm 1288, cả hạm đội đang thắng thế… tự lao vào một cái bẫy nằm dưới mặt nước."
// Sunset Bạch Đằng -> Camera dips down under waterline revealing razor iron stakes!
// ============================================================================
export const HookScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, cues }) => {
  const localT = timeSec - sceneStart;
  const hitTrap = timeSec >= cues.tHookTrap;

  // Smooth studio dolly: tracks proud warship -> dips sharply down to reveal underwater stakes!
  const dipEase = smootherstep((timeSec - (cues.tHookTrap - 0.55)) / 0.72);
  const zoom = 1.0 + localT * 0.015 + dipEase * 0.24;
  const panY = dipEase * 180;
  const shake = hitTrap ? Math.max(0, 1 - (timeSec - cues.tHookTrap) / 0.45) * 18 : 0;

  const yearPop = spring({ frame, fps, config: { damping: 14, stiffness: 165 } });
  const trapPop = hitTrap
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.tHookTrap) * fps)), fps, config: { damping: 10, stiffness: 250 } })
    : 0;

  const shipX = 460 + localT * 36;

  return (
    <CameraRig zoom={zoom} panX={0} panY={panY} tiltDeg={dipEase * -2.5} shakeAmp={shake} frame={frame}>
      <BachDangBackdrop mode="sunset" frame={frame} parallaxX={localT * 32} hazeOpacity={dipEase * 0.14} />

      <RiverCrossSection
        waterY={1085}
        bedY={1445}
        frame={frame}
        mode="sunset"
        waterOpacity={0.68}
        stakes={[
          { x: 255, h: 255, tilt: -5, glow: hitTrap },
          { x: 405, h: 278, tilt: -3, glow: hitTrap },
          { x: 555, h: 288, tilt: 0, glow: hitTrap },
          { x: 705, h: 274, tilt: 3, glow: hitTrap },
          { x: 845, h: 250, tilt: 6, glow: hitTrap },
        ]}
      >
        {/* Distant fleet silhouette */}
        <MongolWarship x={190 + localT * 22} y={1070} scale={0.55} frame={frame + 12} />
        {/* Main proud Mongol warship sailing right over the submerged iron stakes! */}
        <MongolWarship x={shipX} y={1080} scale={0.98} frame={frame} />
      </RiverCrossSection>

      {/* Year Banner */}
      {!hitTrap && (
        <g transform={`translate(285, 310) rotate(-3) scale(${yearPop})`}>
          <rect x={-168 + 7} y={-44 + 7} width={336} height={88} rx={20} fill={INK} />
          <rect x={-168} y={-44} width={336} height={88} rx={20} fill="#8E1B24" stroke="#F2C249" strokeWidth={5.5} />
          <text x={0} y={16} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={48} fill="#FFE066">
            NĂM 1288
          </text>
        </g>
      )}

      {/* Dramatic Crimson Warning Callout pointing right down at the underwater stakes! */}
      {hitTrap && (
        <g transform={`translate(540, 815) scale(${trapPop})`}>
          <rect x={-265 + 7} y={-54 + 7} width={530} height={108} rx={22} fill={INK} />
          <rect x={-265} y={-54} width={530} height={108} rx={22} fill="#B5232E" stroke="#F2C249" strokeWidth={5.5} />
          <text x={0} y={-2} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={44} fill="#FFE066">
            BẪY DƯỚI NƯỚC!
          </text>
          <text x={0} y={38} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={26} fill="#FFFFFF">
            HÀNG NGHÌN CỌC BỊT SẮT NHỌN
          </text>
          <polygon points="-22,54 22,54 0,98" fill="#B5232E" stroke="#F2C249" strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 2: INVASION & TRẦN HƯNG ĐẠO (6.46 - 16.83s)
// Mascot đội nón lá cầm cuộn sách -> Bản đồ xâm lược lần 3 -> Trần Hưng Đạo chỉ sông Bạch Đằng!
// ============================================================================
export const InvasionScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));
  const showGeneral = timeSec >= cues.tTranHungDao - 0.35;

  const glideGeneral = smootherstep((timeSec - (cues.tTranHungDao - 0.45)) / 0.75);
  const zoom = 1.0 + localT * 0.008 + glideGeneral * 0.16;
  const panX = glideGeneral * 85;

  const mapPop = spring({ frame: Math.max(0, localF - 8), fps, config: { damping: 14, stiffness: 165 } });
  const thdPop = showGeneral
    ? spring({ frame: Math.max(0, Math.round((timeSec - (cues.tTranHungDao - 0.35)) * fps)), fps, config: { damping: 12, stiffness: 190 } })
    : 0;

  return (
    <CameraRig zoom={zoom} panX={panX} panY={-10} frame={frame}>
      <BachDangBackdrop mode="day" frame={frame} parallaxX={localT * 20} hazeOpacity={0.14} />

      {/* Calm sunlit river & earthy riverbank stage */}
      <rect x={-320} y={1085} width={1920} height={260} fill="#256B87" stroke={INK} strokeWidth={4} />
      <rect x={-320} y={1245} width={1920} height={740} fill="#C2A373" stroke={INK} strokeWidth={5} />
      <rect x={-320} y={1248} width={1920} height={32} fill="#D9BD8D" opacity={0.85} />

      {/* Crimson-Gold Vintage Historical Map Scroll in upper stage */}
      <g transform={`translate(540, 520) scale(${mapPop})`}>
        <rect x={-360 + 10} y={-205 + 10} width={720} height={410} rx={24} fill={INK} />
        <rect x={-360} y={-205} width={720} height={410} rx={24} fill="#FFF5DA" stroke="#8E1B24" strokeWidth={7} />
        <rect x={-338} y={-183} width={676} height={366} rx={16} fill="none" stroke="#D4A64A" strokeWidth={3.5} strokeDasharray="10 7" />

        {/* Header band */}
        <rect x={-322} y={-165} width={644} height={58} rx={12} fill="#8E1B24" stroke={INK} strokeWidth={4} />
        <text x={0} y={-127} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={24} fill="#FFE066">
          KHÁNG CHIẾN CHỐNG NGUYÊN MÔNG LẦN 3
        </text>

        {/* Stylized River Map Drawing */}
        <path
          d="M -290 120 Q -120 15 35 65 T 300 -10"
          fill="none"
          stroke="#2A7B9B"
          strokeWidth={46}
          strokeLinecap="round"
        />
        <path
          d="M -290 120 Q -120 15 35 65 T 300 -10"
          fill="none"
          stroke="#79C7E3"
          strokeWidth={10}
          strokeDasharray="18 16"
          strokeLinecap="round"
        />

        {/* Animated Red Invasion Arrows from North */}
        {[0, 1, 2].map((i) => {
          const arrowSlide = Math.min(1, Math.max(0, (localT - 1.2 - i * 0.25) * 1.5));
          return (
            <g key={i} transform={`translate(${120 + i * 70 - arrowSlide * 55}, ${-75 + arrowSlide * 55}) rotate(138)`} opacity={arrowSlide}>
              <line x1={-36} y1={0} x2={22} y2={0} stroke="#B5232E" strokeWidth={12} strokeLinecap="round" />
              <polygon points="16,-16 48,0 16,16" fill="#B5232E" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}

        {/* Bạch Đằng Strategic Target Circle */}
        <g transform={`translate(28, 62) scale(${0.85 + Math.sin(frame * 0.2) * 0.08})`}>
          <circle cx={0} cy={0} r={44} fill="rgba(181, 35, 46, 0.24)" stroke="#B5232E" strokeWidth={6} />
          <circle cx={0} cy={0} r={14} fill="#FFE066" stroke={INK} strokeWidth={4} />
        </g>

        <text x={-165} y={-20} fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={30} fill={INK}>
          ĐẠI VIỆT (1288)
        </text>
        <text x={35} y={145} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={32} fill="#8E1B24">
          ★ SÔNG BẠCH ĐẰNG ★
        </text>
      </g>

      {/* Channel Mascot: Stickman đội nón lá cầm cuộn sách sử! */}
      <HistoricalCharacter
        x={275}
        y={1355}
        scale={1.36}
        facing={1}
        role="mascot"
        expression="happy"
        frame={frame}
        isSpeaking={!showGeneral && mouthOpen > 0.14}
        mouthOpen={mouthOpen}
        prop="scroll"
        seed={10}
      />

      {/* Hưng Đạo Đại Vương Trần Quốc Tuấn steps in & points decisively! */}
      {showGeneral && (
        <g transform={`translate(${(1 - thdPop) * 160}, 0)`} opacity={thdPop}>
          <HistoricalCharacter
            x={735}
            y={1360}
            scale={1.44}
            facing={-1}
            role="tran_hung_dao"
            expression="determined"
            frame={frame}
            isSpeaking={mouthOpen > 0.14}
            mouthOpen={mouthOpen}
            prop="point_down"
            seed={11}
          />
          <g transform="translate(745, 845)">
            <rect x={-175 + 6} y={-34 + 6} width={350} height={68} rx={16} fill={INK} />
            <rect x={-175} y={-34} width={350} height={68} rx={16} fill="#8E1B24" stroke="#F2C249" strokeWidth={4.5} />
            <text x={0} y={12} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={31} fill="#FFE066">
              TRẦN HƯNG ĐẠO
            </text>
          </g>
        </g>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 3: STAKES AT LOW TIDE (16.83 - 23.73s)
// Hard cut to deep navy moonlit night ("Bí mật nằm ở con nước") ->
// Vietnamese soldiers in nón lá hammering iron-tipped stakes into exposed riverbed!
// ============================================================================
export const StakesLowTideScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, cues }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));

  // Stakes drive progressively deeper with each hammer hit!
  const h1 = timeSec >= cues.tHammer1 ? 1 : 0;
  const h2 = timeSec >= cues.tHammer2 ? 1 : 0;
  const h3 = timeSec >= cues.tHammer3 ? 1 : 0;
  const hammerHits = h1 + h2 + h3;

  const hitAge = Math.min(
    timeSec >= cues.tHammer1 ? timeSec - cues.tHammer1 : 99,
    timeSec >= cues.tHammer2 ? timeSec - cues.tHammer2 : 99,
    timeSec >= cues.tHammer3 ? timeSec - cues.tHammer3 : 99,
  );
  const shake = hitAge < 0.25 ? (1 - hitAge / 0.25) * 14 : 0;

  const zoom = 1.03 + smootherstep(localT / 6.8) * 0.14;
  const badgePop = spring({ frame: Math.max(0, localF - 14), fps, config: { damping: 13, stiffness: 185 } });

  return (
    <CameraRig zoom={zoom} panX={0} panY={15} shakeAmp={shake} frame={frame}>
      <BachDangBackdrop mode="night_stealth" frame={frame} parallaxX={localT * 14} hazeOpacity={0.1} />

      {/* Moonlit theatrical spotlight cone */}
      <polygon points="320,-80 760,-80 980,1490 100,1490" fill="#89C4FF" opacity={0.11} />

      {/* Low-tide exposed riverbed (water recedes down to y=1355!) */}
      <RiverCrossSection
        waterY={1355}
        bedY={1380}
        frame={frame}
        mode="night_stealth"
        waterOpacity={0.62}
        stakes={[
          { x: 250, h: 270 - h1 * 28, tilt: -5, glow: true },
          { x: 455, h: 295 - h2 * 30, tilt: 0, glow: true },
          { x: 665, h: 285 - h3 * 28, tilt: 3, glow: true },
          { x: 860, h: 260, tilt: 6, glow: false },
        ]}
      />

      {/* Two Vietnamese soldiers in nón lá hammering wooden stakes with mallets! */}
      <HistoricalCharacter
        x={335}
        y={1370}
        scale={1.24}
        facing={1}
        role="viet_soldier"
        expression="determined"
        frame={frame}
        prop="mallet"
        actionPhase={frame * 0.42}
        seed={31}
      />
      <HistoricalCharacter
        x={765}
        y={1372}
        scale={1.24}
        facing={-1}
        role="viet_soldier"
        expression="determined"
        frame={frame}
        prop="mallet"
        actionPhase={frame * 0.42 + 1.6}
        seed={32}
      />

      {/* Comic impact CỘP!! burst on mallet strikes */}
      {hitAge < 0.35 && (
        <StarburstCallout
          x={hammerHits === 2 ? 455 : hammerHits === 3 ? 665 : 250}
          y={975}
          text="CỘP!!"
          scale={0.78}
          rotate={-8}
          fill="#F2C249"
        />
      )}

      {/* Strategic Callout Badge */}
      <g transform={`translate(540, 445) scale(${badgePop})`}>
        <rect x={-300 + 7} y={-68 + 7} width={600} height={136} rx={24} fill="#091124" />
        <rect x={-300} y={-68} width={600} height={136} rx={24} fill="#182B54" stroke="#F2C249" strokeWidth={5.5} />
        <text x={0} y={-10} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={40} fill="#FFE066">
          THỦY TRIỀU RÚT CẠN
        </text>
        <text x={0} y={40} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={30} fill="#FFFFFF">
          CỌC GỖ LIM · ĐẦU BỊT SẮT NHỌN
        </text>
      </g>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 4: HIGH TIDE HIDES THE STAKES (23.73 - 30.77s)
// Smooth animated water rises up covering all iron-tipped stakes completely!
// ============================================================================
export const HighTideHiddenScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const riseProg = smootherstep((timeSec - (cues.tTideRise - 0.8)) / 3.6);

  // Water climbs smoothly from low tide (1325) up to high tide (1035), concealing the stakes!
  const waterY = interpolate(riseProg, [0, 1], [1325, 1035]);
  const zoom = 1.0 + localT * 0.012;
  const gaugePop = spring({ frame: Math.max(0, Math.round(localT * fps)), fps, config: { damping: 14, stiffness: 160 } });

  return (
    <CameraRig zoom={zoom} panX={0} panY={10} frame={frame}>
      <BachDangBackdrop mode="day" frame={frame} parallaxX={localT * 16} />

      {/* Riverbank ledge on left with calm strategist Trần Hưng Đạo watching the tide */}
      <path d="M -260 1045 L 250 1045 L 320 1480 L -260 1480 Z" fill="#5D7D47" stroke={INK} strokeWidth={4.5} />
      <HistoricalCharacter
        x={155}
        y={1048}
        scale={1.06}
        facing={1}
        role="tran_hung_dao"
        expression="smug"
        frame={frame}
        isSpeaking={mouthOpen > 0.15}
        mouthOpen={mouthOpen}
        prop="scroll"
        seed={40}
      />

      {/* Animated Rising River Cross-Section submerging the iron-tipped stakes */}
      <RiverCrossSection
        waterY={waterY}
        bedY={1445}
        frame={frame}
        mode="day"
        waterOpacity={0.76}
        stakes={[
          { x: 375, h: 270, tilt: -4 },
          { x: 520, h: 285, tilt: 0 },
          { x: 665, h: 280, tilt: 3 },
          { x: 810, h: 268, tilt: 5 },
          { x: 945, h: 255, tilt: 4 },
        ]}
      />

      {/* Animated Vertical Tide Level Indicator Card */}
      <g transform={`translate(730, 470) scale(${gaugePop})`}>
        <rect x={-265 + 7} y={-82 + 7} width={530} height={164} rx={22} fill={INK} />
        <rect x={-265} y={-82} width={530} height={164} rx={22} fill="#FFF7E2" stroke={INK} strokeWidth={5.5} />
        <text x={0} y={-24} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={32} fill="#1B5D7A">
          THỦY TRIỀU DÂNG CAO ▲
        </text>
        {/* Animated water-level bar */}
        <rect x={-205} y={4} width={410} height={32} rx={14} fill="#D9E8F2" stroke={INK} strokeWidth={3.5} />
        <rect x={-202} y={7} width={Math.max(24, riseProg * 404)} height={26} rx={11} fill="#2185B0" />
        <text x={0} y={64} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={23} fill="#8E1B24">
          {riseProg > 0.72 ? 'BÃI CỌC ĐÃ BỊ CHE KÍN HOÀN TOÀN!' : 'MỰC NƯỚC ĐANG DÂNG LÊN...'}
        </text>
      </g>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 5: LURE & SUDDEN EBB TIDE DROP (30.77 - 36.95s)
// Agile Vietnamese sampan lures massive Mongol ship deep in -> SUDDEN TIDE DROP!
// ============================================================================
export const LureAmbushScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, cues }) => {
  const localT = timeSec - sceneStart;
  const hitEbb = timeSec >= cues.tEbbDrop;
  const ebbProg = hitEbb ? smootherstep((timeSec - cues.tEbbDrop) / 0.75) : 0;

  // Water drops violently on "thủy triều rút mạnh!" exposing the deadly spikes right under the hull!
  const waterY = interpolate(ebbProg, [0, 1], [1035, 1240]);
  const shake = hitEbb ? Math.max(0, 1 - (timeSec - cues.tEbbDrop) / 0.45) * 20 : 0;
  const zoom = 1.02 + localT * 0.015 + ebbProg * 0.16;

  // Fast Vietnamese sampan darts left ahead of the chasing Mongol warship
  const sampanX = 360 - localT * 75;
  const mongolX = 820 - localT * 42;
  const shipY = interpolate(ebbProg, [0, 1], [1030, 1185]);

  const ebbPop = hitEbb
    ? spring({ frame: Math.max(0, Math.round((timeSec - cues.tEbbDrop) * fps)), fps, config: { damping: 10, stiffness: 250 } })
    : 0;

  return (
    <CameraRig zoom={zoom} panX={0} panY={ebbProg * 50} tiltDeg={ebbProg * 3.2} shakeAmp={shake} frame={frame}>
      <BachDangBackdrop mode={hitEbb ? 'sunset' : 'day'} frame={frame} parallaxX={-localT * 34} />

      <RiverCrossSection
        waterY={waterY}
        bedY={1455}
        frame={frame}
        mode={hitEbb ? 'sunset' : 'day'}
        waterOpacity={0.72}
        stakes={[
          { x: 350, h: 270, tilt: -4, glow: hitEbb },
          { x: 495, h: 288, tilt: -1, glow: hitEbb },
          { x: 635, h: 292, tilt: 2, glow: hitEbb },
          { x: 775, h: 276, tilt: 4, glow: hitEbb },
          { x: 910, h: 262, tilt: 5, glow: hitEbb },
        ]}
      >
        {/* Fast agile Vietnamese bait boat + rowing soldier */}
        <g transform={`translate(${sampanX}, ${waterY - 12})`}>
          <HistoricalCharacter x={12} y={-2} scale={0.72} facing={-1} role="viet_soldier" expression="smug" frame={frame} prop="oar" actionPhase={frame * 0.55} showShadow={false} seed={51} />
          <VietSampan x={0} y={0} scale={1.08} facing={-1} frame={frame} />
        </g>

        {/* Massive chasing Mongol warship + Ô Mã Nhi on deck turning from smug to shocked! */}
        <g transform={`translate(${mongolX}, ${shipY})`}>
          <HistoricalCharacter
            x={-110}
            y={-125}
            scale={0.72}
            facing={-1}
            role="mongol_general"
            expression={hitEbb ? 'shocked' : 'smug'}
            frame={frame}
            showShadow={false}
            seed={52}
          />
          <MongolWarship x={0} y={0} scale={0.96} facing={-1} tiltDeg={ebbProg * -7} frame={frame} />
        </g>
      </RiverCrossSection>

      {/* Big crimson downward tide alert on "Đột ngột, thủy triều rút mạnh!" */}
      {hitEbb && (
        <ComicBadge
          x={540}
          y={455}
          text="TRIỀU RÚT!"
          subtext="NƯỚC HẠ CỰC NHANH ▼"
          bg="#B5232E"
          color="#FFFFFF"
          width={530}
          scale={ebbPop * 1.02}
          rotate={-3}
        />
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 6: BATTLE CLIMAX & Ô MÃ NHI CAPTURED (36.95 - 44.72s)
// Hull impaled on iron stakes (RẮC!!) -> Fire Arrows volley -> Ô Mã Nhi captured!
// ============================================================================
export const ClimaxCaptureScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const hitCrack = timeSec >= cues.tHullCrack;
  const hitArrows = timeSec >= cues.tFireArrows;
  const hitCapture = timeSec >= cues.tCapture;

  const crackAge = timeSec - cues.tHullCrack;
  const captureAge = timeSec - cues.tCapture;
  const shake =
    (hitCrack && crackAge < 0.45 ? (1 - crackAge / 0.45) * 24 : 0) +
    (hitCapture && captureAge < 0.35 ? (1 - captureAge / 0.35) * 16 : 0);

  const capturePop = hitCapture
    ? spring({ frame: Math.max(0, Math.round(captureAge * fps)), fps, config: { damping: 11, stiffness: 220 } })
    : 0;

  return (
    <CameraRig
      zoom={1.04 + (hitCapture ? 0.12 : localT * 0.016)}
      panX={0}
      panY={0}
      tiltDeg={hitCrack && !hitCapture ? -3.2 : 0}
      shakeAmp={shake}
      frame={frame}
    >
      <BachDangBackdrop mode="battle_fire" frame={frame} parallaxX={localT * 18} hazeOpacity={hitCapture ? 0.2 : 0} />

      {!hitCapture ? (
        <>
          <RiverCrossSection
            waterY={1235}
            bedY={1465}
            frame={frame}
            mode="battle_fire"
            waterOpacity={0.68}
            stakes={[
              { x: 310, h: 275, tilt: -6, glow: true },
              { x: 455, h: 315, tilt: -2, glow: true },
              { x: 565, h: 325, tilt: 2, glow: true },
              { x: 690, h: 295, tilt: 5, glow: true },
            ]}
          >
            {/* Giant Mongol warship skewered on Bạch Đằng stakes & ablaze! */}
            <MongolWarship
              x={540}
              y={1178}
              scale={1.12}
              tiltDeg={hitCrack ? -15 : -6}
              frame={frame}
              isImpaled={hitCrack}
              onFire={hitArrows}
            />
          </RiverCrossSection>

          {/* Flaming arrow volley streaking across the sky */}
          {hitArrows && <FireArrowVolley frame={frame} ageSec={timeSec - cues.tFireArrows} />}

          {/* Dramatic RẮC!! starburst on hull breach */}
          {hitCrack && crackAge < 1.3 && (
            <StarburstCallout
              x={550}
              y={710}
              text="RẮC!!"
              scale={Math.min(1.2, 0.65 + crackAge * 3.0)}
              rotate={-8}
              fill="#D9362B"
            />
          )}
        </>
      ) : (
        <>
          {/* Dramatic Victory Capture Spotlight on General Ô Mã Nhi! */}
          <rect x={-320} y={1245} width={1920} height={740} fill="#B39871" stroke={INK} strokeWidth={5} />
          <ShockLines cx={540} cy={1040} frame={frame} color="#F2C249" opacity={0.42 * capturePop} />

          {/* Victorious Trần soldier & Trần Hưng Đạo flanking bound Ô Mã Nhi */}
          <HistoricalCharacter x={225} y={1335} scale={1.18} facing={1} role="viet_soldier" expression="determined" frame={frame} prop="bow" seed={61} />
          <HistoricalCharacter x={855} y={1335} scale={1.22} facing={-1} role="tran_hung_dao" expression="smug" frame={frame} prop="sword" seed={62} />

          {/* Captured General Ô Mã Nhi bound in ropes, shocked & sweating! */}
          <HistoricalCharacter
            x={540}
            y={1355}
            scale={1.48}
            facing={1}
            role="mongol_general"
            expression="shocked"
            frame={frame}
            isSpeaking={mouthOpen > 0.14}
            mouthOpen={mouthOpen}
            prop="bound"
            headTiltDeg={6}
            seed={63}
          />

          {/* Capture Stamp Card */}
          <g transform={`translate(540, 505) scale(${capturePop})`}>
            <rect x={-315 + 8} y={-116 + 8} width={630} height={232} rx={24} fill={INK} />
            <rect x={-315} y={-116} width={630} height={232} rx={24} fill="#FFF6DC" stroke="#8E1B24" strokeWidth={6.5} />
            <text x={0} y={-50} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={36} fill={INK}>
              TƯỚNG ĐỊCH Ô MÃ NHI
            </text>
            <StampSlam x={0} y={38} text="BỊ BẮT SỐNG!" progress={capturePop} rotate={-3.5} width={450} />
          </g>
        </>
      )}
    </CameraRig>
  );
};

// ============================================================================
// SCENE 7: FINALE & SEAMLESS LOOP BACK TO HOOK (44.72 - 51.29s)
// "Họ không thắng bằng sức mạnh, mà bằng việc hiểu con nước. Và cái bẫy ấy… nằm dưới mặt nước."
// ============================================================================
export const FinaleLoopScene: React.FC<BachDangSceneProps> = ({ frame, fps, timeSec, sceneStart, mouthOpen, cues }) => {
  const localT = timeSec - sceneStart;
  const localF = Math.max(0, Math.round(localT * fps));
  const hitLoop = timeSec >= cues.tFinalLoop - 0.35;

  // On the final loop sentence, smoothly glide right back down under the sunset river surface onto the iron stakes!
  const loopDip = hitLoop ? smootherstep((timeSec - (cues.tFinalLoop - 0.35)) / 0.9) : 0;
  const zoom = 1.0 + localT * 0.01 + loopDip * 0.24;
  const panY = loopDip * 185;
  const cardPop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 160 } });

  return (
    <CameraRig zoom={zoom} panX={0} panY={panY} frame={frame}>
      <BachDangBackdrop mode="sunset" frame={frame} parallaxX={localT * 18} />

      <RiverCrossSection
        waterY={1105}
        bedY={1445}
        frame={frame}
        mode="sunset"
        waterOpacity={0.72}
        stakes={[
          { x: 255, h: 255, tilt: -5, glow: hitLoop },
          { x: 405, h: 278, tilt: -3, glow: hitLoop },
          { x: 555, h: 288, tilt: 0, glow: hitLoop },
          { x: 705, h: 274, tilt: 3, glow: hitLoop },
          { x: 845, h: 250, tilt: 6, glow: hitLoop },
        ]}
      />

      {/* Foreground Sunset Riverbank with Heroic Trần Hưng Đạo & Sử Việt 60 Giây Mascot */}
      {!hitLoop && (
        <g opacity={1 - loopDip}>
          <path d="M -260 1285 L 1340 1285 L 1340 1550 L -260 1550 Z" fill="#463529" stroke={INK} strokeWidth={5} />
          <HistoricalCharacter
            x={355}
            y={1355}
            scale={1.34}
            facing={1}
            role="tran_hung_dao"
            expression="determined"
            frame={frame}
            isSpeaking={mouthOpen > 0.14}
            mouthOpen={mouthOpen}
            prop="point_down"
            seed={71}
          />
          <HistoricalCharacter
            x={725}
            y={1355}
            scale={1.3}
            facing={-1}
            role="mascot"
            expression="happy"
            frame={frame}
            prop="scroll"
            seed={72}
          />

          {/* Crimson-Gold Imperial Victory Summary Banner */}
          <g transform={`translate(540, 510) scale(${cardPop})`}>
            <rect x={-355 + 10} y={-165 + 10} width={710} height={330} rx={26} fill={INK} />
            <rect x={-355} y={-165} width={710} height={330} rx={26} fill="#8E1B24" stroke="#F2C249" strokeWidth={7} />
            <rect x={-332} y={-142} width={664} height={284} rx={18} fill="none" stroke="#F2C249" strokeWidth={3} strokeDasharray="10 8" />
            <text x={0} y={-84} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={23} fill="#FFE066">
              SỬ VIỆT 60 GIÂY · ĐẠI VIỆT SỬ KÝ TOÀN THƯ
            </text>
            <text x={0} y={-18} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={42} fill="#FFFFFF">
              CHIẾN THẮNG BẠCH ĐẰNG
            </text>
            <text x={0} y={44} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={900} fontSize={54} fill="#FFE066">
              9 / 4 / 1288
            </text>
            <text x={0} y={102} textAnchor="middle" fontFamily="BeVietnamPro, sans-serif" fontWeight={800} fontSize={25} fill="#FFD6D6">
              “THẮNG BẰNG TRÍ TUỆ & HIỂU CON NƯỚC”
            </text>
          </g>
        </g>
      )}
    </CameraRig>
  );
};
