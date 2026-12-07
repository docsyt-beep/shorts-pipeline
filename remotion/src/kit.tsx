import React from "react";
import { clamp, EASE_IN, EASE_POP, prog, STD, useT } from "./fx";
import { FONT, INK } from "./theme";
import { interpolate } from "remotion";

// Reusable scene parts (props-driven) so later Shorts can build scenes from them.
// Coordinates are in the 1080x1920 frame.

const svgFull = { position: "absolute" as const, inset: 0 };

// ---------- HeadProfile: side view of a head facing right ----------
// Local anchor points (before scale): MOUTH = (172, 105), EAR = (-20, 30).
export const HEAD_MOUTH: [number, number] = [172, 105];
export const HEAD_EAR: [number, number] = [-20, 30];
export const headPoint = (x: number, y: number, s: number, p: [number, number]): [number, number] => [x + p[0] * s, y + p[1] * s];

export const HeadProfile: React.FC<{
  x: number; y: number; s?: number;
  xray?: number; // 0..1: skull and inner ear show through
  talking?: boolean;
  earGlow?: number; // 0..1
  shake?: number; // px of vibration
  skin?: string;
}> = ({ x, y, s = 1, xray = 0, talking = false, earGlow = 0, shake = 0, skin = "#E9A97C" }) => {
  const t = useT();
  const jaw = talking ? Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3 + 1)) * 10 : 0;
  const jx = shake ? Math.sin(t * 70) * shake : 0;
  const outline = `M -150 -60 C -165 -210 110 -250 160 -90 L 176 -25 L 205 28 L 172 46 L 176 82 L 166 ${98 + jaw * 0.3} L 176 ${116 + jaw} L 150 ${165 + jaw} C 120 ${200 + jaw} 40 205 10 190 L 14 320 L -112 320 L -118 165 C -170 100 -165 20 -150 -60 Z`;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <filter id="hglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id="hskin" cx="60%" cy="35%" r="75%"><stop offset="0" stopColor={skin} /><stop offset="1" stopColor="#B9744C" /></radialGradient>
      </defs>
      <g transform={`translate(${x + jx} ${y}) scale(${s})`}>
        <path d={outline} fill="#000" opacity={0.3} transform="translate(10 14)" />
        <path d={outline} fill="url(#hskin)" stroke="#2A1408" strokeWidth={6} strokeLinejoin="round" opacity={1 - xray * 0.55} />
        {/* hair */}
        <path d="M -152 -50 C -170 -220 120 -265 165 -95 C 110 -150 20 -150 -40 -120 C -90 -95 -110 -40 -120 10 Z" fill="#1A0F0A" opacity={1 - xray * 0.7} />
        {/* eye + brow */}
        <ellipse cx={120} cy={-20} rx={12} ry={15} fill="#1A0F0A" opacity={1 - xray} />
        <path d="M100 -48 q22 -10 44 2" stroke="#1A0F0A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - xray} />
        {/* ear */}
        <ellipse cx={-20} cy={30} rx={32} ry={48} fill="#D08A5E" stroke="#2A1408" strokeWidth={5} opacity={1 - xray * 0.6} />
        <path d="M-28 8 q18 6 10 30 q-8 16 6 26" stroke="#8E4E2E" strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - xray * 0.6} />
        {earGlow > 0 ? <circle cx={-20} cy={30} r={60} fill="#7CF3FF" opacity={0.6 * earGlow} filter="url(#hglow)" /> : null}
        {xray > 0 ? (
          <g opacity={xray}>
            <path d="M -135 -55 C -150 -200 105 -230 150 -85 L 160 -10 C 150 40 130 60 110 70 L 40 80 L -60 90 C -110 70 -140 20 -135 -55 Z" fill="#FFFFFF" fillOpacity={0.12} stroke="#F4F7FF" strokeWidth={8} />
            <path d="M 30 85 L 150 95 L 140 150 C 110 180 60 180 30 150 Z" fill="#FFFFFF" fillOpacity={0.12} stroke="#F4F7FF" strokeWidth={7} />
            <ellipse cx={95} cy={-15} rx={30} ry={26} fill="#0B1026" opacity={0.7} />
            {/* inner ear (snail) */}
            <path d="M-20 30 m-22 0 a22 22 0 1 1 22 22 a14 14 0 1 1 10 -14 a7 7 0 1 1 -8 6" stroke="#FFB347" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ---------- Arcs: sound pulses spreading from a point ----------
export const Arcs: React.FC<{ x: number; y: number; dir?: number; spread?: number; color?: string; count?: number; speed?: number; maxR?: number; start?: number; width?: number }> = ({ x, y, dir = 0, spread = 70, color = "#7CF3FF", count = 4, speed = 1, maxR = 320, start = 0, width = 12 }) => {
  const t = useT();
  if (t < start) return null;
  const a1 = ((dir - spread / 2) * Math.PI) / 180, a2 = ((dir + spread / 2) * Math.PI) / 180;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: count }, (_, i) => {
        const k = ((t - start) * speed + i / count) % 1;
        const r = 30 + k * maxR;
        const d = `M ${x + Math.cos(a1) * r} ${y + Math.sin(a1) * r} A ${r} ${r} 0 0 1 ${x + Math.cos(a2) * r} ${y + Math.sin(a2) * r}`;
        return <path key={i} d={d} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" opacity={(1 - k) * 0.95} />;
      })}
    </svg>
  );
};

