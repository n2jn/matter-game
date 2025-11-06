import {
  Canvas,
  Circle,
  Line,
  Rect,
  Skia,
  SkPoint,
  vec,
} from '@shopify/react-native-skia';
import { useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  runOnJS,
  useSharedValue,
} from 'react-native-reanimated';
import { GameObjects } from './GameObjects';
import { cutBox } from './lib/cutBox';
import { PathsAnimated } from './PathAnimated';

export const CuttingLine = ({
  elements,
  onCut,
}: {
  elements: GameObjects[];
  onCut?: (elements: Matter.Body[], elementsCoords: GameObjects[]) => void;
}) => {
  const boxes = elements
    .map((e) => (e.type === 'box' ? e : null))
    .filter((e) => !!e);
  const balls = elements
    .map((e) => (e.type === 'ball' ? e : null))
    .filter((e) => !!e);

  const paths = elements
    .map((e) => (e.type === 'path' ? e : null))
    .filter((e) => !!e);

  const walls = elements
    .map((e) => (e.type === 'wall' ? e : null))
    .filter((e) => !!e);

  const p1 = useSharedValue<SkPoint | null>(null);
  const p2 = useSharedValue<SkPoint | null>(null);
  const [line, setLine] = useState<SkPoint[] | null>(null);

  const addPath = (p1: SkPoint, p2: SkPoint) => {
    const { newBodies } = cutBox(p1, p2);

    if (!newBodies.length) {
      return;
    }

    // const Path1: PathCoords = {
    //   id: 'path-1',
    //   x: makeMutable(newBodies[0].position.x),
    //   y: makeMutable(newBodies[0].position.y),
    //   path: bodyToSkiaPath(newBodies?.[0]),
    //   origin: makeMutable(
    //     vec(newBodies[0].position.x, newBodies[0].position.y)
    //   ),
    //   angle: makeMutable([{ rotateZ: 0 }]),
    //   type: 'path',
    // };

    // const Path2: PathCoords = {
    //   id: 'path-2',
    //   x: makeMutable(newBodies[1].position.x),
    //   y: makeMutable(newBodies[1].position.y),
    //   path: bodyToSkiaPath(newBodies?.[1]),
    //   type: 'path',
    // };

    // // console.log('PATHS', vertices1);
    // const filteredBoxes = elements.filter((e) => e.id !== boxes[0].id);
    // //  setVertices([vertices1, vertices2]);
    // onCut?.([newBodies?.[0]], [...(filteredBoxes || []), Path1]);
  };

  /**
   * Pan gesture for drawing cutting line
   */
  const cuttingGesture = Gesture.Pan()
    .maxPointers(1)
    .onStart((e) => {
      p1.value = Skia.Point(e.x, e.y);
      runOnJS(setLine)([p1.value, p1.value]);
    })
    .onChange((e) => {
      if (p1.value) {
        p2.value = Skia.Point(e.x, e.y);
        runOnJS(setLine)([p1.value, p2.value]);
      }
    })
    .onEnd((e) => {
      if (p1.value && p2.value) {
        runOnJS(addPath)(p1.value, p2.value);

        p2.value = null;
        p1.value = null;
        runOnJS(setLine)(null);
      }
    });

  return (
    <>
      <GestureDetector gesture={cuttingGesture}>
        <View style={{ position: 'absolute', width: '100%', height: '100%' }}>
          <Canvas style={{ width: '100%', height: '100%' }}>
            {/* Render cutting line while drawing */}
            {line && (
              <Line
                p1={line[0]}
                p2={line[1]}
                color="lightblue"
                style="stroke"
                strokeWidth={4}
              />
            )}
            {boxes.map((box, index) => {
              return (
                <Rect
                  key={`box ${index}`}
                  x={box.x}
                  y={box.y}
                  width={box.width}
                  height={box.height}
                  origin={box.origin}
                  transform={box.angle}
                  strokeWidth={3}
                  color="purple"
                />
              );
            })}
            {balls.map((ball, index) => {
              return (
                <Circle
                  key={`ball ${index}`}
                  cx={ball.x}
                  cy={ball.y}
                  r={ball.radius}
                  color="limegreen"
                />
              );
            })}
            {paths &&
              paths.map((path, index) => (
                <PathsAnimated key={`path ${index}`} pathCoords={path} />
              ))}
            {walls.map((wall, index) => {
              return (
                <Rect
                  key={`wall ${index}`}
                  x={wall.x}
                  y={wall.y}
                  width={wall.width}
                  height={wall.height}
                  color="gray"
                />
              );
            })}
          </Canvas>
        </View>
      </GestureDetector>
    </>
  );
};
