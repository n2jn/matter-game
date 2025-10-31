import { SharedValue } from "react-native-reanimated";

export interface BallCoords {
  x: SharedValue<number>;
  y: SharedValue<number>;
  radius: number;
  type: "ball";
}