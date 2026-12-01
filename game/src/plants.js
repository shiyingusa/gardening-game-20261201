// Mossgrove Garden — how each crop looks at every growth stage.
// All art is drawn with canvas shapes: no image files, no network.

import { cropById } from './state.js';

// Draw one plant, centred at (x, y) — the soil surface — at the given
// stage (1 seed, 2 sprout, 3 growing, 4 mature) and size.
export function drawPlant(ctx, cropId, stage, x, y, size) {
  const crop = cropById(cropId);
  if (!crop) return;
  const s = size / 100; // scale: artwork is drawn in a 100-unit box
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 1) {
    drawSeed(ctx, crop);
  } else if (stage === 2) {
    drawSprout(ctx, crop);
  } else if (stage === 3) {
    drawGrowing(ctx, crop);
  } else {
    drawMature(ctx, crop);
  }
  ctx.restore();
}

function drawSeed(ctx, crop) {
  ctx.fillStyle = '#8a6b46';
  ctx.beginPath();
  ctx.ellipse(0, -4, 7, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8845c';
  ctx.beginPath();
  ctx.ellipse(-3, -6, 3, 2, 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, height, color, width = 5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -height * 0.5, 0, -height);
  ctx.stroke();
}

function drawSprout(ctx, crop) {
  stem(ctx, 16, crop.leaf, 4);
  leaf(ctx, 0, -14, 18, -0.7, crop.leaf);
  leaf(ctx, 0, -14, 18, 0.7, crop.leaf);
  leaf(ctx, 0, -10, 13, -0.2, '#6fb457');
}

function drawGrowing(ctx, crop) {
  stem(ctx, 34, crop.leaf, 5);
  leaf(ctx, 0, -18, 24, -0.9, crop.leaf);
  leaf(ctx, 0, -20, 24, 0.9, crop.leaf);
  leaf(ctx, 0, -28, 20, -0.35, '#6fb457');
  leaf(ctx, 0, -30, 20, 0.35, '#6fb457');
  if (crop.id === 'sunflower') {
    ctx.fillStyle = '#7a5c2e';
    ctx.beginPath();
    ctx.arc(0, -40, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (crop.id === 'tomato') {
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.arc(-6, -26, 4, 0, Math.PI * 2);
    ctx.arc(7, -30, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMature(ctx, crop) {
  if (crop.id === 'turnip') {
    // Creamy round root sitting proud of the soil, leafy top.
    stem(ctx, 26, crop.leaf, 5);
    leaf(ctx, 0, -24, 26, -0.9, crop.leaf);
    leaf(ctx, 0, -26, 26, 0.9, crop.leaf);
    leaf(ctx, 0, -20, 20, 0, '#6fb457');
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -8, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a0c9';
    ctx.beginPath();
    ctx.arc(0, -16, 11, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(-5, -12, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    // Feathery greens and a fat orange shoulder poking out.
    stem(ctx, 30, crop.leaf, 4);
    for (const a of [-1.1, -0.6, -0.1, 0.4, 0.9]) leaf(ctx, 0, -26, 24, a, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(6, 16);
    ctx.lineTo(-6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -1);
    ctx.lineTo(10, -1);
    ctx.moveTo(-7, 7);
    ctx.lineTo(7, 7);
    ctx.stroke();
  } else if (crop.id === 'sunflower') {
    // Tall stem, big yellow head with a brown heart.
    stem(ctx, 62, crop.leaf, 6);
    leaf(ctx, 0, -30, 26, -0.8, crop.leaf);
    leaf(ctx, 0, -38, 26, 0.8, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * 17, -68 + Math.sin(a) * 17);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath();
    ctx.arc(0, -68, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6428';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-8 + (i % 3) * 8, -74 + Math.floor(i / 3) * 8, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'tomato') {
    // Bushy vine with three red fruits.
    stem(ctx, 40, crop.leaf, 5);
    leaf(ctx, 0, -16, 26, -1.0, crop.leaf);
    leaf(ctx, 0, -18, 26, 1.0, crop.leaf);
    leaf(ctx, 0, -30, 22, -0.4, '#6fb457');
    leaf(ctx, 0, -32, 22, 0.4, '#6fb457');
    for (const [fx, fy] of [[-11, -24], [10, -30], [0, -14]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4705f';
      ctx.beginPath();
      ctx.arc(fx - 2.5, fy - 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    // Big ribbed orange pumpkin on a vine.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-18, -8, -26, -4);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -8, 26, -4);
    ctx.stroke();
    leaf(ctx, -24, -6, 18, -0.8, crop.leaf);
    leaf(ctx, 24, -6, 18, 0.8, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -8, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85f0e';
    ctx.lineWidth = 2.5;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, -8, 5, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5da244';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(2, -30, 8, -32);
    ctx.stroke();
  }
}

// A small watering can, drawn at the cursor while the water tool is active.
export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Spout
  ctx.strokeStyle = '#5b7a8c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-34, -14, -40, -2);
  ctx.stroke();
  // Rose (sprinkler head)
  ctx.fillStyle = '#7d9db0';
  ctx.beginPath();
  ctx.arc(-42, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9c6d4';
  for (const [dx, dy] of [[-46, -2], [-42, 3], [-38, -2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body
  ctx.fillStyle = '#4e7d96';
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.lineTo(14, -18);
  ctx.lineTo(18, 8);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b9db5';
  ctx.fillRect(-16, -18, 30, 6);
  // Handle
  ctx.strokeStyle = '#3d6478';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.quadraticCurveTo(30, -8, 24, 6);
  ctx.stroke();
  ctx.restore();
}

// A hand (for the weed-pulling tool) drawn at the cursor.
export function drawHandCursor(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c79b';
  ctx.strokeStyle = '#c98f5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 7, -14, 3.4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
