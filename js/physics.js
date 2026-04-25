import Matter from 'matter-js';
import { createWallSegment } from './obstacles.js';

const TABLE_W = 720;
const TABLE_H = 900;
const LAUNCH_LANE_X = 640;

let leftFlipperBody;
let rightFlipperBody;
let ballBody;

export function initPhysics() {
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 1.2 },
  });

  const walls = [];

  // Outer boundary walls
  walls.push(Matter.Bodies.rectangle(TABLE_W / 2, 10, TABLE_W, 20, { isStatic: true, label: 'wall' })); // Top
  walls.push(Matter.Bodies.rectangle(10, TABLE_H / 2, 20, TABLE_H, { isStatic: true, label: 'wall' })); // Left
  walls.push(Matter.Bodies.rectangle(TABLE_W - 10, TABLE_H / 2, 20, TABLE_H, { isStatic: true, label: 'wall' })); // Right

  // Bottom walls with drain gap
  walls.push(Matter.Bodies.rectangle(200, TABLE_H - 10, 240, 20, { isStatic: true, label: 'wall' })); // Bottom left
  walls.push(Matter.Bodies.rectangle(520, TABLE_H - 10, 200, 20, { isStatic: true, label: 'wall' })); // Bottom right

  // Angled funnels to guide ball to drain
  walls.push(createWallSegment(120, TABLE_H - 120, 280, TABLE_H - 5));
  walls.push(createWallSegment(600, TABLE_H - 120, 440, TABLE_H - 5));

  // Launch lane separator
  walls.push(Matter.Bodies.rectangle(LAUNCH_LANE_X + 20, TABLE_H - 250, 10, 500, { isStatic: true, label: 'wall' }));

  // Launch lane top curve
  walls.push(Matter.Bodies.circle(LAUNCH_LANE_X + 10, 80, 25, { isStatic: true, label: 'wall' }));

  Matter.Composite.add(engine.world, walls);

  // Flippers
  const flipperW = 110;
  const flipperH = 18;
  const flipperY = TABLE_H - 80;

  leftFlipperBody = Matter.Bodies.rectangle(310, flipperY, flipperW, flipperH, {
    label: 'leftFlipper',
    chamfer: { radius: 8 },
    density: 0.01,
  });

  const leftPivot = Matter.Constraint.create({
    pointA: { x: 270, y: flipperY },
    bodyB: leftFlipperBody,
    pointB: { x: -flipperW / 2 + 15, y: 0 },
    stiffness: 1,
    length: 0,
    render: { visible: false },
  });

  rightFlipperBody = Matter.Bodies.rectangle(450, flipperY, flipperW, flipperH, {
    label: 'rightFlipper',
    chamfer: { radius: 8 },
    density: 0.01,
  });

  const rightPivot = Matter.Constraint.create({
    pointA: { x: 490, y: flipperY },
    bodyB: rightFlipperBody,
    pointB: { x: flipperW / 2 - 15, y: 0 },
    stiffness: 1,
    length: 0,
    render: { visible: false },
  });

  // Stopper circles to limit flipper rotation
  const leftStopper = Matter.Bodies.circle(270, flipperY + 25, 12, { isStatic: true, isSensor: true, label: 'stopper' });
  const rightStopper = Matter.Bodies.circle(490, flipperY + 25, 12, { isStatic: true, isSensor: true, label: 'stopper' });

  Matter.Composite.add(engine.world, [
    leftFlipperBody, leftPivot,
    rightFlipperBody, rightPivot,
    leftStopper, rightStopper,
  ]);

  return engine;
}

export function createBall() {
  ballBody = Matter.Bodies.circle(LAUNCH_LANE_X + 45, TABLE_H - 60, 10, {
    label: 'ball',
    restitution: 0.5,
    friction: 0.001,
    frictionAir: 0.001,
    density: 0.004,
  });
  Matter.Composite.add(window._engine.world, ballBody);
  return ballBody;
}

export function removeBall() {
  if (ballBody) {
    Matter.Composite.remove(window._engine.world, ballBody);
    ballBody = null;
  }
}

export function getBallBody() { return ballBody; }
export function getLeftFlipper() { return leftFlipperBody; }
export function getRightFlipper() { return rightFlipperBody; }

export function applyFlipperForce(activeLeft, activeRight) {
  const FORCE = 0.06;

  if (activeLeft && leftFlipperBody) {
    Matter.Body.setAngularVelocity(leftFlipperBody, -0.45);
  }
  if (activeRight && rightFlipperBody) {
    Matter.Body.setAngularVelocity(rightFlipperBody, 0.45);
  }

  if (!activeLeft && leftFlipperBody) {
    const currentAngle = leftFlipperBody.angle;
    if (currentAngle > -0.3) {
      Matter.Body.setAngularVelocity(leftFlipperBody, 0.15);
    }
  }
  if (!activeRight && rightFlipperBody) {
    const currentAngle = rightFlipperBody.angle;
    if (currentAngle < 0.3) {
      Matter.Body.setAngularVelocity(rightFlipperBody, -0.15);
    }
  }
}

export function launchBall(power) {
  if (!ballBody) return;
  const force = 0.015 + (power / 100) * 0.06;
  Matter.Body.applyForce(ballBody, ballBody.position, { x: 0, y: -force });
}

export function updatePhysics(engine) {
  Matter.Engine.update(engine, 1000 / 60);
}

export function isBallDead() {
  if (!ballBody) return true;
  return ballBody.position.y > TABLE_H + 50;
}

export function resetBallPosition() {
  if (ballBody) {
    Matter.Body.setPosition(ballBody, { x: LAUNCH_LANE_X + 45, y: TABLE_H - 60 });
    Matter.Body.setVelocity(ballBody, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(ballBody, 0);
  }
}
