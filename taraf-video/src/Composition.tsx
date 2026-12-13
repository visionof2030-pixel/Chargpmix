import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "@fontsource/reem-kufi/arabic-700.css";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";
import TL from "./timeline.json";

/* ===================== إعدادات عامة ===================== */
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_S = TL.total;
export const TOTAL = Math.round(DURATION_S * FPS);

/** تعليق ترف من ElevenLabs — الأطوال والتوقيت تُحسب في tools/build_timeline.py */
export const HAS_VOICE = true;
const VOICE: { file: string; at: number; dur: number }[] = TL.voice;

const s = (x: number) => Math.round(x * FPS);
const KUFI = "'Reem Kufi', 'Tajawal', sans-serif";
const TAJ = "Tajawal, sans-serif";
const C = {
  pink: "#F7A8C4",
  fuchsia: "#E8497F",
  peach: "#FFC9B5",
  mint: "#9BE3D0",
  cream: "#FFF5F0",
  wine: "#7A2A4B",
  gold: "#F2D3A4",
};

const ip = (
  f: number,
  inp: number[],
  out: number[],
  easing: ((t: number) => number) | undefined = Easing.inOut(Easing.cubic),
) =>
  interpolate(f, inp, out, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/* ===================== الخط الزمني ===================== */
type Shot = {
  img: string;
  a: number; // بداية (ث)
  b: number; // نهاية (ث)
  ox: number; // نقطة التركيز أفقيًا %
  oy: number; // رأسيًا %
  pos?: number; // موضع القص أفقيًا %
  z0?: number;
  z1?: number;
  label?: string;
  anim?: boolean;
};
const FLAG_A = TL.flagA;
const FLAG_B = FLAG_A + TL.flagLen;
const FADE = 0.7;

const SHOTS: Shot[] = TL.shots as Shot[];

type Cap = { a: number; b: number; t: string };
const CAPS: Cap[] = TL.caps;

/* ===================== مكوّنات ===================== */
const ShotView: React.FC<{ shot: Shot; first: boolean }> = ({ shot, first }) => {
  const f = useCurrentFrame();
  const dur = s(shot.b - shot.a) + s(FADE);
  const fadeIn = first ? 1 : ip(f, [0, s(FADE)], [0, 1], Easing.linear);
  const z = ip(f, [0, dur], [shot.z0 ?? 1.04, shot.z1 ?? 1.18], Easing.inOut(Easing.quad));
  const drift = Math.sin(f / 90) * 6;
  return (
    <AbsoluteFill style={{ opacity: fadeIn, overflow: "hidden", background: "#000" }}>
      {shot.anim ? (
        <OffthreadVideo
          src={staticFile(`anim/loop_${shot.img}.mp4`)}
          muted
          style={{
            position: "absolute",
            inset: 0,
            width: W,
            height: H,
            objectFit: "cover",
            objectPosition: `${shot.pos ?? 50}% 50%`,
            transformOrigin: `${shot.ox}% ${shot.oy}%`,
            transform: `scale(${1 + (z - 1) * 0.5})`,
          }}
        />
      ) : (
        <Img
          src={staticFile(`img/${shot.img}.png`)}
          style={{
            position: "absolute",
            inset: 0,
            width: W,
            height: H,
            objectFit: "cover",
            objectPosition: `${shot.pos ?? 50}% 50%`,
            transformOrigin: `${shot.ox}% ${shot.oy}%`,
            transform: `translateX(${drift}px) scale(${z})`,
          }}
        />
      )}
      {shot.label && <Label text={shot.label} />}
    </AbsoluteFill>
  );
};

const Label: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const p = ip(f, [s(0.5), s(1.1)], [0, 1], Easing.out(Easing.cubic));
  const o = ip(f, [s(2.2), s(2.7)], [1, 0], Easing.linear) * p;
  return (
    <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div
        style={{
          fontFamily: KUFI,
          fontSize: 64,
          color: "#fff",
          padding: "8px 56px 14px",
          borderRadius: 60,
          background: "linear-gradient(90deg, rgba(232,73,127,0.85), rgba(247,168,196,0.85))",
          border: "3px solid rgba(255,255,255,0.85)",
          boxShadow: "0 12px 40px rgba(122,42,75,0.35)",
          textShadow: "0 2px 8px rgba(122,42,75,0.4)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Dust: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: 22 }).map((_, i) => {
        const x = random(`dx${i}`) * W;
        const sp = 0.4 + random(`dv${i}`) * 0.9;
        const y = H - ((f * sp * 1.6 + random(`dy${i}`) * H) % (H + 60));
        const size = 5 + random(`ds${i}`) * 9;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 14 + i));
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 30 + i) * 30, top: y, width: size, height: size, borderRadius: "50%", background: i % 3 ? "#FFE9D6" : C.pink, opacity: 0.55 * tw * strength, filter: "blur(1.5px)" }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const idx = CAPS.findIndex((c) => f >= s(c.a) && f <= s(c.b));
  if (idx < 0) return null;
  const cur = CAPS[idx];
  const nxt = CAPS[idx + 1];
  const prv = CAPS[idx - 1];
  const a = s(cur.a), b = s(cur.b);
  const joinedPrev = prv && cur.a - prv.b < 0.7;
  const joinedNext = nxt && nxt.a - cur.b < 0.7;
  const pin = joinedPrev ? 1 : ip(f, [a, a + 8], [0, 1], Easing.out(Easing.cubic));
  const pout = joinedNext ? 1 : ip(f, [b - 6, b], [1, 0], Easing.linear);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1440, height: 200, display: "flex", justifyContent: "center", alignItems: "center", opacity: pin * pout }}>
      <div
        style={{
          direction: "rtl",
          fontFamily: TAJ,
          fontWeight: 800,
          fontSize: 56,
          lineHeight: 1.45,
          textAlign: "center",
          color: "#fff",
          padding: "14px 40px",
          borderRadius: 44,
          background: "rgba(122,42,75,0.72)",
          border: "2px solid rgba(255,255,255,0.35)",
          textShadow: "0 3px 12px rgba(0,0,0,0.45)",
        }}
      >
        {cur.t}
      </div>
    </div>
  );
};

