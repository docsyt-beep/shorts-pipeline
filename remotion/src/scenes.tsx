import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { clamp, Dust, EASE_IN, EASE_POP, EASE_SOFT, GlowSun, Pill, prog, STD, Title, useT } from "./fx";
import { Sid } from "./Sid";
import { AirPress, Arcs, Badge, BoilPot, ChaiCup, ChoiceCards, CompareBars, Mountain, PressureCooker, Thermometer, XMark, Arrow, Astronaut, BlackHole, Brain, Flash, PeopleRow, Sleeper, Debris, Ocean, Ship, Plane, Hurricane, MapShape, EQBars, HEAD_EAR, HEAD_MOUTH, HeadProfile, headPoint, Mic, Phone, Planet, SpeedLines, Speedometer, SpinArrow, Stars, Travel, Waveform, BodyOutline, GoldBar, Coin, DigitalScale, MoonGlobe, OrbitView, TideBulge, Birds, ParticleWave, Speaker, Burst, GasRipples, Notes, EarthCut, SunOrbit, DayClock, Seafloor, DepthRuler, Fish, PlasticBag, StormCloud, Bolt, Charges, Tree, Fulgurite, Pulsar, SugarCube, Skyline, RingedPlanet, WaterTank, Heart, Drop, Octopus, Timer, Twinkle, AirLayers, Ray, MicrowaveOven, WaterMolecule, ChocolateBar, Onion, Knife, Eye, CellGrid, Wisps, Trophy, Diamond, Methane, IceGiantCut, PlasticBottle, Dinosaur, FossilShell, MarsSky, Rover, LightScatter, Firework, CalendarPage, Island, ClockFace, DateLine, Jumper, JumpCrowd, jumpCycle, Atom } from "./kit";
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

// ================= Short 002: own voice on a recording =================
const AIR = "#7CF3FF", BONE = "#FFB347";

// Hook: a phone plays your recording (live waveform, REC), sound bursts out, Sid cringes.
const VoiceHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const rec = 0.5 + 0.5 * Math.sin(t * 7);
  return (
    <AbsoluteFill>
      <Sky top="#3A0E3E" bottom="#140A30" />
      <Arcs x={600} y={600} dir={-15} spread={70} color={AIR} maxR={270} speed={1.3} start={0} />
      <Phone x={400} y={760} w={420} h={700} enter={-0.25}>
        <div style={{ position: "absolute", top: 70, left: 36, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#FFFFFF" }}>
          <span style={{ width: 28, height: 28, borderRadius: 14, background: "#FF3B30", opacity: 0.4 + 0.6 * rec, boxShadow: "0 0 20px #FF3B30" }} />
          REC 00:0{Math.min(9, Math.floor(t + 3))}
        </div>
        <div style={{ position: "absolute", top: 150, left: 36, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: HIGHLIGHT }}>meri_aawaz</div>
        <Waveform x={20} y={360} w={350} h={240} color="#FF6B6B" thick={16} bars={14} freq={1.6} start={-0.3} />
        <div style={{ position: "absolute", left: 36, right: 36, top: 540, height: 12, borderRadius: 6, background: "#2B2F4A" }}>
          <div style={{ width: `${Math.min(100, t * 20)}%`, height: 12, borderRadius: 6, background: "#FF6B6B" }} />
        </div>
      </Phone>
      <Title words={["APNI", "AAWAZ"]} y={150} size={100} start={0} />
      <Title words={["AJEEB?!"]} y={262} size={112} highlight={[0]} start={0.15} />
      <Badge x={760} y={480} text="YUCK?" color="#FF6B6B" at={0.9} r={90} />
      <Sid x={800} y={1050} size={270} talking={talking} enter="slide" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.2, pose: "pointLeft", face: "think" }]} />
      <Dust count={16} seed={21} color="#FFB3C7" />
    </AbsoluteFill>
  );
};

// Two paths: one sound goes out through the air and around to the ear, one goes inside through bone.
const TwoPaths: React.FC<SceneProps> = ({ talking }) => {
  const s = 1.2, hx = 600, hy = 720;
  const m = headPoint(hx, hy, s, HEAD_MOUTH), e = headPoint(hx, hy, s, HEAD_EAR);
  return (
    <AbsoluteFill>
      <Sky top="#101A4A" bottom="#070B22" />
      <HeadProfile x={hx} y={hy} s={s} talking xray={0.35} />
      <Travel a={m} c1={[990, 380]} c2={[330, 150]} b={e} color={AIR} start={0.4} drawDur={0.9} />
      <Travel a={m} c1={[740, 800]} c2={[640, 790]} b={e} color={BONE} start={1.7} drawDur={0.6} width={12} />
      <Title words={["DO", "RAASTE"]} y={170} size={100} highlight={[1]} />
      <Pill text="1  HAWA" x={110} y={330} color={AIR} start={0.6} />
      <Pill text="2  HADDIYAN" x={360} y={1150} color={BONE} start={1.8} from="right" />
      <Sid x={190} y={1090} size={260} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "smile" }]} />
      <Dust count={14} seed={22} />
    </AbsoluteFill>
  );
};

// Path 1: sound waves leave the mouth, travel through the air and land in the ear.
const AirPath: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const s = 1.15, hx = 380, hy = 760;
  const m = headPoint(hx, hy, s, HEAD_MOUTH), e = headPoint(hx, hy, s, HEAD_EAR);
  const glow = prog(t, 1.6, 0.4) * (0.6 + 0.4 * Math.sin(t * 8));
  return (
    <AbsoluteFill>
      <Sky top="#0A3A6A" bottom="#071431" />
      <Clouds y={420} opacity={0.15} speed={18} />
      <HeadProfile x={hx} y={hy} s={s} talking earGlow={glow} />
      <Arcs x={m[0]} y={m[1]} dir={0} spread={80} color={AIR} maxR={250} start={0.1} />
      <Travel a={m} c1={[860, 420]} c2={[160, 300]} b={e} color={AIR} start={0.8} drawDur={0.8} dots={7} />
      <Title words={["1.", "HAWA"]} y={170} size={100} color={AIR} />
      <Pill text="munh se kaan tak" x={110} y={320} color={AIR} start={1.3} />
      <Sid x={820} y={1100} size={250} talking={talking} enter="slide" keys={[{ at: 0, pose: "pointLeft", face: "smile" }]} />
      <Dust count={18} seed={23} color="#CFFBFF" />
    </AbsoluteFill>
  );
};

// Path 2: X-ray view; the skull vibrates and carries the sound straight to the inner ear.
const BonePath: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const s = 1.35, hx = 480, hy = 780;
  const m = headPoint(hx, hy, s, HEAD_MOUTH), e = headPoint(hx, hy, s, HEAD_EAR);
  const xr = prog(t, 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Sky top="#2A1240" bottom="#0B0A22" />
      <HeadProfile x={hx} y={hy} s={s} xray={xr} talking shake={t > 1 ? 3 : 0} earGlow={prog(t, 1.4, 0.4) * 0.8} />
      <Arcs x={m[0]} y={m[1]} dir={196} spread={60} color={BONE} maxR={Math.hypot(m[0] - e[0], m[1] - e[1]) - 20} start={1.0} speed={1.4} />
      <Title words={["2.", "HADDIYAN"]} y={170} size={100} color={BONE} />
      <Pill text="skull vibrate hota hai" x={110} y={320} color={BONE} start={1.1} />
      <Sid x={850} y={1110} size={230} talking={talking} enter="slide" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.5, pose: "pointLeft", face: "smile" }]} />
      <Dust count={14} seed={24} color="#FFD8A8" />
    </AbsoluteFill>
  );
};

// Bass boost: an equaliser where the low (deep) bars shoot up.
const BassBoost: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const k = prog(t, 0.6, 0.8, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#3A1A10" bottom="#0B0A22" />
      <EQBars x={110} y={900} w={780} h={480} n={9} labels={["NEECHI", "UNCHI"]} boost={(i) => (i < 4 ? k * (0.62 - i * 0.12) : 0)} colorLow={BONE} colorHigh={AIR} />
      <Title words={["DEEP", "AAWAZ"]} y={170} size={100} highlight={[0]} />
      <Pill text="BASS BOOST!" x={150} y={320} color={BONE} start={1.0} />
      <Sid x={820} y={1150} size={230} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.3, pose: "cheer", face: "laugh" }]} />
      <Dust count={16} seed={25} color="#FFD8A8" />
    </AbsoluteFill>
  );
};

// Mic hears only the air path. Re-hook badge: "twist aage".
const MicOnly: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const s = 0.85, hx = 300, hy = 760;
  const m = headPoint(hx, hy, s, HEAD_MOUTH);
  return (
    <AbsoluteFill>
      <Sky top="#0F2A55" bottom="#070B22" />
      <HeadProfile x={hx} y={hy} s={s} talking />
      <Arcs x={m[0]} y={m[1]} dir={-8} spread={60} color={AIR} maxR={210} start={0.2} />
      <Mic x={770} y={760} s={0.9} level={0.5 + 0.5 * Math.abs(Math.sin(t * 6))} />
      <Title words={["MIC"]} y={170} size={110} color={AIR} />
      <Pill text="sirf HAWA wali" x={110} y={320} color={AIR} start={0.5} />
      <Badge x={800} y={400} text="TWIST AAGE!" at={total * 0.5} r={120} />
      <Sid x={560} y={1150} size={220} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "smile" }, { at: total * 0.5, pose: "shock", face: "shock" }]} />
      <Dust count={14} seed={26} color="#CFFBFF" />
    </AbsoluteFill>
  );
};

// Your head's version (thick, low) vs the recording (thin) — the brain doesn't recognise it.
const Mismatch: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const card = (top: number, at: number, label: string, color: string) => {
    const p = prog(t, at, STD, EASE_POP);
    return (
      <div style={{ position: "absolute", left: 80, top, width: 600, height: 270, borderRadius: 36, background: "rgba(10,14,40,0.75)", border: `5px solid ${color}`, transform: `translateX(${(1 - p) * -500}px)`, opacity: Math.min(1, p * 2), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 28, top: 16, fontFamily: FONT, fontWeight: 800, fontSize: 42, color }}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Sky top="#2A0F45" bottom="#0B0A22" />
      {card(360, 0.15, "TUMHARE ANDAR", BONE)}
      <Waveform x={110} y={540} w={540} h={170} color={BONE} thick={30} bars={12} freq={0.5} start={0.3} />
      {card(700, 1.1, "RECORDING", AIR)}
      <Waveform x={110} y={880} w={540} h={90} color={AIR} thick={9} bars={30} freq={2.2} start={1.3} />
      <Title words={["DIMAAG:", "YEH", "KAUN?"]} y={175} size={72} highlight={[2]} />
      <Pill text="ANJAAN!" x={110} y={1010} color="#EC4899" start={total * 0.62} />
      <Sid x={820} y={1100} size={240} talking={talking} enter="slide" flip keys={[{ at: 0, pose: "think", face: "think" }, { at: total * 0.6, pose: "shock", face: "shock" }]} />
      <Dust count={14} seed={27} />
    </AbsoluteFill>
  );
};

// Payoff: the 2013 study — people rated their own voice higher when they didn't recognise it.
const StudyTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const total = dur / 30;
  const hit = Math.min(2.2, total * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#3A2A08" bottom="#0B0A22" />
      <CompareBars x={120} y={980} h={520} bw={220} gap={100} items={[
        { label: "DOOSRE", value: 0.55, color: "#7C8CFF", at: 0.7 },
        { label: "KHUD*", value: 0.92, color: HIGHLIGHT, at: hit },
      ]} />
      <Title words={["TWIST!"]} y={160} size={120} highlight={[0]} />
      <Pill text="STUDY, 2013" x={110} y={320} color={HIGHLIGHT} start={0.3} />
      <Pill text="*bina pehchaane" x={110} y={1110} color={HIGHLIGHT} start={hit + 0.3} />
      <Sid x={820} y={1080} size={240} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
      <Dust count={26} seed={28} color={HIGHLIGHT} />
    </AbsoluteFill>
  );
};


// ================= Short 003: if Earth stopped spinning for 1 second =================
const SPACE_TOP = "#0A0F2E", SPACE_BOT = "#050716";

// Hook: Earth spins fast, then jolts to a stop; houses, trees and cars fly off to the east.
const EarthHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const stopAt = 0.7;
  const rot = t < stopAt ? t * 140 : stopAt * 140 + 6 * Math.sin((t - stopAt) * 30) * Math.exp(-(t - stopAt) * 6);
  const shake = t > stopAt && t < stopAt + 0.45 ? Math.sin(t * 90) * 14 * (1 - (t - stopAt) / 0.45) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <Sky top={SPACE_TOP} bottom={SPACE_BOT} />
      <Stars seed={3} />
      <Planet id="eh" x={420} y={780} r={300} rot={rot} />
      <SpeedLines y0={500} y1={1080} count={16} speed={2200} color="#9CC7FF" opacity={0.45} />
      <Debris y0={480} y1={1060} count={8} speed={1100} start={-0.6} seed={2} size={0.9} />
      <Title words={["EARTH", "RUKI?!"]} y={150} size={112} highlight={[1]} start={0} />
      <Pill text="SIRF 1 SECOND" x={300} y={300} color="#FF6B6B" start={0.35} />
      <Badge x={860} y={470} text="SAB UDEGA!" color="#FF6B6B" at={1.4} r={110} />
      <Sid x={800} y={1140} size={250} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.4, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Earth turns steadily with a pin on India; a spin arrow shows west-to-east.
const EarthSpin: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const grow = prog(t, 0, 0.6, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top={SPACE_TOP} bottom={SPACE_BOT} />
      <Stars seed={5} drift={3} />
      <Planet id="es" x={540} y={700} r={300 * (0.8 + 0.2 * grow)} rot={-110 + t * 25} marker={{ lon: 78, lat: 21, color: "#FF9F1C" }} />
      <SpinArrow x={540} y={720} r={380} start={0.5} />
      <Title words={["HAR", "PAL", "GHOOM", "RAHI"]} y={150} size={92} highlight={[2]} />
      <Pill text="TUM YAHAN" x={120} y={1060} color="#FF9F1C" start={1.2} />
      <Sid x={810} y={1170} size={240} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 2.0, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Speedometer sweeps to 1,670 km/h at the equator; India's speed pops in after.
const SpeedGauge: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const v = interpolate(t, [0.2, 1.6], [0, 1], { ...clamp, easing: EASE_POP });
  const indiaAt = Math.max(2.0, total * 0.55);
  const shown = t < indiaAt ? Math.round(v * 1670) : 1500;
  const vv = t < indiaAt ? v : interpolate(t, [indiaAt, indiaAt + 0.5], [1, 0.9], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#2A0A2E" bottom="#0B0A22" />
      <SpeedLines y0={160} y1={1250} count={18} speed={1400} opacity={0.25} />
      <Speedometer x={540} y={700} r={300} value={vv} text={t < indiaAt ? shown.toLocaleString("en-IN") : "~1,500"} color={t < indiaAt ? "#FF6B6B" : "#FF9F1C"} />
      <Title words={t < indiaAt ? ["EQUATOR", "PAR"] : ["INDIA", "MEIN"]} y={150} size={96} highlight={[0]} start={t < indiaAt ? 0 : indiaAt} />
      <Pill text="EQUATOR = SABSE TEZ" x={90} y={1080} color={HIGHLIGHT} start={1.7} />
      <Sid x={820} y={1190} size={220} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "think" }, { at: 1.6, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Why we don't feel it: chai stays calm in a plane window while clouds rush past.
const NoFeel: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Sky top="#4FA3FF" bottom="#1A3FA8" />
      <Clouds y={300} speed={420} opacity={0.6} />
      <Clouds y={650} speed={620} opacity={0.45} />
      <SpeedLines y0={250} y1={900} count={10} speed={1600} opacity={0.35} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 110px #E6E9F2, inset 0 0 0 130px #B8BED0", borderRadius: 0 }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={960} width={1080} height={960} fill="#8A6A4A" />
        <rect x={0} y={950} width={1080} height={24} fill="#B08A62" />
      </svg>
      <ChaiCup x={360} y={850} s={1.1} steam={1} />
      <Title words={["FEEL", "KYUN", "NAHI?"]} y={160} size={80} highlight={[2]} />
      <Pill text="SAB SAATH MEIN" x={440} y={600} color="#7CF3FF" start={1.6} from="right" />
      <Sid x={800} y={1180} size={230} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.8, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Earth spins, then STOPS dead with a jolt; "hawa + paani nahi ruke" label.
const EarthStop: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const stopAt = Math.min(1.2, total * 0.3);
  const rot = t < stopAt ? t * 90 : stopAt * 90 + 8 * Math.sin((t - stopAt) * 28) * Math.exp(-(t - stopAt) * 5);
  const shake = t > stopAt && t < stopAt + 0.5 ? Math.sin(t * 95) * 18 * (1 - (t - stopAt) / 0.5) : 0;
  const flash = t > stopAt ? Math.max(0, 1 - (t - stopAt) * 4) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, 0)` }}>
      <Sky top={SPACE_TOP} bottom={SPACE_BOT} />
      <Stars seed={9} drift={t < stopAt ? 10 : 2} />
      <Planet id="est" x={540} y={720} r={320} rot={rot} halo={t > stopAt ? "#FF6B6B" : "#6FB8FF"} />
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: flash * 0.5 }} />
      <Badge x={540} y={720} text="STOP!" color="#FF3B30" at={stopAt} r={140} />
      <Title words={["ACHANAK", "BRAKE!"]} y={150} size={96} highlight={[1]} />
      <Pill text="HAWA + TUM: NAHI RUKE" x={90} y={1090} color="#7CF3FF" start={stopAt + 1.1} />
      <Sid x={820} y={1200} size={210} talking={talking} enter="slide" keys={[{ at: 0, pose: "think", face: "think" }, { at: stopAt, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Ground stops, everything keeps going east at full speed; re-hook badge.
const FlingEast: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top="#FF8A3D" bottom="#3A1A4A" />
      <SpeedLines y0={200} y1={1000} count={24} speed={2400} opacity={0.5} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 1040 Q 300 1010 600 1030 T 1080 1020 V1920 H0z`} fill="#4A2A1A" />
        <path d="M0 1100 Q 400 1070 1080 1090 V1920 H0z" fill="#2E1A10" />
      </svg>
      <Debris y0={420} y1={980} count={10} speed={1300} seed={4} />
      <Title words={["EAST", "KI", "TARAF", "→"]} y={150} size={86} highlight={[0, 3]} />
      <Badge x={800} y={1180} text="TWIST AAGE!" color={HIGHLIGHT} at={Math.max(1.8, total * 0.55)} r={110} />
      <Sid x={230} y={1180} size={230} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "shock" }, { at: Math.max(1.8, total * 0.55), pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// A storm wind of 1,600+ km/h wipes the land clean of anything not fixed down.
const WindWipe: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const wipeAt = Math.max(1.8, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#3B4A66" bottom="#151A2A" />
      <SpeedLines y0={150} y1={1250} count={34} speed={2600} opacity={0.6} color="#DDE6FF" />
      <Debris y0={350} y1={1050} count={12} speed={1500} seed={7} kinds={["tree", "house", "box", "car"]} size={1.1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0 1080 Q 300 1050 620 1075 T 1080 1060 V1920 H0z" fill="#3A3F4A" />
      </svg>
      <Title words={["1,600+", "KM/H"]} y={150} size={104} highlight={[0]} />
      <Title words={["AANDHI!"]} y={265} size={96} start={0.25} color="#7CF3FF" />
      <Pill text="SAB SAAF!" x={140} y={940} color="#FF6B6B" start={wipeAt} />
      <Sid x={820} y={1200} size={220} talking={talking} enter="slide" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: wipeAt, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Payoff: at the North Pole the spin speed is almost zero, so people there might be fine.
const PoleTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.0, total * 0.4);
  const zoom = interpolate(t, [0, hit], [0.85, 1], { ...clamp, easing: EASE_SOFT });
  const v = interpolate(t, [0.3, hit], [1, 0], { ...clamp, easing: EASE_IN });
  return (
    <AbsoluteFill>
      <Sky top="#0E1A4A" bottom="#050716" />
      <Stars seed={11} drift={2} />
      <Planet id="pt" x={390} y={870} r={280 * zoom} rot={t * 20} tilt={-12} poleGlow={prog(t, 0.2, 0.6)} />
      <Speedometer x={760} y={450} r={140} value={v} text={`${Math.round(v * 1670)}`} color="#7CF3FF" />
      <Title words={["TWIST!"]} y={150} size={116} highlight={[0]} />
      <Pill text="NORTH POLE: ~0 km/h" x={70} y={1160} color={HIGHLIGHT} start={hit} />
      <Sid x={820} y={1220} size={200} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "think" }, { at: hit, pose: "cheer", face: "laugh" }]} />
      <Dust count={20} seed={31} color="#BFE6FF" />
    </AbsoluteFill>
  );
};

// ================= Short 004: Everest par chai =================
const SNOW = "#EAF4FF", PALE = "#D9B98A";

// Snow blowing sideways (wind on the peak), reuses SpeedLines-like motion with dots.
const Snow: React.FC<{ count?: number; speed?: number; seed?: number }> = ({ count = 40, speed = 520, seed = 1 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const k = i * 89 + seed * 13;
        const x = (((k * 29) % 1300) + t * speed * (0.6 + (i % 4) * 0.2)) % 1300 - 110;
        const y = ((k * 61) % 1300) + 120 + Math.sin(t * 2 + i) * 30 + t * 40 * (i % 3);
        return <circle key={i} cx={x} cy={y % 1400} r={3 + (i % 4) * 2} fill={SNOW} opacity={0.75} />;
      })}
    </svg>
  );
};

