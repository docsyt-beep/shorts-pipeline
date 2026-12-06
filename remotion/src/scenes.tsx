import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { clamp, Dust, EASE_IN, EASE_POP, EASE_SOFT, GlowSun, Pill, prog, STD, Title, useT } from "./fx";
import { Sid } from "./Sid";
import { FONT, HIGHLIGHT } from "./theme";

export type SceneProps = { dur: number; accent: string; talking: [number, number][] };
const RAINBOW = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#0A84FF", "#5E5CE6", "#BF5AF2"];

const Sky: React.FC<{ top: string; bottom: string; opacity?: number }> = ({ top, bottom, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${top} 0%, ${bottom} 62%, #070B22 100%)`, opacity }} />
);

const Clouds: React.FC<{ y: number; speed?: number; opacity?: number; tint?: string }> = ({ y, speed = 12, opacity = 0.5, tint = "#FFFFFF" }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><filter id={`cl${y}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter></defs>
      {[0, 1, 2].map((i) => {
        const x = ((i * 520 + t * speed) % 1700) - 300;
        return (
          <g key={i} opacity={opacity} filter={`url(#cl${y})`}>
            <ellipse cx={x} cy={y + i * 70} rx={220} ry={60} fill={tint} />
            <ellipse cx={x + 120} cy={y + i * 70 - 30} rx={140} ry={60} fill={tint} />
          </g>
        );
      })}
    </svg>
  );
};

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * k).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
};

// 1. Hook — bright sky, glowing sun, Sid looks up and points.
const Hook: React.FC<SceneProps> = ({ talking }) => (
  <AbsoluteFill>
    <Sky top="#3E8BFF" bottom="#1A3FA8" />
    <Clouds y={330} opacity={0.35} />
    <GlowSun x={800} y={300} r={92} />
    <Clouds y={700} speed={22} opacity={0.25} />
    <Title words={["AASMAAN"]} y={450} size={118} />
    <Title words={["BLUE", "KYUN", "HAI?"]} y={580} size={104} highlight={[0, 1, 2]} start={0.25} />
    <Sid x={540} y={1000} size={390} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: 1.2, pose: "point", face: "think" }]} />
    <Dust />
  </AbsoluteFill>
);

// 2. White light enters a glass prism and fans into a rainbow.
const Spectrum: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const beam = prog(t, 0.1, 0.5, EASE_SOFT);
  const px = 470, py = 600;
  return (
    <AbsoluteFill>
      <Sky top="#0E1640" bottom="#070B22" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="bglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" /><stop offset="0.5" stopColor="#9FD8FF" stopOpacity="0.18" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0.4" /></linearGradient>
        </defs>
        <line x1={-20} y1={py} x2={-20 + (px - 60 + 20) * beam} y2={py} stroke="#FFFFFF" strokeWidth={44} filter="url(#bglow)" opacity={0.8} />
        <line x1={-20} y1={py} x2={-20 + (px - 60 + 20) * beam} y2={py} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
        {RAINBOW.map((c, i) => {
          const ang = ((i - 3) * 6.5 * Math.PI) / 180 + Math.sin(t * 1.5 + i) * 0.01;
          const len = 620 * prog(t, 0.55 + i * 0.05, 0.7, EASE_IN);
          const x2 = px + 70 + Math.cos(ang) * len, y2 = py + Math.sin(ang) * len;
          return (
            <g key={c}>
              <line x1={px + 70} y1={py} x2={x2} y2={y2} stroke={c} strokeWidth={46} filter="url(#bglow)" opacity={0.7} />
              <line x1={px + 70} y1={py} x2={x2} y2={y2} stroke={c} strokeWidth={18} strokeLinecap="round" />
            </g>
          );
        })}
        <polygon points={`${px},${py - 190} ${px - 150},${py + 120} ${px + 150},${py + 120}`} fill="url(#glass)" stroke="#FFFFFF" strokeWidth={6} strokeLinejoin="round" />
        <polygon points={`${px},${py - 150} ${px - 40},${py - 70} ${px - 15},${py - 70}`} fill="#FFFFFF" opacity={0.6} />
      </svg>
      <Title words={["WHITE", "=", "SAB", "COLOURS"]} y={230} size={70} highlight={[3]} />
      <Pill text="7 colours ka mix" x={420} y={880} color="#FFCC00" start={1.0} from="right" />
      <Sid x={230} y={1060} size={330} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.4, pose: "cheer", face: "laugh" }]} />
      <Dust count={14} seed={2} />
    </AbsoluteFill>
  );
};