// ---------- Travel: a path that draws itself, with dots flowing along it ----------
// Cubic path from a to b with controls c1, c2.
type P = [number, number];
const bez = (a: P, c1: P, c2: P, b: P, k: number): P => {
  const u = 1 - k;
  return [0, 1].map((j) => u * u * u * a[j] + 3 * u * u * k * c1[j] + 3 * u * k * k * c2[j] + k * k * k * b[j]) as P;
};
export const Travel: React.FC<{ a: P; c1: P; c2: P; b: P; color: string; start?: number; drawDur?: number; dots?: number; speed?: number; width?: number; opacity?: number }> = ({ a, c1, c2, b, color, start = 0, drawDur = 0.8, dots = 6, speed = 0.6, width = 10, opacity = 1 }) => {
  const t = useT();
  const draw = prog(t, start, drawDur, EASE_IN);
  if (draw <= 0) return null;
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n * draw; i++) pts.push(bez(a, c1, c2, b, i / n).join(","));
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
      <defs><filter id={`tg${color.slice(1)}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter></defs>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width * 3} opacity={0.3} filter={`url(#tg${color.slice(1)})`} />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeDasharray="22 18" strokeDashoffset={-t * 80} strokeLinecap="round" />
      {draw >= 1
        ? Array.from({ length: dots }, (_, i) => {
            const k = ((t - start) * speed + i / dots) % 1;
            const [px, py] = bez(a, c1, c2, b, k);
            return <circle key={i} cx={px} cy={py} r={width * 1.3} fill="#FFFFFF" stroke={color} strokeWidth={5} />;
          })
        : null}
    </svg>
  );
};

// ---------- Waveform: audio bars; low = big slow waves, high = thin fast ones ----------
export const Waveform: React.FC<{ x: number; y: number; w: number; h: number; color: string; freq?: number; thick?: number; bars?: number; start?: number; live?: boolean }> = ({ x, y, w, h, color, freq = 1, thick = 14, bars = 28, start = 0, live = true }) => {
  const t = useT();
  const grow = prog(t, start, STD, EASE_POP);
  const gap = w / bars;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: bars }, (_, i) => {
        const ph = i * 0.55 * freq - (live ? t * 6 * freq : 0);
        const amp = (0.25 + 0.75 * Math.abs(Math.sin(ph) * Math.sin(ph * 0.37 + 1))) * grow;
        const bh = Math.max(thick, h * amp);
        return <rect key={i} x={x + i * gap + (gap - thick) / 2} y={y - bh / 2} width={thick} height={bh} rx={thick / 2} fill={color} />;
      })}
    </svg>
  );
};

