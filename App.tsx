import { StyleSheet, View } from 'react-native';

import { vec } from '@shopify/react-native-skia';
import Matter from 'matter-js';
import { useEffect, useRef, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ball } from './app/Ball';
import {
  ball,
  BALL_SIZE,
  ballCoords,
  box,
  BOX_SIZE,
  boxCoords,
  engine,
  GameObjects,
} from './app/GameObjects';

export default function App() {
  const [elements, setElements] = useState<GameObjects[]>([
    ballCoords,
    boxCoords,
  ]);
  const boxesWorld = useRef([ball, box]);

  useEffect(() => {
    let animationFrame: any;

    const update = () => {
      Matter.Engine.update(engine, 1000 / 60);
      animationFrame = requestAnimationFrame(update);
      elements.forEach((element, i) => {
        if (element.type === 'box') {
          element.x.value = boxesWorld.current[i].position.x;
          element.y.value = boxesWorld.current[i].position.y;
          element.angle.value = [{ rotateZ: boxesWorld.current[i].angle }];
          element.origin.value = vec(
            element.x.value + BOX_SIZE / 2,
            element.y.value + BOX_SIZE / 2
          );
        } else if (element.type === 'ball') {
          element.x.value = boxesWorld.current[i].position.x + BALL_SIZE;
          element.y.value = boxesWorld.current[i].position.y + BALL_SIZE;
        }
      });
    };

    update();

    return () => cancelAnimationFrame(animationFrame);
  }, [elements]);

  return (
    <GestureHandlerRootView>
      <View style={styles.container}>
        <Ball elements={elements} />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
