import React from "react";
import { clamp, EASE_IN, EASE_POP, EASE_SOFT, prog, STD, useT } from "./fx";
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
export const ChoiceCards: React.FC<{ x: number; y: number; w: number; options: string[]; colors?: string[]; start?: number; focus?: number[] }> = ({ x, y, w, options, colors = ["#FF6B6B", "#3B82F6"], start = 0.3, focus }) => {
  const t = useT();
  return (
    <>
      {options.map((o, i) => {
        const p = prog(t, start + i * 0.35, STD, EASE_POP);
        const f = focus && focus[i] !== undefined ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - focus[i]) / 1.6)) * Math.PI)) : 0; // pop the card while its option is read
        const pulse = 1 + 0.02 * Math.sin(t * 5 + i * 2) + 0.04 * f;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + i * 190, width: w, height: 160, borderRadius: 40, background: "rgba(10,14,40,0.82)", border: `6px solid ${colors[i % colors.length]}`, boxShadow: `0 0 ${50 + 70 * f}px ${colors[i % colors.length]}${f > 0.3 ? "CC" : "55"}`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", boxSizing: "border-box", transform: `translateX(${(1 - p) * (i % 2 ? 400 : -400)}px) scale(${pulse})`, opacity: Math.min(1, p * 2), fontFamily: FONT, fontWeight: 800, fontSize: 50, color: INK }}>
            <span style={{ flex: "0 0 96px", height: 96, borderRadius: 48, background: colors[i % colors.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60, fontWeight: 900 }}>{i + 1}</span>
            <span style={{ whiteSpace: "nowrap" }}>{o}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- Badge: a small spinning starburst with a word (re-hooks, "twist") ----------
export const Badge: React.FC<{ x: number; y: number; text: string; color?: string; at: number; r?: number; textScale?: number }> = ({ x, y, text, color = "#FFD60A", at, r = 120, textScale = 0.36 }) => {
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
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: r * textScale, color: "#111827", textAlign: "center", lineHeight: 1 }}>{text}</div>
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

// ================= Added for Short 003 (reusable: planets, speed, wind, debris, chai) =================

// ---------- Stars: twinkling starfield background ----------
export const Stars: React.FC<{ count?: number; seed?: number; drift?: number }> = ({ count = 90, seed = 3, drift = 6 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: count }, (_, i) => {
        const k = i * 131 + seed * 17;
        const x = (((k * 37) % 1080) - t * drift * ((i % 3) + 1) + 2160) % 1080;
        const y = (k * 71) % 1920;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + (i % 4) * 0.6) + i));
        return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#FFFFFF" opacity={tw * 0.8} />;
      })}
    </svg>
  );
};

// ---------- Planet: a pseudo-3D globe. `rot` (degrees) is the spin angle, so a scene can spin, stop or jolt it. ----------
// lands: [longitude, latitude, rx, ry] with rx/ry as a fraction of the radius.
export type Land = [number, number, number, number];
export const EARTH_LANDS: Land[] = [
  [-100, 45, 0.34, 0.2], [-85, 20, 0.12, 0.12], [-60, -15, 0.18, 0.28], [15, 50, 0.2, 0.1],
  [20, 5, 0.22, 0.32], [80, 22, 0.13, 0.15], [95, 48, 0.36, 0.14], [135, -25, 0.2, 0.12], [0, -82, 0.6, 0.1],
];
export const Planet: React.FC<{
  x: number; y: number; r: number; rot: number; id: string;
  ocean?: string; land?: string; lands?: Land[]; tilt?: number;
  marker?: { lon: number; lat: number; color: string };
  poleGlow?: number; // 0..1: glow at the north pole
  halo?: string;
}> = ({ x, y, r, rot, id, ocean = "#1E6FD9", land = "#3DBE6A", lands = EARTH_LANDS, tilt = 0, marker, poleGlow = 0, halo = "#6FB8FF" }) => {
  const t = useT();
  const proj = (lon: number, lat: number) => {
    const a = ((lon + rot) * Math.PI) / 180, la = (lat * Math.PI) / 180;
    return { px: r * Math.sin(a) * Math.cos(la), py: -r * Math.sin(la), c: Math.cos(a) };
  };
  const m = marker ? proj(marker.lon, marker.lat) : null;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}h`} cx="50%" cy="50%" r="50%"><stop offset="0.6" stopColor={halo} stopOpacity="0.45" /><stop offset="1" stopColor={halo} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}s`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.25" /><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        <clipPath id={`${id}c`}><circle r={r} /></clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <circle r={r * 1.22} fill={`url(#${id}h)`} />
        <circle r={r} fill={ocean} />
        <g clipPath={`url(#${id}c)`}>
          {lands.map(([lon, lat, rx, ry], i) => {
            const p = proj(lon, lat);
            if (p.c <= 0.02) return null;
            return <ellipse key={i} cx={p.px} cy={p.py} rx={rx * r * p.c} ry={ry * r} fill={land} opacity={Math.min(1, p.c * 3)} />;
          })}
          {m && m.c > 0 ? (
            <g opacity={Math.min(1, m.c * 3)}>
              <circle cx={m.px} cy={m.py} r={18 + 26 * ((t * 1.2) % 1)} fill="none" stroke={marker!.color} strokeWidth={6} opacity={1 - ((t * 1.2) % 1)} />
              <circle cx={m.px} cy={m.py} r={16} fill={marker!.color} stroke="#FFFFFF" strokeWidth={5} />
            </g>
          ) : null}
          <circle r={r} fill={`url(#${id}s)`} />
        </g>
        {poleGlow > 0 ? (
          <g opacity={poleGlow}>
            <circle cx={0} cy={-r} r={70 + 10 * Math.sin(t * 4)} fill="#FFD60A" opacity={0.6} filter={`url(#${id}b)`} />
            <circle cx={0} cy={-r} r={20} fill="#FFD60A" stroke="#FFFFFF" strokeWidth={5} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ---------- SpinArrow: a curved arrow around a point that shows spin direction ----------
export const SpinArrow: React.FC<{ x: number; y: number; r: number; color?: string; start?: number; ccw?: boolean }> = ({ x, y, r, color = "#FFD60A", start = 0, ccw = false }) => {
  const t = useT();
  const p = prog(t, start, STD, EASE_IN);
  if (p <= 0) return null;
  const a0 = 160, a1 = 160 - 120 * p; // front arc under the centre, moving right (west to east)
  const pt = (a: number) => [x + r * Math.cos((a * Math.PI) / 180), y + r * 0.32 * Math.sin((a * Math.PI) / 180)];
  const [sx, sy] = pt(a0), [ex, ey] = pt(a1), [bx, by] = pt(a1 + 6);
  const ang = (Math.atan2(ey - by, ex - bx) * 180) / Math.PI;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={ccw ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
        <path d={`M ${sx} ${sy} A ${r} ${r * 0.32} 0 0 0 ${ex} ${ey}`} stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray="26 16" strokeDashoffset={-t * 60} />
        <polygon points="-6,-22 28,0 -6,22" fill={color} transform={`translate(${ex} ${ey}) rotate(${ang})`} />
      </g>
    </svg>
  );
};

// ---------- Speedometer: a gauge whose needle follows `value` (0..1); `text` is the big readout ----------
export const Speedometer: React.FC<{ x: number; y: number; r: number; value: number; text: string; unit?: string; color?: string }> = ({ x, y, r, value, text, unit = "km/h", color = "#FF6B6B" }) => {
  const t = useT();
  const A0 = 150, SW = 240;
  const at = (k: number, rr: number) => {
    const a = ((A0 + SW * k) * Math.PI) / 180;
    return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
  };
  const arc = (k: number) => {
    const [sx, sy] = at(0, r), [ex, ey] = at(k, r);
    return `M ${sx} ${sy} A ${r} ${r} 0 ${SW * k > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  };
  const jitter = value > 0.95 ? Math.sin(t * 40) * 0.006 : 0;
  const [nx, ny] = at(Math.min(1, value + jitter), r * 0.6);
  return (
    <>
      <svg width={1080} height={1920} style={svgFull}>
        <circle cx={x} cy={y} r={r + 34} fill="rgba(10,14,40,0.85)" stroke="#2B2F4A" strokeWidth={10} />
        <path d={arc(1)} stroke="rgba(255,255,255,0.12)" strokeWidth={34} fill="none" strokeLinecap="round" />
        {value > 0.005 ? <path d={arc(Math.min(1, value))} stroke={color} strokeWidth={34} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${color})` }} /> : null}
        {Array.from({ length: 9 }, (_, i) => {
          const [ax, ay] = at(i / 8, r - 40), [bx, by] = at(i / 8, r - 66);
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="#FFFFFF" strokeWidth={6} opacity={0.6} strokeLinecap="round" />;
        })}
        <line x1={x} y1={y} x2={nx} y2={ny} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
        <circle cx={x} cy={y} r={26} fill="#FFFFFF" />
      </svg>
      <div style={{ position: "absolute", left: x - r, width: r * 2, top: y + r * 0.4, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: r * 0.36, color: INK, lineHeight: 1 }}>
        {text}
        <div style={{ fontSize: r * 0.16, fontWeight: 800, opacity: 0.8, marginTop: 8 }}>{unit}</div>
      </div>
    </>
  );
};

// ---------- SpeedLines: wind / motion streaks across the frame (dir 1 = to the right) ----------
export const SpeedLines: React.FC<{ y0?: number; y1?: number; count?: number; speed?: number; color?: string; dir?: 1 | -1; seed?: number; opacity?: number }> = ({ y0 = 150, y1 = 1300, count = 22, speed = 1800, color = "#FFFFFF", dir = 1, seed = 1, opacity = 0.5 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: count }, (_, i) => {
        const k = i * 173 + seed * 29;
        const len = 120 + (k % 260);
        const y = y0 + ((k * 7) % Math.max(1, y1 - y0));
        const span = 1080 + len * 2;
        const xx = ((k * 13 + t * speed * (0.7 + (i % 4) * 0.2)) % span) - len;
        const x = dir === 1 ? xx : 1080 - xx;
        return <line key={i} x1={x} y1={y} x2={x - dir * len} y2={y} stroke={color} strokeWidth={4 + (i % 3) * 3} strokeLinecap="round" opacity={opacity * (0.4 + (i % 5) * 0.15)} />;
      })}
    </svg>
  );
};

// ---------- Debris: houses, trees, cars and boxes tumbling across the frame ----------
type Kind = "house" | "tree" | "car" | "box";
const Thing: React.FC<{ kind: Kind; s: number }> = ({ kind, s }) => {
  if (kind === "house") return (<g transform={`scale(${s})`}><rect x={-40} y={-20} width={80} height={60} fill="#F4D6A0" stroke="#3A2410" strokeWidth={5} /><polygon points="-52,-18 0,-62 52,-18" fill="#D9534F" stroke="#3A2410" strokeWidth={5} /><rect x={-10} y={10} width={20} height={30} fill="#6B3E1E" /></g>);
  if (kind === "tree") return (<g transform={`scale(${s})`}><rect x={-8} y={0} width={16} height={50} fill="#7A4A22" /><circle cx={0} cy={-18} r={36} fill="#2FA35A" stroke="#1C5E34" strokeWidth={5} /></g>);
  if (kind === "car") return (<g transform={`scale(${s})`}><rect x={-50} y={-18} width={100} height={36} rx={12} fill="#3B82F6" stroke="#10204A" strokeWidth={5} /><rect x={-28} y={-40} width={52} height={26} rx={8} fill="#9CC7FF" stroke="#10204A" strokeWidth={5} /><circle cx={-28} cy={20} r={13} fill="#111" /><circle cx={28} cy={20} r={13} fill="#111" /></g>);
  return (<g transform={`scale(${s})`}><rect x={-30} y={-30} width={60} height={60} rx={6} fill="#C08A4E" stroke="#5A3A16" strokeWidth={5} /><line x1={-30} y1={0} x2={30} y2={0} stroke="#5A3A16" strokeWidth={4} /></g>);
};
export const Debris: React.FC<{ y0?: number; y1?: number; count?: number; speed?: number; start?: number; dir?: 1 | -1; seed?: number; kinds?: Kind[]; size?: number }> = ({ y0 = 300, y1 = 1100, count = 9, speed = 900, start = 0, dir = 1, seed = 1, kinds = ["house", "tree", "car", "box"], size = 1 }) => {
  const t = useT();
  if (t < start) return null;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: count }, (_, i) => {
        const k = i * 211 + seed * 41;
        const span = 1400;
        const xx = ((k * 11 + (t - start) * speed * (0.75 + (i % 3) * 0.25)) % span) - 160;
        const x = dir === 1 ? xx : 1080 - xx;
        const y = y0 + ((k * 17) % Math.max(1, y1 - y0)) + Math.sin(t * 3 + i) * 24;
        const rot = (t - start) * (160 + (i % 4) * 90) * (i % 2 ? 1 : -1);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}><Thing kind={kinds[i % kinds.length]} s={size * (0.8 + (i % 3) * 0.25)} /></g>;
      })}
    </svg>
  );
};

// ---------- ChaiCup: a glass of cutting chai with rising steam (desi prop, reusable) ----------
export const ChaiCup: React.FC<{ x: number; y: number; s?: number; slosh?: number; steam?: number; tint?: string }> = ({ x, y, s = 1, slosh = 0, steam = 1, tint = "#B5651D" }) => {
  const t = useT();
  const w = Math.sin(t * 9) * slosh;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {[0, 1, 2].map((i) => {
          const k = (t * 0.6 + i / 3) % 1;
          return <path key={i} d={`M ${-30 + i * 30} ${-120 - k * 120} q 18 -30 0 -60 q -18 -30 0 -60`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={(1 - k) * 0.55 * steam} transform={`translate(0 ${k * 40})`} />;
        })}
        <path d="M -80 -110 L 80 -110 L 62 110 L -62 110 Z" fill="rgba(255,255,255,0.18)" stroke="#E8F1FF" strokeWidth={7} />
        <path d={`M -74 ${-60 + w} Q 0 ${-70 - w} 74 ${-60 - w} L 62 104 L -62 104 Z`} fill={tint} />
        <ellipse cx={0} cy={-62} rx={74} ry={10} fill="#D9893E" opacity={0.8} />
        {[-50, -15, 20, 55].map((xx, i) => <line key={i} x1={xx} y1={-100} x2={xx * 0.82} y2={100} stroke="#FFFFFF" strokeWidth={4} opacity={0.18} />)}
      </g>
    </svg>
  );
};

// ================= Added for Short 004 (reusable: mountains, boiling, heat, air pressure, cooker) =================

// ---------- Mountain: snowy peak; `grow` 0..1 raises it from the ground, optional flag on top ----------
export const Mountain: React.FC<{ x: number; base: number; w: number; h: number; grow?: number; flag?: boolean; color?: string }> = ({ x, base, w, h, grow = 1, flag = true, color = "#5B6B8C" }) => {
  const t = useT();
  const hh = h * grow;
  const top = base - hh;
  const sx = (f: number) => x - w / 2 + w * f;
  const wave = Math.sin(t * 8) * 10;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <polygon points={`${sx(-0.15)},${base} ${sx(0.18)},${base - hh * 0.55} ${sx(0.3)},${base - hh * 0.45} ${x},${top} ${sx(0.72)},${base - hh * 0.5} ${sx(0.85)},${base - hh * 0.42} ${sx(1.15)},${base}`} fill={color} />
      <polygon points={`${x},${top} ${sx(0.72)},${base - hh * 0.5} ${sx(1.15)},${base} ${x + w * 0.05},${base}`} fill="#000" opacity={0.18} />
      <polygon points={`${x},${top} ${x - w * 0.11},${top + hh * 0.2} ${x - w * 0.04},${top + hh * 0.16} ${x + w * 0.02},${top + hh * 0.24} ${x + w * 0.08},${top + hh * 0.17} ${x + w * 0.13},${top + hh * 0.22}`} fill="#F4F8FF" />
      {flag && grow > 0.95 && (
        <g transform={`translate(${x} ${top})`}>
          <line x1={0} y1={0} x2={0} y2={-90} stroke="#E8EEF8" strokeWidth={6} />
          <path d={`M0 -90 Q 30 ${-100 + wave} 60 -84 Q 34 ${-72 - wave} 0 -64 Z`} fill="#FF6B6B" />
        </g>
      )}
    </svg>
  );
};

// ---------- BoilPot: a pot of water on a flame; `boil` 0..1 = how hard it bubbles, `steam` 0..1 ----------
export const BoilPot: React.FC<{ x: number; y: number; s?: number; boil?: number; steam?: number; flame?: boolean; water?: string }> = ({ x, y, s = 1, boil = 1, steam = 1, flame = true, water = "#7CC8FF" }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {[0, 1, 2, 3].map((i) => {
          const k = (t * 0.5 + i / 4) % 1;
          return <path key={i} d={`M ${-90 + i * 60} ${-40 - k * 200} q 22 -35 0 -70 q -22 -35 0 -70`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={(1 - k) * 0.5 * steam} />;
        })}
        {flame && [-70, -25, 20, 65].map((fx, i) => {
          const fh = 50 + 18 * Math.sin(t * 14 + i * 2);
          return <path key={i} d={`M ${fx - 18} 150 Q ${fx} ${150 - fh * 2} ${fx + 18} 150 Z`} fill={i % 2 ? "#FFB020" : "#FF6B2C"} opacity={0.9} />;
        })}
        <rect x={-150} y={128} width={300} height={16} rx={8} fill="#2A2F3A" />
        <path d="M -140 -40 L 140 -40 L 120 120 L -120 120 Z" fill="#9AA3B5" stroke="#3A4150" strokeWidth={8} />
        <rect x={-190} y={-28} width={52} height={20} rx={10} fill="#3A4150" />
        <rect x={138} y={-28} width={52} height={20} rx={10} fill="#3A4150" />
        <ellipse cx={0} cy={-40} rx={140} ry={26} fill={water} stroke="#3A4150" strokeWidth={8} />
        {Array.from({ length: 9 }, (_, i) => {
          const k = (t * (1.2 + boil * 2.5) + i * 0.37) % 1;
          const bx = -110 + ((i * 53) % 220);
          const r = (4 + (i % 3) * 5) * boil * Math.sin(k * Math.PI);
          return r > 0.5 ? <circle key={i} cx={bx} cy={-40 + ((i * 7) % 14) - 7} r={r * 1.4} fill="#FFFFFF" opacity={0.85} /> : null;
        })}
      </g>
    </svg>
  );
};

