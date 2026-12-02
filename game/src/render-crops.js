// render-crops.js — procedural pixel-art plants. Every crop is drawn
// from chunky 4px blocks in four unmistakable stages: seeds in the soil,
// a two-leaf sprout, a leafy plant with buds, and the ripe crop with
// big, bright fruit you can name at contact-sheet size.

import { stageOf } from './crop-catalog.js';

const PX = 4; // one chunky pixel

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// A leaf: a small stepped diamond of blocks.
function drawLeaf(ctx, x, y, dir, color, dark) {
  block(ctx, x, y, PX * 3, PX, color);
  block(ctx, x + dir * PX, y - PX, PX * 2, PX, color);
  block(ctx, x + dir * PX * 2, y - PX * 2, PX, PX, dark);
}

function drawStem(ctx, cx, groundY, height, color) {
  block(ctx, cx - PX / 2, groundY - height, PX, height, color);
}

// --- ripe fruit shapes, one per crop family -------------------------------

function fruitBerry(ctx, x, y, crop) {
  block(ctx, x - 8, y - 6, 16, 14, crop.fruitColor);
  block(ctx, x - 5, y - 3, 5, 5, '#ffffff');
  block(ctx, x + 3, y + 2, 4, 4, crop.fruitDark);
}

function fruitMelon(ctx, x, y, crop) {
  block(ctx, x - 16, y - 10, 32, 20, crop.fruitColor);
  block(ctx, x - 16, y - 10, 32, 5, crop.fruitDark);
  block(ctx, x - 10, y - 2, 6, 5, '#ffffff');
  block(ctx, x + 4, y + 3, 8, 4, crop.fruitDark);
}

function fruitPepper(ctx, x, y, crop) {
  block(ctx, x - 6, y - 12, 12, 8, crop.fruitColor);
  block(ctx, x - 4, y - 4, 9, 10, crop.fruitColor);
  block(ctx, x - 2, y + 6, 5, 7, crop.fruitDark);
  block(ctx, x - 4, y - 10, 3, 6, '#ffd9b0');
}

function fruitPod(ctx, x, y, crop) {
  block(ctx, x - 5, y - 14, 10, 26, crop.fruitColor);
  block(ctx, x - 2, y - 10, 4, 4, '#ffffff');
  block(ctx, x - 2, y - 2, 4, 4, crop.fruitDark);
  block(ctx, x - 2, y + 6, 4, 4, '#ffffff');
}

function fruitCorn(ctx, x, y, crop) {
  block(ctx, x - 7, y - 20, 14, 34, crop.fruitColor);
  for (let r = 0; r < 4; r++) block(ctx, x - 7, y - 16 + r * 8, 14, 3, crop.fruitDark);
  block(ctx, x - 12, y + 4, 6, 12, crop.leafColor);
  block(ctx, x + 6, y + 4, 6, 12, crop.leafColor);
}

function fruitRoot(ctx, x, y, crop) {
  block(ctx, x - 11, y - 4, 22, 10, crop.fruitColor);
  block(ctx, x - 7, y + 6, 14, 8, crop.fruitColor);
  block(ctx, x - 3, y + 14, 6, 8, crop.fruitDark);
  block(ctx, x - 7, y - 2, 5, 4, '#e3ccff');
}

function fruitFlower(ctx, x, y, crop) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    block(ctx, x + Math.cos(a) * 10 - 5, y + Math.sin(a) * 10 - 5, 10, 10, crop.fruitColor);
  }
  block(ctx, x - 6, y - 6, 12, 12, '#fff3b0');
  block(ctx, x - 3, y - 3, 6, 6, crop.fruitDark);
}

function fruitCabbage(ctx, x, y, crop) {
  block(ctx, x - 18, y - 10, 36, 22, crop.fruitDark);
  block(ctx, x - 14, y - 13, 28, 20, crop.fruitColor);
  block(ctx, x - 8, y - 16, 16, 14, '#ffffff');
  block(ctx, x - 3, y - 11, 6, 5, crop.fruitDark);
}

const FRUIT_DRAWERS = {
  berry: fruitBerry, melon: fruitMelon, pepper: fruitPepper, pod: fruitPod,
  corn: fruitCorn, root: fruitRoot, flower: fruitFlower, cabbage: fruitCabbage,
};

// Fruit positions per stage-3 plant, relative to the plant's base centre.
const FRUIT_SPOTS = {
  berry: [[-16, -22], [2, -30], [18, -20]],
  melon: [[-8, -14], [20, -10]],
  pepper: [[-14, -20], [10, -26], [22, -14]],
  pod: [[-14, -24], [4, -30], [18, -22]],
  corn: [[-10, -26], [14, -30]],
  root: [[-12, -8], [12, -6]],
  flower: [[-14, -30], [12, -34], [2, -18]],
  cabbage: [[0, -12]],
};