// Hook: a pot boils hard on the windy Everest summit, yet the chai next to it is pale.
const EverestHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})` }}>
        <Sky top="#1B2B6B" bottom="#7FA8E0" />
        <Mountain x={540} base={1300} w={1100} h={900} color="#4E5D80" />
        <BoilPot x={330} y={980} s={0.95} boil={1} />
        <ChaiCup x={640} y={1010} s={0.9} tint={PALE} steam={0.6} />
      </div>
      <Snow count={46} speed={620} seed={2} />
      <Title words={["EVEREST", "PAR", "CHAI?"]} y={150} size={76} highlight={[2]} start={0} />
      <Pill text="UBAL RAHA HAI..." x={90} y={300} color="#7CF3FF" start={0.4} />
      <Pill text="PAR PHEEKI!" x={500} y={410} color="#FF6B6B" start={1.6} from="right" />
      <Sid x={830} y={1200} size={220} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Home: pot boils at 100 C, thermometer climbs, chai is kadak.
const HomeBoil: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const v = interpolate(t, [0.2, 1.6], [0.2, 1], { ...clamp, easing: EASE_POP });
  return (
    <AbsoluteFill>
      <Sky top="#FF9F5A" bottom="#7A2E3A" />
      <BoilPot x={360} y={860} s={1.05} boil={v} />
      <Thermometer x={160} y={1050} h={520} value={v * 0.9} text={`${Math.round(v * 100)}°C`} />
      <ChaiCup x={700} y={720} s={0.8} slosh={2} />
      <Title words={["GHAR", "PAR"]} y={150} size={104} highlight={[0]} />
      <Pill text="CHAI: KADAK ✓" x={430} y={960} color="#34C759" start={1.9} from="right" />
      <Sid x={830} y={1200} size={210} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 2.0, pose: "cheer", face: "laugh" }]} />
      <Dust count={16} seed={41} color="#FFE2B8" />
    </AbsoluteFill>
  );
};

// Air pressure: thick arrows press down on the water surface.
const AirPush: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const push = Math.max(1.6, total * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#1E5AA8" bottom="#0B1E4A" />
      <AirPress x0={150} x1={720} y={800} density={1} />
      <BoilPot x={430} y={860} s={1.1} boil={t < push ? 0.6 : 0.25} steam={0.4} />
      <Title words={["HAWA", "DABAATI", "HAI"]} y={150} size={80} highlight={[1]} />
      <Pill text="BUBBLES: MUSHKIL" x={110} y={1080} color="#FF6B6B" start={push} />
      <Sid x={850} y={1200} size={200} talking={talking} enter="slide" keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: push, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Everest rises with a height counter; air arrows thin out on top.
const EverestHeight: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const g = interpolate(t, [0, 1.8], [0.15, 1], { ...clamp, easing: EASE_IN });
  const thinAt = Math.max(2.0, total * 0.55);
  return (
    <AbsoluteFill>
      <Sky top="#0E1A4A" bottom="#5D86C8" />
      <Stars seed={13} drift={2} />
      <Mountain x={420} base={1300} w={900} h={900} grow={g} />
      <AirPress x0={160} x1={680} y={560} density={t < thinAt ? 0.6 : 0.05} len={200} color="#BFE6FF" />
      <Title words={[`${Math.round(g * 8849).toLocaleString("en-IN")}`, "METER"]} y={150} size={104} highlight={[0]} start={0} />
      <Pill text="HAWA PATLI!" x={500} y={600} color="#7CF3FF" start={thinAt} from="right" />
      <Snow count={24} speed={420} seed={5} />
      <Sid x={840} y={1210} size={200} talking={talking} enter="hop" keys={[{ at: 0, pose: "lookUp", face: "shock" }, { at: thinAt, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Thin air: water boils already at 68 C.
const Boil68: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const v = interpolate(t, [0.2, 1.4], [0.2, 0.68], { ...clamp, easing: EASE_SOFT });
  const hit = Math.max(1.5, total * 0.4);
  return (
    <AbsoluteFill>
      <Sky top="#2B3F7A" bottom="#9DB8E8" />
      <Mountain x={540} base={1500} w={1300} h={700} flag={false} color="#6A7A9C" />
      <AirPress x0={260} x1={760} y={640} density={0.1} len={200} color="#BFE6FF" />
      <BoilPot x={520} y={900} s={1} boil={t > hit ? 1 : 0.2} />
      <Thermometer x={160} y={1060} h={520} value={v * 0.9} text={`${Math.round(v * 100)}°C`} mark={0.9} markText="100" />
      <Title words={["SIRF", "68°C!"]} y={150} size={110} highlight={[1]} start={hit - 0.4} />
      <Badge x={820} y={700} text="UBAL GAYA!" color="#FF6B6B" at={hit} r={105} />
      <Snow count={20} speed={380} seed={8} />
      <Sid x={850} y={1210} size={200} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Tea leaves need ~100 C; re-hook badge teases the jugaad.
const Leaf100: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const re = Math.max(1.8, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#2F6B3A" bottom="#0E2A16" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const y = ((i * 157 + t * 160) % 1100) + 250;
          const x = 120 + ((i * 263) % 760) + Math.sin(t * 2 + i) * 40;
          return <ellipse key={i} cx={x} cy={y} rx={34} ry={16} fill="#5FBF5A" transform={`rotate(${t * 90 + i * 40} ${x} ${y})`} opacity={0.75} />;
        })}
      </svg>
      <ChaiCup x={430} y={860} s={1.2} slosh={3} />
      <Thermometer x={160} y={1060} h={520} value={0.9} text="~100°C" color="#FF5A4E" />
      <Title words={["PATTI", "KO", "CHAHIYE"]} y={150} size={84} highlight={[0]} />
      <Badge x={780} y={560} text="JUGAAD AAGE!" color={HIGHLIGHT} at={re} r={115} />
      <Sid x={840} y={1210} size={200} talking={talking} enter="slide" keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: re, pose: "think", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// 68 C vs 100 C: flavour bars and two cups, the 68 one pale.
const WeakChai: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const x = Math.max(1.8, total * 0.55);
  return (
    <AbsoluteFill>
      <Sky top="#5A2A1A" bottom="#1E0E0A" />
      <ChaiCup x={290} y={560} s={0.85} />
      <ChaiCup x={700} y={560} s={0.85} tint={PALE} steam={0.3} />
      <CompareBars x={120} y={1130} h={360} bw={220} gap={170} items={[{ label: "100°C", value: 1, color: "#B5651D", at: 0.3 }, { label: "68°C", value: 0.4, color: PALE, at: 0.8 }]} />
      <Title words={["FLAVOUR", "KAM!"]} y={150} size={100} highlight={[1]} />
      <XMark x={700} y={560} size={150} at={x} />
      <Sid x={880} y={1220} size={180} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: x, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: the pressure cooker raises the pressure, so the water gets hotter; whistle!
const CookerTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const w = Math.min(1.6, total * 0.35);
  const v = interpolate(t, [w, w + 1.2], [0.6, 0.98], { ...clamp, easing: EASE_POP });
  return (
    <AbsoluteFill>
      <Sky top="#3A1E7A" bottom="#120A33" />
      <Mountain x={540} base={1500} w={1400} h={520} flag={false} color="#2C3560" />
      <PressureCooker x={590} y={920} s={1.0} whistleAt={w} />
      <Thermometer x={150} y={1000} h={480} value={v} color="#FF5A4E" />
      <Title words={["PRESSURE", "COOKER!"]} y={150} size={78} highlight={[1]} start={0} />
      <Pill text="ANDAR DABAAV ↑" x={230} y={1060} color="#7CF3FF" start={w + 0.3} />
      <Pill text="ZYADA GARAM!" x={230} y={1170} color="#FF6B6B" start={w + 0.9} />
      <Sid x={860} y={1220} size={190} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "laugh" }, { at: w + 0.8, pose: "cheer", face: "laugh" }]} />
      <Dust count={24} seed={44} color="#FFD60A" />
    </AbsoluteFill>
  );
};


// ================= Short 005: falling into a black hole =================
const VOID_TOP = "#0B0620", VOID_BOT = "#020108";

// Hook: a glowing black hole spins; an astronaut falls in and starts to stretch like a noodle.
const BhHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const k = Math.min(1, t / 4);
  return (
    <AbsoluteFill>
      <Sky top={VOID_TOP} bottom={VOID_BOT} />
      <Stars seed={13} drift={4} />
      <BlackHole id="bh1" x={500} y={760} r={150} infall={22} spin={1.3} />
      <Astronaut x={860 - 230 * k} y={430 + 230 * k} s={0.9} stretch={1 + 2.2 * k} rot={-35} />
      <Title words={["BLACK", "HOLE", "="]} y={150} size={96} start={0} />
      <Title words={["NOODLE?!"]} y={262} size={108} highlight={[0]} start={0.15} />
      <Badge x={210} y={1080} text="TWIST!" color={HIGHLIGHT} at={1.6} r={100} />
      <Sid x={810} y={1190} size={220} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.4, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Gravity: sparks spiral in, arrows point inward from all sides.
const BhPull: React.FC<SceneProps> = ({ talking }) => (
  <AbsoluteFill>
    <Sky top={VOID_TOP} bottom={VOID_BOT} />
    <Stars seed={17} drift={2} />
    <BlackHole id="bh2" x={540} y={720} r={120} infall={40} spin={1} />
    <Arrow x1={130} y1={420} x2={330} y2={560} color="#FF8A3D" start={0.4} />
    <Arrow x1={950} y1={420} x2={750} y2={560} color="#FF8A3D" start={0.7} />
    <Arrow x1={130} y1={1040} x2={330} y2={880} color="#FF8A3D" start={1.0} />
    <Title words={["GRAVITY:"]} y={150} size={92} start={0} />
    <Title words={["ZABARDAST!"]} y={255} size={96} highlight={[0]} start={0.2} />
    <Sid x={810} y={1190} size={220} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: 2.0, pose: "shock", face: "shock" }]} />
  </AbsoluteFill>
);

// Event horizon: a dashed ring appears; the astronaut drifts in and vanishes.
const BhHorizon: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const k = interpolate(t, [0.6, 3.0], [0, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={VOID_TOP} bottom={VOID_BOT} />
      <Stars seed={19} drift={2} />
      <BlackHole id="bh3" x={540} y={720} r={170} horizon={prog(t, 0.3, 0.6)} spin={0.8} />
      <Astronaut x={900 - 330 * k} y={460 + 230 * k} s={0.7} opacity={1 - interpolate(k, [0.7, 1], [0, 1], clamp)} rot={-30} />
      <Title words={["POINT", "OF", "NO", "RETURN"]} y={150} size={80} highlight={[2, 3]} />
      <Pill text="EVENT HORIZON" x={90} y={1040} color="#7CF3FF" start={0.5} />
      <Sid x={810} y={1200} size={210} talking={talking} enter="slide" keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: 2.2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Feet vs head: a big pull arrow at the feet, a small one at the head.
const BhStretch: React.FC<SceneProps> = ({ talking }) => (
  <AbsoluteFill>
    <Sky top={VOID_TOP} bottom={VOID_BOT} />
    <Stars seed={23} drift={2} />
    <BlackHole id="bh4" x={540} y={1150} r={110} spin={1} />
    <Astronaut x={540} y={600} s={1.4} />
    <Arrow x1={720} y1={420} x2={720} y2={500} color="#7CF3FF" width={12} start={0.5} label="KAM" />
    <Arrow x1={620} y1={760} x2={620} y2={980} color="#FF6B6B" width={22} start={1.0} label="ZYADA" />
    <Title words={["PAIR", "vs", "SAR"]} y={150} size={100} highlight={[0]} />
    <Sid x={150} y={1190} size={190} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: 1.8, pose: "shock", face: "shock" }]} />
  </AbsoluteFill>
);

// Spaghettification: the astronaut stretches into a noodle.
const BhNoodle: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const st = interpolate(t, [0.2, 2.6], [1, 3.4], { ...clamp, easing: EASE_IN });
  return (
    <AbsoluteFill>
      <Sky top={VOID_TOP} bottom={VOID_BOT} />
      <Stars seed={29} drift={3} />
      <BlackHole id="bh5" x={700} y={1180} r={90} infall={14} spin={1.2} />
      <Astronaut x={700} y={720} s={1.15} stretch={st} />
      <Title words={["NOODLE", "BAN", "GAYE!"]} y={150} size={92} highlight={[0]} />
      <Pill text="SPAGHETTIFICATION" x={70} y={330} color={HIGHLIGHT} start={1.4} />
      <Sid x={200} y={1200} size={200} talking={talking} keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.0, pose: "point", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Seen from far away: the faller slows, reddens and freezes at the horizon. Re-hook badge.
const BhFreeze: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = 1 - Math.exp(-t * 1.3);
  const re = Math.max(1.8, total * 0.55);
  return (
    <AbsoluteFill>
      <Sky top={VOID_TOP} bottom={VOID_BOT} />
      <Stars seed={31} drift={1} />
      <BlackHole id="bh6" x={620} y={700} r={130} horizon={1} spin={0.6} />
      <Astronaut x={930 - 145 * k} y={420 + 145 * k} s={0.65} rot={-30} tint={mix("#FFFFFF", "#FF7A6B", k)} opacity={1 - 0.45 * k} />
      <Title words={["FREEZE!"]} y={150} size={110} highlight={[0]} />
      <Pill text="slow... slow... ruk gaya!" x={90} y={1000} color="#7CF3FF" start={0.9} />
      <Badge x={260} y={470} text="TWIST AAGE!" color={HIGHLIGHT} at={re} r={105} />
      <Sid x={180} y={1200} size={190} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: re, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Small black hole: the astronaut is torn apart before it even reaches the horizon.
const BhSmall: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const k = interpolate(t, [0.2, 2.2], [0, 1], { ...clamp, easing: EASE_IN });
  return (
    <AbsoluteFill>
      <Sky top="#1A0612" bottom={VOID_BOT} />
      <Stars seed={37} drift={2} />
      <BlackHole id="bh7" x={540} y={860} r={60} horizon={1} spin={1.6} infall={10} />
      <Astronaut x={540} y={360 + 300 * k} s={0.9} stretch={1 + 5 * k * k} opacity={1 - interpolate(k, [0.75, 1], [0, 1], clamp)} />
      <Title words={["CHHOTA", "BLACK", "HOLE"]} y={150} size={84} highlight={[0]} />
      <Pill text="HORIZON SE PEHLE HI!" x={90} y={1060} color="#FF6B6B" start={1.6} />
      <Sid x={810} y={1200} size={200} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.8, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: in a giant black hole you cross the horizon in one piece... then 12.8 seconds.
const BhBigTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.2, total * 0.45);
  const k = interpolate(t, [0.2, hit], [0, 1], { ...clamp, easing: EASE_SOFT });
  const left = Math.max(0, 12.8 - Math.max(0, t - hit));
  return (
    <AbsoluteFill>
      <Sky top="#120A2E" bottom={VOID_BOT} />
      <Stars seed={41} drift={1} />
      <BlackHole id="bh8" x={540} y={780} r={250} horizon={1} spin={0.5} />
      <Astronaut x={880 - 340 * k} y={360 + 400 * k} s={0.85} rot={-25 + 25 * k} />
      <Title words={["TWIST!"]} y={150} size={116} highlight={[0]} />
      <Pill text="MILKY WAY KA DIL" x={250} y={300} color="#BF5AF2" start={0.4} />
      <Pill text="SAHI SALAMAT ANDAR!" x={90} y={1080} color="#7CF3FF" start={hit} />
      {t > hit + 0.4 ? <div style={{ position: "absolute", left: 340, width: 400, top: 890, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: HIGHLIGHT, textShadow: "0 0 30px #000" }}>{left.toFixed(1)}s</div> : null}
      <Sid x={810} y={1200} size={200} talking={talking} enter="hop" keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};


// ================= Short 006: sote waqt girne jaisa jhatka (hypnic jerk) =================
const NIGHT_TOP = "#141A4A", NIGHT_BOT = "#05061A";
const Moon: React.FC<{ x?: number; y?: number }> = ({ x = 880, y = 250 }) => <GlowSun x={x} y={y} r={70} core="#FFF8E1" halo="#9DB4FF" rays={false} />;
const jolt = (t: number, at: number) => (t >= at ? Math.max(0, Math.sin(Math.min(1, (t - at) / 0.45) * Math.PI)) : 0);
const shake = (t: number, at: number, amp = 18) => (t >= at && t < at + 0.4 ? Math.sin((t - at) * 70) * amp * (1 - (t - at) / 0.4) : 0);

// Hook: a sleeper's bed drops through a starry void, then the body jolts awake (twice).
const SjHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const fall = (t * 260) % 260;
  const j = Math.max(jolt(t, 1.1), jolt(t, 2.6));
  const sx = shake(t, 1.1) + shake(t, 2.6);
  return (
    <AbsoluteFill>
      <Sky top={NIGHT_TOP} bottom={NIGHT_BOT} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-fall}px)` }}><Stars seed={51} drift={0} count={110} /></div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sx}px)` }}>
        <Sleeper x={520} y={760 + Math.sin(t * 3) * 20} s={1.15} jerk={j} tilt={-6 + Math.sin(t * 2) * 4} />
      </div>
      <SpeedLines y0={350} y1={1150} count={16} speed={1400} dir={-1} opacity={0.35} />
      <Flash at={[1.1, 2.6]} color="#FFD60A" strength={0.25} />
      <Title words={["NEEND", "MEIN"]} y={150} size={96} start={0} />
      <Title words={["JHATKA?!"]} y={262} size={118} highlight={[0]} start={0.12} />
      <Sid x={830} y={1190} size={220} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Name + 70%: people icons light up 7 of 10.
const SjName: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const n = Math.round(interpolate(t, [0.8, 2.2], [0, 70], { ...clamp, easing: EASE_SOFT }));
  return (
    <AbsoluteFill>
      <Sky top="#2A1450" bottom={NIGHT_BOT} />
      <Stars seed={53} drift={3} count={60} />
      <Title words={["HYPNIC", "JERK"]} y={150} size={104} highlight={[0, 1]} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 380, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 200, color: HIGHLIGHT, opacity: prog(t, 0.6, STD), textShadow: "0 0 40px #000" }}>{n}%</div>
      <PeopleRow x={150} y={790} n={10} lit={7} start={0.5} gap={86} />
      <Pill text="LOG FEEL KARTE HAIN" x={150} y={860} color="#EC4899" start={1.6} />
      <Sid x={830} y={1200} size={200} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 2.2, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Falling asleep: a muscle meter drains while Zzz float up; the camera eases in.
const SjRelax: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const v = interpolate(t, [0.4, Math.max(1.5, total * 0.8)], [0.95, 0.08], { ...clamp, easing: EASE_SOFT });
  const cam = interpolate(t, [0, total], [1, 1.08], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})` }}>
        <Sky top={NIGHT_TOP} bottom={NIGHT_BOT} />
        <Stars seed={55} drift={2} count={60} />
        <Moon x={880} y={400} />
        <Sleeper x={560} y={840} s={1} />
      </div>
      <Thermometer x={130} y={900} h={420} value={v} color="#7CF3FF" />
      <Title words={["MUSCLES", "DHEELI"]} y={150} size={92} highlight={[1]} />
      <Pill text="JAAGNA -> NEEND" x={220} y={1010} color="#7CF3FF" start={0.5} />
      <Sid x={850} y={1210} size={180} talking={talking} enter="slide" keys={[{ at: 0, pose: "point", face: "smile" }, { at: 2.0, pose: "idle", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Theory 1: the brain wobbles, confused; a thought bubble says "GIR RAHA HOON?!", down arrows.
const SjTheory1: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Sky top="#2A1450" bottom={NIGHT_BOT} />
      <Stars seed={57} drift={2} count={50} />
      <Brain x={540} y={720} s={1.05} wobble={1} glow={0.4 + 0.3 * Math.sin(t * 4)} />
      <Arrow x1={180} y1={520} x2={180} y2={880} color="#FF6B6B" start={1.0} />
      <Arrow x1={900} y1={520} x2={900} y2={880} color="#FF6B6B" start={1.2} />
      <Title words={["THEORY", "1"]} y={150} size={96} highlight={[1]} />
      <Pill text="GIR RAHA HOON?!" x={250} y={300} color="#FF6B6B" start={0.6} />
      <Sid x={830} y={1200} size={190} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.8, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// The jolt: the brain fires a signal down to the body, the bed shakes, JHATKA badge.
const SjJolt: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const hit = Math.min(1.3, (dur / 30) * 0.4);
  const j = jolt(t, hit);
  return (
    <AbsoluteFill>
      <Sky top={NIGHT_TOP} bottom={NIGHT_BOT} />
      <Stars seed={59} drift={2} count={50} />
      <Brain x={300} y={430} s={0.55} glow={1} sparks={prog(t, 0.2, 0.4)} />
      <Arrow x1={400} y1={540} x2={560} y2={720} color="#FFD60A" width={16} start={0.4} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake(t, hit, 26)}px, 0)` }}>
        <Sleeper x={560} y={930} s={1} jerk={j} />
      </div>
      <Flash at={[hit]} color="#FFD60A" strength={0.3} />
      <Badge x={820} y={520} text="JHATKA!" color={HIGHLIGHT} at={hit} r={115} />
      <Title words={["SIGNAL", "BHEJA!"]} y={150} size={96} highlight={[1]} />
      <Sid x={180} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Theory 2: brainstem crackles (misfire) + mid-point re-hook badge.
const SjMisfire: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const re = Math.max(1.8, (dur / 30) * 0.55);
  return (
    <AbsoluteFill>
      <Sky top="#1A0F3A" bottom={NIGHT_BOT} />
      <Stars seed={61} drift={2} count={50} />
      <Brain x={460} y={640} s={0.95} stem={0.5 + 0.5 * Math.abs(Math.sin(t * 10))} sparks={prog(t, 0.5, 0.3)} />
      <Title words={["THEORY", "2"]} y={150} size={96} highlight={[1]} />
      <Pill text="BRAINSTEM MISFIRE" x={90} y={1000} color="#FFD60A" start={0.6} />
      <Badge x={820} y={420} text="AJEEB BAAT AAGE!" color="#FF6B6B" at={re} r={115} />
      <Sid x={830} y={1200} size={190} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: re, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Triggers: caffeine cup, stress, late night pop in one by one.
const SjTriggers: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const gap = Math.max(0.6, (dur / 30) / 4);
  return (
    <AbsoluteFill>
      <Sky top="#20143F" bottom={NIGHT_BOT} />
      <Stars seed={63} drift={2} count={40} />
      <Moon x={880} y={430} />
      <ChaiCup x={300} y={720} s={1.1} steam={1} slosh={Math.sin(t * 3) * 0.3} />
      <Title words={["ZYADA", "KAB?"]} y={150} size={100} highlight={[1]} />
      <Pill text="CAFFEINE" x={90} y={900} color="#FF8A3D" start={0.3} />
      <Pill text="STRESS" x={420} y={760} color="#FF6B6B" start={0.3 + gap} from="right" />
      <Pill text="KAM NEEND" x={460} y={1010} color="#7CF3FF" start={0.3 + gap * 2} from="right" />
      <Sid x={850} y={1220} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: gap * 2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Payoff: flashes of light and a BANG in the head while the sleeper jolts.
const SjFlash: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const a = 0.5, b = Math.max(1.6, total * 0.55);
  const j = Math.max(jolt(t, a), jolt(t, b));
  const bang = prog(t, b, 0.35, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#0A0C24" bottom={NIGHT_BOT} />
      <Stars seed={65} drift={1} count={60} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake(t, a) + shake(t, b, 28)}px)` }}>
        <Sleeper x={480} y={860} s={1.05} jerk={j} />
      </div>
      <Flash at={[a, a + 0.25, b]} strength={0.9} />
      <Title words={["FLASH!"]} y={150} size={120} highlight={[0]} start={a} />
      <Pill text="ROSHNI!" x={90} y={330} color="#FFF3B0" start={a + 0.2} />
      {bang > 0 ? <Badge x={640} y={560} text="DHAM!" color="#FF6B6B" at={b} r={150} /> : null}
      <Sid x={850} y={1210} size={190} talking={talking} keys={[{ at: 0, pose: "shock", face: "shock" }, { at: b + 0.3, pose: "pointLeft", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 007: Bermuda Triangle ka sach =================
const STORM_TOP = "#1B2440", STORM_BOT = "#0A1226";
// Triangle corners on screen (Miami, Bermuda, Puerto Rico), used by several scenes.
const BT: { x: number; y: number; label?: string }[] = [{ x: 190, y: 760, label: "MIAMI" }, { x: 800, y: 560, label: "BERMUDA" }, { x: 720, y: 1080, label: "PUERTO RICO" }];
const BT_PLAIN = BT.map(({ x, y }) => ({ x, y }));

// Hook: stormy sea, a glowing red triangle pulses on the water and a ship sinks into it, lightning.
const BtHook: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const cam = interpolate(t, [0, total], [1.14, 1], { ...clamp, easing: EASE_SOFT });
  const sink = interpolate(t, [0.6, 2.8], [0, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})` }}>
        <Sky top={STORM_TOP} bottom={STORM_BOT} />
        <Clouds y={300} speed={40} opacity={0.35} tint="#5A6B8C" />
        <Ocean top={760} storm={0.8} />
        <MapShape pts={[{ x: 170, y: 900 }, { x: 900, y: 840 }, { x: 560, y: 1180 }]} start={0} draw={0.5} />
        <Ship x={540} y={960} s={0.9} rock={Math.sin(t * 3) * 8} sink={sink} fade={Math.max(0, sink - 0.6) * 2.5} />
      </div>
      <Flash at={[0.9, 2.4]} color="#C9D8FF" strength={0.45} />
      <Title words={["BERMUDA", "TRIANGLE"]} y={150} size={84} start={0} />
      <Title words={["GAAYAB?!"]} y={262} size={124} highlight={[0]} start={0.12} />
      <Sid x={840} y={1200} size={210} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.4, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Flight 19: five Navy planes fly across the sky and vanish one by one.
const BtFlight19: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const gone = (i: number) => prog(t, Math.max(1.6, total * 0.45) + i * 0.25, 0.35);
  return (
    <AbsoluteFill>
      <Sky top="#2B4C8C" bottom="#0E1B3D" />
      <Clouds y={520} speed={-60} opacity={0.3} />
      <Ocean top={1150} storm={0.3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Plane key={i} x={-120 + t * 260 + (i % 2) * 90 + i * 70} y={520 + i * 95 + Math.sin(t * 2 + i) * 10} s={0.85} fade={gone(i)} />
      ))}
      <Title words={["1945"]} y={150} size={130} highlight={[0]} />
      <Pill text="5 NAVY PLANE" x={90} y={330} color="#7CF3FF" start={0.4} />
      <Badge x={780} y={400} text="GAAYAB!" color="#FF6B6B" at={Math.max(1.6, total * 0.45) + 0.5} r={115} />
      <Sid x={850} y={1200} size={190} talking={talking} enter="slide" keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: Math.max(1.6, total * 0.45) + 0.5, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// The search plane also never comes back, then the name is stamped on a map.
const BtSearch: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const nameAt = Math.max(1.8, total * 0.5);
  const fly = prog(t, 0, nameAt, EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top="#132552" bottom="#071030" />
      <Stars seed={71} drift={2} count={40} />
      <div style={{ opacity: 1 - prog(t, nameAt - 0.3, 0.4) }}>
        <Plane x={150 + fly * 600} y={700 - fly * 120} s={1.3} rot={-6} fade={prog(t, nameAt - 0.6, 0.4)} color="#C8D3E0" />
        <XMark x={760} y={560} size={110} at={nameAt - 0.5} />
      </div>
      {t > nameAt - 0.3 ? <MapShape pts={BT} start={nameAt - 0.2} draw={0.8} /> : null}
      <Title words={["KOI", "NAHI", "LAUTA"]} y={150} size={92} highlight={[1]} />
      <Pill text="NAAM PADA..." x={90} y={1130} color={HIGHLIGHT} start={nameAt + 0.4} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: nameAt, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Mid-point re-hook: a scanner sweeps the triangle on a map, "TWIST AAGE!" badge.
const BtRehook: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const re = Math.max(1.6, (dur / 30) * 0.5);
  const sweep = (t * 0.6) % 1;
  return (
    <AbsoluteFill>
      <Sky top="#0F2A3F" bottom="#04121F" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={420 + i * 70} x2={1080} y2={420 + i * 70} stroke="#1F4D6B" strokeWidth={2} />)}
        {Array.from({ length: 16 }, (_, i) => <line key={`v${i}`} x1={i * 70} y1={420} x2={i * 70} y2={1240} stroke="#1F4D6B" strokeWidth={2} />)}
        <rect x={0} y={420 + sweep * 820} width={1080} height={10} fill="#34F5C5" opacity={0.6} />
      </svg>
      <MapShape pts={BT} start={0} draw={0.6} color="#FF6B6B" />
      <Title words={["ASLI", "SACH?"]} y={150} size={110} highlight={[1]} />
      <Badge x={300} y={460} text="TWIST AAGE!" color="#FFD60A" at={re} r={120} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: re, pose: "point", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Real reason 1: hurricanes spin in over the triangle.
const BtStorms: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const g = prog(t, 0.1, 1.0, EASE_POP);
  const second = Math.max(1.5, (dur / 30) * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#0A2A4F" bottom="#03122A" />
      <MapShape pts={BT_PLAIN} start={0} draw={0.4} fill={0.1} pulse={false} />
      <Hurricane x={460 + t * 20} y={800} r={260} grow={g} spin={1.2} />
      <Hurricane x={640} y={950} r={110} grow={prog(t, second, 0.6, EASE_POP)} spin={1.6} />
      <Title words={["TOOFAN", "ZONE"]} y={150} size={104} highlight={[0]} />
      <Pill text="HURRICANES" x={90} y={330} color="#7CF3FF" start={0.6} />
      <Sid x={180} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: second, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Real reason 2: the Gulf Stream current races past, the sea turns rough, shallow rocks show.
const BtGulf: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const rough = interpolate(t, [0.3, 1.6], [0.2, 1], { ...clamp, easing: EASE_SOFT });
  const shallow = Math.max(1.8, total * 0.55);
  const rocks = prog(t, shallow, 0.6, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top={rough > 0.6 ? "#232C44" : "#3A6EA8"} bottom={STORM_BOT} />
      <Clouds y={260} speed={70} opacity={0.2 + rough * 0.3} tint="#6B7A99" />
      <Flash at={[1.6]} color="#C9D8FF" strength={0.35} />
      <Ocean top={660} storm={rough} speed={1.6} />
      <Travel a={[60, 860]} c1={[360, 760]} c2={[700, 960]} b={[1000, 840]} color="#7CF3FF" start={0.1} speed={1.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[[200, 1080, 90], [470, 1110, 70], [640, 1090, 110]].map(([x, y, w], i) => (
          <path key={i} d={`M ${x - w} ${y + 60} Q ${x} ${y - 70 * rocks} ${x + w} ${y + 60} Z`} fill="#6B5A48" stroke="#2A1E14" strokeWidth={5} />
        ))}
      </svg>
      <Ship x={420} y={740} s={0.8} rock={Math.sin(t * 4) * 6 * (0.5 + rough)} />
      <Title words={["GULF", "STREAM"]} y={150} size={104} highlight={[0, 1]} />
      <Pill text="MAUSAM ACHANAK BADLE" x={70} y={320} color="#FF6B6B" start={0.6} />
      <Pill text="UTHLA PAANI" x={90} y={440} color={HIGHLIGHT} start={shallow} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: shallow, pose: "pointLeft", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// NOAA check: heavy ship traffic, yet accidents are no more than other busy seas.
const BtBusy: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const no = Math.max(1.4, (dur / 30) * 0.42);
  return (
    <AbsoluteFill>
      <Sky top="#2E6FB8" bottom="#0B2A55" />
      <Ocean top={560} storm={0.1} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const dir = i % 2 ? -1 : 1;
        const x = dir > 0 ? ((t * 140 + i * 260) % 1400) - 160 : 1240 - ((t * 120 + i * 230) % 1400);
        return <Ship key={i} x={x} y={640 + i * 95} s={0.42 + i * 0.05} flip={dir < 0} rock={Math.sin(t * 3 + i) * 3} />;
      })}
      <Title words={["HAADSE", "ZYAADA?"]} y={150} size={86} highlight={[1]} />
      <XMark x={680} y={200} size={110} at={no - 0.2} />
      <Badge x={780} y={430} text="NAHI!" color="#34C759" at={no} r={110} />
      <Pill text="NOAA RESEARCH" x={90} y={400} color="#7CF3FF" start={0.4} />
      <Sid x={180} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: no, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: an old paper map; the scary triangle is drawn, then wiped off — no official name.
const BtNoMap: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const wipe = Math.max(1.5, total * 0.45);
  const cam = interpolate(t, [0, total], [1, 1.07], clamp);
  return (
    <AbsoluteFill>
      <Sky top="#0B1026" bottom="#04060F" />
      <div style={{ position: "absolute", left: 90, top: 400, width: 900, height: 820, borderRadius: 24, background: "linear-gradient(135deg,#F3E2B8,#D9BE86)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: `scale(${cam}) rotate(${-2 + Math.sin(t * 1.5)}deg)` }}>
        <svg width={900} height={820} style={{ position: "absolute", inset: 0 }}>
          <path d="M 0 120 C 120 160 140 320 90 470 C 60 560 120 700 60 820 L 0 820 Z" fill="#B8A06A" />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M 160 ${130 + i * 120} q 60 -20 120 0 t 120 0`} stroke="#7FA3B8" strokeWidth={5} fill="none" />)}
        </svg>
      </div>
      <MapShape pts={[{ x: 240, y: 680 }, { x: 830, y: 540 }, { x: 760, y: 1080 }]} start={0.1} draw={0.7} erase={prog(t, wipe, 0.5)} />
      <Flash at={[wipe]} color="#FFFFFF" strength={0.3} />
      <Title words={["OFFICIAL", "MAP"]} y={150} size={104} highlight={[1]} />
      <Badge x={560} y={820} text="NAAM HI NAHI!" color="#FF6B6B" at={wipe + 0.2} r={150} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: wipe, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 008: Body mein kitna sona? =================
const GOLD = "#FFC93C";
const VAULT_TOP = "#2A1A08", VAULT_BOT = "#0B0702";
// Soft rotating light rays behind a subject (background life).
const Rays: React.FC<{ x: number; y: number; color?: string; n?: number; opacity?: number }> = ({ x, y, color = GOLD, n = 14, opacity = 0.16 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} ${y}) rotate(${t * 12})`} opacity={opacity}>
        {Array.from({ length: n }, (_, i) => <polygon key={i} points={`0,0 ${-60},-1400 60,-1400`} fill={color} transform={`rotate(${(i * 360) / n})`} />)}
      </g>
    </svg>
  );
};

// Hook: a body silhouette fills up with glowing gold, coins rain — then the gold drains away to a "?".
const SgHook: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const drain = Math.max(1.9, total * 0.6);
  const fill = t < drain ? interpolate(t, [0, 1.2], [0.15, 1], { ...clamp, easing: EASE_SOFT }) : interpolate(t, [drain, drain + 0.6], [1, 0.03], { ...clamp, easing: EASE_IN });
  const cam = interpolate(t, [0, total], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})` }}>
        <Sky top={VAULT_TOP} bottom={VAULT_BOT} />
        <Rays x={420} y={800} />
        <BodyOutline x={420} y={420} s={0.88} fill={fill} glow={fill} color={GOLD} id="h" />
        {[0, 1, 2, 3, 4].map((i) => <Coin key={i} x={150 + i * 170} y={1150 - (i % 2) * 60} r={50} at={0.1 + i * 0.18} spin={0.9} />)}
      </div>
      <Dust count={30} seed={81} color={GOLD} />
      <Flash at={[drain]} color="#FFE9A8" strength={0.35} />
      <Title words={["BODY", "MEIN"]} y={150} size={92} start={0} />
      <Title words={["SONA?!"]} y={258} size={130} highlight={[0]} start={0.1} />
      <Badge x={420} y={760} text="KITNA?" color="#FF6B6B" at={drain + 0.3} r={120} />
      <Sid x={860} y={1210} size={190} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: drain + 0.3, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Where: a scan line runs down the body, gold specks twinkle; blood flow, then bones are labelled.
const SgWhere: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const bones = Math.max(1.4, total * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#10204A" bottom="#050A1E" />
      <Stars seed={83} count={40} drift={3} />
      <BodyOutline x={400} y={420} s={0.88} scan={(t * 0.45) % 1} specks={Math.min(26, Math.floor(t * 14))} color="#7CF3FF" id="w" />
      <Travel a={[330, 650]} c1={[300, 820]} c2={[460, 900]} b={[440, 1150]} color="#FF5A6E" start={0.2} speed={0.8} width={8} />
      <Pill text="KHOON" x={640} y={560} color="#FF5A6E" start={0.5} from="right" />
      <Pill text="HADDIYAN" x={600} y={720} color="#E8EEF8" start={bones} from="right" />
      <Title words={["SACH", "MEIN!"]} y={150} size={104} highlight={[1]} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: bones, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Measure: the body steps on a scale, "70 KG" pops, then "SONA = ?".
const SgMeasure: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const drop = prog(t, 0, 0.6, EASE_POP);
  const q = Math.max(1.4, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#1E1450" bottom="#08061C" />
      <Rays x={400} y={700} color="#8B5CF6" opacity={0.12} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - drop) * -260}px)` }}>
        <BodyOutline x={400} y={400} s={0.78} fill={0.08} color="#C4B5FD" id="m" />
      </div>
      <DigitalScale x={400} y={1110} w={480} text="70 KG" at={0.7} />
      <Title words={["70", "KILO"]} y={150} size={110} highlight={[0]} />
      <Pill text="SONA = ?" x={620} y={520} color={GOLD} start={q} from="right" />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: q, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Tiny: the scale reads 0.2 mg, a magnifier zooms onto a tiny gold speck.
const SgTiny: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const read = Math.min(1.0, total * 0.3);
  const lens = prog(t, read + 0.2, 0.7, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#2A1A08" bottom="#0B0702" />
      <DigitalScale x={540} y={430} w={640} text="0.2 mg" at={read} color={GOLD} flicker={false} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(400 900) scale(${lens})`} opacity={lens}>
          <circle r={170} fill="#1B1408" stroke="#C9D3E6" strokeWidth={18} />
          <line x1={120} y1={120} x2={230} y2={230} stroke="#C9D3E6" strokeWidth={34} strokeLinecap="round" />
          <circle r={10 + 4 * Math.sin(t * 6)} fill={GOLD} />
          <circle r={30} fill={GOLD} opacity={0.25 + 0.15 * Math.sin(t * 6)} />
        </g>
      </svg>
      <Title words={["SIRF", "ITNA?!"]} y={150} size={110} highlight={[1]} />
      <Pill text="1 GRAM ÷ 5000" x={90} y={1130} color={GOLD} start={read + 0.9} from="right" />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: read, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: a big spinning rupee coin with a "?", "TWIST AAGE!" badge.
const SgRehook: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const re = Math.max(1.4, (dur / 30) * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#3A2006" bottom="#0B0702" />
      <Rays x={460} y={780} />
      <Coin x={460} y={780} r={210} text="?" at={0} spin={0.5} />
      <Title words={["KEEMAT", "KITNI?"]} y={150} size={104} highlight={[0]} />
      <Badge x={760} y={480} text="TWIST AAGE!" color="#FF6B6B" at={re} r={120} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: re, pose: "point", face: "smile" }]} />
      <Dust count={24} seed={85} color={GOLD} />
    </AbsoluteFill>
  );
};

// 5000 people: rows of people light up gold, the counter climbs to 5000 and pours into one 1-gram bar.
const SgPeople: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const n = Math.round(interpolate(t, [0.3, Math.max(1.6, total * 0.6)], [0, 5000], { ...clamp, easing: EASE_SOFT }));
  const bar = prog(t, Math.max(1.6, total * 0.6), 0.5, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#14204A" bottom="#060B1E" />
      {[0, 1, 2, 3].map((r) => <PeopleRow key={r} x={110 + (r % 2) * 40} y={800 + r * 120} n={8} lit={8} start={r * 0.25} gap={90} s={0.8} color={GOLD} />)}
      <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, color: GOLD, textShadow: "0 0 40px #FFC93C88" }}>{n.toLocaleString("en-IN")}</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 510, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, color: "#FFFFFF" }}>LOGON KA SONA</div>
      <GoldBar x={540} y={665} s={0.9} label="1 GRAM" pop={bar} />
      <Title words={["1", "GRAM", "="]} y={150} size={104} highlight={[0, 1]} />
      <Sid x={860} y={1210} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: Math.max(1.6, total * 0.6), pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Price: a gold bar spins in, price tag counts up to ~₹13,000 per gram, coins drop.
