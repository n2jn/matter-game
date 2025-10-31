import { SkPoint } from "@shopify/react-native-skia";
import { SharedValue } from "react-native-reanimated";

export interface BoxCoords {
  x: SharedValue<number>;
  y: SharedValue<number>;
  angle: SharedValue<[{ rotateZ: number }]>;
  origin: SharedValue<SkPoint>;
  width: number;
  height: number;
  type: "box";
}