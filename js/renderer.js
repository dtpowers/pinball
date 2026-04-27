import {
  createHeartGraphics,
  createMoonGraphics,
  createStarGraphics,
  createFlowerGraphics,
} from './shapes.js';

let app;
let gameLayer;
let uiLayer;
let ballGraphics;
let obstacleGraphicsContainer;
let flipperGraphicsContainer;
let launchButton;
let leftFlipperBtn;
let rightFlipperBtn;
let powerMeter;
let powerMeterFill;
let gameOverOverlay;
let scoreText;
let gameOverHighScoreText;
let restartBtn;
let ballBodyRef;
let flipperBodies;
let obstacles;

const COLORS = {
  background: 0x1a1a2e,
  tableBorder: 0x16213e,
  neonPink: 0xff6b9d,
  neonCyan: 0x00d4ff,
  pastelLavender: 0xc8a2ff,
  pastelMint: 0xa8e6cf,
  neonYellow: 0xffe66d,
  white: 0xffffff,
  dimGray: 0x333344,
  wallColor: 0x2a2a4a,
  tableBg: 0x111128,
};

const SHAPE_COLORS = [
  COLORS.neonPink,
  COLORS.neonCyan,
  COLORS.pastelLavender,
  COLORS.pastelMint,
  COLORS.neonYellow,
];

export function initRenderer(container) {
  app = new PIXI.Application({
    width: container.clientWidth || window.innerWidth,
    height: container.clientHeight || window.innerHeight,
    backgroundColor: COLORS.background,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });
  container.appendChild(app.view);

  gameLayer = new PIXI.Container();
  uiLayer = new PIXI.Container();
  app.stage.addChild(gameLayer);
  app.stage.addChild(uiLayer);

  flipperBodies = { left: null, right: null };
  obstacles = [];

  obstacleGraphicsContainer = new PIXI.Container();
  flipperGraphicsContainer = new PIXI.Container();

  createTableBackground();
  gameLayer.addChild(obstacleGraphicsContainer);
  gameLayer.addChild(flipperGraphicsContainer);
  createUI();

  // Delay transform until container has real dimensions
  requestAnimationFrame(() => {
    calculateTableTransform();
  });
  window.addEventListener('resize', calculateTableTransform);

  return app;
}

function createTableBackground() {
  const bg = new PIXI.Graphics();
  bg.lineStyle(3, COLORS.neonCyan, 0.6);
  bg.beginFill(COLORS.tableBg);
  bg.drawRoundedRect(0, 0, 720, 900, 10);
  bg.endFill();
  gameLayer.addChild(bg);

  // Visible wall outlines
  const walls = new PIXI.Graphics();
  walls.lineStyle(2, COLORS.neonCyan, 0.35);

  // Outer boundary
  walls.moveTo(10, 10);
  walls.lineTo(710, 10);
  walls.lineTo(710, 890);
  walls.lineTo(10, 890);
  walls.closePath();

  // Launch lane divider
  walls.moveTo(660, 100);
  walls.lineTo(660, 890);

  // Angled funnels
  walls.moveTo(120, 770);
  walls.lineTo(270, 895);
  walls.moveTo(600, 770);
  walls.lineTo(450, 895);

  // Bottom walls (drain area)
  walls.moveTo(80, 890);
  walls.lineTo(300, 890);
  walls.moveTo(405, 890);
  walls.lineTo(710, 890);

  gameLayer.addChild(walls);
}

function calculateTableTransform() {
  const TABLE_W = 720;
  const TABLE_H = 900;
  const screenW = app.screen.width;
  const screenH = app.screen.height;

  if (screenW === 0 || screenH === 0) return;

  const scaleX = screenW / (TABLE_W + 40);
  const scaleY = (screenH - 120) / TABLE_H;
  const scale = Math.min(scaleX, scaleY);

  gameLayer.scale.set(scale);
  gameLayer.x = (screenW - TABLE_W * scale) / (2 * scale);
  gameLayer.y = 20 / scale;

  repositionUI(screenW, screenH);
}

