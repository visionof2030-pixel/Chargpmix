import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";
import TL from "./comedy_timeline.json";

export const C_FPS = 30;
export const C_TOTAL = Math.round(TL.total * C_FPS);
const s = (x: number) => Math.round(x * C_FPS);
const TAJ = "Tajawal, sans-serif";

const ip = (f: number, i: number[], o: number[], e: ((t: number) => number) | undefined = Easing.inOut(Easing.cubic)) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const idx = TL.caps.findIndex((c) => f >= s(c.a) && f <= s(c.b));
  if (idx < 0) return null;
  const cur = TL.caps[idx];
  const a = s(cur.a), b = s(cur.b);
  const pin = ip(f, [a, a + 6], [0, 1], Easing.out(Easing.cubic));
  const pout = ip(f, [b - 5, b], [1, 0], Easing.linear);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1420, height: 200, display: "flex", justifyContent: "center", alignItems: "center", opacity: pin * pout }}>
      <div
        style={{
          direction: "rtl",
          fontFamily: TAJ,
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.45,
          textAlign: "center",
          color: "#fff",
          padding: "14px 40px",
          borderRadius: 44,
          background: "rgba(95,45,40,0.72)",
          border: "2px solid rgba(255,255,255,0.35)",
          textShadow: "0 3px 12px rgba(0,0,0,0.45)",
        }}
      >
        {cur.t}
      </div>
    </div>
  );
};

export const ComedyVideo: React.FC = () => {
  const f = useCurrentFrame();
  const end = ip(f, [C_TOTAL - s(0.7), C_TOTAL], [1, 0], Easing.linear);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("comedy/soundtrack.mp3")} volume={0.5} />
      {TL.voice.map((v, i) => (
        <Sequence key={i} from={s(v.at)} durationInFrames={s(v.dur) + 6} layout="none">
          <Audio src={staticFile(v.file)} volume={1} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ opacity: end }}>
        {TL.shots.map((sh, i) => (
          <Sequence key={i} from={s(sh.a)} durationInFrames={s(sh.len) + (i < TL.shots.length - 1 ? 3 : 0)} layout="none">
            <OffthreadVideo src={staticFile(sh.clip)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Captions />
    </AbsoluteFill>
  );
};
