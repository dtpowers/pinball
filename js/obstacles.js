const TABLE_W = 720;
const TABLE_H = 900;

// Obstacle score values
export const SCORES = {
  bumper: 100,
  slingshot: 25,
  bumpTarget: 50,
  ramp: 500,
  rollover: 25,
};

export function createObstacles(engine) {
  const obstacles = [];

  // Bumpers (circular, high restitution)
  const bumpers = [
    { x: 300, y: 220, r: 30, label: 'bumper', scoreLabel: 'topStar' },
    { x: 200, y: 340, r: 28, label: 'bumper', scoreLabel: 'leftHeart' },
    { x: 420, y: 340, r: 28, label: 'bumper', scoreLabel: 'rightMoon' },
  ];
  bumpers.forEach(b => {
    const body = Matter.Bodies.circle(b.x, b.y, b.r, {
      isStatic: true,
      label: b.label,
      restitution: 1.2,
      plugin: { score: SCORES.bumper, scoreLabel: b.scoreLabel },
    });
    obstacles.push(body);
  });

  // Slingshots (angled rectangles near flippers)
  const slingshots = [
    { x: 165, y: 560, w: 16, h: 90, label: 'slingshot', angle: 0.3 },
    { x: 545, y: 560, w: 16, h: 90, label: 'slingshot', angle: -0.3 },
  ];
  slingshots.forEach(s => {
    const body = Matter.Bodies.rectangle(s.x, s.y, s.w, s.h, {
      isStatic: true,
      label: s.label,
      restitution: 0.9,
      angle: s.angle,
      plugin: { score: SCORES.slingshot, dims: { w: s.w, h: s.h } },
    });
    obstacles.push(body);
  });

  // Bump targets (thin rectangles, one-time hit per ball)
  const bumpTargets = [
    { x: 300, y: 430, w: 60, h: 8, label: 'bumpTarget', angle: 0 },
    { x: 300, y: 465, w: 60, h: 8, label: 'bumpTarget', angle: 0 },
    { x: 300, y: 500, w: 60, h: 8, label: 'bumpTarget', angle: 0 },
  ];
  bumpTargets.forEach(t => {
    const body = Matter.Bodies.rectangle(t.x, t.y, t.w, t.h, {
      isStatic: true,
      label: t.label,
      restitution: 0.4,
      angle: t.angle,
      plugin: { score: SCORES.bumpTarget, hit: false, dims: { w: t.w, h: t.h } },
    });
    obstacles.push(body);
  });

  // Rollover lane (top center, flat segments)
  const rolloverPositions = [250, 320, 390];
  rolloverPositions.forEach((x, i) => {
    const body = Matter.Bodies.rectangle(x, 60, 40, 6, {
      isStatic: true,
      label: 'rollover',
      restitution: 0.2,
      plugin: { score: SCORES.rollover, laneIndex: i, hit: false, dims: { w: 40, h: 6 } },
    });
    obstacles.push(body);
  });

  // Ramp guide walls (curved path up left side)
  const rampSegments = [
    { x1: 60, y1: 680, x2: 60, y2: 450 },    // Straight up left edge
    { x1: 60, y1: 450, x2: 140, y2: 300 },   // Curve toward center-top
    { x1: 140, y1: 300, x2: 250, y2: 100 },   // Final ascent (scores)
  ];
  rampSegments.forEach((s, i) => {
    const dx = s.x2 - s.x1;
    const dy = s.y2 - s.y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const cx = (s.x1 + s.x2) / 2;
    const cy = (s.y1 + s.y2) / 2;
    const angle = Math.atan2(dy, dx);

    const isScoring = i === rampSegments.length - 1;
    const body = Matter.Bodies.rectangle(cx, cy, length, 10, {
      isStatic: true,
      label: isScoring ? 'ramp' : 'wall',
      angle,
      restitution: 0.3,
      plugin: isScoring ? { score: SCORES.ramp, dims: { w: length, h: 10 } } : {},
    });
    obstacles.push(body);
  });

  // Ramp inner guide (prevents ball from falling back)
  const rampGuide = Matter.Bodies.rectangle(100, 550, 10, 200, {
    isStatic: true,
    label: 'wall',
    angle: 0.15,
  });
  obstacles.push(rampGuide);

  Matter.Composite.add(engine.world, obstacles);
  return obstacles;
}

export function resetBumpTargets(obstacles) {
  obstacles.forEach(body => {
    const plugin = body.plugin;
    if (!plugin) return;

    if (body.label === 'bumpTarget') {
      plugin.hit = false;
    }
    if (body.label === 'rollover') {
      plugin.hit = false;
    }
  });
}
