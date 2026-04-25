import {
  createBall, removeBall, launchBall, updatePhysics,
  applyFlipperForce, isBallDead, resetBallPosition,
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

    if (label === 'bumper') {
      addScore(body.plugin?.score || 100);
      sound.playBumper();
      showScore(getScore());
    } else if (label === 'slingshot') {
      addScore(body.plugin?.score || 25);
      sound.playSlingshot();
      showScore(getScore());
    } else if (label === 'bumpTarget' && !body.plugin?.hit) {
      body.plugin.hit = true;
      addScore(body.plugin?.score || 50);
      sound.playScore();
      showScore(getScore());
    } else if (label === 'rollover') {
      const idx = body.plugin?.laneIndex;
      if (idx !== undefined && !body.plugin[`hit_${idx}`]) {
        body.plugin[`hit_${idx}`] = true;
        addScore(body.plugin?.score || 25);
        sound.playScore();
        showScore(getScore());
      }
    } else if (label === 'ramp') {
      addScore(body.plugin?.score || 500);
      sound.playBumper();
      showScore(getScore());
    }
  });

  // Start in IDLE — ball is created now
  transitionTo(STATES.IDLE);

  function transitionTo(newState) {
    state = newState;

    switch (newState) {
      case STATES.IDLE:
        showLaunchButton();
        hideFlipperButtons();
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
        showFlipperButtons();
        hidePowerMeter();
        break;

      case STATES.BALL_DEAD:
        hideFlipperButtons();
        removeBall();
        removeBallRef();
        ballsRemaining--;
        sound.playBallDeath();
        ballDeadTimer = setTimeout(() => {
          if (ballsRemaining <= 0) {
            transitionTo(STATES.GAME_OVER);
          } else {
            transitionTo(STATES.IDLE);
          }
        }, 1500);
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
    if (state === STATES.PLAYING) {
      leftFlipperActive = true;
      if (Date.now() - flipperSoundCooldown > 200) {
        sound.playFlipper();
        flipperSoundCooldown = Date.now();
      }
    }
  }
  function deactivateLeftFlipper() { leftFlipperActive = false; }

  function activateRightFlipper() {
    if (state === STATES.PLAYING) {
      rightFlipperActive = true;
      if (Date.now() - flipperSoundCooldown > 200) {
        sound.playFlipper();
        flipperSoundCooldown = Date.now();
      }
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

  function gameLoop() {
    if (state === STATES.LAUNCHING) {
      updateLaunch();
    }

    // Always update physics (so ball doesn't drift during idle)
    updatePhysics();

    if (state === STATES.PLAYING) {
      applyFlipperForce(leftFlipperActive, rightFlipperActive);

      if (isBallDead() && !ballDeadTimer) {
        transitionTo(STATES.BALL_DEAD);
      }
    }

    syncRender();
    requestAnimationFrame(gameLoop);
  }

  return {
    start: () => requestAnimationFrame(gameLoop),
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
