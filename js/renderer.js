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
let wallGraphicsContainer;
let obstacleGraphicsContainer;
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
};

const SHAPE_COLORS = [
  COLORS.neonPink,
  COLORS.neonCyan,
  COLORS.pastelLavender,
  COLORS.pastelMint,
  COLORS.neonYellow,
];

let tableScale = 1;
let tableOffsetX = 0;
let tableOffsetY = 0;

export function initRenderer(container) {
  return new PIXI.Application({
    width: container.clientWidth || window.innerWidth,
    height: container.clientHeight || window.innerHeight,
    backgroundColor: COLORS.background,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  }).then(a => {
    app = a;
    container.appendChild(app.view);

    gameLayer = new PIXI.Container();
    uiLayer = new PIXI.Container();
    app.stage.addChild(gameLayer);
    app.stage.addChild(uiLayer);

    wallGraphicsContainer = new PIXI.Container();
    obstacleGraphicsContainer = new PIXI.Container();
    gameLayer.addChild(wallGraphicsContainer);
    gameLayer.addChild(obstacleGraphicsContainer);

    flipperBodies = { left: null, right: null };
    obstacles = [];

    createUI();
    calculateTableTransform();
    window.addEventListener('resize', calculateTableTransform);

    return app;
  });
}

function calculateTableTransform() {
  const TABLE_W = 720;
  const TABLE_H = 900;
  const screenW = app.screen.width;
  const screenH = app.screen.height;

  const scaleX = screenW / (TABLE_W + 40);
  const scaleY = (screenH - 120) / TABLE_H;
  tableScale = Math.min(scaleX, scaleY);

  tableOffsetX = (screenW - TABLE_W * tableScale) / 2;
  tableOffsetY = 20;

  gameLayer.scale.set(tableScale);
  gameLayer.x = tableOffsetX / tableScale;
  gameLayer.y = tableOffsetY / tableScale;
}

export function setFlipperBodies(left, right) {
  flipperBodies.left = left;
  flipperBodies.right = right;

  const leftG = createFlipperGraphic(COLORS.neonPink);
  const rightG = createFlipperGraphic(COLORS.neonCyan);
  obstacleGraphicsContainer.addChild(leftG);
  obstacleGraphicsContainer.addChild(rightG);

  left._renderGraphic = leftG;
  right._renderGraphic = rightG;
}

function createFlipperGraphic(color) {
  const g = new PIXI.Graphics();
  g.lineStyle(1.5, COLORS.white);
  g.beginFill(color);
  g.drawRoundedRect(-55, -9, 110, 18, 8);
  g.endFill();
  return g;
}

export function setBallRef(body) {
  ballBodyRef = body;
  if (!ballGraphics) {
    ballGraphics = new PIXI.Graphics();
    gDrawCircleStroke(ballGraphics, 0, 0, 10, COLORS.white, COLORS.neonCyan, 2);
    gameLayer.addChild(ballGraphics);
  }
}

function gDrawCircleStroke(g, x, y, r, fillColor, strokeColor, strokeW) {
  g.lineStyle(strokeW, strokeColor);
  g.beginFill(fillColor);
  g.drawCircle(x, y, r);
  g.endFill();
}

export function removeBallRef() {
  ballBodyRef = null;
}

