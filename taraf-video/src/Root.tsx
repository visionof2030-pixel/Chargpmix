import { Composition } from "remotion";
import { TarafVideo, FPS, W, H, TOTAL } from "./Composition";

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
    </>
  );
};
