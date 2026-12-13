import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import "@fontsource/reem-kufi/arabic-700.css";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";

/* ============ ثوابت ============ */
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_S = 38;
export const TOTAL = DURATION_S * FPS;
/** ضع تسجيل صوت ترف في public/voice.mp3 ثم غيّرها إلى true */
export const HAS_VOICE = true;

const s = (x: number) => Math.round(x * FPS);
const KUFI = "'Reem Kufi', 'Tajawal', sans-serif";
const TAJ = "Tajawal, sans-serif";

// لوحة الألوان (بناتية، بعيدة عن بنفسجي/أصفر الإعلان)
const C = {
  pink: "#F7A8C4",
  fuchsia: "#E8497F",
  peach: "#FFC9B5",
  mint: "#9BE3D0",
  cream: "#FFF5F0",
  wine: "#7A2A4B",
  leaf1: "#63C5A5",
  leaf2: "#2E9E7E",
  leaf3: "#1F7A62",
  soil1: "#EDB1A6",
  soil2: "#C26E86",
  skin: "#F7CDB8",
};

const ip = (
  f: number,
  inp: number[],
  out: number[],
  easing: ((t: number) => number) | undefined = Easing.out(Easing.cubic),
) =>
  interpolate(f, inp, out, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
const lin = (f: number, inp: number[], out: number[]) =>
  interpolate(f, inp, out, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const useSpring = (delaySec: number, damping = 12, stiffness = 130) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - s(delaySec), fps, config: { damping, stiffness } });
};

/* ============ الخلفية ============ */
const BASE_Y = 1250; // خط الأرض

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const top = interpolateColors(
    f,
    [0, s(12), s(15), s(20), s(22), s(31)],
    ["#FFD3E2", "#FFC6D8", "#9A8697", "#9A8697", "#FFDCCB", "#FFD1E0"],
  );
  const bottom = interpolateColors(
    f,
    [0, s(12), s(15), s(20), s(22), s(31)],
    ["#FFF1E8", "#FFE3D4", "#CDBBC2", "#CDBBC2", "#FFF4EC", "#FFEFE8"],
  );
  const calm = lin(f, [0, s(13), s(15), s(20), s(22)], [1, 1, 0.25, 0.25, 1]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 75%)` }}>
      {/* فقاعات عائمة */}
      {Array.from({ length: 26 }).map((_, i) => {
        const r1 = random(`bx${i}`), r2 = random(`by${i}`), r3 = random(`bs${i}`);
        const size = 40 + r3 * 130;
        const x = r1 * W;
        const y = ((r2 * H + H - f * (0.6 + r3 * 1.3)) % (H + 200)) - 100;
        const hue = i % 3 === 0 ? C.mint : i % 3 === 1 ? "#fff" : C.pink;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 40 + i) * 24,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: `radial-gradient(circle at 30% 30%, #ffffffcc, ${hue}55)`,
              opacity: 0.55 * calm,
              border: "2px solid #ffffff88",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Sun: React.FC = () => {
  const f = useCurrentFrame();
  const p = ip(f, [s(20.6), s(23)], [0, 1]);
  const out = ip(f, [s(30), s(33)], [1, 0.55]);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 820, top: 250, width: 0, height: 0, opacity: p * out }}>
      <div style={{ position: "absolute", left: -600, top: -600, width: 1200, height: 1200, transform: `rotate(${f * 0.3}deg)` }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 600 - 40,
              top: 0,
              width: 80,
              height: 600,
              transformOrigin: "50% 100%",
              transform: `rotate(${i * (360 / 14)}deg) scaleY(${p})`,
              background: "linear-gradient(0deg, #FFFFFFAA, #FFFFFF00)",
              clipPath: "polygon(35% 100%, 65% 100%, 100% 0, 0 0)",
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: -150,
          top: -150,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, #FFF6EE 0%, #FFC9B5 55%, #FF9DB8 100%)",
          boxShadow: "0 0 140px 60px #FFC9B5AA",
          transform: `scale(${1 + Math.sin(f / 12) * 0.03})`,
        }}
      />
    </div>
  );
};

/* ============ الأرض والجذور ============ */
const ROOTS = [
  { d: "M540 0 C 470 40, 340 50, 270 140", w: "الانتماء", x: 130, y: 150, at: 16.2 },
  { d: "M540 0 C 610 40, 740 50, 820 130", w: "الهوية", x: 740, y: 140, at: 17.2 },
  { d: "M540 0 C 520 60, 560 110, 540 190", w: "التاريخ", x: 440, y: 200, at: 18.2 },
  { d: "M540 0 C 450 30, 420 30, 360 70", w: "", x: 0, y: 0, at: 16.6 },
  { d: "M540 0 C 640 30, 680 30, 740 70", w: "", x: 0, y: 0, at: 17.0 },
];