const SgPrice: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const v = Math.round(interpolate(t, [0.3, Math.max(1.4, total * 0.5)], [0, 13000], { ...clamp, easing: EASE_SOFT }) / 100) * 100;
  return (
    <AbsoluteFill>
      <Sky top="#3A2006" bottom="#0B0702" />
      <Rays x={420} y={760} />
      <GoldBar x={420} y={760} s={1.5} rot={-6 + Math.sin(t * 2) * 3} pop={prog(t, 0, 0.6, EASE_POP)} label="1 g" />
      <div style={{ position: "absolute", left: 60, right: 60, top: 380, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 130, color: GOLD, textShadow: "0 0 40px #FFC93C88" }}>₹{v.toLocaleString("en-IN")}</div>
      {[0, 1, 2].map((i) => <Coin key={i} x={200 + i * 200} y={1040} r={56} at={Math.max(1.4, total * 0.5) + i * 0.2} spin={1} />)}
      <Title words={["AAJ", "KA", "RATE"]} y={150} size={100} highlight={[2]} />
      <Pill text="LAGBHAG / GRAM" x={250} y={560} color="#FFFFFF" start={0.8} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: Math.max(1.4, total * 0.5), pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: all the gold in your body becomes one small ₹2-3 coin; Sid laughs.
const SgPayoff: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.max(1.5, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#1A1030" bottom="#06040F" />
      <Rays x={700} y={820} opacity={prog(t, hit, 0.4) * 0.2} />
      <BodyOutline x={270} y={480} s={0.7} specks={5} glow={0.3} color={GOLD} id="p" />
      <Arrow x1={420} y1={820} x2={520} y2={820} start={0.6} />
      <Coin x={680} y={820} r={130} text="₹2-3" at={hit - 0.4} spin={0.5} spinFor={1} />
      <Flash at={[hit]} color="#FFE9A8" strength={0.3} />
      <Title words={["TUMHARA", "SONA"]} y={150} size={88} highlight={[1]} />
      <Badge x={540} y={540} text="BAS ITNA!" color="#FF6B6B" at={hit + 0.2} r={115} />
      <Sid x={860} y={1210} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: hit, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Generic two-choice outro; options come from the factory so each Short can reuse it.
// Loop ending (new format): replays a scene (usually the hook) so the last frame flows into frame 1,
// with the two next-topic choices as compact cards and a "Comment: 1 ya 2" pill. No spoken outro.
const makeLoopEnd = (Scene: React.FC<SceneProps>, options: [string, string]): React.FC<SceneProps> => (props) => {
  const t = useT();
  const k = prog(t, 0.15, 0.4);
  return (
    <AbsoluteFill>
      <Scene {...props} />
      <div style={{ position: "absolute", left: 50, right: 110, top: 415, height: 500, borderRadius: 36, background: "rgba(8,10,30,0.72)", opacity: k }} />
      <ChoiceCards x={80} y={440} w={800} options={options} start={0.2} focus={[0.8, 1.6]} />
      <Pill text="Comment: 1 ya 2" x={250} y={810} color={HIGHLIGHT} start={0.9} />
    </AbsoluteFill>
  );
};

const makeChoiceOutro = (options: [string, string], focus?: number[]): React.FC<SceneProps> => ({ talking }) => (
  <AbsoluteFill>
    <Sky top="#2A1E7A" bottom="#0B0F33" />
    <Title words={["AGLA", "SHORT?"]} y={190} size={100} highlight={[1]} />
    <ChoiceCards x={80} y={400} w={820} options={options} start={0.3} focus={focus} />
    <Pill text="Comment: 1 ya 2" x={250} y={790} color={HIGHLIGHT} start={1.4} />
    <Sid x={540} y={1080} size={300} talking={talking} keys={[{ at: 0, pose: "wave", face: "smile" }, { at: 1.6, pose: "point", face: "laugh" }]} />
    <Dust count={30} seed={29} color="#FFD60A" />
  </AbsoluteFill>
);

// ================= Short 009: chaand ek hi side kyun =================
const MOON_TOP = "#0E1640", MOON_BOT = "#03050F";
const Counter: React.FC<{ x: number; y: number; to: number; from?: number; start: number; dur?: number; suffix?: string; size?: number; color?: string }> = ({ x, y, to, from = 0, start, dur = 1.2, suffix = "", size = 96, color = HIGHLIGHT }) => {
  const t = useT();
  const p = prog(t, start, dur, EASE_SOFT);
  if (t < start) return null;
  return <div style={{ position: "absolute", left: x - 260, width: 520, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, color, textShadow: "0 0 30px #000, 0 8px 0 rgba(0,0,0,0.4)" }}>{Math.round(from + (to - from) * p)}{suffix}</div>;
};

// Hook: the moon whips around Earth, its orange face always pointing in; title lands at once.
const CmHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={MOON_TOP} bottom={MOON_BOT} />
      <Stars seed={91} drift={4} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})` }}>
        <Planet id="ch" x={440} y={760} r={130} rot={t * 60} />
        <OrbitView cx={440} cy={760} R={330} angle={-60 + t * 95} moonR={70} />
      </div>
      <Title words={["EK", "HI"]} y={130} size={100} start={0} />
      <Title words={["CHEHRA?!"]} y={240} size={128} highlight={[0]} start={0.08} />
      <Badge x={820} y={1080} text="KYUN?" color="#FF6B6B" at={1.6} r={105} />
      <Sid x={860} y={1230} size={180} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.2, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Spin: a big moon turns on its axis; spin arrow; day counter to 27.
const CmSpin: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top={MOON_TOP} bottom={MOON_BOT} />
      <Stars seed={92} drift={3} />
      <MoonGlobe id="cs" x={430} y={720} r={260 * (0.85 + 0.15 * prog(t, 0, 0.6, EASE_POP))} rot={-80 + t * 45} face />
      <SpinArrow x={430} y={740} r={330} start={0.3} />
      <Title words={["APNI", "AXIS", "PAR"]} y={150} size={92} highlight={[1]} />
      <Pill text="1 CHAKKAR" x={90} y={1060} color={HIGHLIGHT} start={Math.min(1.6, total * 0.4)} />
      <Counter x={560} y={1040} to={27} start={Math.min(1.8, total * 0.45)} suffix=" DIN" size={84} />
      <Sid x={850} y={1220} size={190} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 2.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Orbit: top view, moon makes a lap around Earth; counter 0 -> 27.
const CmOrbit: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const lap = interpolate(t, [0.2, Math.max(1.5, total - 0.3)], [0, 360], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#101A4E" bottom={MOON_BOT} />
      <Stars seed={93} drift={3} />
      <Planet id="co" x={480} y={720} r={140} rot={t * 50} />
      <OrbitView cx={480} cy={720} R={340} angle={-90 + lap} moonR={56} />
      <Title words={["EARTH", "KA", "CHAKKAR"]} y={150} size={88} highlight={[2]} />
      <Counter x={480} y={660} to={27} start={0.2} dur={Math.max(1.3, total - 0.5)} suffix="" size={110} />
      <Pill text="~27 DIN BHI!" x={110} y={1120} color="#7CF3FF" start={Math.max(1.4, total - 1.2)} />
      <Sid x={860} y={1230} size={180} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: Math.max(1.4, total - 1.2), pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Sync: SPIN = ORBIT cards, orbit keeps running with the face locked on Earth; an Earth-side eye sees the same face.
const CmSync: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const eq = Math.min(1.2, total * 0.3);
  return (
    <AbsoluteFill>
      <Sky top={MOON_TOP} bottom={MOON_BOT} />
      <Stars seed={94} drift={2} />
      <Planet id="cy" x={480} y={820} r={110} rot={t * 50} />
      <OrbitView cx={480} cy={820} R={290} angle={t * 70} moonR={54} />
      <Pill text="SPIN 27" x={70} y={300} color="#FF9F1C" start={0.1} />
      <Pill text="ORBIT 27" x={560} y={300} color="#7CF3FF" start={0.25} from="right" />
      <Badge x={470} y={340} text="=" color={HIGHLIGHT} at={eq} r={70} />
      <Title words={["BARABAR!"]} y={150} size={104} highlight={[0]} start={eq} />
      <Pill text="WAHI SIDE HAR BAAR" x={90} y={1160} color="#FF9F1C" start={eq + 1.0} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: eq, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: moon zooms in with a big "?" and a TWIST teaser.
const CmRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 1.2], [0.6, 1], { ...clamp, easing: EASE_POP });
  return (
    <AbsoluteFill>
      <Sky top="#2A1250" bottom={MOON_BOT} />
      <Stars seed={95} drift={6} />
      <MoonGlobe id="cr" x={430} y={760} r={250 * z} rot={t * 30} tilt={Math.sin(t * 3) * 6} />
      <div style={{ position: "absolute", left: 330, top: 620, width: 200, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 220, color: "#FF6B6B", transform: `scale(${prog(t, 0.3, STD, EASE_POP)}) rotate(${Math.sin(t * 4) * 8}deg)`, textShadow: "0 0 30px #000" }}>?</div>
      <Title words={["KAISE?"]} y={150} size={124} highlight={[0]} />
      <Badge x={780} y={420} text="TWIST!" color={HIGHLIGHT} at={1.3} r={115} />
      <Sid x={860} y={1230} size={190} talking={talking} enter="none" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.3, pose: "point", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Lock: long ago the face spun fast; Earth's gravity brakes it until it locks facing Earth.
const CmLock: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const lockAt = Math.max(2.5, total * 0.62);
  const angle = t * 40;
  const extra = 1080 * (1 - Math.exp(-t * (4.5 / lockAt)));
  const extraLocked = t < lockAt ? extra : 1080;
  const blend = interpolate(t, [lockAt - 0.5, lockAt], [0, 1], { ...clamp, easing: EASE_SOFT });
  const faceDir = angle + 180 + extraLocked * (1 - blend) + 1080 * blend;
  return (
    <AbsoluteFill>
      <Sky top="#1A0E3E" bottom={MOON_BOT} />
      <Stars seed={96} drift={2} />
      <Planet id="cl" x={480} y={800} r={120} rot={t * 50} />
      <OrbitView cx={480} cy={800} R={300} angle={angle} moonR={58} faceDir={faceDir} />
      <Arcs x={480} y={800} dir={angle} spread={30} color="#7CF3FF" count={3} maxR={240} start={0.4} />
      <Title words={t < lockAt ? ["PEHLE", "TEZ!"] : ["AB", "LOCK!"]} y={150} size={104} highlight={[1]} start={t < lockAt ? 0 : lockAt} />
      <Pill text="EARTH KI GRAVITY" x={90} y={330} color="#7CF3FF" start={Math.min(1.4, lockAt * 0.4)} />
      <Pill text="TIDAL LOCKING" x={110} y={1170} color={HIGHLIGHT} start={lockAt} />
      <Flash at={[lockAt]} color="#FFE9A8" strength={0.3} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: lockAt, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Dark side myth: the Sun circles around the moon, lighting the far side too; "DARK SIDE" gets crossed out.
const CmDark: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const xAt = Math.min(1.4, total * 0.35);
  const sa = (-150 + t * 70) * (Math.PI / 180);
  return (
    <AbsoluteFill>
      <Sky top="#0B1236" bottom={MOON_BOT} />
      <Stars seed={97} drift={2} />
      <GlowSun x={480 + 360 * Math.cos(sa)} y={760 + 360 * Math.sin(sa)} r={70} />
      <MoonGlobe id="cd" x={480} y={760} r={210} rot={180 + t * 10} />
      <div style={{ position: "absolute", left: 480 - 260, top: 760 - 260, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle at ${50 + 45 * Math.cos(sa)}% ${50 + 45 * Math.sin(sa)}%, rgba(255,240,190,0.35) 0%, rgba(0,0,0,0) 55%)` }} />
      <Pill text="DARK SIDE?" x={300} y={320} color="#FF6B6B" start={0.1} />
      <XMark x={470} y={365} size={110} at={xAt} />
      <Title words={["PEECHE", "WALI", "SIDE"]} y={150} size={84} highlight={[0]} />
      <Pill text="DHOOP MILTI HAI ☀" x={90} y={1140} color={HIGHLIGHT} start={xAt + 0.8} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: xAt, pose: "point", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Payoff: the moon nods and wobbles (libration); a meter jumps from 50% to 59%.
const CmWobble: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.max(2.0, total * 0.5);
  const shown = t < hit ? 50 : Math.min(59, Math.round(interpolate(t, [hit, hit + 0.7], [50, 59], { ...clamp, easing: EASE_SOFT })));
  return (
    <AbsoluteFill>
      <Sky top="#2A0E4A" bottom={MOON_BOT} />
      <Stars seed={98} drift={5} />
      <MoonGlobe id="cw" x={460} y={700} r={250} rot={9 * Math.sin(t * 2.6)} tilt={7 * Math.sin(t * 1.9)} face />
      <Title words={["THODA", "HILTA!"]} y={150} size={104} highlight={[1]} />
      <div style={{ position: "absolute", left: 160, top: 1010, width: 600, height: 54, borderRadius: 27, background: "rgba(255,255,255,0.15)", border: "4px solid #FFFFFF" }}>
        <div style={{ width: `${shown}%`, height: "100%", borderRadius: 24, background: t < hit ? "#9DB4FF" : HIGHLIGHT }} />
      </div>
      <div style={{ position: "absolute", left: 160, width: 600, top: 1070, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: t < hit ? "#C9D3F0" : HIGHLIGHT, textShadow: "0 0 24px #000" }}>{shown}%</div>
      <Badge x={790} y={440} text="59%!" color="#FF6B6B" at={hit + 0.3} r={110} />
      <Flash at={[hit]} color="#FFE9A8" strength={0.35} />
      <Sid x={870} y={1240} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 010: agar chaand gaayab ho jaaye =================
// Hook: full moon over the sea pops out of existence with a flash.
const CgHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const gone = 1.3;
  const s = t < gone ? 1 + 0.04 * Math.sin(t * 12) : Math.max(0, 1 - (t - gone) / 0.25);
  return (
    <AbsoluteFill>
      <Sky top="#141A4A" bottom="#05061A" />
      <Stars seed={101} drift={4} />
      {s > 0 ? <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "480px 620px" }}><MoonGlobe id="gh" x={480} y={620} r={200} rot={t * 20} /></div> : null}
      {t > gone ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={480} cy={620} r={200} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="20 18" opacity={0.6} /></svg> : null}
      <Ocean top={1000} storm={0.3} />
      <Flash at={[gone]} color="#FFFFFF" strength={0.7} />
      <Title words={["CHAAND"]} y={130} size={120} start={0} />
      <Title words={["GAAYAB?!"]} y={260} size={120} highlight={[0]} start={0.1} />
      <Badge x={790} y={880} text="KHATRA!" color="#FF6B6B" at={1.8} r={135} />
      <Sid x={860} y={1230} size={180} talking={talking} enter="none" keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: gone, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Night: the sky dims, only twinkling stars stay; an empty dashed ring where the moon was.
const CgNight: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const dim = interpolate(t, [0, total * 0.6], [0, 0.75], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#1C2560" bottom="#070A24" />
      <Moon x={760} y={420} />
      <AbsoluteFill style={{ background: "#000", opacity: dim }} />
      <Stars seed={102} count={140} drift={2} />
      <Ocean top={1060} color="#0E2D52" deep="#020812" speed={0.5} />
      <Title words={["ANDHERI", "RAAT"]} y={150} size={104} highlight={[0]} />
      <Pill text="BAS TAARE ✦" x={110} y={900} color="#9DB4FF" start={Math.min(1.6, total * 0.5)} />
      <Sid x={860} y={1230} size={180} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: Math.min(1.6, total * 0.5), pose: "point", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Tides: Earth with a water bulge that follows the orbiting moon.
const CgTide: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const angle = -40 + t * 45;
  return (
    <AbsoluteFill>
      <Sky top="#0C1E4A" bottom="#03081A" />
      <Stars seed={103} drift={2} />
      <TideBulge x={460} y={760} r={170} angle={angle} stretch={1} />
      <Planet id="gt" x={460} y={760} r={170} rot={t * 40} />
      <OrbitView cx={460} cy={760} R={350} angle={angle} moonR={56} showFace={false} />
      <Arcs x={460} y={760} dir={angle} spread={20} color="#7CF3FF" count={3} maxR={260} start={0.3} />
      <Title words={["JWAAR-BHAATA"]} y={150} size={96} highlight={[0]} />
      <Pill text="CHAAND KI GRAVITY" x={90} y={1110} color="#7CF3FF" start={Math.min(1.6, dur / 30 * 0.45)} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 2.2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Small tides: moon vs sun tide bars; the moon bar drops out, the sea calms down.
const CgSmall: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const out = Math.min(1.6, total * 0.3);
  return (
    <AbsoluteFill>
      <Sky top="#13204F" bottom="#04081A" />
      <GlowSun x={840} y={600} r={60} />
      <CompareBars x={170} y={980} h={480} items={[{ label: "CHAAND", value: 1, color: "#C9CED6", at: 0.1 }, { label: "SOORAJ", value: 0.5, color: "#FFC93C", at: 0.4 }]} bw={180} gap={120} />
      <XMark x={260} y={760} size={180} at={out} />
      <Ocean top={1120} storm={interpolate(t, [out, out + 1.2], [0.7, 0.05], clamp)} />
      <Title words={["SIRF", "AADHE!"]} y={150} size={104} highlight={[1]} start={0} />
      <Pill text="TIDES CHHOTE" x={480} y={430} color="#7CF3FF" start={out + 0.9} from="right" />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: out + 0.9, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: red alarm pulse, Earth shivers, DANGER badge.
const CgRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const pulse = 0.25 + 0.2 * Math.max(0, Math.sin(t * 7));
  return (
    <AbsoluteFill>
      <Sky top="#3A0A1E" bottom="#0A0208" />
      <AbsoluteFill style={{ background: "#FF2D55", opacity: pulse * 0.4 }} />
      <Stars seed={104} drift={6} />
      <Planet id="gr" x={460} y={760} r={230} rot={t * 30} tilt={23 + Math.sin(t * 9) * 5} />
      <Title words={["ASLI", "DANGER?"]} y={150} size={108} highlight={[1]} />
      <Badge x={800} y={480} text="RUKO!" color={HIGHLIGHT} at={0.4} r={105} />
      <Sid x={860} y={1230} size={190} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.2, pose: "point", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Animals: birds cross the moonlit sky, corals below release a pink spawning cloud.
const CgAnimals: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const coral = Math.max(1.6, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#1A2A66" bottom="#081030" />
      <Moon x={780} y={320} />
      <Birds y={520} n={7} speed={220} start={0} />
      <Ocean top={820} color="#155A8A" deep="#031424" speed={0.6} />
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 40 + i * 105, top: 1160 - (i % 2) * 30, width: 80, height: 90, borderRadius: "40px 40px 10px 10px", background: ["#FF6B9A", "#FF9F1C", "#BF5AF2"][i % 3], opacity: 0.9, transform: `scaleY(${1 + 0.05 * Math.sin(t * 3 + i)})` }} />)}
      {t > coral ? <Dust count={40} seed={105} color="#FFB3D1" /> : null}
      <Pill text="PANCHHI" x={90} y={330} color="#9DB4FF" start={0.3} />
      <Pill text="CORALS" x={90} y={1010} color="#FF6B9A" start={coral} />
      <Title words={["CHAAND", "SE", "TIME"]} y={150} size={92} highlight={[0]} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: coral, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Tilt: Earth leans 23.4 deg on a dashed axis; the moon circles calmly, holding it steady.
const CgTilt: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const tilt = 23.4 * prog(t, 0.2, 0.9, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#0E1A4A" bottom="#050716" />
      <Stars seed={106} drift={2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={460 - 330 * Math.sin((tilt * Math.PI) / 180)} y1={760 - 330 * Math.cos((tilt * Math.PI) / 180)} x2={460 + 330 * Math.sin((tilt * Math.PI) / 180)} y2={760 + 330 * Math.cos((tilt * Math.PI) / 180)} stroke={HIGHLIGHT} strokeWidth={8} strokeDasharray="22 14" />
      </svg>
      <Planet id="gl" x={460} y={760} r={220} rot={t * 35} tilt={tilt} />
      <OrbitView cx={460} cy={760} R={360} angle={t * 50} moonR={44} showFace={false} />
      <Title words={["23.4°", "JHUKI"]} y={150} size={104} highlight={[0]} />
      <Pill text="CHAAND = STEADY" x={110} y={1170} color="#7CF3FF" start={Math.min(1.8, total * 0.5)} />
      <Sid x={870} y={1240} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: Math.min(1.8, total * 0.5), pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: no moon (crossed out) and Earth's tilt swings wildly; seasons icons flip.
const CgWobble: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.max(1.8, total * 0.45);
  const amp = interpolate(t, [0.3, hit], [3, 40], { ...clamp, easing: EASE_IN });
  const tilt = 23.4 + amp * Math.sin(t * 3.2);
  return (
    <AbsoluteFill style={{ transform: `translateX(${t > hit && t < hit + 0.4 ? Math.sin(t * 80) * 12 : 0}px)` }}>
      <Sky top="#2A0E3E" bottom="#07030F" />
      <Stars seed={107} drift={5} />
      <Planet id="gw" x={460} y={760} r={230} rot={t * 40} tilt={tilt} poleGlow={t > hit ? 0.8 : 0} />
      <MoonGlobe id="gwm" x={840} y={420} r={70} />
      <XMark x={840} y={420} size={160} at={0.2} />
      <Title words={["DAGMAG!"]} y={150} size={120} highlight={[0]} />
      <Pill text="☀ ❄ MAUSAM ULTA-PULTA" x={70} y={1160} color="#FF6B6B" start={hit} />
      <Flash at={[hit]} color="#FFB3B3" strength={0.35} />
      <Sid x={870} y={1240} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 011: space mein awaaz kyun nahi =================
const SA_TOP = "#120E3A", SA_BOT = "#03040F";

// Hook: a silent explosion already mid-burst on frame 1 (mute badge), a black hole hums with notes on the right.
const SaHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={SA_TOP} bottom={SA_BOT} />
      <Stars seed={111} drift={5} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "460px 700px" }}>
        <Burst x={360} y={700} r={260} at={-0.5} dur={2.6} />
        <Burst x={330} y={720} r={230} at={1.4} dur={2.6} colors={["#FFC46B", "#FF3B30"]} />
        <Burst x={400} y={680} r={220} at={3.2} dur={2.4} colors={["#9DE7FF", "#5E5CE6"]} />
        <BlackHole id="sah" x={730} y={1000} r={55} spin={1.2} />
        <Notes x={730} y={940} n={4} start={1.2} size={60} spread={180} rise={220} />
      </AbsoluteFill>
      <Title words={["DHAMAKA"]} y={130} size={118} start={0} />
      <Title words={["KHAMOSH?!"]} y={260} size={118} highlight={[0]} start={0.1} />
      <Badge x={360} y={700} text="MUTE" color="#FF6B6B" at={0.5} r={110} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Sound = a push: a speaker pumps and a compression wave runs through air particles.
const SaPush: React.FC<SceneProps> = ({ dur, talking }) => {
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top="#1B2A6B" bottom="#0A0F2E" />
      <Speaker x={170} y={720} s={0.9} />
      <ParticleWave x={290} y={560} w={600} h={330} start={0.3} />
      <Title words={["AAWAAZ", "=", "DHAKKA"]} y={150} size={100} highlight={[2]} />
      <Pill text="HAWA KE KAN →" x={300} y={960} color="#7CF3FF" start={Math.min(1.6, total * 0.45)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: Math.min(1.6, total * 0.45), pose: "point", face: "smile" }]} />
      <Dust count={16} seed={111} />
    </AbsoluteFill>
  );
};

