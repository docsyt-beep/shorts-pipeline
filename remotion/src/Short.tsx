import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Caption, Captions } from "./Captions";
import { SCENES } from "./scenes";
import { accentFor, BG, FONT } from "./theme";

export type SceneTiming = { visual: string; start: number; speech: number; end: number; captions: Caption[] };
export type Timeline = { id: string; category: string; duration: number; scenes: SceneTiming[] };
export type ShortProps = { id: string; timeline: Timeline | null };

const Stars: React.FC = () => {
  const f = useCurrentFrame();
  const stars = Array.from({ length: 60 }, (_, i) => ({
    x: (i * 379) % 1080,
    y: (i * 613) % 1920,
    r: 1.5 + ((i * 7) % 3),
    p: i * 0.7,
  }));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={0.25 + 0.25 * Math.sin(f / 15 + s.p)} />
      ))}
    </svg>
  );
};

const Progress: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: (1080 * f) / durationInFrames, background: color }} />;
};

const Brand: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color, opacity: 0.85 }}>
    DIMAAG KHOL
  </div>
);

export const Short: React.FC<ShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig();
  if (!timeline) return <AbsoluteFill style={{ background: BG }} />;
  const accent = accentFor(timeline.category);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #1B2350 0%, ${BG} 70%)`, overflow: "hidden" }}>
      <Stars />
      {timeline.scenes.map((sc, i) => {
        const from = Math.round(sc.start * fps);
        const next = timeline.scenes[i + 1];
        const to = Math.round((next ? next.start : timeline.duration) * fps);
        const Scene = SCENES[sc.visual];
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <SceneFrame dur={to - from}>{Scene ? <Scene dur={to - from} accent={accent} /> : null}</SceneFrame>
          </Sequence>
        );
      })}
      <Captions captions={timeline.scenes.flatMap((s) => s.captions)} />
      <Brand color={accent} />
      <Progress color={accent} />
    </AbsoluteFill>
  );
};

// Every scene slides up and fades in over its first 8 frames.
const SceneFrame: React.FC<{ dur: number; children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const dy = interpolate(f, [0, 8], [60, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${dy}px)` }}>{children}</AbsoluteFill>;
};