function repositionUI(w, h) {
  if (scoreText) scoreText.x = w / 2;
  if (launchButton) { launchButton.x = w / 2 - 90; launchButton.y = h - 60 - 25; }
  if (leftFlipperBtn) { leftFlipperBtn.x = w * 0.18 - 45; leftFlipperBtn.y = h - 70 - 45; }
  if (rightFlipperBtn) { rightFlipperBtn.x = w * 0.82 - 45; rightFlipperBtn.y = h - 70 - 45; }
  if (powerMeter) { powerMeter.x = w / 2 - 10; powerMeter.y = h - 260; }
  if (powerMeterFill) { powerMeterFill.x = w / 2 - 10; powerMeterFill.y = h - 260; }
  if (gameOverOverlay) {
    gameOverOverlay.x = w / 2 - 200;
    gameOverOverlay.y = h / 2 - 130;
  }
}

export function setFlipperBodies(left, right) {
  flipperBodies.left = left;
  flipperBodies.right = right;

  const leftG = createFlipperGraphic(COLORS.neonPink);
  const rightG = createFlipperGraphic(COLORS.neonCyan);
  flipperGraphicsContainer.addChild(leftG);
  flipperGraphicsContainer.addChild(rightG);

  left._renderGraphic = leftG;
  right._renderGraphic = rightG;
}

function createFlipperGraphic(color) {
  const g = new PIXI.Graphics();
  g.lineStyle(2, COLORS.white);
  g.beginFill(color);
  g.drawRoundedRect(-55, -9, 110, 18, 8);
  g.endFill();
  return g;
}

export function setBallRef(body) {
  ballBodyRef = body;
  if (!ballGraphics) {
    ballGraphics = new PIXI.Graphics();
    ballGraphics.lineStyle(2, COLORS.neonCyan);
    ballGraphics.beginFill(COLORS.white);
    ballGraphics.drawCircle(0, 0, 10);
    ballGraphics.endFill();
    gameLayer.addChild(ballGraphics);
  }
}

export function removeBallRef() {
  ballBodyRef = null;
}

export function setObstacles(obs) {
  obstacles = obs;
  obs.forEach(body => {
    const graphic = createObstacleGraphic(body);
    if (graphic && graphic.visible) {
      obstacleGraphicsContainer.addChild(graphic);
      body._renderGraphic = graphic;
    }
  });
}

function createObstacleGraphic(body) {
  const g = new PIXI.Graphics();
  const label = body.label;
  const pos = body.position;

  if (label === 'bumper') {
    return createBumperGraphic(g, body, pos);
  } if (label === 'slingshot') {
    return createRectGraphic(g, COLORS.pastelLavender, body.plugin?.dims || { w: 16, h: 90 }, 1);
  } if (label === 'bumpTarget') {
    return createRectGraphic(g, COLORS.pastelMint, body.plugin?.dims || { w: 60, h: 8 }, 1);
  } if (label === 'rollover') {
    return createRectGraphic(g, COLORS.neonYellow, body.plugin?.dims || { w: 40, h: 6 }, 0);
  } if (label === 'ramp') {
    return createRectGraphic(g, COLORS.neonPink, body.plugin?.dims || { w: 50, h: 10 }, 1.5);
  } if (label === 'wall') {
    return createWallGraphic(g, body);
  }

  g.visible = false;
  return g;
}

function createBumperGraphic(g, body, pos) {
  const r = body.circleRadius || 30;
  const colorIdx = Math.abs(pos.x + pos.y) % SHAPE_COLORS.length;
  const color = SHAPE_COLORS[colorIdx];
  const scoreLabel = body.plugin?.scoreLabel;

  if (scoreLabel === 'topStar') {
    return addShapeToBumper(g, body, pos, r, color, () => createStarGraphics(r * 0.9, color));
  }
  if (scoreLabel === 'leftHeart') {
    return addShapeToBumper(g, body, pos, r, color, () => createHeartGraphics(r * 0.8, color));
  }
  if (scoreLabel === 'rightMoon') {
    return addShapeToBumper(g, body, pos, r, color, () => createMoonGraphics(r * 0.9, color));
  }

  g.beginFill(color);
  g.drawCircle(0, 0, r);
  g.endFill();
  g.visible = true;
  return g;
}

