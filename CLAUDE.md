# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project
Browser-based pinball game (marketing tie-in for [Earkandi](https://earkandi.net/)). Fully client-side, zero backend, mobile/tablet first with desktop keyboard support.

## Run
```bash
cd /home/dontp/pinball
python3 -m http.server 3000
# Open http://localhost:3000
```
No build, no package manager. `package.json` sets `{ "type": "module" }`.

## Visual Testing
```bash
# Manualheaded screenshot + console/error log (requires server running on :3000):
node playwright-check.js
```
No formal test suite. `playwright-check.js` is a manual debug script that takes a screenshot and logs console messages and JS errors.

## Libraries (loaded as globals in index.html)
- **PixiJS 6.5.10** (`PIXI` global) — from `https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js`
- **Matter.js 0.20.0** (`Matter` global) — from `https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js`

Do NOT `import` from `'pixi'` or `'matter-js'` — they are globals. Inter-file ES module imports (e.g. `import { foo } from './shapes.js'`) are fine.

## Architecture

### Boot (`js/main.js`)
15-line entry point with top-level await: init renderer, physics, sound, game. Wire up input. Call `game.start()`.

### Game Loop (`js/game.js`)
`requestAnimationFrame` loop. Each frame: update launch charging, update physics, update flippers (if PLAYING), check ball fallback/death, sync render.

### State Machine (`js/game.js`)
`IDLE` → `LAUNCHING` → `PLAYING` → `BALL_DEAD` (1.5s pause) → repeat or `GAME_OVER`. 3 balls per game.

**Ball fallback**: During PLAYING, if ball returns to launch lane area (x > 675, y > 700), transitions back to IDLE for relaunch. Separate from ball death (y > TABLE_H + 50).

### Physics (`js/physics.js`)
Matter.js world (720×900, gravity y=1.2). Outer boundary walls, launch lane at x=640 with separator at x=660, top redirector angled at 45° to send ball left into main play area. Angled funnels guide ball to drain gap (x=190..510 at bottom).

Flippers at y=820 with pivot constraints symmetric at x=270 and x=450 (90px from center). Flipper animation: per-frame lerp toward active/rest angles via `Matter.Body.setAngle()` (up lerp 0.15, down lerp 0.06). Known bug: tied to frame rate, not delta time.

Ball: circle radius 10, restitution 0.5, density 0.004. Launch force: `0.025 + (power/100) * 0.08` applied upward.

### Collision dispatch
`physics.js` exposes `onCollision(cb)` — handlers are called from `Matter.Events.on(engine, 'collisionStart')`. `game.js` registers a single handler that routes by body label to score + sound. Pub-sub pattern, so multiple handlers can be registered.

### Rendering (`js/renderer.js`)
Two PixiJS layers: `gameLayer` (physics objects) and `uiLayer` (buttons, score, overlays). Responsive scaling via `calculateTableTransform()` (fits 720×900 table to screen with 40px horizontal and 120px vertical margins).

Single `obstacleGraphicsContainer` holds both flippers and obstacles. Flippers added first, then obstacles, so **obstacles render on top of flippers** (known visual issue).

### Key patterns
- **Body-to-graphic sync**: Physics bodies store render graphics on `_renderGraphic` and optionally `_shapeGraphic`. `syncRender()` updates graphic position/rotation from body each frame.
- **Obstacle data**: Stored in the `plugin` property on Matter.js bodies (e.g. `plugin.score`, `plugin.hit`, `plugin.dims`).
- **Brand shapes**: Bumpers get brand shapes (star/heart/moon) rendered as separate `PIXI.Graphics` objects, tracked on `_shapeGraphic`.

### File roles
| File | Role |
|------|------|
| `js/main.js` | Boot sequence |
| `js/game.js` | State machine, game loop, collision scoring |
| `js/physics.js` | Matter.js world, walls, flippers, ball |
| `js/renderer.js` | PixiJS rendering, body-to-graphic sync, UI |
| `js/input.js` | Touch + keyboard → game actions |
| `js/sound.js` | Procedural Web Audio API sounds (no audio files) |
| `js/obstacles.js` | Obstacle definitions and reset logic |
| `js/shapes.js` | Brand shape generators (hearts, moons, stars, flowers) |
| `js/scoring.js` | Score + localStorage high score |

## Controls
- **Desktop**: A/← = left flipper, D/→ = right flipper, Space = launch (hold for power)
- **Mobile**: Touch buttons on canvas — left/right flipper circles, launch button, power meter

## Design Decisions (Locked)
- Flippers stay while held, drop on release.
- Brand shapes as obstacle shapes (hearts, moons, stars, flowers).
- All UI inside PixiJS canvas.
- 3 balls, 720×900 game world, asymmetric (ramp left, launch lane right).
- Colors: `#1a1a2e` bg, neon pink `#ff6b9d`, cyan `#00d4ff`, lavender `#c8a2ff`, mint `#a8e6cf`, yellow `#ffe66d`.

## Scoring
| Obstacle | Points | Reset |
|----------|--------|-------|
| Bumper | 100 | Every hit |
| Slingshot | 25 | Every hit |
| Bump Target | 50 | On ball death |
| Rollover | 25 | On ball death |
| Ramp | 500 | Every hit |

## Known Bugs
See [TODO.md](TODO.md) for the full bug list. Active issues:
- Right flipper twitches at rest (physics instability from constraint + angle-setting)
- Flippers only respond in PLAYING state (should also work in IDLE)
- Ball-fallback detection zone too narrow (checks x > 675, launch lane starts at x = 655)
- No minimum launch power (allows 0-power launch)
- Launch lane wall gap (~10px where ball could wedge)
- Render skip on ball fallback (returns before `syncRender()`)
- Flippers render below obstacles (added to container first)
- Ball graphic not removed on death (orphaned during BALL_DEAD pause)

## Remaining Polish
See [PLAN.md](PLAN.md) for the full plan. Key items:
- Neon glow effects on obstacles
- Ball trail/glow effect
- Visual feedback on bumper hit
- Ball count display
- Sound polish (bump target hit, ramp ascent sound)

## Notes
- **PLAN.md** lists "blocking" issues (PixiJS v7→v6 migration, stale imports) that are **already resolved**. The codebase uses PixiJS v6 API throughout and has no stale imports.
- No import map — libraries are CDN globals, inter-file imports use relative ES module paths.
- `assets/images/` and `assets/sounds/` directories exist but are empty, reserved for future content.