// ---------- Thermometer: vertical tube; `value` 0..1 fill level, readout text beside the bulb ----------
export const Thermometer: React.FC<{ x: number; y: number; h?: number; value: number; text?: string; color?: string; mark?: number; markText?: string }> = ({ x, y, h = 420, value, text, color = "#FF5A4E", mark, markText }) => {
  const top = y - h;
  const fillH = (h - 40) * Math.max(0, Math.min(1, value));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1080} height={1920} style={svgFull}>
        <rect x={x - 30} y={top} width={60} height={h} rx={30} fill="rgba(255,255,255,0.9)" stroke="#2A2F3A" strokeWidth={6} />
        <rect x={x - 14} y={y - 20 - fillH} width={28} height={fillH + 20} rx={14} fill={color} />
        <circle cx={x} cy={y + 30} r={52} fill={color} stroke="#2A2F3A" strokeWidth={6} />
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={x + 30} y1={y - 20 - (h - 40) * f} x2={x + 46} y2={y - 20 - (h - 40) * f} stroke="#FFFFFF" strokeWidth={5} />)}
        {mark !== undefined && <line x1={x - 50} y1={y - 20 - (h - 40) * mark} x2={x + 50} y2={y - 20 - (h - 40) * mark} stroke="#FFD60A" strokeWidth={8} strokeDasharray="14 10" />}
      </svg>
      {text && <div style={{ position: "absolute", left: x + 66, top: y - 20 - fillH - 40, fontFamily: FONT, fontWeight: 900, fontSize: 72, color: INK, textShadow: "0 6px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{text}</div>}
      {markText && mark !== undefined && <div style={{ position: "absolute", left: x + 66, top: y - 20 - (h - 40) * mark - 30, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#FFD60A", whiteSpace: "nowrap" }}>{markText}</div>}
    </div>
  );
};

// ---------- AirPress: arrows pushing down onto a surface; `density` 0..1 (thick air vs thin air) ----------
export const AirPress: React.FC<{ x0: number; x1: number; y: number; density?: number; color?: string; len?: number }> = ({ x0, x1, y, density = 1, color = "#7CF3FF", len = 380 }) => {
  const t = useT();
  const n = Math.max(1, Math.round(2 + density * 6));
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: n }, (_, i) => {
        const ax = x0 + ((x1 - x0) * (i + 0.5)) / n;
        const k = (t * 0.9 + (i % 3) * 0.33) % 1;
        const ay = y - len + k * (len - 30);
        return (
          <g key={i} opacity={(0.35 + 0.65 * density) * Math.min(1, (1 - k) * 4)}>
            <line x1={ax} y1={ay - 90} x2={ax} y2={ay} stroke={color} strokeWidth={10 + density * 6} strokeLinecap="round" />
            <polygon points={`${ax - 22},${ay - 8} ${ax + 22},${ay - 8} ${ax},${ay + 26}`} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- PressureCooker: desi cooker with a whistle; steam jet + jiggle after `whistleAt` ----------
export const PressureCooker: React.FC<{ x: number; y: number; s?: number; whistleAt?: number }> = ({ x, y, s = 1, whistleAt = 1 }) => {
  const t = useT();
  const on = t > whistleAt;
  const jig = on ? Math.sin(t * 40) * 3 : 0;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x + jig} ${y}) scale(${s})`}>
        {on && [0, 1, 2, 3, 4].map((i) => {
          const k = (t * 1.6 + i / 5) % 1;
          return <circle key={i} cx={Math.sin(i * 2 + t) * 20 * k} cy={-230 - k * 260} r={20 + k * 50} fill="#FFFFFF" opacity={(1 - k) * 0.6} />;
        })}
        <rect x={-170} y={-60} width={340} height={210} rx={40} fill="#C9CFDA" stroke="#3A4150" strokeWidth={8} />
        <rect x={-160} y={-60} width={40} height={200} rx={20} fill="#FFFFFF" opacity={0.35} />
        <ellipse cx={0} cy={-62} rx={178} ry={34} fill="#AEB6C5" stroke="#3A4150" strokeWidth={8} />
        <rect x={-260} y={-90} width={200} height={34} rx={17} fill="#1E1E24" />
        <rect x={-14} y={-150 + (on ? Math.abs(Math.sin(t * 22)) * -14 : 0)} width={28} height={70} rx={8} fill="#1E1E24" />
        <circle cx={0} cy={-158 + (on ? Math.abs(Math.sin(t * 22)) * -14 : 0)} r={22} fill="#1E1E24" />
      </g>
    </svg>
  );
};

// ================= Added for Short 005 (reusable: black hole, astronaut, gravity arrow) =================

// ---------- BlackHole: shadow + photon ring + spinning, lensed accretion disk; optional infalling sparks and horizon ring ----------
export const BlackHole: React.FC<{ x: number; y: number; r: number; id: string; spin?: number; infall?: number; horizon?: number; disk?: [string, string, string] }> = ({ x, y, r, id, spin = 1, infall = 0, horizon = 0, disk = ["#FF5E3A", "#FFE29A", "#FF8A3D"] }) => {
  const t = useT();
  const off = -t * 260 * spin;
  const big = r * 8;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="50%" r="50%"><stop offset="0.25" stopColor={disk[2]} stopOpacity="0.35" /><stop offset="1" stopColor={disk[2]} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={disk[0]} /><stop offset="0.5" stopColor={disk[1]} /><stop offset="1" stopColor={disk[2]} /></linearGradient>
        <clipPath id={`${id}top`}><rect x={-big} y={-big} width={big * 2} height={big} /></clipPath>
        <clipPath id={`${id}bot`}><rect x={-big} y={0} width={big * 2} height={big} /></clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={r * 0.08} /></filter>
      </defs>
      <g transform={`translate(${x} ${y})`}>
        <circle r={r * 3.4} fill={`url(#${id}g)`} />
        {/* back half of the disk and the lensed arc over the top */}
        <g clipPath={`url(#${id}top)`}>
          <ellipse rx={r * 2.7} ry={r * 0.55} fill="none" stroke={`url(#${id}d)`} strokeWidth={r * 0.36} opacity={0.85} />
          <ellipse rx={r * 2.7} ry={r * 0.55} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.05} strokeDasharray={`${r * 0.5} ${r * 0.35}`} strokeDashoffset={off} opacity={0.4} />
        </g>
        <ellipse rx={r * 1.42} ry={r * 1.3} fill="none" stroke={`url(#${id}d)`} strokeWidth={r * 0.2} opacity={0.75} filter={`url(#${id}b)`} />
        <circle r={r} fill="#000000" />
        <circle r={r * 1.04} fill="none" stroke="#FFF1CC" strokeWidth={Math.max(3, r * 0.03)} opacity={0.9 + 0.1 * Math.sin(t * 6)} />
        {horizon > 0 ? <circle r={r * 1.18} fill="none" stroke="#7CF3FF" strokeWidth={8} strokeDasharray="24 16" strokeDashoffset={-t * 40} opacity={horizon} /> : null}
        {/* front half of the disk */}
        <g clipPath={`url(#${id}bot)`}>
          <ellipse rx={r * 2.7} ry={r * 0.55} fill="none" stroke={`url(#${id}d)`} strokeWidth={r * 0.36} />
          <ellipse rx={r * 2.7} ry={r * 0.55} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.05} strokeDasharray={`${r * 0.5} ${r * 0.35}`} strokeDashoffset={off} opacity={0.5} />
        </g>
        {Array.from({ length: infall }, (_, i) => {
          const k = (t * 0.35 + i / infall) % 1;
          const rad = r * (4.6 - 3.5 * k);
          const a = i * 2.4 + k * 7;
          return <circle key={i} cx={Math.cos(a) * rad} cy={Math.sin(a) * rad * 0.5} r={4 + (i % 3) * 2} fill={i % 2 ? "#FFE29A" : "#FFFFFF"} opacity={Math.min(1, (1 - k) * 2)} />;
        })}
      </g>
    </svg>
  );
};

// ---------- Astronaut: a small spacesuit figure; `stretch` > 1 makes it long and thin (spaghettification) ----------
export const Astronaut: React.FC<{ x: number; y: number; s?: number; stretch?: number; rot?: number; opacity?: number; tint?: string }> = ({ x, y, s = 1, stretch = 1, rot = 0, opacity = 1, tint = "#FFFFFF" }) => {
  const t = useT();
  const bob = Math.sin(t * 2.2) * 6;
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
      <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s / Math.sqrt(stretch)} ${s * stretch})`}>
        <rect x={-34} y={-30} width={68} height={86} rx={26} fill={tint} stroke="#2B2F4A" strokeWidth={5} />
        <rect x={-48} y={-18} width={18} height={56} rx={9} fill="#C9D2E8" stroke="#2B2F4A" strokeWidth={4} />
        <rect x={-30} y={52} width={24} height={44} rx={10} fill={tint} stroke="#2B2F4A" strokeWidth={5} />
        <rect x={6} y={52} width={24} height={44} rx={10} fill={tint} stroke="#2B2F4A" strokeWidth={5} />
        <rect x={-58} y={-10} width={20} height={50} rx={10} fill={tint} stroke="#2B2F4A" strokeWidth={5} transform="rotate(20 -48 -10)" />
        <rect x={38} y={-10} width={20} height={50} rx={10} fill={tint} stroke="#2B2F4A" strokeWidth={5} transform="rotate(-20 48 -10)" />
        <circle cx={0} cy={-62} r={38} fill={tint} stroke="#2B2F4A" strokeWidth={5} />
        <ellipse cx={4} cy={-62} rx={26} ry={20} fill="#1B2A5E" />
        <ellipse cx={-4} cy={-70} rx={9} ry={5} fill="#FFFFFF" opacity={0.7} />
        <rect x={-14} y={0} width={28} height={18} rx={4} fill="#FF6B6B" />
      </g>
    </svg>
  );
};

// ---------- Arrow: a straight arrow that grows in (forces, directions) ----------
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; start?: number; label?: string }> = ({ x1, y1, x2, y2, color = "#FFD60A", width = 18, start = 0, label }) => {
  const t = useT();
  const p = prog(t, start, STD, EASE_POP);
  if (p <= 0) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <>
      <svg width={1080} height={1920} style={svgFull}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" />
        <polygon points={`0,${-width * 1.6} ${width * 2.4},0 0,${width * 1.6}`} fill={color} transform={`translate(${ex} ${ey}) rotate(${ang})`} />
      </svg>
      {label ? <div style={{ position: "absolute", left: (x1 + x2) / 2 + 40, top: (y1 + y2) / 2 - 30, fontFamily: FONT, fontWeight: 900, fontSize: 44, color, opacity: p, whiteSpace: "nowrap" }}>{label}</div> : null}
    </>
  );
};

// ================= Added for Short 006 (reusable: sleeper in bed, brain, people row, flash) =================

// ---------- Sleeper: a person asleep in bed, side view. `jerk` 0..1 lifts the body and kicks the legs (a jolt). ----------
export const Sleeper: React.FC<{ x: number; y: number; s?: number; jerk?: number; tilt?: number; blanket?: string; zzz?: boolean }> = ({ x, y, s = 1, jerk = 0, tilt = 0, blanket = "#5E5CE6", zzz = true }) => {
  const t = useT();
  const breathe = Math.sin(t * 2) * 4 * (1 - jerk);
  const lift = jerk * 46;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
        <rect x={-260} y={20} width={520} height={70} rx={18} fill="#8B5E3C" />
        <rect x={-280} y={-90} width={34} height={200} rx={12} fill="#6B4428" />
        <rect x={246} y={-30} width={34} height={140} rx={12} fill="#6B4428" />
        <rect x={-250} y={-12} width={500} height={44} rx={20} fill="#E8ECF7" />
        <ellipse cx={-185} cy={-30} rx={62} ry={30} fill="#FFFFFF" />
        <g transform={`translate(0 ${-lift}) rotate(${-jerk * 8} -170 -40)`}>
          <circle cx={-170} cy={-58 + breathe * 0.3} r={44} fill="#F2C29B" stroke="#3B2A1E" strokeWidth={5} />
          <path d={`M-212 -70 Q-180 -118 -130 -82`} fill="#2B1D14" stroke="#2B1D14" strokeWidth={10} />
          {jerk > 0.35
            ? <circle cx={-150} cy={-62} r={8} fill="#1B1B2F" />
            : <path d="M-160 -60 q10 6 20 0" stroke="#1B1B2F" strokeWidth={5} fill="none" strokeLinecap="round" />}
          <path d={`M-130 ${-40 + breathe} Q20 ${-90 + breathe} ${200 + jerk * 20} ${-30 - jerk * 40} L230 20 L-140 20 Z`} fill={blanket} stroke="#2B2F4A" strokeWidth={5} />
        </g>
      </g>
      {zzz && jerk < 0.2
        ? [0, 1, 2].map((i) => {
            const k = (t * 0.5 + i / 3) % 1;
            return <text key={i} x={x - 120 * s + k * 80} y={y - 140 * s - k * 160} fontFamily={FONT} fontWeight={900} fontSize={40 + i * 10} fill="#C7D2FE" opacity={Math.sin(k * Math.PI)}>z</text>;
          })
        : null}
      {jerk > 0.15
        ? [0, 1, 2, 3].map((i) => (
            <line key={i} x1={x + (-200 + i * 130) * s} y1={y - (120 + (i % 2) * 30) * s - lift} x2={x + (-215 + i * 130) * s} y2={y - (170 + (i % 2) * 30) * s - lift} stroke="#FFD60A" strokeWidth={8} strokeLinecap="round" opacity={jerk} />
          ))
        : null}
    </svg>
  );
};

// ---------- Brain: a cartoon brain. `glow` lights it up, `stem` highlights the brainstem, `sparks` adds crackles. ----------
export const Brain: React.FC<{ x: number; y: number; s?: number; glow?: number; stem?: number; sparks?: number; color?: string; wobble?: number }> = ({ x, y, s = 1, glow = 0, stem = 0, sparks = 0, color = "#FF9EC7", wobble = 0 }) => {
  const t = useT();
  const w = Math.sin(t * 9) * 4 * wobble;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`brg${x}${y}`}><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.6 * glow} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${w}) scale(${s})`}>
        <circle cx={0} cy={0} r={230} fill={`url(#brg${x}${y})`} />
        <path d="M-20 110 Q-10 190 -40 240 L20 240 Q30 180 40 110 Z" fill={stem > 0 ? `rgba(255,214,10,${0.4 + 0.6 * stem})` : "#E98AB3"} stroke="#7A2E55" strokeWidth={6} />
        <path d="M-170 30 C-200 -60 -130 -150 -40 -140 C0 -175 90 -170 120 -120 C190 -110 210 -20 180 40 C200 100 130 150 60 130 C20 160 -60 160 -90 120 C-150 130 -200 90 -170 30 Z" fill={color} stroke="#7A2E55" strokeWidth={8} />
        <path d="M-10 -150 Q10 -40 -10 120" stroke="#7A2E55" strokeWidth={6} fill="none" />
        <path d="M-130 -60 q40 -30 70 10 M-150 40 q50 -20 80 20 M40 -100 q40 10 50 50 M60 20 q50 -20 90 10 M30 80 q30 -20 60 10" stroke="#7A2E55" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {sparks > 0
        ? Array.from({ length: 6 }, (_, i) => {
            const a = i * 1.05 + Math.floor(t * 8) * 0.7;
            const r0 = 200 * s, r1 = (250 + 40 * Math.abs(Math.sin(t * 12 + i))) * s;
            const cx = x, cy = y;
            return <polyline key={i} points={`${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} ${cx + Math.cos(a + 0.12) * (r0 + r1) / 2},${cy + Math.sin(a + 0.12) * (r0 + r1) / 2} ${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1}`} stroke="#FFD60A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={sparks * (0.5 + 0.5 * Math.abs(Math.sin(t * 15 + i * 2)))} />;
          })
        : null}
    </svg>
  );
};

// ---------- PeopleRow: n simple person icons; the first `lit` light up one by one (for "70% of people"). ----------
export const PeopleRow: React.FC<{ x: number; y: number; n?: number; lit: number; start?: number; gap?: number; s?: number; color?: string }> = ({ x, y, n = 10, lit, start = 0, gap = 86, s = 1, color = "#FFD60A" }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: n }, (_, i) => {
        const pin = prog(t, start + i * 0.06, STD, EASE_POP);
        const on = i < lit && t > start + 0.6 + i * 0.12;
        const px = x + i * gap, py = y + (1 - pin) * 60;
        const c = on ? color : "#4B5578";
        const hop = on ? -Math.abs(Math.sin(t * 6 + i)) * 8 : 0;
        return (
          <g key={i} transform={`translate(${px} ${py + hop}) scale(${s})`} opacity={pin}>
            <circle cx={0} cy={-58} r={20} fill={c} />
            <rect x={-24} y={-32} width={48} height={62} rx={20} fill={c} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Flash: full-frame white flashes at the given times (camera flash, lightning, "bang"). ----------
export const Flash: React.FC<{ at: number[]; color?: string; strength?: number }> = ({ at, color = "#FFFFFF", strength = 0.85 }) => {
  const t = useT();
  const o = Math.max(0, ...at.map((a) => (t >= a ? Math.max(0, 1 - (t - a) / 0.35) : 0)));
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: o * strength, pointerEvents: "none" }} />;
};

// ================= Added for Short 007 (reusable: ocean, ship, plane, hurricane, map shape) =================

// ---------- Ocean: layered moving waves from `top` to the bottom of the frame. `storm` 0..1 raises waves and darkens. ----------
export const Ocean: React.FC<{ top?: number; storm?: number; color?: string; deep?: string; speed?: number }> = ({ top = 900, storm = 0, color = "#1E6FB8", deep = "#06223F", speed = 1 }) => {
  const t = useT();
  const layers = 4;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: layers }, (_, l) => {
        const y0 = top + l * 70;
        const amp = (10 + storm * 34) * (1 + l * 0.25);
        const k = 0.008 + l * 0.002;
        const ph = t * (1.6 + l * 0.5) * speed * (l % 2 ? -1 : 1);
        let d = `M 0 1920 L 0 ${y0}`;
        for (let x = 0; x <= 1080; x += 30) d += ` L ${x} ${y0 + Math.sin(x * k + ph) * amp + Math.sin(x * k * 2.3 - ph * 1.3) * amp * 0.35}`;
        d += " L 1080 1920 Z";
        const c = l === 0 ? (storm > 0.5 ? "#2A4A66" : color) : l === layers - 1 ? deep : l === 1 ? "#165A99" : "#0E3E70";
        return <path key={l} d={d} fill={c} opacity={l === 0 ? 0.9 : 1} />;
      })}
      {/* foam caps on the front layer */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = ((i * 137 + t * 60 * speed) % 1180) - 50;
        const y = top + 70 + Math.sin(x * 0.01 + t * 2) * (10 + storm * 30);
        return <ellipse key={i} cx={x} cy={y} rx={30 + storm * 20} ry={6} fill="#FFFFFF" opacity={0.25 + storm * 0.3} />;
      })}
    </svg>
  );
};

// ---------- Ship: side view cargo ship. rock = degrees of tilt, sink 0..1 lowers it under the waterline, fade 0..1 hides it. ----------
export const Ship: React.FC<{ x: number; y: number; s?: number; rock?: number; sink?: number; fade?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, rock = 0, sink = 0, fade = 0, flip = false, color = "#E8EEF8" }) => (
  <svg width={1080} height={1920} style={svgFull}>
    <g transform={`translate(${x} ${y + sink * 160 * s}) rotate(${rock + sink * 18}) scale(${flip ? -s : s} ${s})`} opacity={1 - fade}>
      <path d="M -170 0 L 170 0 L 130 60 L -140 60 Z" fill="#C0392B" stroke="#1B0E0A" strokeWidth={6} strokeLinejoin="round" />
      <rect x={-170} y={-12} width={340} height={16} fill="#1F2A44" />
      <rect x={-120} y={-70} width={60} height={58} fill="#F59E0B" stroke="#1B0E0A" strokeWidth={5} />
      <rect x={-50} y={-70} width={60} height={58} fill="#3B82F6" stroke="#1B0E0A" strokeWidth={5} />
      <rect x={40} y={-110} width={90} height={98} rx={6} fill={color} stroke="#1B0E0A" strokeWidth={5} />
      {[0, 1, 2].map((i) => <rect key={i} x={52 + i * 26} y={-96} width={16} height={14} rx={3} fill="#7CC8FF" />)}
      <rect x={70} y={-150} width={26} height={42} fill="#1F2A44" />
    </g>
  </svg>
);

