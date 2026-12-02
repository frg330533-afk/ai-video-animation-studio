import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import timelineData from './data/timeline.json';
import {
  ClimaxCaptureScene,
  FinaleLoopScene,
  HighTideHiddenScene,
  HookScene,
  InvasionScene,
  LureAmbushScene,
  StakesLowTideScene,
} from './components/BachDangScenes';
import { Subtitles } from './components/Subtitles';
import './styles.css';

type SceneKey =
  | 'hook'
  | 'invasion'
  | 'stakes_lowtide'
  | 'hightide_hidden'
  | 'lure_ambush'
  | 'climax_capture'
  | 'finale_loop';

const SCENE_ORDER: SceneKey[] = [
  'hook',
  'invasion',
  'stakes_lowtide',
  'hightide_hidden',
  'lure_ambush',
  'climax_capture',
  'finale_loop',
];

export const BACH_DANG_TOTAL_FRAMES = timelineData.totalFrames;
export const BACH_DANG_FPS = timelineData.fps;

export const BachDang1288: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const mouthOpen = timelineData.mouthEnergy[Math.min(frame, timelineData.mouthEnergy.length - 1)] ?? 0;

  const scenesMap = timelineData.scenes as Record<SceneKey, [number, number]>;
  let activeKey: SceneKey = 'hook';
  for (const key of SCENE_ORDER) {
    const [s0, s1] = scenesMap[key];
    if (timeSec >= s0 && timeSec < s1) {
      activeKey = key;
      break;
    }
    if (key === 'finale_loop' && timeSec >= s0) {
      activeKey = key;
    }
  }

  const [sceneStart, sceneEnd] = scenesMap[activeKey];
  const sinceStart = timeSec - sceneStart;
  const isWhipScene = activeKey !== 'hook' && activeKey !== 'stakes_lowtide';
  const whipT = isWhipScene ? Math.min(1, Math.max(0, sinceStart / 0.16)) : 1;
  const whipOffsetX = (1 - (1 - Math.pow(1 - whipT, 3))) * 62;

  const commonProps = {
    frame,
    fps,
    timeSec,
    sceneStart,
    sceneEnd,
    mouthOpen,
    cues: timelineData.cues,
  };

  const renderScene = () => {
    switch (activeKey) {
      case 'hook':
        return <HookScene {...commonProps} />;
      case 'invasion':
        return <InvasionScene {...commonProps} />;
      case 'stakes_lowtide':
        return <StakesLowTideScene {...commonProps} />;
      case 'hightide_hidden':
        return <HighTideHiddenScene {...commonProps} />;
      case 'lure_ambush':
        return <LureAmbushScene {...commonProps} />;
      case 'climax_capture':
        return <ClimaxCaptureScene {...commonProps} />;
      case 'finale_loop':
        return <FinaleLoopScene {...commonProps} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#1C1422', overflow: 'hidden' }}>
      {/* Mastered Audio: Vietnamese Narration + Pentatonic Đàn Tranh & Trống Trận + River/Battle SFX */}
      <Audio src={staticFile('bach-dang-1288/final_mix.wav')} />

      {/* 1080x1920 Vector 2D Historical Cartoon Stage */}
      <svg
        viewBox="0 0 1080 1920"
        width={1080}
        height={1920}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${whipOffsetX}px)`,
        }}
      >
        {renderScene()}
      </svg>

      {/* Subtle Crimson-Black Cinema Edge Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            activeKey === 'stakes_lowtide'
              ? 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 44%, rgba(8, 12, 26, 0.52) 100%)'
              : 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 54%, rgba(28, 14, 24, 0.36) 100%)',
        }}
      />

      {/* Branded Channel Pill: "SỬ VIỆT 60 GIÂY" (Đỏ sẫm · Vàng · Đen) */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 44,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          backgroundColor: 'rgba(142, 27, 36, 0.92)',
          border: '3.5px solid #F2C249',
          borderRadius: 14,
          padding: '8px 18px',
          boxShadow: '0 4px 0 #1C1422',
          zIndex: 35,
        }}
      >
        <span
          style={{
            fontFamily: 'BeVietnamPro, sans-serif',
            fontWeight: 900,
            fontSize: 22,
            letterSpacing: '0.03em',
            color: '#FFE066',
          }}
        >
          SỬ VIỆT 60 GIÂY
        </span>
      </div>

      {/* Top Imperial Gold Story Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 26,
          left: 44,
          right: 44,
          height: 8,
          borderRadius: 99,
          backgroundColor: 'rgba(28, 20, 34, 0.42)',
          overflow: 'hidden',
          zIndex: 35,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / Math.max(1, BACH_DANG_TOTAL_FRAMES - 1)) * 100)}%`,
            height: '100%',
            backgroundColor: '#F2C249',
            borderRadius: 99,
          }}
        />
      </div>

      {/* Word-by-Word Kinetic Vietnamese Subtitles in Safe Zone */}
      <Subtitles
        captions={timelineData.captions}
        timeSec={timeSec}
        fps={fps}
        alertWords={timelineData.alertWords}
        topPx={1535}
      />
    </AbsoluteFill>
  );
};
