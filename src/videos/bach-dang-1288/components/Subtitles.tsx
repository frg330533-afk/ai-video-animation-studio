import React from 'react';
import { spring } from 'remotion';

export interface CaptionWord {
  text: string;
  start: number;
  end: number;
}

export interface CaptionChunk {
  start: number;
  end: number;
  scene: string;
  segmentId: string;
  words: CaptionWord[];
}

interface SubtitlesProps {
  captions: CaptionChunk[];
  timeSec: number;
  fps: number;
  alertWords?: string[];
  topPx?: number;
}

/**
 * Word-by-word kinetic YouTube Shorts captions (Rick's Clips style):
 * - Safe zone default topPx = 1525 (79.4% of 1920px canvas)
 * - Active spoken word highlighted in comic gold (#FFE44D) or crimson (#FF5260)
 */
export const Subtitles: React.FC<SubtitlesProps> = ({
  captions,
  timeSec,
  fps,
  alertWords = [],
  topPx = 1525,
}) => {
  const active = captions.find((c) => timeSec >= c.start - 0.03 && timeSec <= c.end + 0.14);
  if (!active) return null;

  const alertSet = new Set(alertWords.map((w) => w.toLowerCase()));
  const chunkFrame = Math.max(0, Math.round((timeSec - active.start) * fps));
  const pop = spring({
    frame: chunkFrame,
    fps,
    config: { damping: 14, stiffness: 320, mass: 0.6 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: topPx,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '14px 26px',
          transform: `scale(${0.86 + pop * 0.14})`,
          transformOrigin: 'center center',
        }}
      >
        {active.words.map((w, idx) => {
          const isSpoken = timeSec >= w.start - 0.02 && timeSec <= w.end + 0.06;
          const isAlert = alertSet.has(w.text.toLowerCase());
          const wordColor = isSpoken ? (isAlert ? '#FF5260' : '#FFE44D') : '#FFFFFF';

          return (
            <span
              key={`${active.start}-${idx}`}
              style={{
                fontFamily: 'BeVietnamPro, sans-serif',
                fontWeight: 900,
                fontSize: active.words.length === 1 ? 84 : 64,
                lineHeight: 1.18,
                textTransform: 'uppercase',
                letterSpacing: '0.01em',
                color: wordColor,
                WebkitTextStroke: '14px #1E1528',
                paintOrder: 'stroke fill',
                textShadow: '0 8px 0 #1E1528, 0 14px 28px rgba(16, 12, 28, 0.55)',
                transform: isSpoken ? 'scale(1.1) translateY(-4px)' : 'scale(1)',
                display: 'inline-block',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