// ---------- Plane: side view propeller plane facing right (flip for left). fade 0..1 hides it, rot = pitch in degrees. ----------
export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number; fade?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, rot = 0, fade = 0, flip = false, color = "#9FB3C8" }) => {
  const t = useT();
  const prop = Math.abs(Math.sin(t * 40)) * 34;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} opacity={1 - fade}>
        <path d="M -110 -6 C -60 -26 60 -26 100 -10 C 112 -4 112 8 100 12 C 60 22 -60 22 -110 8 Z" fill={color} stroke="#1B2433" strokeWidth={5} />
        <path d="M -100 -4 L -130 -46 L -108 -46 L -78 -8 Z" fill={color} stroke="#1B2433" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -20 4 L -60 50 L -30 50 L 20 6 Z" fill="#7D93AB" stroke="#1B2433" strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={30} cy={-14} rx={26} ry={10} fill="#7CC8FF" stroke="#1B2433" strokeWidth={4} />
        <rect x={104} y={-prop / 2} width={8} height={prop} rx={4} fill="#1B2433" />
        <text x={-40} y={10} fontFamily="sans-serif" fontWeight={900} fontSize={18} fill="#FFFFFF">★</text>
      </g>
    </svg>
  );
};

// ---------- Hurricane: rotating cloud spiral seen from above, with an eye. grow 0..1 scales it in. ----------
export const Hurricane: React.FC<{ x: number; y: number; r: number; grow?: number; spin?: number; color?: string }> = ({ x, y, r, grow = 1, spin = 1, color = "#E6EEF8" }) => {
  const t = useT();
  const arms = 4;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs><filter id="hurblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter></defs>
      <g transform={`translate(${x} ${y}) rotate(${-t * 40 * spin}) scale(${grow})`} filter="url(#hurblur)">
        <circle r={r * 0.62} fill={color} opacity={0.55} />
        {Array.from({ length: arms }, (_, a) => {
          let d = "";
          for (let i = 0; i <= 40; i++) {
            const k = i / 40, ang = (a * Math.PI * 2) / arms + k * 4.2, rr = r * (0.15 + k * 0.85);
            d += `${i ? "L" : "M"} ${Math.cos(ang) * rr} ${Math.sin(ang) * rr} `;
          }
          return <path key={a} d={d} stroke={color} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" opacity={0.85} />;
        })}
        <circle r={r * 0.1} fill="#0B1E4A" />
      </g>
    </svg>
  );
};

// ---------- MapShape: a glowing outline between map points (triangle, route, region) that draws in, with labelled pins. ----------
export const MapShape: React.FC<{ pts: { x: number; y: number; label?: string }[]; start?: number; draw?: number; color?: string; fill?: number; closed?: boolean; pulse?: boolean; erase?: number }> = ({ pts, start = 0, draw = 0.9, color = "#FF3B30", fill = 0.18, closed = true, pulse = true, erase = 0 }) => {
  const t = useT();
  const p = prog(t, start, draw, EASE_SOFT);
  const ring = closed ? [...pts, pts[0]] : pts;
  const lens = ring.slice(1).map((q, i) => Math.hypot(q.x - ring[i].x, q.y - ring[i].y));
  const total = lens.reduce((a, b) => a + b, 0);
  const d = ring.map((q, i) => `${i ? "L" : "M"} ${q.x} ${q.y}`).join(" ");
  const glow = pulse ? 0.6 + 0.4 * Math.sin(t * 5) : 1;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g opacity={1 - erase}>
        {closed ? <path d={d} fill={color} opacity={fill * p * glow} /> : null}
        <path d={d} stroke={color} strokeWidth={26} fill="none" opacity={0.25 * glow} strokeLinejoin="round" strokeDasharray={total} strokeDashoffset={total * (1 - p)} />
        <path d={d} stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={total} strokeDashoffset={total * (1 - p)} />
      </g>
      {pts.map((q, i) => {
        const pin = prog(t, start + i * 0.15, STD, EASE_POP);
        return (
          <g key={i} opacity={pin} transform={`translate(${q.x} ${q.y}) scale(${pin})`}>
            <circle r={18} fill="#FFFFFF" stroke="#111827" strokeWidth={5} />
            {q.label ? <text x={0} y={-34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF" stroke="#0B1026" strokeWidth={8} paintOrder="stroke">{q.label}</text> : null}
          </g>
        );
      })}
    </svg>
  );
};

// ================= Added for Short 008 (reusable: body outline, gold bar, coin, digital scale) =================

// ---------- BodyOutline: front-view human silhouette centred on x, top of head at y (height ~900*s).
// `fill` 0..1 fills it from the feet up with `fillColor`; `scan` 0..1 moves a scan line down; `glow` adds a halo;
// `specks` draws twinkling dots inside (gold in blood, iron, calcium...). ----------
export const BodyOutline: React.FC<{ x: number; y: number; s?: number; fill?: number; fillColor?: string; color?: string; glow?: number; scan?: number; specks?: number; speckColor?: string; id?: string }> = ({ x, y, s = 1, fill = 0, fillColor = "#FFC93C", color = "#7CF3FF", glow = 0, scan = -1, specks = 0, speckColor = "#FFE27A", id = "b" }) => {
  const t = useT();
  const d = "M 0 0 C 46 0 70 32 70 78 C 70 122 46 150 22 158 L 22 178 C 70 184 118 196 134 236 L 176 470 C 182 500 152 510 144 482 L 104 300 L 96 300 L 92 520 L 112 880 C 114 904 64 906 62 880 L 22 560 L 0 560 L -22 560 L -62 880 C -64 906 -114 904 -112 880 L -92 520 L -96 300 L -104 300 L -144 482 C -152 510 -182 500 -176 470 L -134 236 C -118 196 -70 184 -22 178 L -22 158 C -46 150 -70 122 -70 78 C -70 32 -46 0 0 0 Z";
  const H = 906;
  const pts = Array.from({ length: specks }, (_, i) => {
    const k = (i * 37 + 11) % 97;
    const py = 200 + ((i * 131) % 640);
    const half = py < 540 ? 80 : py < 600 ? 60 : 70;
    const px = py < 540 ? ((k / 97) * 2 - 1) * half : (i % 2 ? 1 : -1) * (30 + (k % 40));
    return [px, py] as [number, number];
  });
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <clipPath id={`bo${id}`}><path d={d} transform={`translate(${x} ${y}) scale(${s})`} /></clipPath>
        <filter id={`bg${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={22} /></filter>
      </defs>
      {glow > 0 ? <path d={d} transform={`translate(${x} ${y}) scale(${s})`} fill={fillColor} opacity={glow * (0.45 + 0.15 * Math.sin(t * 4))} filter={`url(#bg${id})`} /> : null}
      <path d={d} transform={`translate(${x} ${y}) scale(${s})`} fill="rgba(20,30,70,0.55)" />
      <g clipPath={`url(#bo${id})`}>
        <rect x={x - 200 * s} y={y + H * s * (1 - fill) + Math.sin(t * 5) * 6} width={400 * s} height={H * s} fill={fillColor} />
        {fill > 0 && fill < 1 ? <path d={`M ${x - 200 * s} ${y + H * s * (1 - fill)} q ${50 * s} ${-16 * s * Math.sin(t * 6)} ${100 * s} 0 t ${100 * s} 0 t ${100 * s} 0 t ${100 * s} 0`} stroke="#FFF3C4" strokeWidth={6} fill="none" /> : null}
        {scan >= 0 && scan <= 1 ? <rect x={x - 200 * s} y={y + H * s * scan - 8} width={400 * s} height={16} fill="#34F5C5" opacity={0.85} /> : null}
        {pts.map(([px, py], i) => {
          const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
          return <circle key={i} cx={x + px * s} cy={y + py * s} r={(5 + 4 * tw) * s} fill={speckColor} opacity={0.5 + 0.5 * tw} />;
        })}
      </g>
      <path d={d} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={8 / s} strokeLinejoin="round" />
    </svg>
  );
};

// ---------- GoldBar: an ingot (centre x,y, width ~300*s) with a shine sweeping across; optional stamped label. ----------
export const GoldBar: React.FC<{ x: number; y: number; s?: number; label?: string; rot?: number; pop?: number }> = ({ x, y, s = 1, label, rot = 0, pop = 1 }) => {
  const t = useT();
  const sh = ((t * 0.7) % 1.6) - 0.3;
  return (
    <div style={{ position: "absolute", left: x - 150 * s, top: y - 70 * s, width: 300 * s, height: 140 * s, transform: `rotate(${rot}deg) scale(${pop})`, opacity: Math.min(1, pop * 2) }}>
      <svg width={300 * s} height={140 * s} viewBox="0 0 300 140" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="gbTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1A8" /><stop offset="1" stopColor="#F5B820" /></linearGradient>
          <linearGradient id="gbShine" x1="0" y1="0" x2="1" y2="0"><stop offset={Math.max(0, sh - 0.1)} stopColor="#FFFFFF" stopOpacity={0} /><stop offset={Math.min(1, Math.max(0, sh))} stopColor="#FFFFFF" stopOpacity={0.8} /><stop offset={Math.min(1, sh + 0.1)} stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
        </defs>
        <polygon points="0,140 300,140 260,40 40,40" fill="#C98A0B" />
        <polygon points="40,40 260,40 235,0 65,0" fill="url(#gbTop)" />
        <polygon points="0,140 300,140 260,40 40,40" fill="url(#gbShine)" />
        <polygon points="0,140 300,140 260,40 40,40" fill="none" stroke="#8A5A00" strokeWidth={5} />
      </svg>
      {label ? <div style={{ position: "absolute", left: 0, right: 0, top: 58 * s, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40 * s, color: "#6B4300" }}>{label}</div> : null}
    </div>
  );
};

// ---------- Coin: a coin that flips (spin = turns per second) with a symbol/text on its face; drops in from above at `at`. ----------
export const Coin: React.FC<{ x: number; y: number; r?: number; text?: string; at?: number; spin?: number; spinFor?: number; color?: string; edge?: string }> = ({ x, y, r = 90, text = "₹", at = 0, spin = 0.6, spinFor = 1e9, color = "#FFC93C", edge = "#B7791F" }) => {
  const t = useT();
  const p = prog(t, at, 0.6, EASE_POP);
  if (p <= 0) return null;
  const sx = Math.max(0.12, Math.abs(Math.cos(Math.min(t - at, spinFor) * spin * Math.PI * 2)));
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r - (1 - p) * 500, width: r * 2, height: r * 2, transform: `scaleX(${sx})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF6C8, ${color} 55%, ${edge})`, border: `${Math.max(6, r * 0.08)}px solid ${edge}`, boxSizing: "border-box", boxShadow: `0 0 40px ${color}88`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: r * Math.min(0.9, 1.7 / Math.max(1, [...text].length)), whiteSpace: "nowrap", color: "#7A4B00" }}>{text}</div>
    </div>
  );
};

// ---------- DigitalScale: a weighing scale whose display counts toward `value` (shown with `text`). ----------
export const DigitalScale: React.FC<{ x: number; y: number; w?: number; text: string; at?: number; color?: string; flicker?: boolean }> = ({ x, y, w = 520, text, at = 0, color = "#34F5C5", flicker = true }) => {
  const t = useT();
  const on = t >= at;
  const rnd = (Math.floor(t * 14) * 7919) % 1000;
  const shown = on ? text : flicker ? `${(rnd / 10).toFixed(1)}` : "0.0";
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: w * 0.42 }}>
      <div style={{ position: "absolute", left: w * 0.06, right: w * 0.06, top: 0, height: w * 0.07, borderRadius: 14, background: "#C9D3E6" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.07, bottom: 0, borderRadius: 28, background: "linear-gradient(#3A4566,#1B2238)", border: "5px solid #5B6B8C" }}>
        <div style={{ position: "absolute", left: w * 0.1, right: w * 0.1, top: w * 0.06, height: w * 0.2, borderRadius: 14, background: "#04130F", border: `3px solid ${color}66`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 700, fontSize: w * 0.12, color, textShadow: `0 0 18px ${color}`, transform: `scale(${on ? 1 + 0.12 * Math.max(0, 1 - (t - at) / 0.3) : 1})` }}>{shown}</div>
      </div>
    </div>
  );
};

// ================= Added for Shorts 009/010 (reusable: moon, orbits, tides, birds) =================

// ---------- MOON_CRATERS: crater patches for <Planet lands={MOON_CRATERS} ocean="#C9CED6" land="#8E95A3"> ----------
export const MOON_CRATERS: Land[] = [
  [-20, 25, 0.22, 0.16], [25, 10, 0.16, 0.2], [-45, -20, 0.14, 0.12], [10, -35, 0.2, 0.12], [60, 40, 0.12, 0.1],
  [100, -10, 0.18, 0.2], [150, 30, 0.2, 0.14], [-120, 15, 0.16, 0.18], [-160, -30, 0.22, 0.14], [-80, 50, 0.12, 0.1],
];

// ---------- MoonGlobe: a grey cratered moon (a Planet preset). face: orange pin on the near side (lon 0). ----------
export const MoonGlobe: React.FC<{ x: number; y: number; r: number; rot?: number; tilt?: number; id: string; face?: boolean }> = ({ x, y, r, rot = 0, tilt = 0, id, face = false }) => (
  <Planet id={id} x={x} y={y} r={r} rot={rot} tilt={tilt} ocean="#C9CED6" land="#8E95A3" lands={MOON_CRATERS} halo="#DDE6FF" marker={face ? { lon: 0, lat: 5, color: "#FF9F1C" } : undefined} />
);

// ---------- OrbitView: top-down orbit. A moon circles (cx,cy) at radius R; angle in degrees.
// faceDir = absolute direction (deg) its orange "face" points; leave undefined to always face the centre (tidally locked).
export const OrbitView: React.FC<{ cx: number; cy: number; R: number; angle: number; moonR?: number; faceDir?: number; trail?: boolean; color?: string; showFace?: boolean }> = ({ cx, cy, R, angle, moonR = 46, faceDir, trail = true, color = "#9DB4FF", showFace = true }) => {
  const a = (angle * Math.PI) / 180;
  const mx = cx + R * Math.cos(a), my = cy + R * Math.sin(a);
  const toward = angle + 180;
  const fd = ((faceDir ?? toward) * Math.PI) / 180;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={color} strokeWidth={4} strokeDasharray="14 16" opacity={0.55} />
      {trail ? Array.from({ length: 8 }, (_, i) => {
        const b = ((angle - (i + 1) * 5) * Math.PI) / 180;
        return <circle key={i} cx={cx + R * Math.cos(b)} cy={cy + R * Math.sin(b)} r={moonR * (0.5 - i * 0.05)} fill="#DDE6FF" opacity={0.25 - i * 0.03} />;
      }) : null}
      <circle cx={mx} cy={my} r={moonR} fill="#C9CED6" stroke="#FFFFFF" strokeWidth={4} />
      <circle cx={mx - moonR * 0.3} cy={my + moonR * 0.2} r={moonR * 0.22} fill="#8E95A3" />
      <circle cx={mx + moonR * 0.35} cy={my - moonR * 0.3} r={moonR * 0.15} fill="#8E95A3" />
      {showFace ? (
        <g>
          <line x1={mx} y1={my} x2={mx + Math.cos(fd) * moonR * 1.9} y2={my + Math.sin(fd) * moonR * 1.9} stroke="#FF9F1C" strokeWidth={8} strokeLinecap="round" />
          <circle cx={mx + Math.cos(fd) * moonR * 0.75} cy={my + Math.sin(fd) * moonR * 0.75} r={moonR * 0.28} fill="#FF9F1C" stroke="#FFFFFF" strokeWidth={4} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- TideBulge: a water shell around a planet stretched toward `angle` (deg). stretch 0..1 ----------
export const TideBulge: React.FC<{ x: number; y: number; r: number; angle: number; stretch?: number; color?: string }> = ({ x, y, r, angle, stretch = 1, color = "#3FA9FF" }) => {
  const t = useT();
  const k = stretch * (1 + 0.05 * Math.sin(t * 4));
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <ellipse cx={x} cy={y} rx={r * (1.08 + 0.32 * k)} ry={r * (1.08 - 0.04 * k)} transform={`rotate(${angle} ${x} ${y})`} fill={color} opacity={0.35} stroke={color} strokeWidth={5} />
    </svg>
  );
};

// ---------- Birds: a flock of V-shaped birds flying across. dir 1 = left to right ----------
export const Birds: React.FC<{ y: number; n?: number; speed?: number; dir?: 1 | -1; color?: string; s?: number; start?: number }> = ({ y, n = 6, speed = 160, dir = 1, color = "#FFFFFF", s = 1, start = 0 }) => {
  const t = useT();
  const tt = Math.max(0, t - start);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: n }, (_, i) => {
        const bx0 = -120 - (i % 3) * 70 - Math.floor(i / 3) * 40;
        const bx = bx0 + tt * speed;
        const x = dir === 1 ? bx : 1080 - bx;
        const by = y + (i % 3) * 50 * (i % 2 ? 1 : -1) + Math.sin(tt * 2 + i) * 10;
        const flap = Math.sin(tt * 10 + i) * 14 * s;
        const w = 34 * s;
        return <path key={i} d={`M ${x - w} ${by - flap} Q ${x - w / 2} ${by - 8 * s} ${x} ${by} Q ${x + w / 2} ${by - 8 * s} ${x + w} ${by - flap}`} fill="none" stroke={color} strokeWidth={6 * s} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// ================= Added for Shorts 011/012 (reusable: sound particles, speaker, burst, gas ripples, earth cut-away, notes) =================

// ---------- ParticleWave: a grid of air particles; a compression wave runs left -> right. `empty` 0..1 removes particles (vacuum). ----------
export const ParticleWave: React.FC<{ x: number; y: number; w: number; h: number; cols?: number; rows?: number; amp?: number; speed?: number; wavelength?: number; color?: string; empty?: number; drift?: number; start?: number }> = ({ x, y, w, h, cols = 16, rows = 7, amp = 18, speed = 1.4, wavelength = 260, color = "#7CF3FF", empty = 0, drift = 0, start = 0 }) => {
  const t = useT();
  const tt = Math.max(0, t - start);
  const k = (2 * Math.PI) / wavelength;
  const dx = w / (cols - 1), dy = h / (rows - 1);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const gone = ((i * 7919) % 100) / 100 < empty;
        if (gone && drift <= 0) return null;
        const bx = x + c * dx, by = y + r * dy + ((c % 2) * dy) / 2;
        const ph = k * bx - tt * speed * 2 * Math.PI;
        const front = t >= start ? Math.min(1, Math.max(0, (tt * speed * wavelength - (bx - x)) / 80)) : 0;
        const ox = Math.sin(ph) * amp * front;
        const dense = 0.55 + 0.45 * Math.cos(ph) * front;
        const fly = gone ? drift * tt * 140 : 0;
        const ang = i * 2.39;
        return <circle key={i} cx={bx + ox + Math.cos(ang) * fly} cy={by + Math.sin(ang) * fly} r={9 + 4 * dense} fill={color} opacity={(gone ? Math.max(0, 1 - tt * 0.8) : 1) * (0.45 + 0.55 * dense)} />;
      })}
    </svg>
  );
};