// --- the four growth stages -----------------------------------------------

function drawSeeds(ctx, cx, groundY, crop) {
  block(ctx, cx - 14, groundY - 4, 7, 5, '#f3e2b3');
  block(ctx, cx - 2, groundY - 5, 7, 5, '#f3e2b3');
  block(ctx, cx + 10, groundY - 4, 7, 5, '#e6cf92');
  block(ctx, cx - 1, groundY - 10, 3, 6, crop.leafColor);
}

function drawSprout(ctx, cx, groundY, crop, sway) {
  drawStem(ctx, cx + sway, groundY, 16, crop.leafColor);
  drawLeaf(ctx, cx + sway - 12, groundY - 16, -1, crop.leafColor, '#2c7a2c');
  drawLeaf(ctx, cx + sway + 2, groundY - 20, 1, crop.leafColor, '#2c7a2c');
}

function drawLeafy(ctx, cx, groundY, crop, sway) {
  drawStem(ctx, cx + sway, groundY, 30, '#2c7a2c');
  drawLeaf(ctx, cx + sway - 18, groundY - 18, -1, crop.leafColor, '#2c7a2c');
  drawLeaf(ctx, cx + sway + 4, groundY - 24, 1, crop.leafColor, '#2c7a2c');
  drawLeaf(ctx, cx + sway - 14, groundY - 32, -1, crop.leafColor, '#2c7a2c');
  drawLeaf(ctx, cx + sway + 2, groundY - 38, 1, crop.leafColor, '#2c7a2c');
  // buds: pale promises of the fruit to come
  block(ctx, cx + sway - 10, groundY - 26, 7, 7, '#eaf6e3');
  block(ctx, cx + sway + 8, groundY - 32, 7, 7, '#eaf6e3');
}

function drawRipe(ctx, cx, groundY, crop, sway, t) {
  drawLeafy(ctx, cx, groundY, crop, sway);
  const drawer = FRUIT_DRAWERS[crop.fruit];
  for (const [dx, dy] of FRUIT_SPOTS[crop.fruit]) {
    drawer(ctx, cx + sway + dx, groundY + dy, crop);
  }
  // ripe sparkle: two twinkles that read even when shrunk
  const tw = Math.floor(t * 2) % 2 === 0;
  ctx.fillStyle = '#fff7ae';
  const sx = cx + sway + (tw ? -20 : 16);
  ctx.fillRect(sx, groundY - 44, 4, 12);
  ctx.fillRect(sx - 4, groundY - 40, 12, 4);
}

// Draw one bed's crop. `rect` is the bed, `t` the animation clock.
// The plant is drawn at 1.5x with two side sprigs so a full bed reads
// lush and unmistakable even on a small contact sheet.
export function drawCrop(ctx, plot, crop, rect, t) {
  const stage = stageOf(plot);
  if (stage < 0) return;
  const cx = rect.x + rect.w / 2;
  const groundY = rect.y + rect.h - 10;
  const sway = Math.round(Math.sin(t * 1.6 + plot.index * 1.7) * 1.5);
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(1.5, 1.5);
  if (stage === 0) {
    drawSeeds(ctx, 0, 0, crop);
    drawSeeds(ctx, -30, 2, crop);
    drawSeeds(ctx, 30, 2, crop);
  } else if (stage === 1) {
    drawSprout(ctx, 0, 0, crop, sway);
    drawSprout(ctx, -30, 2, crop, sway);
    drawSprout(ctx, 30, 2, crop, sway);
  } else if (stage === 2) {
    drawLeafy(ctx, -30, 2, crop, sway);
    drawLeafy(ctx, 30, 2, crop, sway);
    drawLeafy(ctx, 0, 0, crop, sway);
  } else {
    drawLeafy(ctx, -32, 2, crop, sway);
    drawLeafy(ctx, 32, 2, crop, sway);
    drawRipe(ctx, 0, 0, crop, sway, t);
  }
  ctx.restore();
  if (plot.dryDays >= 2) {
    // wilting warning: a bold droplet outline with a slash
    ctx.strokeStyle = '#ff5a4d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 14, rect.y + 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.w - 20, rect.y + 20);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + 8);
    ctx.stroke();
  }
}

// The little crop icon used in the seed bag, basket and order cards:
// the ripe fruit on a sprig, drawn big enough to recognise.
export function drawCropIcon(ctx, crop, x, y, size) {
  const s = size / 44;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  drawStem(ctx, 0, 20, 16, '#2c7a2c');
  drawLeaf(ctx, -12, 6, -1, crop.leafColor, '#2c7a2c');
  drawLeaf(ctx, 2, 2, 1, crop.leafColor, '#2c7a2c');
  FRUIT_DRAWERS[crop.fruit](ctx, 0, -6, crop);
  ctx.restore();
}
