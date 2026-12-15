import { Composition } from "remotion";
import { TarafVideo, FPS, W, H, TOTAL } from "./Composition";
import { ArabicWide, ArabicTall, A_FPS, A_TOTAL } from "./Arabic";
import { ComedyVideo, C_FPS, C_TOTAL } from "./Comedy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TarafVideo"
        component={TarafVideo}
        durationInFrames={TOTAL}
        fps={FPS}
        width={W}
        height={H}
      />
      <Composition id="ComedyVideo" component={ComedyVideo} durationInFrames={C_TOTAL} fps={C_FPS} width={W} height={H} />
      <Composition id="ArabicWide" component={ArabicWide} durationInFrames={A_TOTAL} fps={A_FPS} width={1920} height={1080} />
      <Composition id="ArabicTall" component={ArabicTall} durationInFrames={A_TOTAL} fps={A_FPS} width={1080} height={1920} />
    </>
  );
};
