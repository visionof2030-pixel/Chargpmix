import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/cairo/arabic-400.css";
import "@fontsource/cairo/arabic-700.css";
import "@fontsource/cairo/arabic-900.css";

const G = "#1d5a49", G2 = "#0c2a22", CREAM = "#f5f1e8", GOLD = "#e2b24a", RED = "#ff4d4d";
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const font = "Cairo, sans-serif";
export const LINK = "ifahadenglish.github.io"; // TODO: confirm exact URL

// Scene start times (seconds) — synced to public/voice.mp3 (44.1s)
const ST = [0, 2.5, 6.0, 11.0, 18.85, 24.8, 31.5, 33.7, 36.2, 44.8];
export const TOTAL = s(ST[9]);
const len = (i: number) => s(ST[i + 1]) - s(ST[i]);

const sfx = (name: string, at: number, volume = 0.5) => (
  <Sequence from={at} durationInFrames={s(1)} layout="none"><Audio src={staticFile(`sfx/${name}.mp3`)} volume={volume} /></Sequence>
);

const usePop = (delay = 0, damping = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness: 140 } });
};

/* ---------- building blocks ---------- */
const T: React.FC<{ children: React.ReactNode; size: number; at?: number; color?: string; weight?: number; style?: React.CSSProperties; glow?: boolean }> = ({ children, size, at = 0, color = CREAM, weight = 900, style, glow }) => {
  const f = useCurrentFrame();
  const p = usePop(s(at));
  const blur = interpolate(p, [0, 1], [14, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, direction: "rtl", textAlign: "center", lineHeight: 1.35, opacity: Math.min(1, p * 1.6), filter: `blur(${blur}px)`, transform: `translateY(${(1 - p) * 70}px) scale(${0.8 + 0.2 * p})`, textShadow: glow ? `0 0 ${30 + 14 * Math.sin(f / 5)}px ${color}88` : "0 4px 24px rgba(0,0,0,.35)", ...style }}>{children}</div>
  );
};

const Shot: React.FC<{ src: string; width: number; at?: number; tilt?: number; fromX?: number }> = ({ src, width, at = 0, tilt = 0, fromX = 400 }) => {
  const f = useCurrentFrame();
  const p = usePop(s(at), 14);
  return (
    <div style={{ opacity: p, transform: `translateX(${(1 - p) * fromX}px) translateY(${Math.sin(f / 22) * 10}px) rotate(${tilt * p}deg) scale(${0.85 + 0.15 * p + f * 0.0005})`, boxShadow: "0 40px 90px rgba(0,0,0,.55), 0 0 0 6px #fff", borderRadius: 20, overflow: "hidden", width }}>
      <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    </div>
  );
};

const Chip: React.FC<{ t: string; at: number; size: number; color?: string; bg?: string }> = ({ t, at, size, color = G2, bg = GOLD }) => {
  const p = usePop(s(at), 9);
  return (
    <>
      {sfx("pop", s(at), 0.35)}
      <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, color, background: bg, padding: "12px 34px", borderRadius: 999, opacity: Math.min(1, p * 2), transform: `scale(${p}) rotate(${(1 - p) * -12}deg)`, boxShadow: `0 10px 30px rgba(0,0,0,.35)` }}>{t}</div>
    </>
  );
};

const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${50 + 20 * Math.sin(f / 70)}% ${35 + 10 * Math.cos(f / 60)}%, ${G}, ${G2} 75%)` }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const x = random(`x${i}`) * 100, sz = 8 + random(`s${i}`) * 26, sp = 0.3 + random(`v${i}`) * 0.7;
        const y = ((random(`y${i}`) * 100 - f * sp * 0.25) % 110 + 110) % 110;
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: sz, height: sz, borderRadius: "50%", background: GOLD, opacity: 0.12 + 0.1 * random(`o${i}`) }} />;
      })}
    </AbsoluteFill>
  );
};

const Sweep: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 14], [-30, 130], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "-10%", height: "120%", width: "34%", left: `${x}%`, transform: "skewX(-18deg)", background: `linear-gradient(90deg, transparent, ${GOLD}, #fff, ${GOLD}, transparent)`, opacity: 0.85 }} />
  </AbsoluteFill>;
};

const Scene: React.FC<{ i: number; children: React.ReactNode; zoomFrom?: number }> = ({ i, children, zoomFrom = 1.12 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 16], [zoomFrom, 1], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Sequence from={s(ST[i])} durationInFrames={len(i) + 2}>
      <AbsoluteFill style={{ opacity: o, transform: `scale(${z})`, alignItems: "center", justifyContent: "center", gap: 34, padding: 70 }}>{children}</AbsoluteFill>
      {i > 0 && <Sweep />}
      {i > 0 && sfx("whoosh", 0, 0.28)}
    </Sequence>
  );
};

