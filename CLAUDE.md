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
npx playwright test
# Or use the manual check script (requires server running on :3000):
node playwright-check.js
```

## Libraries (loaded as globals in index.html)
- **PixiJS 6.5.10** (`PIXI` global) — from `https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js`
- **Matter.js 0.20.0** (`Matter` global) — from `https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js`

Do NOT `import` from `'pixi'` or `'matter-js'` — they are globals. Inter-file ES module imports (e.g. `import { foo } from './shapes.js'`) are fine.

## Architecture

### Boot (`js/main.js`)
15-line entry point: init renderer, physics, sound, game. Wire up input. Call `game.start()`.

### Game Loop (`js/game.js`)
`requestAnimationFrame` loop with delta-time. Each frame: update physics, update flippers (if PLAYING/IDLE), check ball death, sync render.

### State Machine (`js/game.js`)
`IDLE` → `LAUNCHING` → `PLAYING` → `BALL_DEAD` (1.5s pause) → repeat or `GAME_OVER`. 3 balls per game.

### Physics (`js/physics.js`)
Matter.js world (720×900, gravity y=1.2). Walls, launch lane, flippers with pivot constraints, ball. Collision events dispatched to registered handlers via `onCollision(cb)`.

### Rendering (`js/renderer.js`)
Two PixiJS layers: `gameLayer` (physics objects) and `uiLayer` (buttons, score, overlays). Responsive scaling via `calculateTableTransform`. Separate containers for obstacles and flippers (flippers render on top).

### Key patterns
- **Body-to-graphic sync**: Physics bodies store render graphics on `_renderGraphic` and optionally `_shapeGraphic`. `syncRender()` updates graphic position/rotation from body each frame.
- **Obstacle data**: Stored in the `plugin` property on Matter.js bodies (e.g. `plugin.score`, `plugin.hit`, `plugin.dims`).
- **Flipper animation**: Per-frame lerp toward active/rest angles (e.g. `current + (target - current) * lerp`). Known bug: tied to frame rate, not delta time. Angles set directly via `Matter.Body.setAngle()`.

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

## Game States
`IDLE` (launch button) → `LAUNCHING` (hold to charge power) → `PLAYING` (flippers active, scoring) → `BALL_DEAD` (1.5s pause) → `GAME_OVER` (high score + restart)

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
- Ball-fallback detection zone too narrow (checks x > 675, launch lane starts at x = 655)
- No minimum launch power (allows 0-power launch)
- Launch lane wall gap (~10px where ball could wedge)
- Ball graphic not removed on death (orphaned during BALL_DEAD pause)

## Remaining Polish
See [PLAN.md](PLAN.md) for the full plan. Key items:
- Neon glow effects on obstacles
- Ball trail/glow effect
- Visual feedback on bumper hit
- Ball count display
- Sound polish (bump target hit, ramp ascent sound)
