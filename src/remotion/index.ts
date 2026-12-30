import { registerRoot } from "remotion";
import { RemotionRoot, defaultCompositionProps } from "./Root";
import { MainComposition } from "./MainComposition";

export { RemotionRoot, MainComposition, defaultCompositionProps };

registerRoot(RemotionRoot);