// 3. Earth from space: sunlight streams into the glowing atmosphere full of tiny molecules.
const Atmosphere: React.FC<SceneProps> = () => {
  const t = useT();
  const zoom = interpolate(t, [0, 5], [1, 1.12], clamp);
  const mols = Array.from({ length: 34 }, (_, i) => ({ x: 70 + ((i * 167) % 940), y: 560 + ((i * 89) % 360) }));
  return (
    <AbsoluteFill>
      <Sky top="#050A24" bottom="#070B22" />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 75%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="ocean" cx="45%" cy="30%" r="70%"><stop offset="0" stopColor="#3FA9FF" /><stop offset="0.6" stopColor="#1559C9" /><stop offset="1" stopColor="#0A2A6E" /></radialGradient>
            <filter id="atm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter>
            <filter id="mglow"><feGaussianBlur stdDeviation="5" /></filter>
            <clipPath id="earthClip"><circle cx={540} cy={2350} r={1300} /></clipPath>
          </defs>
          <circle cx={540} cy={2350} r={1380} fill="#5CC8FF" opacity={0.55} filter="url(#atm)" />
          <circle cx={540} cy={2350} r={1300} fill="url(#ocean)" />
          <radialGradient id="term" cx="85%" cy="30%" r="80%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient>
          <g clipPath="url(#earthClip)">
            <g transform={`translate(${-t * 14} 0)`}>
              <path d="M120 1120 q120 -60 260 -10 q90 40 60 120 q-140 60 -300 10z M640 1090 q160 -40 300 30 q60 80 -40 140 q-160 30 -260 -60z" fill="#2FB36B" />
              <path d="M260 1240 q100 -30 200 10 q40 40 -30 70 q-120 10 -170 -40z" fill="#34B26E" opacity={0.9} />
              <ellipse cx={420} cy={1180} rx={160} ry={26} fill="#FFFFFF" opacity={0.5} />
              <ellipse cx={640} cy={1230} rx={220} ry={20} fill="#FFFFFF" opacity={0.35} />
              <ellipse cx={860} cy={1150} rx={190} ry={22} fill="#FFFFFF" opacity={0.45} />
            </g>
          </g>
          <circle cx={540} cy={2350} r={1300} fill="url(#term)" />
        </svg>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[160, 380, 600, 820].map((x, i) => {
            const k = (t * 0.9 + i * 0.27) % 1;
            return <line key={x} x1={x - 180} y1={250} x2={x - 180 + 200 * k} y2={250 + 560 * k} stroke="#FFF6D6" strokeWidth={10} strokeLinecap="round" opacity={0.9 * (1 - k * 0.4)} />;
          })}
          {mols.map((m, i) => {
            const hit = Math.sin(t * 3 + i * 1.7) > 0.93;
            const mx = m.x + Math.sin(t * 2 + i) * 9, my = m.y + Math.cos(t * 2.3 + i) * 9;
            return (
              <g key={i}>
                <circle cx={mx} cy={my} r={hit ? 22 : 12} fill="#BFE6FF" opacity={hit ? 0.7 : 0.35} filter="url(#mglow)" />
                <circle cx={mx} cy={my} r={8} fill="#E6F6FF" />
              </g>
            );
          })}
        </svg>
      </div>
      <Title words={["ATMOSPHERE"]} y={200} size={100} color="#9FDBFF" />
      <Pill text="sunlight" x={60} y={330} color="#FFE38A" start={0.4} />
      <Pill text="• = hawa ke molecules" x={150} y={960} color="#5CC8FF" start={1.2} />
      <Sid x={880} y={820} size={230} talking={[]} enter="slide" flip keys={[{ at: 0, pose: "point", face: "think" }]} />
      <Dust count={18} seed={3} />
    </AbsoluteFill>
  );
};

// 4. Scattering: long red wave sails past, short blue wave hits a molecule and sprays everywhere.
const Scatter: React.FC<SceneProps> = () => {
  const t = useT();
  const cx = 600, cy = 700;
  const wave = (y: number, amp: number, wl: number, color: string, toX: number, speed: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= toX; x += 5) pts.push(`${x},${y + amp * Math.sin(((x - t * speed) * 2 * Math.PI) / wl)}`);
    return (
      <g>
        <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={34} opacity={0.35} filter="url(#wglow)" />
        <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      </g>
    );
  };
  const redLen = 1080 * prog(t, 0.2, 1.0, EASE_SOFT);
  const blueLen = (cx - 40) * prog(t, 0.6, 0.8, EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top="#0B1240" bottom="#070B22" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="wglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
          <radialGradient id="mol" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#7CC4FF" /></radialGradient>
        </defs>
        {wave(520, 46, 330, "#FF4D3D", redLen, 260)}
        {wave(cy, 30, 95, "#2E9BFF", blueLen, 200)}
        {t > 1.4
          ? Array.from({ length: 18 }, (_, i) => {
              const a = (i * Math.PI * 2) / 18;
              const k = ((t - 1.4) * 0.9 + (i % 3) * 0.33) % 1;
              const r1 = 50 + k * 420;
              return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * (r1 + 70)} y2={cy + Math.sin(a) * (r1 + 70)} stroke="#4DB0FF" strokeWidth={12} strokeLinecap="round" opacity={1 - k} />;
            })
          : null}
        <circle cx={cx} cy={cy} r={62} fill="#7CC4FF" opacity={0.4} filter="url(#wglow)" />
        <circle cx={cx} cy={cy} r={40} fill="url(#mol)" />
      </svg>
      <Title words={["SCATTERING"]} y={190} size={96} color={HIGHLIGHT} />
      <Pill text="RED: lambi wave, seedhi gayi" x={90} y={340} color="#FF4D3D" start={0.5} />
      <Pill text="BLUE: chhoti wave, bikhar gayi!" x={90} y={1010} color="#2E9BFF" start={1.6} from="right" />
      <Dust count={12} seed={4} />
    </AbsoluteFill>
  );
};