/* ===================== مشهد العلم ===================== */
const FlagScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = s(FLAG_B - FLAG_A);
  const fin = ip(f, [0, s(1.0)], [0, 1], Easing.linear);
  const fout = ip(f, [dur - s(0.8), dur], [1, 0], Easing.linear);
  const card = ip(f, [s(0.2), s(1.4)], [0, 1], Easing.out(Easing.cubic));
  const label = ip(f, [s(1.2), s(2.0), dur - s(2), dur - s(1.2)], [0, 1, 1, 0], Easing.linear);
  return (
    <AbsoluteFill style={{ opacity: fin * fout, background: "#05060A" }}>
      {/* خلفية ضبابية من الفيديو نفسه */}
      <OffthreadVideo
        src={staticFile("video/flag.mp4")}
        muted
        style={{ position: "absolute", left: -300, top: 0, width: 1536 * 1.9, height: 1024 * 1.9, filter: "blur(38px) brightness(0.55) saturate(1.2)", objectFit: "cover" }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,10,0.55), rgba(5,6,10,0.15) 40%, rgba(5,6,10,0.15) 60%, rgba(5,6,10,0.6))" }} />
      {/* الفيديو الواضح */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 280,
          width: W,
          height: 720,
          transform: `scale(${0.94 + 0.06 * card})`,
          opacity: card,
          boxShadow: "0 0 90px rgba(242,211,164,0.25)",
          borderTop: "2px solid rgba(242,211,164,0.7)",
          borderBottom: "2px solid rgba(242,211,164,0.7)",
          overflow: "hidden",
        }}
      >
        <OffthreadVideo src={staticFile("video/flag.mp4")} volume={1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* ترف تضرب التحية للعلم */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1020,
          width: W,
          height: 900,
          opacity: ip(f, [s(1.2), s(3.0)], [0, 1], Easing.linear),
          transform: `translateY(${ip(f, [s(1.2), s(3.2)], [60, 0], Easing.out(Easing.cubic))}px)`,
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 26%)",
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 26%)",
        }}
      >
        {(TL as any).anim11 ? (
          <OffthreadVideo
            src={staticFile("anim/loop_11.mp4")}
            muted
            style={{ width: W, height: 900, objectFit: "cover", objectPosition: "70% 50%" }}
          />
        ) : (
          <Img
            src={staticFile("img/11.png")}
            style={{ width: W, height: 900, objectFit: "cover", objectPosition: "70% 50%", transformOrigin: "75% 30%", transform: `scale(${1.02 + f * 0.00022})` }}
          />
        )}
      </div>
      <div style={{ position: "absolute", top: 1780, left: 30, width: 640, textAlign: "center", direction: "rtl", fontFamily: KUFI, fontSize: 40, lineHeight: 1.4, color: "#fff", opacity: ip(f, [dur - s(4.5), dur - s(3.7), dur - s(1.2), dur - s(0.6)], [0, 0.95, 0.95, 0], Easing.linear), textShadow: "0 2px 14px rgba(0,0,0,.8)" }}>
        الطالبة: ترف فهد نغيمش الخالدي الهذلي
      </div>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: KUFI, fontSize: 70, color: C.gold, opacity: label, letterSpacing: 2, textShadow: "0 0 30px rgba(242,211,164,0.5)" }}>
        الانتماء للوطن
      </div>
    </AbsoluteFill>
  );
};

