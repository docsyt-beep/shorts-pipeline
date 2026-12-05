import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mascot } from "./Mascot";
import { FONT, HIGHLIGHT, INK } from "./theme";

type SceneProps = { dur: number; accent: string };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RAINBOW = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#0A84FF", "#5E5CE6", "#BF5AF2"];

const Title: React.FC<{ text: string; y: number; size?: number; color?: string; delay?: number }> = ({ text, y, size = 96, color = INK, delay = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", top: y, left: 50, right: 50, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, color, transform: `scale(${s})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
      {text}
    </div>
  );
};

const Sun: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 90, color = "#FFE066" }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`rotate(${f * 0.6} ${x} ${y})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={x + Math.cos(a) * (r + 18)} y1={y + Math.sin(a) * (r + 18)} x2={x + Math.cos(a) * (r + 55)} y2={y + Math.sin(a) * (r + 55)} stroke={color} strokeWidth={10} strokeLinecap="round" />;
        })}
      </g>
      <circle cx={x} cy={y} r={r + 30} fill={color} opacity={0.2} />
      <circle cx={x} cy={y} r={r} fill={color} />
    </svg>
  );
};

// 1. Hook: white sun, a question, the mascot looking up.
const Hook: React.FC<SceneProps> = ({ accent }) => {
  const f = useCurrentFrame();
  const q = interpolate(f, [20, 30], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1150, background: "linear-gradient(#4FA3FF, rgba(79,163,255,0))", opacity: 0.55 }} />
      <Sun x={820} y={330} color="#FFFFFF" />
      <Title text="AASMAAN" y={480} size={120} />
      <Title text="BLUE KYUN HAI?" y={610} size={120} color={HIGHLIGHT} delay={6} />
      <Mascot x={300} y={990} size={300} mood="curious" look={[0.6, -1]} color={accent} />
      <div style={{ position: "absolute", left: 420, top: 800, fontFamily: FONT, fontWeight: 900, fontSize: 140, color: HIGHLIGHT, opacity: q, transform: `rotate(12deg) scale(${0.6 + 0.4 * q})` }}>?</div>
    </AbsoluteFill>
  );
};

// 2. White light splits into a rainbow through a prism.
const Spectrum: React.FC<SceneProps> = ({ accent }) => {
  const f = useCurrentFrame();
  const beam = interpolate(f, [0, 15], [0, 1], clamp);
  const fan = interpolate(f, [15, 40], [0, 1], clamp);
  const px = 540, py = 560;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={60} y1={560} x2={60 + (px - 120 - 60) * beam} y2={560} stroke="#FFFFFF" strokeWidth={26} strokeLinecap="round" />
        {RAINBOW.map((c, i) => {
          const ang = ((i - 3) * 7 * Math.PI) / 180;
          const len = 420 * fan;
          return <line key={c} x1={px + 60} y1={py} x2={px + 60 + Math.cos(ang) * len} y2={py + Math.sin(ang) * len} stroke={c} strokeWidth={22} strokeLinecap="round" />;
        })}
        <polygon points={`${px},${py - 170} ${px - 130},${py + 110} ${px + 130},${py + 110}`} fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth={6} />
      </svg>
      <Title text="WHITE = SAB COLOURS" y={250} size={78} />
      <Mascot x={850} y={980} size={260} mood="happy" look={[-1, -0.5]} color={accent} />
    </AbsoluteFill>
  );
};

// 3. Light enters the atmosphere and hits tiny air molecules.
const Atmosphere: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const mols = Array.from({ length: 26 }, (_, i) => ({ x: 90 + ((i * 167) % 900), y: 600 + ((i * 97) % 340) }));
  const rays = [200, 420, 640, 860];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={540} cy={2700} r={1720} fill="#1E66C9" opacity={0.25} />
        <circle cx={540} cy={2700} r={1640} fill="#1F8F5A" />
        <circle cx={540} cy={2700} r={1640} fill="none" stroke="#7CC4FF" strokeWidth={10} opacity={0.6} />
        {rays.map((x, i) => {
          const t = ((f + i * 9) % 45) / 45;
          return <line key={x} x1={x - 160} y1={400} x2={x - 160 + 160 * t} y2={400 + 480 * t} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.9} />;
        })}
        {mols.map((m, i) => (
          <circle key={i} cx={m.x + Math.sin(f / 5 + i) * 8} cy={m.y + Math.cos(f / 6 + i) * 8} r={14} fill="#A5D8FF" stroke="#FFFFFF" strokeWidth={3} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 990, fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#FFFFFF" }}>● = hawa ke molecules</div>
      <Title text="ATMOSPHERE" y={260} size={96} color="#7CC4FF" />
    </AbsoluteFill>
  );
};

// 4. Short blue waves scatter everywhere; long red waves pass straight through.
const Scatter: React.FC<SceneProps> = () => {
  const f = useCurrentFrame();
  const cx = 540, cy = 700;
  const wave = (y: number, amp: number, wl: number, color: string, toX: number) => {
    const pts = [];
    for (let x = 60; x <= toX; x += 6) pts.push(`${x},${y + amp * Math.sin(((x - f * 8) * 2 * Math.PI) / wl)}`);
    return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />;
  };
  const burst = interpolate(f % 40, [0, 40], [0, 1]);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {wave(470, 40, 300, "#FF3B30", 1020)}
        {wave(700, 32, 90, "#0A84FF", cx - 30)}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI * 2) / 10;
          const r1 = 60 + burst * 260;
          return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * (r1 + 50)} y2={cy + Math.sin(a) * (r1 + 50)} stroke="#0A84FF" strokeWidth={10} strokeLinecap="round" opacity={1 - burst} />;
        })}
        <circle cx={cx} cy={cy} r={34} fill="#A5D8FF" stroke="#FFFFFF" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 340, fontFamily: FONT, fontWeight: 800, fontSize: 50, color: "#FF6B60" }}>RED: lambi wave → seedha nikal gayi</div>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1040, fontFamily: FONT, fontWeight: 800, fontSize: 50, color: "#5AB0FF" }}>BLUE: chhoti wave → har taraf bikhri</div>
      <Title text="SCATTERING" y={180} size={90} color={HIGHLIGHT} />
    </AbsoluteFill>
  );
};

// 5. Scattered blue arrives at your eyes from every direction.
const Eyes: React.FC<SceneProps> = ({ accent }) => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [0, 30], [0, 1], clamp);
  const tx = 540, ty = 840;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1150, background: "linear-gradient(#1E7BFF, rgba(30,123,255,0.15))", opacity: fill }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#FFFFFF" /></marker>
        </defs>
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI + (i * Math.PI) / 8;
          const t = ((f + i * 5) % 30) / 30;
          const r = 620 - 420 * t;
          return <line key={i} x1={tx + Math.cos(a) * (r + 90)} y1={ty - 60 + Math.sin(a) * (r + 90)} x2={tx + Math.cos(a) * r} y2={ty - 60 + Math.sin(a) * r} stroke="#FFFFFF" strokeWidth={9} markerEnd="url(#ar)" strokeLinecap="round" />;
        })}
      </svg>
      <Mascot x={tx} y={ty + 120} size={360} mood="happy" look={[0, -1]} color={accent} />
    </AbsoluteFill>
  );
};

// 6. Sunset: a longer path through air turns the sky orange and red.
const Sunset: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, Math.max(dur - 20, 30)], [0, 1], clamp);
  const sunY = interpolate(t, [0, 1], [300, 900]);
  const top = t < 0.5 ? "#2F7BFF" : "#7A2E8E";
  const bottom = t < 0.5 ? "#8FC5FF" : "#FF7A2F";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1000, background: `linear-gradient(${top}, ${bottom})`, opacity: 0.9 }} />
      <Sun x={540} y={sunY} r={95} color={t < 0.5 ? "#FFE066" : "#FF8A3D"} />
      <div style={{ position: "absolute", top: 960, left: 0, right: 0, height: 200, background: "#151A3A" }} />
      <Title text={t < 0.5 ? "DOPAHAR" : "SHAAM"} y={160} size={100} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 48, color: "#FFB27A" }}>lamba raasta = blue gayab</div>
    </AbsoluteFill>
  );
};

// 7. Payoff: on Mars it's reversed, reddish day and blue sunset.
const Mars: React.FC<SceneProps> = ({ dur, accent }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 10 } });
  const late = f > dur * 0.55;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1150, background: late ? "linear-gradient(#3B2A4F, #5AA9FF)" : "linear-gradient(#C98A5A, #E8B48A)", opacity: 0.85 }} />
      {late ? <Sun x={540} y={760} r={70} color="#CFE8FF" /> : null}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {late ? <rect x={0} y={960} width={1080} height={190} fill="#8E2F08" /> : null}
        <g transform={`translate(540 560) scale(${late ? 0 : pop})`}>
          <circle r={230} fill="#C1440E" />
          <circle cx={-70} cy={-40} r={40} fill="#8E2F08" />
          <circle cx={80} cy={60} r={28} fill="#8E2F08" />
          <circle cx={20} cy={-110} r={18} fill="#8E2F08" />
        </g>
      </svg>
      <Title text={late ? "SUNSET = BLUE!" : "MARS PAR ULTA!"} y={180} size={100} color={late ? "#9AD0FF" : HIGHLIGHT} />
      <Mascot x={820} y={1000} size={260} mood="shock" look={[-0.8, -0.6]} color={accent} />
    </AbsoluteFill>
  );
};

// 8. Close: ask for the next question.
const Outro: React.FC<SceneProps> = ({ accent }) => (
  <AbsoluteFill>
    <Title text="AGLA SAWAAL?" y={300} size={120} color={HIGHLIGHT} />
    <div style={{ position: "absolute", left: 200, top: 520, width: 680, height: 220, borderRadius: 50, background: "#FFFFFF", fontFamily: FONT, fontWeight: 800, fontSize: 64, color: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
      💬 Comment karo!
    </div>
    <Mascot x={540} y={980} size={320} mood="wave" color={accent} />
  </AbsoluteFill>
);

export const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook,
  spectrum: Spectrum,
  atmosphere: Atmosphere,
  scatter: Scatter,
  eyes: Eyes,
  sunset: Sunset,
  mars: Mars,
  outro: Outro,
};
