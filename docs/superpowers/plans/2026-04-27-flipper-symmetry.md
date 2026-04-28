# Flipper Symmetry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make both flipper pivots equidistant from table center by moving the right pivot from x=490 to x=450.

**Architecture:** One-line change in `js/physics.js` — update the right flipper pivot's `pointA.x` coordinate. Body-to-graphic sync handles rendering automatically.

**Tech Stack:** Matter.js (physics), PixiJS (rendering)

---

### Task 1: Fix Right Flipper Pivot Position

**Files:**
- Modify: `js/physics.js:104`

- [ ] **Step 1: Take a "before" screenshot**

Start the server and capture the current state for comparison:

```bash
python3 -m http.server 3000 &
SERVER_PID=$!
sleep 1
node playwright-check.js
mv screenshot.png screenshot-before.png
kill $SERVER_PID
```

- [ ] **Step 2: Apply the fix**

In `js/physics.js`, line 104, change the right pivot anchor from x=490 to x=450:

```javascript
  const rightPivot = Matter.Constraint.create({
    pointA: { x: 450, y: flipperY },
    bodyB: rightFlipperBody,
    pointB: { x: flipperW / 2 - 15, y: 0 },
    stiffness: 1,
    length: 0,
  });
```

- [ ] **Step 3: Take an "after" screenshot and verify**

```bash
python3 -m http.server 3000 &
SERVER_PID=$!
sleep 1
node playwright-check.js
kill $SERVER_PID
```

Open `screenshot-before.png` and `screenshot.png` side by side. Confirm:
- Both flippers are mirror-symmetric at rest
- Neither flipper clips through the table bottom
- The right flipper has shifted left by ~40px

- [ ] **Step 4: Commit**

```bash
git add js/physics.js
git commit -m "Fix flipper symmetry: move right pivot to x=450 (90px from center)"
```