export function setObstacles(obs) {
  obstacles = obs;
  obs.forEach(body => {
    const graphic = createObstacleGraphic(body);
    if (graphic) {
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
    const r = body.circleRadius || 30;
    const colorIdx = Math.abs(pos.x + pos.y) % SHAPE_COLORS.length;
    const color = SHAPE_COLORS[colorIdx];

    const scoreLabel = body.plugin?.scoreLabel;
    if (scoreLabel === 'topStar') {
      const shape = createStarGraphics(r * 0.9, color);
      shape.position.set(pos.x, pos.y);
      obstacleGraphicsContainer.addChild(shape);
      g.lineStyle(2, color);
      g.beginFill(0x1a1a2e);
      g.drawCircle(0, 0, r);
      g.endFill();
      body._shapeGraphic = shape;
    } else if (scoreLabel === 'leftHeart') {
      const shape = createHeartGraphics(r * 0.8, color);
      shape.position.set(pos.x, pos.y);
      obstacleGraphicsContainer.addChild(shape);
      g.lineStyle(2, color);
      g.beginFill(0x1a1a2e);
      g.drawCircle(0, 0, r);
      g.endFill();
      body._shapeGraphic = shape;
    } else if (scoreLabel === 'rightMoon') {
      const shape = createMoonGraphics(r * 0.9, color);
      shape.position.set(pos.x, pos.y);
      obstacleGraphicsContainer.addChild(shape);
      g.lineStyle(2, color);
      g.beginFill(0x1a1a2e);
      g.drawCircle(0, 0, r);
      g.endFill();
      body._shapeGraphic = shape;
    } else {
      g.beginFill(color);
      g.drawCircle(0, 0, r);
      g.endFill();
    }
  } else if (label === 'slingshot') {
    const dims = body.plugin?.dims || { w: 16, h: 90 };
    g.lineStyle(1, COLORS.white);
    g.beginFill(COLORS.pastelLavender);
    g.drawRoundedRect(-dims.w / 2, -dims.h / 2, dims.w, dims.h, 4);
    g.endFill();
  } else if (label === 'bumpTarget') {
    const dims = body.plugin?.dims || { w: 60, h: 8 };
    g.lineStyle(1, COLORS.white);
    g.beginFill(COLORS.pastelMint);
    g.drawRoundedRect(-dims.w / 2, -dims.h / 2, dims.w, dims.h, 3);
    g.endFill();
  } else if (label === 'rollover') {
    const dims = body.plugin?.dims || { w: 40, h: 6 };
    g.beginFill(COLORS.neonYellow);
    g.drawRoundedRect(-dims.w / 2, -dims.h / 2, dims.w, dims.h, 2);
    g.endFill();
  } else if (label === 'ramp') {
    const dims = body.plugin?.dims || { w: 50, h: 10 };
    g.lineStyle(1.5, COLORS.white);
    g.beginFill(COLORS.neonPink);
    g.drawRoundedRect(-dims.w / 2, -dims.h / 2, dims.w, dims.h, 3);
    g.endFill();
  } else if (label === 'wall') {
    return g;
  }

  g.visible = label !== 'wall';
  return g;
}

function createUI() {
  const w = app.screen.width;
  const h = app.screen.height;

  // Score display
  scoreText = new PIXI.Text('0', { fontSize: 28, fill: COLORS.white, fontFamily: 'Arial', fontWeight: 'bold' });
  scoreText.anchor.set(0.5, 0);
  scoreText.x = w / 2;
  scoreText.y = 8;
  uiLayer.addChild(scoreText);

  // Launch button
  launchButton = createButton('PULL BACK', w / 2, h - 60, 180, 50, COLORS.neonCyan);
  launchButton.visible = false;
  uiLayer.addChild(launchButton);

  // Flipper buttons
  leftFlipperBtn = createRoundedButton(w * 0.18, h - 70, 90, 90, COLORS.neonPink);
  leftFlipperBtn.visible = false;
  uiLayer.addChild(leftFlipperBtn);

  rightFlipperBtn = createRoundedButton(w * 0.82, h - 70, 90, 90, COLORS.neonCyan);
  rightFlipperBtn.visible = false;
  uiLayer.addChild(rightFlipperBtn);

  // Power meter background
  powerMeter = new PIXI.Graphics();
  powerMeter.beginFill(COLORS.dimGray);
  powerMeter.drawRoundedRect(0, 0, 20, 180, 4);
  powerMeter.endFill();
  powerMeter.x = w / 2 - 10;
  powerMeter.y = h - 260;
  powerMeter.visible = false;
  uiLayer.addChild(powerMeter);

  // Power meter fill
  powerMeterFill = new PIXI.Graphics();
  powerMeterFill.beginFill(COLORS.neonCyan);
  powerMeterFill.drawRoundedRect(0, 0, 20, 180, 4);
  powerMeterFill.endFill();
  powerMeterFill.x = w / 2 - 10;
  powerMeterFill.y = h - 260;
  powerMeterFill.visible = false;
  uiLayer.addChild(powerMeterFill);

  // Game over overlay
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
  // Sync obstacle graphics
  obstacles.forEach(body => {
    const g = body._renderGraphic;
    if (g && g.parent) {
      g.position.set(body.position.x, body.position.y);
      g.rotation = body.angle;

      if (body._shapeGraphic) {
        body._shapeGraphic.position.set(body.position.x, body.position.y);
      }
    }
  });

  // Sync flippers
  if (flipperBodies.left && flipperBodies.left._renderGraphic) {
    flipperBodies.left._renderGraphic.position.set(flipperBodies.left.position.x, flipperBodies.left.position.y);
    flipperBodies.left._renderGraphic.rotation = flipperBodies.left.angle;
  }
  if (flipperBodies.right && flipperBodies.right._renderGraphic) {
    flipperBodies.right._renderGraphic.position.set(flipperBodies.right.position.x, flipperBodies.right.position.y);
    flipperBodies.right._renderGraphic.rotation = flipperBodies.right.angle;
  }

  // Sync ball
  if (ballBodyRef && ballGraphics) {
    ballGraphics.position.set(ballBodyRef.position.x, ballBodyRef.position.y);
  }
}