// The push reaches an ear (head profile); then the air empties and the wave dies.
const SaEar: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const cut = Math.max(1.5, total * 0.4);
  const empty = prog(t, cut, 0.6, EASE_SOFT);
  const hx = 760, hy = 700, hs = 0.8;
  return (
    <AbsoluteFill>
      <Sky top="#14315E" bottom="#071226" />
      <ParticleWave x={90} y={560} w={500} h={300} cols={13} empty={empty} drift={empty > 0 ? 1 : 0} />
      <HeadProfile x={hx} y={hy} s={hs} earGlow={t < cut ? 0.4 + 0.4 * Math.abs(Math.sin(t * 6)) : 0} />
      <Title words={["VIBRATION"]} y={150} size={108} highlight={[0]} />
      <Title words={["KAAN", "TAK"]} y={280} size={80} start={0.3} />
      <Pill text="HAWA NAHI = AWAAZ NAHI" x={90} y={1010} color="#FF6B6B" start={cut} />
      <XMark x={340} y={710} size={200} at={cut + 0.3} />
      <Sid x={190} y={1195} size={160} talking={talking} flip keys={[{ at: 0, pose: "think", face: "think" }, { at: cut, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Vacuum: in black space the speaker pumps but there are no particles; an astronaut floats by.
const SaVacuum: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top="#05061A" bottom="#000000" />
      <Stars seed={112} count={120} drift={3} />
      <Speaker x={200} y={700} s={0.8} color="#FF6B6B" />
      <ParticleWave x={320} y={590} w={520} h={240} cols={11} rows={5} empty={0.94} start={0.2} color="#FFFFFF" />
      <Astronaut x={interpolate(t, [0, total], [980, 620])} y={430} s={1.1} rot={-15 + t * 6} />
      <Title words={["VACUUM"]} y={150} size={120} highlight={[0]} />
      <Badge x={600} y={1000} text="0 KAN" color={HIGHLIGHT} at={Math.min(1.6, total * 0.45)} r={110} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: Math.min(1.6, total * 0.45), pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: the black hole pulses, notes swirl out.
const SaRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = 1 + 0.06 * Math.sin(t * 5);
  return (
    <AbsoluteFill>
      <Sky top="#2A0A3E" bottom="#07020F" />
      <Stars seed={113} drift={6} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 720px" }}>
        <BlackHole id="sar" x={460} y={720} r={130} spin={1.5} />
      </AbsoluteFill>
      <Notes x={460} y={640} n={6} size={80} spread={420} rise={300} />
      <Title words={["GAANE", "WALA"]} y={130} size={104} />
      <Title words={["BLACK", "HOLE?"]} y={250} size={104} highlight={[0, 1]} start={0.2} />
      <Badge x={790} y={1000} text="RUKO!" color={HIGHLIGHT} at={0.4} r={100} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.2, pose: "point", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Radio: two astronauts above Earth talk with radio waves.
const SaRadio: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top={SA_TOP} bottom={SA_BOT} />
      <Stars seed={114} drift={2} />
      <Planet id="sap" x={460} y={1500} r={560} rot={t * 8} />
      <Astronaut x={210} y={640} s={1.2} rot={-12} />
      <Astronaut x={720} y={700} s={1.2} rot={14} tint="#FFE7C2" />
      <Arcs x={250} y={600} dir={0} spread={60} color="#34F5C5" start={0.3} maxR={380} />
      <Arcs x={680} y={660} dir={180} spread={60} color="#FFD60A" start={Math.min(1.8, total * 0.5)} maxR={380} />
      <Title words={["RADIO", "✓"]} y={150} size={120} highlight={[0]} />
      <Pill text="HAWA KI ZAROORAT NAHI" x={110} y={350} color="#34F5C5" start={Math.min(1.8, total * 0.5)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: Math.min(1.8, total * 0.5), pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Perseus: camera pushes into a glowing gas cloud with a black hole at the heart.
const SaGas: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const cam = interpolate(t, [0, total], [0.75, 1.1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#1A0B3A" bottom="#05020F" />
      <Stars seed={115} count={130} drift={2} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "460px 740px" }}>
        <GasRipples id="sag" x={460} y={740} r={360} speed={0.35} strength={0.5} />
        <BlackHole id="sagb" x={460} y={740} r={60} spin={1.2} />
      </AbsoluteFill>
      <Title words={["PERSEUS"]} y={130} size={112} highlight={[0]} />
      <Title words={["CLUSTER"]} y={250} size={88} start={0.2} />
      <Pill text="GARAM GAS ~" x={110} y={1130} color="#C084FC" start={Math.min(1.8, total * 0.5)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: Math.min(1.8, total * 0.5), pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Payoff: strong ripples, the counter climbs to 57 octaves, notes burst out as NASA "turns it up".
const SaSing: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.2, total * 0.3);
  const up = Math.max(hit + 1.5, total * 0.65);
  return (
    <AbsoluteFill style={{ transform: `translateX(${t > hit && t < hit + 0.35 ? Math.sin(t * 80) * 10 : 0}px)` }}>
      <Sky top="#2A0B4A" bottom="#06020F" />
      <Stars seed={116} drift={4} />
      <GasRipples id="sas" x={460} y={760} r={380} speed={0.8} strength={1} color="#F472B6" />
      <BlackHole id="sasb" x={460} y={760} r={70} spin={2} />
      <Notes x={460} y={700} n={7} size={84} spread={520} rise={360} start={up} />
      <Title words={["LEHREIN!"]} y={130} size={112} highlight={[0]} />
      <Counter x={470} y={1010} to={57} start={hit} dur={1.0} suffix=" OCTAVE NEECHE" size={64} />
      <Pill text="NASA: UPAR KARKE SUNAYA ♪" x={70} y={1150} color={HIGHLIGHT} start={up} />
      <Flash at={[hit]} color="#FFB3E6" strength={0.35} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: hit, pose: "shock", face: "shock" }, { at: up, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 012: Earth ke aar-paar surang =================
const EC = { x: 440, y: 760, r: 290 };
// position along the tunnel for phase ph (0 = top mouth, PI/2 = centre, PI = bottom mouth): simple harmonic motion
const tunnelY = (ph: number) => EC.y - EC.r * Math.cos(ph);

// Hook: Earth cut open, a jumper already falling through the tunnel, "? MIN" timer.
const EsHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const ph = 0.6 + t * 0.9;
  return (
    <AbsoluteFill>
      <Sky top="#0E1A4A" bottom="#03081A" />
      <Stars seed={121} drift={5} />
      <EarthCut id="esh" x={EC.x} y={EC.y} r={EC.r} />
      <Astronaut x={EC.x} y={tunnelY(ph)} s={0.55} rot={180 + Math.sin(t * 3) * 20} />
      <Title words={["AAR-PAAR"]} y={130} size={118} highlight={[0]} start={0} />
      <Title words={["KOODO?!"]} y={260} size={110} start={0.1} />
      <Badge x={800} y={560} text="? MIN" color="#FF6B6B" at={0.4} r={105} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.5, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// The tunnel draws itself through the centre, with a 12,700 km measuring arrow.
const EsTunnel: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = prog(t, 0.2, Math.min(1.6, total * 0.45), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top="#0C1E4A" bottom="#03081A" />
      <Stars seed={122} drift={2} />
      <EarthCut id="est" x={EC.x} y={EC.y} r={EC.r} tunnel={k} labels />
      <Arrow x1={EC.x - EC.r - 70} y1={EC.y} x2={EC.x - EC.r - 70} y2={EC.y - EC.r} start={0.2 + Math.min(1.6, total * 0.45)} color={HIGHLIGHT} width={10} />
      <Arrow x1={EC.x - EC.r - 70} y1={EC.y} x2={EC.x - EC.r - 70} y2={EC.y + EC.r} start={0.2 + Math.min(1.6, total * 0.45)} color={HIGHLIGHT} width={10} />
      <Title words={["SEEDHI", "SURANG"]} y={150} size={104} highlight={[1]} />
      <Pill text="≈ 12,700 KM" x={110} y={1110} color={HIGHLIGHT} start={Math.min(1.8, total * 0.5)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: Math.min(1.8, total * 0.5), pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Reality check: the deepest hole (12 km) next to Earth's width; the Kola bar is a sliver.
const EsKola: React.FC<SceneProps> = ({ dur, talking }) => {
  const total = dur / 30;
  const at2 = Math.min(1.6, total * 0.4);
  return (
    <AbsoluteFill>
      <Sky top="#2A1E5A" bottom="#0B0F33" />
      <Title words={["SIRF", "12 KM!"]} y={150} size={112} highlight={[1]} />
      <CompareBars x={130} y={1000} h={600} bw={240} gap={140} items={[{ label: "Earth ≈12,700 KM", value: 1, color: "#3FA9FF", at: 0.2 }, { label: "KOLA 12 KM", value: 0.012, color: "#FF6B6B", at: at2 }]} />
      <Badge x={630} y={880} text="!!" color="#FF6B6B" at={at2 + 0.5} r={70} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2 + 0.5, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// The jump: the jumper bounces on the top mouth and dives in.
const EsJump: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const go = Math.max(1.6, total * 0.6);
  const ty = EC.y - EC.r - 70;
  const y = t < go ? ty - Math.abs(Math.sin(t * 4)) * 50 : ty + (t - go) * (t - go) * 500;
  return (
    <AbsoluteFill>
      <Sky top="#14244E" bottom="#050A1E" />
      <Stars seed={123} drift={2} />
      <EarthCut id="esj" x={EC.x} y={EC.y} r={EC.r} />
      <Astronaut x={EC.x} y={y} s={0.6} rot={t < go ? 0 : 180} />
      <Title words={["KOOD", "GAYE!"]} y={150} size={112} highlight={[0]} />
      <Pill text="HAWA NAHI ✓" x={90} y={1110} color="#7CF3FF" start={0.6} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: go, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: zoom into the glowing centre with a big question mark.
const EsRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#3A0A1E" bottom="#0A0208" />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${EC.x}px ${EC.y}px` }}>
        <EarthCut id="esr" x={EC.x} y={EC.y} r={EC.r} coreGlow={1} />
      </AbsoluteFill>
      <Badge x={EC.x} y={EC.y} text="?" color={HIGHLIGHT} at={0.3} r={140} />
      <Title words={["BEECH", "MEIN?"]} y={150} size={112} highlight={[1]} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Falling: top -> centre, speeding up; speedometer climbs; "GRAVITY = 0" at the centre.
const EsFall: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = prog(t, 0.1, total * 0.6, (x) => x);
  const ph = (k * Math.PI) / 2;
  const centre = 0.1 + total * 0.6;
  return (
    <AbsoluteFill>
      <Sky top="#0C1E4A" bottom="#03081A" />
      <Stars seed={124} drift={2} />
      <EarthCut id="esf" x={EC.x} y={EC.y} r={EC.r} />
      {t < centre ? <Arrow x1={EC.x + 90} y1={tunnelY(ph) - 40} x2={EC.x + 90} y2={tunnelY(ph) + 80 * (1 - k) + 10} color="#FF6B6B" width={12} /> : null}
      <Astronaut x={EC.x} y={tunnelY(ph)} s={0.55} rot={180} />
      <Speedometer x={790} y={520} r={110} value={Math.sin(ph)} text="TEZ!" unit="" />
      <Title words={["SPEED", "BADHI"]} y={150} size={104} highlight={[0]} />
      <Pill text="CENTER: GRAVITY = 0" x={90} y={1110} color={HIGHLIGHT} start={centre} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: centre, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Coasting out: centre -> bottom mouth, slowing down; arrives exactly at the other end.
const EsSlow: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = prog(t, 0.2, total * 0.65, (x) => x);
  const ph = Math.PI / 2 + (k * Math.PI) / 2;
  const arrive = 0.2 + total * 0.65;
  return (
    <AbsoluteFill>
      <Sky top="#14244E" bottom="#050A1E" />
      <Stars seed={125} drift={2} />
      <EarthCut id="ess" x={EC.x} y={EC.y} r={EC.r} />
      <Astronaut x={EC.x} y={tunnelY(ph)} s={0.55} rot={t < arrive ? 180 : 0} />
      <Speedometer x={790} y={520} r={110} value={Math.sin(ph)} text="DHEEMA" unit="" color="#34F5C5" />
      <Title words={["RUKOGE", "NAHI!"]} y={150} size={104} highlight={[1]} />
      <Badge x={EC.x + 230} y={EC.y + EC.r + 30} text="PAHUNCHE!" color="#34F5C5" at={arrive} r={100} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: arrive, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: 42 MIN is crossed out, 38 MIN slams in, then the jumper swings back and forth forever.
const EsPayoff: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.4, total * 0.3);
  const swing = hit + 0.9;
  const ph = t < swing ? 0 : (t - swing) * 2.4;
  return (
    <AbsoluteFill style={{ transform: `translateX(${t > hit && t < hit + 0.35 ? Math.sin(t * 80) * 10 : 0}px)` }}>
      <Sky top="#2A0E3E" bottom="#07030F" />
      <Stars seed={126} drift={4} />
      <EarthCut id="esp" x={EC.x} y={EC.y} r={EC.r} coreGlow={t > hit ? 0.8 : 0} />
      <Astronaut x={EC.x} y={tunnelY(ph)} s={0.55} rot={180} />
      <div style={{ position: "absolute", left: 60, top: 200, width: 400, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#FFFFFF", opacity: 0.85 }}>42 MIN</div>
      <XMark x={260} y={260} size={150} at={hit - 0.3} />
      <Counter x={690} y={200} from={42} to={38} start={hit} dur={0.6} suffix=" MIN" size={110} />
      <Pill text="AAGE-PEECHE, HAMESHA ↕" x={90} y={1130} color="#FF6B6B" start={swing} />
      <Flash at={[hit]} color="#FFE29A" strength={0.4} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: hit, pose: "shock", face: "shock" }, { at: swing, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 013: Venus, din saal se lamba =================
const VN = { ocean: "#E8B96A", land: "#C98A3E", halo: "#FFD38A" };
const Venus: React.FC<{ id: string; x: number; y: number; r: number; rot: number }> = (p) => <Planet {...p} ocean={VN.ocean} land={VN.land} halo={VN.halo} />;

// Hook: giant Venus turning, SAAL ring races to full while the DIN ring crawls behind.
const VnHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#3A1A0E" bottom="#0B0610" />
      <Stars seed={131} drift={5} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "460px 700px" }}>
        <GlowSun x={170} y={430} r={80} />
        <Venus id="vnh" x={500} y={720} r={250} rot={-t * 12} />
      </AbsoluteFill>
      <Title words={["EK", "DIN"]} y={130} size={112} highlight={[1]} start={0} />
      <Title words={["SAAL", "SE", "LAMBA?!"]} y={255} size={100} start={0.1} />
      <DayClock x={220} y={1080} r={95} fill={(t * 0.6) % 1.05} text="SAAL" color="#34F5C5" />
      <DayClock x={520} y={1080} r={95} fill={Math.min(1, t * 0.35) * 0.93} text="DIN" color={HIGHLIGHT} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Day = one spin: Earth turns fast with a spin arrow and a noon marker.
const VnSpin: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top="#0E1A4A" bottom="#03081A" />
      <Stars seed={132} drift={3} />
      <Planet id="vns" x={460} y={720} r={260} rot={t * 90} marker={{ lon: 78, lat: 21, color: "#FF9F1C" }} />
      <SpinArrow x={460} y={720} r={330} start={0.3} />
      <Title words={["DIN", "="]} y={130} size={112} highlight={[0]} />
      <Title words={["EK", "BAAR", "GHOOMNA"]} y={255} size={90} start={0.2} />
      <Pill text="1 GHOOMNA = 1 DIN" x={140} y={1110} color={HIGHLIGHT} start={Math.min(1.8, total * 0.5)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: Math.min(1.8, total * 0.5), pose: "think", face: "think" }]} />
      <Dust count={14} seed={132} />
    </AbsoluteFill>
  );
};

// Year = one trip round the Sun.
const VnOrbit: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top="#14103A" bottom="#03040F" />
      <Stars seed={133} drift={2} />
      <GlowSun x={460} y={740} r={90} />
      <SunOrbit cx={460} cy={740} R={360} angle={-90 + (t / total) * 360} color="#3FA9FF" ring="#9DB4FF" label="EARTH" />
      <Title words={["SAAL", "="]} y={130} size={112} highlight={[0]} />
      <Title words={["SOORAJ", "KA", "CHAKKAR"]} y={255} size={88} start={0.2} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: total * 0.5, pose: "lookUp", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Earth: 24 hours ring spins round and round while the 365 days ring fills once.
const VnEarth: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(2, total * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#0C2A5A" bottom="#03081A" />
      <Stars seed={134} drift={2} />
      <Planet id="vne" x={460} y={620} r={170} rot={t * 120} />
      <DayClock x={250} y={1000} r={110} fill={(t * 1.2) % 1} text="24" sub="GHANTE" color="#34F5C5" />
      <DayClock x={640} y={1000} r={110} fill={prog(t, at2, Math.max(0.8, total - at2 - 0.3), EASE_SOFT)} text="365" sub="DIN" color={HIGHLIGHT} />
      <Title words={["EARTH"]} y={150} size={118} highlight={[0]} />
      <Pill text="DIN ✓  SAAL ✓" x={290} y={330} color="#3FA9FF" start={at2} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: a dark mystery planet pulses with a "?" badge.
const VnRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = 1 + 0.05 * Math.sin(t * 5);
  return (
    <AbsoluteFill>
      <Sky top="#2A0A3E" bottom="#07020F" />
      <Stars seed={135} drift={6} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 720px", filter: "brightness(0.35)" }}>
        <Venus id="vnr" x={460} y={720} r={230} rot={-t * 20} />
      </AbsoluteFill>
      <Badge x={460} y={720} text="?" color={HIGHLIGHT} at={0.2} r={130} textScale={1.1} />
      <Title words={["ULTA"]} y={130} size={118} highlight={[0]} />
      <Title words={["TWIST", "AANE", "WALA!"]} y={260} size={92} start={0.2} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Venus revealed: it zips round the Sun; the 225-day ring fills with each lap.
const VnVenus: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const lap = prog(t, 0.6, Math.max(1, total - 1), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top="#3A1A0E" bottom="#0B0610" />
      <Stars seed={136} drift={2} />
      <GlowSun x={460} y={700} r={80} />
      <SunOrbit cx={460} cy={700} R={330} angle={-90 + lap * 360} color={VN.ocean} label="VENUS" />
      <DayClock x={300} y={1090} r={95} fill={lap} text="225" sub="DIN" color="#34F5C5" />
      <Title words={["VENUS"]} y={130} size={118} highlight={[0]} start={0} />
      <Title words={["(SHUKRA)"]} y={260} size={80} start={0.25} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "cheer", face: "laugh" }, { at: 1.2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Spin race: SAAL bar 225 vs DIN bar 243, DIN tops it.
const VnSlow: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.5, total * 0.35);
  return (
    <AbsoluteFill>
      <Sky top="#3A1A0E" bottom="#0B0610" />
      <Stars seed={137} drift={2} />
      <Venus id="vnsl" x={820} y={480} r={85} rot={-t * 4} />
      <SpinArrow x={820} y={480} r={112} ccw start={0.2} color={HIGHLIGHT} />
      <CompareBars x={110} y={1040} h={480} bw={230} gap={130} items={[{ label: "SAAL 225", value: 225 / 243, color: "#34F5C5", at: 0.2 }, { label: "DIN 243", value: 1, color: HIGHLIGHT, at: at2 }]} />
      <Title words={["243", "DIN!"]} y={130} size={118} highlight={[0]} />
      <Pill text="DIN > SAAL!" x={280} y={290} color="#FF6B6B" start={at2 + 0.7} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: at2 + 0.7, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: on Venus ground the Sun rises in the WEST (left) — compass labels, flash, Sid shocked then cheering.
const VnPayoff: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.0, total * 0.3);
  const sunY = interpolate(t, [0.2, total], [1230, 860], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill style={{ transform: `translateX(${t > hit && t < hit + 0.35 ? Math.sin(t * 80) * 10 : 0}px)` }}>
      <Sky top="#1A0A2E" bottom={mix("#3A1430", "#FF8A3D", prog(t, 0.3, total * 0.7, EASE_SOFT))} />
      <GlowSun x={220} y={sunY} r={90} />
      <Mountain x={640} base={1110} w={600} h={240} flag={false} color="#8A4A22" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><rect x={0} y={1100} width={1080} height={820} fill="#6E3A1C" /></svg>
      <Arrow x1={400} y1={1060} x2={400} y2={760} start={0.5} color="#FFFFFF" width={12} />
      <Title words={["SOORAJ", "ULTA", "UGTA!"]} y={130} size={100} highlight={[1]} start={0.1} />
      <Pill text="← PASHCHIM" x={70} y={1140} color={HIGHLIGHT} start={hit} />
      <Pill text="POORAB →" x={440} y={1140} color="#3FA9FF" start={hit + 0.6} from="right" />
      <Flash at={[hit]} color="#FFE29A" strength={0.35} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: hit, pose: "shock", face: "shock" }, { at: hit + 1.4, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 014: Samundar ki sabse gehri jagah =================
const SEA = { top: 380, floor: 700, bottom: 1150 };
const kmY = (km: number) => SEA.top + ((SEA.bottom - SEA.top) * km) / 11;
// A little sub with a headlight cone.
const Sub: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) scale(${s})`}>
        <polygon points="40,10 260,120 260,-40" fill="#FFF6C8" opacity={0.18} transform="rotate(60)" />
        <ellipse cx={0} cy={0} rx={70} ry={38} fill={HIGHLIGHT} stroke="#FFFFFF" strokeWidth={4} />
        <rect x={-20} y={-62} width={40} height={30} rx={8} fill={HIGHLIGHT} stroke="#FFFFFF" strokeWidth={4} />
        <circle cx={28} cy={0} r={14} fill="#7CF3FF" stroke="#FFFFFF" strokeWidth={4} />
        <path d={`M -70 0 L -95 ${-18 + Math.sin(t * 20) * 6} L -95 ${18 - Math.sin(t * 20) * 6} Z`} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

// Hook: a sub plunges into the trench, depth counter flying up, "?" at the bottom.
const DpHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const y = interpolate(t, [0, 3.2], [kmY(1.5), kmY(10)], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top="#5FB4FF" bottom="#2A6FD0" />
      <Seafloor id="dph" top={SEA.top} floor={SEA.floor} bottom={SEA.bottom} light={0.25} />
      <Sub x={460} y={y} s={0.7} />
      <Badge x={460} y={SEA.bottom + 60} text="?" color="#FF6B6B" at={0.6} r={90} textScale={1.1} />
      <Counter x={250} y={500} to={11} start={0} dur={1.2} suffix=" KM ↓" size={84} />
      <Title words={["SABSE", "GEHRI"]} y={130} size={112} highlight={[1]} start={0} />
      <Title words={["JAGAH", "MEIN?!"]} y={255} size={100} start={0.1} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// The trench draws itself; labels Mariana and Challenger Deep pop in.
const DpTrench: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(2, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#5FB4FF" bottom="#2A6FD0" />
      <Ship x={760} y={SEA.top - 20} s={0.6} rock={Math.sin(t * 2) * 3} />
      <Seafloor id="dpt" top={SEA.top} floor={SEA.floor} bottom={SEA.bottom} reveal={prog(t, 0.1, 1.2, EASE_SOFT)} />
      <Pill text="MARIANA TRENCH" x={90} y={760} color="#3FA9FF" start={0.6} />
      <Arrow x1={240} y1={1120} x2={420} y2={SEA.bottom - 10} start={at2} color={HIGHLIGHT} width={12} />
      <Pill text="CHALLENGER DEEP" x={60} y={1180} color={HIGHLIGHT} start={at2} />
      <Title words={["PACIFIC", "OCEAN"]} y={150} size={104} highlight={[0]} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Everest rises inside the trench and still ends ~2 km under the surface.
const DpEverest: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.6, total * 0.35);
  const grow = prog(t, at2 - 0.6, 1.2, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top="#5FB4FF" bottom="#2A6FD0" />
      <Seafloor id="dpe" top={SEA.top} floor={SEA.floor} bottom={SEA.bottom} light={0.2} />
      <Mountain x={460} base={SEA.bottom} w={420} h={kmY(11) - kmY(2.1)} grow={grow} />
      <DepthRuler x={90} y0={SEA.top} y1={SEA.bottom} maxKm={11} step={2} at={11} />
      <Arrow x1={600} y1={kmY(2.1)} x2={600} y2={SEA.top + 10} start={at2 + 0.6} color="#FF6B6B" width={10} />
      <Pill text="2 KM PAANI ↑" x={630} y={kmY(1.1) - 40} color="#FF6B6B" start={at2 + 0.7} from="right" />
      <Counter x={540} y={110} to={11} start={0.1} dur={0.8} suffix=" KM!" size={110} />
      <Title words={["EVEREST", "DOOBA"]} y={250} size={84} highlight={[0]} start={at2} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2 + 0.9, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Darkness: the camera sinks, light fades, only the sub's lamp remains.
const DpDark: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const dark = prog(t, 0.3, Math.max(1, total * 0.6), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Seafloor id="dpd" top={SEA.top - 260} floor={SEA.floor} bottom={SEA.bottom} light={0.12} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dark * 0.45 }} />
      <Sub x={interpolate(t, [0, total], [300, 520])} y={kmY(4)} s={0.75} />
      <Dust count={18} seed={141} />
      <Title words={["GHUP"]} y={130} size={118} start={0} />
      <Title words={["ANDHERA"]} y={255} size={110} highlight={[0]} start={0.15} />
      <Pill text="ROSHNI SIRF 1 KM TAK" x={60} y={1150} color="#7CF3FF" start={Math.min(1.8, total * 0.45)} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: zoom into the trench bottom, pulsing "?".
const DpRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.5], [1, 1.35], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `460px ${SEA.bottom}px` }}>
        <Seafloor id="dpr" top={SEA.top} floor={SEA.floor} bottom={SEA.bottom} light={0.1} />
      </AbsoluteFill>
      <Badge x={460} y={SEA.bottom - 60} text="?" color={HIGHLIGHT} at={0.2} r={100 + 8 * Math.sin(t * 6)} />
      <Title words={["SABSE", "NEECHE..."]} y={130} size={100} />
      <Title words={["KYA", "MILA?"]} y={250} size={110} highlight={[1]} start={0.2} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.2, pose: "point", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Pressure: arrows squeeze in on the sub from all sides; 1000x counter.
const DpPressure: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.2, total * 0.3);
  const sq = 1 - 0.06 * prog(t, at2, 0.6) * (1 + Math.sin(t * 10) * 0.3);
  const c = { x: 460, y: 720 };
  return (
    <AbsoluteFill>
      <Sky top="#061A3A" bottom="#01040C" />
      <Dust count={20} seed={142} />
      <AbsoluteFill style={{ transform: `scale(${sq}, ${2 - sq})`, transformOrigin: `${c.x}px ${c.y}px` }}>
        <Sub x={c.x} y={c.y} s={1.3} />
      </AbsoluteFill>
      {[[c.x - 380, c.y], [c.x + 380, c.y], [c.x, c.y - 330], [c.x, c.y + 330]].map(([x, y], i) => (
        <Arrow key={i} x1={x} y1={y} x2={c.x + (x - c.x) * 0.45} y2={c.y + (y - c.y) * 0.45} start={0.2 + i * 0.12} color="#FF6B6B" width={16} />
      ))}
      <Title words={["PRESSURE"]} y={130} size={112} highlight={[0]} />
      <Counter x={460} y={1100} to={1000} start={0.3} dur={0.7} suffix="x+" size={110} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: at2 + 1, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Life: a pale snailfish glides across the dark; depth marker at 8.3 km.
const DpFish: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.8, total * 0.4);
  return (
    <AbsoluteFill>
      <Sky top="#04142E" bottom="#01040C" />
      <Dust count={24} seed={143} />
      <DepthRuler x={90} y0={SEA.top} y1={SEA.bottom} maxKm={10} step={2} at={8.3} />
      <Fish x={interpolate(t, [0, total], [980, 420])} y={kmY(7.5)} s={1.6} flip ghost glow />
      <Fish x={interpolate(t, [0, total], [1100, 700])} y={kmY(5)} s={0.8} flip ghost color="#C9D7FF" />
      <Title words={["ZINDAGI", "HAI!"]} y={130} size={112} highlight={[0]} />
      <Pill text="SNAILFISH · 8.3 KM" x={230} y={1150} color="#FFB3C7" start={at2} />
      <Sid x={870} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "cheer", face: "laugh" }, { at: at2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Payoff: a plastic bag drifts down to the trench floor; flash, ~11 KM badge, Sid shocked.
const DpBag: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(2.4, total * 0.35);
  const sink = prog(t, 0, hit, EASE_SOFT);
  return (
    <AbsoluteFill style={{ transform: `translateX(${t > hit && t < hit + 0.35 ? Math.sin(t * 80) * 10 : 0}px)` }}>
      <Seafloor id="dpb" top={SEA.top - 200} floor={SEA.floor} bottom={SEA.bottom} light={0.1} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 0.35 }} />
      <PlasticBag x={460} y={620} s={1.3} sink={sink} fall={SEA.bottom - 700} />
      <Pill text="~11 KM NEECHE" x={480} y={790} color="#FF6B6B" start={hit} from="right" />
      <Title words={["PLASTIC", "BAG!"]} y={130} size={112} highlight={[1]} start={hit - 0.4} />
      <Pill text="HUMARA KACHRA 😬" x={150} y={1190} color="#FF6B6B" start={hit + 1.2} />
      <Flash at={[hit]} color="#FFFFFF" strength={0.35} />
      <Sid x={870} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: hit, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 015: bijli sooraj se 5 guna garam =================
const BJ_TOP = "#141A33", BJ_BOT = "#05070F", GROUND = 1290;
const Ground: React.FC<{ color?: string }> = ({ color = "#1B2A22" }) => <div style={{ position: "absolute", left: 0, right: 0, top: GROUND, bottom: 0, background: color }} />;
const Shake: React.FC<{ at: number[]; children: React.ReactNode }> = ({ at, children }) => {
  const t = useT();
  const k = at.some((a) => t > a && t < a + 0.35) ? Math.sin(t * 90) * 12 : 0;
  return <AbsoluteFill style={{ transform: `translate(${k}px, ${k * 0.5}px)` }}>{children}</AbsoluteFill>;
};
const BigNum: React.FC<{ x: number; y: number; to: number; start: number; dur?: number; suffix?: string; size?: number; color?: string }> = ({ x, y, to, start, dur = 1, suffix = "", size = 110, color = HIGHLIGHT }) => {
  const t = useT();
  if (t < start) return null;
  const v = Math.round((to * prog(t, start, dur, EASE_SOFT)) / 100) * 100;
  return <div style={{ position: "absolute", left: x - 300, width: 600, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, color, textShadow: "0 0 30px #000, 0 8px 0 rgba(0,0,0,0.4)" }}>{v.toLocaleString("en-US")}{suffix}</div>;
};

// Hook: a bolt cracks down at frame 1; sun-vs-bijli bars shoot up (5x).
const BjHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.05, 1.5]}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Sky top={BJ_TOP} bottom={BJ_BOT} />
        <StormCloud id="bh" y={470} glow={t < 0.6 || (t > 1.5 && t < 2) ? 0.8 : 0.15} />
        <Ground />
        <Bolt x1={260} y1={450} x2={240} y2={GROUND} at={0} seed={3} hold />
        <Bolt x1={700} y1={450} x2={760} y2={GROUND - 200} at={1.5} seed={8} width={9} />
      </AbsoluteFill>
      <Flash at={[0, 1.5]} strength={0.45} />
      <CompareBars x={430} y={1180} h={560} bw={130} gap={50} items={[{ label: "SOORAJ", value: 0.2, color: "#FF9F0A", at: 0.3 }, { label: "BIJLI", value: 1, color: "#FFE45C", at: 0.7 }]} />
      <Badge x={680} y={560} text="5x" color="#FF6B6B" at={1.1} r={80} textScale={0.55} />
      <Title words={["SOORAJ", "SE"]} y={140} size={96} start={0} />
      <Title words={["5", "GUNA", "GARAM!"]} y={260} size={110} highlight={[0, 1]} start={0.08} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.8, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Inside the storm cloud: + and − charges jostle; "2 THEORIES" badge pops.
const BjTheory: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.8, total * 0.5);
  const z = interpolate(t, [0, total], [1, 1.12], clamp);
  return (
    <AbsoluteFill>
      <Sky top={BJ_TOP} bottom={BJ_BOT} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 760px" }}>
        <StormCloud id="bt" y={1050} h={300} glow={0.25 + 0.15 * Math.sin(t * 7)} />
      </AbsoluteFill>
      <Charges x={110} y={480} w={620} h={520} n={18} seed={7} />
      <Title words={["CHARGE"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["KAISE", "JAMTA?"]} y={265} size={96} start={0.15} />
      <Badge x={430} y={1150} text="2 THEORIES" color={HIGHLIGHT} at={at2} r={140} textScale={0.24} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: at2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Theory 1: hail and drops collide, charges separate, then DHADAAM — a bolt.
const BjCollide: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.max(1.6, total * 0.68);
  const split = prog(t, 0.8, Math.max(0.6, hit - 1), EASE_SOFT);
  return (
    <Shake at={[hit]}>
      <Sky top={BJ_TOP} bottom={BJ_BOT} />
      <StormCloud id="bc" y={1000} h={280} glow={t > hit && t < hit + 0.6 ? 0.9 : 0.2} />
      {Array.from({ length: 8 }, (_, i) => {
        const ph = (t * 1.3 + i * 0.37) % 1;
        const ice = i % 2 === 0;
        const x = 140 + (i % 4) * 160 + Math.sin(t * 3 + i) * 40;
        const y = ice ? 900 - ph * 420 : 480 + ph * 420;
        return <div key={i} style={{ position: "absolute", left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: ice ? 22 : 42, background: ice ? "#BFE6FF" : "#3FA9FF", border: ice ? "5px solid #FFFFFF" : "none", boxShadow: ice ? "inset -10px -10px 0 #8CC8F0" : "none", transform: `rotate(${t * 120 + i * 40}deg)`, opacity: 0.9 }} />;
      })}
      <Charges x={110} y={470} w={620} h={480} n={14} split={split} seed={9} jitter={1 - split * 0.6} />
      <Bolt x1={420} y1={1000} x2={400} y2={1290} at={hit} seed={12} width={16} hold />
      <Flash at={[hit]} strength={0.6} />
      <Title words={["TAKKAR!"]} y={140} size={118} highlight={[0]} start={0} />
      {t > hit - 0.1 && <Title words={["DHADAAM!"]} y={265} size={120} color={HIGHLIGHT} start={hit - 0.1} />}
      <Pill text="OLE + BOONDEIN" x={80} y={1110} color="#7CF3FF" start={0.4} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: hit, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Temperature: thermometer shoots past the sun mark; 28,000 °C counter.
const BjTemp: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const fill = prog(t, 0.2, Math.min(1.6, total * 0.45), EASE_SOFT);
  const at2 = Math.min(2.4, total * 0.42);
  return (
    <AbsoluteFill>
      <Sky top="#2A0F1A" bottom="#0A0306" />
      <Bolt x1={160} y1={400} x2={190} y2={1290} at={0} seed={21} width={10} hold />
      <GlowSun x={700} y={560} r={70 + 6 * Math.sin(t * 3)} />
      <Thermometer x={430} y={1140} h={720} value={fill} mark={0.2} markText="SOORAJ" color="#FFE45C" />
      <BigNum x={540} y={240} to={28000} start={0.2} dur={Math.min(1.6, total * 0.45)} suffix="°C" size={120} />
      <Title words={["HAWA", "KA", "TEMP"]} y={140} size={90} start={0} />
      <Pill text="5x SOORAJ SE!" x={90} y={1200} color="#FF6B6B" start={at2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: camera drifts over night dunes; a pulsing "?" where a bolt will land.
const BjRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={BJ_TOP} bottom={BJ_BOT} />
      <Stars seed={151} drift={5} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 1000px" }}>
        <Fulgurite x={460} top={1000} grow={0} seed={4} />
      </AbsoluteFill>
      <Bolt x1={480} y1={400} x2={460} y2={1000} at={1.1} seed={31} width={8} />
      <Flash at={[1.1]} strength={0.3} />
      <Badge x={460} y={800} text="?" color={HIGHLIGHT} at={0.2} r={95 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["PAR", "RUKO!"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["ZAMEEN", "PAR..."]} y={265} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.1, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Thunder: the hot channel pushes air out as rings; BOOM badge.
const BjThunder: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.6, total * 0.38);
  return (
    <Shake at={[at2]}>
      <Sky top="#101830" bottom={BJ_BOT} />
      <StormCloud id="bth" y={330} glow={0.5} />
      <Ground />
      <Bolt x1={440} y1={330} x2={430} y2={GROUND} at={0} seed={41} width={14} hold />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 5 }, (_, i) => {
          const k = ((t * 0.8 + i / 5) % 1);
          return <ellipse key={i} cx={435} cy={820} rx={30 + k * 380} ry={60 + k * 520} fill="none" stroke="#9FD4FF" strokeWidth={10} opacity={(1 - k) * 0.8} />;
        })}
      </svg>
      <Badge x={620} y={880} text="BOOM!" color="#FF6B6B" at={at2} r={125} textScale={0.38} />
      <Title words={["HAWA", "PHAILI"]} y={140} size={100} start={0} />
      {t > at2 - 0.2 && <Title words={["=", "GARAJ!"]} y={262} size={116} highlight={[1]} start={at2 - 0.2} />}
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "shock", face: "laugh" }]} />
    </Shake>
  );
};

// Tree: bolt hits, sap turns to steam, trunk cracks open.
const BjTree: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = Math.min(0.9, total * 0.25);
  const steam = prog(t, hit, 0.6);
  const split = prog(t, hit + Math.min(1.2, total * 0.3), 0.5, EASE_POP);
  return (
    <Shake at={[hit]}>
      <Sky top="#18223F" bottom={BJ_BOT} />
      <StormCloud id="btr" y={380} glow={0.3} />
      <Ground color="#20331F" />
      <Tree x={430} base={GROUND} s={1.25} split={split} steam={steam} />
      <Bolt x1={420} y1={380} x2={430} y2={GROUND - 520} at={hit} seed={51} width={22} color="#FFFDE0" />
      <Flash at={[hit]} strength={0.5} />
      <Pill text="PAANI → BHAAP" x={470} y={440} color="#7CF3FF" start={hit + 0.3} />
      <Title words={["PED"]} y={140} size={110} start={0} />
      {t > hit + 0.9 && <Title words={["PHAT", "SAKTA!"]} y={262} size={110} highlight={[0]} start={hit + 0.9} />}
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: hit + 0.9, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Payoff: bolt hits sand; a glowing glass tube grows down and cools — FULGURITE.
const BjGlass: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const hit = 0.4;
  const grow = prog(t, hit, 1.2, EASE_SOFT);
  const glow = 1 - prog(t, hit + 1.4, 1.4, EASE_SOFT);
  const at2 = Math.min(3, total * 0.6);
  return (
    <Shake at={[hit]}>
      <Sky top={BJ_TOP} bottom={BJ_BOT} />
      <Stars seed={161} drift={4} />
      <Fulgurite x={430} top={700} depth={560} grow={grow} glow={glow} seed={4} />
      <Bolt x1={440} y1={0} x2={430} y2={700} at={hit} seed={61} width={14} />
      <Flash at={[hit]} strength={0.5} />
      <Pill text="RET → KAANCH" x={500} y={760} color="#FF9F0A" start={hit + 0.6} from="right" />
      <Pill text="FULGURITE!" x={60} y={470} color={HIGHLIGHT} start={at2} />
      <Title words={["RET", "BANI"]} y={140} size={104} start={0} />
      <Title words={["KAANCH!"]} y={262} size={124} highlight={[0]} start={hit + 0.4} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: hit + 0.3, pose: "shock", face: "shock" }, { at: at2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 016: neutron star — cheeni-cube jitna tukda, pahaad jitna bhaari =================
const NS_TOP = "#0B1030", NS_BOT = "#02030A";

// Hook: a glowing cube slams onto a scale next to a mountain; the scale goes crazy.
const NsHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const land = 0.35;
  const y = interpolate(t, [0, land], [300, 900], { ...clamp, easing: EASE_IN });
  const cam = interpolate(t, [0, 3], [1.1, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[land]}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Sky top={NS_TOP} bottom={NS_BOT} />
        <Stars seed={171} drift={6} />
        <Mountain x={640} base={1250} w={420} h={560} grow={prog(t, 0.6, 0.8, EASE_POP)} flag={false} />
        <DigitalScale x={260} y={1000} w={340} text="1 ARAB TON" at={3.5} />
        <SugarCube x={260} y={y} s={1.1} glow={0.6 + 0.4 * Math.sin(t * 8)} />
      </AbsoluteFill>
      <Flash at={[land]} color="#9FD8FF" strength={0.35} />
      <Badge x={460} y={760} text="=" color="#FF6B6B" at={1} r={70} textScale={0.9} />
      <Title words={["CHEENI", "JITNA,"]} y={140} size={100} start={0} />
      <Title words={["PAHAAD", "BHAARI!"]} y={260} size={104} highlight={[0, 1]} start={0.08} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.8, pose: "pointLeft", face: "think" }]} />
    </Shake>
  );
};

// A giant star swells beside our tiny sun.
const NsStar: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const r = interpolate(t, [0, 1.2], [90, 230], { ...clamp, easing: EASE_POP }) + 8 * Math.sin(t * 4);
  return (
    <AbsoluteFill>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <Stars seed={172} drift={8} />
      <GlowSun x={420} y={760} r={r} core="#FFE2B0" halo="#FF6B3D" rays={false} />
      <GlowSun x={800} y={520} r={30} />
      <Pill text="SOORAJ" x={700} y={580} color="#FFD60A" start={Math.min(1.2, total * 0.35)} from="right" />
      <Dust count={20} seed={173} color="#FFB38A" />
      <Title words={["VISHAAL"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["TAARA"]} y={265} size={104} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: Math.min(1.4, total * 0.4), pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Fuel runs out: the star collapses inward, arrows squeezing the core.
const NsCollapse: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = prog(t, 0.6, Math.max(1, total * 0.55), EASE_SOFT);
  const r = 230 - 180 * k;
  return (
    <AbsoluteFill>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <Stars seed={174} drift={4} />
      <GlowSun x={420} y={760} r={r} core="#FFF2D6" halo={mix("#FF6B3D", "#9FD8FF", k)} rays={false} />
      {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) => (
        <Arrow key={i} x1={420 + dx * 380} y1={760 + dy * 380} x2={420 + dx * (r + 40)} y2={760 + dy * (r + 40)} start={0.4 + i * 0.1} color="#FF6B6B" width={14} />
      ))}
      <Pill text="FUEL KHATAM" x={80} y={1150} color="#FF6B6B" start={0.2} />
      <Title words={["CORE", "ANDAR"]} y={140} size={110} start={0} />
      <Title words={["DHAS", "GAYA!"]} y={265} size={110} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: Math.min(2, total * 0.6), pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Supernova: the outer layers blast away; a tiny bright core is left.
const NsNova: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <Shake at={[0.15]}>
      <Sky top="#1A0B26" bottom={NS_BOT} />
      <Stars seed={175} drift={4} />
      <Burst x={420} y={760} r={460} at={0.1} dur={2.2} shards={18} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const k = Math.max(0, Math.min(1, (t - 0.1 - i * 0.25) / 1.6));
          return k > 0 ? <circle key={i} cx={420} cy={760} r={60 + k * 520} fill="none" stroke={i === 1 ? "#FF6B3D" : "#FFD86B"} strokeWidth={18 * (1 - k) + 2} opacity={1 - k} /> : null;
        })}
      </svg>
      <Pulsar id="nn" x={420} y={760} r={26} beams={0} />
      <Flash at={[0.1]} color="#FFE9C2" strength={0.7} />
      <Title words={["SUPERNOVA!"]} y={140} size={120} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// Re-hook: camera pushes in on the leftover core; pulsing "?".
const NsRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.5], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 760px" }}>
        <Stars seed={176} drift={3} />
        <Pulsar id="nr" x={420} y={760} r={34} beams={0.5} spin={0.3} />
      </AbsoluteFill>
      <Badge x={640} y={1000} text="?" color={HIGHLIGHT} at={0.2} r={95 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["PAR", "RUKO!"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["ASLI", "KAMAAL..."]} y={265} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.1, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Neutron star sits over a city skyline: city-size, up to 2x the sun's mass.
const NsSize: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(2, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <Stars seed={177} drift={5} />
      <Pulsar id="ns" x={430} y={640} r={130 * prog(t, 0, 0.6, EASE_POP)} beams={0} />
      <Skyline x={60} base={1250} w={700} h={330} rise={prog(t, 0.4, 0.8, EASE_POP)} />
      <Pill text="SHEHAR JITNA" x={190} y={800} color="#7CF3FF" start={0.8} />
      <Pill text="2x SOORAJ TAK BHAARI" x={90} y={400} color={HIGHLIGHT} start={at2} />
      <Title words={["NEUTRON"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["STAR"]} y={265} size={110} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Spin: beams sweep faster and faster; counter to 43,000 per minute.
const NsSpin: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const spin = 0.3 + 2.2 * prog(t, 0.3, Math.max(1, total * 0.6), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <Stars seed={178} drift={10} />
      <Pulsar id="nsp" x={430} y={800} r={70} spin={spin} beams={1} />
      <SpinArrow x={430} y={800} r={190} start={0.2} />
      <BigNum x={430} y={1060} to={43000} start={0.3} dur={Math.min(1.2, total * 0.35)} suffix="" size={104} />
      <Pill text="BAAR / MINUTE" x={210} y={1190} color="#7CF3FF" start={0.6} />
      <Title words={["GHOOMTA"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["HAI!"]} y={265} size={110} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "laugh" }, { at: Math.min(2.2, total * 0.6), pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: a sugar-cube piece lands on the scale -> "1 ARAB TON", a mountain rises behind it.
const NsCube: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const land = Math.min(1.2, total * 0.25);
  const y = interpolate(t, [0, land], [420, 930], { ...clamp, easing: EASE_IN });
  const at2 = Math.min(3, total * 0.65);
  return (
    <Shake at={[land]}>
      <Sky top={NS_TOP} bottom={NS_BOT} />
      <Stars seed={179} drift={4} />
      <Mountain x={600} base={1250} w={520} h={640} grow={prog(t, land + 0.3, 1, EASE_POP)} flag={false} />
      <DigitalScale x={300} y={1030} w={400} text="1 ARAB TON" at={land} />
      <SugarCube x={300} y={y} s={1.2} glow={1} />
      <Flash at={[land]} color="#9FD8FF" strength={0.45} />
      <Pill text="= EK PAHAAD!" x={470} y={470} color="#FF6B6B" start={at2} from="right" />
      <Title words={["1", "ARAB"]} y={140} size={120} highlight={[1]} start={land - 0.2} />
      <Title words={["TON!"]} y={265} size={120} start={land} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: land, pose: "shock", face: "shock" }, { at: at2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 017: Saturn paani mein tairega =================
const SAT_TOP = "#14103A", SAT_BOT = "#03040C";
const satBob = (t: number) => Math.sin(t * 2.4) * 10;

// Hook: Saturn drops into a giant glass tub at frame 1, splashes and bobs on the water.
const SatHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const land = 0.45;
  const wl = 700 + 520 * 0.45;
  const y = t < land ? interpolate(t, [0, land], [330, wl - 20], { ...clamp, easing: EASE_IN }) : wl - 40 + satBob(t) - 30 * Math.exp(-(t - land) * 3) * Math.sin((t - land) * 12);
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[land]}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Sky top={SAT_TOP} bottom={SAT_BOT} />
        <Stars seed={181} drift={6} />
        <WaterTank part="back" x={400} y={700} w={620} h={520} level={0.55} splashAt={land} />
        <RingedPlanet id="sh" x={400} y={y} r={125} tilt={-14} spin={1.5} />
        <WaterTank part="front" x={400} y={700} w={620} h={520} level={0.55} splashAt={land} />
        <Burst x={400} y={wl} r={260} at={land} colors={["#BFE3FF", "#3FA9FF"]} dur={1.2} shards={16} />
      </AbsoluteFill>
      <Badge x={180} y={560} text="9x EARTH" color="#FF6B6B" at={1.2} r={95} textScale={0.3} />
      <Title words={["PAANI", "MEIN"]} y={140} size={104} start={0} />
      <Title words={["TAIREGA?!"]} y={260} size={120} highlight={[0]} start={0.08} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2, pose: "pointLeft", face: "think" }]} />
    </Shake>
  );
};

// Size: a coin-size Earth next to a volleyball-size Saturn that swells in.
const SatSize: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.8, total * 0.45);
  const r = 40 + 160 * prog(t, at2 - 0.3, 0.8, EASE_POP);
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <Stars seed={182} drift={8} />
      <RingedPlanet id="ss" x={520} y={720} r={r} rings={prog(t, at2, 0.6)} spin={1.2} />
      <Planet id="se" x={190} y={1060} r={55 * prog(t, 0.1, 0.4, EASE_POP)} rot={t * 50} />
      <Pill text="EARTH = SIKKA" x={70} y={1150} color="#7CF3FF" start={0.5} />
      <Pill text="VOLLEYBALL!" x={360} y={410} color={HIGHLIGHT} start={at2 + 0.3} from="right" />
      <Title words={["SATURN"]} y={140} size={124} highlight={[0]} start={0} />
      <Title words={["KITNA", "BADA?"]} y={270} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Gas: Saturn glows with swirling gas; H and He badges pop; a rock gets crossed out.
const SatGas: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <Stars seed={183} drift={5} />
      <RingedPlanet id="sg" x={420} y={780} r={230} spin={2.5} rings={0.6} opacity={0.85} />
      <GasRipples id="sgr" x={420} y={780} r={230} color="#FFE3A3" speed={0.6} />
      <Badge x={300} y={700} text="H" color="#7CF3FF" at={Math.min(1.4, total * 0.35)} r={90} textScale={0.8} />
      <Badge x={560} y={880} text="He" color="#FF9EC7" at={Math.min(2, total * 0.5)} r={90} textScale={0.7} />
      <Pill text="PATHAR NAHI" x={70} y={440} color="#FF6B6B" start={0.3} />
      <XMark x={470} y={475} size={50} at={0.7} />
      <Title words={["GAS", "KA"]} y={140} size={116} start={0} />
      <Title words={["GOLA!"]} y={265} size={116} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: Math.min(1.4, total * 0.35), pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Rings: camera swings to an edge-on view; the rings stretch wide but are paper thin.
const SatRings: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const flat = prog(t, 0.2, Math.max(1, total * 0.45), EASE_SOFT);
  const at2 = Math.min(2.4, total * 0.55);
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <Stars seed={184} drift={10} />
      <RingedPlanet id="sr" x={480} y={760} r={150} tilt={-14 + 10 * flat} ringW={2.7} ringThin={0.3 - 0.27 * flat} spin={1} />
      <Arrow x1={80} y1={560} x2={760} y2={560} start={0.5} color="#7CF3FF" width={12} />
      <Pill text="~3 LAKH KM" x={240} y={440} color="#7CF3FF" start={0.6} />
      <Pill text="SIRF 10 METRE!" x={160} y={1000} color={HIGHLIGHT} start={at2} from="right" />
      <Title words={["RINGS:"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["LAMBE", "PAR", "PATLE"]} y={265} size={92} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2, pose: "shock", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: Saturn hovers over a weighing scale that flickers "???".
const SatRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 800px" }}>
        <Stars seed={185} drift={3} />
        <RingedPlanet id="rh" x={420} y={700 + satBob(t) * 2} r={150} spin={1} />
        <DigitalScale x={420} y={1020} w={440} text="??? KG" at={0.2} />
      </AbsoluteFill>
      <Badge x={700} y={520} text="?" color={HIGHLIGHT} at={0.4} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["PAR", "RUKO!"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["ASLI", "TWIST..."]} y={265} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.1, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Density: two bars, PAANI vs SATURN; Saturn's bar stops lower.
const SatDensity: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.6, total * 0.4);
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <Stars seed={186} drift={5} />
      <CompareBars x={110} y={1130} h={600} items={[{ label: "PAANI", value: 1, color: "#3FA9FF", at: 0.3 }, { label: "SATURN", value: 0.69, color: "#E6C88B", at: at2 }]} bw={240} gap={110} />
      <RingedPlanet id="sd" x={585} y={1130 - 600 * 0.69 - 110} r={60} spin={1.5} rings={prog(t, at2 + 0.4, 0.5)} />
      <Pill text="KAM!" x={510} y={400} color="#FF6B6B" start={at2 + 0.6} from="right" />
      <Title words={["DENSITY"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["KITNA", "BHAARI?"]} y={265} size={100} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: at2 + 0.5, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Only one: a row of planets gets crossed out one by one; Saturn stays and glows.
const SAT_ROW = [["#B7B7B7"], ["#E8B86A"], ["#2E7BEA"], ["#D2643C"], ["#D9A877"], ["SAT"], ["#8FE3F0"], ["#4A6CF0"]];
const SatOnly: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const step = Math.min(0.2, (total * 0.35) / 7);
  const pos = (i: number) => ({ x: 150 + (i % 4) * 190, y: 620 + Math.floor(i / 4) * 300 });
  const satAt = 0.3 + 7 * step + 0.2;
  return (
    <AbsoluteFill>
      <Sky top={SAT_TOP} bottom={SAT_BOT} />
      <Stars seed={187} drift={6} />
      {SAT_ROW.map(([c], i) => {
        const { x, y } = pos(i);
        const yy = y + Math.sin(t * 2 + i) * 6;
        return c === "SAT"
          ? <RingedPlanet key={i} id="so" x={x} y={yy} r={62 * (1 + 0.35 * prog(t, satAt, 0.5, EASE_POP))} spin={1.5} />
          : <Planet key={i} id={`so${i}`} x={x} y={yy} r={58} rot={t * 40} ocean={c} lands={[]} halo={c} />;
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={pos(5).x} cy={pos(5).y} r={120 + 8 * Math.sin(t * 6)} fill="#FFD60A" opacity={0.18} stroke="#FFD60A" strokeWidth={8} strokeOpacity={0.9} /></svg>
      {SAT_ROW.map(([c], i) => (c === "SAT" ? null : <XMark key={`x${i}`} x={pos(i).x} y={pos(i).y} size={44} at={0.3 + (i > 5 ? i - 1 : i) * step} />))}
      <Badge x={pos(5).x + 90} y={pos(5).y - 130} text="SIRF 1" color={HIGHLIGHT} at={satAt} r={80} textScale={0.32} />
      <Title words={["SIRF", "EK"]} y={140} size={116} highlight={[1]} start={0} />
      <Title words={["PLANET!"]} y={265} size={110} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: satAt, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: a huge bathtub; Saturn is lowered in, splashes, and floats.
const SatFloat: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const land = Math.min(1.3, total * 0.3);
  const at2 = Math.min(2.8, total * 0.62);
  const wl = 640 + 560 * 0.5;
  const y = t < land ? interpolate(t, [0, land], [380, wl - 10], { ...clamp, easing: EASE_SOFT }) : wl - 40 + satBob(t) - 26 * Math.exp(-(t - land) * 3) * Math.sin((t - land) * 12);
  return (
    <Shake at={[land]}>
      <Sky top="#1B2E6B" bottom={SAT_BOT} />
      <Stars seed={188} drift={4} />
      <WaterTank part="back" x={380} y={640} w={640} h={560} level={0.5} splashAt={land} color="#5AB8FF" />
      <RingedPlanet id="sf" x={380} y={y} r={130} tilt={-12} spin={1.2} />
      <WaterTank part="front" x={380} y={640} w={640} h={560} level={0.5} splashAt={land} color="#5AB8FF" />
      <Burst x={380} y={wl} r={300} at={land} colors={["#D8EEFF", "#5AB8FF"]} dur={1.3} shards={18} />
      <Pill text="BATHTUB" x={90} y={500} color="#7CF3FF" start={0.2} />
      <Pill text="TAIREGA! ✓" x={440} y={470} color={HIGHLIGHT} start={at2} from="right" />
      <Title words={["DOOBEGA", "NAHI,"]} y={140} size={100} start={0} />
      <Title words={["TAIREGA!"]} y={260} size={124} highlight={[0]} start={Math.max(0.2, at2 - 0.3)} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: land, pose: "shock", face: "shock" }, { at: at2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 018: octopus ke 3 dil aur neela khoon =================
const OC_TOP = "#0C4A7A", OC_BOT = "#020C1C";
const Bubbles: React.FC<{ n?: number; seed?: number }> = ({ n = 14, seed = 1 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const k = (t * (0.12 + ((i * seed) % 5) * 0.03) + (i * 0.37 * seed) % 1) % 1;
        const x = 60 + ((i * 173 * seed) % 820) + Math.sin(t * 2 + i) * 14;
        return <circle key={i} cx={x} cy={1300 - k * 1250} r={5 + (i % 4) * 4} fill="none" stroke="#BFE3FF" strokeWidth={3} opacity={0.5 * (1 - k)} />;
      })}
    </svg>
  );
};
const OcSea: React.FC<{ seed: number; top?: string }> = ({ seed, top = OC_TOP }) => (
  <>
    <Sky top={top} bottom={OC_BOT} />
    <Bubbles seed={seed} />
  </>
);

// Hook: octopus waving at frame 1; three hearts pop and beat; a blue drop falls.
const OcHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <OcSea seed={3} />
        <Fish x={(t * 140) % 1300 - 150} y={520} s={0.6} color="#7CF3FF" />
        <Octopus x={420} y={760 + Math.sin(t * 2) * 12} s={1.05} />
        <Heart x={300} y={540} s={0.8} at={0.1} bpm={110} />
        <Heart x={420} y={470} s={0.8} at={0.25} bpm={110} />
        <Heart x={540} y={540} s={0.8} at={0.4} bpm={110} />
        <Drop x={700} y={interpolate(t, [0.6, 1.4], [500, 900], { ...clamp, easing: EASE_IN })} s={0.55} at={0.6} color="#2F6BFF" />
      </AbsoluteFill>
      <Title words={["3", "DIL!"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["NEELA", "KHOON!"]} y={265} size={108} highlight={[0]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.1, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Gill hearts: two hearts pump blood along paths to the gills, where O2 bubbles join.
const OcGills: React.FC<SceneProps> = ({ dur, talking }) => {
  const total = dur / 30;
  const at2 = Math.min(1.2, total * 0.3);
  return (
    <AbsoluteFill>
      <OcSea seed={5} />
      <Octopus x={400} y={840} s={0.95} color="#FF7A59" />
      <Heart x={300} y={700} s={0.7} at={at2} bpm={100} />
      <Heart x={500} y={700} s={0.7} at={at2 + 0.15} bpm={100} />
      <Travel a={[300, 700]} c1={[200, 600]} c2={[150, 520]} b={[160, 440]} color="#2F6BFF" start={at2 + 0.3} />
      <Travel a={[500, 700]} c1={[600, 600]} c2={[660, 520]} b={[650, 440]} color="#2F6BFF" start={at2 + 0.45} />
      <Pill text="GILLS" x={80} y={370} color="#7CF3FF" start={at2 + 0.5} />
      <Pill text="O₂ LO!" x={560} y={370} color="#34F5C5" start={at2 + 0.8} from="right" />
      <Title words={["OCTOPUS"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["2", "DIL", "GILLS", "KE", "LIYE"]} y={265} size={78} start={Math.max(0.2, at2 - 0.4)} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: at2, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Body heart: one big central heart sends red-dot streams out into all the arms.
const OcBody: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <OcSea seed={7} />
      <Octopus x={420} y={720} s={1.1} color="#FF8C6B" />
      <Heart x={420} y={570} s={0.9} at={0.2} bpm={100} color="#FF2D55" />
      {[-1.4, -0.7, 0, 0.7, 1.4].map((a, i) => (
        <Travel key={i} a={[420 + a * 40, 800]} c1={[420 + a * 90, 860]} c2={[420 + a * 170, 940]} b={[420 + a * 200, 1080]} color="#FF2D55" start={0.6 + i * 0.12} dots={5} />
      ))}
      <Pill text="TEESRA DIL" x={60} y={370} color="#FF6B6B" start={0.3} />
      <Badge x={690} y={470} text="O₂" color="#34F5C5" at={1.2} r={70} textScale={0.5} />
      <Title words={["POORI", "BODY"]} y={140} size={116} highlight={[1]} start={0} />
      <Title words={["KE", "LIYE"]} y={265} size={100} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.6, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Blue blood: a red drop (iron, Fe) next to a blue drop (copper, Cu).
const OcBlue: React.FC<SceneProps> = ({ dur, talking }) => {
  const total = dur / 30;
  const at2 = Math.min(1.6, total * 0.4);
  return (
    <AbsoluteFill>
      <OcSea seed={9} top="#0A2F5C" />
      <Drop x={250} y={780} s={1.0} color="#E5243B" at={0.2} label="INSAAN" />
      <Badge x={250} y={790} text="Fe" color="#B0B8C8" at={0.5} r={58} textScale={0.6} />
      <Drop x={600} y={780} s={1.15} color="#2F6BFF" at={at2} label="OCTOPUS" />
      <Badge x={600} y={790} text="Cu" color="#E8964A" at={at2 + 0.3} r={64} textScale={0.6} />
      <Pill text="LOHA" x={140} y={480} color="#B0B8C8" start={0.6} />
      <Pill text="COPPER!" x={500} y={460} color="#E8964A" start={at2 + 0.4} from="right" />
      <Title words={["NEELA", "KYUN?"]} y={140} size={112} highlight={[0]} start={0} />
      <Title words={["COPPER!"]} y={265} size={110} start={at2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: at2, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: octopus squirts an ink cloud; a "?" pulses through the ink.
const OcRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.3], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 760px" }}>
        <OcSea seed={11} />
        <Octopus x={420 + interpolate(t, [0.4, 1.2], [0, -120], { ...clamp, easing: EASE_IN })} y={880 - interpolate(t, [0.4, 1.2], [0, 120], { ...clamp, easing: EASE_IN })} s={0.85} swim={prog(t, 0.3, 0.4)} />
        <GasRipples id="ink" x={480} y={1060} r={60 + 280 * prog(t, 0.4, 1.2, EASE_SOFT)} color="#140F24" strength={0.15} />
      </AbsoluteFill>
      <Badge x={640} y={900} text="?" color={HIGHLIGHT} at={0.8} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["PAR", "RUKO!"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["SABSE", "AJEEB..."]} y={265} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.1, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Deep sea: octopus crawls on a dark seafloor; thermometer drops; low-O2 pill.
const OcDeep: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const cold = prog(t, 0.3, Math.max(1, total * 0.4), EASE_SOFT);
  return (
    <AbsoluteFill>
      <OcSea seed={13} top={mix("#0A2F5C", "#040A1C", cold)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 200, background: "linear-gradient(#1A2236, #0A0F1C)" }} />
      <Fish x={700 - (t * 90) % 900} y={620} s={0.55} ghost glow color="#9FD8FF" flip />
      <Octopus x={360 + t * 20} y={880} s={0.6} color="#E86A4E" />
      <Thermometer x={720} y={1060} h={380} value={0.75 - 0.6 * cold} text="" color="#3FA9FF" />
      <Pill text="THANDA" x={560} y={470} color="#7CF3FF" start={0.5} from="right" />
      <Pill text="KAM O₂" x={80} y={470} color="#34F5C5" start={Math.min(1.4, total * 0.35)} />
      <Title words={["GEHRA"]} y={140} size={118} start={0} />
      <Title words={["SAMUNDAR"]} y={265} size={106} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: Math.min(2, total * 0.5), pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Arms: neurons light up along all eight arms; the head stays dimmer.
const OcArms: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(1.3, total * 0.35);
  return (
    <AbsoluteFill>
      <OcSea seed={15} top="#081F3F" />
      <Octopus x={460} y={680} s={1.1} color="#D9654A" sparks={prog(t, at2, 0.6)} />
      <Badge x={180} y={480} text="2/3" color={HIGHLIGHT} at={at2 + 0.2} r={90} textScale={0.5} />
      <Pill text="NEURONS HAATH MEIN" x={110} y={1170} color={HIGHLIGHT} start={at2 + 0.5} />
      <Title words={["HAATHON"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["MEIN", "DIMAAG!"]} y={265} size={100} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: at2, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: octopus jets upward, its body heart stops (greys out, flat line); then it sinks back and crawls.
const OcStop: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const stop = Math.min(1.6, total * 0.3);
  const back = Math.min(3.6, total * 0.65);
  const up = prog(t, 0.2, 1, EASE_IN) - prog(t, back, 0.8, EASE_SOFT);
  const ox = 360 + 160 * prog(t, back + 0.5, 1.2, EASE_SOFT), oy = 860 - 220 * up;
  return (
    <Shake at={[stop]}>
      <OcSea seed={17} />
      <Octopus x={ox} y={oy} s={0.8} swim={up} />
      <Heart x={ox} y={oy - 110} s={0.75} at={0} bpm={110} color="#FF2D55" stopAt={stop} />
      <Badge x={600} y={560} text="STOP!" color="#FF3B30" at={stop + 0.1} r={80} textScale={0.32} />
      <Pill text="ISLIYE RENGTA HAI" x={90} y={1170} color={HIGHLIGHT} start={back + 0.3} />
      <Title words={["TAIRE", "TOH"]} y={140} size={108} start={0} />
      <Title words={["DIL", "RUKE!"]} y={265} size={116} highlight={[1]} start={Math.max(0.2, stop - 0.3)} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "smile" }, { at: stop, pose: "shock", face: "shock" }, { at: back + 0.3, pose: "point", face: "smile" }]} />
    </Shake>
  );
};

// ================= Short 019: sooraj gaayab, 8 minute tak pata nahi =================
const SU_TOP = "#0B1033", SU_BOT = "#02030C";
const SuSpace: React.FC<{ seed: number }> = ({ seed }) => (
  <>
    <Sky top={SU_TOP} bottom={SU_BOT} />
    <Stars seed={seed} drift={5} />
  </>
);
// The spot where the sun was: a dashed ring that slowly turns.
const EmptySpot: React.FC<{ x: number; y: number; r: number; at?: number }> = ({ x, y, r, at = 0 }) => {
  const t = useT();
  const p = prog(t, at, STD, EASE_POP);
  if (p <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={x} cy={y} r={r * p} fill="none" stroke="#FFD86B" strokeWidth={8} strokeDasharray="26 20" strokeDashoffset={-t * 40} opacity={0.75} />
      <text x={x} y={y + r * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 1.1} fill="#FFD86B" opacity={0.85 * p}>?</text>
    </svg>
  );
};
const SunAt: React.FC<{ x: number; y: number; r: number; k?: number }> = ({ x, y, r, k = 1 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${k})`, transformOrigin: `${x}px ${y}px` }}>
      <GlowSun x={x} y={y} r={r} />
    </div>
  );

// Hook: the sun blazes at frame 1, then pops out of existence; Earth stays lit, light still on its way.
const SuHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const gone = 0.9;
  const k = 1 - prog(t, gone, 0.35, EASE_IN);
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[gone]}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <SuSpace seed={41} />
        <SunAt x={260} y={640} r={120} k={k * (1 + 0.05 * Math.sin(t * 6))} />
        <Burst x={260} y={640} at={gone} r={260} />
        <EmptySpot x={260} y={640} r={120} at={gone + 0.3} />
        <Travel a={[380, 690]} c1={[480, 740]} c2={[560, 790]} b={[640, 830]} color="#FFD86B" start={0} drawDur={0.4} dots={4} speed={0.5} />
        <Planet id="sgh" x={720} y={880} r={95} rot={t * 50} />
      </AbsoluteFill>
      <Flash at={[gone]} strength={0.6} />
      <Timer x={440} y={1040} to={500} start={gone + 0.2} dur={2.6} size={96} />
      <Title words={["SOORAJ", "GAAYAB!"]} y={140} size={92} highlight={[1]} start={0} />
      <Title words={["8", "MIN", "PATA", "NAHI?"]} y={265} size={88} highlight={[0]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: gone, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Light's trip: beam dots stream from the sun to Earth while a clock runs to 8:20.
const SuLight: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  return (
    <AbsoluteFill>
      <SuSpace seed={43} />
      <SunAt x={160} y={660} r={80} />
      <Travel a={[250, 660]} c1={[400, 620]} c2={[560, 620]} b={[700, 660]} color="#FFD86B" start={0.2} dots={7} speed={0.35} />
      <Planet id="sgl" x={770} y={660} r={70} rot={t * 50} />
      <Timer x={440} y={820} to={500} start={0.4} dur={Math.max(1.5, total * 0.6)} size={120} label="ROSHNI KA SAFAR" />
      <Pill text="15 CRORE KM" x={250} y={470} color="#FFD86B" start={1.2} />
      <Title words={["8", "MINUTE"]} y={140} size={118} highlight={[0]} start={0} />
      <Title words={["KA", "SAFAR"]} y={265} size={100} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.8, pose: "pointLeft", face: "laugh" }]} />
      <Dust count={20} seed={43} color="#FFD86B" />
    </AbsoluteFill>
  );
};

// Old sun: the sun sits in a tilting photo frame stamped "8 MIN PURANA".
const SuOld: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const p = prog(t, 0.1, 0.7, EASE_POP);
  const stamp = Math.min(1.4, total * 0.35);
  return (
    <AbsoluteFill>
      <SuSpace seed={45} />
      <div style={{ position: "absolute", left: 160, top: 430, width: 560, height: 600, borderRadius: 24, background: "#F4F1E8", transform: `rotate(${-8 + 6 * p + Math.sin(t * 1.5) * 2}deg) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5), boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 30, top: 30, width: 500, height: 440, borderRadius: 10, background: "linear-gradient(#FF9A3D, #7A1E4A)", overflow: "hidden" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#22264A" }}>SOORAJ ☀</div>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${-8 + 6 * p + Math.sin(t * 1.5) * 2}deg)`, transformOrigin: "440px 730px", opacity: Math.min(1, p * 1.5) }}>
        <GlowSun x={440} y={680} r={110 * p} rays={false} />
      </div>
      <Badge x={660} y={980} text="8 MIN" color="#FF6B6B" at={stamp} r={100} textScale={0.36} />
      <Title words={["8", "MIN", "PURANA"]} y={140} size={108} highlight={[2]} start={0} />
      <Title words={["SOORAJ!"]} y={265} size={104} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: stamp, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Sunlight still on its way: the sun's spot is empty, but the beam keeps hitting Earth; clock runs down.
const SuDhoop: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const tail = 250 + 450 * prog(t, 0.3, Math.max(1.5, total * 0.8), EASE_SOFT);
  return (
    <AbsoluteFill>
      <SuSpace seed={47} />
      <EmptySpot x={170} y={700} r={90} at={0} />
      <Travel a={[tail, 700]} c1={[tail + (700 - tail) * 0.33, 700]} c2={[tail + (700 - tail) * 0.66, 700]} b={[700, 700]} color="#FFD86B" start={0} drawDur={0.2} dots={5} speed={0.6} />
      <Planet id="sgd" x={780} y={700} r={85} rot={t * 50} halo="#FFD86B" />
      <Timer x={440} y={880} from={500} to={0} start={0.3} dur={Math.max(1.5, total * 0.8)} size={110} color="#34F5C5" />
      <Pill text="ROSHNI RASTE MEIN" x={110} y={470} color="#FFD86B" start={0.6} />
      <Title words={["DHOOP", "JAARI!"]} y={140} size={104} highlight={[0]} start={0} />
      <Title words={["8", "MINUTE", "TAK"]} y={265} size={96} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 1.8, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: zoom on the empty spot, a GRAVITY? badge thumps in.
const SuRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.5]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "440px 700px" }}>
        <SuSpace seed={49} />
        <EmptySpot x={440} y={700} r={140} at={0} />
        <Arcs x={440} y={700} dir={0} spread={180} color="#C084FC" count={4} maxR={420} start={0.5} />
      </AbsoluteFill>
      <Badge x={640} y={960} text="GRAVITY?" color="#C084FC" at={0.5} r={125 + 6 * Math.sin(t * 6)} textScale={0.26} />
      <Title words={["PAR", "RUKO!"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["ASLI", "TWIST..."]} y={265} size={96} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.0, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Gravity moves at light speed: ripples spread from the empty spot to Earth; "2017" pill.
const SuGravity: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const at2 = Math.min(2.0, total * 0.5);
  return (
    <AbsoluteFill>
      <SuSpace seed={51} />
      <EmptySpot x={170} y={680} r={80} />
      <Arcs x={170} y={680} dir={0} spread={60} color="#C084FC" count={5} maxR={620} start={0.1} />
      <Ray x1={170} y1={560} x2={720} y2={560} color="#FFD86B" width={8} start={0.3} />
      <Planet id="sgg" x={800} y={680} r={70} rot={t * 50} />
      <Pill text="LIGHT" x={360} y={470} color="#FFD86B" start={0.4} />
      <Pill text="GRAVITY" x={330} y={800} color="#C084FC" start={0.7} />
      <Pill text="2017: NAAPA GAYA" x={370} y={980} color="#34F5C5" start={at2} from="right" />
      <Title words={["GRAVITY", "BHI"]} y={140} size={112} highlight={[0]} start={0} />
      <Title words={["LIGHT", "KI", "SPEED!"]} y={265} size={92} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: at2, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Moon goes dark: a bright moon fades to a dark grey disc as its light source vanishes.
const SuMoon: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const off = Math.min(1.6, total * 0.4);
  const d = prog(t, off, 0.9, EASE_SOFT);
  return (
    <AbsoluteFill>
      <SuSpace seed={53} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - d }}><GlowSun x={120} y={470} r={50} rays={false} /></div>
      <MoonGlobe id="sgm" x={460} y={740} r={190} rot={t * 12} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={460} cy={740} r={192} fill="#05060F" opacity={0.85 * d} />
      </svg>
      <Pill text="ROSHNI SOORAJ KI" x={90} y={1000} color="#FFD86B" start={0.4} />
      <Badge x={690} y={540} text="OFF" color="#8E95A3" at={off + 0.2} r={70} textScale={0.42} />
      <Title words={["CHAAND", "BHI"]} y={140} size={112} highlight={[0]} start={0} />
      <Title words={["BUJH", "JAAYEGA!"]} y={265} size={94} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: off, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Payoff: Earth keeps circling an empty spot for 8 minutes, then flies off in a straight line.
const SuOrbit: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const rel = Math.min(3.2, total * 0.6);
  const cx = 440, cy = 720, R = 290, sq = 0.62, w = 1.5, a0 = 0.6;
  const ang = (tt: number) => a0 + w * tt;
  const pos = (tt: number): [number, number] => [cx + R * Math.cos(ang(tt)), cy + R * sq * Math.sin(ang(tt))];
  let [ex, ey] = pos(Math.min(t, rel));
  if (t > rel) {
    const a = ang(rel);
    const vx = -R * w * Math.sin(a), vy = R * sq * w * Math.cos(a);
    const dt = t - rel;
    ex += vx * dt * (1 + dt * 0.6);
    ey += vy * dt * (1 + dt * 0.6);
  }
  return (
    <Shake at={[rel]}>
      <SuSpace seed={55} />
      {t > rel && <SpeedLines y0={400} y1={1100} count={14} speed={1400} opacity={0.35} />}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={R} ry={R * sq} fill="none" stroke="#9DB4FF" strokeWidth={5} strokeDasharray="16 16" strokeDashoffset={-t * 30} opacity={t > rel ? 0.25 : 0.6} />
      </svg>
      <EmptySpot x={cx} y={cy} r={80} />
      <Planet id="sgo" x={ex} y={ey} r={62} rot={t * 60} />
      <Pill text="8 MIN CHAKKAR" x={110} y={1010} color="#9DB4FF" start={0.3} />
      <Badge x={720} y={1000} text="BYE!" color="#FF6B6B" at={rel} r={95} textScale={0.4} />
      <Title words={["KHAALI", "JAGAH", "KE"]} y={140} size={86} highlight={[0]} start={0} />
      <Title words={["CHAKKAR!"]} y={265} size={110} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "smile" }, { at: rel, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// ================= Short 020: taare timtimaate kyun =================
const TW_TOP = "#0A0F35", TW_BOT = "#03040F";
const TwNight: React.FC<{ seed: number }> = ({ seed }) => (
  <>
    <Sky top={TW_TOP} bottom={TW_BOT} />
    <Stars seed={seed} drift={3} />
  </>
);

// Hook: split screen. Left, from Earth, a big star flickers wildly through wavy air; right, from space, it sits still.
const TwHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.1, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <TwNight seed={61} />
        <div style={{ position: "absolute", left: 0, top: 380, width: 470, height: 800, overflow: "hidden" }}>
          <AirLayers y0={-380} y1={1540} n={10} speed={1.6} opacity={0.3} />
        </div>
        <Twinkle x={240} y={700} s={1.6} amount={1} seed={3} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={480} y1={400} x2={480} y2={1150} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 14" opacity={0.5} />
          <circle cx={680} cy={700} r={180} fill="#050714" stroke="#B9C3D6" strokeWidth={18} />
        </svg>
        <Twinkle x={680} y={700} s={1.0} amount={0} seed={4} />
      </AbsoluteFill>
      <Pill text="EARTH SE" x={80} y={960} color="#FF9F5A" start={0.2} />
      <Pill text="SPACE SE" x={520} y={960} color="#5AB8FF" start={0.4} from="right" />
      <Title words={["TAARE", "TIMTIMAATE"]} y={140} size={82} highlight={[1]} start={0} />
      <Title words={["SPACE", "MEIN", "NAHI?"]} y={265} size={92} highlight={[2]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.2, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Straight light: a steady star sends one clean, straight ray down towards the air layer.
const TwStraight: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <TwNight seed={63} />
      <AirLayers y0={950} y1={1200} n={4} speed={1} opacity={0.3} at={0.8} />
      <Twinkle x={220 + Math.sin(t) * 6} y={460} s={0.9} amount={0} seed={6} />
      <Ray x1={220} y1={520} x2={560} y2={960} color="#FFF4B8" start={0.3} />
      <Pill text="SEEDHI ROSHNI" x={420} y={560} color="#FFF4B8" start={0.6} from="right" />
      <Pill text="HAWA" x={90} y={1010} color="#5AB8FF" start={1.0} />
      <Title words={["TAARA", "NAHI"]} y={140} size={110} start={0} />
      <Title words={["TIMTIMAATA!"]} y={265} size={100} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.6, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Air layers: the ray enters the warm/cold bands and starts to zigzag.
const TwAir: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const wob = 10 + 50 * prog(t, 0.6, 1.2, EASE_SOFT);
  return (
    <AbsoluteFill>
      <TwNight seed={65} />
      <AirLayers y0={500} y1={1160} n={6} speed={1.3} opacity={0.4} />
      <Twinkle x={440} y={430} s={0.6} amount={0.4} seed={8} />
      <Ray x1={440} y1={470} x2={440} y2={1140} from={0.05} wobble={wob} start={0.2} seg={14} />
      <Pill text="GARAM HAWA" x={70} y={560} color="#FF9F5A" start={0.5} />
      <Pill text="THANDI HAWA" x={480} y={790} color="#5AB8FF" start={0.9} from="right" />
      <Title words={["HAWA", "KI"]} y={140} size={112} start={0} />
      <Title words={["LAYERS"]} y={265} size={112} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 1.8, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Bending: the star's image jumps left and right, leaving ghost copies; arrows show the push.
const TwBend: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const jx = (tt: number) => Math.sin(tt * 5.3) * 70 + Math.sin(tt * 11) * 30;
  return (
    <AbsoluteFill>
      <TwNight seed={67} />
      <AirLayers y0={820} y1={1160} n={4} speed={2} opacity={0.35} />
      {[0.5, 0.3, 0.15].map((lag, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, opacity: 0.25 + i * 0.1 }}><Twinkle x={440 + jx(t - lag)} y={600} s={0.8} amount={0.3} seed={10 + i} /></div>
      ))}
      <Twinkle x={440 + jx(t)} y={600} s={1.1} amount={0.8} seed={9} />
      <Ray x1={440 + jx(t)} y1={680} x2={440} y2={1140} from={0.6} wobble={60} start={0} seg={12} />
      <Arrow x1={330} y1={850} x2={150} y2={850} color="#FF9F5A" start={0.5} />
      <Arrow x1={550} y1={850} x2={730} y2={850} color="#5AB8FF" start={0.9} />
      <Title words={["BAAR-BAAR"]} y={140} size={108} start={0} />
      <Title words={["MUDTI", "HAI!"]} y={265} size={108} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: 1.5, pose: "shock", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: zoom in on a twinkling star; a "?" badge pulses.
const TwRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.6], [1, 1.3], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "440px 700px" }}>
        <TwNight seed={69} />
        <Twinkle x={440} y={700} s={1.4} amount={1} seed={12} />
      </AbsoluteFill>
      <Badge x={660} y={960} text="?" color={HIGHLIGHT} at={0.6} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["RUKO!"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["EK", "AUR", "TWIST..."]} y={265} size={92} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.0, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Far away: the camera pulls back; a big star shrinks to a single tiny point.
const TwPoint: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const shrink = prog(t, 0.2, Math.max(1.5, total * 0.6), EASE_SOFT);
  return (
    <AbsoluteFill>
      <TwNight seed={71} />
      <Twinkle x={440} y={700} s={3 - 2.85 * shrink} amount={0} seed={14} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={440} cy={700} r={40 + 20 * Math.sin(t * 5)} fill="none" stroke={HIGHLIGHT} strokeWidth={6} opacity={shrink} />
      </svg>
      <Pill text="BAS EK POINT" x={260} y={840} color={HIGHLIGHT} start={Math.max(0.6, total * 0.55)} />
      <Arrow x1={130} y1={1120} x2={700} y2={1120} color="#9DB4FF" start={0.3} />
      <Pill text="BAHUT DOOR" x={110} y={980} color="#9DB4FF" start={0.4} />
      <Title words={["ITNA"]} y={140} size={116} start={0} />
      <Title words={["DOOR!"]} y={265} size={116} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.6, pose: "pointLeft", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Flicker: the tiny point brightens and dims; a live brightness graph runs below.
const TwFlicker: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const mid = Math.min(1.8, total * 0.45);
  return (
    <AbsoluteFill>
      <TwNight seed={73} />
      <AirLayers y0={720} y1={900} n={3} speed={2.2} opacity={0.3} />
      <Twinkle x={440} y={580} s={0.9} amount={1} seed={16} />
      <Waveform x={110} y={1030} w={660} h={170} color="#FFF4B8" freq={1.6} thick={14} bars={24} start={0.3} />
      <Pill text="CHAMAK!" x={80} y={430} color="#FFD60A" start={0.4} />
      <Pill text="DHEEMA..." x={560} y={430} color="#9DB4FF" start={mid} from="right" />
      <Title words={["CHAMAK...", "DHEEMA..."]} y={140} size={78} highlight={[0]} start={0} />
      <Title words={["CHAMAK!"]} y={265} size={100} start={mid} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: mid, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: a planet (small disc) shines steady beside a wildly twinkling star.
const TwPlanet: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const disc = Math.min(2.0, total * 0.45);
  return (
    <AbsoluteFill>
      <TwNight seed={75} />
      <AirLayers y0={880} y1={1160} n={4} speed={1.6} opacity={0.3} />
      <Planet id="twp" x={270} y={680} r={110} rot={t * 20} ocean="#D9A066" land="#B0703C" halo="#FFD9A0" />
      <Twinkle x={660} y={660} s={0.9} amount={1} seed={18} />
      <Pill text="PLANET: STEADY" x={60} y={850} color="#34F5C5" start={0.4} />
      <Pill text="TAARA: JHILMIL" x={480} y={500} color="#FF9FB0" start={0.7} from="right" />
      <Badge x={270} y={680} text="DISC" color={HIGHLIGHT} at={disc} r={75} textScale={0.42} />
      <Title words={["PLANETS"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["NAHI", "TIMTIMAATE!"]} y={265} size={84} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: disc, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// ================= Short 021: microwave khaana kaise garam karta hai =================
const Kitchen: React.FC<{ top?: string; bottom?: string; seed?: number }> = ({ top = "#3B1F57", bottom = "#140A24", seed = 1 }) => {
  const t = useT();
  return (
    <>
      <Sky top={top} bottom={bottom} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 8 }, (_, i) => <line key={`v${i}`} x1={i * 150 + 20} y1={380} x2={i * 150 + 20} y2={1240} stroke="#FFFFFF" strokeWidth={3} opacity={0.05} />)}
        {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={0} y1={400 + i * 150} x2={1080} y2={400 + i * 150} stroke="#FFFFFF" strokeWidth={3} opacity={0.05} />)}
        <rect x={0} y={1250} width={1080} height={670} fill="#0C0618" opacity={0.7} />
        <rect x={0} y={1244} width={1080} height={12} fill="#FFFFFF" opacity={0.12 + 0.03 * Math.sin(t * 2)} />
      </svg>
      <Dust count={22} seed={seed} color="#FFD9A0" />
    </>
  );
};
const Flame: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const t = useT();
  const k = 1 + 0.08 * Math.sin(t * 14);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
        <path d="M 0 -90 C 40 -40 60 -10 60 30 C 60 70 30 90 0 90 C -30 90 -60 70 -60 30 C -60 -10 -20 -30 0 -90 Z" fill="#FF7A1A" />
        <path d="M 0 -20 C 20 10 30 30 30 50 C 30 72 16 84 0 84 C -16 84 -30 72 -30 50 C -30 30 -10 10 0 -20 Z" fill="#FFD60A" />
      </g>
    </svg>
  );
};
const Magnetron: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle r={110} fill="#FFB347" opacity={0.25 * glow * (0.8 + 0.2 * Math.sin(t * 9))} />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-90} y={-75 + i * 22} width={180} height={10} rx={4} fill="#9AA3B5" stroke="#2A2F3A" strokeWidth={3} />)}
        <rect x={-50} y={-70} width={100} height={140} rx={16} fill="#C7CEDB" stroke="#2A2F3A" strokeWidth={6} />
        <rect x={50} y={-18} width={60} height={36} rx={8} fill="#FFB347" stroke="#2A2F3A" strokeWidth={5} />
      </g>
    </svg>
  );
};

