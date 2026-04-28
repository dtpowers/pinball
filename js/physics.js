import { createObstacles, resetBumpTargets } from './obstacles.js';

const TABLE_W = 720;
const TABLE_H = 900;
const LAUNCH_LANE_X = 640;

// Flipper config
const FLIPPER_REST_LEFT = 0.7;     // match left funnel angle (outer edge up)
const FLIPPER_REST_RIGHT = -0.7;   // mirrored
const FLIPPER_ACTIVE_LEFT = -0.8;  // ~45° up (left)
const FLIPPER_ACTIVE_RIGHT = 0.8;  // mirrored
const FLIPPER_UP_LERP = 0.15;      // lerp factor on press — snappy
const FLIPPER_DOWN_LERP = 0.06;    // lerp factor on release — gentle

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

  // Launch lane separator — lowered to let ball exit at top
  walls.push(Matter.Bodies.rectangle(LAUNCH_LANE_X + 5, TABLE_H - 105, 10, 740, { isStatic: true, label: 'wall' }));

  // Launch lane top — 45° angled wall redirects ball left into main play area
  walls.push(createDiWall(LAUNCH_LANE_X, 70, LAUNCH_LANE_X + 50, 120));

  Matter.Composite.add(engine.world, walls);
  createFlippers();
  obstacles = createObstacles(engine);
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

function createFlippers() {
  const flipperW = 110;
  const flipperH = 18;
  const flipperY = TABLE_H - 80;

  leftFlipperBody = Matter.Bodies.rectangle(270, flipperY, flipperW, flipperH, {
    label: 'leftFlipper',
    chamfer: { radius: 8 },
    isStatic: true,
    angle: FLIPPER_REST_LEFT,
  });

  rightFlipperBody = Matter.Bodies.rectangle(450, flipperY, flipperW, flipperH, {
    label: 'rightFlipper',
    chamfer: { radius: 8 },
    isStatic: true,
    angle: FLIPPER_REST_RIGHT,
  });

  Matter.Composite.add(engine.world, [
    leftFlipperBody,
    rightFlipperBody,
  ]);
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
  // Safe to call when a ball already exists — removes old one first
  if (ballBody) {
    Matter.Composite.remove(engine.world, ballBody);
  }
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

/**
 * Updates flipper angles via lerp toward active/rest targets.
 * Directly sets angle to avoid fighting gravity/velocity.
 */
let lastFlipperTime = null;

export function updateFlippers(activeLeft, activeRight) {
  const now = performance.now();
  const dt = lastFlipperTime !== null ? (now - lastFlipperTime) / 1000 : 1 / 60;
  lastFlipperTime = now;

  function lerpAngle(body, active) {
    const target = active
      ? (body === leftFlipperBody ? FLIPPER_ACTIVE_LEFT : FLIPPER_ACTIVE_RIGHT)
      : (body === leftFlipperBody ? FLIPPER_REST_LEFT : FLIPPER_REST_RIGHT);
    const speed = active ? 18 : 7;
    const current = body.angle;
    Matter.Body.setAngle(body, current + (target - current) * (1 - Math.exp(-speed * dt)));
  }

  if (leftFlipperBody) lerpAngle(leftFlipperBody, activeLeft);
  if (rightFlipperBody) lerpAngle(rightFlipperBody, activeRight);
}

export function launchBall(power) {
  if (!ballBody) return;
  const force = 0.025 + (Math.max(power, 25) / 100) * 0.08;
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
