# Pinball Game — Project Plan & Status

## Overview
Browser-based pinball game as a marketing tie-in for [Earkandi](https://earkandi.net/) (fashion ear protection brand). Fully client-side, no backend. Target: mobile/tablet with desktop keyboard support.

## Brand Aesthetic
- Dark backgrounds with neon and pastel color pops
- Brand shapes: Hearts, Crescent Moons, Stars, Flowers
- Color Palette:
  - Background: `#1a1a2e` (dark navy)
  - Table border: `#16213e`
  - Neon Pink: `#ff6b9d`
  - Neon Cyan: `#00d4ff`
  - Pastel Lavender: `#c8a2ff`
  - Pastel Mint: `#a8e6cf`
  - Neon Yellow: `#ffe66d`

## Tech Stack
- **Matter.js** — 2D physics (rigid bodies, constraints, collisions)
- **PixiJS v7** — WebGL 2D rendering
- **Web Audio API** — Procedural sound effects
- **ES Modules + Import Map** — Zero build step
- **localStorage** — High score persistence

## Design Decisions (Locked In)
- Flippers: Stay while held, drop on release (arcade-style)
- Brand shapes: Obstacles shaped as hearts/moons/stars/flowers (not circles with icons)
- UI: All buttons rendered inside PixiJS canvas
- Ramp: Curved physical ramp on left side; asymmetric table layout
- Table dimensions: 720x900 game world, scaled to fit screen
- 3 balls per game

## Game States
`IDLE` → `LAUNCHING` → `PLAYING` → `BALL_DEAD` → (repeat 3x) → `GAME_OVER`

## Controls
- **Mobile**: Touch buttons on canvas — left/right flipper circles, launch button, power meter
- **Desktop**: Left A/← = left flipper, D/→ = right flipper, Space = launch (hold for power)

## Obstacles & Scoring
| Obstacle | Points | Description |
|----------|--------|-------------|
| Bumper | 100 | Circular, high bounce (3 on table, shaped as star/heart/moon) |
| Slingshot | 25 | Angled rectangles near flippers (2 on table) |
| Bump Target | 50 | One-time hit, resets after ball death (3 on table) |
| Rollover | 25 | Top lane segments, one-time per segment (3 segments) |
| Ramp | 500 | Curved physical ramp on left side |

## Project Structure
```
pinball/
  index.html           — Entry point, import map
  css/styles.css       — Page styling
  js/
    main.js            — Boot sequence
    game.js            — Game state machine, collision handling
    physics.js         — Matter.js world, flippers, ball
    renderer.js        — PixiJS rendering, UI buttons, body sync
    input.js           — Touch + keyboard input
    sound.js           — Web Audio API sound effects
    obstacles.js       — Obstacle definitions and scoring config
    shapes.js          — Brand shape generators (hearts, moons, stars, flowers)
    scoring.js         — Score tracking, high score (localStorage)
  assets/sounds/       — Future custom audio
  assets/images/       — Future custom sprites
```

## Current Status (2026-04-25)
### Done
- [x] Foundation: HTML, CSS, import map, ES modules
- [x] PixiJS renderer with responsive scaling
- [x] Matter.js physics world with walls and launch lane
- [x] Ball physics (creation, removal, launch force)
- [x] Flipper physics (pivot constraints, angular velocity)
- [x] Game state machine (IDLE → LAUNCHING → PLAYING → BALL_DEAD → GAME_OVER)
- [x] Launch mechanic with power meter
- [x] Touch and keyboard input
- [x] Obstacles: bumpers, slingshots, bump targets, rollovers, ramp
- [x] Collision detection and scoring
- [x] Sound effects (flipper, bumper, ball death, score, slingshot)
- [x] Game over screen with high score and restart
- [x] Brand shape generators (hearts, moons, stars, flowers)

### Remaining
- [ ] **FIX: PixiJS v7→v6 API migration** (blocking — game won't render)
- [ ] **FIX: Remove stale `import` statements** for `matter-js` and `pixi` in JS files (loaded as globals now)
- [ ] Polish: Neon glow effects on obstacles
- [ ] Polish: Table border/outline visual
- [ ] Polish: Ball trail/glow effect
- [ ] Polish: Responsive layout testing on real mobile devices
- [ ] Objectives system (future feature)
- [ ] Custom asset swap-in support (images instead of generated shapes)
- [ ] Additional sound polish (bump target hit, ramp ascent sound)
- [ ] Ball count display (3, 2, 1)
- [ ] Visual feedback on bumper hit (flash/bounce animation)

## Blocking Issues (Must Fix Before Game Works)

**1. PixiJS v6 API mismatch** — `index.html` loads PixiJS 6.5.10, but `renderer.js` uses v7 Graphics API. Convert all calls:
   - `g.roundRect().fill()` / `g.stroke()` → `g.beginFill()` / `g.drawRoundedRect()` / `g.endFill()` / `g.lineStyle()`
   - `new PIXI.Text({ text, style })` → `new PIXI.Text(text, style)`
   - `container.eventMode = 'static'` → `container.interactive = true`
   - `g.circle().fill()` → `g.beginFill()` / `g.drawCircle()` / `g.endFill()`

**2. Stale imports** — `physics.js`, `obstacles.js` have `import Matter from 'matter-js'`. `renderer.js` had `import * as PIXI from 'pixi'`. These need to be removed since both libraries are now loaded as globals via `<script>` tags.

**3. `import` for shapes in `renderer.js` is fine** — inter-file ES module imports work. Only the CDN library imports need removal.

See [CLAUDE.md](CLAUDE.md) for full API conversion reference.

## Run Instructions
```bash
cd /home/dontp/pinball
python3 -m http.server 3000
# Open http://localhost:3000 in browser
```