/* ===================== الختام ===================== */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const CARD = TL.cardAt;
  const t0 = s(CARD - 0.2);
  const card = ip(f, [t0, t0 + 20], [0, 1], Easing.out(Easing.back(1.3)));
  const name = ip(f, [s(CARD + 1.4), s(CARD + 2.2)], [0, 1], Easing.out(Easing.back(1.5)));
  const tags = ip(f, [s(CARD + 2.4), s(CARD + 3.2)], [0, 1]);
  const q = ip(f, [s(CARD + 3.6), s(CARD + 4.3)], [0, 1], Easing.out(Easing.back(2)));
  if (f < t0 || f > s(FLAG_A + 0.9)) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1100, background: "linear-gradient(0deg, rgba(122,42,75,0.8), rgba(122,42,75,0))", opacity: card }} />
      <div
        style={{
          position: "absolute",
          top: 1010,
          left: 50,
          right: 50,
          opacity: card,
          transform: `translateY(${(1 - card) * 200}px) scale(${0.88 + 0.12 * card})`,
          direction: "rtl",
          textAlign: "center",
          background: "linear-gradient(160deg, rgba(255,245,240,0.93), rgba(255,214,227,0.93))",
          border: "5px solid #fff",
          borderRadius: 64,
          padding: "30px 30px 38px",
          boxShadow: `0 14px 0 ${C.pink}, 0 36px 80px rgba(122,42,75,.35)`,
        }}
      >
        <div style={{ fontFamily: KUFI, fontSize: 98, lineHeight: 1.15, color: C.fuchsia, textShadow: `0 6px 0 ${C.pink}` }}>بمهنتي أحقق</div>
        <div style={{ fontFamily: KUFI, fontSize: 98, lineHeight: 1.15, color: C.wine }}>
          رؤية وطني <span style={{ color: "#2E9E7E", textShadow: `0 6px 0 ${C.mint}` }}>2030</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1500, display: "flex", justifyContent: "center", opacity: name, transform: `scale(${0.7 + 0.3 * name})` }}>
        <div style={{ direction: "rtl", fontFamily: KUFI, fontSize: 46, color: "#fff", background: `linear-gradient(90deg, ${C.fuchsia}, #F26C9B)`, padding: "14px 50px", borderRadius: 60, border: "5px solid #fff", boxShadow: "0 18px 40px rgba(232,73,127,.45)", textAlign: "center", lineHeight: 1.4 }}>
          الطالبة: ترف فهد نغيمش الخالدي الهذلي
        </div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 1650, display: "flex", justifyContent: "center", gap: 14, direction: "rtl", opacity: tags, transform: `translateY(${(1 - tags) * 30}px)` }}>
        {["تعزيز السلوك الإيجابي", "الانتماء للوطن", "العزيمة"].map((t, i) => (
          <div key={i} style={{ fontFamily: TAJ, fontWeight: 800, fontSize: 32, color: C.wine, background: [C.mint, C.cream, C.peach][i], border: "4px solid #fff", padding: "8px 24px", borderRadius: 40 }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1385, display: "flex", justifyContent: "center", opacity: q, transform: `scale(${q})` }}>
        <div style={{ direction: "rtl", fontFamily: TAJ, fontWeight: 800, fontSize: 40, color: C.wine, background: "#fff", padding: "12px 34px", borderRadius: 50, boxShadow: `0 8px 0 ${C.pink}`, textAlign: "center" }}>
          وأنتم؟ ما مهنتكم التي تحقق رؤية الوطن؟ 💬
        </div>
      </div>
    </>
  );
};

/* ===================== جملة افتتاحية ===================== */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const H0 = TL.hook;
  const a = ip(f, [s(0.15), s(0.6)], [0, 1], Easing.out(Easing.cubic));
  const o = ip(f, [s(H0 - 0.5), s(H0 - 0.05)], [1, 0], Easing.linear);
  if (f > s(H0)) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1060, opacity: a * o, transform: `translateY(${(1 - a) * 40}px)`, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", textAlign: "center", fontFamily: KUFI, fontSize: 74, lineHeight: 1.35, color: "#fff", background: "rgba(122,42,75,0.72)", border: "4px solid rgba(255,255,255,0.55)", borderRadius: 56, padding: "26px 44px", textShadow: "0 4px 14px rgba(0,0,0,.4)" }}>
        ماذا تريدين أن تكوني<br />حين تكبرين؟
      </div>
    </div>
  );
};

