import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/cairo/arabic-400.css";
import "@fontsource/cairo/arabic-700.css";
import "@fontsource/cairo/arabic-900.css";

const G = "#17463a", G2 = "#0f2f27", CREAM = "#f5f1e8", GOLD = "#e2b24a";
const FPS = 30;
// seconds per scene
const D = [2.8, 3.4, 5.1, 7.7, 6.0, 6.2, 2.8, 2.5, 8.5]; // synced to voice.mp3
const starts = D.reduce<number[]>((a, d, i) => (a.push(i ? a[i - 1] + Math.round(D[i - 1] * FPS) : 0), a), []);
export const TOTAL = Math.round(D.reduce((a, b) => a + b, 0) * FPS);
export const LINK = "ifahadenglish.github.io"; // TODO: confirm exact URL
const font = "Cairo, sans-serif";

const useFade = (len: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [0, 12, len - 10, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 120 } });
};

const T: React.FC<{ children: React.ReactNode; size: number; delay?: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ children, size, delay = 0, color = CREAM, weight = 900, style }) => {
  const p = usePop(delay);
  return (
    <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, direction: "rtl", textAlign: "center", lineHeight: 1.35, opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + 0.1 * p})`, ...style }}>{children}</div>
  );
};

const Shot: React.FC<{ src: string; width: number; delay?: number; tilt?: number; border?: string }> = ({ src, width, delay = 0, tilt = 0, border }) => {
  const p = usePop(delay);
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 120}px) rotate(${tilt}deg) scale(${1 + f * 0.0004})`, boxShadow: "0 30px 80px rgba(0,0,0,.45)", borderRadius: 20, overflow: "hidden", border: border ?? "6px solid #fff", width }}>
      <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    </div>
  );
};

