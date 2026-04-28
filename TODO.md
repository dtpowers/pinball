# Pinball — Bug & Fix List

## High (gameplay-affecting)

- [ ] **Flippers not symmetrical at rest** — Left flipper angle is `0.35` rad (~20° down) and right is `-0.35` rad, but the pivot points are not mirrored (left pivot at x=270, right pivot at x=490 — not equidistant from center). Visual result: left pink flipper clips through bottom of table. See [physics.js:74-114](js/physics.js#L74-L114).
- [ ] **Left flipper clips through table bottom** — Flipper rest position / pivot placement puts the left flipper graphic below the table boundary. Needs pivot and/or Y position adjustment.
- [ ] **Flippers don't respond before PLAYING state** — [game.js:149,159](js/game.js#L149-L159) `activateLeftFlipper()` and `activateRightFlipper()` return early if `state !== STATES.PLAYING`. Flippers should be controllable in IDLE state too (ball waiting to be launched) so players can test them.
- [ ] **Ball-fallback detection zone too narrow** — [game.js:192](js/game.js#L192) checks `x > 675`, but launch lane starts at x=655. Ball near separator wall won't be detected as "back in launch lane" and will be counted as dead unfairly.
- [ ] **No minimum launch power** — [physics.js:181](js/physics.js#L181) allows 0-power launch, producing a crawl-speed ball. Add minimum of 20-30%.
- [ ] **Launch lane wall gap** — [physics.js:46](js/physics.js#L46) leaves ~10px gap between separator and right wall where ball could wedge under physics jitter.

## Medium (visual/UX)

- [ ] **Render skip on ball fallback** — [game.js:192-196](js/game.js#L192-L196) returns before `syncRender()`, causing visual teleport flash.
- [ ] **Flipper animation tied to frame rate, not time** — [physics.js:163-176](js/physics.js#L163-L176) per-frame lerp causes jitter on 120Hz, slow on 30Hz. Use elapsed time.
- [ ] **Flippers render below obstacles** — [renderer.js:156-163](js/renderer.js#L156-L163) flipper graphics added to `obstacleGraphicsContainer` before obstacles, visually occluded.

## Low (cleanup/correctness)

- [ ] **Ball graphic not removed on death** — [renderer.js:186-188](js/renderer.js#L186-L188) orphaned graphic left in scene during BALL_DEAD pause.
- [ ] **`pointercancel` not handled for launch button** — [input.js:42-57](js/input.js#L42-L57) dangling event listener if browser cancels pointer.