/* ===================== بطاقة الختام بعد العلم ===================== */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const len = s(TL.endLen);
  const bg = ip(f, [0, s(0.8)], [0, 1], Easing.linear);
  const c1 = ip(f, [s(0.3), s(1.1)], [0, 1], Easing.out(Easing.back(1.3)));
  const c2 = ip(f, [s(0.9), s(1.6)], [0, 1], Easing.out(Easing.cubic));
  const c3 = ip(f, [s(1.5), s(2.2)], [0, 1], Easing.out(Easing.back(1.6)));
  const out = ip(f, [len - s(0.5), len], [1, 0], Easing.linear);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.cream} 0%, #FFD6E3 55%, ${C.peach} 100%)`, opacity: bg }} />
      <AbsoluteFill style={{ opacity: bg }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1040, WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 62%, transparent 100%)" }}>
          {(TL as any).anim12 ? (
            <OffthreadVideo src={staticFile("anim/loop_12.mp4")} muted style={{ width: W, height: 1040, objectFit: "cover", objectPosition: "50% 12%" }} />
          ) : (
            <Img src={staticFile("img/12.png")} style={{ width: W, height: 1040, objectFit: "cover", objectPosition: "50% 12%" }} />
          )}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 930, left: 40, right: 40, direction: "rtl", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ opacity: c1, transform: `scale(${0.85 + 0.15 * c1})` }}>
          <div style={{ fontFamily: KUFI, fontSize: 78, lineHeight: 1.15, color: C.fuchsia, textShadow: `0 6px 0 ${C.pink}` }}>بمهنتي أحقق</div>
          <div style={{ fontFamily: KUFI, fontSize: 78, lineHeight: 1.15, color: C.wine }}>
            رؤية وطني <span style={{ color: "#2E9E7E", textShadow: `0 6px 0 ${C.mint}` }}>2030</span>
          </div>
        </div>
        <div style={{ marginTop: 16, opacity: c2, fontFamily: TAJ, fontWeight: 800, fontSize: 36, color: C.wine }}>برنامج التوجيه المهني · 4 – 8 / 7 / 1448هـ</div>
        <div style={{ marginTop: 14, opacity: c2, fontFamily: KUFI, fontSize: 40, color: "#fff", background: `linear-gradient(90deg, ${C.fuchsia}, #F26C9B)`, padding: "12px 44px", borderRadius: 60, border: "5px solid #fff", boxShadow: "0 18px 40px rgba(232,73,127,.4)", lineHeight: 1.4 }}>
          الطالبة: ترف فهد نغيمش الخالدي الهذلي
        </div>
        <div style={{ marginTop: 16, opacity: c3, fontFamily: TAJ, fontWeight: 800, fontSize: 38, color: C.fuchsia }}>المدرسة الثالثة عشرة لتحفيظ القرآن الكريم</div>
        <div style={{ marginTop: 6, opacity: c3, fontFamily: TAJ, fontWeight: 800, fontSize: 34, color: C.wine, lineHeight: 1.5 }}>
          مديرة المدرسة: نوضى البقمي<br />الموجهة الطلابية: غزلان القثامي
        </div>
        <div style={{ marginTop: 18, opacity: c3, transform: `scale(${c3})`, fontFamily: TAJ, fontWeight: 800, fontSize: 36, color: C.wine, background: "#fff", padding: "10px 30px", borderRadius: 50, boxShadow: `0 8px 0 ${C.pink}` }}>
          وأنتم؟ ما مهنتكم التي تحقق رؤية الوطن؟ 💬
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================== التركيب ===================== */
export const TarafVideo: React.FC = () => {
  const f = useCurrentFrame();
  const inFlag = f >= s(FLAG_A) && f <= s(FLAG_B);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("soundtrack.mp3")} volume={HAS_VOICE ? 0.42 : 0.95} />
      {HAS_VOICE &&
        VOICE.map((v, i) => (
          <Sequence key={i} from={s(v.at)} durationInFrames={s(v.dur) + 6} layout="none">
            <Audio src={staticFile(v.file)} volume={1} />
          </Sequence>
        ))}

      {SHOTS.map((sh, i) => (
        <Sequence key={sh.img} from={s(sh.a)} durationInFrames={s(sh.b - sh.a) + s(FADE)} layout="none">
          <ShotView shot={sh} first={i === 0} />
        </Sequence>
      ))}

      {/* لمسة لونية دافئة وتعتيم حواف خفيف */}
      {!inFlag && (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 55%, rgba(90,30,60,0.35) 100%)", pointerEvents: "none" }} />
      )}
      {!inFlag && <Dust strength={1} />}

      <Sequence from={s(FLAG_A)} durationInFrames={s(FLAG_B - FLAG_A)} layout="none">
        <FlagScene />
      </Sequence>

      {!inFlag && <Captions />}
      <Outro />
      <Hook />
      <Sequence from={s(FLAG_B)} durationInFrames={s(TL.endLen)} layout="none">
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