// ---------- Speaker: a loudspeaker box whose cone pumps; `level` 0..1 ----------
export const Speaker: React.FC<{ x: number; y: number; s?: number; level?: number; color?: string }> = ({ x, y, s = 1, level = 1, color = "#5E5CE6" }) => {
  const t = useT();
  const pump = 1 + 0.08 * level * Math.sin(t * 2 * Math.PI * 1.4);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-90} y={-150} width={180} height={300} rx={28} fill="#1B1F3B" stroke={color} strokeWidth={8} />
        <circle cx={0} cy={-80} r={34} fill="#2B2F55" stroke={color} strokeWidth={6} />
        <g transform={`translate(0 40) scale(${pump})`}>
          <circle r={70} fill="#2B2F55" stroke={color} strokeWidth={7} />
          <circle r={26} fill={color} />
        </g>
      </g>
    </svg>
  );
};

// ---------- Burst: an explosion that flashes and throws shards; starts at `at` (can be negative to be mid-burst on frame 1) ----------
export const Burst: React.FC<{ x: number; y: number; r?: number; at: number; colors?: [string, string]; dur?: number; shards?: number }> = ({ x, y, r = 220, at, colors = ["#FFE29A", "#FF6B3D"], dur = 1.6, shards = 14 }) => {
  const t = useT();
  const p = (t - at) / dur;
  if (p < 0 || p > 1) return null;
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <circle cx={x} cy={y} r={r * (0.3 + 0.9 * e)} fill={colors[0]} opacity={(1 - p) * 0.35} />
      <circle cx={x} cy={y} r={r * 0.55 * (1 - p * 0.6)} fill={colors[1]} opacity={1 - p} />
      <circle cx={x} cy={y} r={r * 0.3 * (1 - p)} fill="#FFFFFF" opacity={1 - p} />
      {Array.from({ length: shards }, (_, i) => {
        const a = (i / shards) * 2 * Math.PI + i * 0.3;
        const d = r * (0.4 + 1.1 * e) * (0.7 + ((i * 37) % 10) / 20);
        return <polygon key={i} points="-14,-6 16,0 -14,6" fill={i % 2 ? colors[0] : colors[1]} opacity={1 - p} transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d}) rotate(${(a * 180) / Math.PI + p * 200})`} />;
      })}
    </svg>
  );
};

// ---------- GasRipples: a glowing gas cloud with rings rippling outward from its centre ----------
export const GasRipples: React.FC<{ x: number; y: number; r: number; id: string; color?: string; speed?: number; strength?: number; count?: number }> = ({ x, y, r, id, color = "#C084FC", speed = 0.5, strength = 1, count = 5 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={color} stopOpacity="0.75" /><stop offset="0.6" stopColor={color} stopOpacity="0.25" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}g)`} />
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={`b${i}`} cx={x + Math.cos(i * 1.1 + t * 0.2) * r * 0.45} cy={y + Math.sin(i * 1.7 + t * 0.15) * r * 0.35} rx={r * 0.35} ry={r * 0.22} fill={color} opacity={0.12} />
      ))}
      <g filter={`url(#${id}b)`}>
        {Array.from({ length: count }, (_, i) => {
          const k = (t * speed + i / count) % 1;
          return <circle key={i} cx={x} cy={y} r={r * (0.12 + 0.88 * k)} fill="none" stroke="#FFFFFF" strokeWidth={5 + 10 * strength * (1 - k)} opacity={(1 - k) * 0.7 * strength} />;
        })}
      </g>
    </svg>
  );
};

// ---------- Notes: musical notes that rise and sway from a point ----------
export const Notes: React.FC<{ x: number; y: number; n?: number; color?: string; size?: number; spread?: number; start?: number; rise?: number }> = ({ x, y, n = 5, color = "#FFD60A", size = 70, spread = 260, start = 0, rise = 320 }) => {
  const t = useT();
  if (t < start) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const k = ((t - start) * 0.45 + i / n) % 1;
        const px = x + (((i * 53) % 100) / 100 - 0.5) * spread + Math.sin(k * 6 + i) * 30;
        return <div key={i} style={{ position: "absolute", left: px - size / 2, top: y - k * rise - size / 2, fontSize: size, color, opacity: Math.sin(k * Math.PI), fontWeight: 900, textShadow: `0 0 20px ${color}` }}>{i % 2 ? "♪" : "♫"}</div>;
      })}
    </>
  );
};

// ---------- EarthCut: Earth's cross-section (crust, mantle, outer + inner core) with an optional straight tunnel through the centre ----------
// tunnel 0..1 draws the tunnel from top to bottom; angle rotates it; coreGlow 0..1 pulses the core.
export const EarthCut: React.FC<{ x: number; y: number; r: number; id: string; tunnel?: number; angle?: number; coreGlow?: number; labels?: boolean }> = ({ x, y, r, id, tunnel = 1, angle = 0, coreGlow = 0, labels = false }) => {
  const t = useT();
  const pulse = 1 + coreGlow * 0.05 * Math.sin(t * 6);
  const tw = r * 0.13;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}m`} cx="50%" cy="50%" r="50%"><stop offset="0.5" stopColor="#FF8A3D" /><stop offset="1" stopColor="#B23A1E" /></radialGradient>
        <radialGradient id={`${id}c`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFF6C8" /><stop offset="1" stopColor="#FFC93C" /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <g transform={`translate(${x} ${y})`}>
        <circle r={r * 1.08} fill="#6FB8FF" opacity={0.18} />
        <circle r={r} fill="#2F6FD0" />
        <circle r={r * 0.96} fill="#7A5236" />
        <circle r={r * 0.88} fill={`url(#${id}m)`} />
        <circle r={r * 0.55 * pulse} fill="#FF5A1F" />
        <circle r={r * 0.25 * pulse} fill={`url(#${id}c)`} />
        {coreGlow > 0 ? <circle r={r * 0.4} fill="#FFD60A" opacity={coreGlow * (0.4 + 0.2 * Math.sin(t * 6))} filter={`url(#${id}b)`} /> : null}
        <path d={`M ${-r * 0.5} ${-r * 0.86} Q 0 ${-r * 1.05} ${r * 0.5} ${-r * 0.86}`} fill="none" stroke="#3DBE6A" strokeWidth={r * 0.05} strokeLinecap="round" />
        <path d={`M ${-r * 0.45} ${r * 0.89} Q 0 ${r * 1.06} ${r * 0.45} ${r * 0.89}`} fill="none" stroke="#3DBE6A" strokeWidth={r * 0.05} strokeLinecap="round" />
        {tunnel > 0 ? (
          <g transform={`rotate(${angle})`}>
            <rect x={-tw / 2} y={-r * 1.02} width={tw} height={r * 2.04 * tunnel} rx={tw / 2} fill="#0B0F22" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 10" />
          </g>
        ) : null}
      </g>
      {labels ? (
        <g fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFFFFF" opacity={prog(t, 0.6, 0.5)}>
          <text x={x + r * 0.62} y={y - r * 0.55}>MANTLE</text>
          <text x={x + r * 0.16} y={y + r * 0.42}>CORE</text>
        </g>
      ) : null}
    </svg>
  );
};

// ---------- SunOrbit: a planet circling a point on a tilted (squashed) orbit. angle in degrees.
// spinDir (deg) draws a white "noon line" on the planet to show how far it has turned; leave undefined to hide it.
export const SunOrbit: React.FC<{ cx: number; cy: number; R: number; angle: number; squash?: number; r?: number; color?: string; ring?: string; spinDir?: number; trail?: boolean; label?: string }> = ({ cx, cy, R, angle, squash = 0.42, r = 46, color = "#F2B35B", ring = "#FFD86B", spinDir, trail = true, label }) => {
  const a = (angle * Math.PI) / 180;
  const px = cx + R * Math.cos(a), py = cy + R * squash * Math.sin(a);
  const sd = spinDir === undefined ? 0 : (spinDir * Math.PI) / 180;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <ellipse cx={cx} cy={cy} rx={R} ry={R * squash} fill="none" stroke={ring} strokeWidth={4} strokeDasharray="14 16" opacity={0.5} />
      {trail ? Array.from({ length: 8 }, (_, i) => {
        const b = ((angle - (i + 1) * 5) * Math.PI) / 180;
        return <circle key={i} cx={cx + R * Math.cos(b)} cy={cy + R * squash * Math.sin(b)} r={r * (0.55 - i * 0.05)} fill={color} opacity={0.28 - i * 0.03} />;
      }) : null}
      <circle cx={px} cy={py} r={r} fill={color} stroke="#FFFFFF" strokeWidth={4} />
      <circle cx={px - r * 0.3} cy={py - r * 0.3} r={r * 0.5} fill="#FFFFFF" opacity={0.18} />
      {spinDir !== undefined ? <line x1={px} y1={py} x2={px + Math.cos(sd) * r} y2={py + Math.sin(sd) * r} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" /> : null}
      {label ? <text x={px} y={py + r + 46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#FFFFFF">{label}</text> : null}
    </svg>
  );
};

// ---------- DayClock: a ring that fills 0..1 with a big number in the middle (e.g. "243 DIN") ----------
export const DayClock: React.FC<{ x: number; y: number; r?: number; fill: number; text: string; sub?: string; color?: string }> = ({ x, y, r = 120, fill, text, sub, color = "#FFD60A" }) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <circle cx={x} cy={y} r={r} fill="rgba(10,14,40,0.75)" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={18} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${c * Math.max(0, Math.min(1, fill))} ${c}`} transform={`rotate(-90 ${x} ${y})`} />
      <text x={x} y={y + (sub ? 6 : 16)} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.5} fill="#FFFFFF">{text}</text>
      {sub ? <text x={x} y={y + r * 0.45} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={r * 0.24} fill={color}>{sub}</text> : null}
    </svg>
  );
};

// ---------- Seafloor: side-view cut of the sea with a deep V trench. Water from `top` down; trench bottom at `bottom`.
// reveal 0..1 draws the trench downward; light 0..1 = how far sunlight reaches (fraction of the depth).
export const Seafloor: React.FC<{ top: number; floor: number; bottom: number; cx?: number; w?: number; reveal?: number; light?: number; id: string }> = ({ top, floor, bottom, cx = 460, w = 380, reveal = 1, light = 0.15, id }) => {
  const t = useT();
  const b = floor + (bottom - floor) * reveal;
  const d = `M 0 ${floor} L ${cx - w} ${floor} Q ${cx - w * 0.55} ${floor + 30} ${cx - w * 0.3} ${(floor + b) / 2} L ${cx - 30} ${b} L ${cx + 30} ${b} L ${cx + w * 0.3} ${(floor + b) / 2} Q ${cx + w * 0.55} ${floor + 30} ${cx + w} ${floor} L 1080 ${floor} L 1080 1920 L 0 1920 Z`;
  const ly = top + (bottom - top) * light;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#2A8BE0" /><stop offset="0.25" stopColor="#0B3A78" /><stop offset="0.6" stopColor="#041634" /><stop offset="1" stopColor="#01040C" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1={top} x2="0" y2={ly} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF6C8" stopOpacity="0.35" /><stop offset="1" stopColor="#FFF6C8" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x={0} y={top} width={1080} height={1920 - top} fill={`url(#${id}w)`} />
      {[0, 1, 2, 3].map((i) => {
        const x = 120 + i * 230 + Math.sin(t * 0.8 + i) * 30;
        return <polygon key={i} points={`${x - 40},${top} ${x + 40},${top} ${x + 90},${ly} ${x - 10},${ly}`} fill={`url(#${id}l)`} />;
      })}
      <path d={`M 0 ${top} ${Array.from({ length: 37 }, (_, i) => `L ${i * 30} ${top + Math.sin(i * 0.5 + t * 2) * 8}`).join(" ")} L 1080 ${top}`} fill="none" stroke="#BFE6FF" strokeWidth={6} opacity={0.8} />
      <path d={d} fill="#2B2236" stroke="#4A3B5C" strokeWidth={6} />
    </svg>
  );
};

// ---------- DepthRuler: vertical ruler from y0 (0 m) to y1 (maxKm); marker at `at` km with a label ----------
export const DepthRuler: React.FC<{ x: number; y0: number; y1: number; maxKm: number; at?: number; step?: number; color?: string }> = ({ x, y0, y1, maxKm, at, step = 2, color = "#FFD60A" }) => {
  const yOf = (km: number) => y0 + ((y1 - y0) * km) / maxKm;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <line x1={x} y1={y0} x2={x} y2={y1} stroke="#FFFFFF" strokeWidth={5} opacity={0.7} />
      {Array.from({ length: Math.floor(maxKm / step) + 1 }, (_, i) => (
        <g key={i}>
          <line x1={x - 14} y1={yOf(i * step)} x2={x + 14} y2={yOf(i * step)} stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
          <text x={x + 24} y={yOf(i * step) + 12} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#FFFFFF" opacity={0.8}>{i * step} km</text>
        </g>
      ))}
      {at !== undefined ? (
        <g>
          <line x1={x - 40} y1={yOf(at)} x2={x + 40} y2={yOf(at)} stroke={color} strokeWidth={8} strokeLinecap="round" />
          <circle cx={x} cy={yOf(at)} r={14} fill={color} stroke="#FFFFFF" strokeWidth={4} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- Fish: side-view fish swimming (tail wag). ghost = see-through pale deep-sea look ----------
export const Fish: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color?: string; ghost?: boolean; glow?: boolean }> = ({ x, y, s = 1, flip = false, color = "#FFB3C7", ghost = false, glow = false }) => {
  const t = useT();
  const wag = Math.sin(t * 8) * 12;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y + Math.sin(t * 2) * 8}) scale(${flip ? -s : s} ${s})`} opacity={ghost ? 0.85 : 1}>
        {glow ? <ellipse cx={0} cy={0} rx={150} ry={80} fill={color} opacity={0.18} /> : null}
        <path d={`M -70 0 L -125 ${-34 + wag} L -118 0 L -125 ${34 + wag} Z`} fill={color} opacity={0.85} />
        <path d="M 90 0 Q 60 -52 -20 -40 Q -70 -26 -80 0 Q -70 26 -20 40 Q 60 52 90 0 Z" fill={color} opacity={ghost ? 0.7 : 1} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} />
        <path d={`M -10 -38 Q 10 ${-62 - wag * 0.3} 40 -40`} fill={color} opacity={0.7} />
        <circle cx={52} cy={-10} r={9} fill="#0B0F22" />
        <circle cx={55} cy={-13} r={3} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

// ---------- PlasticBag: a floating, swaying plastic bag. sink 0..1 drifts it down by `fall` px ----------
export const PlasticBag: React.FC<{ x: number; y: number; s?: number; sink?: number; fall?: number; color?: string }> = ({ x, y, s = 1, sink = 1, fall = 0, color = "#E8EEF8" }) => {
  const t = useT();
  const sway = Math.sin(t * 1.6) * 10;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x + Math.sin(t * 1.1) * 14} ${y + fall * sink}) rotate(${sway}) scale(${s})`}>
        <path d="M -55 -40 Q -70 -95 -38 -100 Q -20 -70 -20 -40 M 20 -40 Q 20 -70 38 -100 Q 70 -95 55 -40" fill="none" stroke={color} strokeWidth={10} opacity={0.8} />
        <path d={`M -60 -40 L 60 -40 Q 78 30 ${62 + sway} 80 Q 0 ${100 + sway} ${-62 + sway} 80 Q -78 30 -60 -40 Z`} fill={color} opacity={0.55} stroke="#FFFFFF" strokeWidth={4} />
        <path d="M -30 -20 Q -20 30 -34 70 M 20 -20 Q 34 30 24 72" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.5} />
      </g>
    </svg>
  );
};

// ================= Added for Short 015 (reusable: storm cloud, lightning bolt, charges, tree, fulgurite) =================

const rnd = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- StormCloud: a dark, slowly boiling cloud bank across the top. `glow` 0..1 lights it from inside. ----------
export const StormCloud: React.FC<{ y: number; h?: number; id: string; glow?: number; color?: string; drift?: number }> = ({ y, h = 260, id, glow = 0, color = "#2B3148", drift = 10 }) => {
  const t = useT();
  const puffs = Array.from({ length: 9 }, (_, i) => ({ x: -80 + i * 150 + Math.sin(t * 0.6 + i) * drift, r: 110 + rnd(i + 3) * 70, dy: rnd(i + 11) * h * 0.4 }));
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <filter id={`sc${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        <radialGradient id={`scg${id}`}><stop offset="0%" stopColor="#CFE0FF" stopOpacity={glow} /><stop offset="100%" stopColor="#CFE0FF" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={y} fill={color} />
      <g filter={`url(#sc${id})`}>
        {puffs.map((p, i) => <circle key={i} cx={p.x} cy={y + p.dy - 40} r={p.r} fill={i % 2 ? color : "#363D57"} />)}
      </g>
      {glow > 0 && <ellipse cx={540} cy={y - 40} rx={520} ry={h * 0.7} fill={`url(#scg${id})`} />}
    </svg>
  );
};

// ---------- Bolt: a seeded zig-zag lightning bolt from (x1,y1) to (x2,y2). Strikes at `at`, flickers, then fades unless `hold`. ----------
export const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; seed?: number; width?: number; color?: string; hold?: boolean; branches?: number; segs?: number }> = ({ x1, y1, x2, y2, at, seed = 1, width = 14, color = "#FFF7C2", hold = false, branches = 3, segs = 12 }) => {
  const t = useT();
  const dt = t - at;
  if (dt < 0) return null;
  const draw = Math.min(1, dt / 0.15);
  const flick = dt < 0.6 ? 0.55 + 0.45 * Math.abs(Math.sin(dt * 40)) : 1;
  const fade = hold ? 1 : Math.max(0, 1 - Math.max(0, dt - 0.6) / 0.5);
  const o = flick * fade;
  if (o <= 0) return null;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const pts: [number, number][] = Array.from({ length: segs + 1 }, (_, i) => {
    const f = i / segs;
    const j = i === 0 || i === segs ? 0 : (rnd(seed * 31 + i) - 0.5) * len * 0.16;
    return [x1 + (x2 - x1) * f + nx * j, y1 + (y2 - y1) * f + ny * j];
  });
  const shown = pts.slice(0, Math.max(2, Math.ceil(draw * (segs + 1))));
  const d = shown.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const br = Array.from({ length: branches }, (_, b) => {
    const k = 2 + Math.floor(rnd(seed * 7 + b) * (segs - 4));
    if (k >= shown.length) return "";
    const [bx, by] = pts[k];
    const side = rnd(seed + b * 5) > 0.5 ? 1 : -1;
    const l = len * (0.12 + rnd(seed * 3 + b) * 0.12);
    return `M ${bx} ${by} L ${bx + side * l * 0.5} ${by + l * 0.45} L ${bx + side * l * 0.75} ${by + l}`;
  }).join(" ");
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity: o }}>
      <path d={d + " " + br} stroke={color} strokeWidth={width * 3.2} fill="none" strokeLinejoin="round" opacity={0.25} />
      <path d={d} stroke={color} strokeWidth={width * 1.6} fill="none" strokeLinejoin="round" opacity={0.5} />
      <path d={br} stroke="#FFFFFF" strokeWidth={width * 0.5} fill="none" strokeLinejoin="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={width * 0.7} fill="none" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- Charges: + and − signs jostling in a box (x,y,w,h); `split` 0..1 moves − to the bottom and + to the top. ----------
