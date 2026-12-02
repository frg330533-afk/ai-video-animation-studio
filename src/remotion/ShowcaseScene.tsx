import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const ShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const subtitleOpacity = interpolate(frame, [20, 45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0b0e14',
        color: '#f4f6fb',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 64,
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [32, 0])}px) scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
          opacity: enter,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 18,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#8b95a7',
            marginBottom: 16,
          }}
        >
          AI Video Animation Studio
        </div>
        <h1 style={{ fontSize: 64, fontWeight: 700, margin: 0, lineHeight: 1.1 }}>
          16 Open-Source Video &amp; Agent Tools
        </h1>
        <p
          style={{
            fontSize: 26,
            color: '#c4ccda',
            marginTop: 24,
            opacity: subtitleOpacity,
          }}
        >
          Remotion · HyperFrames · GSAP · Three.js · Blender MCP · FFmpeg
        </p>
      </div>
    </AbsoluteFill>
  );
};