const Ground: React.FC = () => {
  const f = useCurrentFrame();
  const st = ip(f, [s(14), s(15.5), s(19.5), s(21)], [0, 1, 1, 0], Easing.linear);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.soil1} />
            <stop offset="1" stopColor={C.soil2} />
          </linearGradient>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B7F0DF" />
            <stop offset="1" stopColor={C.mint} />
          </linearGradient>
        </defs>
        <path
          d={`M0 ${BASE_Y + 30} Q 270 ${BASE_Y - 40} 540 ${BASE_Y - 4} T 1080 ${BASE_Y + 20} L1080 ${H} L0 ${H} Z`}
          fill="url(#soil)"
        />
        <path
          d={`M0 ${BASE_Y + 30} Q 270 ${BASE_Y - 40} 540 ${BASE_Y - 4} T 1080 ${BASE_Y + 20} L1080 ${BASE_Y + 62} Q 810 ${BASE_Y + 44} 540 ${BASE_Y + 52} T 0 ${BASE_Y + 76} Z`}
          fill="url(#grass)"
        />
        {/* الجذور */}
        <g transform={`translate(0, ${BASE_Y + 40})`}>
          {ROOTS.map((r, i) => {
            const p = ip(f, [s(r.at), s(r.at + 1.2)], [0, 1]);
            return (
              <path
                key={i}
                d={r.d}
                fill="none"
                stroke="#FFF5F0"
                strokeWidth={14 - i}
                strokeLinecap="round"
                strokeDasharray={400}
                strokeDashoffset={400 * (1 - p)}
                opacity={0.92 * ip(f, [s(21), s(23)], [1, 0.35], Easing.linear)}
                style={{ filter: `drop-shadow(0 0 ${6 + 8 * st}px #fff)` }}
              />
            );
          })}
        </g>
      </svg>
      {ROOTS.filter((r) => r.w).map((r, i) => {
        const p = ip(f, [s(r.at + 0.6), s(r.at + 1.4)], [0, 1], Easing.out(Easing.back(2)));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x,
              top: BASE_Y + 40 + r.y,
              transform: `scale(${p})`,
              opacity: p * ip(f, [s(20.6), s(21.4)], [1, 0], Easing.linear),
              fontFamily: KUFI,
              fontSize: 46,
              color: C.wine,
              background: C.cream,
              padding: "6px 30px",
              borderRadius: 999,
              boxShadow: `0 6px 0 ${C.pink}`,
            }}
          >
            {r.w}
          </div>
        );
      })}
    </>
  );
};

/* ============ النخلة ============ */
const FRONDS = [
  { dir: 1, e: 88, len: 0.62, i: 0 },
  { dir: -1, e: 55, len: 0.95, i: 1 },
  { dir: 1, e: 55, len: 0.95, i: 2 },
  { dir: -1, e: 25, len: 1.0, i: 3 },
  { dir: 1, e: 25, len: 1.0, i: 4 },
  { dir: -1, e: 0, len: 0.9, i: 5 },
  { dir: 1, e: 0, len: 0.9, i: 6 },
];

const Frond: React.FC<{ fr: (typeof FRONDS)[number]; L: number; flutter: number; bloom: number }> = ({ fr, L, flutter, bloom }) => {
  if (L < 4) return null;
  const leaflets = Array.from({ length: 11 }).map((_, k) => {
    const t = 0.1 + k * 0.085;
    const px = L * t;
    const py = -0.35 * L * 2 * (1 - t) * t + 0.12 * L * t * t;
    const sz = 62 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (L / 300) + 8;
    return (
      <React.Fragment key={k}>
        <line x1={px} y1={py} x2={px + sz * 0.5} y2={py + sz * 0.95} stroke={C.leaf3} strokeWidth={7} strokeLinecap="round" />
        <line x1={px} y1={py} x2={px + sz * 0.35} y2={py - sz * 0.8} stroke={C.leaf2} strokeWidth={6} strokeLinecap="round" />
      </React.Fragment>
    );
  });
  return (
    <g transform={`scale(${fr.dir},1) rotate(${-fr.e + flutter})`}>
      <path d={`M0 0 Q ${L * 0.5} ${-L * 0.35} ${L} ${L * 0.12} Q ${L * 0.5} ${-L * 0.1} 0 0 Z`} fill="url(#leafg)" />
      {leaflets}
      <path d={`M0 0 Q ${L * 0.5} ${-L * 0.35} ${L} ${L * 0.12}`} fill="none" stroke={C.leaf3} strokeWidth={6} strokeLinecap="round" />
      {bloom > 0 &&
        [0.45, 0.78].map((t, k) => {
          const px = L * t;
          const py = -0.35 * L * 2 * (1 - t) * t + 0.12 * L * t * t;
          return <Flower key={k} x={px} y={py - 4} size={40 + k * 6} p={bloom} rot={fr.i * 25 + k * 40} />;
        })}
    </g>
  );
};

