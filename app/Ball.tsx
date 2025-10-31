import { Canvas, Circle, Rect } from '@shopify/react-native-skia';
import Matter from 'matter-js';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import {
  ball,
  BALL_SIZE,
  ballCoords,
  boxCoords,
  GameObjects,
} from './GameObjects';

export const Ball = ({ elements }: { elements: GameObjects[] }) => {
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const circle = elements.find((e) => e.type === 'ball') || ballCoords;

  const updateBallVelocity = (x: number, y: number) => {
    Matter.Body.setVelocity(ball, { x: x, y: y });
  };

  const updateBallPosition = (x: number, y: number) => {
    Matter.Body.setPosition(ball, { x: x, y: y });
  };

  const updateSleep = (sleep: boolean) => {
    Matter.Sleeping.set(ball, sleep);
  };

  // Pan gesture handler for ball control
  const panGesture = Gesture.Pan()
    .onStart(() => {
      // Store the initial ball position when pan starts
      startX.value = circle.x.value;
      startY.value = circle.y.value;
      // Stop velocity while dragging
      runOnJS(updateBallVelocity)(0, 0);
      runOnJS(updateSleep)(true);
    })
    .onChange((e) => {
      // Calculate new position from the starting position
      const newX = startX.value + e.translationX;
      const newY = startY.value + e.translationY;

      circle.x.value = newX;
      circle.y.value = newY;
      runOnJS(updateBallPosition)(newX - BALL_SIZE, newY - BALL_SIZE);
    })
    .onEnd((e) => {
      // Apply velocity when drag ends
      runOnJS(updateSleep)(false);
      runOnJS(updateBallVelocity)(e.velocityX * 0.01, e.velocityY * 0.01);
    });

  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    // backgroundColor: 'red',
    top: -circle.radius,
    left: -circle.radius,
    width: circle.radius * 2,
    height: circle.radius * 2,
    transform: [{ translateX: circle.x.value }, { translateY: circle.y.value }],
  }));

  return (
    <View style={{ flex: 1 }}>
      <Canvas style={{ flex: 1, backgroundColor: 'black' }}>
        <Circle
          cx={circle.x}
          cy={circle.y}
          r={circle.radius}
          color="limegreen"
        />
        <Rect
          x={boxCoords.x}
          y={boxCoords.y}
          width={boxCoords.width}
          height={boxCoords.height}
          transform={boxCoords.angle}
          origin={boxCoords.origin}
          strokeWidth={3}
          color="purple"
        />
      </Canvas>

      <GestureDetector gesture={panGesture}>
        <Animated.View style={style} />
      </GestureDetector>
    </View>
  );
};