// Hook: a glowing, humming microwave with steaming food; a crossed-out flame says "no fire".
const MwHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.12, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Kitchen seed={81} />
        <MicrowaveOven id="mwh" x={60} y={430} w={720} h={450} glow={0.75 + 0.25 * Math.sin(t * 7)} spin={t * 90} steam={1} waves={1} text={`0:${String(Math.max(0, 30 - Math.floor(t))).padStart(2, "0")}`} />
      </AbsoluteFill>
      <Flame x={220} y={1070} s={0.9} />
      <XMark x={220} y={1070} size={110} at={0.5} />
      <Pill text="AAG? NAHI!" x={340} y={1030} color="#FF6B6B" start={0.8} from="right" />
      <Title words={["BINA", "AAG"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["GARAM", "KAISE?"]} y={265} size={104} highlight={[0]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Magnetron: the hidden tube hums and throws out waves.
const MwMagnetron: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Kitchen seed={82} />
      <Magnetron x={220} y={700} s={1.3} glow={prog(t, 0.2, 0.6)} />
      <Arcs x={360} y={700} dir={0} spread={60} color="#FFD60A" count={5} speed={1.2} maxR={420} start={0.4} width={14} />
      <Pill text="MAGNETRON" x={80} y={900} color="#FFB347" start={0.3} />
      <Pill text="MICROWAVES" x={380} y={480} color="#FFD60A" start={1.0} from="right" />
      <Badge x={600} y={1040} text="INVISIBLE" color="#7CF3FF" at={1.6} r={95} textScale={0.24} />
      <Title words={["ANDAR", "HAI"]} y={140} size={110} start={0} />
      <Title words={["MAGNETRON"]} y={265} size={104} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 1.6, pose: "point", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Bounce: inside the metal box a wave zigzags off the walls and lands in the bowl, which starts to glow.
const MwBounce: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const pts: [number, number][] = [[110, 500], [700, 640], [110, 800], [700, 940], [400, 1030]];
  const draw = prog(t, 0.2, 1.8, EASE_SOFT) * (pts.length - 1);
  const seg: string[] = [];
  for (let i = 0; i <= Math.floor(draw) && i < pts.length; i++) seg.push(`${pts[i][0]},${pts[i][1]}`);
  const fi = Math.floor(draw), fr = draw - fi;
  if (fi < pts.length - 1) seg.push(`${pts[fi][0] + (pts[fi + 1][0] - pts[fi][0]) * fr},${pts[fi][1] + (pts[fi + 1][1] - pts[fi][1]) * fr}`);
  const hit = prog(t, 2.0, 0.6);
  return (
    <AbsoluteFill>
      <Kitchen seed={83} top="#2B2240" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={90} y={440} width={630} height={700} rx={20} fill="#1A1430" stroke="#B9C3D6" strokeWidth={22} />
        {[100, 700].map((xx) => <rect key={xx} x={xx - 10} y={460} width={20} height={660} fill="#FFFFFF" opacity={0.15 + 0.3 * Math.abs(Math.sin(t * 6 + xx))} />)}
        <polyline points={seg.join(" ")} fill="none" stroke="#FFD60A" strokeWidth={30} opacity={0.25} strokeLinejoin="round" />
        <polyline points={seg.join(" ")} fill="none" stroke="#FFD60A" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={400} cy={1060} r={120 * hit} fill="#FF8A3D" opacity={0.35 * hit} />
        <path d="M 290 1040 Q 296 1100 400 1104 Q 504 1100 510 1040 Z" fill="#F7F7FA" stroke="#2A2F3A" strokeWidth={5} />
        <ellipse cx={400} cy={1040} rx={110} ry={22} fill="#F2A541" stroke="#2A2F3A" strokeWidth={5} />
      </svg>
      <Pill text="METAL DEEWAR" x={130} y={560} color="#B9C3D6" start={0.6} />
      <Title words={["TAKRA-TAKRA"]} y={140} size={100} start={0} />
      <Title words={["KHAANE", "MEIN!"]} y={265} size={104} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: 2.0, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Water: a magnifier over the food reveals tiny water molecules wiggling.
const MwWater: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const lens = prog(t, 0.3, 0.8, EASE_POP);
  const mols: [number, number][] = [[300, 640], [470, 600], [380, 760], [230, 800], [540, 780], [420, 900]];
  return (
    <AbsoluteFill>
      <Kitchen seed={84} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 180 1080 Q 190 1170 400 1176 Q 610 1170 620 1080 Z" fill="#F7F7FA" stroke="#2A2F3A" strokeWidth={6} />
        <ellipse cx={400} cy={1080} rx={220} ry={40} fill="#F2A541" stroke="#2A2F3A" strokeWidth={6} />
        <circle cx={390} cy={740} r={250 * lens} fill="#0E2A4A" stroke="#E8EEF8" strokeWidth={16} />
        <line x1={400} y1={1060} x2={400 - 30 * lens} y2={990} stroke="#E8EEF8" strokeWidth={10} opacity={lens} />
      </svg>
      {mols.map(([x, y], i) => <WaterMolecule key={i} x={x + Math.sin(t * 2 + i) * 8} y={y} s={0.6 * lens} rot={Math.sin(t * 1.5 + i * 2) * 25 + i * 60} opacity={prog(t, 0.6 + i * 0.12, 0.4)} />)}
      <Pill text="H2O" x={110} y={460} color="#7CC8FF" start={1.0} />
      <Badge x={640} y={500} text="KHILADI!" color={HIGHLIGHT} at={Math.max(1.8, 2.4)} r={90} textScale={0.27} />
      <Title words={["PAANI", "KE"]} y={140} size={110} start={0} />
      <Title words={["MOLECULES"]} y={265} size={104} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 2.2, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: the oven shakes, the timer flashes, a "?" pops.
const MwRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.2], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 700px" }}>
        <Kitchen seed={85} top="#4A1F3F" />
        <MicrowaveOven id="mwr" x={80} y={500} w={680} h={420} glow={0.5 + 0.5 * Math.abs(Math.sin(t * 5))} spin={t * 140} text={Math.floor(t * 3) % 2 ? "0:00" : "??"} />
      </AbsoluteFill>
      <Badge x={620} y={1020} text="?" color={HIGHLIGHT} at={0.5} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["RUKO!"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["EK", "TWIST..."]} y={265} size={100} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.0, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Flip: water molecules flip back and forth with the wave; a counter races to 2,450,000,000.
const MwFlip: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const flip = Math.sign(Math.sin(t * 18)) * 90;
  const n = Math.round(2450000000 * prog(t, 0.4, Math.max(1.2, total * 0.6), EASE_SOFT));
  return (
    <AbsoluteFill>
      <Kitchen seed={86} top="#1F2A57" />
      <Waveform x={80} y={470} w={680} h={120} color="#FFD60A" freq={2.2} thick={12} bars={26} start={0.1} />
      {[[200, 760], [400, 720], [600, 760], [300, 930], [500, 930]].map(([x, y], i) => <WaterMolecule key={i} x={x} y={y} s={0.75} rot={flip + i * 4} charges />)}
      <div style={{ position: "absolute", left: 60, width: 760, top: 1060, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 78, color: HIGHLIGHT, textShadow: "0 0 30px #000, 0 8px 0 rgba(0,0,0,0.4)", fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-US")}</div>
      <Pill text="1 SECOND MEIN" x={230} y={620} color="#7CF3FF" start={0.3} from="right" />
      <Title words={["DHAI", "ARAB"]} y={140} size={116} highlight={[0, 1]} start={0} />
      <Title words={["BAAR", "PALTI!"]} y={265} size={104} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.8, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Heat: molecules jostle and glow orange; the thermometer climbs and steam rises.
const MwHeat: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const heat = prog(t, 0.2, Math.max(1.5, total * 0.7), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Kitchen seed={87} top="#57261F" />
      {[[180, 620], [350, 560], [520, 640], [250, 790], [440, 780], [330, 950], [560, 900]].map(([x, y], i) => (
        <WaterMolecule key={i} x={x + Math.sin(t * 16 + i * 3) * 18 * heat} y={y + Math.cos(t * 14 + i) * 18 * heat} s={0.55} rot={Math.sin(t * 20 + i) * 60} glow={heat} />
      ))}
      <Burst x={360} y={760} r={260} at={1.0} colors={["#FFD60A", "#FF7A3D"]} />
      <Wisps x={360} y={1080} h={420} w={360} n={5} amount={heat} color="#FFFFFF" speed={0.6} />
      <Thermometer x={700} y={1060} h={520} value={0.15 + 0.8 * heat} text={`${Math.round(20 + 70 * heat)}°`} />
      <Pill text="RAGAD!" x={80} y={440} color="#FF7A3D" start={0.4} />
      <Title words={["RAGAD", "SE"]} y={140} size={110} start={0} />
      <Title words={["GARMI!"]} y={265} size={110} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.6, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Payoff: 1945 lab. A radar magnetron hums next to a shirt pocket; the chocolate bar inside melts.
// Then the first microwave oven pops up.
const MwChoco: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const melt = prog(t, 0.8, Math.max(1.5, total * 0.35), EASE_SOFT);
  const ovenAt = Math.max(3.0, total * 0.6);
  const oven = prog(t, ovenAt, STD, EASE_POP);
  return (
    <Shake at={[ovenAt]}>
      <Kitchen seed={88} top="#2E2A1A" bottom="#120F08" />
      <Magnetron x={150} y={560} s={0.8} />
      <Arcs x={240} y={560} dir={20} spread={40} color="#FFD60A" count={4} speed={1.1} maxR={300} start={0.2} width={10} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - oven }}>
        <rect x={330} y={470} width={380} height={460} rx={30} fill="#3E6FB8" stroke="#1C2F55" strokeWidth={8} />
        <path d="M 330 600 L 710 600" stroke="#1C2F55" strokeWidth={8} />
      </svg>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - oven }}><ChocolateBar x={520} y={640} s={0.8} melt={melt} rot={-6} /></div>
      <Badge x={190} y={420} text="1945" color={HIGHLIGHT} at={0.2} r={80} textScale={0.36} />
      {t < ovenAt && <Pill text="PIGHAL GAYI!" x={360} y={960} color="#C68B59" start={1.4} from="right" />}
      <div style={{ position: "absolute", inset: 0, opacity: oven, transform: `translateY(${(1 - oven) * 200}px)` }}>
        <MicrowaveOven id="mwc" x={90} y={760} w={560} h={340} glow={1} spin={t * 80} text="1:00" />
      </div>
      {t > ovenAt && <Pill text="PEHLA MICROWAVE!" x={70} y={1120} color={HIGHLIGHT} start={ovenAt + 0.3} />}
      <Title words={["1945"]} y={140} size={110} highlight={[0]} start={0} />
      <Title words={["CHOCOLATE", "PIGHLI!"]} y={265} size={88} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "pointLeft", face: "laugh" }, { at: ovenAt, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 022: pyaaz kaatne par aansu kyun =================
// Hook: a big watering eye above an onion being chopped; green gas curls up between them.
const PyHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const chop = Math.abs(Math.sin(t * 5));
  const cam = interpolate(t, [0, 3], [1.1, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Kitchen seed={91} top="#1F3A2E" bottom="#08140F" />
        <Wisps x={380} y={1000} h={420} w={260} n={6} amount={1} color="#C6F27A" speed={0.7} />
        <Eye id="pyh" x={400} y={560} s={0.9} red={0.6} tear={1} squint={0.3} />
        <Onion x={380} y={1050} s={0.75} cut={1} />
        <Knife x={330} y={880 + chop * 110} s={0.8} rot={-8} />
      </AbsoluteFill>
      <Title words={["PYAAZ", "=", "AANSU"]} y={140} size={96} highlight={[2]} start={0} />
      <Title words={["PAR", "GAS", "NAHI?"]} y={265} size={96} highlight={[1]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Cells: zoom into onion cells; yellow sulfur dots and green enzyme dots sit in separate compartments.
const PyCells: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 1], [0.6, 1], { ...clamp, easing: EASE_POP });
  return (
    <AbsoluteFill>
      <Kitchen seed={92} top="#3A1F3A" />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "400px 760px" }}>
        <CellGrid x={100} y={460} cols={3} rows={3} size={200} broken={0} />
      </AbsoluteFill>
      <Pill text="SULFUR" x={90} y={1080} color="#FFD60A" start={0.6} />
      <Pill text="ENZYME" x={420} y={1080} color="#34F5C5" start={1.2} from="right" />
      <Title words={["ALAG-ALAG"]} y={140} size={110} highlight={[0]} start={0} />
      <Title words={["BAND!"]} y={265} size={110} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 1.8, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Cut: a knife sweeps through the cells; walls crack and the dots mix.
const PyCut: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const sweep = prog(t, 0.3, 0.7, EASE_SOFT);
  const broken = prog(t, 0.7, 1.0, EASE_SOFT);
  return (
    <Shake at={[0.8]}>
      <Kitchen seed={93} top="#3A1F3A" />
      <CellGrid x={100} y={460} cols={3} rows={3} size={200} broken={broken} />
      <Knife x={-200 + sweep * 900} y={760} s={0.9} rot={0} />
      <Burst x={400} y={760} r={240} at={0.8} colors={["#FFD60A", "#34F5C5"]} />
      <Pill text="MIX!" x={300} y={1080} color={HIGHLIGHT} start={1.3} />
      <Title words={["CHAAKU", "CHALA..."]} y={140} size={96} start={0} />
      <Title words={["SAB", "MIX!"]} y={265} size={110} highlight={[1]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.4, pose: "pointLeft", face: "laugh" }]} />
    </Shake>
  );
};

// Gas: mixed cells at the bottom; green gas rises out and becomes a label.
const PyGas: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const gas = prog(t, 0.6, Math.max(1, total * 0.4), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Kitchen seed={94} top="#1F3A2E" bottom="#08140F" />
      <CellGrid x={160} y={880} cols={3} rows={1} size={170} broken={1} />
      <Wisps x={415} y={900} h={420} w={420} n={7} amount={gas} color="#C6F27A" speed={0.6} />
      <GasRipples x={415} y={560} r={150 * gas + 1} id="pyg" color="#9BE564" speed={0.6} strength={gas} />
      <Pill text="ENZYMES" x={80} y={1080} color="#34F5C5" start={0.3} />
      <Pill text="NAYI GAS!" x={290} y={530} color="#C6F27A" start={Math.max(1.4, total * 0.45)} />
      <Title words={["NAYI"]} y={140} size={116} start={0} />
      <Title words={["GAS", "BANI!"]} y={265} size={110} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: 1.8, pose: "lookUp", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: a whole onion spins and wobbles; "?" pops.
const PyRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "400px 760px" }}>
        <Kitchen seed={95} top="#4A1F3F" />
        <Onion x={400} y={780} s={1.3} rot={Math.sin(t * 4) * 14} />
      </AbsoluteFill>
      <Badge x={640} y={1030} text="?" color={HIGHLIGHT} at={0.5} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["ASLI", "TWIST"]} y={140} size={110} highlight={[1]} start={0} />
      <Title words={["ABHI", "BAAKI!"]} y={265} size={104} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.0, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Rise: gas climbs from the cut onion straight up into the eye, which starts to sting.
