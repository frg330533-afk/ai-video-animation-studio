import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import timelineData from './data/timeline.json';
import {
  BlueShiftScene,
  CountingScene,
  DreadScene,
  FinaleScene,
  HookScene,
  PicnicScene,
  RevealScene,
  SettingScene,
} from './components/Scenes';
import { Subtitles } from './components/Subtitles';
import './styles.css';

type SceneKey = 'hook' | 'setting' | 'dread' | 'blueshift' | 'picnic' | 'counting' | 'reveal' | 'finale';

const SCENE_ORDER: SceneKey[] = [
  'hook',
  'setting',
  'dread',
  'blueshift',
  'picnic',
  'counting',
  'reveal',
  'finale',
];

export const ARMY81_TOTAL_FRAMES = timelineData.totalFrames;
export const ARMY81_FPS = timelineData.fps;

export const RicksClipsArmy81: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const mouthOpen = timelineData.mouthEnergy[Math.min(frame, timelineData.mouthEnergy.length - 1)] ?? 0;

  // Determine active scene from timeline.json
  const scenesMap = timelineData.scenes as Record<SceneKey, [number, number]>;
  let activeKey: SceneKey = 'hook';
  for (const key of SCENE_ORDER) {
    const [s0, s1] = scenesMap[key];
    if (timeSec >= s0 && timeSec < s1) {
      activeKey = key;
      break;
    }
    if (key === 'finale' && timeSec >= s0) {
      activeKey = key;
    }
  }

  const [sceneStart, sceneEnd] = scenesMap[activeKey];

  // Crisp subtle comic whip-in settle on scene change (except hard dramatic BlueShift cut!)
  const sinceStart = timeSec - sceneStart;
  const isWhipScene = activeKey !== 'hook' && activeKey !== 'blueshift';
  const whipT = isWhipScene ? Math.min(1, Math.max(0, sinceStart / 0.16)) : 1;
  const whipEase = 1 - Math.pow(1 - whipT, 3);
  const whipOffsetX = (1 - whipEase) * 65;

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
      case 'setting':
        return <SettingScene {...commonProps} />;
      case 'dread':
        return <DreadScene {...commonProps} />;
      case 'blueshift':
        return <BlueShiftScene {...commonProps} />;
      case 'picnic':
        return <PicnicScene {...commonProps} />;
      case 'counting':
        return <CountingScene {...commonProps} />;
      case 'reveal':
        return <RevealScene {...commonProps} />;
      case 'finale':
        return <FinaleScene {...commonProps} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#141B33', overflow: 'hidden' }}>
      {/* Mastered Audio Track: Vietnamese Narration + Ducked Pizzicato/March Score + Synced SFX */}
      <Audio src={staticFile('ricks-clips-army81/final_mix.wav')} />

      {/* 1080x1920 Vector 2D Comic Animation Stage */}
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

      {/* Subtle Warm/Cool Cinematic Edge Vignette (keeps focus on bean-head characters!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            activeKey === 'blueshift'
              ? 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 44%, rgba(8, 13, 30, 0.52) 100%)'
              : 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 54%, rgba(28, 18, 44, 0.34) 100%)',
        }}
      />

      {/* Crisp Subtle Top Story Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 44,
          right: 44,
          height: 8,
          borderRadius: 99,
          backgroundColor: 'rgba(30, 21, 40, 0.32)',
          overflow: 'hidden',
          zIndex: 35,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / Math.max(1, ARMY81_TOTAL_FRAMES - 1)) * 100)}%`,
            height: '100%',
            backgroundColor: '#FFE44D',
            borderRadius: 99,
          }}
        />
      </div>

      {/* Word-by-Word Kinetic Vietnamese Subtitles */}
      <Subtitles captions={timelineData.captions} timeSec={timeSec} fps={fps} />
    </AbsoluteFill>
  );
};
