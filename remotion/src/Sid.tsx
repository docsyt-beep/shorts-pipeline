import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// Sid: the Dimaag Khol host. Purple hoodie, full hair, trimmed beard.
// Silent on screen apart from mouth flaps that follow the narration.

export type Pose = "idle" | "wave" | "point" | "pointLeft" | "think" | "shock" | "cheer" | "lookUp";
export type Face = "smile" | "think" | "shock" | "laugh";
export type PoseKey = { at: number; pose: Pose; face?: Face }; // at = seconds from scene start

type ArmAngles = { lu: number; lf: number; ru: number; rf: number };
const ARMS: Record<Pose, ArmAngles> = {
  idle: { lu: 105, lf: 95, ru: 75, rf: 85 },
  wave: { lu: 105, lf: 95, ru: -30, rf: -80 },
  point: { lu: 105, lf: 95, ru: -25, rf: -30 },
  pointLeft: { lu: 205, lf: 210, ru: 75, rf: 85 },
  think: { lu: 105, lf: 95, ru: 125, rf: -118 },
  shock: { lu: 225, lf: 250, ru: -45, rf: -70 },
  cheer: { lu: 215, lf: 240, ru: -35, rf: -60 },
  lookUp: { lu: 110, lf: 100, ru: 70, rf: 80 },
};
const LOOK: Record<Pose, [number, number]> = {
  idle: [0, 0.2], wave: [0, 0.1], point: [0.7, -0.4], pointLeft: [-0.7, -0.3],
  think: [0.6, -0.8], shock: [0, 0], cheer: [0, 0], lookUp: [0.1, -1],
};
const TILT: Record<Pose, number> = { idle: 0, wave: -4, point: 5, pointLeft: -5, think: 8, shock: 0, cheer: -3, lookUp: -6 };

const SKIN = "#C98F63";
const ease = Easing.bezier(0.34, 1.4, 0.64, 1); // playful overshoot

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// The active key is the last one that has started; blend into it from the one before over 0.35 s.
function poseAt(keys: PoseKey[], t: number) {
  let idx = 0;
  keys.forEach((k, i) => {
    if (k.at <= t) idx = i;
  });
  const to = keys[idx];
  const from = keys[Math.max(idx - 1, 0)];
  const blend = idx === 0 ? 1 : interpolate(t - to.at, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return { from, to, blend };
}

const arm = (sx: number, sy: number, a1: number, a2: number, up = 58, fore = 54) => {
  const r = Math.PI / 180;
  const ex = sx + Math.cos(a1 * r) * up;
  const ey = sy + Math.sin(a1 * r) * up;
  const hx = ex + Math.cos(a2 * r) * fore;
  const hy = ey + Math.sin(a2 * r) * fore;
  return (
    <g>
      <path d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} stroke="url(#sidHood)" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={19} fill={SKIN} />
    </g>
  );
};