function addShapeToBumper(g, body, pos, r, color, createShape) {
  const shape = createShape();
  shape.position.set(pos.x, pos.y);
  obstacleGraphicsContainer.addChild(shape);
  g.lineStyle(2, color);
  g.beginFill(0x1a1a2e);
  g.drawCircle(0, 0, r);
  g.endFill();
  body._shapeGraphic = shape;
  g.visible = true;
  return g;
}

function createRectGraphic(g, color, dims, lineWidth) {
  if (lineWidth) g.lineStyle(lineWidth, COLORS.white);
  g.beginFill(color);
  g.drawRoundedRect(-dims.w / 2, -dims.h / 2, dims.w, dims.h, lineWidth ? 3 : 2);
  g.endFill();
  g.visible = true;
  return g;
}

function createWallGraphic(g, body) {
  g.lineStyle(2, COLORS.neonCyan, 0.4);
  g.beginFill(COLORS.wallColor, 0.3);
  const verts = body.vertices;
  if (verts && verts.length > 0) {
    const pos = body.position;
    g.moveTo(verts[0].x - pos.x, verts[0].y - pos.y);
    for (let i = 1; i < verts.length; i++) {
      g.lineTo(verts[i].x - pos.x, verts[i].y - pos.y);
    }
    g.closePath();
  }
  g.endFill();
  g.visible = true;
  return g;
}

function createUI() {
  const w = app.screen.width;
  const h = app.screen.height;

  scoreText = new PIXI.Text('0', { fontSize: 28, fill: COLORS.white, fontFamily: 'Arial', fontWeight: 'bold' });
  scoreText.anchor.set(0.5, 0);
  scoreText.x = w / 2;
  scoreText.y = 8;
  uiLayer.addChild(scoreText);

  launchButton = createButton('PULL BACK', w / 2, h - 60, 180, 50, COLORS.neonCyan);
  launchButton.visible = false;
  uiLayer.addChild(launchButton);

  leftFlipperBtn = createRoundedButton(w * 0.18, h - 70, 90, 90, COLORS.neonPink);
  leftFlipperBtn.visible = false;
  uiLayer.addChild(leftFlipperBtn);

  rightFlipperBtn = createRoundedButton(w * 0.82, h - 70, 90, 90, COLORS.neonCyan);
  rightFlipperBtn.visible = false;
  uiLayer.addChild(rightFlipperBtn);

  powerMeter = new PIXI.Graphics();
  powerMeter.beginFill(COLORS.dimGray);
  powerMeter.drawRoundedRect(0, 0, 20, 180, 4);
  powerMeter.endFill();
  powerMeter.x = w / 2 - 10;
  powerMeter.y = h - 260;
  powerMeter.visible = false;
  uiLayer.addChild(powerMeter);

  powerMeterFill = new PIXI.Graphics();
  powerMeterFill.beginFill(COLORS.neonCyan);
  powerMeterFill.drawRoundedRect(0, 0, 20, 180, 4);
  powerMeterFill.endFill();
  powerMeterFill.x = w / 2 - 10;
  powerMeterFill.y = h - 260;
  powerMeterFill.visible = false;
  uiLayer.addChild(powerMeterFill);

  gameOverOverlay = new PIXI.Container();

  const bg = new PIXI.Graphics();
  bg.lineStyle(3, COLORS.neonPink);
  bg.beginFill(COLORS.background, 0.95);
  bg.drawRoundedRect(0, 0, 400, 260, 16);
  bg.endFill();
  gameOverOverlay.addChild(bg);

  const goText = new PIXI.Text('GAME OVER', { fontSize: 36, fill: COLORS.neonPink, fontFamily: 'Arial', fontWeight: 'bold' });
  goText.anchor.set(0.5);
  goText.x = 200;
  goText.y = 50;
  gameOverOverlay.addChild(goText);

  gameOverHighScoreText = new PIXI.Text('', { fontSize: 18, fill: COLORS.white, fontFamily: 'Arial' });
  gameOverHighScoreText.anchor.set(0.5);
  gameOverHighScoreText.x = 200;
  gameOverHighScoreText.y = 110;
  gameOverOverlay.addChild(gameOverHighScoreText);

  restartBtn = createButton('RESTART', 200, 195, 160, 50, COLORS.neonYellow);
  gameOverOverlay.addChild(restartBtn);

  gameOverOverlay.x = w / 2 - 200;
  gameOverOverlay.y = h / 2 - 130;
  gameOverOverlay.visible = false;
  uiLayer.addChild(gameOverOverlay);
}

