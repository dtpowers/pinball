import { getLaunchButton, getLeftFlipperBtn, getRightFlipperBtn, getRestartBtn } from './renderer.js';

export function initInput(app, game) {
  // Keyboard input
  const keys = {};

  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) return;
    keys[e.code] = true;

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      game.activateLeftFlipper();
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.activateRightFlipper();
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (game.getState() === game.STATES.IDLE) {
        game.startLaunch();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      game.deactivateLeftFlipper();
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.deactivateRightFlipper();
    }
    if (e.code === 'Space') {
      if (game.getState() === game.STATES.LAUNCHING) {
        game.releaseLaunch();
      }
    }
  });

  // On-screen button input
  const launchBtn = getLaunchButton();
  const leftBtn = getLeftFlipperBtn();
  const rightBtn = getRightFlipperBtn();
  const restartButton = getRestartBtn();

  // Launch button — hold to charge, release to shoot
  launchBtn.on('pointerdown', (e) => {
    e.stopPropagation();
    game.startLaunch();
    // Global pointer up to catch release after button is hidden
    window.addEventListener('pointerup', releaseLaunch, { once: true });
  });

  function releaseLaunch() {
    if (game.getState() === game.STATES.LAUNCHING) {
      game.releaseLaunch();
    }
  }

  // Flipper buttons
  leftBtn.on('pointerdown', (e) => { e.stopPropagation(); game.activateLeftFlipper(); });
  leftBtn.on('pointerup', (e) => { e.stopPropagation(); game.deactivateLeftFlipper(); });
  leftBtn.on('pointerupoutside', (e) => { e.stopPropagation(); game.deactivateLeftFlipper(); });
  leftBtn.on('pointercancel', (e) => { game.deactivateLeftFlipper(); });

  rightBtn.on('pointerdown', (e) => { e.stopPropagation(); game.activateRightFlipper(); });
  rightBtn.on('pointerup', (e) => { e.stopPropagation(); game.deactivateRightFlipper(); });
  rightBtn.on('pointerupoutside', (e) => { e.stopPropagation(); game.deactivateRightFlipper(); });
  rightBtn.on('pointercancel', (e) => { game.deactivateRightFlipper(); });

  // Restart button
  restartButton.on('pointerdown', (e) => { e.stopPropagation(); game.restart(); });
}

function addButtonEvents(btn, onDown, onUp) {
  btn.on('pointerdown', (e) => { e.stopPropagation(); onDown(); });
  btn.on('pointerup', (e) => { e.stopPropagation(); onUp(); });
}
