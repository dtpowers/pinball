import { createBall, removeBall, launchBall, updatePhysics, applyFlipperForce, isBallDead, resetBallPosition } from './physics.js';
import { syncRender, showLaunchButton, hideLaunchButton, showFlipperButtons, hideFlipperButtons, showPowerMeter, hidePowerMeter, showGameOver, hideGameOver, showScore, removeBallGraphic } from './renderer.js';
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

  window._engine = engine;

  function transitionTo(newState) {
    state = newState;

    switch (newState) {
      case STATES.IDLE:
        showLaunchButton();
        hideFlipperButtons();
        hidePowerMeter();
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
        createBall();
        break;

      case STATES.BALL_DEAD:
        hideFlipperButtons();
        removeBall();
        removeBallGraphic();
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
      sound.playFlipper();
    }
  }
  function deactivateLeftFlipper() { leftFlipperActive = false; }
  function activateRightFlipper() {
    if (state === STATES.PLAYING) {
      rightFlipperActive = true;
      sound.playFlipper();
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

    if (state === STATES.PLAYING) {
      applyFlipperForce(leftFlipperActive, rightFlipperActive);

      if (isBallDead() && !ballDeadTimer) {
        transitionTo(STATES.BALL_DEAD);
      }
    }

    updatePhysics(engine);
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