export const Sid: React.FC<{
  x: number;
  y: number;
  size?: number;
  keys?: PoseKey[];
  talking?: [number, number][]; // seconds (scene-relative) when the narrator speaks
  flip?: boolean;
  enter?: "hop" | "slide" | "none";
}> = ({ x, y, size = 380, keys = [{ at: 0, pose: "idle", face: "smile" }], talking = [], flip = false, enter = "hop" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const { from, to, blend } = poseAt(keys, t);
  const A = ARMS[from.pose], B = ARMS[to.pose];
  const wave = to.pose === "wave" ? Math.sin(t * 9) * 22 * blend : 0;
  const lu = lerp(A.lu, B.lu, blend), lf = lerp(A.lf, B.lf, blend);
  const ru = lerp(A.ru, B.ru, blend) + wave, rf = lerp(A.rf, B.rf, blend) + wave * 1.2;
  const [lx0, ly0] = LOOK[from.pose], [lx1, ly1] = LOOK[to.pose];
  const lookX = lerp(lx0, lx1, blend), lookY = lerp(ly0, ly1, blend);
  const tilt = lerp(TILT[from.pose], TILT[to.pose], blend) + Math.sin(t * 1.7) * 2;
  const face: Face = to.face ?? from.face ?? "smile";

  // entrance: anticipation squash, hop, land
  const entT = enter === "none" ? 1 : interpolate(t, [0, 0.45], [0, 1], { extrapolateRight: "clamp" });
  const hopY = enter === "hop" ? -Math.sin(Math.min(entT, 1) * Math.PI) * 60 * (1 - entT * 0.3) : 0;
  const slideX = enter === "slide" ? interpolate(entT, [0, 1], [flip ? 300 : -300, 0], { easing: Easing.bezier(0.16, 1, 0.3, 1) }) : 0;
  const land = interpolate(t, [0.4, 0.5, 0.65], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const appear = enter === "none" ? 1 : interpolate(t, [0, 0.12], [0, 1], { extrapolateRight: "clamp" }); // enter="none": visible on frame 1 (hook rule)
  const breathe = 1 + Math.sin(t * 2.6) * 0.012;

  // blink every ~3.2 s
  const bp = (t + 0.7) % 3.2;
  const blink = bp < 0.12 ? interpolate(bp, [0, 0.06, 0.12], [1, 0.08, 1]) : 1;

  // mouth flap while the narrator speaks
  const speaking = talking.some(([a, b]) => t >= a && t <= b);
  const flap = speaking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) : 0;

  const s = size / 400;
  const eye = (cx: number) =>
    face === "laugh" ? (
      <path d={`M${cx - 20} 180 q20 -22 40 0`} stroke="#1A0F0A" strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : (
      <g transform={`translate(0 ${176 * (1 - blink)}) scale(1 ${blink})`}>
        <ellipse cx={cx} cy={176} rx={face === "shock" ? 22 : 19} ry={face === "shock" ? 26 : 23} fill="#fff" />
        <circle cx={cx + lookX * 7} cy={178 + lookY * 8} r={face === "shock" ? 9 : 14} fill="url(#sidEye)" />
        <circle cx={cx + lookX * 7 - 4} cy={173 + lookY * 8} r={face === "shock" ? 3.5 : 5} fill="#fff" />
      </g>
    );
  const brows =
    face === "shock" ? "M138 132 q24 -18 46 -4 M216 128 q22 -14 46 4"
      : face === "think" ? "M140 146 q22 -6 44 0 M216 136 q22 -14 46 0"
      : "M140 142 q22 -12 44 -2 M216 140 q22 -10 44 2";
  let mouth: React.ReactNode;
  if (face === "shock") mouth = <ellipse cx={200} cy={248} rx={13} ry={15} fill="#4A120A" />;
  else if (face === "laugh") mouth = <path d="M174 238 q26 34 52 0z" fill="#4A120A" />;
  else if (speaking) mouth = <ellipse cx={200} cy={244} rx={16 - flap * 3} ry={3 + flap * 11} fill="#4A120A" />;
  else if (face === "think") mouth = <path d="M184 248 q16 -5 32 2" stroke="#4A120A" strokeWidth={7} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M176 240 q24 22 48 0 q-24 8 -48 0z" fill="#4A120A" />;

  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2 + slideX,
        top: y - 240 * s + hopY,
        width: size,
        height: 480 * s,
        opacity: appear,
        transform: `scaleX(${flip ? -1 : 1})`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg viewBox="0 0 400 480" width={size} height={480 * s} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="sidSkin" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#E9B288" /><stop offset="1" stopColor="#AE7148" /></radialGradient>
          <linearGradient id="sidHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8B6CFF" /><stop offset="1" stopColor="#4E30D0" /></linearGradient>
          <linearGradient id="sidHood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A4BEA" /><stop offset="1" stopColor="#3A1FB0" /></linearGradient>
          <linearGradient id="sidHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2418" /><stop offset="1" stopColor="#1A0F0A" /></linearGradient>
          <radialGradient id="sidEye" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#5A3A1A" /><stop offset="1" stopColor="#140A04" /></radialGradient>
          <filter id="sidSoft"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <ellipse cx={200} cy={462} rx={110 * (1 + hopY / 300)} ry={14} fill="#000" opacity={0.35} filter="url(#sidSoft)" />
        <g transform={`translate(200 460) scale(${1 / land} ${land * breathe}) translate(-200 -460)`}>
          <rect x={155} y={370} width={38} height={78} rx={15} fill="#2B3A5E" />
          <rect x={207} y={370} width={38} height={78} rx={15} fill="#2B3A5E" />
          <path d="M140 448 q30 -20 62 0 v8 h-62z M198 448 q30 -20 62 0 v8 h-62z" fill="#FFFFFF" />
          <path d="M140 452 h62 M198 452 h62" stroke="#FF4D6D" strokeWidth={4} />
          <path d="M108 300 q92 -40 184 0 l14 92 q-106 26 -212 0z" fill="url(#sidHood)" />
          <path d="M130 288 q70 40 140 0 q-10 -22 -70 -26 q-60 4 -70 26z" fill="url(#sidHood2)" />
          <rect x={160} y={340} width={80} height={34} rx={12} fill="#3A1FB0" opacity={0.55} />
          <line x1={182} y1={300} x2={178} y2={340} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          <line x1={218} y1={300} x2={222} y2={340} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          <circle cx={178} cy={342} r={5} fill="#FFD33D" />
          <circle cx={222} cy={342} r={5} fill="#FFD33D" />
          {arm(122, 312, lu, lf)}
          <g transform={`rotate(${tilt} 200 260)`}>
            <rect x={178} y={250} width={44} height={40} rx={12} fill={SKIN} />
            <circle cx={102} cy={182} r={17} fill="url(#sidSkin)" />
            <circle cx={298} cy={182} r={17} fill="url(#sidSkin)" />
            <ellipse cx={200} cy={172} rx={98} ry={106} fill="url(#sidSkin)" />
            <path d="M106 196 q8 62 94 80 q86 -18 94 -80 q-10 30 -34 42 q-60 -6 -120 0 q-24 -12 -34 -42z" fill="url(#sidHair)" opacity={0.92} />
            <ellipse cx={200} cy={244} rx={34} ry={17} fill="#C68C60" />
            <path d="M170 228 q30 -12 60 0 q-10 6 -30 4 q-20 2 -30 -4z" fill="#1A0F0A" />
            <path d="M100 168 q-12 -78 40 -108 q40 -26 92 -14 q60 6 78 56 q10 34 -6 66 q-6 -38 -30 -54 q-30 18 -78 14 q-50 -4 -72 -28 q-18 30 -24 68z" fill="url(#sidHair)" />
            <path d="M150 72 q50 -40 110 -10 q-40 -6 -70 10z" fill="#4A2E1E" opacity={0.8} />
            <path d={brows} stroke="#1A0F0A" strokeWidth={9} fill="none" strokeLinecap="round" />
            {eye(162)}
            {eye(238)}
            <path d="M196 196 q4 18 -4 24 q8 4 14 -2" stroke="#9A5E36" strokeWidth={5} fill="none" strokeLinecap="round" />
            {mouth}
          </g>
          {arm(278, 310, ru, rf)}
        </g>
      </svg>
    </div>
  );
};