// 5. Scattered blue light pours into your eye from every direction.
const Eyes: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const fill = prog(t, 0, 0.9, EASE_SOFT);
  const ex = 540, ey = 640;
  const open = prog(t, 0.1, 0.5, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#0B1240" bottom="#070B22" />
      <Sky top="#2C8CFF" bottom="#0E3FB0" opacity={fill} />
      <Clouds y={260} opacity={0.3 * fill} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="sglow"><feGaussianBlur stdDeviation="6" /></filter>
          <radialGradient id="iris" cx="45%" cy="40%" r="60%"><stop offset="0" stopColor="#7FD3FF" /><stop offset="0.6" stopColor="#1E7BFF" /><stop offset="1" stopColor="#0B3B9C" /></radialGradient>
          <clipPath id="eyeClip"><ellipse cx={ex} cy={ey} rx={300} ry={170 * open} /></clipPath>
        </defs>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i * Math.PI * 2) / 14 + 0.2;
          const k = (t * 1.0 + i * 0.11) % 1;
          const r = 560 - 420 * EASE_IN(k);
          const x1 = ex + Math.cos(a) * (r + 110), y1 = ey + Math.sin(a) * (r + 110) * 0.8;
          const x2 = ex + Math.cos(a) * r, y2 = ey + Math.sin(a) * r * 0.8;
          return (
            <g key={i} opacity={(1 - k) * fill}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#BFE3FF" strokeWidth={22} filter="url(#sglow)" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })}
        <ellipse cx={ex} cy={ey} rx={320} ry={190 * open} fill="#0B1240" opacity={0.35} filter="url(#sglow)" />
        <g clipPath="url(#eyeClip)">
          <ellipse cx={ex} cy={ey} rx={300} ry={170} fill="#F7FBFF" />
          <circle cx={ex + Math.sin(t * 1.3) * 12} cy={ey} r={118} fill="url(#iris)" />
          <circle cx={ex + Math.sin(t * 1.3) * 12} cy={ey} r={50 + Math.sin(t * 3) * 4} fill="#06102A" />
          <circle cx={ex - 30 + Math.sin(t * 1.3) * 12} cy={ey - 38} r={20} fill="#FFFFFF" opacity={0.9} />
        </g>
        <ellipse cx={ex} cy={ey} rx={300} ry={170 * open} fill="none" stroke="#0B1240" strokeWidth={10} />
      </svg>
      <Title words={["TUMHARI", "AANKHEIN"]} y={170} size={86} highlight={[1]} />
      <Sid x={230} y={1010} size={300} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "smile" }]} />
      <Dust seed={5} />
    </AbsoluteFill>
  );
};

// 6. Sunset: the sun sinks behind layered hills, the sky warms from blue to orange.
const Sunset: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = interpolate(t, [0.3, total - 0.6], [0, 1], { ...clamp, easing: EASE_SOFT });
  const sunY = 300 + 620 * k;
  return (
    <AbsoluteFill>
      <Sky top={mix("#2F7BFF", "#3B1E6E", k)} bottom={mix("#9FD0FF", "#FF7A2F", k)} />
      <Clouds y={300} opacity={0.35} tint={mix("#FFFFFF", "#FFB27A", k)} speed={8} />
      <GlowSun x={540} y={sunY} r={100} core={mix("#FFFDF2", "#FFB15C", k)} halo={mix("#FFE38A", "#FF6A2F", k)} rays={k < 0.7} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 1000 Q 270 ${930 - t * 4} 540 990 T 1080 970 V1920 H0z`} fill={mix("#244A8C", "#3A1C4A", k)} />
        <path d={`M0 1080 Q 300 ${1010 + t * 3} 640 1070 T 1080 1050 V1920 H0z`} fill={mix("#16305E", "#22102E", k)} />
        <path d="M0 1160 Q 400 1110 1080 1150 V1920 H0z" fill="#0A0F2A" />
      </svg>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M540 ${sunY} Q 700 ${sunY + 60} 820 1010`} stroke="#FFB27A" strokeWidth={8} strokeDasharray="18 16" strokeDashoffset={-t * 60} fill="none" opacity={0.8 * k} />
        {Array.from({ length: 8 }, (_, i) => {
          const q = ((t * 0.7 + i * 0.125) % 1);
          const bx = 540 + (820 - 540) * q, by = sunY + (1010 - sunY) * q;
          return <circle key={i} cx={bx - 40 - q * 120} cy={by - 30 - q * 80} r={10} fill="#4DB0FF" opacity={k * (1 - q)} />;
        })}
      </svg>
      <Title words={k < 0.5 ? ["DOPAHAR"] : ["SHAAM"]} y={160} size={100} />
      <Sid x={850} y={1080} size={260} talking={talking} enter="none" flip keys={[{ at: 0, pose: "idle", face: "smile" }, { at: 1.2, pose: "point", face: "think" }]} />
      <Dust count={14} seed={6} color="#FFD8A8" />
    </AbsoluteFill>
  );
};