const Burst: React.FC<{ at: number; color?: string }> = ({ at, color = GOLD }) => {
  const f = useCurrentFrame() - s(at);
  if (f < 0) return null;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
    {[0, 6, 12].map((d) => { const r = interpolate(f - d, [0, 30], [0, 1100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <div key={d} style={{ position: "absolute", width: r, height: r, borderRadius: "50%", border: `6px solid ${color}`, opacity: interpolate(f - d, [0, 30], [0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />; })}
    {Array.from({ length: 28 }).map((_, i) => { const a = (i / 28) * Math.PI * 2, d = interpolate(f, [0, 40], [0, 300 + random(`b${i}`) * 500], { extrapolateRight: "clamp" }); return <div key={i} style={{ position: "absolute", width: 16, height: 16, borderRadius: i % 2 ? 4 : 8, background: i % 3 ? color : "#fff", opacity: interpolate(f, [0, 40], [1, 0], { extrapolateRight: "clamp" }), transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${f * 12}deg)` }} />; })}
  </AbsoluteFill>;
};

const Clock: React.FC<{ size: number }> = ({ size }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 10px 30px rgba(0,0,0,.4))" }}>
      <circle cx="50" cy="50" r="46" fill={CREAM} stroke={GOLD} strokeWidth="5" />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1="50" y1="9" x2="50" y2="15" stroke={G2} strokeWidth="2.5" transform={`rotate(${i * 30} 50 50)`} />)}
      <line x1="50" y1="50" x2="50" y2="20" stroke={G2} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${f * 14} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="31" stroke={RED} strokeWidth="5" strokeLinecap="round" transform={`rotate(${f * 1.2} 50 50)`} />
      <circle cx="50" cy="50" r="4" fill={G2} />
    </svg>
  );
};

const Card: React.FC<{ a: string; b: string; at: number; size: number; n: string }> = ({ a, b, at, size, n }) => {
  const p = usePop(s(at), 10);
  return (
    <>
      {sfx("pop", s(at), 0.4)}
      <div style={{ opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 300}px) scale(${0.85 + 0.15 * p})`, background: CREAM, borderRadius: 28, padding: "24px 36px", fontFamily: font, direction: "rtl", display: "flex", alignItems: "center", gap: 26, borderRight: `16px solid ${b === "البديل" ? GOLD : G}`, boxShadow: "0 14px 40px rgba(0,0,0,.4)" }}>
        <div style={{ fontSize: size + 20, fontWeight: 900, color: GOLD, background: G2, width: size * 1.7, height: size * 1.7, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
        <div><div style={{ fontSize: size, fontWeight: 900, color: G }}>{a}</div><div style={{ fontSize: size - 8, fontWeight: 700, color: "#666" }}>{b}</div></div>
      </div>
    </>
  );
};

const RunButton: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const f = useCurrentFrame() - s(at);
  const press = f > 0 && f < 8 ? 0.9 : 1;
  const pIn = usePop(s(at - 0.4), 12);
  const done = f > 14;
  return (
    <div style={{ opacity: pIn, transform: `scale(${pIn * press})`, fontFamily: font, fontWeight: 900, fontSize: size, color: "#fff", background: done ? "#22a06b" : "#2f7f66", padding: "20px 70px", borderRadius: 22, boxShadow: "0 16px 40px rgba(0,0,0,.45)", direction: "rtl" }}>
      {done ? "✓ تم إعداد الاختبار" : "إعداد الاختبار"}
    </div>
  );
};

export const Promo: React.FC<{ vertical: boolean }> = ({ vertical: v }) => {
  const f = useCurrentFrame();
  const big = v ? 100 : 118, mid = v ? 66 : 74, sm = v ? 46 : 50;
  const row: React.CSSProperties = { display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 56 };
  const col: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 26, alignItems: "center", maxWidth: v ? 900 : 860 };
  const prog = f / TOTAL;
  return (
    <AbsoluteFill style={{ background: G2 }}>
      <Bg />
      <Audio src={staticFile("voice.mp3")} />

      {/* 1 hook */}
      <Scene i={0} zoomFrom={1.3}>
        <div style={row}>
          <Clock size={v ? 380 : 420} />
          <div style={col}>
            <T size={big} at={0.1}>كم ساعة تقضيها</T>
            <T size={big} at={0.9} color={GOLD} glow>في إعداد اختبار واحد؟</T>
          </div>
        </div>
      </Scene>

      {/* 2 reveal */}
      <Scene i={1}>
        <Burst at={0.9} />
        {sfx("boom", s(0.85), 0.9)}
        <T size={mid} at={0.25}>أداة</T>
        <T size={big * 1.9} at={0.8} color={GOLD} glow>مِحَكّ</T>
        <RunButton at={1.7} size={sm + 8} />
        <T size={mid - 8} at={1.5}>اختبارك جاهز… بضغطة زر</T>
        {sfx("ding", s(1.7 + 0.5), 0.5)}
      </Scene>

      {/* 3 spec table */}
      <Scene i={2}>
        <div style={row}>
          <Shot src="shots/settings.png" width={v ? 760 : 640} at={0.1} tilt={-2} fromX={-500} />
          <div style={col}>
            <T size={mid} at={0.25}>موزَّع وفق جدول المواصفات</T>
            <T size={sm + 8} at={3.0} color={GOLD} glow>لكل مادة، بأوزانه وتوزيع درجاته</T>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
              {["الإنجليزي", "الرياضيات", "العلوم", "لغتي"].map((t, k) => <Chip key={t} t={t} at={3.5 + k * 0.28} size={sm - 4} />)}
            </div>
          </div>
        </div>
      </Scene>

      {/* 4 new questions */}
      <Scene i={3}>
        <div style={row}>
          <Shot src="shots/exam.png" width={v ? 720 : 560} at={0.1} tilt={2} fromX={500} />
          <div style={col}>
            <T size={mid} at={0.2}>أسئلة من المنهج،</T>
            <T size={mid} at={1.4}>وفي كل اختبار</T>
            <T size={mid + 6} at={2.6} color={GOLD} glow>أسئلة جديدة</T>
            <T size={sm} at={3.7} weight={700}>لأن مِحَكّ يوظّف الذكاء الاصطناعي</T>
            <Spark at={3.7} size={sm * 2} />
          </div>
        </div>
      </Scene>

      {/* 5 customise */}
      <Scene i={4}>
        <T size={mid + 14} at={0.1} glow>اختبارك كما تريده</T>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 26, justifyContent: "center", maxWidth: v ? 900 : 1500 }}>
          <Chip t="🎚️ الصعوبة" at={1.3} size={mid - 6} />
          <Chip t="📄 عدد الصفحات" at={2.0} size={mid - 6} />
          <Chip t="✍️ الأسئلة" at={2.85} size={mid - 6} />
          <Chip t="🏫 كليشة مدرستك" at={4.3} size={mid - 6} bg={CREAM} />
        </div>
      </Scene>

      {/* 6 four exams */}
      <Scene i={5}>
        <div style={{ display: "grid", gridTemplateColumns: v ? "1fr" : "1fr 1fr", gap: 24, width: v ? 900 : 1300 }}>
          <Card a="الدور الأول" b="الأصلي" at={0.2} size={sm + 6} n="١" />
          <Card a="الدور الأول" b="البديل" at={0.9} size={sm + 6} n="٢" />
          <Card a="الدور الثاني" b="الأصلي" at={2.2} size={sm + 6} n="٣" />
          <Card a="الدور الثاني" b="البديل" at={3.0} size={sm + 6} n="٤" />
        </div>
        <Burst at={4.35} />
        <T size={mid + 4} at={4.35} color={GOLD} glow>أربعة اختبارات… بضغطة واحدة</T>
      </Scene>

      {/* 7 answer key */}
      <Scene i={6}>
        <div style={row}>
          <Shot src="shots/key.png" width={v ? 700 : 540} at={0.05} tilt={-2} fromX={-500} />
          <div style={col}>
            <T size={mid} at={0.2}>نموذج إجابة جاهز</T>
            <T size={mid} at={0.55}>لكل اختبار</T>
            <T size={mid + 14} at={1.3} color={RED} glow>بالخط الأحمر</T>
          </div>
        </div>
      </Scene>

      {/* 8 save time */}
      <Scene i={7}>
        <Burst at={0.1} />
        <T size={big} at={0.2} glow>وفّر وقتك…</T>
        <T size={big} at={1.95} color={GOLD} glow>وركّز على طلابك</T>
      </Scene>

      {/* 9 credits */}
      <Scene i={8}>
        <Burst at={0.25} />
        {sfx("boom", s(0.25), 0.7)}
        <T size={big * 1.7} at={0.25} color={GOLD} glow>مِحَكّ</T>
        <div style={{ ...col, gap: 18 }}>
          <T size={sm} at={1.4} weight={700}>تنفيذ وتطوير المعلم <b style={{ color: GOLD }}>فهد الخالدي</b></T>
          <T size={sm} at={2.95} weight={700}>بدعم من مدير المدرسة <b style={{ color: GOLD }}>نايف اللحياني</b></T>
          <T size={sm} at={5.55} weight={700}>في مدرسة <b style={{ color: GOLD }}>سعيد بن العاص المتوسطة</b></T>
        </div>
        <T size={sm - 4} at={6.8} weight={700} color={G2} style={{ direction: "ltr", background: GOLD, padding: "8px 36px", borderRadius: 999 }}>{LINK}</T>
      </Scene>

      {/* progress bar */}
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 10, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${GOLD}, #fff)` }} />
    </AbsoluteFill>
  );
};

const Spark: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const f = useCurrentFrame() - s(at);
  const p = usePop(s(at), 8);
  return <div style={{ fontSize: size, opacity: p, transform: `scale(${p}) rotate(${f * 4}deg)`, color: GOLD }}>✦</div>;
};
