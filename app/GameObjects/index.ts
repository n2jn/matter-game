import { vec } from '@shopify/react-native-skia';
import Matter from 'matter-js';
import { Dimensions } from 'react-native';
import { makeMutable } from 'react-native-reanimated';
import { BallCoords } from './Ball.object';
import { BoxCoords } from './Box.object';

export type GameObjects = BoxCoords | BallCoords;

export const engine = Matter.Engine.create();
export const world = engine.world;

export const { height, width } = Dimensions.get('window');

export const BOX_SIZE = 50;
export const BALL_SIZE = 30;
export const BOTTOM_HEIGHT = 40;

const bottomWall = Matter.Bodies.rectangle(
  width / 2,
  height - BOTTOM_HEIGHT,
  width,
  BOTTOM_HEIGHT,
  { isStatic: true }
);

export const ballCoords: BallCoords = {
  x: makeMutable(width * 0.15),
  y: makeMutable(height * 0.83),
  radius: BALL_SIZE,
  type: 'ball',
};

export const boxCoords: BoxCoords = {
  x: makeMutable(width * 0.15),
  y: makeMutable(height * 0.5),
  angle: makeMutable([{ rotateZ: 0 }]),
  width: BOX_SIZE,
  height: BOX_SIZE,
  origin: makeMutable(vec(width / 2 + BOX_SIZE / 2, 200 / 2 + BOX_SIZE / 2)),
  type: 'box',
};

export const ball = Matter.Bodies.circle(
  ballCoords.x.value,
  ballCoords.y.value,
  ballCoords.radius,
  {
    density: 0.004,
    restitution: 0.9,
  }
);

export const box = Matter.Bodies.rectangle(
  boxCoords.x.value,
  boxCoords.y.value,
  BOX_SIZE,
  BOX_SIZE,
  {
    restitution: 0.9,
    density: 0.004,
  }
);

Matter.World.add(world, [ball, box, bottomWall]);
