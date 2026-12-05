import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, HIGHLIGHT, INK } from "./theme";

export type Caption = { text: string; start: number; end: number };

const isLoud = (w: string) => {
  const letters = w.replace(/[^A-Za-z]/g, "");
  return letters.length > 1 && letters === letters.toUpperCase();
};

// Big Roman-script captions, 2-4 words at a time; ALL-CAPS words in the script are highlighted.
export const Captions: React.FC<{ captions: Caption[]; y?: number }> = ({ captions, y = 1240 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cur = captions.find((c) => t >= c.start && t < c.end);
  if (!cur) return null;
  const local = t - cur.start;
  const pop = interpolate(local, [0, 0.12], [0.85, 1], { extrapolateRight: "clamp" });
  const words = cur.text.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: y,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 82,
        lineHeight: 1.15,
        color: INK,
        transform: `scale(${pop})`,
        textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.6)",
        WebkitTextStroke: "3px rgba(0,0,0,0.6)",
      }}
    >
      {words.map((w, i) => (
        <span key={i} style={{ color: isLoud(w) ? HIGHLIGHT : INK }}>
          {w + (i < words.length - 1 ? " " : "")}
        </span>
      ))}
    </div>
  );
};