// ---------- Phone: a phone frame with content inside ----------
export const Phone: React.FC<{ x: number; y: number; w: number; h: number; enter?: number; tilt?: number; children?: React.ReactNode }> = ({ x, y, w, h, enter = 0, tilt = -4, children }) => {
  const t = useT();
  const p = prog(t, enter, STD, EASE_POP);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 56, background: "#0E1330", border: "14px solid #2B2F4A", boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 60px rgba(255,59,48,0.25)", transform: `scale(${1.25 - 0.25 * p}) rotate(${tilt * p + Math.sin(t * 1.4) * 1.2}deg)`, opacity: Math.min(1, p * 2), overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 14, left: "50%", width: 110, height: 26, marginLeft: -55, borderRadius: 13, background: "#2B2F4A" }} />
      {children}
    </div>
  );
};

// ---------- Mic: a studio microphone that glows when it hears sound ----------
export const Mic: React.FC<{ x: number; y: number; s?: number; level?: number }> = ({ x, y, s = 1, level = 0 }) => (
  <svg width={1080} height={1920} style={svgFull}>
    <defs>
      <linearGradient id="micG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5B6280" /><stop offset="0.5" stopColor="#D9DEF2" /><stop offset="1" stopColor="#5B6280" /></linearGradient>
      <filter id="micGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-40} rx={120} ry={150} fill="#7CF3FF" opacity={0.5 * level} filter="url(#micGlow)" />
      <rect x={-75} y={-170} width={150} height={240} rx={75} fill="url(#micG)" stroke="#1B1F38" strokeWidth={8} />
      {[-120, -90, -60, -30, 0, 30].map((yy) => <line key={yy} x1={-62} y1={yy} x2={62} y2={yy} stroke="#1B1F38" strokeWidth={5} opacity={0.5} />)}
      <path d="M -105 0 Q -105 130 0 130 Q 105 130 105 0" stroke="#AEB4CC" strokeWidth={14} fill="none" />
      <rect x={-10} y={130} width={20} height={110} fill="#AEB4CC" />
      <rect x={-90} y={235} width={180} height={24} rx={12} fill="#AEB4CC" />
    </g>
  </svg>
);

// ---------- EQBars: an equaliser; `boost(i)` returns extra height 0..1 per bar ----------
export const EQBars: React.FC<{ x: number; y: number; w: number; h: number; n?: number; boost?: (i: number, t: number) => number; colorLow?: string; colorHigh?: string; labels?: [string, string] }> = ({ x, y, w, h, n = 9, boost = (_i: number, _t: number) => 0, colorLow = "#FF8A3D", colorHigh = "#7CF3FF", labels }) => {
  const t = useT();
  const gap = w / n;
  const bw = gap * 0.68;
  return (
    <>
      <svg width={1080} height={1920} style={svgFull}>
        {Array.from({ length: n }, (_, i) => {
          const base = 0.28 + 0.12 * Math.abs(Math.sin(t * 5 + i * 1.3));
          const hh = h * Math.min(1, base + boost(i, t));
          const c = i < n / 2 ? colorLow : colorHigh;
          return (
            <g key={i}>
              <rect x={x + i * gap} y={y - h} width={bw} height={h} rx={18} fill="#FFFFFF" opacity={0.06} />
              <rect x={x + i * gap} y={y - hh} width={bw} height={hh} rx={18} fill={c} />
            </g>
          );
        })}
      </svg>
      {labels ? (
        <>
          <div style={{ position: "absolute", left: x, top: y + 18, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: colorLow }}>{labels[0]}</div>
          <div style={{ position: "absolute", left: x + w - 300, width: 300 - (gap - bw), top: y + 18, textAlign: "right", fontFamily: FONT, fontWeight: 800, fontSize: 40, color: colorHigh }}>{labels[1]}</div>
        </>
      ) : null}
    </>
  );
};