const Flower: React.FC<{ x: number; y: number; size: number; p: number; rot?: number }> = ({ x, y, size, p, rot = 0 }) => {
  const sc = Math.max(0, p);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-size * 0.55} rx={size * 0.38} ry={size * 0.58} fill={C.pink} stroke="#fff" strokeWidth={3} transform={`rotate(${a})`} />
      ))}
      <circle r={size * 0.28} fill="#FFE2D2" stroke={C.fuchsia} strokeWidth={3} />
    </g>
  );
};

const PROS = [
  { emoji: "👩‍⚕️", label: "طبيبة", bx: -300, by: -120, at: 6.0 },
  { emoji: "👩‍🏫", label: "معلمة", bx: 300, by: -130, at: 7.4 },
  { emoji: "👷‍♀️", label: "مهندسة", bx: -190, by: -310, at: 8.8 },
  { emoji: "👩‍🚀", label: "رائدة فضاء", bx: 190, by: -320, at: 10.3 },
  { emoji: "👩‍✈️", label: "طيارة", bx: 0, by: -410, at: 11.7 },
];

const Palm: React.FC = () => {
  const f = useCurrentFrame();
  const growEase = Easing.out(Easing.cubic);
  const H_trunk = ip(f, [s(4.2), s(9), s(13), s(26), s(30)], [0, 330, 400, 430, 470], growEase);
  const sc = ip(f, [s(9), s(13), s(27)], [0.85, 1, 1.08], Easing.inOut(Easing.quad));
  const st = ip(f, [s(13), s(14.2), s(19.4), s(21)], [0, 1, 1, 0], Easing.linear);
  const gust = Math.sin(f / 5.3) * 0.5 + Math.sin(f / 2.7) * 0.25;
  const rot = Math.sin(f / 16) * 1.6 + st * (6.5 + gust * 6);
  const PS = ip(f, [s(4), s(13), s(30.6), s(32.2)], [1.0, 1.08, 1.08, 0.86], Easing.inOut(Easing.quad));
  const bloomBase = s(21.4);
  const tx = 26 * (H_trunk / 440);
  const hT = H_trunk;
  const rings = Array.from({ length: 9 }).map((_, k) => {
    const t = 0.1 + k * 0.1;
    const cx = tx * t * t * (3 - 2 * t);
    const y = -hT * t;
    const w = 26 - 15 * t;
    return <path key={k} d={`M${cx - w} ${y} Q ${cx} ${y + 12} ${cx + w} ${y}`} stroke="#B8657A" strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />;
  });
  const topX = tx;
  const topY = -hT;
  const grow = ip(f, [s(4.2), s(4.9)], [0, 1]);

  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="leafg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.leaf3} />
          <stop offset="0.5" stopColor={C.leaf2} />
          <stop offset="1" stopColor={C.leaf1} />
        </linearGradient>
        <linearGradient id="trunkg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D98E8A" />
          <stop offset="0.5" stopColor="#F0B4A8" />
          <stop offset="1" stopColor="#C97A86" />
        </linearGradient>
      </defs>
      <g transform={`translate(540, ${BASE_Y - 4}) rotate(${rot}) scale(${PS})`} opacity={grow}>
        {/* الجذع */}
        <path
          d={`M-26 0 C -12 ${-hT * 0.35}, ${tx - 14} ${-hT * 0.7}, ${tx - 11} ${-hT} L ${tx + 11} ${-hT} C ${tx + 14} ${-hT * 0.7}, 14 ${-hT * 0.35}, 26 0 Z`}
          fill="url(#trunkg)"
        />
        {rings}
        {/* الأوراق */}
        <g transform={`translate(${topX}, ${topY}) scale(${sc})`}>
          {FRONDS.map((fr) => {
            const p = ip(f, [s(5 + fr.i * 0.45), s(6.6 + fr.i * 0.45)], [0, 1], Easing.out(Easing.back(1.4)));
            const L = 310 * fr.len * p;
            const flutter = Math.sin(f / 5 + fr.i * 1.7) * (1.2 + 5 * st) * fr.dir;
            const bloom = ip(f, [bloomBase + fr.i * 9, bloomBase + fr.i * 9 + 16], [0, 1], Easing.out(Easing.back(2)));
            return <Frond key={fr.i} fr={fr} L={L} flutter={flutter} bloom={bloom} />;
          })}
        </g>
        <g transform={`translate(${topX}, ${topY})`}>
          {PROS.map((p, i) => {
            const pop = ip(f, [s(p.at), s(p.at + 0.8)], [0, 1], Easing.out(Easing.back(2.4)));
            const bob = Math.sin(f / 18 + i) * 8;
            const sw = st * Math.sin(f / 6 + i) * 6;
            const outro = ip(f, [s(30.6), s(32)], [1, 0.9], Easing.linear);
            return (
              <g key={i} transform={`translate(${p.bx * sc + sw},${p.by * sc + bob}) scale(${pop * 1.12})`} opacity={Math.min(1, pop * 2) * outro}>
                <circle r={76} fill={C.cream} stroke={C.pink} strokeWidth={8} />
                <circle r={76} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="6 12" transform={`rotate(${f * 1.2})`} />
                <text y={28} textAnchor="middle" fontSize={84} style={{ fontFamily: "'Noto Color Emoji', sans-serif" }}>
                  {p.emoji}
                </text>
                <g transform="translate(0, 104)">
                  <rect x={-84} y={-28} width={168} height={52} rx={26} fill={C.fuchsia} />
                  <text y={10} textAnchor="middle" fontSize={32} fill="#fff" style={{ fontFamily: TAJ, fontWeight: 800 }}>
                    {p.label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
};

/* ============ مشهد 1: الكفّان والبذرة ============ */
const Seed: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => {
  const f = useCurrentFrame();
  const glow = 30 + Math.sin(f / 6) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <circle r={70} fill="#FFC9B5" opacity={0.35} style={{ filter: `blur(${glow}px)` }} />
      <ellipse rx={34} ry={46} fill="#C98B72" stroke="#fff" strokeWidth={5} transform="rotate(18)" />
      <path d="M-4 -38 Q 6 0 -2 38" stroke="#9E5C4B" strokeWidth={5} fill="none" strokeLinecap="round" transform="rotate(18)" />
      <ellipse cx={-14} cy={-18} rx={7} ry={12} fill="#fff" opacity={0.6} transform="rotate(18)" />
    </g>
  );
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const appear = ip(f, [0, s(0.8)], [0, 1]);
  const drop = ip(f, [s(2.8), s(3.5)], [0, 1], Easing.in(Easing.quad));
  const handOut = ip(f, [s(3.2), s(4.2)], [0, 1]);
  const seedY = 1010 + drop * (BASE_Y - 1010) + Math.sin(f / 15) * 8 * (1 - drop);
  const hidden = f > s(4.0);
  const w = useSpring(0.5, 10);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* كفّان */}
        <g opacity={appear * (1 - handOut)} transform={`translate(0, ${handOut * 160})`}>
          <path d="M300 960 Q 330 1170 540 1190 Q 750 1170 780 960 Q 700 1090 540 1100 Q 380 1090 300 960 Z" fill={C.skin} stroke="#fff" strokeWidth={6} />
          <path d="M370 1010 Q 450 1130 540 1140" stroke="#E7A890" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M710 1010 Q 630 1130 540 1140" stroke="#E7A890" strokeWidth={5} fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={380 + k * 12} cy={1055 + k * 26} rx={44} ry={26} fill={C.skin} stroke="#fff" strokeWidth={4} transform={`rotate(${-18 - k * 4} ${380 + k * 12} ${1055 + k * 26})`} />
          ))}
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={700 - k * 12} cy={1055 + k * 26} rx={44} ry={26} fill={C.skin} stroke="#fff" strokeWidth={4} transform={`rotate(${18 + k * 4} ${700 - k * 12} ${1055 + k * 26})`} />
          ))}
        </g>
        {!hidden && <Seed x={540} y={seedY} scale={appear} />}
      </svg>
      {/* كلمة حلم */}
      <div
        style={{
          position: "absolute",
          top: 420,
          width: W,
          textAlign: "center",
          fontFamily: KUFI,
          fontSize: 300,
          color: C.fuchsia,
          transform: `scale(${w}) rotate(${(1 - w) * -8}deg)`,
          opacity: Math.min(1, w * 1.5) * (1 - ip(f, [s(3.2), s(4)], [0, 1])),
          textShadow: `0 10px 0 ${C.pink}, 0 0 60px #fff`,
          lineHeight: 1,
        }}
      >
        حلم
      </div>
      {/* شرارات */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + f / 40;
        const r = 160 + Math.sin(f / 10 + i) * 30;
        const o = appear * (1 - handOut);
        return (
          <div
            key={i}
            style={{ position: "absolute", left: 540 + Math.cos(a) * r - 10, top: 1000 + Math.sin(a) * r * 0.6 - 10, width: 20, height: 20, opacity: o * (0.5 + 0.5 * Math.sin(f / 5 + i)), transform: `rotate(45deg)`, background: i % 2 ? "#fff" : C.pink, borderRadius: 4 }}
          />
        );
      })}
    </>
  );
};

