# CLAUDE.md

This file provides guidance to Claude Code when working with this pinball game project.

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

## Design Decisions (Locked)
- Flippers stay while held, drop on release.
- Brand shapes as obstacle shapes (hearts, moons, stars, flowers).
- All UI inside PixiJS canvas.
- 3 balls, 720×900 game world, asymmetric (ramp left, launch lane right).
- Colors: `#1a1a2e` bg, neon pink `#ff6b9d`, cyan `#00d4ff`, lavender `#c8a2ff`, mint `#a8e6cf`, yellow `#ffe66d`.

## Current State (2026-04-25) — INCOMPLETE
**BLOCKING:** Started migrating from PixiJS v7 to v6 but did not finish. `renderer.js` still uses v7 Graphics API (`g.roundRect().fill()`, `g.stroke()`, `new PIXI.Text({text, style})`, `eventMode`). Must convert to v6:
- `g.beginFill(color)` / `g.drawRoundedRect()` / `g.endFill()`
- `g.lineStyle(width, color)`
- `new PIXI.Text(text, {fontSize, fill})`
- `container.interactive = true`

Also: `physics.js` and `obstacles.js` have `import Matter from 'matter-js'` — remove, `Matter` is global. `shapes.js` has `import * as PIXI from 'pixi'` — remove, `PIXI` is global.

Full implementation plan: [PLAN.md](PLAN.md)
