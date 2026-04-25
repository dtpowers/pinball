// Brand shape generators — each returns a PIXI.Graphics object
// Designed to be easily replaceable with PIXI.Sprite.from('path/to/image.png')

export function createHeartGraphics(size, color) {
  const g = new PIXI.Graphics();
  g.moveTo(0, -size * 0.3);
  g.bezierCurveTo(-size * 0.5, -size * 0.8, -size, -size * 0.3, 0, size * 0.6);
  g.bezierCurveTo(size, -size * 0.3, size * 0.5, -size * 0.8, 0, -size * 0.3);
  g.closePath();
  g.beginFill(color);
  g.endFill();
  return g;
}

export function createMoonGraphics(size, color) {
  const g = new PIXI.Graphics();
  g.moveTo(0, -size);
  g.bezierCurveTo(size * 0.8, -size * 0.8, size * 0.8, size * 0.8, 0, size);
  g.bezierCurveTo(size * 0.3, size * 0.5, size * 0.3, -size * 0.5, 0, -size);
  g.closePath();
  g.beginFill(color);
  g.endFill();
  return g;
}

export function createStarGraphics(size, color, points = 5) {
  const g = new PIXI.Graphics();
  const outerR = size;
  const innerR = size * 0.4;
  const step = Math.PI / points;

  g.moveTo(0, -outerR);
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? innerR : outerR;
    const angle = -Math.PI / 2 + step * (i + 0.5);
    g.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  g.closePath();
  g.beginFill(color);
  g.endFill();
  return g;
}

export function createFlowerGraphics(size, color, petals = 6) {
  const g = new PIXI.Graphics();
  const petalSize = size * 0.4;

  for (let i = 0; i < petals; i++) {
    const angle = (Math.PI * 2 / petals) * i;
    const px = Math.cos(angle) * size * 0.5;
    const py = Math.sin(angle) * size * 0.5;
    g.beginFill(color);
    g.drawCircle(px, py, petalSize);
    g.endFill();
  }

  // Center
  g.beginFill(color);
  g.drawCircle(0, 0, size * 0.25);
  g.endFill();

  return g;
}
