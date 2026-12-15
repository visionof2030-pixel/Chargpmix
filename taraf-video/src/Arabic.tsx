import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";
import "@fontsource/reem-kufi/arabic-700.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import TL from "./arabic_timeline.json";

export const A_FPS = 30;
export const A_TOTAL = Math.round(TL.total * A_FPS);
const s = (x: number) => Math.round(x * A_FPS);
const TAJ = "Tajawal, sans-serif";
const KUFI = "'Reem Kufi', sans-serif";
const AMIRI = "Amiri, serif";
const GOLD = "#f6d27a";
const THEMES: Record<string, { bg: string; main: string; label: string; title: string; glow: string }> = {
  navy: { bg: `radial-gradient(circle at 50% 35%, #1d3a86 0%, #0f1f4d 70%)`, main: "#fff", label: "#f6d27a", title: "#f6d27a", glow: "rgba(246,210,122,0.55)" },
  cream: { bg: `radial-gradient(circle at 50% 35%, #fffaf0 0%, #f3e3c3 75%)`, main: "#14295e", label: "#a8741a", title: "#14295e", glow: "rgba(212,160,60,0.45)" },
  green: { bg: `radial-gradient(circle at 50% 35%, #1f7a5c 0%, #0c3d31 75%)`, main: "#fff", label: "#f6d27a", title: "#f6d27a", glow: "rgba(246,210,122,0.5)" },
  rose: { bg: `radial-gradient(circle at 50% 35%, #f7d3de 0%, #e9a9bf 75%)`, main: "#4a1a35", label: "#8a2a55", title: "#4a1a35", glow: "rgba(255,255,255,0.6)" },
};
const NAVY = "#0f1f4d";

const ip = (f: number, i: number[], o: number[], e: ((t: number) => number) | undefined = Easing.inOut(Easing.cubic)) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

type Orient = "wide" | "tall";

const SCENE_END = (i: number) => (i < 9 ? TL.scenes[i + 1] : TL.endAt + 0.6);
const FADE = 0.6;

// slow Ken Burns variants per scene
const KB = [
  { z0: 1.0, z1: 1.14, x0: 0, x1: -2, y0: 0, y1: -2 },
  { z0: 1.12, z1: 1.0, x0: 2, x1: -1, y0: 0, y1: 0 },
  { z0: 1.0, z1: 1.12, x0: -2, x1: 2, y0: 0, y1: -1 },
  { z0: 1.05, z1: 1.2, x0: 0, x1: 0, y0: 1, y1: -1 },
  { z0: 1.12, z1: 1.0, x0: -2, x1: 1, y0: 1, y1: 0 },
  { z0: 1.0, z1: 1.14, x0: 0, x1: 0, y0: 0, y1: -2 },
  { z0: 1.06, z1: 1.14, x0: 0, x1: 0, y0: 0, y1: 0 },
  { z0: 1.0, z1: 1.12, x0: 2, x1: -2, y0: 0, y1: 0 },
  { z0: 1.12, z1: 1.0, x0: 2, x1: -1, y0: 0, y1: 0 },
  { z0: 1.12, z1: 1.0, x0: 0, x1: 0, y0: 0, y1: 0 },
];

// animated scenes (index -> horizontal focus % for the tall crop)
const ANIM: Record<number, number> = { 1: 22, 2: 35, 4: 30, 7: 25, 8: 40, 9: 50 };

