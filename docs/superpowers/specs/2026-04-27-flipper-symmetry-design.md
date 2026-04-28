# Fix Flipper Symmetry — Design

## Problem

The left and right flipper pivot points are not equidistant from the table center (x=360):
- Left pivot: x=270 (90px from center)
- Right pivot: x=490 (130px from center)

This 40px asymmetry causes the right flipper to sit too far right, the left flipper to clip through the table bottom visually, and the flippers to behave differently when activated.

## Decision

Move the right flipper pivot from x=490 to x=450. Both pivots become 90px from center, aligned with the funnel endpoints (left funnel ends at x=270, right funnel ends at x=450).

## Scope

One line change in `js/physics.js` (line 104): `pointA: { x: 490, y: flipperY }` → `pointA: { x: 450, y: flipperY }`.

## What Does Not Change

- Left pivot position (x=270)
- Left flipper body position (x=310)
- Right flipper body position (x=450)
- Flipper rest/active angles
- Flipper lerp values
- Flipper dimensions
- Renderer, input, or game logic

## Trade-offs

The right flipper's pivot point moves from 85px from the body's right edge to the body center. This changes the flipper's arc — it swings more toward the launch lane when raised. The flipper tip reaches ~505px at most, well short of the launch lane separator at x=660, so no new collision issues.

## Verification

1. Start the server, open the game in a browser
2. Observe both flippers at rest — they should be mirror-symmetric
3. Activate each flipper — they should raise to visually symmetric angles
4. Confirm neither flipper clips through the table bottom