const PyRise: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const reach = prog(t, 0.3, Math.max(1.2, total * 0.55), EASE_SOFT);
  return (
    <AbsoluteFill>
      <Kitchen seed={96} top="#1F3A2E" bottom="#08140F" />
      <Wisps x={400} y={1060} h={200 + 420 * reach} w={220} n={6} amount={1} color="#C6F27A" speed={0.8} />
      <Eye id="pyr" x={400} y={520} s={0.75} red={reach * 0.5} squint={reach * 0.4} look={0} />
      <Onion x={400} y={1090} s={0.6} cut={1} />
      <Arrow x1={640} y1={1000} x2={640} y2={640} color="#C6F27A" start={0.5} />
      <Pill text="SEEDHI UPAR!" x={420} y={760} color="#C6F27A" start={0.9} from="right" />
      <Title words={["SEEDHI"]} y={140} size={116} start={0} />
      <Title words={["AANKHON", "TAK!"]} y={265} size={104} highlight={[0]} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: 1.6, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Tears: close-up eye goes red, nerves spark, then tears well up and wash the gas away.
const PyTears: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const mid = Math.max(1.4, total * 0.45);
  const red = prog(t, 0.2, 1.0, EASE_SOFT);
  const tear = prog(t, mid, 1.2, EASE_SOFT);
  return (
    <AbsoluteFill>
      <Kitchen seed={97} top="#3A1F2A" />
      <Wisps x={400} y={760} h={260} w={320} n={5} amount={1 - tear} color="#C6F27A" speed={0.9} />
      <Eye id="pyt" x={410} y={680} s={1.25} red={red} tear={tear} squint={red * 0.5} />
      <Pill text="NERVES: JALAN!" x={70} y={430} color="#FF6B6B" start={0.4} />
      <Pill text="AANSU = DHULAI" x={170} y={1080} color="#7CC8FF" start={mid} from="right" />
      <Title words={["JALAN!"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["AANSU", "AAYE"]} y={265} size={104} start={mid} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "shock", face: "shock" }, { at: mid, pose: "point", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Payoff: the enzyme is found, a tearless onion is made, and a gold Ig Nobel trophy pops up.
const PyNobel: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.3), c = Math.max(3.4, total * 0.62);
  return (
    <Shake at={[b]}>
      <Kitchen seed={98} top="#2A1E6A" bottom="#0B0F33" />
      <Onion x={250} y={790} s={0.85} rot={Math.sin(t * 2) * 6} />
      <Pill text="ENZYME MILA!" x={70} y={430} color="#34F5C5" start={0.4} />
      <Badge x={250} y={1060} text="NO AANSU" color="#34F5C5" at={c} r={95} textScale={0.24} />
      <Trophy x={590} y={720} s={0.9} at={b} label="IG NOBEL 2013" />
      <Burst x={590} y={720} r={300} at={b} />
      <Title words={["IG", "NOBEL", "PRIZE!"]} y={140} size={96} highlight={[1]} start={0} />
      <Title words={["BINA", "AANSU", "PYAAZ!"]} y={265} size={96} highlight={[1]} start={c} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: b, pose: "cheer", face: "laugh" }, { at: c, pose: "pointLeft", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 023: heeron ki baarish (Neptune / Uranus) =================
const DR_TOP = "#0A1A4A", DR_BOT = "#020616";
const NEP_BANDS = ["#3E7BFA", "#3168E0", "#4F8CFF", "#2C5CCF", "#4A86F5", "#2A55C0"];
const URA_BANDS = ["#8FE3E8", "#7AD3DC", "#9DEBEF", "#6CC6D1", "#8ADCE3", "#66BCC8"];
const DrSpace: React.FC<{ seed: number; top?: string }> = ({ seed, top = DR_TOP }) => (
  <>
    <Sky top={top} bottom={DR_BOT} />
    <Stars seed={seed} drift={5} />
  </>
);
// Diamonds falling across the frame (foreground rain); every diamond loops top to bottom.
const DiamondRain: React.FC<{ n?: number; y0?: number; y1?: number; x0?: number; x1?: number; s?: number; speed?: number; amount?: number }> = ({ n = 10, y0 = 380, y1 = 1250, x0 = 60, x1 = 760, s = 0.45, speed = 0.45, amount = 1 }) => {
  const t = useT();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ph = (t * speed * (0.8 + (i % 4) * 0.15) + i * 0.137) % 1;
        const x = x0 + (((i * 61) % 100) / 100) * (x1 - x0) + Math.sin(t * 2 + i) * 12;
        const y = y0 + ph * (y1 - y0);
        const o = Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 6) * amount;
        return <Diamond key={i} x={x} y={y} s={s * (0.7 + (i % 3) * 0.2)} rot={Math.sin(t * 3 + i) * 25} opacity={o} sparkle={i % 2} />;
      })}
    </>
  );
};