/* ============ فراشات ============ */
const Butterfly: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const appear = ip(f, [s(9.4 + i * 0.3), s(10.4 + i * 0.3)], [0, 1]);
  const fade = ip(f, [s(12.6), s(13.4)], [1, 0], Easing.linear);
  const late = ip(f, [s(23.5), s(24.2)], [0, 1]);
  const o = appear * fade + late * ip(f, [s(31), s(32)], [1, 0], Easing.linear);
  if (o <= 0.01) return null;
  const t = f / 28 + i * 1.3;
  const x = 540 + Math.sin(t * 1.1 + i) * (330 + i * 30);
  const y = 760 + Math.cos(t * 0.8 + i * 2) * (230 + i * 22) - i * 40;
  const flap = Math.abs(Math.sin(f / 2.6 + i));
  const col = [C.pink, C.mint, C.peach, C.fuchsia, "#fff"][i % 5];
  return (
    <svg style={{ position: "absolute", left: x - 50, top: y - 50, opacity: o }} width={100} height={100} viewBox="-50 -50 100 100">
      <g transform={`rotate(${Math.cos(t) * 20})`}>
        <g transform={`scale(${0.25 + flap * 0.75},1)`}>
          <ellipse cx={-26} cy={-12} rx={26} ry={30} fill={col} stroke="#fff" strokeWidth={3} />
          <ellipse cx={26} cy={-12} rx={26} ry={30} fill={col} stroke="#fff" strokeWidth={3} />
          <ellipse cx={-18} cy={20} rx={16} ry={20} fill={col} opacity={0.85} stroke="#fff" strokeWidth={3} />
          <ellipse cx={18} cy={20} rx={16} ry={20} fill={col} opacity={0.85} stroke="#fff" strokeWidth={3} />
        </g>
        <rect x={-4} y={-22} width={8} height={50} rx={4} fill={C.wine} />
      </g>
    </svg>
  );
};

