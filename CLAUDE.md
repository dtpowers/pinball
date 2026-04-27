# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this pinball game project.

## Project
Browser-based pinball game (marketing tie-in for [Earkandi](https://earkandi.net/)). Fully client-side, zero backend, mobile/tablet first with desktop keyboard support.

## Run
```bash
cd /home/dontp/pinball
python3 -m http.server 3000
# Open http://localhost:3000
```
No build, no package manager. Libraries loaded via CDN `<script>` tags. All project JS files use ES module `import`/`export`.

## Libraries (loaded as globals in index.html)
- **PixiJS 6.5.10** (`PIXI` global) — from `https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js`
- **Matter.js 0.20.0** (`Matter` global) — from `https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js`

Do NOT `import` from `'pixi'` or `'matter-js'` — they are globals. Inter-file ES module imports (e.g. `import { foo } from './shapes.js'`) are fine.

## Architecture
| File | Role |
|------|------|
| `js/main.js` | Boot: init renderer, physics, game, input. Start loop. |
| `js/game.js` | State machine (IDLE→LAUNCHING→PLAYING→BALL_DEAD→GAME_OVER). Collision scoring. |
| `js/physics.js` | Matter.js world (720×900), walls, flippers, ball, collision events. |
| `js/renderer.js` | PixiJS rendering, body-to-graphic sync, UI buttons. |
| `js/input.js` | Touch + keyboard input → game actions. |
| `js/sound.js` | Web Audio API procedural sounds. |
| `js/obstacles.js` | Obstacle definitions (bumpers, slingshots, bump targets, rollovers, ramp). |
| `js/shapes.js` | Brand shape generators (hearts, moons, stars, flowers). |
| `js/scoring.js` | Score + localStorage high score. |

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

## Known Remaining Work
See [PLAN.md](PLAN.md) for the full implementation plan. Key polish items:
- Neon glow effects on obstacles
- Ball trail/glow effect
- Visual feedback on bumper hit (flash/bounce animation)
- Ball count display (3, 2, 1)
- Additional sound polish (bump target hit, ramp ascent sound)
