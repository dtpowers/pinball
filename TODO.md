# Pinball — Bug & Fix List

## High (gameplay-affecting)

- [x] **Flippers not symmetrical at rest** — Fixed: right pivot moved to x=450, body centered at pivot.
- [ ] **Flipper rest angle clipping** — Rest angles set to 0.7 rad to match funnel angle, but visual verification needed. Pivot points changed to body centers may have altered appearance.
- [x] **Flippers don't respond before PLAYING state** — Fixed: added IDLE state to flipper activation guards, show flipper buttons in IDLE.
- [x] **Ball-fallback detection zone too narrow** — Fixed: threshold lowered to x>665, separator moved left to x=645.
- [x] **No minimum launch power** — Fixed: 25% minimum via `Math.max(power, 25)`.
- [x] **Launch lane wall gap** — Fixed: separator moved from x=660 to x=645, widening lane to 50px.

## Medium (visual/UX)

- [x] **Render skip on ball fallback** — Fixed: added `syncRender()` before early return.
- [x] **Flipper animation tied to frame rate, not time** — Fixed: time-based exponential easing via `exp(-speed * dt)`.
- [x] **Flippers render below obstacles** — Fixed: obstacles now added before flipper graphics in init order.

## Low (cleanup/correctness)

- [x] **Ball graphic not removed on death** — Fixed: hide graphic in `removeBallRef()`, restore in `setBallRef()`.
- [x] **`pointercancel` not handled for launch button** — Fixed: added `pointercancel` listener, extracted handler function.