const Inner: React.FC<{ len: number; bg: string; children: React.ReactNode }> = ({ len, bg, children }) => {
  const o = useFade(len);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${bg}, ${G2})`, opacity: o, alignItems: "center", justifyContent: "center", gap: 40, padding: 70 }}>{children}</AbsoluteFill>;
};
const Scene: React.FC<{ i: number; children: React.ReactNode; bg?: string }> = ({ i, children, bg = G }) => {
  const len = Math.round(D[i] * FPS);
  return (
    <Sequence from={starts[i]} durationInFrames={len}>
      <Inner len={len} bg={bg}>{children}</Inner>
    </Sequence>
  );
};

const Chip: React.FC<{ t: string; delay: number; size: number }> = ({ t, delay, size }) => {
  const p = usePop(delay);
  return <div style={{ fontFamily: font, fontWeight: 700, fontSize: size, color: G2, background: GOLD, padding: "10px 30px", borderRadius: 999, opacity: p, transform: `scale(${p})` }}>{t}</div>;
};

export const Promo: React.FC<{ vertical: boolean }> = ({ vertical }) => {
  const v = vertical;
  const big = v ? 96 : 110, mid = v ? 64 : 70, sm = v ? 44 : 46;
  const row: React.CSSProperties = { display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 50 };
  return (
    <AbsoluteFill style={{ background: G2 }}>
      {/* optional voiceover: put the ElevenLabs mp3 at public/voice.mp3 and set HAS_VOICE=true */}
      {HAS_VOICE && <Audio src={staticFile("voice.mp3")} />}

      <Scene i={0}>
        <T size={big} delay={4}>كم ساعة تقضيها</T>
        <T size={big} delay={12} color={GOLD}>في إعداد اختبار واحد؟</T>
        <T size={mid * 2.2} delay={24}>⏳</T>
      </Scene>

      <Scene i={1}>
        <T size={mid} delay={2}>أداة</T>
        <T size={big * 1.9} delay={6} color={GOLD}>مِحَكّ</T>
        <T size={mid} delay={30}>اختبارك جاهز… بضغطة زر.</T>
      </Scene>

      <Scene i={2}>
        <div style={row}>
          <Shot src="shots/settings.png" width={v ? 760 : 620} delay={6} tilt={-2} />
          <div style={{ display: "flex", flexDirection: "column", gap: 28, alignItems: "center", maxWidth: v ? 900 : 800 }}>
            <T size={mid} delay={10}>موزّع وفق جدول المواصفات</T>
            <T size={sm + 6} delay={22} color={GOLD}>لكل مادة، بأوزانه وتوزيع درجاته</T>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
              {["الإنجليزي", "الرياضيات", "العلوم", "لغتي"].map((s, k) => <Chip key={s} t={s} delay={34 + k * 6} size={sm - 6} />)}
            </div>
          </div>
        </div>
      </Scene>

      <Scene i={3}>
        <div style={row}>
          <Shot src="shots/exam.png" width={v ? 760 : 560} delay={6} tilt={2} />
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center", maxWidth: v ? 900 : 820 }}>
            <T size={mid} delay={10}>أسئلة من المنهج</T>
            <T size={mid} delay={26} color={GOLD}>وفي كل اختبار… جديدة</T>
            <T size={sm} delay={46} weight={700}>لأن مِحَكّ يوظّف الذكاء الاصطناعي 🤖</T>
          </div>
        </div>
      </Scene>

      <Scene i={4}>
        <T size={mid + 10} delay={4}>اختبارك كما تريده</T>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", maxWidth: 1500 }}>
          {["مستوى الصعوبة", "عدد الصفحات", "الأسئلة", "كليشة مدرستك"].map((t, k) => <Chip key={t} t={t} delay={18 + k * 14} size={mid - 10} />)}
        </div>
      </Scene>

      <Scene i={5}>
        <T size={mid} delay={4}>أربعة اختبارات… بضغطة واحدة</T>
        <div style={{ display: "grid", gridTemplateColumns: v ? "1fr" : "1fr 1fr", gap: 24, width: v ? 900 : 1300 }}>
          {[["الدور الأول", "الأصلي"], ["الدور الأول", "البديل"], ["الدور الثاني", "الأصلي"], ["الدور الثاني", "البديل"]].map(([a, b], k) => (
            <Card key={k} a={a} b={b} delay={14 + k * 14} size={sm + 6} />
          ))}
        </div>
      </Scene>

      <Scene i={6}>
        <div style={row}>
          <Shot src="shots/key.png" width={v ? 760 : 560} delay={6} tilt={-2} />
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center", maxWidth: v ? 900 : 800 }}>
            <T size={mid} delay={10}>نموذج إجابة جاهز لكل اختبار</T>
            <T size={mid + 8} delay={30} color="#ff5252">بالخط الأحمر</T>
          </div>
        </div>
      </Scene>

      <Scene i={7}>
        <T size={big - 10} delay={4}>وفّر وقتك…</T>
        <T size={big - 10} delay={20} color={GOLD}>وركّز على طلابك</T>
      </Scene>

      <Scene i={8} bg="#1d5a49">
        <T size={big * 1.6} delay={2} color={GOLD}>مِحَكّ</T>
        <T size={sm} delay={30} weight={700}>تنفيذ وتطوير: المعلم <b style={{ color: GOLD }}>فهد الخالدي</b></T>
        <T size={sm} delay={90} weight={700}>المدير: <b style={{ color: GOLD }}>نايف اللحياني</b></T>
        <T size={sm} delay={130} weight={700}>مدرسة <b style={{ color: GOLD }}>سعيد بن العاص</b></T>
        <T size={sm - 6} delay={170} weight={400} style={{ direction: "ltr", opacity: 0.85 }}>{LINK}</T>
      </Scene>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ a: string; b: string; delay: number; size: number }> = ({ a, b, delay, size }) => {
  const p = usePop(delay);
  return (
    <div style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})`, background: CREAM, borderRadius: 28, padding: "28px 36px", fontFamily: font, direction: "rtl", textAlign: "center", borderRight: `14px solid ${GOLD}` }}>
      <div style={{ fontSize: size, fontWeight: 900, color: G }}>{a}</div>
      <div style={{ fontSize: size - 8, fontWeight: 700, color: "#555" }}>{b}</div>
    </div>
  );
};

const HAS_VOICE = true;
