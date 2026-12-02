// render-gardener.js — the gardener, always at the edge of the bed being
// worked so the crop is never hidden, with a big bright watering can in
// hand. When watering, oversized cyan droplets arc from the spout and
// burst into splash rings on the darkening soil.

import { gardenerStandPoint, plotRect } from './screen-layout.js';

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Would the gardener's body cover the crop? The crop sits at the bed's
// centre; the gardener stands at its lower-left edge, so this is a guard
// for tight spots — when it trips, the gardener fades to half strength.
export function gardenerOverlapsCrop(state) {
  const stand = gardenerStandPoint(state.focusPlot);
  const r = plotRect(state.focusPlot);
  const body = { x: stand.x - 14, y: stand.y - 64, w: 34, h: 64 };
  const crop = { x: r.x + r.w / 2 - 26, y: r.y + r.h - 58, w: 52, h: 52 };
  return body.x < crop.x + crop.w && body.x + body.w > crop.x && body.y < crop.y + crop.h && body.y + body.h > crop.y;
}

export function drawGardener(ctx, state, t) {
  const stand = gardenerStandPoint(state.focusPlot);
  const watering = state.wateringPlot === state.focusPlot && state.wateringPlot >= 0;
  const bob = Math.sin(t * 3.2) * 1.2;
  ctx.save();
  if (gardenerOverlapsCrop(state)) ctx.globalAlpha = 0.55;
  const x = stand.x;
  const feetY = stand.y;
  // soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + 4, feetY + 3, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // boots and teal overalls
  block(ctx, x - 10, feetY - 6, 9, 6, '#5a3d1e');
  block(ctx, x + 3, feetY - 6, 9, 6, '#5a3d1e');
  block(ctx, x - 11, feetY - 26, 10, 21, '#2e7f86');
  block(ctx, x + 2, feetY - 26, 10, 21, '#2e7f86');
  block(ctx, x - 12, feetY - 44 + bob, 26, 20, '#2e7f86');
  // cream shirt and arms
  block(ctx, x - 12, feetY - 58 + bob, 26, 16, '#f7e8c9');
  block(ctx, x - 19, feetY - 56 + bob, 8, 18, '#f7e8c9'); // left arm down
  block(ctx, x - 19, feetY - 40 + bob, 8, 7, '#f2c094');  // left hand
  // right arm reaches toward the bed, holding the can
  const armY = feetY - 52 + bob + (watering ? Math.sin(t * 6) * 2 : 0);
  block(ctx, x + 13, armY, 16, 8, '#f7e8c9');
  block(ctx, x + 27, armY + 1, 7, 7, '#f2c094');
  // head and straw hat
  block(ctx, x - 7, feetY - 74 + bob, 17, 17, '#f2c094');
  block(ctx, x + 3, feetY - 66 + bob, 3, 4, '#333');      // eye
  block(ctx, x - 14, feetY - 78 + bob, 32, 6, '#e8c85a'); // hat brim
  block(ctx, x - 7, feetY - 87 + bob, 18, 10, '#f2d878'); // hat crown
  block(ctx, x - 7, feetY - 79 + bob, 18, 3, '#c2543a');  // hat band
  // the watering can, big and unmistakable, in the right hand
  const canX = x + 30;
  const canY = armY + 4;
  drawWateringCan(ctx, canX, canY, watering ? -0.5 : -0.12);
  ctx.restore();
  if (watering) drawWateringSpray(ctx, state, t, canX + 26, canY + 2);
}

// A chunky sky-blue can: round body, long spout, sprinkler rose, handle.
export function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  block(ctx, -14, -12, 30, 24, '#2fa8e0');          // body
  block(ctx, -14, -12, 30, 6, '#7fd4ff');           // bright rim
  block(ctx, -8, -6, 7, 12, '#bdefff');             // shine
  block(ctx, 14, -6, 16, 6, '#2fa8e0');             // spout
  block(ctx, 28, -9, 7, 12, '#1f7fb8');             // sprinkler rose
  block(ctx, -20, -8, 7, 16, '#1f7fb8');            // rear handle
  block(ctx, -8, -20, 16, 5, '#1f7fb8');            // top handle
  ctx.restore();
}

// Oversized droplets on arcs from the spout to the soil, plus expanding
// splash rings where they land. Sized to read on a contact sheet.
export function drawWateringSpray(ctx, state, t, spoutX, spoutY) {
  const r = plotRect(state.wateringPlot);
  const landX = r.x + r.w / 2;
  const landY = r.y + r.h - 16;
  for (let i = 0; i < 16; i++) {
    const phase = (t * 1.6 + i / 16) % 1;
    const dx = spoutX + (landX - spoutX) * phase + Math.sin(i * 7.3) * 14 * phase;
    const dy = spoutY + (landY - spoutY) * phase - Math.sin(phase * Math.PI) * 26;
    const size = 6 + (i % 4) * 2;
    ctx.fillStyle = '#37c8ff';
    ctx.beginPath();
    ctx.ellipse(dx, dy, size * 0.62, size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dx - 2, dy - size * 0.5, 3, 4);
  }
  // splash rings + crown splashes on the soil
  for (let i = 0; i < 4; i++) {
    const phase = (t * 1.6 + i / 4) % 1;
    const rx = landX + Math.sin(i * 5.1) * 30;
    ctx.strokeStyle = `rgba(160,230,255,${1 - phase})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(rx, landY + 4, 6 + phase * 20, 3 + phase * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#bdefff';
    ctx.fillRect(rx - 2, landY - 6 - phase * 8, 4, 4);
    ctx.fillRect(rx + 6, landY - 3 - phase * 6, 3, 3);
  }
  // a bright wet patch under the spray
  ctx.fillStyle = 'rgba(55,200,255,0.20)';
  ctx.beginPath();
  ctx.ellipse(landX, landY + 4, 44, 13, 0, 0, Math.PI * 2);
  ctx.fill();
}
