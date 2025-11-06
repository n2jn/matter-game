import { Pressable, StyleSheet, View } from 'react-native';

import { vec } from '@shopify/react-native-skia';
import Matter from 'matter-js';
import { useEffect, useRef, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ball } from './app/Ball';
import {
  ball,
  ballCoords,
  bottomWallCoords,
  BOX_SIZE,
  engine,
  GameObjects,
  leftWallCoords,
  rightWallCoords,
  topWallCoords,
  triangle,
  triangle2,
  triangleCoords,
  triangleCoords2,
} from './app/GameObjects';

export default function App() {
  const [elements, setElements] = useState<GameObjects[]>([
    ballCoords,
    //  boxCoords,
    triangleCoords,
    triangleCoords2,
    bottomWallCoords,
    leftWallCoords,
    rightWallCoords,
    topWallCoords,
  ]);
  const boxesWorld = useRef([ball, triangle, triangle2]);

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
          element.x.value = boxesWorld.current[i].position.x;
          element.y.value = boxesWorld.current[i].position.y;
        } else if (element.type === 'path') {
          element.x.value =
            boxesWorld.current[i].position.x - element.width / 2;
          element.y.value =
            boxesWorld.current[i].position.y - element.height / 2;
          element.angle.value = [{ rotateZ: boxesWorld.current[i].angle }];
          element.origin.value = vec(
            element.x.value + element.width / 2,
            element.y.value + element.height / 2
          );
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
        {/* <CuttingLine
          elements={elements}
          onCut={(element, elementsCoords) => {
            console.log(elementsCoords.map((e) => e.id));
            setElements(elementsCoords);
            element.forEach((e) => boxesWorld.current.push(e));
          }}
        /> */}
        <Pressable
          style={{
            width: '10%',
            height: '10%',
            backgroundColor: 'red',
            position: 'absolute',
          }}
          onPress={() => {
            engine.gravity.y === 1
              ? (engine.gravity.y = -1)
              : (engine.gravity.y = 1);
          }}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