/* ============ العاصفة ============ */
const Storm: React.FC = () => {
  const f = useCurrentFrame();
  const st = ip(f, [s(13), s(14.4), s(19.6), s(21)], [0, 1, 1, 0], Easing.linear);
  if (st <= 0) return null;
  const flash = Math.max(
    ip(f, [s(15.2), s(15.2) + 2, s(15.2) + 12], [0, 0.85, 0], Easing.linear),
    ip(f, [s(15.65), s(15.65) + 2, s(15.65) + 9], [0, 0.5, 0], Easing.linear),
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#5A4560", opacity: 0.28 * st }} />
      {/* غيوم */}
      {Array.from({ length: 5 }).map((_, i) => {
        const x = ((f * (1.2 + i * 0.35) + i * 380) % (W + 700)) - 350;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 120 + i * 90, width: 520, height: 170, borderRadius: 120, background: "#8B7790", opacity: 0.8 * st, filter: "blur(10px)", boxShadow: "120px 30px 0 #8B7790, -100px 40px 0 #8B7790" }} />
        );
      })}
      {/* مطر */}
      {Array.from({ length: 70 }).map((_, i) => {
        const x = random(`rx${i}`) * (W + 400) - 200;
        const sp = 40 + random(`rs${i}`) * 30;
        const y = ((random(`ry${i}`) * H + f * sp) % (H + 200)) - 100;
        return <div key={i} style={{ position: "absolute", left: x - (y * 0.3), top: y, width: 3, height: 60, background: "#ffffffaa", opacity: 0.55 * st, transform: "rotate(16deg)", borderRadius: 3 }} />;
      })}
      {/* أوراق متطايرة */}
      {Array.from({ length: 12 }).map((_, i) => {
        const sp = 9 + random(`ls${i}`) * 10;
        const x = ((random(`lx${i}`) * W * 1.4 + f * sp) % (W + 300)) - 150;
        const y = 300 + random(`ly${i}`) * 900 + Math.sin(f / 9 + i) * 70;
        return (
          <svg key={i} style={{ position: "absolute", left: x, top: y, opacity: st }} width={70} height={40} viewBox="0 0 70 40">
            <path d="M0 20 Q 30 -6 70 20 Q 30 46 0 20Z" fill={i % 2 ? C.leaf1 : C.leaf2} transform={`rotate(${f * (6 + i)} 35 20)`} />
          </svg>
        );
      })}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ============ تأثيرات الإزهار والاحتفال ============ */