// Hook: a big blue Neptune with diamonds raining past the camera.
const DrHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <DrSpace seed={51} />
        <RingedPlanet id="drh" x={400} y={760} r={270} rings={0} bands={NEP_BANDS} spin={0.8} tilt={-8} />
        <DiamondRain n={12} s={0.5} speed={0.5} />
      </AbsoluteFill>
      <Diamond x={400} y={760} s={1.5} glow={1} pop={prog(t, 0.2, STD, EASE_POP)} rot={Math.sin(t * 2) * 8} />
      <Title words={["HEERON", "KI"]} y={140} size={100} highlight={[0]} start={0} />
      <Title words={["BAARISH?!"]} y={265} size={110} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.8, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Giants: Neptune slides in, then tilted Uranus; "ICE GIANTS" badge pops.
const DrGiants: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const u = Math.max(1.2, total * 0.35), b = Math.max(2.4, total * 0.65);
  const nIn = prog(t, 0, 0.7, EASE_POP), uIn = prog(t, u, 0.7, EASE_POP);
  return (
    <AbsoluteFill>
      <DrSpace seed={52} />
      <RingedPlanet id="drgn" x={280 - (1 - nIn) * 500} y={640} r={170} rings={0} bands={NEP_BANDS} spin={0.8} />
      <RingedPlanet id="drgu" x={570 + (1 - uIn) * 600} y={970} r={130} rings={0.6} ringThin={0.5} tilt={82} bands={URA_BANDS} ringColor="#CFEFF5" spin={0.6} />
      <Pill text="NEPTUNE" x={90} y={850} color="#4F8CFF" start={0.4} />
      <Pill text="URANUS" x={420} y={1130} color="#8FE3E8" start={u + 0.2} from="right" />
      <Badge x={630} y={560} text="ICE GIANTS" color={HIGHLIGHT} at={b} r={110} textScale={0.24} />
      <Title words={["NEPTUNE"]} y={140} size={110} highlight={[0]} start={0} />
      <Title words={["+", "URANUS"]} y={265} size={104} start={u} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: u, pose: "point", face: "laugh" }, { at: b, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Methane: zoom from the planet into one big CH4 molecule; carbon and hydrogen get labels; small molecules drift behind.
const DrMethane: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const z = interpolate(t, [0, 0.9], [0.3, 1], { ...clamp, easing: EASE_POP });
  const c = Math.max(1.4, total * 0.4), h = Math.max(2.4, total * 0.7);
  return (
    <AbsoluteFill>
      <DrSpace seed={53} top="#0E2A6A" />
      <RingedPlanet id="drmb" x={540} y={760} r={600} rings={0} bands={NEP_BANDS} spin={0.3} opacity={0.35} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Methane key={i} x={100 + ((i * 173) % 640) + Math.sin(t + i) * 20} y={480 + ((i * 251) % 700) - ((t * 30) % 60)} s={0.35} rot={t * 30 + i * 50} labels={false} opacity={0.45} />
      ))}
      <Methane x={400} y={770} s={1.6 * z} rot={Math.sin(t * 1.5) * 12} />
      <Pill text="CARBON" x={70} y={1060} color="#9FB3C8" start={c} />
      <Pill text="HYDROGEN" x={360} y={1060} color="#FFFFFF" start={h} from="right" />
      <Title words={["METHANE"]} y={140} size={116} highlight={[0]} start={0} />
      <Title words={["=", "C", "+", "H"]} y={265} size={104} start={c} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: h, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Deep: a probe sinks down a depth ruler; arrows squeeze it harder and the thermometer climbs.
const DrDeep: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const d = prog(t, 0.2, Math.max(2, total * 0.85), EASE_SOFT);
  const py = 470 + d * 600;
  return (
    <AbsoluteFill>
      <Sky top={`rgb(${40 - d * 30}, ${90 - d * 60}, ${190 - d * 120})`} bottom="#05081C" />
      <IceGiantCut id="drdc" x={540} y={1900} r={900} reveal={0} />
      <DepthRuler x={110} y0={460} y1={1100} maxKm={8000} step={2000} at={d * 8000} />
      <AirPress x0={260} x1={520} y={py - 20} density={d} color="#7CF3FF" len={260} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(390 ${py}) scale(${1 - d * 0.25} ${1 - d * 0.1})`}>
          <rect x={-55} y={-35} width={110} height={70} rx={30} fill="#E8EEF8" stroke="#2A2F3A" strokeWidth={6} />
          <circle cx={0} cy={0} r={18} fill="#3B82F6" />
        </g>
      </svg>
      <Thermometer x={650} y={1000} h={420} value={0.1 + d * 0.85} color="#FF5A4E" />
      <Pill text="PRESSURE ↑" x={250} y={1130} color="#7CF3FF" start={0.6} />
      <Pill text="GARMI ↑" x={560} y={460} color="#FF6B6B" start={Math.max(1.4, total * 0.45)} from="right" />
      <Title words={["AUR", "GEHRA..."]} y={140} size={104} start={0} />
      <Title words={["AUR", "GARAM!"]} y={265} size={104} highlight={[1]} start={Math.max(1.4, total * 0.45)} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: total * 0.5, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: Neptune spins up close, glinting diamonds orbit it, a "?" badge bounces.
const DrRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.25], { ...clamp, easing: EASE_SOFT });
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "400px 760px" }}>
        <DrSpace seed={54} top="#1A1060" />
        <RingedPlanet id="drr" x={400} y={760} r={230} rings={0} bands={NEP_BANDS} spin={2} />
        {[0, 1, 2].map((i) => {
          const a = t * 1.6 + (i * 2 * Math.PI) / 3;
          return <Diamond key={i} x={400 + Math.cos(a) * 320} y={760 + Math.sin(a) * 110} s={0.5} opacity={Math.sin(a) > -0.2 ? 1 : 0.35} />;
        })}
      </AbsoluteFill>
      <Badge x={650} y={1040} text="?" color={HIGHLIGHT} at={0.5} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["BADA"]} y={140} size={116} start={0} />
      <Title words={["TWIST!"]} y={265} size={116} highlight={[0]} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "wave", face: "laugh" }, { at: 1.0, pose: "think", face: "think" }]} />
    </Shake>
  );
};

// Split: 8,000 km down, heat glows, the methane molecule bursts apart; the carbon stays.
const DrSplit: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.4, total * 0.4);
  const split = prog(t, b, 0.6, EASE_IN);
  const heat = prog(t, 0.2, b, EASE_SOFT);
  return (
    <Shake at={[b]}>
      <Sky top="#3A1240" bottom="#0A0418" />
      <GasRipples x={400} y={760} r={260} id="drs" color="#FF8A3D" speed={0.6} strength={heat * (1 - 0.7 * split)} />
      <Methane x={400} y={760} s={1.5} rot={Math.sin(t * 9) * 6 * (1 - split) + split * 40} split={split} glow={heat * (1 - split)} />
      <Burst x={400} y={760} r={260} at={b} />
      <Flash at={[b]} color="#FFE9A8" strength={0.35} />
      <Pill text="8,000 KM NEECHE" x={70} y={440} color={HIGHLIGHT} start={0.2} />
      <Pill text="CARBON ALAG!" x={200} y={1080} color="#9FB3C8" start={b + 0.4} from="right" />
      <Title words={["METHANE"]} y={140} size={110} start={0} />
      <Title words={["TOOTI!"]} y={265} size={116} highlight={[0]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: b, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Rain: the planet is cut open; diamonds rain through the icy layer toward the core; a big gem pops beside.
const DrRain: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const open = prog(t, 0.1, 0.8, EASE_POP);
  const c = Math.max(1.6, total * 0.5);
  return (
    <AbsoluteFill>
      <DrSpace seed={55} />
      <IceGiantCut id="drc" x={420} y={800} r={320} reveal={open} diamonds={prog(t, 0.5, 0.6)} heat={0.5} labels />
      <Pill text="THEORY" x={70} y={430} color="#C084FC" start={0.1} />
      <Diamond x={640} y={1090} s={0.9} glow={1} pop={prog(t, c, STD, EASE_POP)} />
      <Pill text="CORE TAK!" x={90} y={1150} color={HIGHLIGHT} start={c} />
      <Title words={["HEERON", "KI"]} y={140} size={100} highlight={[0]} start={0} />
      <Title words={["BAARISH!"]} y={265} size={110} start={0.15} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: c, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Lab payoff: a laser hits a plastic bottle, it crushes in a flash, and tiny real diamonds sparkle out.
const DrLab: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.4, total * 0.3), c = Math.max(2.8, total * 0.6);
  const sq = prog(t, b, 0.25, EASE_IN);
  return (
    <Shake at={[b]}>
      <Sky top="#1B1F3A" bottom="#07091A" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} y1={420 + i * 90} x2={1080} y2={420 + i * 90} stroke="#FFFFFF" strokeWidth={2} opacity={0.05} />)}
        <rect x={40} y={1040} width={780} height={40} rx={10} fill="#3A4466" />
        <rect x={40} y={440} width={140} height={90} rx={16} fill="#5E5CE6" stroke="#2A2F3A" strokeWidth={6} />
        <circle cx={180} cy={485} r={16} fill="#FF3B30" />
      </svg>
      <Ray x1={190} y1={485} x2={420} y2={880} color="#FF3B30" width={14} start={0.5} />
      <PlasticBottle x={420} y={1040} s={1} squash={sq} glow={prog(t, b, 0.3) * (1 - prog(t, c, 0.8))} />
      <Burst x={420} y={900} r={260} at={b} />
      <Flash at={[b]} strength={0.5} />
      {[[250, 870], [600, 850], [440, 700]].map(([x, y], i) => (
        <Diamond key={i} x={x} y={y + Math.sin(t * 3 + i) * 10} s={0.55} glow={1} pop={prog(t, c + i * 0.2, STD, EASE_POP)} />
      ))}
      <Pill text="LASER" x={30} y={570} color="#FF3B30" start={0.4} />
      <Pill text="PLASTIC" x={300} y={1100} color="#8FD3FF" start={0.9} from="right" />
      <Badge x={660} y={980} text="SACH MEIN!" color={HIGHLIGHT} at={c + 0.4} r={100} textScale={0.24} />
      <Title words={["LAB", "MEIN"]} y={140} size={104} start={0} />
      <Title words={["HEERE", "BANE!"]} y={265} size={110} highlight={[0]} start={c} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: b, pose: "shock", face: "shock" }, { at: c, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// ================= Short 024: dinosaur ke time din chhota =================
const DN_TOP = "#2B1660", DN_BOT = "#07061A";
const DnSpace: React.FC<{ seed: number; top?: string }> = ({ seed, top = DN_TOP }) => (
  <>
    <Sky top={top} bottom={DN_BOT} />
    <Stars seed={seed} drift={5} />
  </>
);
// A pop-in wrapper for full-frame svg parts (scales around a point).
const PopAt: React.FC<{ x: number; y: number; at: number; children: React.ReactNode }> = ({ x, y, at, children }) => {
  const t = useT();
  const p = prog(t, at, STD, EASE_POP);
  if (p <= 0) return null;
  return <AbsoluteFill style={{ transform: `scale(${p})`, transformOrigin: `${x}px ${y}px`, opacity: Math.min(1, p * 2) }}>{children}</AbsoluteFill>;
};

// Hook: a dinosaur rides a fast-spinning Earth; the day clock whizzes round and lands on 23.5.
const DnHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  const spin = (t * 4) % 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <DnSpace seed={61} />
        <SpeedLines y0={420} y1={1250} count={12} speed={1400} opacity={0.25} />
        <Planet id="dnh" x={400} y={1060} r={300} rot={t * 160} />
        <Dinosaur x={400} y={768} s={0.55} walk={1} />
      </AbsoluteFill>
      <DayClock x={690} y={560} r={105} fill={t < 1.2 ? spin : 23.5 / 24} text="23.5" sub="GHANTE" />
      <Title words={["DINO", "KA", "DIN"]} y={140} size={100} highlight={[0]} start={0} />
      <Title words={["CHHOTA?!"]} y={265} size={110} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 2.0, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Fossil: a dino walks past, a fossil shell rises out of the rock; "7 CRORE SAAL" badge pops.
const DnFossil: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const rise = prog(t, 0.1, 0.8, EASE_POP);
  const b = Math.max(1.0, total * 0.3);
  return (
    <AbsoluteFill>
      <Sky top="#5A2E1E" bottom="#1A0C08" />
      <Dinosaur x={-200 + t * 160} y={1180} s={0.35} opacity={0.3} color="#3A2418" belly="#3A2418" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 0 1120 Q 300 1080 560 1110 T 1080 1100 L 1080 1920 L 0 1920 Z" fill="#3B2316" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M 0 ${1170 + i * 40} Q 400 ${1150 + i * 40} 1080 ${1165 + i * 40}`} stroke="#5A3A26" strokeWidth={4} fill="none" opacity={0.6} />)}
      </svg>
      <FossilShell x={400} y={820 + (1 - rise) * 500} s={0.95} rot={Math.sin(t * 1.5) * 4} lines={10} glow={prog(t, b, 0.5)} />
      <Dust count={20} seed={62} color="#E9C27A" />
      <Badge x={680} y={540} text="FOSSIL!" color={HIGHLIGHT} at={b} r={110} textScale={0.3} />
      <Pill text="SEEP = CLAM SHELL" x={90} y={1130} color="#D9B98A" start={0.9} />
      <Title words={["7", "CRORE", "SAAL"]} y={140} size={100} highlight={[1]} start={0} />
      <Title words={["PURANI", "SEEP"]} y={265} size={104} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: b, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Rings: close-up shell draws one growth line per day while a sun/moon icon flips day and night; tree rings grow beside.
const DnRings: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const n = interpolate(t, [0.3, total - 0.3], [0, 16], clamp);
  const day = Math.floor(n) % 2 === 0;
  const r2 = Math.max(1.2, total * 0.4);
  const rg = prog(t, r2, 0.9, EASE_SOFT);
  return (
    <AbsoluteFill>
      <Sky top="#3A2A1A" bottom="#120A06" />
      <FossilShell x={360} y={840} s={1.25} lines={n} max={18} />
      {day
        ? <GlowSun x={660} y={530} r={55} rays={false} />
        : <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={660} cy={530} r={52} fill="#DDE6FF" /><circle cx={685} cy={515} r={46} fill="#3A2A1A" /></svg>}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: prog(t, r2, 0.3) }}>
        <circle cx={660} cy={1000} r={110} fill="#C98B4F" stroke="#6B3E1E" strokeWidth={6} />
        {Array.from({ length: Math.round(6 * rg) }, (_, i) => <circle key={i} cx={660} cy={1000} r={16 + i * 16} fill="none" stroke="#6B3E1E" strokeWidth={4} />)}
      </svg>
      <Pill text="1 LINE = 1 DIN" x={60} y={1150} color={HIGHLIGHT} start={0.6} />
      <Pill text="PED KE RINGS" x={440} y={1150} color="#C98B4F" start={r2} />
      <Title words={["ROZ", "EK"]} y={140} size={110} start={0} />
      <Title words={["NAYI", "LINE!"]} y={265} size={110} highlight={[1]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: r2, pose: "point", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Count: two bars shoot up (today 365, dino time 372), then a -30 MIN clock pops.
const DnCount: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const c = Math.max(2.2, total * 0.5);
  return (
    <Shake at={[c]}>
      <DnSpace seed={63} top="#1E2A6A" />
      <CompareBars x={70} y={1060} h={520} bw={200} gap={60} items={[{ label: "AAJ: 365", value: 0.82, color: "#3B82F6", at: 0.2 }, { label: "DINO: 372", value: 0.98, color: "#4CC38A", at: 0.8 }]} />
      <Dinosaur x={430} y={1060 - 520 * 0.98 * prog(t, 0.8, 0.7, EASE_POP)} s={0.28} walk={0} />
      <PopAt x={720} y={560} at={c}>
        <DayClock x={720} y={560} r={100} fill={23.5 / 24} text="23.5" sub="GHANTE" color="#4CC38A" />
      </PopAt>
      <Badge x={720} y={830} text="-30 MIN" color="#FF6B6B" at={c + 0.4} r={95} textScale={0.34} />
      <Title words={["372", "DIN!"]} y={140} size={116} highlight={[0]} start={0.8} />
      <Title words={["DIN", "CHHOTA"]} y={265} size={104} start={c} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: c, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Re-hook: Earth spins up close, a shadowy moon peeks from behind with a "?" badge.
const DnRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.2], { ...clamp, easing: EASE_SOFT });
  const reveal = prog(t, 0.4, 1.4, EASE_SOFT);
  return (
    <Shake at={[0.4]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "400px 800px" }}>
        <DnSpace seed={64} top="#3A1060" />
        <MoonGlobe id="dnrm" x={640 - reveal * 40} y={600} r={85} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={640 - reveal * 40} cy={600} r={88} fill="#05030F" opacity={0.75 - 0.35 * reveal} /></svg>
        <Planet id="dnr" x={380} y={860} r={260} rot={t * 120} />
      </AbsoluteFill>
      <Badge x={660} y={1060} text="?" color={HIGHLIGHT} at={0.5} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["KISNE", "KIYA?"]} y={140} size={110} start={0} />
      <Title words={["BADA", "TWIST!"]} y={265} size={110} highlight={[1]} start={Math.max(1.2, 0.9)} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.3, pose: "wave", face: "laugh" }]} />
    </Shake>
  );
};

// Brake: the moon orbits, its tide bulge drags on Earth; "BRAKE!" pops and the spin slows down.
const DnBrake: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.45);
  const slow = prog(t, b, 1.5, EASE_SOFT);
  const rot = t * 140 - slow * 70 * Math.max(0, t - b);
  const ang = -15 + t * 6;
  return (
    <AbsoluteFill>
      <DnSpace seed={65} />
      <OrbitView cx={330} cy={820} R={370} angle={ang} moonR={50} showFace={false} />
      <TideBulge x={330} y={820} r={180} angle={ang} stretch={prog(t, 0.6, 0.8)} />
      <Planet id="dnb" x={330} y={820} r={180} rot={rot} />
      <SpinArrow x={330} y={820} r={235} color={slow > 0.5 ? "#FF6B6B" : "#FFD60A"} start={0.2} />
      <Pill text="TIDES" x={460} y={560} color="#3FA9FF" start={0.7} from="right" />
      <Badge x={330} y={1150} text="BRAKE!" color="#FF3B30" at={b} r={100} textScale={0.36} />
      <Title words={["VILLAIN", "="]} y={140} size={104} start={0} />
      <Title words={["CHAAND!"]} y={265} size={116} highlight={[0]} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: b, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Away: Earth slows and the day clock fills to 24; then the moon slides away with a "+4 CM / SAAL" tag.
const DnAway: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const m = Math.max(1.8, total * 0.4);
  const fill = interpolate(t, [0.2, m], [23.5 / 24, 1], { ...clamp, easing: EASE_SOFT });
  const mv = prog(t, m, 1.6, EASE_SOFT);
  const mx = 470 + mv * 230;
  return (
    <AbsoluteFill>
      <DnSpace seed={66} />
      <Planet id="dna" x={210} y={880} r={140} rot={t * 40} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={360} y1={880} x2={mx - 60} y2={880} stroke="#9DB4FF" strokeWidth={5} strokeDasharray="14 14" opacity={0.7} />
      </svg>
      <MoonGlobe id="dnam" x={mx} y={880} r={55} />
      <Arrow x1={540} y1={1010} x2={540 + mv * 200} y2={1010} color={HIGHLIGHT} start={m} />
      <Pill text="+4 CM / SAAL" x={400} y={1080} color={HIGHLIGHT} start={m + 0.3} from="right" />
      <DayClock x={300} y={540} r={100} fill={fill} text={fill > 0.995 ? "24" : "23.5"} sub="GHANTE" />
      <Pill text="EARTH DHEEMI" x={460} y={500} color="#3B82F6" start={0.3} from="right" />
      <Title words={["DIN", "LAMBA,"]} y={140} size={104} start={0} />
      <Title words={["CHAAND", "DOOR!"]} y={265} size={104} highlight={[1]} start={m} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: m, pose: "pointLeft", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Twist (payoff): back 1.4 billion years, Earth whirls, the clock slams to 18 GHANTE with a burst.
const DnTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.8, total * 0.45);
  const fast = 1 + prog(t, 0.2, b) * 3;
  return (
    <Shake at={[b]}>
      <DnSpace seed={67} top="#5A1060" />
      <SpeedLines y0={420} y1={1250} count={18} speed={1200 * fast} opacity={0.35} />
      <Planet id="dnt" x={330} y={900} r={230} rot={t * 150 * fast} />
      <MoonGlobe id="dntm" x={680} y={1060} r={70} />
      <Pill text="140 CRORE SAAL PEHLE" x={60} y={460} color="#C084FC" start={0.2} />
      <Burst x={650} y={720} r={240} at={b} />
      <PopAt x={650} y={720} at={b}>
        <DayClock x={650} y={720} r={120} fill={18 / 24} text="18" sub="GHANTE!" color="#FF6B6B" />
      </PopAt>
      <Flash at={[b]} strength={0.4} />
      <Title words={["DIN", "SIRF"]} y={140} size={104} start={0} />
      <Title words={["18", "GHANTE!"]} y={265} size={116} highlight={[0]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: b, pose: "shock", face: "shock" }, { at: b + 1.2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};


// ================= Short 025: Mars par sunset blue kyun =================
const MB_GLOW = "#7CC4FF", MB_ORANGE = "#FF8A3D";
const RAYS4 = ["#4DA3FF", "#FF8A3D", "#FF4D4D", "#FFD23F"];

// Hook: frame 1 is a live Mars dusk, the sun sinking inside a pulsing blue halo; a rover silhouette rolls on the ridge.
const MbHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "540px 760px" }}>
        <MarsSky id="mbh" sunX={540} sunY={640 + t * 40} sunR={40} glow={0.9 + 0.1 * Math.sin(t * 3)} />
        <Rover x={180 + t * 30} y={1120} s={0.5} wheel={t * 120} silhouette />
        <Dust count={18} seed={71} color="#FFC9A0" />
      </AbsoluteFill>
      <Pill text="EARTH = ORANGE?" x={90} y={1000} color={MB_ORANGE} start={1.4} />
      <Title words={["MARS", "PAR", "SUNSET"]} y={140} size={96} highlight={[0]} start={0} />
      <Title words={["BLUE!"]} y={265} size={124} color={MB_GLOW} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.6, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Rover: Curiosity drives in, its mast camera flashes and a real-photo card pops with a 2015 badge.
const MbRover: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const drive = prog(t, 0, 1.3, EASE_SOFT);
  const b = Math.max(1.5, total * 0.4);
  const fl = t > b && t < b + 0.5 ? (t - b) / 0.5 : 0;
  return (
    <AbsoluteFill>
      <MarsSky id="mbr" sunX={820} sunY={760} sunR={26} glow={0.55} />
      <Rover x={-160 + drive * 480} y={1150} s={0.9} wheel={drive * 360} flash={fl} />
      <PopAt x={700} y={560} at={b + 0.2}>
        <div style={{ position: "absolute", left: 500, top: 410, width: 400, height: 310, background: "#FFFFFF", borderRadius: 18, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `rotate(${4 + Math.sin(t * 2) * 1.5}deg)` }}>
          <MarsSky id="mbrp" x={14} y={14} w={372} h={282} sunX={186} sunY={150} sunR={12} glow={1} ground={0.72} radius={8} />
        </div>
      </PopAt>
      <Badge x={860} y={410} text="2015" color={HIGHLIGHT} at={b + 0.6} r={72} textScale={0.36} />
      <Flash at={[b]} strength={0.35} />
      <Title words={["NASA", "KA"]} y={140} size={104} start={0} />
      <Title words={["REAL", "PHOTO!"]} y={265} size={110} highlight={[1]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: b, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Day: Mars at noon, butterscotch sky; a dust devil spins up and the colour labels slide in.
const MbDay: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.4, total * 0.45);
  return (
    <AbsoluteFill>
      <MarsSky id="mbd" sunX={300 + t * 12} sunY={470} sunR={30} day={1} glow={0} />
      <Wisps x={640} y={1150} h={420} w={150} n={6} amount={prog(t, 0.3, 1.2)} color="#F3D2A2" speed={0.9} lean={0.2} />
      <Rover x={260} y={1160} s={0.45} wheel={0} />
      <Dust count={24} seed={72} color="#FFE2B8" />
      <Pill text="BUTTERSCOTCH" x={90} y={640} color="#E8B36A" start={0.5} />
      <Pill text="PEELA-BHOORA" x={90} y={760} color="#C98B4F" start={b} />
      <Title words={["DIN", "MEIN"]} y={140} size={104} start={0} />
      <Title words={["PEELA", "AASMAAN"]} y={265} size={104} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "think" }, { at: b, pose: "pointLeft", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Thin air: Earth's air bar shoots up, Mars' barely moves (100x patli); then a dust swarm floods in.
const MbThin: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b1 = Math.max(1.2, total * 0.3);
  const b2 = Math.max(2.2, total * 0.6);
  return (
    <AbsoluteFill>
      <Sky top="#2A1830" bottom="#120A10" />
      <Stars seed={73} drift={4} />
      <CompareBars x={90} y={1060} h={480} bw={200} gap={80} items={[{ label: "EARTH", value: 1, color: "#3B82F6", at: 0.2 }, { label: "MARS", value: 0.03, color: MB_ORANGE, at: 0.7 }]} />
      <Badge x={740} y={560} text="100x" color={HIGHLIGHT} at={b1} r={120} textScale={0.42} />
      <div style={{ position: "absolute", inset: 0, opacity: prog(t, b2, 0.6) }}>
        <Dust count={70} seed={74} color="#E39B5B" />
      </div>
      <Pill text="DUST BHARPOOR!" x={420} y={880} color={MB_ORANGE} start={b2} from="right" />
      <Title words={["HAWA", "PATLI,"]} y={140} size={104} start={0} />
      <Title words={["DUST", "FULL!"]} y={265} size={110} highlight={[0]} start={b2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: b2, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: Mars spins in close with a pulsing blue ring; a big "?" badge wobbles.
const MbRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.18], { ...clamp, easing: EASE_SOFT });
  const pulse = (t * 0.8) % 1;
  return (
    <Shake at={[0.3]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 820px" }}>
        <Sky top="#3A1060" bottom="#0B0618" />
        <Stars seed={75} drift={5} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={420} cy={820} r={270 + pulse * 140} fill="none" stroke={MB_GLOW} strokeWidth={14} opacity={1 - pulse} />
        </svg>
        <Planet id="mbrh" x={420} y={820} r={260} rot={t * 50} ocean="#C1440E" land="#8E2F08" halo="#FF9A5A" />
      </AbsoluteFill>
      <Badge x={720} y={1060} text="?" color={MB_GLOW} at={0.4} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["BLUE", "KAHAN", "SE?"]} y={140} size={100} highlight={[0]} start={0} />
      <Title words={["ASLI", "RAAZ!"]} y={265} size={110} highlight={[1]} start={1.2} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.3, pose: "wave", face: "laugh" }]} />
    </Shake>
  );
};

// Earth: sunlight beam crosses Earth's air; blue dots fly off in every direction, orange/red carry on; sky turns to dusk.
const MbEarth: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = interpolate(t, [0.5, total - 0.4], [0, 1], { ...clamp, easing: EASE_SOFT });
  const b = Math.max(1.8, total * 0.55);
  return (
    <AbsoluteFill>
      <Sky top={mix("#2F7BFF", "#2A1E6E", k)} bottom={mix("#9FD0FF", "#FF7A2F", k)} />
      <GlowSun x={130} y={760} r={70} rays={false} core="#FFFDF2" halo={mix("#FFE38A", "#FF6A2F", k)} />
      <LightScatter x1={190} x2={940} y={760} colors={RAYS4} scatter={[0.95, 0.05, 0.05, 0.2]} cone={[180, 10, 10, 40]} n={48} seed={76} start={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0 1100 Q 300 1050 640 1090 T 1080 1070 V1920 H0z" fill={mix("#244A8C", "#3A1C4A", k)} />
      </svg>
      <Pill text="HAWA = BLUE BIKHERE" x={80} y={960} color="#4DA3FF" start={0.6} />
      <Badge x={760} y={560} text="ORANGE!" color={MB_ORANGE} at={b} r={120} textScale={0.36} />
      <Title words={["EARTH", "PAR"]} y={140} size={104} start={0} />
      <Title words={["BLUE", "BIKHRA!"]} y={265} size={108} highlight={[0]} start={0.4} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: b, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Dust: big Mars dust grains wobble in the beam; orange/red/yellow scatter off, blue goes straight through.
const MbDust: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.8, total * 0.5);
  const grains = [[330, 690, 30], [470, 830, 24], [600, 700, 34], [730, 820, 26], [400, 900, 20], [680, 610, 22]];
  return (
    <AbsoluteFill>
      <Sky top="#2B1830" bottom="#5A2A1A" />
      <Stars seed={77} drift={3} />
      <GlowSun x={110} y={760} r={60} rays={false} core="#FFFDF2" halo="#FFD9A0" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {grains.map(([gx, gy, r], i) => {
          const p = prog(t, 0.1 + i * 0.12, 0.5, EASE_POP);
          return <g key={i} transform={`translate(${gx + Math.sin(t * 1.3 + i) * 10} ${gy + Math.cos(t * 1.1 + i) * 10}) scale(${p})`}><circle r={r} fill="#B8612F" /><circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.35} fill="#E39B5B" /></g>;
        })}
      </svg>
      <LightScatter x1={170} x2={950} y={760} colors={RAYS4} scatter={[0.1, 0.9, 0.9, 0.85]} cone={[8, 170, 170, 170]} n={52} seed={78} start={0.3} />
      <Pill text="PERFECT SIZE" x={80} y={1000} color={MB_ORANGE} start={0.6} />
      <Badge x={760} y={930} text="AAGE!" color={MB_GLOW} at={b} r={110} textScale={0.36} />
      <Title words={["MARS", "KI"]} y={140} size={104} start={0} />
      <Title words={["DUST!"]} y={265} size={116} highlight={[0]} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: b, pose: "shock", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Twist (payoff): full Mars dusk; the blue halo swells around the sun with a burst; labels point at blue (near sun) vs orange (rest).
const MbTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.4);
  const g = 0.35 + prog(t, 0.2, b, EASE_SOFT) * 0.75;
  return (
    <Shake at={[b]}>
      <MarsSky id="mbt" sunX={500} sunY={780 + t * 15} sunR={42} glow={g} />
      <Burst x={500} y={790} r={260} at={b} colors={["#E6F6FF", "#3D7FD6"]} />
      <Rover x={220} y={1150} s={0.5} silhouette wheel={0} />
      <Pill text="BLUE: SOORAJ KE PAAS" x={70} y={450} color={MB_GLOW} start={b} />
      <Arrow x1={330} y1={540} x2={450} y2={700} color={MB_GLOW} start={b + 0.2} />
      <Pill text="BAAKI: ORANGE" x={520} y={1000} color={MB_ORANGE} start={b + 0.7} from="right" />
      <Flash at={[b]} strength={0.3} />
      <Title words={["SOORAJ", "KE", "PAAS"]} y={140} size={96} start={0} />
      <Title words={["SIRF", "BLUE!"]} y={265} size={116} highlight={[1]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "think" }, { at: b, pose: "shock", face: "shock" }, { at: b + 1.2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};


// ================= Short 026: naya saal sabse pehle kahan =================
const NY_NIGHT = "#0B0F3A", NY_SEA = "#0E3A6B", NY_PINK = "#FF4FD8", NY_RED = "#FF4D6D";
const NyWater: React.FC<{ top?: number }> = ({ top = 1000 }) => <Ocean top={top} color="#1E5FA8" deep="#071D3A" speed={0.6} />;

// Hook: frame 1 is fireworks already bursting over a tiny island at night; India's clock spins to 3:30.
const NyHook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.15, 1], { ...clamp, easing: EASE_SOFT });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "620px 800px" }}>
        <Sky top="#120A4A" bottom="#1A1050" />
        <Stars seed={81} drift={4} />
        <Firework x={640} y={560} at={-0.3} r={190} />
        <Firework x={420} y={470} at={0.5} r={150} color="#4DD2FF" color2="#FFD60A" />
        <Firework x={760} y={660} at={1.2} r={170} color={NY_PINK} color2="#FFFFFF" />
        <Firework x={540} y={500} at={2.0} r={200} color="#7CFF6B" color2="#FFD60A" />
        <NyWater top={1060} />
        <Island x={620} y={1070} s={0.6} lights={1} />
      </AbsoluteFill>
      <ClockFace x={230} y={690} r={110} hour={3} min={30} spin={6} start={0.1} label="INDIA" />
      <Pill text="KAHAN??" x={90} y={930} color={NY_PINK} start={1.6} />
      <Title words={["DOPAHAR", "3:30,"]} y={140} size={100} start={0} />
      <Title words={["NAYA", "SAAL!"]} y={265} size={120} highlight={[0, 1]} start={0.1} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.7, pose: "think", face: "think" }]} />
    </AbsoluteFill>
  );
};

