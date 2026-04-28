import { getLaunchButton, getLeftFlipperBtn, getRightFlipperBtn, getRestartBtn } from './renderer.js';

export function initInput(app, game) {
  const keys = {};

  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) return;
    keys[e.code] = true;

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      game.activateLeftFlipper();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.activateRightFlipper();
    } else if (e.code === 'Space') {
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
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      game.deactivateRightFlipper();
    } else if (e.code === 'Space') {
      if (game.getState() === game.STATES.LAUNCHING) {
        game.releaseLaunch();
      }
    }
  });

  const launchBtn = getLaunchButton();
  const leftBtn = getLeftFlipperBtn();
  const rightBtn = getRightFlipperBtn();
  const restartButton = getRestartBtn();

  // Launch button — hold to charge, release to shoot
  let launchPointerUpHandler = null;

  const handleLaunchRelease = (e) => {
    e.stopPropagation();
    if (game.getState() === game.STATES.LAUNCHING) {
      game.releaseLaunch();
    }
    window.removeEventListener('pointerup', launchPointerUpHandler);
    window.removeEventListener('pointercancel', launchPointerUpHandler);
    launchPointerUpHandler = null;
  };

  launchBtn.on('pointerdown', (e) => {
    e.stopPropagation();
    game.startLaunch();
    // Global pointer up/cancel to catch release after button is hidden
    launchPointerUpHandler = handleLaunchRelease;
    window.addEventListener('pointerup', launchPointerUpHandler);
    window.addEventListener('pointercancel', launchPointerUpHandler);
  });

  // Flipper buttons — shared event setup
  setupFlipperButton(leftBtn, () => game.activateLeftFlipper(), () => game.deactivateLeftFlipper());
  setupFlipperButton(rightBtn, () => game.activateRightFlipper(), () => game.deactivateRightFlipper());

  // Restart button
  restartButton.on('pointerdown', (e) => { e.stopPropagation(); game.restart(); });
}

function setupFlipperButton(btn, onActivate, onDeactivate) {
  btn.on('pointerdown', (e) => { e.stopPropagation(); onActivate(); });
  btn.on('pointerup', (e) => { e.stopPropagation(); onDeactivate(); });
  btn.on('pointerupoutside', (e) => { e.stopPropagation(); onDeactivate(); });
  btn.on('pointercancel', (e) => { onDeactivate(); });
  btn.on('pointerleave', (e) => { e.stopPropagation(); onDeactivate(); });
}
