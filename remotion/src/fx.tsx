import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, HIGHLIGHT, INK } from "./theme";

// Shared motion vocabulary (from the motion-design skill):
// one signature entrance curve, one playful overshoot, three durations.
export const EASE_IN = Easing.bezier(0.16, 1, 0.3, 1); // entrances: fast start, soft landing
export const EASE_POP = Easing.bezier(0.34, 1.56, 0.64, 1); // playful overshoot
export const EASE_SOFT = Easing.bezier(0.4, 0, 0.2, 1); // on-screen moves
export const QUICK = 0.3, STD = 0.5, SLOW = 0.9;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

// 0 -> 1 over `dur` seconds starting at `start`, with an easing curve.
export const prog = (t: number, start: number, dur: number, easing = EASE_IN) =>
  interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing });

// Title words drop in one after another with a small overshoot.
export const Title: React.FC<{ words: string[]; y: number; size?: number; color?: string; start?: number; highlight?: number[] }> = ({ words, y, size = 104, color = INK, start = 0.05, highlight = [] }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 160, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, /* box x 60-920: clear of YouTube's right-side buttons */ lineHeight: 1.04, letterSpacing: -1 }}>
      {words.map((w, i) => {
        const p = prog(t, start + i * 0.08, STD, EASE_POP);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 12px", color: highlight.includes(i) ? HIGHLIGHT : color, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 70}px) rotate(${(1 - p) * (i % 2 ? 6 : -6)}deg) scale(${0.6 + 0.4 * p})`, textShadow: "0 10px 0 rgba(0,0,0,0.35), 0 0 36px rgba(255,255,255,0.18)" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// A rounded label card that slides in and settles.
export const Pill: React.FC<{ text: string; x: number; y: number; color: string; start: number; from?: "left" | "right" }> = ({ text, x, y, color, start, from = "left" }) => {
  const t = useT();
  const p = prog(t, start, STD, EASE_POP);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${(1 - p) * (from === "left" ? -260 : 260)}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.6), padding: "18px 30px", borderRadius: 40, background: "rgba(10,14,40,0.72)", border: `4px solid ${color}`, boxShadow: `0 0 40px ${color}55, 0 14px 30px rgba(0,0,0,0.4)`, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

// Soft floating dust in front of the scene (ambient layer).
export const Dust: React.FC<{ color?: string; count?: number; seed?: number }> = ({ color = "#FFFFFF", count = 28, seed = 1 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs><filter id={`dust${seed}`}><feGaussianBlur stdDeviation="2.5" /></filter></defs>
      {Array.from({ length: count }, (_, i) => {
        const k = i * 97 + seed * 31;
        const x = ((k * 53) % 1080) + Math.sin(t * 0.6 + i) * 30;
        const y = ((k * 131) % 1500) - ((t * (14 + (i % 5) * 6)) % 1500) + 200;
        const yy = ((y % 1500) + 1500) % 1500 + 100;
        return <circle key={i} cx={x} cy={yy} r={2 + (i % 4)} fill={color} opacity={0.18 + (i % 5) * 0.08} filter={`url(#dust${seed})`} />;
      })}
    </svg>
  );
};

// Glow sun with slowly turning god rays.
export const GlowSun: React.FC<{ x: number; y: number; r?: number; core?: string; halo?: string; rays?: boolean }> = ({ x, y, r = 100, core = "#FFFDF2", halo = "#FFD86B", rays = true }) => {
  const t = useT();
  const pulse = 1 + Math.sin(t * 2) * 0.03;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id={`halo${x}${y}`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={halo} stopOpacity="0.85" /><stop offset="0.4" stopColor={halo} stopOpacity="0.35" /><stop offset="1" stopColor={halo} stopOpacity="0" /></radialGradient>
        <linearGradient id={`ray${x}${y}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={halo} stopOpacity="0.35" /><stop offset="1" stopColor={halo} stopOpacity="0" /></linearGradient>
      </defs>
      {rays ? (
        <g transform={`rotate(${t * 6} ${x} ${y})`}>
          {Array.from({ length: 10 }, (_, i) => (
            <polygon key={i} points={`${x},${y} ${x + 900},${y - 60} ${x + 900},${y + 60}`} fill={`url(#ray${x}${y})`} transform={`rotate(${i * 36} ${x} ${y})`} />
          ))}
        </g>
      ) : null}
      <circle cx={x} cy={y} r={r * 3.4 * pulse} fill={`url(#halo${x}${y})`} />
      <circle cx={x} cy={y} r={r} fill={core} />
    </svg>
  );
};

// Film grain + vignette over everything (makes flat colour feel filmed).
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 7} /><feColorMatrix type="saturate" values="0" /></filter>
        <radialGradient id="vig" cx="50%" cy="42%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} filter="url(#grain)" opacity={0.06} />
      <rect width={1080} height={1920} fill="url(#vig)" />
    </svg>
  );
};
