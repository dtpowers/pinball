import * as PIXI from 'pixi';

let app;
let gameLayer;
let uiLayer;
let ballGraphics;
let wallGraphicsContainer;
let flipperGraphics = [];
let launchButton;
let leftFlipperBtn;
let rightFlipperBtn;
let powerMeter;
let powerMeterFill;
let gameOverOverlay;
let scoreText;
let gameOverHighScoreText;
let restartBtn;
let bodyGraphicsMap;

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
};

export function initRenderer(container) {
  app = new PIXI.Application();
  return app.init({
    background: COLORS.background,
    resizeTo: container,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  }).then(() => {
    gameLayer = new PIXI.Container();
    uiLayer = new PIXI.Container();
    app.stage.addChild(gameLayer);
    app.stage.addChild(uiLayer);

    bodyGraphicsMap = new Map();
    wallGraphicsContainer = new PIXI.Container();
    gameLayer.addChild(wallGraphicsContainer);

    createUI();

    return app;
  });
}

function createUI() {
  const w = app.screen.width;
  const h = app.screen.height;

  // Score display
  scoreText = new PIXI.Text({ text: '0', style: { fontSize: 24, fill: COLORS.white, fontFamily: 'Arial' } });
  scoreText.anchor.set(0.5, 0);
  scoreText.x = w / 2;
  scoreText.y = 10;
  uiLayer.addChild(scoreText);

  // Launch button
  launchButton = createButton('LAUNCH', w / 2, h - 80, 140, 50);
  launchButton.visible = false;
  uiLayer.addChild(launchButton);

  // Flipper buttons
  leftFlipperBtn = createButton('', w * 0.2, h - 80, 100, 100, COLORS.neonPink);
  leftFlipperBtn.visible = false;
  uiLayer.addChild(leftFlipperBtn);

  rightFlipperBtn = createButton('', w * 0.8, h - 80, 100, 100, COLORS.neonCyan);
  rightFlipperBtn.visible = false;
  uiLayer.addChild(rightFlipperBtn);

  // Power meter background
  powerMeter = new PIXI.Graphics();
  powerMeter.roundRect(0, 0, 24, 200, 4);
  powerMeter.fill(COLORS.dimGray);
  powerMeter.x = w / 2 - 12;
  powerMeter.y = h - 260;
  powerMeter.visible = false;
  uiLayer.addChild(powerMeter);

  // Power meter fill
  powerMeterFill = new PIXI.Graphics();
  powerMeterFill.roundRect(0, 0, 24, 200, 4);
  powerMeterFill.fill(COLORS.neonCyan);
  powerMeterFill.x = w / 2 - 12;
  powerMeterFill.y = h - 260;
  powerMeterFill.visible = false;
  uiLayer.addChild(powerMeterFill);

  // Game over overlay
  gameOverOverlay = new PIXI.Container();

  const bg = new PIXI.Graphics();
  bg.roundRect(0, 0, 400, 280, 16);
  bg.fill(COLORS.background);
  bg.roundRect(0, 0, 400, 280, 16);
  bg.stroke({ color: COLORS.neonPink, width: 3 });
  gameOverOverlay.addChild(bg);

  const goText = new PIXI.Text({ text: 'GAME OVER', style: { fontSize: 36, fill: COLORS.neonPink, fontFamily: 'Arial', fontWeight: 'bold' } });
  goText.anchor.set(0.5);
  goText.x = 200;
  goText.y = 60;
  gameOverOverlay.addChild(goText);

  gameOverHighScoreText = new PIXI.Text({ text: '', style: { fontSize: 18, fill: COLORS.white, fontFamily: 'Arial' } });
  gameOverHighScoreText.anchor.set(0.5);
  gameOverHighScoreText.x = 200;
  gameOverHighScoreText.y = 120;
  gameOverOverlay.addChild(gameOverHighScoreText);

  restartBtn = createButton('RESTART', 200, 210, 160, 50, COLORS.neonYellow);
  gameOverOverlay.addChild(restartBtn);

  gameOverOverlay.x = w / 2 - 200;
  gameOverOverlay.y = h / 2 - 140;
  gameOverOverlay.visible = false;
  uiLayer.addChild(gameOverOverlay);
}

function createButton(text, x, y, w, h, borderColor) {
  const container = new PIXI.Container();
  container.x = x - w / 2;
  container.y = y - h / 2;

  const bg = new PIXI.Graphics();
  bg.roundRect(0, 0, w, h, 12);
  bg.fill(COLORS.tableBorder, 0.7);
  bg.roundRect(0, 0, w, h, 12);
  bg.stroke({ color: borderColor || COLORS.neonCyan, width: 2 });
  container.addChild(bg);

  if (text) {
    const txt = new PIXI.Text({ text, style: { fontSize: 16, fill: COLORS.white, fontFamily: 'Arial' } });
    txt.anchor.set(0.5);
    txt.x = w / 2;
    txt.y = h / 2;
    container.addChild(txt);
  }

  container.eventMode = 'static';
  container.cursor = 'pointer';

  return container;
}

export function registerGraphics(body, graphics) {
  bodyGraphicsMap.set(body, graphics);
  if (body.label === 'leftFlipper' || body.label === 'rightFlipper') {
    flipperGraphics.push({ body, graphics });
  }
}

export function addWallGraphic(graphics) {
  wallGraphicsContainer.addChild(graphics);
}

export function setBallGraphic(graphics) {
  ballGraphics = graphics;
  gameLayer.addChild(graphics);
}

export function removeBallGraphic() {
  if (ballGraphics) {
    gameLayer.removeChild(ballGraphics);
    ballGraphics.destroy();
    ballGraphics = null;
  }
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
  const h = (power / 100) * 200;
  powerMeterFill.clear();
  powerMeterFill.roundRect(0, 200 - h, 24, h, 4);
  powerMeterFill.fill(COLORS.neonCyan);
}
export function hidePowerMeter() {
  powerMeter.visible = false;
  powerMeterFill.visible = false;
}

export function showGameOver(highScore) {
  gameOverHighScoreText.text = `Score: ${highScore.score} | High Score: ${highScore.high}`;
  gameOverOverlay.visible = true;
}
export function hideGameOver() {
  gameOverOverlay.visible = false;
}

export function getLaunchButton() { return launchButton; }
export function getLeftFlipperBtn() { return leftFlipperBtn; }
export function getRightFlipperBtn() { return rightFlipperBtn; }
export function getRestartBtn() { return restartBtn; }
export function getBodyGraphicsMap() { return bodyGraphicsMap; }

export function syncRender() {
  const map = bodyGraphicsMap;
  map.forEach((graphics, body) => {
    graphics.position.set(body.position.x, body.position.y);
    graphics.rotation = body.angle;
  });

  if (ballGraphics) {
    const ball = map.get(null);
    if (ball) {
      ballGraphics.position.set(ball.position.x, ball.position.y);
    }
  }
}