export const Charges: React.FC<{ x: number; y: number; w: number; h: number; n?: number; split?: number; seed?: number; jitter?: number }> = ({ x, y, w, h, n = 16, split = 0, seed = 5, jitter = 1 }) => {
  const t = useT();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const plus = i % 2 === 0;
        const bx = x + rnd(seed + i) * w;
        const by0 = y + rnd(seed * 2 + i) * h;
        const by1 = plus ? y + rnd(seed * 3 + i) * h * 0.35 : y + h * 0.65 + rnd(seed * 3 + i) * h * 0.35;
        const yy = by0 + (by1 - by0) * split + Math.sin(t * 5 + i) * 12 * jitter;
        const xx = bx + Math.cos(t * 4 + i * 1.7) * 14 * jitter;
        return (
          <div key={i} style={{ position: "absolute", left: xx - 34, top: yy - 34, width: 68, height: 68, borderRadius: 34, background: plus ? "#FF6B6B" : "#3FA9FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#FFFFFF", boxShadow: `0 0 24px ${plus ? "#FF6B6B" : "#3FA9FF"}88`, lineHeight: 1 }}>{plus ? "+" : "−"}</div>
        );
      })}
    </>
  );
};

// ---------- Tree: a simple tree standing on `base`. `split` 0..1 cracks the trunk open; `steam` 0..1 puffs vapour out. ----------
export const Tree: React.FC<{ x: number; base: number; s?: number; split?: number; steam?: number; color?: string }> = ({ x, base, s = 1, split = 0, steam = 0, color = "#2FA35A" }) => {
  const t = useT();
  const g = split * 22;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${base}) scale(${s})`}>
        <g transform={`translate(${-g} 0) rotate(${-split * 8} 0 0)`}>
          <path d="M -40 0 L -26 -300 L 0 -300 L 0 0 Z" fill="#7A4A2A" />
          <ellipse cx={-70} cy={-360} rx={130} ry={120} fill={color} />
        </g>
        <g transform={`translate(${g} 0) rotate(${split * 8} 0 0)`}>
          <path d="M 0 0 L 0 -300 L 26 -300 L 40 0 Z" fill="#6A3E22" />
          <ellipse cx={70} cy={-360} rx={130} ry={120} fill={color} opacity={0.92} />
        </g>
        <ellipse cx={0} cy={-450} rx={120} ry={100} fill={color} transform={`translate(0 ${-split * 30})`} />
        {split > 0 && <path d="M 0 -300 L -10 -220 L 8 -150 L -6 -70 L 0 0" stroke="#FFD60A" strokeWidth={10} fill="none" opacity={Math.min(1, split * 2)} />}
        {steam > 0 && Array.from({ length: 6 }, (_, i) => {
          const k = ((t * 0.9 + i / 6) % 1);
          return <circle key={i} cx={Math.sin(i * 2 + t) * 40} cy={-150 - k * 380} r={30 + k * 50} fill="#FFFFFF" opacity={steam * (1 - k) * 0.7} />;
        })}
      </g>
    </svg>
  );
};

// ---------- Fulgurite: cross-section of sand with a branching glass tube growing down from (x,top). `grow` 0..1, `glow` 0..1 (hot). ----------
export const Fulgurite: React.FC<{ x: number; top: number; depth?: number; grow?: number; glow?: number; sand?: string; seed?: number }> = ({ x, top, depth = 520, grow = 1, glow = 0, sand = "#E9C27A", seed = 4 }) => {
  const segs = 8;
  const pts: [number, number][] = Array.from({ length: segs + 1 }, (_, i) => [x + (i && i < segs ? (rnd(seed + i) - 0.5) * 70 : 0), top + (depth * i) / segs]);
  const n = Math.max(2, Math.ceil(grow * (segs + 1)));
  const d = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  const br = [3, 5].filter((k) => k < n).map((k, j) => `M ${pts[k][0]} ${pts[k][1]} q ${j ? 60 : -60} 40 ${j ? 110 : -110} 120`).join(" ");
  const hot = `rgba(255,${Math.round(140 + 60 * (1 - glow))},60,${0.3 + glow * 0.6})`;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs><linearGradient id={`fg${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={sand} /><stop offset="100%" stopColor="#B88A45" /></linearGradient></defs>
      <path d={`M 0 ${top} Q 270 ${top - 40} 540 ${top} T 1080 ${top} L 1080 1920 L 0 1920 Z`} fill={`url(#fg${seed})`} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(seed * 9 + i) * 1080} cy={top + 30 + rnd(seed * 5 + i) * 700} r={4 + rnd(i) * 5} fill="#A8793A" opacity={0.5} />)}
      {glow > 0 && <path d={d + " " + br} stroke={hot} strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d + " " + br} stroke="#3B3F46" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d + " " + br} stroke="#9FB4C8" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
    </svg>
  );
};

// ================= Added for Short 016 (reusable: pulsar / neutron star, sugar cube, city skyline) =================

// ---------- Pulsar: a small, very bright star with two sweeping beams. `spin` = beam turns per second; `beams` 0..1 opacity. ----------
export const Pulsar: React.FC<{ x: number; y: number; r?: number; spin?: number; beams?: number; color?: string; id: string }> = ({ x, y, r = 60, spin = 0.5, beams = 1, color = "#9FD8FF", id }) => {
  const t = useT();
  const a = t * spin * 360;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`ps${id}`}><stop offset="0%" stopColor="#FFFFFF" /><stop offset="45%" stopColor={color} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient>
        <linearGradient id={`pb${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={color} stopOpacity={0.9} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient>
      </defs>
      {beams > 0 && (
        <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={beams}>
          <path d={`M 0 ${-r * 0.3} L ${r * 12} ${-r * 1.6} L ${r * 12} ${r * 1.6} L 0 ${r * 0.3} Z`} fill={`url(#pb${id})`} />
          <path d={`M 0 ${-r * 0.3} L ${r * 12} ${-r * 1.6} L ${r * 12} ${r * 1.6} L 0 ${r * 0.3} Z`} fill={`url(#pb${id})`} transform="rotate(180)" />
        </g>
      )}
      <circle cx={x} cy={y} r={r * 2.4 * (1 + 0.06 * Math.sin(t * 9))} fill={`url(#ps${id})`} opacity={0.7} />
      <circle cx={x} cy={y} r={r} fill="#FFFFFF" />
      <circle cx={x} cy={y} r={r} fill={color} opacity={0.35} />
    </svg>
  );
};

// ---------- SugarCube: a glowing cube (x,y = centre). `glow` 0..1 makes it look hot/dense. ----------
export const SugarCube: React.FC<{ x: number; y: number; s?: number; glow?: number; color?: string }> = ({ x, y, s = 1, glow = 0, color = "#F4F7FF" }) => {
  const d = 60 * s;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {glow > 0 && <circle cx={x} cy={y} r={d * 2.2} fill="#9FD8FF" opacity={0.35 * glow} />}
      <polygon points={`${x - d},${y - d * 0.4} ${x},${y - d * 0.9} ${x + d},${y - d * 0.4} ${x},${y + d * 0.1}`} fill={color} stroke="#B8C3DA" strokeWidth={4} />
      <polygon points={`${x - d},${y - d * 0.4} ${x},${y + d * 0.1} ${x},${y + d * 1.1} ${x - d},${y + d * 0.6}`} fill="#DCE3F2" stroke="#B8C3DA" strokeWidth={4} />
      <polygon points={`${x + d},${y - d * 0.4} ${x},${y + d * 0.1} ${x},${y + d * 1.1} ${x + d},${y + d * 0.6}`} fill="#C6D0E6" stroke="#B8C3DA" strokeWidth={4} />
    </svg>
  );
};

// ---------- Skyline: a row of city buildings on `base`, from x to x+w; `rise` 0..1 grows them; lit windows twinkle. ----------
export const Skyline: React.FC<{ x: number; base: number; w: number; h?: number; rise?: number; seed?: number; color?: string }> = ({ x, base, w, h = 320, rise = 1, seed = 2, color = "#2D3655" }) => {
  const t = useT();
  const n = Math.max(4, Math.round(w / 70));
  const bw = w / n;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: n }, (_, i) => {
        const hh = h * (0.4 + rnd(seed * 13 + i) * 0.6) * rise;
        const bx = x + i * bw;
        return (
          <g key={i}>
            <rect x={bx + 3} y={base - hh} width={bw - 6} height={hh} fill={color} />
            {Array.from({ length: Math.floor(hh / 46) }, (_, k) => (
              <rect key={k} x={bx + bw * 0.3} y={base - hh + 16 + k * 46} width={bw * 0.4} height={18} fill="#FFD86B" opacity={rnd(i * 17 + k + Math.floor(t * 2)) > 0.35 ? 0.85 : 0.15} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

// ================= Short 017/018 parts =================

// ---------- RingedPlanet: banded gas giant with rings (Saturn by default). rings 0..1 grows the rings; ringThin = how flat they look (0.05 edge-on). ----------
export const RingedPlanet: React.FC<{ x: number; y: number; r: number; id: string; tilt?: number; spin?: number; rings?: number; ringW?: number; ringThin?: number; bands?: string[]; ringColor?: string; opacity?: number }> = ({ x, y, r, id, tilt = -16, spin = 1, rings = 1, ringW = 2.1, ringThin = 0.24, bands = ["#E9CF96", "#D7B271", "#F1DDAE", "#C99A5B", "#E6C88B", "#B98A4E"], ringColor = "#E8D3A0", opacity = 1 }) => {
  const t = useT();
  const rx = r * (1.15 + (ringW - 1.15) * rings), ry = rx * ringThin;
  const ringArcs = (front: boolean) => [1, 0.86, 0.72].map((k, i) => (
    <path key={i} d={`M ${-rx * k} 0 A ${rx * k} ${ry * k} 0 0 ${front ? 0 : 1} ${rx * k} 0`} fill="none" stroke={i === 1 ? "#BFA673" : ringColor} strokeWidth={r * (i === 1 ? 0.07 : 0.11)} opacity={rings * (front ? 0.95 : 0.7)} />
  ));
  return (
    <svg width={1080} height={1920} style={svgFull} opacity={opacity}>
      <defs>
        <clipPath id={`${id}c`}><circle r={r} /></clipPath>
        <radialGradient id={`${id}s`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.3" /><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        <radialGradient id={`${id}h`}><stop offset="0.6" stopColor="#FFD98A" stopOpacity="0.35" /><stop offset="1" stopColor="#FFD98A" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <circle r={r * 1.25} fill={`url(#${id}h)`} />
        {rings > 0 && ringArcs(false)}
        <circle r={r} fill={bands[0]} />
        <g clipPath={`url(#${id}c)`}>
          {bands.map((c, i) => {
            const by = -r + ((i + 0.5) * 2 * r) / bands.length;
            return <ellipse key={i} cx={Math.sin(t * spin + i * 1.3) * r * 0.08} cy={by + Math.sin(t * spin * 0.7 + i) * 4} rx={r * 1.3} ry={r / bands.length * 0.75} fill={c} />;
          })}
          <circle r={r} fill={`url(#${id}s)`} />
        </g>
        {rings > 0 && ringArcs(true)}
      </g>
    </svg>
  );
};

// ---------- WaterTank: a glass tank / bathtub of water. Render part="back" before the floating object and part="front" after it.
// (x = centre, y = rim top). Waterline = y + h * (1 - level). splashAt makes the surface jump. ----------
export const WaterTank: React.FC<{ part: "back" | "front"; x: number; y: number; w: number; h: number; level?: number; color?: string; feet?: boolean; splashAt?: number }> = ({ part, x, y, w, h, level = 0.6, color = "#3FA9FF", feet = true, splashAt }) => {
  const t = useT();
  const wl = y + h * (1 - level);
  const sp = splashAt !== undefined && t > splashAt ? Math.exp(-(t - splashAt) * 2.2) : 0;
  const left = x - w / 2, right = x + w / 2, bot = y + h;
  let d = `M ${left} ${bot - 60}`;
  for (let xx = left; xx <= right; xx += 20) d += ` L ${xx} ${wl + Math.sin(xx * 0.02 + t * 3) * (8 + 40 * sp) + Math.sin(xx * 0.05 - t * 4) * 4}`;
  d += ` L ${right} ${bot - 60} Q ${right} ${bot} ${right - 60} ${bot} L ${left + 60} ${bot} Q ${left} ${bot} ${left} ${bot - 60} Z`;
  const shell = `M ${left} ${y} L ${left} ${bot - 60} Q ${left} ${bot} ${left + 60} ${bot} L ${right - 60} ${bot} Q ${right} ${bot} ${right} ${bot - 60} L ${right} ${y}`;
  if (part === "back") {
    return (
      <svg width={1080} height={1920} style={svgFull}>
        <path d={`${shell} Z`} fill="rgba(160,200,255,0.10)" />
        <path d={d} fill={color} opacity={0.35} />
      </svg>
    );
  }
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <path d={d} fill={color} opacity={0.45} />
      {Array.from({ length: 6 }, (_, i) => {
        const k = (t * 0.4 + i / 6) % 1;
        return <circle key={i} cx={left + 60 + ((i * 97) % (w - 120))} cy={bot - 30 - k * (bot - wl - 40)} r={6 + (i % 3) * 3} fill="#FFFFFF" opacity={0.35 * (1 - k)} />;
      })}
      <path d={shell} fill="none" stroke="#F2F5FA" strokeWidth={14} strokeLinecap="round" />
      <line x1={left + 30} y1={y + 40} x2={left + 30} y2={bot - 90} stroke="#FFFFFF" strokeWidth={8} opacity={0.3} strokeLinecap="round" />
      {feet && [left + 70, right - 70].map((fx, i) => <path key={i} d={`M ${fx - 24} ${bot} L ${fx + 24} ${bot} L ${fx + 10} ${bot + 46} L ${fx - 10} ${bot + 46} Z`} fill="#F2F5FA" />)}
    </svg>
  );
};

// ---------- Heart: a beating cartoon heart (x,y = centre). stopAt = seconds when it stops and greys out. ----------
export const Heart: React.FC<{ x: number; y: number; s?: number; color?: string; bpm?: number; at?: number; stopAt?: number; label?: string }> = ({ x, y, s = 1, color = "#FF4D6D", bpm = 90, at = 0, stopAt, label }) => {
  const t = useT();
  const pop = prog(t, at, STD, EASE_POP);
  if (pop <= 0) return null;
  const stopped = stopAt !== undefined && t > stopAt;
  const g = stopped ? Math.min(1, (t - stopAt!) / 0.6) : 0;
  const ph = (t * bpm) / 60;
  const beat = stopped ? 0 : Math.pow(Math.max(0, Math.sin(ph * Math.PI * 2)), 6) * 0.16;
  const k = s * pop * (1 + beat);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle r={70} fill={color} opacity={(1 - g) * (0.15 + beat * 2)} />
        <path d="M 0 42 C -78 -6 -70 -74 -20 -66 C -6 -64 0 -52 0 -44 C 0 -52 6 -64 20 -66 C 70 -74 78 -6 0 42 Z" fill={color} stroke="#FFFFFF" strokeWidth={5} opacity={1 - g * 0.6} />
        {g > 0 && <path d="M 0 42 C -78 -6 -70 -74 -20 -66 C -6 -64 0 -52 0 -44 C 0 -52 6 -64 20 -66 C 70 -74 78 -6 0 42 Z" fill="#6B7080" opacity={g * 0.7} />}
        <ellipse cx={-28} cy={-40} rx={12} ry={8} fill="#FFFFFF" opacity={0.6} />
      </g>
      {label && <text x={x} y={y + 80 * s + 34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill={INK} stroke="#000" strokeWidth={6} paintOrder="stroke" opacity={pop}>{label}</text>}
    </svg>
  );
};

// ---------- Drop: a liquid drop (blood, water). x,y = centre of the round part. ----------
export const Drop: React.FC<{ x: number; y: number; s?: number; color?: string; at?: number; label?: string }> = ({ x, y, s = 1, color = "#3B82F6", at = 0, label }) => {
  const t = useT();
  const p = prog(t, at, STD, EASE_POP);
  if (p <= 0) return null;
  const wob = 1 + Math.sin(t * 5) * 0.03;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s * p * wob} ${s * p / wob})`}>
        <path d="M 0 -150 C 30 -90 90 -40 90 20 C 90 72 50 110 0 110 C -50 110 -90 72 -90 20 C -90 -40 -30 -90 0 -150 Z" fill={color} stroke="#FFFFFF" strokeWidth={6} />
        <ellipse cx={-36} cy={0} rx={16} ry={30} fill="#FFFFFF" opacity={0.5} />
      </g>
      {label && <text x={x} y={y + 110 * s + 60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={INK} stroke="#000" strokeWidth={6} paintOrder="stroke" opacity={p}>{label}</text>}
    </svg>
  );
};

// ---------- Octopus: front view, 8 wiggling arms (x,y = head centre). swim 0..1 pulls the arms back like a jet; sparks 0..1 lights neurons in the arms. ----------
export const Octopus: React.FC<{ x: number; y: number; s?: number; color?: string; swim?: number; sparks?: number; blink?: boolean }> = ({ x, y, s = 1, color = "#FF7A59", swim = 0, sparks = 0, blink = true }) => {
  const t = useT();
  const N = 12, L = 300;
  const arms = Array.from({ length: 8 }, (_, i) => {
    const spread = (i - 3.5) / 3.5; // -1..1
    const base = Math.PI / 2 - spread * (1.25 - 0.9 * swim);
    const pts: [number, number][] = [];
    let px = spread * 70, py = 60, a = base;
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      pts.push([px, py]);
      a = base + Math.sin(t * (3 + swim * 3) + i * 0.9 + u * 4) * 0.45 * u * (1 - swim * 0.6) + spread * u * 0.6 * (1 - swim);
      px += Math.cos(a) * (L / N) * (1 + swim * 0.2);
      py += Math.sin(a) * (L / N) * (1 + swim * 0.2);
    }
    return pts;
  });
  const squash = 1 + swim * 0.18 * Math.sin(t * 6);
  const eyeH = blink && (t % 3.2) > 3.05 ? 2 : 22;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {arms.map((pts, i) => (
          <g key={i}>
            {pts.slice(1).map(([qx, qy], k) => (
              <line key={k} x1={pts[k][0]} y1={pts[k][1]} x2={qx} y2={qy} stroke={color} strokeWidth={40 * (1 - (k / N) * 0.8)} strokeLinecap="round" />
            ))}
            {pts.filter((_, k) => k % 3 === 2).map(([qx, qy], k) => <circle key={`s${k}`} cx={qx} cy={qy} r={6 - k} fill="#FFD3C4" opacity={0.8} />)}
            {sparks > 0 && pts.filter((_, k) => k % 2 === 1).map(([qx, qy], k) => {
              const f = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7 + k * 2.3);
              return <circle key={`n${k}`} cx={qx} cy={qy} r={8 + 6 * f} fill="#FFE45C" opacity={sparks * (0.4 + 0.6 * f)} />;
            })}
          </g>
        ))}
        <g transform={`scale(${1 / squash} ${squash})`}>
          <path d="M -110 40 C -140 -60 -110 -230 0 -230 C 110 -230 140 -60 110 40 C 70 80 -70 80 -110 40 Z" fill={color} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={4} />
          <ellipse cx={-40} cy={-170} rx={34} ry={22} fill="#FFFFFF" opacity={0.25} />
          {[-48, 48].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-10} rx={30} ry={Math.max(eyeH + 8, 6)} fill="#FFFFFF" />
              <ellipse cx={ex + 4} cy={-6} rx={13} ry={Math.max(eyeH * 0.6, 2)} fill="#0B0F22" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
};

// ---------- Timer: digital m:ss clock counting from `from` to `to` seconds over `dur`, starting at `start`. ----------
export const Timer: React.FC<{ x: number; y: number; from?: number; to: number; start?: number; dur?: number; size?: number; color?: string; label?: string }> = ({ x, y, from = 0, to, start = 0, dur = 2, size = 120, color = "#FFD60A", label }) => {
  const t = useT();
  const pop = prog(t, start, STD, EASE_POP);
  if (pop <= 0) return null;
  const v = Math.round(from + (to - from) * prog(t, start, dur, EASE_SOFT));
  const txt = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
  const done = t > start + dur;
  const glow = done ? 0.5 + 0.5 * Math.sin(t * 8) : 0.3;
  return (
    <div style={{ position: "absolute", left: x - 230, width: 460, top: y, textAlign: "center", transform: `scale(${0.7 + 0.3 * pop})`, opacity: Math.min(1, pop * 1.5) }}>
      <div style={{ display: "inline-block", padding: "10px 40px", borderRadius: 30, background: "rgba(8,10,30,0.8)", border: `6px solid ${color}`, boxShadow: `0 0 ${30 + 40 * glow}px ${color}88`, fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: 4, fontVariantNumeric: "tabular-nums" }}>{txt}</div>
      {label && <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, textShadow: "0 3px 8px #000" }}>{label}</div>}
    </div>
  );
};

// ---------- Twinkle: a 4-point sparkle star. amount 0 = steady, 1 = strong twinkle (size, brightness and colour flicker). ----------
export const Twinkle: React.FC<{ x: number; y: number; s?: number; amount?: number; seed?: number; color?: string; at?: number }> = ({ x, y, s = 1, amount = 1, seed = 1, color = "#FFFFFF", at = 0 }) => {
  const t = useT();
  const pop = prog(t, at, STD, EASE_POP);
  if (pop <= 0) return null;
  const n = Math.sin(t * 13 + seed) * Math.sin(t * 7.3 + seed * 2) + 0.5 * Math.sin(t * 23 + seed * 5);
  const k = 1 + amount * 0.45 * n;
  const bright = Math.max(0.25, 1 - amount * 0.5 * Math.max(0, -n));
  const tints = ["#FFFFFF", "#9FD8FF", "#FFD6A0", "#FFFFFF", "#FF9FB0"];
  const tint = amount > 0.5 ? tints[Math.floor(t * 9 + seed) % tints.length] : color;
  const r = 90 * s * pop * k;
  const id = `tw${seed}`;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs><radialGradient id={id}><stop offset="0" stopColor={tint} stopOpacity="0.9" /><stop offset="1" stopColor={tint} stopOpacity="0" /></radialGradient></defs>
      <g transform={`translate(${x} ${y}) rotate(${amount * 8 * n})`} opacity={bright}>
        <circle r={r * 1.3} fill={`url(#${id})`} />
        <path d={`M 0 ${-r} Q ${r * 0.12} ${-r * 0.12} ${r} 0 Q ${r * 0.12} ${r * 0.12} 0 ${r} Q ${-r * 0.12} ${r * 0.12} ${-r} 0 Q ${-r * 0.12} ${-r * 0.12} 0 ${-r} Z`} fill={tint} />
        <circle r={r * 0.16} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

// ---------- AirLayers: wavy see-through bands of warm and cold air drifting sideways (atmosphere, heat haze). ----------
export const AirLayers: React.FC<{ y0: number; y1: number; n?: number; speed?: number; opacity?: number; colors?: [string, string]; at?: number }> = ({ y0, y1, n = 6, speed = 1, opacity = 0.35, colors = ["#FF9F5A", "#5AB8FF"], at = 0 }) => {
  const t = useT();
  const p = prog(t, at, 0.8, EASE_SOFT);
  if (p <= 0) return null;
  const h = (y1 - y0) / n;
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity: opacity * p }}>
      {Array.from({ length: n }, (_, i) => {
        const yy = y0 + i * h;
        const pts: string[] = [];
        for (let xx = -40; xx <= 1120; xx += 40) pts.push(`${xx},${yy + Math.sin(xx / 120 + t * speed * (i % 2 ? 1.4 : -1.1) + i) * 18}`);
        for (let xx = 1120; xx >= -40; xx -= 40) pts.push(`${xx},${yy + h + Math.sin(xx / 120 + t * speed * (i % 2 ? -1.2 : 1.3) + i * 2) * 18}`);
        return <polygon key={i} points={pts.join(" ")} fill={colors[i % 2]} />;
      })}
    </svg>
  );
};

// ---------- Ray: a light ray from (x1,y1) to (x2,y2). wobble bends it sideways in a live zigzag (turbulence). ----------
export const Ray: React.FC<{ x1: number; y1: number; x2: number; y2: number; wobble?: number; from?: number; color?: string; width?: number; start?: number; seg?: number }> = ({ x1, y1, x2, y2, wobble = 0, from = 0, color = "#FFF4B8", width = 12, start = 0, seg = 10 }) => {
  const t = useT();
  const draw = prog(t, start, 0.7, EASE_IN);
  if (draw <= 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= seg; i++) {
    const k = (i / seg) * draw;
    const w = k > from ? wobble * Math.sin(i * 1.9 + t * 9) * Math.sin(t * 3.1 + i) * ((k - from) / Math.max(0.01, 1 - from)) : 0;
    pts.push(`${x1 + (x2 - x1) * k + w},${y1 + (y2 - y1) * k}`);
  }
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width * 3.2} opacity={0.25} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// ---------- MicrowaveOven: front view (x,y = top-left, w x h). glow 0..1 lights the inside, spin = turntable angle (deg),
// steam 0..1 shows steam rising from the bowl, waves 0..1 draws wavy microwaves inside, text = display digits. ----------
export const MicrowaveOven: React.FC<{ x: number; y: number; w?: number; h?: number; glow?: number; spin?: number; steam?: number; waves?: number; text?: string; food?: string; id: string }> = ({ x, y, w = 760, h = 470, glow = 1, spin = 0, steam = 0, waves = 0, text = "0:30", food = "#F2A541", id }) => {
  const t = useT();
  const winW = w * 0.68, pad = 34, wx = x + pad, wy = y + pad, wh = h - pad * 2, ww = winW - pad;
  const px = x + winW + 10, pw = w - winW - 34;
  const off = Math.sin((spin * Math.PI) / 180) * ww * 0.18;
  const depth = Math.cos((spin * Math.PI) / 180);
  const bx = wx + ww / 2 + off, by = wy + wh - 70;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}in`} cx="50%" cy="60%" r="70%"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95 * glow} /><stop offset="1" stopColor="#3B2A10" stopOpacity={0.9} /></radialGradient>
        <pattern id={`${id}mesh`} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3.4" fill="#000" opacity="0.35" /></pattern>
        <clipPath id={`${id}clip`}><rect x={wx} y={wy} width={ww} height={wh} rx={18} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={34} fill="#D9DEE8" stroke="#2A2F3A" strokeWidth={8} />
      <rect x={x + 10} y={y + h - 8} width={w - 20} height={16} rx={8} fill="#8C93A3" />
      <rect x={wx} y={wy} width={ww} height={wh} rx={18} fill="#1A1408" />
      <g clipPath={`url(#${id}clip)`}>
        <rect x={wx} y={wy} width={ww} height={wh} fill={`url(#${id}in)`} />
        {waves > 0 && Array.from({ length: 4 }, (_, i) => {
          const yy = wy + 50 + i * (wh - 140) / 3;
          const pts: string[] = [];
          for (let xx = 0; xx <= ww * waves; xx += 12) pts.push(`${wx + xx},${yy + Math.sin(xx / 22 - t * 14 + i) * 16}`);
          return <polyline key={i} points={pts.join(" ")} fill="none" stroke="#FFD60A" strokeWidth={6} opacity={0.75} strokeLinecap="round" />;
        })}
        <ellipse cx={wx + ww / 2} cy={by + 40} rx={ww * 0.38} ry={26} fill="#F4F1E8" opacity={0.85} />
        <g transform={`translate(${bx} ${by}) scale(${0.92 + 0.08 * depth} 1)`}>
          <path d="M -90 -10 Q -84 52 0 56 Q 84 52 90 -10 Z" fill="#F7F7FA" stroke="#2A2F3A" strokeWidth={5} />
          <ellipse cx={0} cy={-10} rx={90} ry={20} fill={food} stroke="#2A2F3A" strokeWidth={5} />
        </g>
        {steam > 0 && [0, 1, 2].map((i) => {
          const k = (t * 0.7 + i / 3) % 1;
          const sx = bx - 40 + i * 40;
          return <path key={i} d={`M ${sx} ${by - 30 - k * 120} q 18 -24 0 -48 q -18 -24 0 -48`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={steam * (1 - k) * 0.9} />;
        })}
        <rect x={wx} y={wy} width={ww} height={wh} fill={`url(#${id}mesh)`} />
      </g>
      <rect x={wx} y={wy} width={ww} height={wh} rx={18} fill="none" stroke="#2A2F3A" strokeWidth={6} />
      <rect x={px} y={wy} width={pw} height={64} rx={10} fill="#0B1A12" />
      <text x={px + pw / 2} y={wy + 48} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#34F5C5">{text}</text>
      <circle cx={px + pw / 2} cy={wy + 150} r={44} fill="#B9C0CE" stroke="#2A2F3A" strokeWidth={5} />
      <line x1={px + pw / 2} y1={wy + 150} x2={px + pw / 2 + Math.cos(t * 2) * 34} y2={wy + 150 + Math.sin(t * 2) * 34} stroke="#2A2F3A" strokeWidth={7} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <rect key={i} x={px + 14} y={wy + 230 + i * 50} width={pw - 28} height={34} rx={8} fill={i === 0 ? "#FF6B6B" : "#9AA3B5"} stroke="#2A2F3A" strokeWidth={4} />)}
      <rect x={x + winW - 30} y={wy + 40} width={14} height={wh - 80} rx={7} fill="#8C93A3" />
    </svg>
  );
};