// 7. Payoff: on Mars it's flipped — butterscotch day, then a blue sunset. Sid is shocked.
const Mars: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = interpolate(t, [total * 0.66, total * 0.8], [0, 1], { ...clamp, easing: EASE_SOFT });
  const planet = prog(t, 0, 0.8, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top={mix("#C9875A", "#1C2450", k)} bottom={mix("#F0C08E", "#4E8FD8", k)} />
      {k > 0.05 ? <GlowSun x={540} y={850} r={56} core="#E8F6FF" halo="#6FB8FF" rays={false} /> : null}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="marsG" cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="#F07A3C" /><stop offset="0.7" stopColor="#B83E12" /><stop offset="1" stopColor="#6E2208" /></radialGradient></defs>
        <g opacity={k > 0.9 ? 0 : 1} transform={`translate(540 560) scale(${Math.max(planet * (1 - k), 0.001)}) rotate(${t * 8})`}>
          <circle r={230} fill="url(#marsG)" />
          <circle cx={-70} cy={-40} r={42} fill="#8E2F08" opacity={0.7} />
          <circle cx={80} cy={70} r={30} fill="#8E2F08" opacity={0.7} />
          <circle cx={30} cy={-120} r={18} fill="#8E2F08" opacity={0.7} />
        </g>
        <path d="M0 1010 Q 250 950 520 1000 T 1080 980 V1920 H0z" fill={mix("#A84A20", "#5A2410", k)} />
        <path d="M0 1090 Q 380 1040 1080 1080 V1920 H0z" fill={mix("#7A2E10", "#3A1608", k)} />
        <circle cx={180} cy={1060} r={26} fill="#5A2410" />
        <circle cx={880} cy={1050} r={18} fill="#5A2410" />
      </svg>
      <Title words={k < 0.5 ? ["MARS", "PAR", "ULTA!"] : ["SUNSET", "=", "BLUE!"]} y={170} size={86} color={k < 0.5 ? HIGHLIGHT : "#A8DAFF"} start={k < 0.5 ? 0.05 : total * 0.7} />
      <Sid x={760} y={1100} size={300} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "think" }, { at: total * 0.7, pose: "shock", face: "shock" }]} />
      <Dust count={20} seed={7} color="#FFC9A0" />
    </AbsoluteFill>
  );
};

// 8. Close: Sid waves and asks for the next question.
const Outro: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const bubble = prog(t, 0.3, STD, EASE_POP);
  const dots = [0, 1, 2].map((i) => 0.5 + 0.5 * Math.sin(t * 8 - i * 0.8));
  return (
    <AbsoluteFill>
      <Sky top="#2A1E7A" bottom="#0B0F33" />
      <Title words={["AGLA", "SAWAAL?"]} y={260} size={96} highlight={[1]} />
      <div style={{ position: "absolute", left: 190, top: 500, width: 700, height: 230, borderRadius: 60, background: "#FFFFFF", boxShadow: "0 20px 60px rgba(0,0,0,0.45)", transform: `scale(${bubble})`, transformOrigin: "30% 100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 28, fontFamily: FONT, fontWeight: 800, fontSize: 62, color: "#111827" }}>
        Comment karo
        <span style={{ display: "inline-flex", gap: 10 }}>
          {dots.map((d, i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: "#7C5CFF", opacity: 0.3 + 0.7 * d, transform: `translateY(${-d * 8}px)` }} />)}
        </span>
      </div>
      <Sid x={540} y={1010} size={390} talking={talking} keys={[{ at: 0, pose: "wave", face: "smile" }]} />
      <Dust count={30} seed={8} color="#FFD60A" />
    </AbsoluteFill>
  );
};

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
