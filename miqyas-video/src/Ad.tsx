import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Cairo";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700", "900"],
  subsets: ["arabic", "latin"],
});

const GREEN = "#1f5c4d";
const DARK = "#0e2f27";
const GOLD = "#f2b84b";
const CREAM = "#f8f5ee";

// scene lengths (frames @30fps)
const S = { hook: 140, logo: 220, student: 243, practice: 255, levels: 191, teacher: 390, cta: 286 };
const BASE = { hook: 90, logo: 90, student: 150, practice: 150, levels: 150, teacher: 180, cta: 150 };
const K = React.createContext(1);
export const AD_DURATION =
  S.hook + S.logo + S.student + S.practice + S.levels + S.teacher + S.cta;

const useSpring = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = React.useContext(K);
  return spring({ frame: frame - delay * k, fps, config: { damping, stiffness: 120 } });
};

const Text: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 70, color = "#fff", weight = 900, delay = 0, style }) => {
  const p = useSpring(delay);
  return (
    <div
      style={{
        fontFamily,
        direction: "rtl",
        fontSize: size,
        fontWeight: weight,
        color,
        textAlign: "center",
        lineHeight: 1.3,
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Bg: React.FC<{ from?: string; to?: string }> = ({ from = GREEN, to = DARK }) => {
  const frame = useCurrentFrame();
  const a = 160 + Math.sin(frame / 40) * 25;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${a}deg, ${from}, ${to})` }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 500 + i * 200,
            height: 500 + i * 200,
            borderRadius: "50%",
            background: GOLD,
            opacity: 0.07,
            left: i % 2 ? -200 : 700,
            top: 200 + i * 600 + Math.sin((frame + i * 30) / 30) * 40,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const Phone: React.FC<{
  src: string;
  width?: number;
  delay?: number;
  scrollTo?: number; // 0..1 vertical pan across scene
  scrollFrames?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ src, width = 560, delay = 0, scrollTo = 0, scrollFrames = 120, rotate = 0, style }) => {
  const frame = useCurrentFrame();
  const p = useSpring(delay, 12);
  const height = width * 2.05;
  const pan = interpolate(frame, [delay + 20, delay + scrollFrames], [0, scrollTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 70,
        border: "14px solid #111",
        background: "#111",
        overflow: "hidden",
        boxShadow: "0 40px 90px rgba(0,0,0,.5)",
        transform: `translateY(${(1 - p) * 400}px) rotate(${rotate}deg) scale(${0.85 + 0.15 * p})`,
        opacity: p,
        ...style,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          transform: `translateY(${-pan * 100}%)`,
          display: "block",
        }}
      />
    </div>
  );
};

const Badge: React.FC<{ children: React.ReactNode; delay: number; style?: React.CSSProperties }> = ({
  children,
  delay,
  style,
}) => {
  const p = useSpring(delay, 10);
  return (
    <div
      style={{
        position: "absolute",
        fontFamily,
        direction: "rtl",
        background: GOLD,
        color: DARK,
        fontWeight: 900,
        fontSize: 52,
        padding: "18px 40px",
        borderRadius: 60,
        boxShadow: "0 20px 50px rgba(0,0,0,.35)",
        transform: `scale(${p}) rotate(${(1 - p) * -10}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, S.hook], [1, 1.08]);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40 }}>
      <Bg from="#2a1b4a" to="#120a24" />
      <div style={{ transform: `scale(${zoom})`, display: "flex", flexDirection: "column", gap: 40 }}>
        <Text size={120} color={GOLD}>
          القدرات؟
        </Text>
        <Text size={120} color={GOLD} delay={12}>
          التحصيلي؟
        </Text>
        <Text size={78} delay={30} weight={700} style={{ marginTop: 40 }}>
          تدرّب بذكاء…
          <br />
          لا بجهد ضائع!
        </Text>
      </div>
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => {
  const p = useSpring(0, 9);
  const frame = useCurrentFrame();
  const shine = interpolate(frame, [20, 60], [-300, 1300]);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 50 }}>
      <Bg />
      <div
        style={{
          width: 520,
          height: 520,
          borderRadius: 110,
          background: "#fff",
          border: `14px solid ${GOLD}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
          transform: `scale(${p}) rotate(${(1 - p) * 90}deg)`,
          boxShadow: "0 40px 100px rgba(0,0,0,.5)",
        }}
      >
        <Img src={staticFile("home.png")} style={{ display: "none" }} />
        <div style={{ fontFamily, fontSize: 125, fontWeight: 900, color: GREEN, direction: "rtl" }}>
          مقياس
        </div>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: shine,
            width: 120,
            height: "100%",
            background: "rgba(255,255,255,.7)",
            transform: "skewX(-20deg)",
          }}
        />
      </div>
      <Text size={96} delay={18} color={GOLD}>
        منصة «مقياس» الذكية
      </Text>
      <Text size={52} delay={28} weight={700}>
        محاكي القدرات والتحصيلي
      </Text>
      <Text size={60} delay={45} color={GOLD} weight={900} style={{ marginTop: 30 }}>
        إعداد وتطوير المعلم
        <br />
        محمد بن مرزوق النفيعي
      </Text>
    </AbsoluteFill>
  );
};

const Student: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <Bg />
    <div style={{ marginTop: 90 }}>
      <Text size={78}>للطلاب والطالبات</Text>
      <Text size={52} color={GOLD} delay={8} weight={700}>
        بدون تسجيل دخول · مجاناً
      </Text>
    </div>
    <div style={{ marginTop: 70 }}>
      <Phone src="home.png" width={600} delay={10} scrollTo={0.05} scrollFrames={130} />
    </div>
    <Badge delay={40} style={{ left: 40, top: 700 }}>
      تأسيس القدرات
    </Badge>
    <Badge delay={55} style={{ right: 30, top: 1000 }}>
      تأسيس التحصيلي
    </Badge>
    <Badge delay={72} style={{ left: 60, top: 1300 }}>
      محاكاة شاملة ⏱
    </Badge>
  </AbsoluteFill>
);

const Practice: React.FC = () => {
  const frame = useCurrentFrame();
  const ok = interpolate(frame, [70 * 1.7, 70 * 1.7 + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Bg from="#1b3d6b" to="#0b1d36" />
      <div style={{ marginTop: 90 }}>
        <Text size={80}>اختبر وتعلّم</Text>
        <Text size={56} color={GOLD} delay={8} weight={700}>
          سؤالاً بسؤال · الإجابة فورية
        </Text>
      </div>
      <div style={{ marginTop: 70 }}>
        <Phone src="q.png" width={620} delay={10} rotate={-2} />
      </div>
      <Badge delay={60} style={{ right: 40, top: 760, transform: `scale(${ok})` }}>
        ✓ تصحيح لحظي
      </Badge>
      <Badge delay={95} style={{ left: 40, top: 1250 }}>
        شرح طريقة الحل 💡
      </Badge>
    </AbsoluteFill>
  );
};

const Levels: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <Bg from="#4a2fb3" to="#1d1250" />
    <div style={{ marginTop: 90 }}>
      <Text size={80}>٣ مستويات صعوبة</Text>
      <div style={{ display: "flex", gap: 28, justifyContent: "center", marginTop: 30 }}>
        {["سهل", "متوسط", "صعب"].map((t, i) => (
          <Badge key={t} delay={10 + i * 10} style={{ position: "relative", fontSize: 56 }}>
            {t}
          </Badge>
        ))}
      </div>
    </div>
    <div style={{ display: "flex", gap: 30, marginTop: 70, direction: "ltr" }}>
      <Phone src="qudrat.png" width={470} delay={20} rotate={-4} scrollTo={0.05} />
      <Phone src="tahsili.png" width={470} delay={32} rotate={4} scrollTo={0.05} style={{ marginTop: 80 }} />
    </div>
    <Text size={58} delay={60} weight={700} color={GOLD} style={{ position: "absolute", bottom: 160, width: "100%" }}>
      أسئلة متجددة لا محدودة ♾
    </Text>
  </AbsoluteFill>
);

const Teacher: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <Bg from="#b8791d" to="#4a2e08" />
    <div style={{ marginTop: 90 }}>
      <Text size={78}>للمعلمين والمعلمات 👨‍🏫</Text>
      <Text size={52} delay={8} weight={700}>
        حساب مستقل ومجاني
      </Text>
    </div>
    <div style={{ display: "flex", gap: 30, marginTop: 60, direction: "ltr" }}>
      <Phone src="summary.png" width={470} delay={14} rotate={-3} scrollTo={0.05} scrollFrames={150} />
      <Phone src="create.png" width={470} delay={26} rotate={3} scrollTo={0.05} scrollFrames={150} style={{ marginTop: 70 }} />
    </div>
    <Badge delay={50} style={{ right: 40, top: 1180, background: "#fff" }}>
      صمّم اختبارك في ثوانٍ ⚡
    </Badge>
    <Badge delay={80} style={{ left: 40, top: 1340 }}>
      رابط مباشر أو QR
    </Badge>
    <Badge delay={110} style={{ right: 60, top: 1500, background: "#fff" }}>
      📊 تقارير وملف Excel
    </Badge>
  </AbsoluteFill>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 50 }}>
      <Bg />
      <Text size={110} color={GOLD}>
        ابدأ الآن مجاناً
      </Text>
      <Text size={56} weight={700} delay={8}>
        وفق معايير هيئة تقويم التعليم والتدريب
      </Text>
      <div
        style={{
          fontFamily,
          direction: "ltr",
          background: "#fff",
          color: GREEN,
          fontWeight: 900,
          fontSize: 52,
          padding: "36px 50px",
          borderRadius: 40,
          transform: `scale(${pulse * useSpring(20, 10)})`,
          boxShadow: "0 30px 80px rgba(0,0,0,.45)",
        }}
      >
        miqyas-mohammad.lovable.app
      </div>
      <Text size={48} weight={700} delay={40}>
        شاركها ليستفيد الطلاب والمعلمون 💚
      </Text>
      <Text size={44} weight={400} delay={55} color={GOLD} style={{ marginTop: 40 }}>
        إعداد وتطوير: محمد بن مرزوق النفيعي
      </Text>
    </AbsoluteFill>
  );
};

const starts: Record<string, number> = {};
{
  let acc = 0;
  for (const key of Object.keys(S) as (keyof typeof S)[]) {
    starts[key] = acc;
    acc += S[key];
  }
}
const at = (scene: keyof typeof S, d: number) => starts[scene] + Math.round((d * S[scene]) / BASE[scene]);
const SFX: [string, number, number][] = [
  ...(Object.keys(S) as (keyof typeof S)[]).map((k): [string, number, number] => ["whoosh", starts[k], 0.45]),
  ["pop", at("hook", 12), 0.5], ["pop", at("hook", 30), 0.5],
  ["pop", at("logo", 18), 0.5], ["pop", at("logo", 45), 0.5],
  ["pop", at("student", 40), 0.5], ["pop", at("student", 55), 0.5], ["pop", at("student", 72), 0.5],
  ["ding", at("practice", 70), 0.6], ["pop", at("practice", 95), 0.5],
  ["pop", at("levels", 10), 0.5], ["pop", at("levels", 20), 0.5], ["pop", at("levels", 30), 0.5],
  ["pop", at("teacher", 50), 0.5], ["pop", at("teacher", 80), 0.5], ["pop", at("teacher", 110), 0.5],
  ["chime", at("cta", 20), 0.6], ["pop", at("cta", 40), 0.5],
];

const Credit: React.FC = () => (
  <div
    style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 96,
      background: "rgba(10,30,25,.88)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily,
      direction: "rtl",
      color: "#fff",
      fontSize: 40,
      fontWeight: 700,
    }}
  >
    إعداد وتطوير المعلم:&nbsp;<span style={{ color: GOLD, fontWeight: 900 }}>محمد بن مرزوق النفيعي</span>
  </div>
);

export const Ad: React.FC = () => {
  let t = 0;
  const scenes: [number, React.FC][] = [
    [S.hook, Hook],
    [S.logo, Logo],
    [S.student, Student],
    [S.practice, Practice],
    [S.levels, Levels],
    [S.teacher, Teacher],
    [S.cta, Cta],
  ];
  return (
    <AbsoluteFill style={{ background: DARK }}>
      <Audio src={staticFile("music.wav")} volume={0.1} loop />
      <Audio src={staticFile("voice.mp3")} volume={1} />
      {SFX.map(([n, f, v], i) => (
        <Sequence key={"s" + i} from={f} durationInFrames={90}>
          <Audio src={staticFile(n + ".wav")} volume={v} />
        </Sequence>
      ))}
      {scenes.map(([len, C], i) => {
        const from = t;
        t += len;
        const k = len / Object.values(BASE)[i];
        return (
          <Sequence key={i} from={from} durationInFrames={len} name={C.name}>
            <FadeWrap len={len}>
              <K.Provider value={k}>
                <C />
              </K.Provider>
            </FadeWrap>
          </Sequence>
        );
      })}
      <Sequence from={S.hook + S.logo} durationInFrames={AD_DURATION - S.hook - S.logo - S.cta}>
        <Credit />
      </Sequence>
    </AbsoluteFill>
  );
};

const FadeWrap: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8, len - 8, len], [0, 1, 1, 0]);
  return <AbsoluteFill style={{ opacity: o, background: CREAM }}>{children}</AbsoluteFill>;
};