function createButton(text, x, y, w, h, borderColor) {
  const container = new PIXI.Container();
  container.x = x - w / 2;
  container.y = y - h / 2;

  const bg = new PIXI.Graphics();
  bg.lineStyle(2, borderColor || COLORS.neonCyan);
  bg.beginFill(COLORS.tableBorder, 0.8);
  bg.drawRoundedRect(0, 0, w, h, 12);
  bg.endFill();
  container.addChild(bg);

  const txt = new PIXI.Text(text, { fontSize: 16, fill: COLORS.white, fontFamily: 'Arial', fontWeight: 'bold' });
  txt.anchor.set(0.5);
  txt.x = w / 2;
  txt.y = h / 2;
  container.addChild(txt);

  container.interactive = true;
  container.buttonMode = true;

  return container;
}

function createRoundedButton(x, y, size, size2, color) {
  const container = new PIXI.Container();
  container.x = x - size / 2;
  container.y = y - size2 / 2;

  const bg = new PIXI.Graphics();
  bg.lineStyle(2.5, color);
  bg.beginFill(COLORS.tableBorder, 0.6);
  bg.drawCircle(size / 2, size2 / 2, size / 2);
  bg.endFill();
  container.addChild(bg);

  container.interactive = true;
  container.buttonMode = true;

  return container;
}

export function showScore(val) {
  scoreText.text = val.toString();
  scoreText.visible = true;
}

export function showLaunchButton() { launchButton.visible = true; }
export function hideLaunchButton() { launchButton.visible = false; }

export function showFlipperButtons() {
  leftFlipperBtn.visible = true;
  rightFlipperBtn.visible = true;
}
export function hideFlipperButtons() {
  leftFlipperBtn.visible = false;
  rightFlipperBtn.visible = false;
}

export function showPowerMeter(power) {
  powerMeter.visible = true;
  powerMeterFill.visible = true;
  const fillH = (power / 100) * 180;
  powerMeterFill.clear();
  powerMeterFill.beginFill(power > 70 ? COLORS.neonPink : COLORS.neonCyan);
  powerMeterFill.drawRoundedRect(0, 180 - fillH, 20, fillH, 4);
  powerMeterFill.endFill();
}
export function hidePowerMeter() {
  powerMeter.visible = false;
  powerMeterFill.visible = false;
}

export function showGameOver(data) {
  gameOverHighScoreText.text = `Score: ${data.score}\nHigh Score: ${data.high}`;
  gameOverOverlay.visible = true;
}
export function hideGameOver() {
  gameOverOverlay.visible = false;
}

export function getLaunchButton() { return launchButton; }
export function getLeftFlipperBtn() { return leftFlipperBtn; }
export function getRightFlipperBtn() { return rightFlipperBtn; }
export function getRestartBtn() { return restartBtn; }

export function syncRender() {
  // Sync obstacles
  for (let i = 0; i < obstacles.length; i++) {
    const body = obstacles[i];
    const g = body._renderGraphic;
    if (!g || !g.parent) continue;

    g.position.set(body.position.x, body.position.y);
    g.rotation = body.angle;

    if (body._shapeGraphic) {
      body._shapeGraphic.position.set(body.position.x, body.position.y);
    }
  }

  // Sync flippers
  syncFlipper(flipperBodies.left);
  syncFlipper(flipperBodies.right);

  // Sync ball
  if (ballBodyRef && ballGraphics) {
    ballGraphics.position.set(ballBodyRef.position.x, ballBodyRef.position.y);
  }
}

function syncFlipper(body) {
  if (body && body._renderGraphic && body._renderGraphic.parent) {
    body._renderGraphic.position.set(body.position.x, body.position.y);
    body._renderGraphic.rotation = body.angle;
  }
}