// ---------- WaterMolecule: H2O (big O, two H at ~104 deg). rot = degrees; charges shows - and + signs. ----------
export const WaterMolecule: React.FC<{ x: number; y: number; s?: number; rot?: number; charges?: boolean; opacity?: number; glow?: number }> = ({ x, y, s = 1, rot = 0, charges = false, opacity = 1, glow = 0 }) => (
  <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {glow > 0 && <circle r={110} fill="#FF7A3D" opacity={0.35 * glow} />}
      {[-52, 52].map((a, i) => {
        const r = (a * Math.PI) / 180;
        const hx = Math.sin(r) * 70, hy = Math.cos(r) * 70;
        return (
          <g key={i}>
            <line x1={0} y1={0} x2={hx} y2={hy} stroke="#FFFFFF" strokeWidth={10} />
            <circle cx={hx} cy={hy} r={28} fill="#F4F7FF" stroke="#2A2F3A" strokeWidth={5} />
            {charges && <text x={hx} y={hy + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#3B82F6">+</text>}
          </g>
        );
      })}
      <circle r={46} fill="#FF4D4D" stroke="#2A2F3A" strokeWidth={6} />
      <circle cx={-14} cy={-16} r={12} fill="#FFFFFF" opacity={0.5} />
      {charges && <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF">−</text>}
    </g>
  </svg>
);

// ---------- ChocolateBar: plain bar of squares (no brand). melt 0..1 droops it and grows drips; rot in degrees. ----------
export const ChocolateBar: React.FC<{ x: number; y: number; s?: number; melt?: number; rot?: number; color?: string }> = ({ x, y, s = 1, melt = 0, rot = 0, color = "#6B3A1E" }) => {
  const t = useT();
  const cols = 3, rows = 4, cw = 70, chh = 70, W = cols * cw, H = rows * chh;
  const sag = melt * 40;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <path d={`M ${-W / 2} ${-H / 2} L ${W / 2} ${-H / 2} L ${W / 2} ${H / 2 - sag * 0.3} Q 0 ${H / 2 + sag} ${-W / 2} ${H / 2 - sag * 0.3} Z`} fill={color} stroke="#2A140A" strokeWidth={6} />
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const yy = -H / 2 + r * chh + 10 + melt * r * 6;
          return <rect key={i} x={-W / 2 + c * cw + 10} y={yy} width={cw - 20} height={chh - 20} rx={6 + melt * 24} fill="#8A4F2A" opacity={1 - melt * 0.6} />;
        })}
        {[-60, 10, 70].map((dx, i) => {
          const len = melt * (60 + i * 30) * (1 + 0.08 * Math.sin(t * 3 + i));
          return len > 2 ? <path key={i} d={`M ${dx - 14} ${H / 2 - 10} L ${dx - 10} ${H / 2 + len} Q ${dx} ${H / 2 + len + 20} ${dx + 10} ${H / 2 + len} L ${dx + 14} ${H / 2 - 10} Z`} fill={color} /> : null;
        })}
      </g>
    </svg>
  );
};

// ---------- Onion: whole bulb, or cut in half (cut 0..1 slides the halves apart and shows the rings). ----------
export const Onion: React.FC<{ x: number; y: number; s?: number; cut?: number; color?: string; inner?: string; rot?: number }> = ({ x, y, s = 1, cut = 0, color = "#B5487A", inner = "#F7E3EE", rot = 0 }) => {
  const gap = cut * 120;
  const bulb = "M 0 -150 C 30 -110 130 -70 130 20 C 130 100 70 140 0 140 C -70 140 -130 100 -130 20 C -130 -70 -30 -110 0 -150 Z";
  if (cut <= 0.02) {
    return (
      <svg width={1080} height={1920} style={svgFull}>
        <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <path d={bulb} fill={color} stroke="#4A1530" strokeWidth={7} />
          {[-70, -30, 30, 70].map((dx, i) => <path key={i} d={`M 0 -140 Q ${dx * 1.4} 0 0 136`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.35} />)}
          <path d="M -8 -150 Q 0 -200 18 -214" fill="none" stroke="#C9A36B" strokeWidth={10} strokeLinecap="round" />
          {[-30, -10, 10, 30].map((dx, i) => <line key={i} x1={0} y1={136} x2={dx} y2={160} stroke="#E8D7B0" strokeWidth={5} />)}
        </g>
      </svg>
    );
  }
  const half = (side: number) => (
    <g transform={`translate(${side * gap / 2} 0)`}>
      <clipPath id={`onh${side}`}><rect x={side < 0 ? -200 : 0} y={-260} width={200} height={480} /></clipPath>
      <g clipPath={`url(#onh${side})`}>
        <path d={bulb} fill={color} stroke="#4A1530" strokeWidth={7} />
        {[1, 0.78, 0.58, 0.4, 0.22].map((k, i) => (
          <ellipse key={i} cx={side * 2} cy={10} rx={118 * k * Math.min(1, cut * 2)} ry={120 * k} fill={i % 2 ? "#FFFFFF" : inner} stroke="#D98CB3" strokeWidth={4} />
        ))}
      </g>
    </g>
  );
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{half(-1)}{half(1)}</g>
    </svg>
  );
};

// ---------- Knife: kitchen knife, blade pointing left (x,y = blade tip). ----------
export const Knife: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <svg width={1080} height={1920} style={svgFull}>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 0 Q 80 -46 300 -46 L 300 14 L 30 14 Z" fill="#DCE3EE" stroke="#2A2F3A" strokeWidth={6} />
      <line x1={60} y1={-20} x2={290} y2={-20} stroke="#FFFFFF" strokeWidth={5} opacity={0.6} />
      <rect x={296} y={-40} width={170} height={50} rx={18} fill="#2A2F3A" />
      {[340, 400].map((cx) => <circle key={cx} cx={cx} cy={-15} r={7} fill="#B9C0CE" />)}
    </g>
  </svg>
);

