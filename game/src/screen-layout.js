// screen-layout.js — where everything sits on the 1280x720 stage:
// the top calendar bar, the seed and order panels, the isle with its
// twenty beds, and the tool bar along the bottom.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const TOP_BAR = { x: 0, y: 0, w: VIEW_W, h: 66 };
export const LEFT_PANEL = { x: 8, y: 74, w: 192, h: 566 };
export const RIGHT_PANEL = { x: 1080, y: 74, w: 192, h: 566 };
export const ISLE_AREA = { x: 208, y: 74, w: 864, h: 566 };
export const BOTTOM_BAR = { x: 8, y: 648, w: 1264, h: 64 };

export const ISLE_CX = 640;
export const ISLE_CY = 362;
export const ISLE_RX = 408;
export const ISLE_RY = 258;

export const PLOT_W = 116;
export const PLOT_H = 82;
export const PLOT_GAP_X = 14;
export const PLOT_GAP_Y = 12;
export const PLOTS_X = ISLE_CX - (5 * PLOT_W + 4 * PLOT_GAP_X) / 2;
export const PLOTS_Y = 196;

export function plotRect(index) {
  const col = index % 5;
  const row = Math.floor(index / 5);
  return {
    x: PLOTS_X + col * (PLOT_W + PLOT_GAP_X),
    y: PLOTS_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
    col,
    row,
  };
}

export function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// The gardener works from the bed's lower-left edge, never standing on
// the crop itself, so the plants stay the heroes of every screenshot.
export function gardenerStandPoint(index) {
  const r = plotRect(index);
  return { x: r.x - 4, y: r.y + r.h + 6 };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < 20; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Bottom tool buttons, left to right.
export const TOOL_BUTTONS = [
  { tool: 'plant',   label: 'PLANT',   key: '1-8 seeds', x: 216, y: 654, w: 150, h: 52 },
  { tool: 'water',   label: 'WATER',   key: 'W',         x: 376, y: 654, w: 150, h: 52 },
  { tool: 'harvest', label: 'HARVEST', key: 'H',         x: 536, y: 654, w: 150, h: 52 },
  { tool: 'compost', label: 'COMPOST', key: 'C',         x: 696, y: 654, w: 150, h: 52 },
];

export const END_DAY_BUTTON = { x: 1080, y: 654, w: 192, h: 52 };
export const SELL_BUTTON = { x: 16, y: 592, w: 176, h: 40 };