// ---------- CompareBars: vertical bars that grow to values 0..1, one after another ----------
export const CompareBars: React.FC<{ x: number; y: number; h: number; items: { label: string; value: number; color: string; at: number }[]; bw?: number; gap?: number }> = ({ x, y, h, items, bw = 220, gap = 120 }) => {
  const t = useT();
  return (
    <>
      {items.map((it, i) => {
        const p = interpolate(t, [it.at, it.at + 0.7], [0, it.value], { ...clamp, easing: EASE_POP });
        const left = x + i * (bw + gap);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left, top: y - h, width: bw, height: h, borderRadius: 28, background: "rgba(255,255,255,0.06)" }} />
            <div style={{ position: "absolute", left, top: y - h * p, width: bw, height: h * p, borderRadius: 28, background: it.color, boxShadow: `0 0 50px ${it.color}66` }} />
            <div style={{ position: "absolute", left: left - 30, width: bw + 60, top: y + 20, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK, opacity: prog(t, it.at, 0.3) }}>{it.label}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------- ChoiceCards: numbered next-topic choices that pop in and pulse ----------
export const ChoiceCards: React.FC<{ x: number; y: number; w: number; options: string[]; colors?: string[]; start?: number }> = ({ x, y, w, options, colors = ["#FF6B6B", "#3B82F6"], start = 0.3 }) => {
  const t = useT();
  return (
    <>
      {options.map((o, i) => {
        const p = prog(t, start + i * 0.35, STD, EASE_POP);
        const pulse = 1 + 0.025 * Math.sin(t * 5 + i * 2);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + i * 190, width: w, height: 160, borderRadius: 40, background: "rgba(10,14,40,0.82)", border: `6px solid ${colors[i % colors.length]}`, boxShadow: `0 0 50px ${colors[i % colors.length]}55`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", boxSizing: "border-box", transform: `translateX(${(1 - p) * (i % 2 ? 400 : -400)}px) scale(${pulse})`, opacity: Math.min(1, p * 2), fontFamily: FONT, fontWeight: 800, fontSize: 50, color: INK }}>
            <span style={{ flex: "0 0 96px", height: 96, borderRadius: 48, background: colors[i % colors.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60, fontWeight: 900 }}>{i + 1}</span>
            <span style={{ whiteSpace: "nowrap" }}>{o}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- Badge: a small spinning starburst with a word (re-hooks, "twist") ----------
export const Badge: React.FC<{ x: number; y: number; text: string; color?: string; at: number; r?: number }> = ({ x, y, text, color = "#FFD60A", at, r = 120 }) => {
  const t = useT();
  const p = prog(t, at, STD, EASE_POP);
  if (p <= 0) return null;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    const rr = i % 2 ? r * 0.78 : r;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, transform: `scale(${p}) rotate(${(1 - p) * -40 + Math.sin(t * 3) * 6}deg)` }}>
      <svg width={r * 2} height={r * 2} style={{ position: "absolute", inset: 0 }}>
        <polygon points={pts} transform={`translate(${r} ${r}) rotate(${t * 20})`} fill={color} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: r * 0.36, color: "#111827", textAlign: "center", lineHeight: 1 }}>{text}</div>
    </div>
  );
};

// ---------- XMark: a drawn cross (for "not this one") ----------
export const XMark: React.FC<{ x: number; y: number; size?: number; at: number; color?: string }> = ({ x, y, size = 70, at, color = "#FF3B30" }) => {
  const t = useT();
  const p = prog(t, at, 0.35, EASE_IN);
  if (p <= 0) return null;
  const h = size / 2;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <line x1={x - h} y1={y - h} x2={x - h + size * p} y2={y - h + size * p} stroke={color} strokeWidth={16} strokeLinecap="round" />
      <line x1={x + h} y1={y - h} x2={x + h - size * Math.max(0, p * 2 - 1)} y2={y - h + size * Math.max(0, p * 2 - 1)} stroke={color} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};