// ---------- Eye: front view. red 0..1 = irritation veins, tear 0..1 = tears welling and dripping, squint 0..1 narrows it. ----------
export const Eye: React.FC<{ x: number; y: number; s?: number; red?: number; tear?: number; squint?: number; look?: number; id: string }> = ({ x, y, s = 1, red = 0, tear = 0, squint = 0, look = 0, id }) => {
  const t = useT();
  const blink = Math.max(0, 1 - Math.abs(((t + 0.6) % 3.4) - 0.1) * 8);
  const open = Math.max(0.12, (1 - squint * 0.6) * (1 - blink * 0.9));
  const ry = 110 * open;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs><clipPath id={`${id}c`}><ellipse cx={0} cy={0} rx={190} ry={ry} /></clipPath></defs>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={`M -230 ${-ry - 40} Q 0 ${-ry - 120} 230 ${-ry - 40}`} fill="none" stroke="#4A2A1A" strokeWidth={22} strokeLinecap="round" />
        <ellipse cx={0} cy={0} rx={190} ry={ry} fill="#FFFFFF" stroke="#2A2F3A" strokeWidth={8} />
        <g clipPath={`url(#${id}c)`}>
          {[[-170, -20, -90, -6], [-180, 30, -100, 18], [170, -10, 96, 4], [176, 40, 104, 24], [-150, 70, -96, 40]].map(([x1, y1, x2, y2], i) => (
            <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 - 18} ${x2} ${y2}`} fill="none" stroke="#E53950" strokeWidth={5} opacity={red} />
          ))}
          <ellipse cx={0} cy={0} rx={190} ry={ry} fill="#FF4D6D" opacity={red * 0.18} />
          <circle cx={look * 40} cy={0} r={78} fill="#5B3A1E" />
          <circle cx={look * 40} cy={0} r={38} fill="#0B0B12" />
          <circle cx={look * 40 + 24} cy={-26} r={14} fill="#FFFFFF" />
          {tear > 0 && <rect x={-190} y={ry - 30 * tear} width={380} height={40} fill="#7CC8FF" opacity={0.55} />}
        </g>
        {tear > 0.3 && [0, 1].map((i) => {
          const k = (t * 0.9 + i * 0.5) % 1;
          const tx = i ? 140 : -130;
          return (
            <path key={i} transform={`translate(${tx} ${ry + 10 + k * 360 * tear}) scale(${0.5 + 0.2 * tear})`} d="M 0 -50 C 12 -30 32 -10 32 10 C 32 28 18 40 0 40 C -18 40 -32 28 -32 10 C -32 -10 -12 -30 0 -50 Z" fill="#7CC8FF" stroke="#FFFFFF" strokeWidth={4} opacity={(1 - k) * Math.min(1, (tear - 0.3) * 3)} />
          );
        })}
      </g>
    </svg>
  );
};

// ---------- CellGrid: a block of plant cells, each holding two kinds of dots kept apart by a wall (vacuole).
// broken 0..1 cracks the walls and lets the dots mix. ----------
export const CellGrid: React.FC<{ x: number; y: number; cols?: number; rows?: number; size?: number; broken?: number; colors?: [string, string]; wall?: string }> = ({ x, y, cols = 3, rows = 3, size = 200, broken = 0, colors = ["#FFD60A", "#34F5C5"], wall = "#D98CB3" }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const cx = x + c * size, cy = y + r * size;
        return (
          <g key={i}>
            <rect x={cx + 6} y={cy + 6} width={size - 12} height={size - 12} rx={30} fill="#FBEAF3" stroke={wall} strokeWidth={8} strokeDasharray={broken > 0.05 ? `${60 - 40 * broken} ${30 * broken}` : undefined} />
            <circle cx={cx + size * 0.62} cy={cy + size * 0.55} r={size * 0.26} fill="none" stroke="#9B6BD6" strokeWidth={6} opacity={1 - broken} />
            {Array.from({ length: 8 }, (_, j) => {
              const kind = j % 2;
              const homeX = kind ? cx + size * 0.62 + Math.cos(j * 2.1) * size * 0.13 : cx + size * 0.22 + (j % 3) * 8;
              const homeY = kind ? cy + size * 0.55 + Math.sin(j * 2.1) * size * 0.13 : cy + size * 0.2 + j * size * 0.08;
              const mixX = cx + size / 2 + Math.sin(j * 1.7 + t * 2.4) * size * 0.3;
              const mixY = cy + size / 2 + Math.cos(j * 2.3 + t * 2) * size * 0.3;
              return <circle key={j} cx={homeX + (mixX - homeX) * broken + Math.sin(t * 4 + j) * 3} cy={homeY + (mixY - homeY) * broken} r={size * 0.045} fill={colors[kind]} stroke="#2A2F3A" strokeWidth={3} />;
            })}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Wisps: see-through strands of gas rising from (x,y) up to height h, swaying. amount 0..1. ----------
export const Wisps: React.FC<{ x: number; y: number; h?: number; w?: number; n?: number; amount?: number; color?: string; speed?: number; lean?: number }> = ({ x, y, h = 500, w = 200, n = 5, amount = 1, color = "#C6F27A", speed = 0.5, lean = 0 }) => {
  const t = useT();
  if (amount <= 0) return null;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs><filter id={`wisp${x}${y}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter></defs>
      <g filter={`url(#wisp${x}${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const k = (t * speed + i / n) % 1;
        const sx = x - w / 2 + (i / Math.max(1, n - 1)) * w;
        const top = y - h * k;
        const d = `M ${sx} ${y} C ${sx + 50 * Math.sin(t * 2 + i)} ${y - h * 0.3} ${sx + lean * 0.5 - 50 * Math.sin(t * 1.6 + i)} ${y - h * 0.6} ${sx + lean * k} ${top}`;
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={40} strokeLinecap="round" opacity={amount * 0.55 * (1 - k * 0.6)} />;
      })}
      </g>
    </svg>
  );
};

// ---------- Trophy: a gold prize cup that pops in at `at` and gleams; optional label below. ----------
export const Trophy: React.FC<{ x: number; y: number; s?: number; at?: number; label?: string; color?: string }> = ({ x, y, s = 1, at = 0, label, color = "#FFC93C" }) => {
  const t = useT();
  const p = prog(t, at, STD, EASE_POP);
  if (p <= 0) return null;
  const shine = ((t - at) * 0.8) % 1.6;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s * p}) rotate(${Math.sin(t * 3) * 3})`}>
        <path d="M -110 -120 Q -190 -120 -170 -40 Q -150 20 -80 20" fill="none" stroke={color} strokeWidth={18} />
        <path d="M 110 -120 Q 190 -120 170 -40 Q 150 20 80 20" fill="none" stroke={color} strokeWidth={18} />
        <path d="M -120 -140 L 120 -140 Q 120 60 0 80 Q -120 60 -120 -140 Z" fill={color} stroke="#8A5A10" strokeWidth={7} />
        <rect x={-22} y={78} width={44} height={60} fill={color} stroke="#8A5A10" strokeWidth={6} />
        <rect x={-90} y={134} width={180} height={44} rx={10} fill="#8A5A10" />
        <path d={`M ${-120 + shine * 200} -140 l 40 0 l -60 200 l -40 0 Z`} fill="#FFFFFF" opacity={shine < 1.2 ? 0.35 : 0} />
        <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#8A5A10">★</text>
      </g>
      {label && <text x={x} y={y + 230 * s} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={INK} stroke="#000" strokeWidth={8} paintOrder="stroke" opacity={p}>{label}</text>}
    </svg>
  );
};

// ---------- Diamond: a faceted cut gem (top view from the side). s = scale (≈120 px wide at 1), rot in degrees,
// glow 0..1 adds a halo, sparkle 0..1 adds a twinkling star on the top facet, pop = entrance scale 0..1. ----------
export const Diamond: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; glow?: number; sparkle?: number; pop?: number; opacity?: number }> = ({ x, y, s = 1, rot = 0, color = "#9FE8FF", glow = 0, sparkle = 1, pop = 1, opacity = 1 }) => {
  const t = useT();
  const tw = sparkle * (0.5 + 0.5 * Math.sin(t * 7 + x * 0.05));
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * pop})`}>
        {glow > 0 && <circle r={95} fill={color} opacity={0.28 * glow} />}
        <polygon points="-60,-20 -34,-46 34,-46 60,-20 0,58" fill={color} stroke="#E9FBFF" strokeWidth={4} strokeLinejoin="round" />
        <polygon points="-60,-20 60,-20 0,58" fill="#5CC8F0" opacity={0.7} />
        <polygon points="-34,-46 -14,-20 14,-20 34,-46" fill="#FFFFFF" opacity={0.55} />
        <polyline points="-60,-20 -14,-20 0,58 14,-20 60,-20" fill="none" stroke="#E9FBFF" strokeWidth={3} opacity={0.8} />
        <line x1={-34} y1={-46} x2={-14} y2={-20} stroke="#E9FBFF" strokeWidth={3} />
        <line x1={34} y1={-46} x2={14} y2={-20} stroke="#E9FBFF" strokeWidth={3} />
        {tw > 0.02 && (
          <g transform={`translate(-22 -36) scale(${tw})`}>
            <path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#FFFFFF" />
          </g>
        )}
      </g>
    </svg>
  );
};

// ---------- Methane: a CH4 molecule (black carbon, four white hydrogens). split 0..1 pulls the hydrogens away
// and fades the bonds; rot in degrees; labels shows C / H letters; glow 0..1 heats the carbon. ----------
export const Methane: React.FC<{ x: number; y: number; s?: number; rot?: number; split?: number; labels?: boolean; glow?: number; opacity?: number }> = ({ x, y, s = 1, rot = 0, split = 0, labels = true, glow = 0, opacity = 1 }) => {
  const arms = [-90, 20, 160, 90];
  const L = 74 + split * 170;
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        {glow > 0 && <circle r={90} fill="#FF7A3D" opacity={0.4 * glow} />}
        {arms.map((a, i) => {
          const r = (a * Math.PI) / 180;
          const hx = Math.cos(r) * L, hy = Math.sin(r) * L;
          return (
            <g key={i}>
              <line x1={0} y1={0} x2={hx} y2={hy} stroke="#FFFFFF" strokeWidth={10} opacity={1 - split} />
              <circle cx={hx} cy={hy} r={26} fill="#F4F7FF" stroke="#2A2F3A" strokeWidth={5} />
              {labels && <text x={hx} y={hy + 11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#2A2F3A">H</text>}
            </g>
          );
        })}
        <circle r={44} fill="#2B2F3A" stroke="#9FB3C8" strokeWidth={6} />
        <circle cx={-13} cy={-15} r={11} fill="#FFFFFF" opacity={0.35} />
        {labels && <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">C</text>}
      </g>
    </svg>
  );
};

// ---------- IceGiantCut: an ice giant cut open like a slice (blue atmosphere, icy mantle, rocky core).
// reveal 0..1 opens the wedge; diamonds 0..1 starts diamonds raining from the mantle toward the core;
// heat 0..1 adds an orange glow deep inside. ----------
export const IceGiantCut: React.FC<{ x: number; y: number; r: number; id: string; reveal?: number; diamonds?: number; heat?: number; labels?: boolean; color?: string }> = ({ x, y, r, id, reveal = 1, diamonds = 0, heat = 0, labels = false, color = "#3E7BFA" }) => {
  const t = useT();
  const open = 52 * reveal; // wedge half-angle in degrees
  const wedge = (rr: number) => {
    const a0 = ((-90 - open) * Math.PI) / 180, a1 = ((-90 + open) * Math.PI) / 180;
    return `M 0 0 L ${Math.cos(a0) * rr} ${Math.sin(a0) * rr} A ${rr} ${rr} 0 0 1 ${Math.cos(a1) * rr} ${Math.sin(a1) * rr} Z`;
  };
  const drops = Array.from({ length: 14 }, (_, i) => {
    const lane = ((i * 37) % 100) / 100 - 0.5; // -0.5..0.5 across the wedge
    const speed = 0.35 + ((i * 13) % 7) / 20;
    const ph = (t * speed + i * 0.17) % 1;
    const d = r * (0.88 - ph * 0.6);
    const a = ((-90 + lane * open * 1.4) * Math.PI) / 180;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, o: Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 5), rot: ph * 360 + i * 40 };
  });
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}a`}><stop offset="0.7" stopColor={color} /><stop offset="1" stopColor="#1E3C9A" /></radialGradient>
        <radialGradient id={`${id}m`}><stop offset="0" stopColor="#2FD3E0" /><stop offset="1" stopColor="#1A7FB8" /></radialGradient>
        <radialGradient id={`${id}h`}><stop offset="0.6" stopColor="#6FA8FF" stopOpacity="0.4" /><stop offset="1" stopColor="#6FA8FF" stopOpacity="0" /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
        <clipPath id={`${id}w`}><path d={wedge(r * 1.01)} /></clipPath>
      </defs>
      <g transform={`translate(${x} ${y})`}>
        <circle r={r * 1.2} fill={`url(#${id}h)`} />
        <circle r={r} fill={`url(#${id}a)`} />
        {[0.25, 0.5, 0.75].map((k, i) => <ellipse key={i} cx={0} cy={r * (k - 0.5) * 1.6} rx={r * Math.sqrt(1 - Math.pow((k - 0.5) * 1.6, 2))} ry={10} fill="#FFFFFF" opacity={0.08} />)}
        {reveal > 0 && (
          <g clipPath={`url(#${id}w)`}>
            <circle r={r} fill="#6FA0FF" />
            <circle r={r * 0.86} fill={`url(#${id}m)`} />
            <circle r={r * 0.3} fill="#8A5A3C" stroke="#5A3A26" strokeWidth={6} />
            {heat > 0 && <circle r={r * 0.55} fill="#FF8A3D" opacity={heat * (0.45 + 0.1 * Math.sin(t * 5))} filter={`url(#${id}b)`} />}
            {diamonds > 0 && drops.map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${0.5 * diamonds})`} opacity={p.o}>
                <polygon points="-40,-14 -22,-30 22,-30 40,-14 0,38" fill="#BFF3FF" stroke="#FFFFFF" strokeWidth={5} />
              </g>
            ))}
          </g>
        )}
      </g>
      {labels && reveal > 0.5 ? (
        <g fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFFFFF" opacity={prog(t, 0.6, 0.5)}>
          <text x={x + r * 0.72} y={y - r * 0.78}>ICE</text>
          <text x={x - 44} y={y - r * 0.2}>CORE</text>
        </g>
      ) : null}
    </svg>
  );
};

// ---------- PlasticBottle: a plain (unbranded) clear plastic bottle. squash 0..1 crushes it (shock pressure),
// glow 0..1 makes it glow hot. x,y = centre bottom. ----------
export const PlasticBottle: React.FC<{ x: number; y: number; s?: number; squash?: number; glow?: number; color?: string }> = ({ x, y, s = 1, squash = 0, glow = 0, color = "#8FD3FF" }) => {
  const h = 300 * (1 - squash * 0.55), w = 110 * (1 + squash * 0.35);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {glow > 0 && <ellipse cx={0} cy={-h / 2} rx={w} ry={h * 0.7} fill="#FF9A3D" opacity={0.45 * glow} />}
        <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h * 0.62} Q ${-w / 2} ${-h * 0.78} ${-w * 0.2} ${-h * 0.86} L ${-w * 0.2} ${-h} L ${w * 0.2} ${-h} L ${w * 0.2} ${-h * 0.86} Q ${w / 2} ${-h * 0.78} ${w / 2} ${-h * 0.62} L ${w / 2} 0 Z`} fill={color} fillOpacity={0.45} stroke="#E9F6FF" strokeWidth={6} strokeLinejoin="round" />
        <rect x={-w * 0.24} y={-h - 30} width={w * 0.48} height={32} rx={8} fill="#3B82F6" />
        <rect x={-w / 2 + 6} y={-h * 0.5} width={w - 12} height={h * 0.18} fill="#FFFFFF" opacity={0.35} />
        <line x1={-w * 0.3} y1={-h * 0.15} x2={-w * 0.3} y2={-h * 0.45} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      </g>
    </svg>
  );
};

// ---------- Dinosaur: a friendly long-neck (sauropod) side view. (x, y) = ground point under the body.
// walk 0..1 swings the legs; flip faces it left; bob nods the head. ----------
export const Dinosaur: React.FC<{ x: number; y: number; s?: number; walk?: number; flip?: boolean; color?: string; belly?: string; bob?: number; opacity?: number }> = ({ x, y, s = 1, walk = 1, flip = false, color = "#4CC38A", belly = "#A6EBC4", bob = 1, opacity = 1 }) => {
  const t = useT();
  const sw = Math.sin(t * 6) * 14 * walk;
  const nod = Math.sin(t * 2.2) * 6 * bob;
  const tail = Math.sin(t * 3) * 8;
  const leg = (lx: number, ph: number) => (
    <g transform={`rotate(${ph * sw} ${lx} -110)`}>
      <rect x={lx - 22} y={-120} width={44} height={120} rx={20} fill={color} stroke="#1F3A2C" strokeWidth={6} />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ ...svgFull, opacity }}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <ellipse cx={0} cy={4} rx={190} ry={18} fill="#000" opacity={0.25} />
        {leg(-95, -1)}{leg(70, 1)}
        <path d={`M -150 -150 Q -260 -140 -330 ${-90 + tail} Q -250 -110 -150 -110 Z`} fill={color} stroke="#1F3A2C" strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={-10} cy={-165} rx={175} ry={95} fill={color} stroke="#1F3A2C" strokeWidth={6} />
        <ellipse cx={-10} cy={-125} rx={130} ry={40} fill={belly} opacity={0.6} />
        <g transform={`rotate(${nod} 110 -200)`}>
          <path d="M 100 -215 Q 170 -300 180 -420 L 235 -410 Q 220 -280 150 -160 Z" fill={color} stroke="#1F3A2C" strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={225} cy={-430} rx={62} ry={38} fill={color} stroke="#1F3A2C" strokeWidth={6} />
          <circle cx={240} cy={-442} r={9} fill="#1F3A2C" />
          <path d="M 250 -418 Q 268 -414 280 -424" fill="none" stroke="#1F3A2C" strokeWidth={5} strokeLinecap="round" />
        </g>
        {leg(-55, 1)}{leg(110, -1)}
        {[-90, -30, 30].map((sx, i) => <circle key={i} cx={sx} cy={-215 + (i % 2) * 10} r={14} fill={belly} opacity={0.7} />)}
      </g>
    </svg>
  );
};

// ---------- FossilShell: a ridged fossil sea shell (cone shape) with daily growth lines.
// lines = how many growth lines are drawn (0..max); the newest one glows. glow 0..1 lights the shell. ----------
export const FossilShell: React.FC<{ x: number; y: number; s?: number; lines?: number; max?: number; glow?: number; rot?: number; color?: string; lineColor?: string }> = ({ x, y, s = 1, lines = 0, max = 18, glow = 0, rot = 0, color = "#D9B98A", lineColor = "#7A5634" }) => {
  const shown = Math.max(0, Math.min(max, lines));
  const whole = Math.floor(shown);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        {glow > 0 && <ellipse cx={0} cy={-40} rx={250} ry={300} fill="#FFD60A" opacity={0.2 * glow} />}
        <path d="M -150 -260 Q 0 -310 150 -260 Q 120 0 20 220 Q 0 250 -20 220 Q -120 0 -150 -260 Z" fill={color} stroke="#5A3E22" strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={0} cy={-262} rx={150} ry={40} fill="#B8935F" stroke="#5A3E22" strokeWidth={8} />
        <ellipse cx={0} cy={-262} rx={105} ry={24} fill="#6E4C2C" opacity={0.6} />
        {Array.from({ length: whole + (shown > whole ? 1 : 0) }, (_, i) => {
          const k = (i + 1) / (max + 1);
          const yy = 220 - k * 470;
          const half = 20 + (150 - 20) * Math.pow(k, 0.8);
          const newest = i === whole - 1 || (shown > whole && i === whole);
          const part = i < whole ? 1 : shown - whole;
          return <path key={i} d={`M ${-half * part} ${yy} Q 0 ${yy + 22} ${half * part} ${yy}`} fill="none" stroke={newest ? "#FFD60A" : lineColor} strokeWidth={newest ? 9 : 5} strokeLinecap="round" opacity={newest ? 1 : 0.75} />;
        })}
      </g>
    </svg>
  );
};

// ---------- shared colour mixer for kit parts ----------
const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
};

// ---------- MarsSky: a Mars landscape in a box. day=1 butterscotch noon, day=0 dusk; glow = blue halo around the sun ----------
export const MarsSky: React.FC<{ id: string; x?: number; y?: number; w?: number; h?: number; sunX: number; sunY: number; sunR?: number; day?: number; glow?: number; ground?: number; radius?: number }> = ({ id, x = 0, y = 0, w = 1080, h = 1920, sunX, sunY, sunR = 34, day = 0, glow = 1, ground = 0.6, radius = 0 }) => {
  const t = useT();
  const gy = h * ground;
  const top = mixHex("#2B1830", "#C9945E", day), mid = mixHex("#8A4E34", "#DDB07A", day), low = mixHex("#C77B45", "#EBCB9A", day);
  const g = glow * (1 - day * 0.8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: radius }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.55" stopColor={mid} /><stop offset="1" stopColor={low} /></linearGradient>
          <radialGradient id={`${id}glow`}><stop offset="0" stopColor="#E6F6FF" stopOpacity={0.95 * g} /><stop offset="0.25" stopColor="#7CC4FF" stopOpacity={0.8 * g} /><stop offset="0.6" stopColor="#3D7FD6" stopOpacity={0.35 * g} /><stop offset="1" stopColor="#3D7FD6" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={w} height={gy + 40} fill={`url(#${id}sky)`} />
        <ellipse cx={sunX} cy={sunY} rx={sunR * (6 + 0.4 * Math.sin(t * 2.2))} ry={sunR * (4.4 + 0.3 * Math.sin(t * 2.2))} fill={`url(#${id}glow)`} />
        <circle cx={sunX} cy={sunY} r={sunR} fill={mixHex("#F4FBFF", "#FFFDF0", day)} opacity={0.95} />
        <path d={`M0 ${gy} Q ${w * 0.25} ${gy - h * 0.05} ${w * 0.5} ${gy - h * 0.01} T ${w} ${gy - h * 0.03} V ${h} H 0 Z`} fill={mixHex("#3E2016", "#A0603A", day)} />
        <path d={`M0 ${gy + h * 0.05} Q ${w * 0.35} ${gy + h * 0.02} ${w} ${gy + h * 0.06} V ${h} H 0 Z`} fill={mixHex("#2A140C", "#7E4426", day)} />
        {[0.12, 0.33, 0.58, 0.82].map((k, i) => <ellipse key={i} cx={w * k} cy={gy + h * (0.08 + (i % 2) * 0.03)} rx={w * 0.025 * (1 + (i % 3))} ry={w * 0.012 * (1 + (i % 3))} fill={mixHex("#1E0E08", "#5E3018", day)} />)}
      </svg>
    </div>
  );
};

