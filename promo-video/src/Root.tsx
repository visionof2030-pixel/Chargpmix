import { Composition } from "remotion";
import { Promo, TOTAL } from "./Promo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Mihak" component={Promo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{ vertical: false }} />
    <Composition id="MihakVertical" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ vertical: true }} />
  </>
);