const SceneImg: React.FC<{ i: number; o: Orient }> = ({ i, o }) => {
  const f = useCurrentFrame();
  const a = s(TL.scenes[i]);
  const b = s(SCENE_END(i));
  const k = KB[i];
  const p = ip(f, [a, b], [0, 1], (t) => t);
  const z = k.z0 + (k.z1 - k.z0) * p;
  const x = k.x0 + (k.x1 - k.x0) * p;
  const y = k.y0 + (k.y1 - k.y0) * p;
  const fadeIn = i === 0 ? 1 : ip(f, [a - s(FADE), a], [0, 1], (t) => t);
  const fadeOut = i === 9 ? 1 : ip(f, [b - s(FADE), b], [1, 0], (t) => t);
  const op = Math.min(fadeIn, fadeOut);
  const src = o === "wide" ? `arabic/wide/w${String(i + 1).padStart(2, "0")}.png` : `arabic/tall/a${String(i + 1).padStart(2, "0")}.png`;
  const anim = ANIM[i];
  if (anim) {
    return (
      <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
        <Sequence from={Math.max(0, a - s(FADE))} layout="none">
          <OffthreadVideo src={staticFile(`arabic/anim/s${String(i + 1).padStart(2, "0")}${i >= 8 ? "c" : ""}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: o === "tall" ? `${anim}% 50%` : "50% 50%" }} />
        </Sequence>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${x}%, ${y}%) scale(${z})` }} />
    </AbsoluteFill>
  );
};


const LETTERS = "أبتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
// Real Arabic letters drawn in code (the video model garbles letters, so they are overlaid)
const FloatLetters: React.FC<{ from: number; to: number; mode: "sky" | "ribbon" | "halo"; o: Orient }> = ({ from, to, mode, o }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const a = s(from), b = s(to);
  if (f < a || f > b) return null;
  const op = Math.min(ip(f, [a, a + 20], [0, 1], (x) => x), ip(f, [b - 20, b], [1, 0], (x) => x));
  const wide = o === "wide";
  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      {LETTERS.map((ch, i) => {
        const t = (f - a) / A_FPS;
        let x: number, y: number, rot: number, size: number;
        if (mode === "sky") {
          // two flowing rows to the right of / above the girl (she stands left-center)
          const row = i % 3, k = Math.floor(i / 3);
          const ph = k / 9;
          x = (wide ? 0.38 + 0.58 * ph : 0.1 + 0.8 * ph) * width + Math.sin(t * 0.7 + i) * 10;
          const base = wide ? 0.11 + row * 0.15 : 0.18 + row * 0.07;
          y = (base + 0.05 * Math.sin(ph * 6.3 + t * 0.9 + row * 2)) * height + Math.sin(t * 1.1 + i * 1.7) * 10;
          rot = Math.sin(t * 0.8 + i) * 12;
          size = (wide ? 92 : 78) * (0.85 + 0.3 * ((i * 37) % 10) / 10);
        } else if (mode === "halo") {
          // letters orbiting in an arch-shaped halo around the girl, leaving a gap above her head
          const n = LETTERS.length;
          const side = i % 2 === 0 ? -1 : 1;
          const k = Math.floor(i / 2);
          const th = 0.3 + (k / 14) * 1.15 + Math.sin(t * 0.5 + i) * 0.03; // radians from vertical gap
          x = (0.5 + side * Math.sin(th) * (wide ? 0.27 : 0.4)) * width;
          y = ((wide ? 0.6 : 0.5) - Math.cos(th) * (wide ? 0.52 : 0.3)) * height + Math.sin(t * 1.2 + i) * 8;
          rot = side * th * 28 + Math.sin(t + i) * 6;
          size = (wide ? 84 : 66) * (0.85 + 0.25 * ((i * 53) % 10) / 10);
          void n;
        } else {
          // letters drifting in a figure-eight on the right side, clear of the girl's face
          const u = ((t * 0.05 + i / LETTERS.length) % 1) * Math.PI * 2;
          x = ((wide ? 0.7 : 0.62) + (wide ? 0.25 : 0.3) * Math.cos(u)) * width;
          y = ((wide ? 0.38 : 0.3) + (wide ? 0.26 : 0.12) * Math.sin(2 * u)) * height;
          rot = Math.cos(u) * 16;
          size = (wide ? 80 : 66) * (0.8 + 0.3 * Math.abs(Math.sin(u + 0.5)));
        }
        const tw = 0.75 + 0.25 * Math.sin(t * 2 + i);
        const appear = ip(f, [a + i * 3, a + i * 3 + 18], [0, 1], (x2) => x2);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.8 + 0.2 * appear})`, opacity: appear * tw, fontFamily: KUFI, fontSize: size, lineHeight: 1, background: "linear-gradient(180deg,#fff6c9 0%,#f6d27a 45%,#c98a1d 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 10px rgba(255,214,120,0.85)) drop-shadow(0 3px 2px rgba(120,70,0,0.6))" }}>
            {ch}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Dust: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const items = Array.from({ length: 34 }, (_, i) => {
    const sx = ((i * 7919) % 1000) / 1000;
    const sp = 0.25 + (((i * 104729) % 100) / 100) * 0.6;
    const sz = 3 + ((i * 31) % 6);
    const ph = ((i * 53) % 100) / 100;
    const yy = (((1 - ((f / 30) * sp * 0.06 + ph) % 1) % 1) + 1) % 1;
    const xx = sx + Math.sin(f / 40 + i) * 0.015;
    const tw = 0.35 + 0.45 * Math.abs(Math.sin(f / 18 + i));
    return <div key={i} style={{ position: "absolute", left: xx * width, top: yy * height, width: sz, height: sz, borderRadius: "50%", background: GOLD, opacity: tw, boxShadow: `0 0 ${sz * 3}px ${GOLD}` }} />;
  });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{items}</AbsoluteFill>;
};

const Captions: React.FC<{ o: Orient }> = ({ o }) => {
  const f = useCurrentFrame();
  const idx = TL.caps.findIndex((c) => f >= s(c.a) && f <= s(c.b));
  if (idx < 0) return null;
  const cur = TL.caps[idx];
  const a = s(cur.a), b = s(cur.b);
  const op = Math.min(ip(f, [a, a + 6], [0, 1], Easing.out(Easing.cubic)), ip(f, [b - 5, b], [1, 0], (t) => t));
  const wide = o === "wide";
  return (
    <div style={{ position: "absolute", left: wide ? 160 : 40, right: wide ? 160 : 40, ...(wide ? { bottom: 60 } : { top: 1420 }), height: wide ? 170 : 200, display: "flex", justifyContent: "center", alignItems: wide ? "flex-end" : "center", opacity: op }}>
      <div style={{ direction: "rtl", fontFamily: TAJ, fontWeight: 800, fontSize: wide ? 56 : 52, lineHeight: 1.45, color: "#fff", textAlign: "center", padding: "10px 34px", borderRadius: 26, background: "rgba(15,31,77,0.72)", border: `2px solid rgba(246,210,122,0.55)`, textShadow: "0 2px 6px rgba(0,0,0,0.5)" }}>{cur.t}</div>
    </div>
  );
};

const Verse: React.FC<{ o: Orient }> = ({ o }) => {
  const f = useCurrentFrame();
  const a = s(TL.verse.a), b = s(TL.verse.b);
  if (f < a - 5 || f > b + 20) return null;
  const wide = o === "wide";
  const op = Math.min(ip(f, [a, a + 24], [0, 1], Easing.out(Easing.cubic)), ip(f, [b, b + 15], [1, 0], (t) => t));
  const words = TL.verse.t.split(" ");
  const total = b - a - 30;
  return (
    <div style={{ position: "absolute", left: wide ? 200 : 50, right: wide ? 200 : 50, top: wide ? 90 : 300, opacity: op, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ direction: "rtl", fontFamily: AMIRI, fontWeight: 700, fontSize: wide ? 82 : 72, lineHeight: 1.7, textAlign: "center", color: "#fff6d8", textShadow: `0 0 28px rgba(246,210,122,0.9), 0 3px 8px rgba(0,0,0,0.6)`, padding: "6px 36px", borderRadius: 30, background: "rgba(15,31,77,0.45)" }}>
        <span style={{ color: GOLD }}>﴿ </span>
        {words.map((w, i) => {
          const wa = a + 10 + (i / words.length) * total;
          const wo = ip(f, [wa, wa + 10], [0, 1], (t) => t);
          return <span key={i} style={{ opacity: wo }}>{w}{i < words.length - 1 ? " " : ""}</span>;
        })}
        <span style={{ color: GOLD }}> ﴾</span>
      </div>
      <div style={{ fontFamily: TAJ, fontWeight: 700, fontSize: wide ? 36 : 32, color: GOLD, opacity: ip(f, [b - 60, b - 40], [0, 1], (t) => t) }}>{TL.verse.ref}</div>
    </div>
  );
};

const Title: React.FC<{ o: Orient }> = ({ o }) => {
  const f = useCurrentFrame();
  const wide = o === "wide";
  const op = Math.min(ip(f, [s(0.2), s(1.0)], [0, 1], (t) => t), ip(f, [s(3.4), s(4.2)], [1, 0], (t) => t));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: wide ? 250 : 520, opacity: op, background: "linear-gradient(180deg, rgba(10,20,60,0.88) 0%, rgba(10,20,60,0.7) 55%, rgba(10,20,60,0) 100%)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: wide ? 18 : 140 }}>
      <div style={{ fontFamily: KUFI, fontSize: wide ? 32 : 32, color: "#fff", letterSpacing: 2 }}>اليوم العالمي للغة العربية</div>
      <div style={{ fontFamily: KUFI, fontSize: wide ? 80 : 76, color: GOLD, textShadow: `0 0 26px rgba(246,210,122,.7)`, lineHeight: 1.25 }}>لغتي العربية</div>
      <div style={{ fontFamily: KUFI, fontSize: wide ? 44 : 44, color: "#fff" }}>هويتي وفخري</div>
    </div>
  );
};

const Closing: React.FC<{ o: Orient }> = ({ o }) => {
  const f = useCurrentFrame();
  const a = s(77.3), b = s(TL.endAt);
  const wide = o === "wide";
  const op = Math.min(ip(f, [a, a + 18], [0, 1], (t) => t), ip(f, [b - 10, b + 8], [1, 0], (t) => t));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: wide ? 80 : 260, display: "flex", flexDirection: "column", alignItems: "center", opacity: op }}>
      <div style={{ fontFamily: KUFI, fontSize: wide ? 92 : 74, color: GOLD, textShadow: `0 0 34px rgba(246,210,122,.9), 0 4px 10px rgba(0,0,0,.6)` }}>لغتي العربية… هويتي وفخري</div>
      <div style={{ fontFamily: TAJ, fontWeight: 800, fontSize: wide ? 44 : 36, color: "#fff", marginTop: 10, textShadow: "0 3px 8px rgba(0,0,0,.6)" }}>كل عام ولغتنا العربية بخير</div>
    </div>
  );
};

const EndCard: React.FC<{ o: Orient }> = ({ o }) => {
  const f = useCurrentFrame();
  const a = s(TL.endAt - 0.2);
  const i0 = s(TL.introAt);
  const op = ip(f, [a, a + 20], [0, 1], (t) => t);
  const wide = o === "wide";
  const th = THEMES[(TL as any).endTheme || "navy"];
  if (op <= 0) return null;
  const Row: React.FC<{ k: string; v: string; at: number }> = ({ k, v, at }) => {
    const d = i0 + s(at);
    return (
      <div style={{ opacity: ip(f, [d, d + 14], [0, 1], (t) => t), transform: `translateY(${ip(f, [d, d + 14], [14, 0])}px)`, textAlign: "center" }}>
        <div style={{ fontFamily: TAJ, fontWeight: 700, fontSize: wide ? 30 : 28, color: th.label }}>{k}</div>
        <div style={{ fontFamily: TAJ, fontWeight: 800, fontSize: wide ? 46 : 40, color: th.main, marginTop: 2, whiteSpace: "pre-line" }}>{v}</div>
      </div>
    );
  };
  const phOp = ip(f, [a + 10, a + 34], [0, 1], (t) => t);
  const sway = Math.sin(f / 26) * 4;
  const photoH = wide ? 900 : 760;
  const photo = (
    <div style={{ position: "relative", opacity: phOp, transform: `translateY(${sway}px) scale(${ip(f, [a + 10, a + 40], [0.94, 1])})` }}>
      <div style={{ position: "absolute", left: "50%", top: "46%", width: photoH * 0.9, height: photoH * 0.9, transform: "translate(-50%,-50%)", borderRadius: "50%", background: `radial-gradient(circle, ${th.glow} 0%, rgba(255,255,255,0) 68%)` }} />
      <Img src={staticFile("arabic/taraf_cutout.png")} style={{ position: "relative", height: photoH, filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.55))" }} />
    </div>
  );
  const texts = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: wide ? 22 : 24 }}>
      <div style={{ fontFamily: KUFI, fontSize: wide ? 70 : 58, color: th.title, textShadow: (TL as any).endTheme === "cream" || (TL as any).endTheme === "rose" ? "none" : `0 0 30px rgba(246,210,122,.7)`, textAlign: "center" }}>لغتي العربية… هويتي وفخري</div>
      <div style={{ width: 360, height: 3, background: th.label, opacity: 0.7, borderRadius: 3 }} />
      <Row k="إعداد وتقديم الطالبة" v="ترف فهد الخالدي" at={0} />
      <Row k="الصف" v="ثالث/1 — تحفيظ قرآن" at={2.67} />
      <Row k="المدرسة" v={wide ? "المدرسة الثالثة عشرة لتحفيظ القرآن الكريم" : "المدرسة الثالثة عشرة\nلتحفيظ القرآن الكريم"} at={5.83} />
      <Row k="معلمة المادة" v="الأستاذة نورة الحسني" at={9.76} />
      <div style={{ opacity: ip(f, [i0 + s(11.5), i0 + s(12.5)], [0, 1], (t) => t), fontFamily: TAJ, fontWeight: 700, fontSize: wide ? 32 : 30, color: th.main, marginTop: 6 }}>بمناسبة اليوم العالمي للغة العربية</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: op, background: th.bg, direction: "rtl" }}>
      {wide ? (
        <AbsoluteFill style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 90, display: "flex" }}>
          {texts}
          {photo}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", display: "flex", flexDirection: "column", paddingTop: 90, gap: 30 }}>
          {photo}
          {texts}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const ArabicVideo: React.FC<{ o: Orient }> = ({ o }) => {
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Audio src={staticFile("arabic/music.mp3")} volume={0.32} />
      <Audio src={staticFile("arabic/narration.mp3")} volume={1} />
      <Sequence from={s(TL.introAt)}><Audio src={staticFile("arabic/intro.mp3")} volume={1} /></Sequence>
      {Array.from({ length: 10 }, (_, i) => (
        <SceneImg key={i} i={i} o={o} />
      ))}
      <FloatLetters from={TL.scenes[2] + 0.4} to={TL.scenes[3] - 0.2} mode="sky" o={o} />
      <FloatLetters from={TL.scenes[4] + 0.3} to={TL.scenes[5] - 0.2} mode="ribbon" o={o} />
      <FloatLetters from={TL.scenes[8] + 1.2} to={TL.scenes[9] - 0.3} mode="ribbon" o={o} />
      <FloatLetters from={TL.scenes[9] + 0.5} to={TL.endAt - 0.4} mode="halo" o={o} />
      <Dust />
      <Title o={o} />
      <Verse o={o} />
      <Closing o={o} />
      <Captions o={o} />
      <EndCard o={o} />
    </AbsoluteFill>
  );
};

export const ArabicWide: React.FC = () => <ArabicVideo o="wide" />;
export const ArabicTall: React.FC = () => <ArabicVideo o="tall" />;
