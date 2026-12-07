import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Caption, Captions } from "./Captions";
import { clamp, EASE_IN, Finish } from "./fx";
import { SCENES } from "./scenes";
import { accentFor, BG, FONT } from "./theme";

export type SceneTiming = { visual: string; start: number; speech: number; end: number; captions: Caption[] };
export type Timeline = { id: string; category: string; duration: number; scenes: SceneTiming[] };
export type ShortProps = { id: string; timeline: Timeline | null };

const Progress: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: (1080 * f) / durationInFrames, background: color, boxShadow: `0 0 18px ${color}` }} />;
};

const Brand: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: 8, color, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
    SID EXPLAINS
  </div>
);

// Camera: each scene whips in (slide + blur settle), slowly pushes in, and lifts out at the end.
// The first scene skips the whip-in so frame 1 already shows the hook visual (hook rule).
const SceneFrame: React.FC<{ dur: number; first?: boolean; children: React.ReactNode }> = ({ dur, first = false, children }) => {
  const f = useCurrentFrame();
  const enter = first ? 1 : interpolate(f, [0, 11], [0, 1], { ...clamp, easing: EASE_IN });
  const exit = interpolate(f, [dur - 7, dur], [0, 1], clamp);
  const push = interpolate(f, [0, dur], [1, 1.045], clamp);
  const scale = push * (1.08 - 0.08 * enter) * (1 + exit * 0.06);
  const blur = (1 - enter) * 16 + exit * 10;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - enter) * 140}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.min(1, enter * 1.6) }}>
      {children}
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig();
  if (!timeline) return <AbsoluteFill style={{ background: BG }} />;
  const accent = accentFor(timeline.category);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {timeline.scenes.map((sc, i) => {
        const from = Math.round(sc.start * fps);
        const next = timeline.scenes[i + 1];
        const to = Math.round((next ? next.start : timeline.duration) * fps);
        const Scene = SCENES[sc.visual];
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <SceneFrame dur={to - from} first={i === 0}>{Scene ? <Scene dur={to - from} accent={accent} talking={[[0, sc.speech]]} /> : null}</SceneFrame>
          </Sequence>
        );
      })}
      <Captions captions={timeline.scenes.flatMap((s) => s.captions)} />
      <Finish />
      <Brand color={accent} />
      <Progress color={accent} />
    </AbsoluteFill>
  );
};