const Celebration: React.FC = () => {
  const f = useCurrentFrame();
  const a = ip(f, [s(21), s(22)], [0, 1]);
  if (a <= 0) return null;
  const hearts = Array.from({ length: 16 });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: a }}>
      {/* بتلات تتصاعد */}
      {Array.from({ length: 34 }).map((_, i) => {
        const x = random(`px${i}`) * W;
        const sp = 1.1 + random(`pv${i}`) * 2.2;
        const y = (H - ((f - s(21)) * sp * 2.4 + random(`py${i}`) * H) % (H + 100)) ;
        const col = [C.pink, "#fff", C.peach, C.mint][i % 4];
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 18 + i) * 40, top: y, width: 22, height: 32, borderRadius: "60% 60% 60% 60% / 80% 80% 40% 40%", background: col, opacity: 0.85, transform: `rotate(${f * 3 + i * 40}deg)` }} />;
      })}
      {/* قلوب خضراء/وردية بعد 26 */}
      {hearts.map((_, i) => {
        const p = ip(f, [s(26 + (i % 8) * 0.25), s(27 + (i % 8) * 0.25)], [0, 1]);
        const fade = ip(f, [s(33), s(35)], [1, 0.0], Easing.linear);
        const x = 90 + random(`hx${i}`) * (W - 180);
        const y = 700 + random(`hy${i}`) * 520 - ((f - s(26)) * (0.6 + random(`hv${i}`)));
        const col = i % 2 ? "#37B48D" : C.fuchsia;
        return (
          <svg key={i} style={{ position: "absolute", left: x, top: y, opacity: p * fade }} width={70} height={64} viewBox="0 0 24 22">
            <path d="M12 21 C 2 13, 0 7, 5 3.5 C 8 1.5, 11 3, 12 6 C 13 3, 16 1.5, 19 3.5 C 24 7, 22 13, 12 21Z" fill={col} stroke="#fff" strokeWidth={0.8} transform={`scale(${0.6 + p * 0.4})  translate(${(1 - p) * 4} ${(1 - p) * 4})`} />
          </svg>
        );
      })}
      {/* نجوم */}
      {Array.from({ length: 18 }).map((_, i) => {
        const x = random(`sx${i}`) * W;
        const y = 200 + random(`sy${i}`) * 1000;
        const tw = 0.5 + 0.5 * Math.sin(f / 6 + i * 2);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 26, height: 26, opacity: tw, background: "#fff", clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)", transform: `scale(${0.6 + tw * 0.8})` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ============ ترف (شخصية كرتونية) ============ */
const Taraf: React.FC<{ wave: number; blink: number }> = ({ wave, blink }) => (
  <g>
    {/* شعر خلفي */}
    <path d="M-92 -120 C -130 -10, -118 100, -80 150 L 80 150 C 118 100, 130 -10, 92 -120 C 70 -200, -70 -200, -92 -120Z" fill="#4A2C2A" />
    {/* جسم */}
    <path d="M-56 70 L 56 70 L 92 250 L -92 250Z" fill={C.fuchsia} />
    <path d="M-30 70 L 0 105 L 30 70Z" fill="#fff" />
    <circle cx={0} cy={150} r={7} fill="#fff" /><circle cx={0} cy={190} r={7} fill="#fff" />
    {/* رجلان */}
    <rect x={-44} y={248} width={26} height={60} rx={12} fill={C.skin} />
    <rect x={18} y={248} width={26} height={60} rx={12} fill={C.skin} />
    <ellipse cx={-31} cy={312} rx={30} ry={14} fill={C.wine} />
    <ellipse cx={31} cy={312} rx={30} ry={14} fill={C.wine} />
    {/* ذراع يسار */}
    <path d="M-52 82 C -92 120, -96 170, -84 200" stroke={C.skin} strokeWidth={26} strokeLinecap="round" fill="none" />
    {/* ذراع تلوّح */}
    <g transform={`rotate(${wave} 52 82)`}>
      <path d="M52 82 C 90 40, 104 -10, 98 -50" stroke={C.skin} strokeWidth={26} strokeLinecap="round" fill="none" />
      <circle cx={98} cy={-58} r={20} fill={C.skin} />
    </g>
    {/* رقبة ورأس */}
    <rect x={-16} y={42} width={32} height={34} fill={C.skin} />
    <circle cx={0} cy={-28} r={86} fill={C.skin} />
    {/* غرة */}
    <path d="M-88 -30 C -86 -118, 60 -140, 88 -34 C 56 -78, 0 -90, -88 -30Z" fill="#4A2C2A" />
    {/* ورده */}
    <g transform="translate(66,-112)">
      <ellipse cx={-22} cy={0} rx={24} ry={16} fill={C.pink} stroke="#fff" strokeWidth={3} transform="rotate(-20 -22 0)" />
      <ellipse cx={22} cy={0} rx={24} ry={16} fill={C.pink} stroke="#fff" strokeWidth={3} transform="rotate(20 22 0)" />
      <circle r={10} fill={C.fuchsia} />
    </g>
    {/* وجه */}
    <ellipse cx={-30} cy={-24} rx={11} ry={blink ? 2 : 15} fill="#2B1A1A" />
    <ellipse cx={30} cy={-24} rx={11} ry={blink ? 2 : 15} fill="#2B1A1A" />
    {!blink && <><circle cx={-26} cy={-30} r={4} fill="#fff" /><circle cx={34} cy={-30} r={4} fill="#fff" /></>}
    <circle cx={-52} cy={0} r={14} fill={C.pink} opacity={0.6} />
    <circle cx={52} cy={0} r={14} fill={C.pink} opacity={0.6} />
    <path d="M-20 14 Q 0 38 20 14" stroke={C.wine} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/* ============ التعليقات النصية ============ */
type Cap = { a: number; b: number; t: string; hl?: string };
const CAPS: Cap[] = [
  { a: 0.6, b: 4.0, t: "أنا ترف… وعندي حلم كبير" },
  { a: 4.3, b: 9.0, t: "كل مهنة أحلم بها… خطوة لخدمة وطني" },
  { a: 9.2, b: 13.0, t: "أتعلّم وأجتهد… وأكبر كل يوم" },
  { a: 13.2, b: 17.0, t: "الطريق مو سهل… فيه تحديات وعقبات" },
  { a: 17.2, b: 21.0, t: "جذوري ثابتة… وعزيمتي أقوى!" },
  { a: 21.3, b: 26.0, t: "وبعد كل عاصفة… تُزهر أحلامي" },
  { a: 26.3, b: 31.0, t: "أنتمي لوطني… وأفخر بهويتي وتاريخي" },
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {CAPS.map((c, i) => {
        const a = s(c.a), b = s(c.b);
        if (f < a || f > b) return null;
        const pin = ip(f, [a, a + 8], [0, 1], Easing.out(Easing.back(1.6)));
        const pout = ip(f, [b - 6, b], [1, 0], Easing.linear);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: 1585,
              display: "flex",
              justifyContent: "center",
              opacity: Math.min(pin * 1.4, 1) * pout,
              transform: `translateY(${(1 - pin) * 40}px) scale(${0.92 + 0.08 * pin})`,
            }}
          >
            <div
              style={{
                direction: "rtl",
                fontFamily: TAJ,
                fontWeight: 800,
                fontSize: 62,
                lineHeight: 1.35,
                color: C.wine,
                textAlign: "center",
                background: "rgba(255,245,240,0.92)",
                border: `5px solid ${C.pink}`,
                padding: "16px 44px",
                borderRadius: 60,
                boxShadow: `0 10px 0 ${C.pink}, 0 24px 50px rgba(122,42,75,0.25)`,
              }}
            >
              {c.t}
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ============ الختام ============ */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = s(30.6);
  const card = ip(f, [a, a + 18], [0, 1], Easing.out(Easing.back(1.5)));
  const girl = ip(f, [s(31.6), s(32.6)], [0, 1], Easing.out(Easing.back(1.6)));
  const name = ip(f, [s(33.4), s(34.2)], [0, 1], Easing.out(Easing.back(1.6)));
  const tags = ip(f, [s(34.6), s(35.4)], [0, 1]);
  const q = ip(f, [s(36), s(36.7)], [0, 1], Easing.out(Easing.back(2)));
  const wave = Math.sin(f / 4) * 18 - 10;
  const blink = (f % 90) > 84 ? 1 : 0;
  if (f < a) return null;
  return (
    <>
      {/* بطاقة العنوان */}
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 50,
          right: 50,
          transform: `translateY(${(1 - card) * -300}px) scale(${0.85 + 0.15 * card})`,
          opacity: card,
          direction: "rtl",
          textAlign: "center",
          background: "linear-gradient(160deg, rgba(255,245,240,0.96), rgba(255,214,227,0.96))",
          border: `6px solid #fff`,
          borderRadius: 70,
          padding: "34px 30px 40px",
          boxShadow: `0 14px 0 ${C.pink}, 0 36px 80px rgba(122,42,75,.3)`,
        }}
      >
        <div style={{ fontFamily: KUFI, fontSize: 118, lineHeight: 1.15, color: C.fuchsia, textShadow: `0 6px 0 ${C.pink}` }}>بمهنتي أحقق</div>
        <div style={{ fontFamily: KUFI, fontSize: 118, lineHeight: 1.15, color: C.wine }}>
          رؤية وطني <span style={{ color: "#2E9E7E", textShadow: `0 6px 0 ${C.mint}` }}>2030</span>
        </div>
      </div>
      {/* ترف */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(205, ${BASE_Y - 235 + (1 - girl) * 500}) scale(${1.12 * girl})`} opacity={girl}>
          <Taraf wave={wave} blink={blink} />
        </g>
      </svg>
      {/* اسمها */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1480, display: "flex", justifyContent: "center", opacity: name, transform: `scale(${0.7 + 0.3 * name})` }}>
        <div style={{ direction: "rtl", fontFamily: KUFI, fontSize: 54, color: "#fff", background: `linear-gradient(90deg, ${C.fuchsia}, #F26C9B)`, padding: "14px 50px", borderRadius: 60, border: "5px solid #fff", boxShadow: `0 10px 0 ${C.wine}55, 0 20px 40px rgba(232,73,127,.4)`, textAlign: "center", lineHeight: 1.4 }}>
          ترف فهد نغيمش الخالدي الهذلي
        </div>
      </div>
      {/* وسوم */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 1625, display: "flex", justifyContent: "center", gap: 14, direction: "rtl", opacity: tags, transform: `translateY(${(1 - tags) * 30}px)` }}>
        {["تعزيز السلوك الإيجابي", "الانتماء للوطن", "العزيمة"].map((t, i) => (
          <div key={i} style={{ fontFamily: TAJ, fontWeight: 800, fontSize: 32, color: C.wine, background: [C.mint, C.cream, C.peach][i], border: "4px solid #fff", padding: "8px 24px", borderRadius: 40 }}>
            {t}
          </div>
        ))}
      </div>
      {/* سؤال التفاعل */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1380, display: "flex", justifyContent: "center", opacity: q, transform: `scale(${q}) rotate(${(1 - q) * 6}deg)` }}>
        <div style={{ direction: "rtl", fontFamily: TAJ, fontWeight: 800, fontSize: 40, color: C.wine, background: "#fff", padding: "12px 34px", borderRadius: 50, boxShadow: `0 8px 0 ${C.pink}`, textAlign: "center" }}>
          وأنتم؟ ما مهنتكم التي تحقق رؤية الوطن؟ 💬
        </div>
      </div>
    </>
  );
};

/* ============ مقاطع التعليق الصوتي ============
 * from/to: ثواني داخل voice.mp3 (مقسّم عند فترات الصمت)، at: متى يبدأ داخل الفيديو */
const VOICE_SEGMENTS = [
  { from: 0.0, to: 3.3, at: 0.6 },
  { from: 3.4, to: 6.65, at: 4.3 },
  { from: 6.75, to: 10.05, at: 9.2 },
  { from: 10.1, to: 14.0, at: 13.2 },
  { from: 14.05, to: 18.35, at: 17.2 },
  { from: 18.4, to: 19.65, at: 21.4 },
  { from: 19.7, to: 27.17, at: 26.3 },
];

/* ============ التركيب النهائي ============ */
export const TarafVideo: React.FC = () => {
  const f = useCurrentFrame();
  // تكبير سينمائي خفيف
  const zoom = 1 + lin(f, [0, TOTAL], [0, 0.04]);
  // لقطة خروج النخلة قليلًا إلى الأعلى في الختام
  const shift = ip(f, [s(30.6), s(32)], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.cream, overflow: "hidden" }}>
      <Audio src={staticFile("soundtrack.mp3")} volume={HAS_VOICE ? 0.55 : 0.95} />
      {HAS_VOICE &&
        VOICE_SEGMENTS.map((v, i) => (
          <Sequence key={i} from={s(v.at)} durationInFrames={s(v.to - v.from)} layout="none">
            <Audio src={staticFile("voice.mp3")} trimBefore={s(v.from)} trimAfter={s(v.to)} volume={1} />
          </Sequence>
        ))}
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 60%" }}>
        <Background />
        <Sun />
        <AbsoluteFill style={{ transform: `translateY(${shift * -20}px)` }}>
          <Ground />
          <Palm />
        </AbsoluteFill>
        {Array.from({ length: 5 }).map((_, i) => (
          <Butterfly key={i} i={i} />
        ))}
        <Intro />
        <Storm />
        <Celebration />
      </AbsoluteFill>
      <Captions />
      <Outro />
    </AbsoluteFill>
  );
};
