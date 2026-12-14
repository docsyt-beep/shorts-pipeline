import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_POP } from "./fx";
import { FONT, HIGHLIGHT, INK } from "./theme";

export type Caption = { text: string; start: number; end: number };

const isLoud = (w: string) => {
  const letters = w.replace(/[^A-Za-z]/g, "");
  return letters.length > 1 && letters === letters.toUpperCase();
};

// Big Roman-script captions, 2-4 words at a time. Each word pops in as it is spoken;
// ALL-CAPS words in the script are highlighted and get a bigger pop.
export const Captions: React.FC<{ captions: Caption[]; y?: number }> = ({ captions, y = 1330 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cur = captions.find((c) => t >= c.start && t < c.end);
  if (!cur) return null;
  const words = cur.text.split(" ");
  const span = cur.end - cur.start;
  return (
    <div style={{ position: "absolute", left: 80, right: 150, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 84, lineHeight: 1.18 }}>
      {words.map((w, i) => {
        const at = cur.start + (span * i) / Math.max(words.length, 1) * 0.85;
        const p = interpolate(t, [at, at + 0.18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_POP });
        const loud = isLoud(w);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 16px",
              color: loud ? HIGHLIGHT : INK,
              opacity: p > 0 ? 1 : 0,
              transform: `translateY(${(1 - p) * 26}px) scale(${(loud ? 1.06 : 1) * (0.7 + 0.3 * p)})`,
              WebkitTextStroke: "4px rgba(0,0,0,0.75)",
              paintOrder: "stroke fill",
              textShadow: "0 7px 0 rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.5)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