// ---------- Rover: a six-wheeled Mars rover side view. (x, y) = ground under the middle wheel ----------
export const Rover: React.FC<{ x: number; y: number; s?: number; wheel?: number; flash?: number; flip?: boolean; color?: string; silhouette?: boolean }> = ({ x, y, s = 1, wheel = 0, flash = 0, flip = false, color = "#E6E9EF", silhouette = false }) => {
  const body = silhouette ? "#1A0D08" : color, dark = silhouette ? "#1A0D08" : "#3A4150", acc = silhouette ? "#1A0D08" : "#C9A24A";
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <path d="M -130 -70 L -40 -40 L 0 -70 L 40 -40 L 130 -70" stroke={dark} strokeWidth={10} fill="none" strokeLinecap="round" />
        {[-130, 0, 130].map((wx) => (
          <g key={wx} transform={`translate(${wx} -38) rotate(${wheel})`}>
            <circle r={38} fill={dark} />
            <circle r={24} fill={silhouette ? dark : "#6B7385"} />
            {[0, 60, 120].map((a) => <rect key={a} x={-3} y={-36} width={6} height={72} fill={silhouette ? dark : "#2A2F3A"} transform={`rotate(${a})`} />)}
          </g>
        ))}
        <rect x={-120} y={-150} width={230} height={70} rx={12} fill={body} />
        <rect x={-150} y={-160} width={290} height={16} rx={6} fill={acc} />
        <path d="M -150 -140 L -205 -95" stroke={dark} strokeWidth={14} strokeLinecap="round" />
        <rect x={70} y={-330} width={14} height={175} fill={dark} />
        <rect x={42} y={-372} width={74} height={46} rx={10} fill={body} />
        <circle cx={100} cy={-349} r={11} fill={silhouette ? dark : "#1B2A4A"} />
        {flash > 0 ? <circle cx={100} cy={-349} r={20 + 70 * flash} fill="#FFFFFF" opacity={0.9 * (1 - flash)} /> : null}
      </g>
    </svg>
  );
};

// ---------- LightScatter: a beam of light dots from x1 to x2 at height y; each colour scatters off with its own chance and cone ----------
// colors[i] scatters with probability scatter[i] (0..1) into a cone of cone[i] degrees around the beam (180 = every direction).
export const LightScatter: React.FC<{ x1: number; x2: number; y: number; colors: string[]; scatter: number[]; cone: number[]; n?: number; speed?: number; seed?: number; size?: number; start?: number; beam?: string }> = ({ x1, x2, y, colors, scatter, cone, n = 42, speed = 0.45, seed = 3, size = 13, start = 0, beam = "#FFF6DA" }) => {
  const t = useT();
  if (t < start) return null;
  const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
  const L = x2 - x1;
  const on = prog(t, start, 0.5);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <line x1={x1} y1={y} x2={x1 + L * on} y2={y} stroke={beam} strokeWidth={26} strokeLinecap="round" opacity={0.18} />
      {Array.from({ length: n }, (_, i) => {
        const ci = i % colors.length;
        const q = ((t - start) * speed + rnd(i, 1)) % 1;
        const scat = rnd(i, 2) < scatter[ci];
        const qs = 0.15 + rnd(i, 3) * 0.55;
        let px = x1 + L * q, py = y;
        if (scat && q > qs) {
          const ang = ((rnd(i, 4) * 2 - 1) * cone[ci] * Math.PI) / 180;
          const d = (q - qs) * Math.abs(L) * 1.1;
          px = x1 + L * qs + Math.sign(L) * Math.cos(ang) * d;
          py = y + Math.sin(ang) * d;
        }
        return <circle key={i} cx={px} cy={py} r={size} fill={colors[ci]} opacity={Math.min(1, (1 - q) * 4) * on} />;
      })}
    </svg>
  );
};

const DARK_INK = "#1A1F3A";

// ---------- Firework: a rocket climbs from (x, base) to (x, y) and bursts at `at` into a ring of falling sparks ----------
export const Firework: React.FC<{ x: number; y: number; at: number; base?: number; r?: number; color?: string; color2?: string; n?: number; climb?: number }> = ({ x, y, at, base = 1300, r = 170, color = "#FFD60A", color2 = "#FF4FD8", n = 22, climb = 0.6 }) => {
  const t = useT();
  const t0 = at - climb;
  if (t < t0) return null;
  const up = prog(t, t0, climb, EASE_SOFT);
  const p = (t - at) / 1.8;
  if (p > 1) return null;
  const e = p < 0 ? 0 : 1 - Math.pow(1 - p, 3);
  return (
    <svg width={1080} height={1920} style={svgFull}>
      {p < 0 ? (
        <g>
          <line x1={x} y1={base} x2={x} y2={base + (y - base) * up} stroke={color} strokeWidth={5} opacity={0.35} strokeLinecap="round" />
          <circle cx={x} cy={base + (y - base) * up} r={9} fill="#FFFFFF" />
        </g>
      ) : (
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const d = r * e;
          const sx = x + Math.cos(a) * d;
          const sy = y + Math.sin(a) * d + 120 * p * p;
          return (
            <g key={i} opacity={1 - p}>
              <line x1={x + Math.cos(a) * d * 0.55} y1={y + Math.sin(a) * d * 0.55 + 60 * p * p} x2={sx} y2={sy} stroke={i % 2 ? color : color2} strokeWidth={6} strokeLinecap="round" />
              <circle cx={sx} cy={sy} r={7} fill="#FFFFFF" />
            </g>
          );
        })
      )}
      {p >= 0 && p < 0.25 ? <circle cx={x} cy={y} r={60 * (1 - p * 4) + 10} fill="#FFFFFF" opacity={0.8 * (1 - p * 4)} /> : null}
    </svg>
  );
};

// ---------- CalendarPage: a tear-off calendar showing `day` / `month`; at flipAt the page swings away and `nextDay` / `nextMonth` shows ----------
export const CalendarPage: React.FC<{ x: number; y: number; w?: number; day: string; month: string; nextDay?: string; nextMonth?: string; flipAt?: number; color?: string; enter?: number; tilt?: number; label?: string }> = ({ x, y, w = 300, day, month, nextDay, nextMonth, flipAt = 1e9, color = "#FF4D6D", enter = 0, tilt = 0, label }) => {
  const t = useT();
  const pop = prog(t, enter, STD, EASE_POP);
  if (pop <= 0) return null;
  const h = w * 1.1;
  const f = nextDay ? prog(t, flipAt, 0.7, EASE_SOFT) : 0;
  const page = (d: string, m: string, style: React.CSSProperties) => (
    <div style={{ position: "absolute", left: 0, top: h * 0.22, width: w, height: h * 0.78, background: "#FFFFFF", borderRadius: `0 0 ${w * 0.07}px ${w * 0.07}px`, textAlign: "center", fontFamily: FONT, color: DARK_INK, ...style }}>
      <div style={{ fontWeight: 900, fontSize: w * 0.42, lineHeight: 1.15, marginTop: h * 0.04 }}>{d}</div>
      <div style={{ fontWeight: 800, fontSize: w * 0.15, letterSpacing: 2 }}>{m}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${pop}) rotate(${tilt}deg)`, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.24, background: color, borderRadius: `${w * 0.07}px ${w * 0.07}px 0 0`, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#FFFFFF", fontSize: w * 0.12, lineHeight: `${h * 0.24}px` }}>{label ?? ""}</div>
      {nextDay ? page(nextDay, nextMonth ?? month, {}) : null}
      {f < 1 ? page(day, month, { transformOrigin: "50% 0%", transform: `perspective(900px) rotateX(${f * 110}deg) translateY(${f * f * 400}px)`, opacity: 1 - f * 0.6 }) : null}
    </div>
  );
};

// ---------- Island: a sandy islet with a swaying palm, sitting on the water line y ----------
export const Island: React.FC<{ x: number; y: number; s?: number; sway?: number; sand?: string; leaf?: string; lights?: number }> = ({ x, y, s = 1, sway = 1, sand = "#F2D49B", leaf = "#2FBF71", lights = 0 }) => {
  const t = useT();
  const a = Math.sin(t * 1.6) * 5 * sway;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={6} rx={260} ry={26} fill="#FFFFFF" opacity={0.25 + 0.1 * Math.sin(t * 3)} />
        <path d="M -230 10 Q -120 -70 0 -78 Q 130 -70 230 10 Z" fill={sand} />
        <g transform={`rotate(${a} 20 -70)`}>
          <path d="M 20 -70 Q 0 -200 60 -330" stroke="#8B5A2B" strokeWidth={22} fill="none" strokeLinecap="round" />
          {[-150, -100, -40, 20, 70].map((ang, i) => (
            <path key={i} d={`M 60 -330 q ${Math.cos((ang * Math.PI) / 180) * 90} ${Math.sin((ang * Math.PI) / 180) * 50 - 40} ${Math.cos((ang * Math.PI) / 180) * 170} ${Math.sin((ang * Math.PI) / 180) * 90 + 30}`} stroke={leaf} strokeWidth={26} fill="none" strokeLinecap="round" />
          ))}
          <circle cx={52} cy={-318} r={14} fill="#6B4226" />
          <circle cx={72} cy={-312} r={13} fill="#6B4226" />
        </g>
        {lights > 0 ? [-150, -90, -30, 40, 110, 170].map((lx, i) => <circle key={i} cx={lx} cy={-30 - Math.abs(lx) * -0.08 - 30} r={10} fill={["#FFD60A", "#FF4FD8", "#4DD2FF"][i % 3]} opacity={lights * (0.5 + 0.5 * Math.sin(t * 8 + i))} />) : null}
      </g>
    </svg>
  );
};

// ---------- ClockFace: analog clock; hands show hour/min (fractional ok), spin turns the hands `spin` extra hours before settling ----------
export const ClockFace: React.FC<{ x: number; y: number; r?: number; hour: number; min?: number; spin?: number; start?: number; dur?: number; color?: string; label?: string }> = ({ x, y, r = 150, hour, min = 0, spin = 0, start = 0, dur = 1.2, color = "#FFD60A", label }) => {
  const t = useT();
  const pop = prog(t, start, STD, EASE_POP);
  if (pop <= 0) return null;
  const hrs = hour + min / 60 - spin * (1 - prog(t, start, dur, EASE_SOFT));
  const ha = (hrs / 12) * 360, ma = (hrs % 1) * 360;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <g transform={`translate(${x} ${y}) scale(${pop})`}>
        <circle r={r} fill="#FFFFFF" stroke={color} strokeWidth={r * 0.1} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r * 0.8} x2={0} y2={-r * (i % 3 ? 0.72 : 0.64)} stroke={DARK_INK} strokeWidth={i % 3 ? 5 : 10} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={DARK_INK} strokeWidth={r * 0.08} strokeLinecap="round" transform={`rotate(${ha})`} />
        <line x1={0} y1={0} x2={0} y2={-r * 0.68} stroke={color === "#FFFFFF" ? DARK_INK : color} strokeWidth={r * 0.05} strokeLinecap="round" transform={`rotate(${ma})`} />
        <circle r={r * 0.07} fill={DARK_INK} />
        {label ? <text y={r + 70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.36} fill="#FFFFFF" stroke="#000" strokeWidth={2}>{label}</text> : null}
      </g>
    </svg>
  );
};

// ---------- DateLine: a dashed line through pts that draws in from `start`; bend (0..1) morphs it from pts to bentPts ----------
export const DateLine: React.FC<{ pts: [number, number][]; bentPts?: [number, number][]; bend?: number; start?: number; color?: string; label?: string; labelAt?: [number, number] }> = ({ pts, bentPts, bend = 0, start = 0, color = "#FF4D6D", label, labelAt }) => {
  const t = useT();
  const draw = prog(t, start, 0.9, EASE_SOFT);
  if (draw <= 0) return null;
  const cur = pts.map(([px, py], i) => (bentPts ? [px + (bentPts[i][0] - px) * bend, py + (bentPts[i][1] - py) * bend] : [px, py]));
  const d = cur.map(([px, py], i) => `${i ? "L" : "M"} ${px} ${py}`).join(" ");
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <path d={d} stroke={color} strokeWidth={10} fill="none" strokeDasharray="28 18" strokeDashoffset={-t * 60} strokeLinejoin="round" style={{ clipPath: `inset(0 0 ${(1 - draw) * 100}% 0)` }} />
      {label && labelAt ? <text x={labelAt[0]} y={labelAt[1]} fontFamily={FONT} fontWeight={900} fontSize={44} fill={color} opacity={draw} stroke="#000" strokeWidth={1.5}>{label}</text> : null}
    </svg>
  );
};

// ---------- jumpCycle: repeating jump timing -> { air 0..1 (height), squat 0..1 (knee bend) } ----------
export const jumpCycle = (t: number, period = 1.2, delay = 0) => {
  if (t < delay) return { air: 0, squat: 0 };
  const k = ((t - delay) % period) / period; // 0..1
  if (k < 0.25) return { air: 0, squat: Math.sin((k / 0.25) * Math.PI) }; // crouch and push
  if (k < 0.85) return { air: Math.sin(((k - 0.25) / 0.6) * Math.PI), squat: 0 }; // flight
  return { air: 0, squat: 0.5 * Math.sin(((k - 0.85) / 0.15) * Math.PI) }; // landing bend
};

// ---------- Jumper: simple person that crouches and jumps (air lifts it, squat bends the knees, arms go up in the air) ----------
export const Jumper: React.FC<{ x: number; base: number; s?: number; air?: number; squat?: number; height?: number; color?: string; skin?: string; rot?: number; opacity?: number; shadow?: boolean }> = ({ x, base, s = 1, air = 0, squat = 0, height = 160, color = "#FF6B6B", skin = "#F2C29B", rot = 0, opacity = 1, shadow = true }) => {
  const lift = air * height;
  const leg = 60 - squat * 24;
  const arm = air > 0.05 ? -1 : squat > 0.2 ? 0.6 : 0.2; // -1 = arms up, 1 = arms back/down
  const ax = 34, ay = -20 + arm * 50;
  return (
    <svg width={1080} height={1920} style={svgFull} opacity={opacity}>
      {shadow ? <ellipse cx={x} cy={base + 4} rx={(34 - air * 14) * s} ry={8 * s} fill="#000" opacity={0.3 - air * 0.15} /> : null}
      <g transform={`translate(${x} ${base - lift * s}) rotate(${rot}) scale(${s})`}>
        <path d={`M-12 ${-leg} L-20 0 M12 ${-leg} L20 0`} stroke="#2B2F4A" strokeWidth={13} strokeLinecap="round" fill="none" />
        <rect x={-24} y={-leg - 62} width={48} height={66} rx={20} fill={color} />
        <path d={`M-20 ${-leg - 50} L${-ax} ${-leg - 50 + ay} M20 ${-leg - 50} L${ax} ${-leg - 50 + ay}`} stroke={skin} strokeWidth={11} strokeLinecap="round" fill="none" />
        <circle cx={0} cy={-leg - 88} r={22} fill={skin} />
        <path d={`M-22 ${-leg - 92} Q0 ${-leg - 122} 22 ${-leg - 92}`} fill="#2B2F4A" />
        <path d={`M-8 ${-leg - 80} Q0 ${-leg - 72} 8 ${-leg - 80}`} stroke="#5A2E1A" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ---------- JumpCrowd: many small jumpers standing on an arc (a planet's curved top), jumping in sync or out of sync ----------
const CROWD_COLORS = ["#FF6B6B", "#FFD60A", "#34C759", "#4DA3FF", "#BF5AF2", "#FF9F43", "#34F5C5"];
export const JumpCrowd: React.FC<{ cx: number; cy: number; R: number; a0?: number; a1?: number; n?: number; s?: number; period?: number; delay?: number; sync?: number; height?: number; air?: number; start?: number }> = ({ cx, cy, R, a0 = -150, a1 = -30, n = 14, s = 0.5, period = 1.1, delay = 0, sync = 1, height = 160, air, start = -1 }) => {
  const t = useT();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = ((a0 + ((a1 - a0) * (i + 0.5)) / n) * Math.PI) / 180;
        const bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R;
        const off = (1 - sync) * (((i * 37) % 11) / 11) * period;
        const j = air !== undefined ? { air, squat: 0 } : jumpCycle(t, period, delay + off);
        const pin = prog(t, start + i * 0.03, STD, EASE_POP);
        const rot = (a * 180) / Math.PI + 90;
        const lift = j.air * height * s;
        return <Jumper key={i} x={bx + Math.cos(a) * lift} base={by + Math.sin(a) * lift} s={s * pin} air={0} squat={j.squat} rot={rot} color={CROWD_COLORS[i % CROWD_COLORS.length]} shadow={false} opacity={Math.min(1, pin * 1.5)} />;
      })}
    </>
  );
};

// ---------- Atom: hydrogen-style atom (glowing nucleus, electron orbits, a spinning electron); `mark` draws a tiny highlighted slice of the radius ----------
export const Atom: React.FC<{ x: number; y: number; r: number; id: string; spin?: number; orbits?: number; glow?: number; mark?: number; markFrac?: number; color?: string }> = ({ x, y, r, id, spin = 1, orbits = 3, glow = 1, mark = 0, markFrac = 0.01, color = "#7CF3FF" }) => {
  const t = useT();
  const ea = t * 2.4 * spin;
  return (
    <svg width={1080} height={1920} style={svgFull}>
      <defs>
        <radialGradient id={`${id}n`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFF4C2" /><stop offset="0.5" stopColor="#FF9F43" /><stop offset="1" stopColor="#FF6B3D" stopOpacity="0" /></radialGradient>
        <filter id={`${id}g`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <circle cx={x} cy={y} r={r * 1.1} fill={color} opacity={0.06 * glow} />
      {Array.from({ length: orbits }, (_, i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.34} transform={`rotate(${i * (180 / orbits) + t * 8 * spin} ${x} ${y})`} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={5} />
      ))}
      <circle cx={x} cy={y} r={r * 0.2 * (1 + 0.06 * Math.sin(t * 5))} fill={`url(#${id}n)`} opacity={glow} />
      <circle cx={x} cy={y} r={r * 0.07} fill="#FFE29A" />
      {(() => {
        const rr = (0 * (180 / orbits) + t * 8 * spin) * (Math.PI / 180);
        const ex0 = Math.cos(ea) * r, ey0 = Math.sin(ea) * r * 0.34;
        const ex = x + ex0 * Math.cos(rr) - ey0 * Math.sin(rr), ey = y + ex0 * Math.sin(rr) + ey0 * Math.cos(rr);
        return (
          <>
            <circle cx={ex} cy={ey} r={26} fill={color} filter={`url(#${id}g)`} />
            <circle cx={ex} cy={ey} r={14} fill="#FFFFFF" />
          </>
        );
      })()}
      {mark > 0 ? (
        <g opacity={mark}>
          <line x1={x} y1={y} x2={x + r} y2={y} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="10 10" />
          <line x1={x + r * 0.5} y1={y} x2={x + r * 0.5 + Math.max(4, r * markFrac)} y2={y} stroke="#FF3B5C" strokeWidth={14} strokeLinecap="round" />
          <circle cx={x + r * 0.5} cy={y} r={30 + 8 * Math.sin(t * 8)} fill="none" stroke="#FF3B5C" strokeWidth={5} />
        </g>
      ) : null}
    </svg>
  );
};
