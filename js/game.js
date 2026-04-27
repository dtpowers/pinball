import {
  createBall, removeBall, launchBall, updatePhysics,
  updateFlippers, isBallDead, resetBallPosition,
  getBallBody, getLeftFlipper, getRightFlipper, getObstacles,
  resetObstacles, onCollision,
} from './physics.js';
import {
  syncRender, showLaunchButton, hideLaunchButton,
  showFlipperButtons, hideFlipperButtons,
  showPowerMeter, hidePowerMeter,
  showGameOver, hideGameOver, showScore,
  setBallRef, removeBallRef, setFlipperBodies, setObstacles,
} from './renderer.js';
import { getScore, getHighScore, saveHighScore, resetScore, addScore } from './scoring.js';

const STATES = {
  IDLE: 'IDLE',
  LAUNCHING: 'LAUNCHING',
  PLAYING: 'PLAYING',
  BALL_DEAD: 'BALL_DEAD',
  GAME_OVER: 'GAME_OVER',
};

const TOTAL_BALLS = 3;
const BALL_DEAD_DELAY = 1500;

export function initGame(app, engine, sound) {
  let state = STATES.IDLE;
  let ballsRemaining = TOTAL_BALLS;
  let launchPower = 0;
  let launchCharging = false;
  let leftFlipperActive = false;
  let rightFlipperActive = false;
  let ballDeadTimer = null;
  let flipperSoundCooldown = 0;

  // Setup physics bodies and rendering
  setFlipperBodies(getLeftFlipper(), getRightFlipper());
  setObstacles(getObstacles());
  showScore(0);

  // Collision scoring and sound
  onCollision((body) => {
    const label = body.label;
    const plugin = body.plugin;

    if (label === 'bumper') {
      addScore(plugin?.score || 100);
      sound.playBumper();
      showScore(getScore());
    } else if (label === 'slingshot') {
      addScore(plugin?.score || 25);
      sound.playSlingshot();
      showScore(getScore());
    } else if (label === 'bumpTarget' && !(plugin?.hit)) {
      plugin.hit = true;
      addScore(plugin?.score || 50);
      sound.playScore();
      showScore(getScore());
    } else if (label === 'rollover') {
      const idx = plugin?.laneIndex;
      if (idx !== undefined && !(plugin?.hit)) {
        plugin.hit = true;
        addScore(plugin?.score || 25);
        sound.playScore();
        showScore(getScore());
      }
    } else if (label === 'ramp') {
      addScore(plugin?.score || 500);
      sound.playBumper();
      showScore(getScore());
    }
  });

  transitionTo(STATES.IDLE);

  function transitionTo(newState) {
    state = newState;

    switch (newState) {
      case STATES.IDLE:
        showLaunchButton();
        showFlipperButtons();
        hidePowerMeter();
        resetObstacles();
        createBall();
        setBallRef(getBallBody());
        resetBallPosition();
        break;

      case STATES.LAUNCHING:
        hideLaunchButton();
        launchPower = 0;
        launchCharging = true;
        showPowerMeter(0);
        break;

      case STATES.PLAYING:
        hideLaunchButton();
        hidePowerMeter();
        break;

      case STATES.BALL_DEAD:
        hideFlipperButtons();
        removeBall();
        removeBallRef();
        ballsRemaining--;
        sound.playBallDeath();
        ballDeadTimer = setTimeout(() => {
          ballDeadTimer = null;
          if (ballsRemaining <= 0) {
            transitionTo(STATES.GAME_OVER);
          } else {
            transitionTo(STATES.IDLE);
          }
        }, BALL_DEAD_DELAY);
        break;

      case STATES.GAME_OVER:
        hideFlipperButtons();
        saveHighScore();
        showGameOver({ score: getScore(), high: getHighScore() });
        break;
    }
  }

  function startLaunch() {
    if (state === STATES.IDLE) {
      transitionTo(STATES.LAUNCHING);
    }
  }

  function updateLaunch() {
    if (state === STATES.LAUNCHING && launchCharging) {
      launchPower = Math.min(launchPower + 2, 100);
      showPowerMeter(launchPower);
    }
  }

  function releaseLaunch() {
    if (state === STATES.LAUNCHING) {
      launchCharging = false;
      launchBall(launchPower);
      transitionTo(STATES.PLAYING);
    }
  }

  function activateLeftFlipper() {
    if (state !== STATES.PLAYING && state !== STATES.IDLE) return;
    leftFlipperActive = true;
    if (Date.now() - flipperSoundCooldown > 200) {
      sound.playFlipper();
      flipperSoundCooldown = Date.now();
    }
  }
  function deactivateLeftFlipper() { leftFlipperActive = false; }

  function activateRightFlipper() {
    if (state !== STATES.PLAYING && state !== STATES.IDLE) return;
    rightFlipperActive = true;
    if (Date.now() - flipperSoundCooldown > 200) {
      sound.playFlipper();
      flipperSoundCooldown = Date.now();
    }
  }
  function deactivateRightFlipper() { rightFlipperActive = false; }

  function restart() {
    if (ballDeadTimer) {
      clearTimeout(ballDeadTimer);
      ballDeadTimer = null;
    }
    ballsRemaining = TOTAL_BALLS;
    resetScore();
    hideGameOver();
    showScore(0);
    transitionTo(STATES.IDLE);
  }

  let lastTime = 0;
  function gameLoop(timestamp) {
    const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 1 / 60;
    lastTime = timestamp;

    if (state === STATES.LAUNCHING) {
      updateLaunch();
    }

    updatePhysics(dt);

    if (state === STATES.PLAYING || state === STATES.IDLE) {
      updateFlippers(leftFlipperActive, rightFlipperActive, dt);
    }

    if (state === STATES.PLAYING) {
      // Ball fell back into launch lane — allow relaunch
      const ball = getBallBody();
      if (ball && ball.position.x > 675 && ball.position.y > 700) {
        transitionTo(STATES.IDLE);
      }

      if (isBallDead() && !ballDeadTimer) {
        transitionTo(STATES.BALL_DEAD);
      }
    }

    syncRender();
    requestAnimationFrame(gameLoop);
  }

  return {
    start: () => requestAnimationFrame((t) => { lastTime = t; gameLoop(t); }),
    getState: () => state,
    startLaunch,
    releaseLaunch,
    activateLeftFlipper,
    deactivateLeftFlipper,
    activateRightFlipper,
    deactivateRightFlipper,
    restart,
    STATES,
  };
}