// Island: daylight Pacific, the camera drifts to Kiritimati; a "#1" badge pops and birds cross.
const NyIsland: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.4, total * 0.5);
  const z = interpolate(t, [0, total], [1, 1.12], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 1000px" }}>
        <Sky top="#2D8CFF" bottom="#9ED8FF" />
        <GlowSun x={200} y={560} r={70} rays />
        <Birds y={560} n={5} speed={140} s={0.8} />
        <NyWater top={1000} />
        <Island x={460} y={1010} s={0.85} />
      </AbsoluteFill>
      <Pill text="PACIFIC OCEAN" x={80} y={700} color="#4DA3FF" start={0.4} />
      <Badge x={760} y={600} text="#1" color={HIGHLIGHT} at={b} r={110} textScale={0.5} />
      <Title words={["KIRIBATI", "KA"]} y={140} size={100} start={0} />
      <Title words={["KIRITIMATI!"]} y={265} size={108} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: b, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Clocks: London's clock shows 10:00 while Kiritimati's spins 14 hours ahead to midnight; +14 badge stamps.
const NyClock: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.5);
  return (
    <AbsoluteFill>
      <Sky top="#2A1E7A" bottom="#0B0F33" />
      <Stars seed={82} drift={3} />
      <ClockFace x={260} y={640} r={140} hour={10} start={0.1} color="#4DA3FF" label="LONDON" />
      <ClockFace x={640} y={880} r={160} hour={12} spin={14} start={0.5} dur={Math.max(1.2, b - 0.6)} color={NY_PINK} label="KIRITIMATI" />
      <Arrow x1={380} y1={720} x2={500} y2={800} color={HIGHLIGHT} start={0.7} />
      <Badge x={260} y={1010} text="+14" color={HIGHLIGHT} at={b} r={110} textScale={0.45} />
      <Title words={["GHADI", "SABSE"]} y={140} size={104} start={0} />
      <Title words={["AAGE!"]} y={265} size={120} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: b, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Shared Kiribati map: three island groups, the date line, and a calendar on each side.
const NY_LINE: [number, number][] = [[360, 430], [360, 700], [360, 960], [360, 1130]];
const NY_BENT: [number, number][] = [[360, 430], [935, 700], [935, 960], [360, 1130]];
const NyMap: React.FC<{ bend: number; lineStart: number; flipAt?: number; calAt: number }> = ({ bend, lineStart, flipAt, calAt }) => (
  <>
    <Sky top="#0E4C8A" bottom="#0A2F5C" />
    <Island x={200} y={930} s={0.3} sway={0.6} />
    <Island x={560} y={990} s={0.3} sway={0.6} />
    <Island x={810} y={900} s={0.3} sway={0.6} />
    <Pill text="GILBERT" x={90} y={960} color="#4DA3FF" start={0.2} />
    <Pill text="PHOENIX" x={370} y={1010} color="#4DA3FF" start={0.35} />
    <Pill text="LINE" x={720} y={975} color="#4DA3FF" start={0.5} />
    <DateLine pts={NY_LINE} bentPts={NY_BENT} bend={bend} start={lineStart} color={NY_RED} />
    <CalendarPage x={190} y={580} w={210} day="MON" month="DIN 1" color={NY_RED} enter={calAt} tilt={-4} />
    <CalendarPage x={680} y={560} w={210} day="SUN" month="DIN 2" nextDay="MON" nextMonth="DIN 1" flipAt={flipAt} color="#7A5CFF" enter={calAt + 0.3} tilt={4} />
  </>
);

// Two days: before 1995 the date line cut Kiribati in two; the calendars disagree and a red X shakes.
const NyTwoDays: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.55);
  return (
    <Shake at={[b]}>
      <NyMap bend={0} lineStart={0.2} calAt={0.6} />
      <XMark x={440} y={600} size={80} at={b} color={NY_RED} />
      <Title words={["PEHLE:", "DO"]} y={140} size={104} start={0} />
      <Title words={["ALAG", "DIN!"]} y={265} size={116} highlight={[1]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: b, pose: "shock", face: "shock" }]} />
    </Shake>
  );
};

// Re-hook: camera punches into a spinning globe with a pulsing ring; "?" badge wobbles; a firework teases the twist.
const NyRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.18], { ...clamp, easing: EASE_SOFT });
  const pulse = (t * 0.8) % 1;
  return (
    <Shake at={[0.3]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "420px 820px" }}>
        <Sky top="#3A1060" bottom="#0B0618" />
        <Stars seed={83} drift={5} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={420} cy={820} r={270 + pulse * 140} fill="none" stroke={NY_PINK} strokeWidth={14} opacity={1 - pulse} />
        </svg>
        <Planet id="nyrh" x={420} y={820} r={260} rot={t * 60} />
      </AbsoluteFill>
      <Firework x={760} y={560} at={1.1} r={150} />
      <Badge x={720} y={1060} text="?" color={NY_PINK} at={0.4} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["HUA", "KYA?"]} y={140} size={104} start={0} />
      <Title words={["CRAZY", "TWIST!"]} y={265} size={110} highlight={[0]} start={1.0} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.1, pose: "wave", face: "laugh" }]} />
    </Shake>
  );
};

// Bend: the date line swings east around the whole country; the right calendar flips SUN -> MON; 1995 badge.
const NyBend: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.2, total * 0.35);
  const bend = prog(t, b, 1.0, EASE_POP);
  return (
    <AbsoluteFill>
      <NyMap bend={bend} lineStart={0} flipAt={b + 0.8} calAt={0} />
      <Badge x={470} y={1170} text="1995" color={HIGHLIGHT} at={0.3} r={90} textScale={0.36} />
      <Flash at={[b + 0.9]} strength={0.25} />
      <Title words={["DATE", "LINE"]} y={140} size={104} start={0} />
      <Title words={["MOD", "DI!"]} y={265} size={120} highlight={[0]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "smile" }, { at: b + 0.9, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Last: a sun sweeps along a track from Kiritimati (first) to American Samoa (last) while a counter runs to 25 hours.
const NyLast: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const k = prog(t, 0.4, Math.max(1.5, total - 1.2), EASE_SOFT);
  const sx = 170 + k * 600;
  return (
    <AbsoluteFill>
      <Sky top={mix("#2A1E7A", "#0B0F3A", k)} bottom={mix("#FF8A5B", "#1A1050", k)} />
      <Stars seed={84} drift={2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 170 900 Q 470 560 770 900" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={8} strokeDasharray="20 16" fill="none" />
      </svg>
      <GlowSun x={sx} y={900 - Math.sin(k * Math.PI) * 255} r={46} rays={false} />
      <NyWater top={1000} />
      <Island x={170} y={1000} s={0.3} lights={1} />
      <Island x={770} y={1000} s={0.3} lights={prog(t, total - 0.8, 0.4)} />
      <Pill text="PEHLA" x={80} y={760} color={NY_PINK} start={0.2} />
      <Pill text="AAKHRI: SAMOA" x={430} y={640} color="#4DA3FF" start={0.8} from="right" />
      <Counter x={470} y={420} to={25} start={0.4} dur={Math.max(1.5, total - 1.2)} suffix=" GHANTE" size={84} />
      <Title words={["SABSE", "AAKHRI?"]} y={140} size={104} highlight={[1]} start={0} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "think", face: "think" }, { at: total * 0.6, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Twist (payoff): Hawaii sits almost straight above Kiritimati, yet its calendar is a whole day behind; fireworks on 1 JAN.
const NyTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.45);
  return (
    <Shake at={[b]}>
      <Sky top="#0E4C8A" bottom="#0A2F5C" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={560} y1={420} x2={560} y2={1150} stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={6} strokeDasharray="14 14" />
      </svg>
      <Island x={560} y={640} s={0.4} />
      <Island x={560} y={1060} s={0.4} lights={prog(t, b, 0.4)} />
      <Arrow x1={560} y1={700} x2={560} y2={900} color={HIGHLIGHT} start={0.6} />
      <CalendarPage x={220} y={560} w={200} day="31" month="DEC" color="#4DA3FF" enter={0.3} tilt={-4} />
      <Pill text="HAWAII" x={640} y={520} color="#4DA3FF" start={0.4} from="right" />
      <CalendarPage x={220} y={950} w={200} day="1" month="JAN" color={NY_RED} enter={b - 0.2} tilt={4} />
      <Pill text="KIRITIMATI" x={260} y={1110} color={NY_RED} start={b} />
      <Firework x={680} y={820} at={b + 0.2} r={150} />
      <Firework x={430} y={880} at={b + 0.8} r={130} color="#4DD2FF" color2={NY_PINK} />
      <Flash at={[b]} strength={0.3} />
      <Title words={["HAWAII", "KE", "NEECHE,"]} y={140} size={78} start={0} />
      <Title words={["1", "DIN", "AAGE!"]} y={265} size={116} highlight={[1, 2]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "pointLeft", face: "think" }, { at: b, pose: "shock", face: "shock" }, { at: b + 1.2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};


// ================= Short 027: sab log ek saath koodein toh =================
const JM_GOLD = "#FFD60A", JM_RED = "#FF4D6D", JM_GREEN = "#34C759", JM_BLUE = "#4DA3FF";
const JmGround: React.FC<{ y: number; color?: string }> = ({ y, color = "#3B8F4E" }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={y} width={1080} height={1920 - y} fill={color} />
    <rect x={0} y={y} width={1080} height={14} fill="#62C46F" />
  </svg>
);

// Hook: frame 1 is a crowd already mid-jump on a huge curved Earth; every landing shakes the frame; "HILEGI?" badge.
const JmHook: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const cam = interpolate(t, [0, 3], [1.14, 1], { ...clamp, easing: EASE_SOFT });
  const lands = Array.from({ length: Math.ceil(dur / 30 / 0.9) }, (_, i) => 0.55 + i * 0.9);
  return (
    <Shake at={lands}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "540px 900px" }}>
        <Sky top="#1A1060" bottom="#2A3FA8" />
        <Stars seed={91} drift={5} />
        <Planet id="jmh" x={540} y={1620} r={720} rot={t * 12} />
        <JumpCrowd cx={540} cy={1620} R={720} a0={-128} a1={-52} n={16} s={0.62} period={0.9} delay={-0.35} height={150} />
      </AbsoluteFill>
      <Badge x={200} y={560} text="KITNI?" color={JM_RED} at={1.0} r={110} textScale={0.34} />
      <Title words={["820", "CRORE", "LOG"]} y={140} size={100} highlight={[0, 1]} start={-1} />
      <Title words={["EK", "SAATH", "JUMP!"]} y={265} size={112} highlight={[2]} start={-1} />
      <Sid x={760} y={1100} size={300} talking={talking} enter="none" keys={[{ at: 0, pose: "shock", face: "shock" }, { at: 1.4, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// Push: one big jumper crouches and launches; a red arrow shoves down into the ground; dust bursts at each push.
const JmPush: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const P = 1.5, D = 0.2;
  const j = jumpCycle(t, P, D);
  const pushes = Array.from({ length: Math.ceil(dur / 30 / P) + 1 }, (_, i) => D + i * P + P * 0.2);
  return (
    <AbsoluteFill>
      <Sky top="#4FA3FF" bottom="#BFE4FF" />
      <Clouds y={420} opacity={0.35} />
      <Skyline x={0} base={1000} w={1080} h={260} seed={27} color="#7C8DB8" />
      <JmGround y={1000} />
      {pushes.map((p, i) => <Burst key={i} x={420} y={1000} r={150} at={p} colors={["#E9D9B6", "#A88B5A"]} dur={0.8} shards={10} />)}
      <Jumper x={420} base={1000} s={2.3} air={j.air} squat={j.squat} height={90} color={JM_RED} />
      <Arrow x1={560} y1={760} x2={560} y2={1060} color={JM_RED} width={22} start={0.4} />
      <Pill text="DHAKKA!" x={490} y={1100} color={JM_RED} start={0.6} from="right" />
      <Title words={["ZAMEEN", "KO"]} y={140} size={104} start={0} />
      <Title words={["DHAKKA!"]} y={265} size={116} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "smile" }, { at: 1.8, pose: "cheer", face: "laugh" }]} />
    </AbsoluteFill>
  );
};

// Newton: equal arrows — red (you push ground down) and green (ground pushes you up); "3rd LAW" badge stamps.
const JmNewton: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.5, total * 0.5);
  const j = jumpCycle(t, 1.6, b - 0.3);
  return (
    <Shake at={[b]}>
      <Sky top="#2A1E7A" bottom="#0B0F33" />
      <Stars seed={92} drift={3} />
      <JmGround y={1050} color="#2F6E3E" />
      <Jumper x={440} base={1050} s={2.1} air={j.air} squat={t < b - 0.3 ? 0.9 * prog(t, 0.1, 0.5) : j.squat} height={110} color={JM_BLUE} />
      <Arrow x1={250} y1={800} x2={250} y2={1100} color={JM_RED} width={22} start={0.3} />
      <Arrow x1={640} y1={1100} x2={640} y2={800} color={JM_GREEN} width={22} start={0.9} />
      <Pill text="TUM" x={110} y={680} color={JM_RED} start={0.4} />
      <Pill text="ZAMEEN" x={560} y={680} color={JM_GREEN} start={1.0} from="right" />
      <Badge x={790} y={960} text="BARABAR!" color={JM_GOLD} at={b} r={130} textScale={0.24} />
      <Title words={["NEWTON", "KA"]} y={140} size={104} start={0} />
      <Title words={["TEESRA", "NIYAM!"]} y={265} size={112} highlight={[0]} start={0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: b, pose: "shock", face: "laugh" }]} />
    </Shake>
  );
};

// Earth moves: a jumper on top of a small Earth; at every push Earth dips (exaggerated) and a blue arrow points down.
const JmEarth: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const P = 1.3;
  const j = jumpCycle(t, P, 0.2);
  const dip = j.air * 22 + j.squat * 6;
  const z = interpolate(t, [0, 3], [1, 1.1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "430px 800px" }}>
        <Sky top="#0E1640" bottom="#070B22" />
        <Stars seed={93} drift={4} />
        <AbsoluteFill style={{ transform: `translateY(${dip}px)` }}>
          <Planet id="jme" x={430} y={900} r={250} rot={t * 30} />
          <Jumper x={430} base={652 - j.air * 80} s={1.1} air={0} squat={j.squat} color={JM_GOLD} shadow={false} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Arrow x1={760} y1={760} x2={760} y2={1000} color={JM_BLUE} width={20} start={0.5} />
      <Pill text="ZARA SI!" x={90} y={1185} color={JM_BLUE} start={0.9} />
      <Title words={["EARTH", "BHI"]} y={140} size={104} start={0} />
      <Title words={["HILTI", "HAI!"]} y={265} size={120} highlight={[0]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "pointLeft", face: "shock" }, { at: 1.6, pose: "think", face: "smile" }]} />
    </AbsoluteFill>
  );
};

// Re-hook: punch-in on a spinning Earth ringed by a crowd crouching, ready; pulse ring and wobbling "?".
const JmRehook: React.FC<SceneProps> = ({ talking }) => {
  const t = useT();
  const z = interpolate(t, [0, 2.4], [1, 1.16], { ...clamp, easing: EASE_SOFT });
  const pulse = (t * 0.8) % 1;
  return (
    <Shake at={[0.3]}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "430px 840px" }}>
        <Sky top="#3A1060" bottom="#0B0618" />
        <Stars seed={94} drift={5} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={430} cy={840} r={290 + pulse * 140} fill="none" stroke={JM_GOLD} strokeWidth={14} opacity={1 - pulse} />
        </svg>
        <Planet id="jmrh" x={430} y={840} r={230} rot={t * 60} />
        <JumpCrowd cx={430} cy={840} R={230} a0={-180} a1={0} n={12} s={0.42} period={0.7} sync={0.2} height={90} />
      </AbsoluteFill>
      <Badge x={760} y={1060} text="?" color={JM_GOLD} at={0.4} r={85 + 8 * Math.sin(t * 6)} textScale={1} />
      <Title words={["SAB", "SAATH?"]} y={140} size={104} highlight={[0]} start={0} />
      <Title words={["CRAZY", "TWIST!"]} y={265} size={110} highlight={[0]} start={1.0} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "think", face: "think" }, { at: 1.1, pose: "wave", face: "laugh" }]} />
    </Shake>
  );
};

// Scale: bars compare all humans (a sliver) with Earth (towers off the chart); tiny crowd hops on the sliver.
const JmScale: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.4, total * 0.45);
  return (
    <AbsoluteFill>
      <Sky top="#1B2A6B" bottom="#0B1030" />
      <Stars seed={95} drift={2} />
      <CompareBars x={150} y={1040} h={560} bw={250} gap={170} items={[{ label: "INSAAN", value: 0.015, color: JM_GOLD, at: 0.3 }, { label: "EARTH", value: 1, color: JM_BLUE, at: b }]} />
      <JumpCrowd cx={275} cy={1700} R={680} a0={-98} a1={-82} n={5} s={0.3} period={0.8} sync={0.4} height={90} />
      <Pill text="820 CRORE" x={110} y={860} color={JM_GOLD} start={0.5} />
      <Badge x={700} y={540} text="BHAARI!" color={JM_RED} at={b + 0.5} r={110} textScale={0.34} />
      <Title words={["EARTH", "KE", "SAAMNE"]} y={140} size={96} start={0} />
      <Title words={["BAHUT", "HALKE!"]} y={265} size={112} highlight={[1]} start={0.3} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "point", face: "think" }, { at: b, pose: "shock", face: "shock" }]} />
    </AbsoluteFill>
  );
};

// Back: the crowd jumps once — Earth slides the other way (exaggerated), then everyone lands and Earth snaps back.
const JmBack: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const up = 0.5, land = Math.max(2.2, total * 0.62);
  const air = t < up || t > land ? 0 : Math.sin(((t - up) / (land - up)) * Math.PI);
  return (
    <Shake at={[land]}>
      <Sky top="#0E1640" bottom="#070B22" />
      <Stars seed={96} drift={3} />
      <AbsoluteFill style={{ transform: `translateY(${air * 40}px)` }}>
        <Planet id="jmb" x={430} y={900} r={230} rot={t * 25} />
      </AbsoluteFill>
      <JumpCrowd cx={430} cy={900} R={230} a0={-150} a1={-30} n={9} s={0.5} air={air} height={230} />
      <Arrow x1={760} y1={560} x2={760} y2={420} color={JM_GOLD} width={18} start={up} />
      <Arrow x1={760} y1={850} x2={760} y2={1010} color={JM_BLUE} width={18} start={up + 0.2} />
      <Pill text="ULTI TARAF" x={440} y={1185} color={JM_BLUE} start={up + 0.4} from="right" />
      <Burst x={430} y={670} r={200} at={land} colors={["#FFE29A", JM_GOLD]} dur={0.9} />
      <Pill text="WAPAS!" x={90} y={1185} color={JM_GREEN} start={land} />
      <Title words={["ULTI", "TARAF,"]} y={140} size={104} highlight={[0]} start={0} />
      <Title words={["PHIR", "WAPAS!"]} y={265} size={112} highlight={[1]} start={land - 0.2} />
      <Sid x={852} y={1195} size={170} talking={talking} keys={[{ at: 0, pose: "lookUp", face: "smile" }, { at: land, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

// Twist (payoff): camera dives into a hydrogen atom; a tiny red slice = 1/100 of its radius flashes with a "1/100" badge.
const JmTwist: React.FC<SceneProps> = ({ dur, talking }) => {
  const t = useT();
  const total = dur / 30;
  const b = Math.max(1.6, total * 0.45);
  const z = interpolate(t, [0, b], [0.35, 1], { ...clamp, easing: EASE_IN });
  return (
    <Shake at={[b]}>
      <Sky top="#140A3A" bottom="#05030F" />
      <Stars seed={97} drift={6} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "460px 820px" }}>
        <Atom x={460} y={820} r={300} id="jmt" mark={prog(t, b, 0.4)} />
      </AbsoluteFill>
      <Pill text="HYDROGEN ATOM" x={80} y={470} color="#7CF3FF" start={0.4} />
      <Arrow x1={650} y1={1030} x2={615} y2={870} color={JM_RED} start={b + 0.2} />
      <Badge x={600} y={1130} text="1/100" color={JM_RED} at={b} r={100} textScale={0.36} />
      <Flash at={[b]} strength={0.3} />
      <Burst x={610} y={820} r={200} at={b} colors={["#FFE3EA", JM_RED]} />
      <Title words={["1", "SECOND", "MEIN"]} y={140} size={96} start={0} />
      <Title words={["ATOM", "KA", "1/100!"]} y={265} size={100} highlight={[0, 2]} start={b} />
      <Sid x={852} y={1195} size={170} talking={talking} enter="hop" keys={[{ at: 0, pose: "point", face: "think" }, { at: b, pose: "shock", face: "shock" }, { at: b + 1.2, pose: "cheer", face: "laugh" }]} />
    </Shake>
  );
};

export const SCENES: Record<string, React.FC<SceneProps>> = {
  jmHook: JmHook,
  jmPush: JmPush,
  jmNewton: JmNewton,
  jmEarth: JmEarth,
  jmRehook: JmRehook,
  jmScale: JmScale,
  jmBack: JmBack,
  jmTwist: JmTwist,
  jmLoop: makeLoopEnd(JmHook, ["Pyramids kaise bane?", "Space mein aansu?"]),
  nyHook: NyHook,
  nyIsland: NyIsland,
  nyClock: NyClock,
  nyTwoDays: NyTwoDays,
  nyRehook: NyRehook,
  nyBend: NyBend,
  nyLast: NyLast,
  nyTwist: NyTwist,
  outro026: makeChoiceOutro(["Sab ek saath koodein?", "Pyramids kaise bane?"], [1.0, 3.6]),
  mbHook: MbHook,
  mbRover: MbRover,
  mbDay: MbDay,
  mbThin: MbThin,
  mbRehook: MbRehook,
  mbEarth: MbEarth,
  mbDust: MbDust,
  mbTwist: MbTwist,
  outro025: makeChoiceOutro(["Naya saal pehle kahan?", "Sab ek saath koodein?"], [1.0, 3.8]),
  dnHook: DnHook,
  dnFossil: DnFossil,
  dnRings: DnRings,
  dnCount: DnCount,
  dnRehook: DnRehook,
  dnBrake: DnBrake,
  dnAway: DnAway,
  dnTwist: DnTwist,
  outro024: makeChoiceOutro(["Mars ka BLUE sunset?", "Naya saal pehle kahan?"], [1.0, 3.6]),
  drHook: DrHook,
  drGiants: DrGiants,
  drMethane: DrMethane,
  drDeep: DrDeep,
  drRehook: DrRehook,
  drSplit: DrSplit,
  drRain: DrRain,
  drLab: DrLab,
  outro023: makeChoiceOutro(["Dinosaur ka chhota din?", "Mars ka BLUE sunset?"], [1.0, 3.6]),
  mwHook: MwHook,
  mwMagnetron: MwMagnetron,
  mwBounce: MwBounce,
  mwWater: MwWater,
  mwRehook: MwRehook,
  mwFlip: MwFlip,
  mwHeat: MwHeat,
  mwChoco: MwChoco,
  outro021: makeChoiceOutro(["Pyaaz se aansu kyun?", "Heeron ki baarish?"], [1.0, 3.6]),
  pyHook: PyHook,
  pyCells: PyCells,
  pyCut: PyCut,
  pyGas: PyGas,
  pyRehook: PyRehook,
  pyRise: PyRise,
  pyTears: PyTears,
  pyNobel: PyNobel,
  outro022: makeChoiceOutro(["Heeron ki baarish?", "Dinosaur ka chhota din?"], [1.0, 3.6]),
  suHook: SuHook,
  suLight: SuLight,
  suOld: SuOld,
  suDhoop: SuDhoop,
  suRehook: SuRehook,
  suGravity: SuGravity,
  suMoon: SuMoon,
  suOrbit: SuOrbit,
  outro019: makeChoiceOutro(["Taare timtimaate kyun?", "Microwave kaise?"], [1.0, 3.6]),
  twHook: TwHook,
  twStraight: TwStraight,
  twAir: TwAir,
  twBend: TwBend,
  twRehook: TwRehook,
  twPoint: TwPoint,
  twFlicker: TwFlicker,
  twPlanet: TwPlanet,
  outro020: makeChoiceOutro(["Microwave kaise?", "Pyaaz se aansu kyun?"], [1.0, 3.6]),
  satHook: SatHook,
  satSize: SatSize,
  satGas: SatGas,
  satRings: SatRings,
  satRehook: SatRehook,
  satDensity: SatDensity,
  satOnly: SatOnly,
  satFloat: SatFloat,
  outro017: makeChoiceOutro(["3 dil wala jaanwar?", "Sooraj gaayab, 8 min?"], [1.0, 3.6]),
  ocHook: OcHook,
  ocGills: OcGills,
  ocBody: OcBody,
  ocBlue: OcBlue,
  ocRehook: OcRehook,
  ocDeep: OcDeep,
  ocArms: OcArms,
  ocStop: OcStop,
  outro018: makeChoiceOutro(["Sooraj gaayab, 8 min?", "Taare timtimaate kyun?"], [1.0, 3.6]),
  nsHook: NsHook,
  nsStar: NsStar,
  nsCollapse: NsCollapse,
  nsNova: NsNova,
  nsRehook: NsRehook,
  nsSize: NsSize,
  nsSpin: NsSpin,
  nsCube: NsCube,
  outro016: makeChoiceOutro(["Saturn tairega?", "3 dil wala jaanwar?"], [1.0, 3.6]),
  bjHook: BjHook,
  bjTheory: BjTheory,
  bjCollide: BjCollide,
  bjTemp: BjTemp,
  bjRehook: BjRehook,
  bjThunder: BjThunder,
  bjTree: BjTree,
  bjGlass: BjGlass,
  outro015: makeChoiceOutro(["Chammach pahaad jaisa?", "Saturn tairega?"], [1.0, 3.6]),
  vnHook: VnHook,
  vnSpin: VnSpin,
  vnOrbit: VnOrbit,
  vnEarth: VnEarth,
  vnRehook: VnRehook,
  vnVenus: VnVenus,
  vnSlow: VnSlow,
  vnPayoff: VnPayoff,
  outro013: makeChoiceOutro(["Sabse gehri jagah?", "Bijli sooraj se garam?"], [1.0, 3.4]),
  dpHook: DpHook,
  dpTrench: DpTrench,
  dpEverest: DpEverest,
  dpDark: DpDark,
  dpRehook: DpRehook,
  dpPressure: DpPressure,
  dpFish: DpFish,
  dpBag: DpBag,
  outro014: makeChoiceOutro(["Bijli sooraj se garam?", "Microwave kaise?"], [1.0, 3.4]),
  saHook: SaHook,
  saPush: SaPush,
  saEar: SaEar,
  saVacuum: SaVacuum,
  saRehook: SaRehook,
  saRadio: SaRadio,
  saGas: SaGas,
  saSing: SaSing,
  outro011: makeChoiceOutro(["Earth ke aar-paar?", "Din saal se lamba?"], [1.0, 3.4]),
  esHook: EsHook,
  esTunnel: EsTunnel,
  esKola: EsKola,
  esJump: EsJump,
  esRehook: EsRehook,
  esFall: EsFall,
  esSlow: EsSlow,
  esPayoff: EsPayoff,
  outro012: makeChoiceOutro(["Din saal se lamba?", "Sabse gehri jagah?"], [1.0, 3.4]),
  cmHook: CmHook,
  cmSpin: CmSpin,
  cmOrbit: CmOrbit,
  cmSync: CmSync,
  cmRehook: CmRehook,
  cmLock: CmLock,
  cmDark: CmDark,
  cmWobble: CmWobble,
  outro009: makeChoiceOutro(["Chaand gaayab ho toh?", "Space mein awaaz?"], [1.0, 3.4]),
  cgHook: CgHook,
  cgNight: CgNight,
  cgTide: CgTide,
  cgSmall: CgSmall,
  cgRehook: CgRehook,
  cgAnimals: CgAnimals,
  cgTilt: CgTilt,
  cgWobble: CgWobble,
  outro010: makeChoiceOutro(["Space mein awaaz?", "Earth ke aar-paar?"], [1.0, 3.4]),
  sgHook: SgHook,
  sgWhere: SgWhere,
  sgMeasure: SgMeasure,
  sgTiny: SgTiny,
  sgRehook: SgRehook,
  sgPeople: SgPeople,
  sgPrice: SgPrice,
  sgPayoff: SgPayoff,
  outro008: makeChoiceOutro(["Chaand ek hi side kyun?", "Pyaaz se aansu kyun?"], [1.0, 3.6]),
  btHook: BtHook,
  btFlight19: BtFlight19,
  btSearch: BtSearch,
  btRehook: BtRehook,
  btStorms: BtStorms,
  btGulf: BtGulf,
  btBusy: BtBusy,
  btNoMap: BtNoMap,
  outro007: makeChoiceOutro(["Body mein kitna sona?", "Chaand ek hi side kyun?"], [1.0, 3.4]),
  sjHook: SjHook,
  sjName: SjName,
  sjRelax: SjRelax,
  sjTheory1: SjTheory1,
  sjJolt: SjJolt,
  sjMisfire: SjMisfire,
  sjTriggers: SjTriggers,
  sjFlash: SjFlash,
  outro006: makeChoiceOutro(["Bermuda ka sach?", "Body mein kitna sona?"]),
  bhHook: BhHook,
  bhPull: BhPull,
  bhHorizon: BhHorizon,
  bhStretch: BhStretch,
  bhNoodle: BhNoodle,
  bhFreeze: BhFreeze,
  bhSmall: BhSmall,
  bhBigTwist: BhBigTwist,
  outro005: makeChoiceOutro(["Sote waqt jhatka?", "Bermuda ka sach?"]),
  everestHook: EverestHook,
  homeBoil: HomeBoil,
  airPush: AirPush,
  everestHeight: EverestHeight,
  boil68: Boil68,
  leaf100: Leaf100,
  weakChai: WeakChai,
  cookerTwist: CookerTwist,
  outro004: makeChoiceOutro(["Black hole mein gire toh?", "Sote waqt jhatka kyun?"]),
  earthHook: EarthHook,
  earthSpin: EarthSpin,
  speedGauge: SpeedGauge,
  noFeel: NoFeel,
  earthStop: EarthStop,
  flingEast: FlingEast,
  windWipe: WindWipe,
  poleTwist: PoleTwist,
  outro003: makeChoiceOutro(["Everest par chai?", "Black hole ke andar?"]),
  voiceHook: VoiceHook,
  twoPaths: TwoPaths,
  airPath: AirPath,
  bonePath: BonePath,
  bassBoost: BassBoost,
  micOnly: MicOnly,
  mismatch: Mismatch,
  studyTwist: StudyTwist,
  outro002: makeChoiceOutro(["Earth ruk jaaye toh?", "Everest par chai?"]),
  hook: Hook,
  spectrum: Spectrum,
  atmosphere: Atmosphere,
  scatter: Scatter,
  eyes: Eyes,
  sunset: Sunset,
  mars: Mars,
  outro: Outro,
};
