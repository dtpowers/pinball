import { createObstacles, resetBumpTargets } from './obstacles.js';

const TABLE_W = 720;
const TABLE_H = 900;
const LAUNCH_LANE_X = 640;

let leftFlipperBody;
let rightFlipperBody;
let ballBody;
let engine;
let obstacles;
let collisionHandlers = [];

export function initPhysics() {
  engine = Matter.Engine.create({
    gravity: { x: 0, y: 1.2 },
  });

  const walls = [];

  // Outer boundary walls
  walls.push(Matter.Bodies.rectangle(TABLE_W / 2, 10, TABLE_W, 20, { isStatic: true, label: 'wall' }));
  walls.push(Matter.Bodies.rectangle(10, TABLE_H / 2, 20, TABLE_H, { isStatic: true, label: 'wall' }));
  walls.push(Matter.Bodies.rectangle(TABLE_W - 10, TABLE_H / 2, 20, TABLE_H, { isStatic: true, label: 'wall' }));

  // Bottom walls with drain gap
  walls.push(Matter.Bodies.rectangle(190, TABLE_H - 10, 220, 20, { isStatic: true, label: 'wall' }));
  walls.push(Matter.Bodies.rectangle(510, TABLE_H - 10, 210, 20, { isStatic: true, label: 'wall' }));

  // Launch lane bottom (holds ball before launch)
  walls.push(Matter.Bodies.rectangle(LAUNCH_LANE_X + 45, TABLE_H - 5, 80, 15, { isStatic: true, label: 'wall' }));

  // Angled funnels to guide ball to drain
  walls.push(createDiWall(120, TABLE_H - 130, 270, TABLE_H - 5));
  walls.push(createDiWall(600, TABLE_H - 130, 450, TABLE_H - 5));

  // Launch lane separator
  walls.push(Matter.Bodies.rectangle(LAUNCH_LANE_X + 20, TABLE_H - 280, 10, 520, { isStatic: true, label: 'wall' }));

  // Launch lane top curve — redirects ball left into play area
  walls.push(Matter.Bodies.circle(LAUNCH_LANE_X + 10, 70, 25, { isStatic: true, label: 'wall' }));

  Matter.Composite.add(engine.world, walls);

  // Flippers — lightweight so angular velocity moves them
  const flipperW = 110;
  const flipperH = 18;
  const flipperY = TABLE_H - 80;

  leftFlipperBody = Matter.Bodies.rectangle(310, flipperY, flipperW, flipperH, {
    label: 'leftFlipper',
    chamfer: { radius: 8 },
    density: 0.001,
    frictionStatic: 0,
    frictionAir: 0.05,
  });

  const leftPivot = Matter.Constraint.create({
    pointA: { x: 270, y: flipperY },
    bodyB: leftFlipperBody,
    pointB: { x: -flipperW / 2 + 15, y: 0 },
    stiffness: 1,
    length: 0,
  });

  rightFlipperBody = Matter.Bodies.rectangle(450, flipperY, flipperW, flipperH, {
    label: 'rightFlipper',
    chamfer: { radius: 8 },
    density: 0.001,
    frictionStatic: 0,
    frictionAir: 0.05,
  });

  const rightPivot = Matter.Constraint.create({
    pointA: { x: 490, y: flipperY },
    bodyB: rightFlipperBody,
    pointB: { x: flipperW / 2 - 15, y: 0 },
    stiffness: 1,
    length: 0,
  });

  Matter.Composite.add(engine.world, [
    leftFlipperBody, leftPivot,
    rightFlipperBody, rightPivot,
  ]);

  // Create obstacles
  obstacles = createObstacles(engine);

  // Collision events
  Matter.Events.on(engine, 'collisionStart', handleCollisions);

  return engine;
}

function createDiWall(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const angle = Math.atan2(dy, dx);

  return Matter.Bodies.rectangle(cx, cy, length, 10, {
    isStatic: true,
    label: 'wall',
    angle,
  });
}

function handleCollisions(event) {
  event.pairs.forEach(pair => {
    const labels = [pair.bodyA.label, pair.bodyB.label];
    if (!labels.includes('ball')) return;

    const other = pair.bodyA.label === 'ball' ? pair.bodyB : pair.bodyA;
    for (const handler of collisionHandlers) {
      handler(other, pair);
    }
  });
}

export function onCollision(cb) { collisionHandlers.push(cb); }

export function createBall() {
  ballBody = Matter.Bodies.circle(LAUNCH_LANE_X + 45, TABLE_H - 60, 10, {
    label: 'ball',
    restitution: 0.5,
    friction: 0.001,
    frictionAir: 0.001,
    density: 0.004,
  });
  Matter.Composite.add(engine.world, ballBody);
  return ballBody;
}

export function removeBall() {
  if (ballBody) {
    Matter.Composite.remove(engine.world, ballBody);
    ballBody = null;
  }
}

export function getBallBody() { return ballBody; }
export function getLeftFlipper() { return leftFlipperBody; }
export function getRightFlipper() { return rightFlipperBody; }
export function getObstacles() { return obstacles; }

export function applyFlipperForce(activeLeft, activeRight) {
  // Activate: set strong upward angular velocity
  if (activeLeft && leftFlipperBody) {
    Matter.Body.setAngularVelocity(leftFlipperBody, -0.5);
  }
  if (activeRight && rightFlipperBody) {
    Matter.Body.setAngularVelocity(rightFlipperBody, 0.5);
  }

  // Return to rest: gentle opposite rotation when not active
  if (!activeLeft && leftFlipperBody) {
    const angle = leftFlipperBody.angle;
    if (angle > -0.35) {
      Matter.Body.setAngularVelocity(leftFlipperBody, 0.15);
    }
  }
  if (!activeRight && rightFlipperBody) {
    const angle = rightFlipperBody.angle;
    if (angle < 0.35) {
      Matter.Body.setAngularVelocity(rightFlipperBody, -0.15);
    }
  }
}

export function launchBall(power) {
  if (!ballBody) return;
  const force = 0.015 + (power / 100) * 0.065;
  Matter.Body.applyForce(ballBody, ballBody.position, { x: 0, y: -force });
}

export function updatePhysics() {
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

export function resetObstacles() {
  resetBumpTargets(obstacles);
}
