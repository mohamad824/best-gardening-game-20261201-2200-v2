// render-island.js — the isle itself: sea, sand, and soil that visibly
// heals. Barren ground is grey-brown and cracked with dry stumps; as the
// greenness rises, grass spreads out from the beds, wildflowers open,
// trees grow, and butterflies and birds return.

import { ISLE_AREA, ISLE_CX, ISLE_CY, ISLE_RX, ISLE_RY, plotRect } from './screen-layout.js';
import { restorationFeatures } from './island-state.js';
import { drawCrop } from './render-crops.js';
import { cropById } from './crop-catalog.js';

function lerpColor(a, b, f) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// Small deterministic scatter so the isle's decoration never jumps around.
function scatter(i, salt) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function drawSea(ctx, t, winter) {
  const g = ctx.createLinearGradient(0, ISLE_AREA.y, 0, ISLE_AREA.y + ISLE_AREA.h);
  g.addColorStop(0, winter ? '#7fb6d9' : '#3fa7d6');
  g.addColorStop(1, winter ? '#5b93bd' : '#2b7fb8');
  ctx.fillStyle = g;
  ctx.fillRect(ISLE_AREA.x, ISLE_AREA.y, ISLE_AREA.w, ISLE_AREA.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const wx = ISLE_AREA.x + 30 + scatter(i, 3) * (ISLE_AREA.w - 80);
    const wy = ISLE_AREA.y + 24 + scatter(i, 5) * (ISLE_AREA.h - 50);
    const wob = Math.sin(t * 1.4 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.arc(wx + wob, wy, 10, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
}

export function drawIslandGround(ctx, state, t) {
  const feats = restorationFeatures(state);
  const f = feats.green / 100;
  const winter = state.seasonIndex === 3;
  // sand rim, then the soil of the isle
  ctx.fillStyle = winter ? '#e8eef2' : '#ecd9a0';
  ctx.beginPath();
  ctx.ellipse(ISLE_CX, ISLE_CY + 8, ISLE_RX + 16, ISLE_RY + 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lerpColor('#87755c', winter ? '#b9d3a8' : '#6fbf4a', f);
  ctx.beginPath();
  ctx.ellipse(ISLE_CX, ISLE_CY, ISLE_RX, ISLE_RY, 0, 0, Math.PI * 2);
  ctx.fill();
  // parched grey patches that fade as the isle heals
  if (f < 0.5) {
    ctx.fillStyle = `rgba(112,102,88,${0.55 * (1 - f * 2)})`;
    for (let i = 0; i < 7; i++) {
      const px = ISLE_CX + (scatter(i, 71) - 0.5) * ISLE_RX * 1.55;
      const py = ISLE_CY + (scatter(i, 73) - 0.5) * ISLE_RY * 1.5;
      ctx.beginPath();
      ctx.ellipse(px, py, 44 + scatter(i, 79) * 40, 16 + scatter(i, 83) * 12, scatter(i, 89), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // mowed stripes appear as the isle greens
  if (f > 0.25) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ISLE_CX, ISLE_CY, ISLE_RX, ISLE_RY, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 8; i += 2) ctx.fillRect(ISLE_CX - ISLE_RX + i * 104, ISLE_CY - ISLE_RY, 52, ISLE_RY * 2);
    ctx.restore();
  }
  drawCracks(ctx, 1 - f);
  drawGrassAndFlowers(ctx, feats, t);
  drawStumps(ctx, feats.stumpsLeft);
  drawTrees(ctx, feats.trees, winter, t);
  drawCottage(ctx);
  drawWell(ctx, feats.green);
  drawButterfliesAndBirds(ctx, feats, t);
}

function drawCracks(ctx, strength) {
  if (strength <= 0.08) return;
  ctx.strokeStyle = `rgba(62,46,26,${0.9 * strength})`;
  ctx.lineWidth = 4;
  // dry tufts and pebbles scattered over the parched margins
  for (let i = 0; i < 16; i++) {
    const px = ISLE_CX + (scatter(i, 97) - 0.5) * ISLE_RX * 1.8;
    const py = ISLE_CY + (scatter(i, 101) - 0.5) * ISLE_RY * 1.75;
    ctx.fillStyle = `rgba(120,110,96,${0.8 * strength})`;
    ctx.fillRect(px, py, 7, 5);
    ctx.strokeStyle = `rgba(150,124,74,${0.9 * strength})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 12, py + 4);
    ctx.lineTo(px + 9, py - 6);
    ctx.moveTo(px + 15, py + 4);
    ctx.lineTo(px + 17, py - 7);
    ctx.stroke();
    ctx.strokeStyle = `rgba(62,46,26,${0.9 * strength})`;
    ctx.lineWidth = 4;
  }
  for (let i = 0; i < 14; i++) {
    const cx = ISLE_CX + (scatter(i, 11) - 0.5) * ISLE_RX * 1.5;
    const cy = ISLE_CY + (scatter(i, 13) - 0.5) * ISLE_RY * 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 22 - scatter(i, 17) * 12, cy + 8);
    ctx.lineTo(cx + 40 - scatter(i, 19) * 16, cy + 2);
    ctx.moveTo(cx + 12, cy + 4);
    ctx.lineTo(cx + 18, cy + 18);
    ctx.stroke();
  }
}

function drawGrassAndFlowers(ctx, feats, t) {
  for (let i = 0; i < feats.grassPatches; i++) {
    const gx = ISLE_CX + (scatter(i, 23) - 0.5) * ISLE_RX * 1.72;
    const gy = ISLE_CY + (scatter(i, 29) - 0.5) * ISLE_RY * 1.66;
    ctx.fillStyle = i % 3 === 0 ? '#4da337' : '#5cb846';
    const sway = Math.sin(t * 2 + i) * 1.5;
    ctx.fillRect(gx - 6, gy, 4, 9);
    ctx.fillRect(gx - 1 + sway, gy - 4, 4, 12);
    ctx.fillRect(gx + 4, gy, 4, 8);
  }
  const petalColors = ['#ff6b9d', '#ffd23e', '#c39bff', '#ffffff', '#ff8c42'];
  for (let i = 0; i < feats.wildflowers; i++) {
    const fx = ISLE_CX + (scatter(i, 31) - 0.5) * ISLE_RX * 1.6;
    const fy = ISLE_CY + (scatter(i, 37) - 0.5) * ISLE_RY * 1.55;
    ctx.fillStyle = '#3f9e3f';
    ctx.fillRect(fx - 1, fy, 3, 8);
    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.fillRect(fx - 5, fy - 7, 11, 7);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(fx - 2, fy - 5, 4, 3);
  }
}

function drawStumps(ctx, count) {
  const spots = [[262, 424], [1000, 424], [456, 584]];
  for (let i = 0; i < count; i++) {
    const [x, y] = spots[i];
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(x, y, 34, 20);
    ctx.fillStyle = '#c9a876';
    ctx.fillRect(x - 3, y - 6, 40, 8);
    ctx.strokeStyle = '#6d5230';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 7, y - 4, 20, 4);
    ctx.fillStyle = '#6d5230';
    ctx.fillRect(x + 4, y + 18, 8, 5);
    ctx.fillRect(x + 22, y + 18, 8, 5);
  }
}

const TREE_SPOTS = [[272, 302], [1008, 302], [640, 134], [452, 158], [828, 158]];

function drawTrees(ctx, count, winter, t) {
  for (let i = 0; i < count; i++) {
    const [x, y] = TREE_SPOTS[i];
    const sway = Math.sin(t * 1.2 + i * 2.4) * 2;
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x - 5, y - 26, 10, 28);
    ctx.fillStyle = winter ? '#4e8f6a' : '#3f9e3f';
    ctx.beginPath();
    ctx.arc(x + sway, y - 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = winter ? '#6db38a' : '#57b24a';
    ctx.beginPath();
    ctx.arc(x - 14 + sway, y - 32, 17, 0, Math.PI * 2);
    ctx.arc(x + 15 + sway, y - 34, 16, 0, Math.PI * 2);
    ctx.fill();
    if (winter) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 18 + sway, y - 66, 36, 8);
    } else {
      ctx.fillStyle = '#ff6b9d';
      ctx.fillRect(x - 12 + sway, y - 50, 6, 6);
      ctx.fillRect(x + 8 + sway, y - 40, 6, 6);
      ctx.fillRect(x - 2 + sway, y - 58, 6, 6);
    }
  }
}

function drawCottage(ctx) {
  const x = 330, y = 128;
  ctx.fillStyle = '#f7e8c9';
  ctx.fillRect(x, y, 64, 44);
  ctx.fillStyle = '#c2543a';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 2);
  ctx.lineTo(x + 32, y - 24);
  ctx.lineTo(x + 72, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(x + 24, y + 18, 16, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 6, y + 10, 12, 12);
  ctx.fillRect(x + 46, y + 10, 12, 12);
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 10, 12, 12);
  ctx.strokeRect(x + 46, y + 10, 12, 12);
}

function drawWell(ctx, green) {
  const x = 936, y = 150;
  ctx.fillStyle = '#9aa3ab';
  ctx.fillRect(x, y, 40, 26);
  ctx.fillStyle = '#6f7a82';
  ctx.fillRect(x - 3, y - 6, 46, 8);
  ctx.fillStyle = green >= 30 ? '#37c8ff' : '#7d8a91';
  ctx.fillRect(x + 5, y + 3, 30, 6);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x + 2, y - 26, 5, 22);
  ctx.fillRect(x + 33, y - 26, 5, 22);
  ctx.fillStyle = '#c2543a';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 24);
  ctx.lineTo(x + 20, y - 38);
  ctx.lineTo(x + 44, y - 24);
  ctx.closePath();
  ctx.fill();
}

function drawButterfliesAndBirds(ctx, feats, t) {
  for (let i = 0; i < feats.butterflies; i++) {
    const bx = ISLE_CX + Math.sin(t * 0.7 + i * 2.2) * 250;
    const by = ISLE_CY - 90 + Math.cos(t * 1.1 + i * 1.7) * 90;
    const flap = Math.abs(Math.sin(t * 10 + i)) * 6;
    ctx.fillStyle = ['#ff6b9d', '#ffd23e', '#7fd4e8', '#c39bff'][i % 4];
    ctx.fillRect(bx - 8 - flap, by - 4, 8, 7);
    ctx.fillRect(bx + flap, by - 4, 8, 7);
    ctx.fillStyle = '#333';
    ctx.fillRect(bx - 1, by - 5, 3, 9);
  }
  ctx.strokeStyle = '#2e4a5e';
  ctx.lineWidth = 3;
  for (let i = 0; i < feats.birds; i++) {
    const bx = ISLE_CX + Math.sin(t * 0.35 + i * 3.1) * 330;
    const by = 120 + i * 26 + Math.cos(t * 0.9 + i) * 6;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by + flap);
    ctx.quadraticCurveTo(bx, by - 6, bx, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 12, by + flap);
    ctx.stroke();
  }
}

// --- the beds --------------------------------------------------------------
// Dry soil is pale and cracked; soaked soil is deep dark brown with a wet
// sheen and sparkle drops — readable at a glance, even shrunk.

export function drawBeds(ctx, state, t) {
  for (const plot of state.plots) {
    const r = plotRect(plot.index);
    drawBedSoil(ctx, plot, r, state.seasonIndex === 3, t);
    if (plot.cropId) drawCrop(ctx, plot, cropById(plot.cropId), r, t);
    if (plot.composted) {
      ctx.fillStyle = '#5a3d1e';
      ctx.fillRect(r.x + 8, r.y + r.h - 10, 10, 5);
      ctx.fillRect(r.x + r.w - 20, r.y + r.h - 9, 12, 5);
    }
  }
  // focus ring on the bed the gardener is working
  const fr = plotRect(state.focusPlot);
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 4;
  ctx.strokeRect(fr.x - 3, fr.y - 3, fr.w + 6, fr.h + 6);
}

function drawBedSoil(ctx, plot, r, winter, t) {
  // wooden bed frame
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.fillStyle = '#a06a3b';
  ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, 6);
  // soil by moisture
  const soil = plot.moisture === 2 ? '#3d2312' : plot.moisture === 1 ? '#6b4423' : '#c9a06b';
  ctx.fillStyle = soil;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // tilled rows
  ctx.fillStyle = plot.moisture === 2 ? 'rgba(255,255,255,0.10)' : 'rgba(90,60,25,0.25)';
  for (let i = 0; i < 3; i++) ctx.fillRect(r.x + 6, r.y + 12 + i * 24, r.w - 12, 5);
  if (plot.moisture === 2) {
    // wet sheen + standing sparkle drops
    ctx.fillStyle = 'rgba(140,220,255,0.28)';
    ctx.fillRect(r.x + 6, r.y + 6, r.w - 12, 12);
    ctx.fillStyle = '#bdefff';
    for (let i = 0; i < 5; i++) {
      const dx = r.x + 12 + scatter(plot.index * 7 + i, 41) * (r.w - 24);
      const dy = r.y + 10 + scatter(plot.index * 7 + i, 43) * (r.h - 20);
      ctx.fillRect(dx, dy, 5, 3);
    }
  } else if (plot.moisture === 0) {
    // dry cracks across the bed
    ctx.strokeStyle = 'rgba(110,78,38,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + r.h - 12);
    ctx.lineTo(r.x + 34, r.y + r.h - 22);
    ctx.lineTo(r.x + 58, r.y + r.h - 14);
    ctx.moveTo(r.x + r.w - 14, r.y + 12);
    ctx.lineTo(r.x + r.w - 36, r.y + 24);
    ctx.stroke();
  }
  if (winter && plot.moisture < 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(r.x - 4, r.y - 7, r.w + 8, 6);
  }
  void t;
}

export function drawWeather(ctx, state, t) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(160,220,255,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      const rx = ISLE_AREA.x + ((scatter(i, 53) * ISLE_AREA.w + t * 60) % ISLE_AREA.w);
      const ry = ISLE_AREA.y + ((scatter(i, 59) * ISLE_AREA.h + t * 260) % ISLE_AREA.h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  } else if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 36; i++) {
      const sx = ISLE_AREA.x + ((scatter(i, 61) * ISLE_AREA.w + Math.sin(t + i) * 8) % ISLE_AREA.w);
      const sy = ISLE_AREA.y + ((scatter(i, 67) * ISLE_AREA.h + t * 40) % ISLE_AREA.h);
      ctx.fillRect(sx, sy, 4, 4);
    }
  }
}
