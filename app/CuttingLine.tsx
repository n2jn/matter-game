import { Canvas, Path, Rect, Skia, SkPath } from '@shopify/react-native-skia';
import { useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { GameObjects } from './GameObjects';

export const CuttingLine = ({
  elements,
  onCut,
}: {
  elements: GameObjects[];
  onCut?: (newBodiesCount: number) => void;
}) => {
  const boxes = elements
    .map((e) => (e.type === 'box' ? e : null))
    .filter((e) => !!e);

  // Use shared value for the current path to avoid re-renders
  const currentPath = useSharedValue<SkPath | null>(null);
  const [current, setCurrent] = useState<SkPath | null>(null);
  /**
   * Pan gesture for drawing cutting line
   */
  const cuttingGesture = Gesture.Pan()
    .maxPointers(1)
    .onStart((e) => {
      const newPath = Skia.Path.Make();
      newPath.moveTo(e.x, e.y);
      currentPath.value = newPath;
      runOnJS(setCurrent)(currentPath.value);
    })
    .onChange((e) => {
      if (currentPath.value) {
        currentPath.value.lineTo(e.x, e.y);
        // Force a re-render by creating a copy
        currentPath.value = currentPath.value.copy();
        runOnJS(setCurrent)(currentPath.value);
      }
    })
    .onEnd((e) => {
      if (currentPath.value) {
        currentPath.value = null;
        runOnJS(setCurrent)(null);
      }
    });

  return (
    <GestureDetector gesture={cuttingGesture}>
      <View style={{ position: 'absolute', width: '100%', height: '100%' }}>
        <Canvas style={{ width: '100%', height: '100%' }}>
          {/* Render cutting line while drawing */}
          {current && (
            <Path
              path={current}
              color={'red'}
              style="stroke"
              strokeWidth={3}
              strokeCap="round"
              strokeJoin="round"
            />
          )}
          {boxes.map((box, index) => {
            return (
              <Rect
                key={index}
                x={box.x}
                y={box.y}
                width={box.width}
                height={box.height}
                transform={box.angle}
                origin={box.origin}
                strokeWidth={3}
                color="purple"
              />
            );
          })}
        </Canvas>
      </View>
    </GestureDetector>
  );
};
