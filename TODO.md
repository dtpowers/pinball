# Pinball — Bug & Fix List

## High (gameplay-affecting)

- [x] **Flippers not symmetrical at rest** — FIXED: Made pivots symmetric at 80px from center (280/440). Body positions and constraint anchors are properly mirrored.
- [x] **Left flipper clips through table bottom** — FIXED: Raised flipper Y from `TABLE_H - 80` to `TABLE_H - 100`.
- [x] **Flippers don't respond before PLAYING state** — FIXED: Both `activateLeftFlipper()` and `activateRightFlipper()` now allow IDLE state. Flipper buttons shown in IDLE.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Right blue flipper twitches constantly** — The right flipper jitteres/twitches on its own at rest. Likely a physics instability from the constraint pivot + angle-setting fighting each other. Need to investigate `updateFlippers` interaction with the constraint.
- [ ] **Ball-fallback detection zone too narrow** — [game.js:192](js/game.js#L192) checks `x > 675`, but launch lane starts at x=655. Ball near separator wall won't be detected as "back in launch lane" and will be counted as dead unfairly.
- [ ] **No minimum launch power** — [physics.js:181](js/physics.js#L181) allows 0-power launch, producing a crawl-speed ball. Add minimum of 20-30%.
- [ ] **Launch lane wall gap** — [physics.js:46](js/physics.js#L46) leaves ~10px gap between separator and right wall where ball could wedge under physics jitter.

## Medium (visual/UX)

- [x] **Render skip on ball fallback** — FIXED: Removed early `return` in gameLoop; ball fallback transition now runs syncRender before next frame.
- [x] **Flipper animation tied to frame rate, not time** — FIXED: Uses `1 - Math.exp(-speed * dt)` for frame-rate-independent animation. Game loop passes elapsed time.
- [x] **Flippers render below obstacles** — FIXED: Created separate `flipperGraphicsContainer` added after `obstacleGraphicsContainer`.

## Low (cleanup/correctness)

- [ ] **Ball graphic not removed on death** — [renderer.js:186-188](js/renderer.js#L186-L188) orphaned graphic left in scene during BALL_DEAD pause.
- [ ] **`pointercancel` not handled for launch button** — [input.js:42-57](js/input.js#L42-L57) dangling event listener if browser cancels pointer.
