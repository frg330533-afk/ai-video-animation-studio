import React from 'react';
import { interpolate } from 'remotion';

export const INK = '#1E1528';

/** Quintic smootherstep for buttery Rick's Clips studio dolly glides */
export function smootherstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Studio camera rig supporting zoom, pan, dramatic tilt, and damped impact shake */
export const CameraRig: React.FC<{
  zoom: number;
  panX: number;
  panY: number;
  tiltDeg?: number;
  shakeAmp?: number;
  frame: number;
  centerX?: number;
  centerY?: number;
  children: React.ReactNode;
}> = ({ zoom, panX, panY, tiltDeg = 0, shakeAmp = 0, frame, centerX = 540, centerY = 960, children }) => {
  const sx = shakeAmp > 0.1 ? Math.sin(frame * 3.7) * shakeAmp : 0;
  const sy = shakeAmp > 0.1 ? Math.cos(frame * 4.3) * shakeAmp * 0.8 : 0;
  return (
    <g
      transform={`translate(${centerX + sx}, ${centerY + sy}) rotate(${tiltDeg}) scale(${zoom}) translate(${-centerX - panX}, ${-centerY - panY})`}
    >
      {children}
    </g>
  );
};

/** Bold hand-drawn comic badge with hard dark-plum offset shadow */
export const ComicBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  subtext?: string;
  bg?: string;
  color?: string;
  scale?: number;
  rotate?: number;
  width?: number;
}> = ({ x, y, text, subtext, bg = '#FFE44D', color = INK, scale = 1, rotate = 0, width = 244 }) => {
  const halfW = width / 2;
  const h = subtext ? 142 : 114;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x={-halfW + 8} y={-62 + 8} width={width} height={h} rx={24} fill={INK} />
      <rect x={-halfW} y={-62} width={width} height={h} rx={24} fill={bg} stroke={INK} strokeWidth={6} />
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
};

/** Radial comic shock burst lines for dramatic twist reveals */
export const ShockLines: React.FC<{ cx: number; cy: number; frame: number; color?: string; opacity?: number }> = ({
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
            points={`${inner},-10 780,-24 780,24 ${inner},10`}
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

/** Comic onomatopoeia starburst ("BÙM!!", "KENG!!") */
export const StarburstCallout: React.FC<{
  x: number;
  y: number;
  text: string;
  scale?: number;
  rotate?: number;
  fill?: string;
  opacity?: number;
}> = ({ x, y, text, scale = 1, rotate = -10, fill = '#FF5C35', opacity = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
    <polygon
      points="0,-95 34,-45 110,-65 65,-8 122,38 46,36 28,96 -16,42 -96,60 -58,2 -112,-42 -36,-38"
      fill={fill}
      stroke={INK}
      strokeWidth={6}
    />
    <text
      x={0}
      y={18}
      textAnchor="middle"
      fontFamily="BeVietnamPro, sans-serif"
      fontWeight={900}
      fontSize={50}
      fill="#FFE44D"
      stroke={INK}
      strokeWidth={9}
      paintOrder="stroke fill"
    >
      {text}
    </text>
  </g>
);

/** Heavy crimson comic rubber stamp slam animation */
export const StampSlam: React.FC<{
  x: number;
  y: number;
  text: string;
  progress: number; // 0..1 spring progress
  rotate?: number;
  width?: number;
}> = ({ x, y, text, progress, rotate = -6, width = 492 }) => {
  const scale = interpolate(progress, [0, 1], [2.4, 1.0]);
  const hw = width / 2;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`} opacity={Math.min(1, progress * 2)}>
      <rect x={-hw} y={-52} width={width} height={104} rx={16} fill="#FFF2F0" stroke="#D92D3A" strokeWidth={10} />
      <rect x={-hw + 14} y={-40} width={width - 28} height={80} rx={10} fill="none" stroke="#D92D3A" strokeWidth={3.5} />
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
        {text}
      </text>
    </g>
  );
};

/** Celebratory comic confetti particles */
export const ConfettiRain: React.FC<{ ageSec: number; count?: number }> = ({ ageSec, count = 18 }) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const cx = 120 + ((i * 137) % 840) + Math.sin(ageSec * 3 + i) * 35;
      const cy = ((220 + i * 71 + ageSec * (180 + (i % 4) * 55)) % 1200) + 120;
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
          transform={`rotate(${ageSec * 160 + i * 45}, ${cx}, ${cy})`}
        />
      );
    })}
  </g>
);
