import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type Mood = "curious" | "happy" | "shock" | "wave";

// "Dimaag": the channel's silent mascot, a light-bulb head kid. Never speaks, only reacts.
export const Mascot: React.FC<{
  x: number;
  y: number;
  size?: number;
  mood?: Mood;
  look?: [number, number];
  color?: string;
}> = ({ x, y, size = 300, mood = "curious", look = [0, 0], color = "#8B5CF6" }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 9) * 6;
  const blinkPhase = f % 96;
  const eyeScale = blinkPhase < 4 ? interpolate(blinkPhase, [0, 2, 4], [1, 0.1, 1]) : 1;
  const glow = 0.35 + 0.15 * Math.sin(f / 7);
  const [lx, ly] = look;
  const armWave = mood === "wave" ? Math.sin(f / 4) * 25 : 0;
  const mouth =
    mood === "shock" ? (
      <ellipse cx="100" cy="118" rx="12" ry="15" fill="#3A2A00" />
    ) : mood === "happy" || mood === "wave" ? (
      <path d="M78 110 Q100 138 122 110" stroke="#3A2A00" strokeWidth="6" fill="none" strokeLinecap="round" />
    ) : (
      <path d="M86 118 Q100 126 114 118" stroke="#3A2A00" strokeWidth="6" fill="none" strokeLinecap="round" />
    );
  const s = size / 200;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - 130 * s + bob, width: size, height: 260 * s }}>
      <svg viewBox="0 0 200 260" width={size} height={260 * s}>
        <circle cx="100" cy="85" r="92" fill="#FFE066" opacity={glow * 0.5} />
        {/* arms */}
        <line x1="62" y1="200" x2="28" y2="232" stroke={color} strokeWidth="12" strokeLinecap="round" />
        <g transform={`rotate(${-armWave} 138 200)`}>
          <line x1="138" y1="200" x2={mood === "wave" ? 176 : 172} y2={mood === "wave" ? 160 : 232} stroke={color} strokeWidth="12" strokeLinecap="round" />
        </g>
        {/* body */}
        <rect x="62" y="178" width="76" height="70" rx="24" fill={color} />
        {/* bulb base */}
        <rect x="74" y="150" width="52" height="12" rx="4" fill="#9CA3AF" />
        <rect x="76" y="162" width="48" height="12" rx="4" fill="#6B7280" />
        {/* bulb head */}
        <circle cx="100" cy="85" r="70" fill="#FFE066" stroke="#F5B700" strokeWidth="5" />
        <path d="M84 132 L92 110 L100 124 L108 110 L116 132" stroke="#F5B700" strokeWidth="4" fill="none" opacity="0.6" />
        {/* eyes */}
        <g transform={`translate(0 ${70 * (1 - eyeScale)}) scale(1 ${eyeScale})`}>
          <ellipse cx="76" cy="72" rx="17" ry="20" fill="#FFFFFF" />
          <ellipse cx="124" cy="72" rx="17" ry="20" fill="#FFFFFF" />
          <circle cx={76 + lx * 7} cy={74 + ly * 8} r={mood === "shock" ? 6 : 9} fill="#111827" />
          <circle cx={124 + lx * 7} cy={74 + ly * 8} r={mood === "shock" ? 6 : 9} fill="#111827" />
        </g>
        {mouth}
      </svg>
    </div>
  );
};
