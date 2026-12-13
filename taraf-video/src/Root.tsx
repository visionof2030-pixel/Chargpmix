import { Composition } from "remotion";
import { TarafVideo, FPS, W, H, TOTAL } from "./Composition";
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
    </>
  );
};
