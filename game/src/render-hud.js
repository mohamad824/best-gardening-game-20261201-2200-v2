// render-hud.js — the interface around the isle, drawn big and bold so
// it reads on a contact sheet: the season calendar and island-greenness
// meter across the top, the seed bag and harvest basket on the left,
// seasonal orders, upgrades and the almanac on the right, tools below.

import { CROPS, DAYS_PER_SEASON, SEASONS, cropById, seasonFavourites } from './crop-catalog.js';
import { currentSeason, greennessLabel, islandGreenness } from './island-state.js';
import { orderProgress, UPGRADES } from './farming-actions.js';
import { BOTTOM_BAR, END_DAY_BUTTON, LEFT_PANEL, RIGHT_PANEL, SELL_BUTTON, TOOL_BUTTONS, TOP_BAR } from './screen-layout.js';
import { drawCropIcon } from './render-crops.js';
import { drawWateringCan } from './render-gardener.js';

const PANEL_BG = '#2e1f12';
const PANEL_EDGE = '#c9a876';
const CREAM = '#fff3d6';
const GOLD = '#ffd23e';

function panel(ctx, r, title) {
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 3;
  ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  if (title) {
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, r.x + r.w / 2, r.y + 24);
    ctx.fillStyle = PANEL_EDGE;
    ctx.fillRect(r.x + 10, r.y + 32, r.w - 20, 2);
  }
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a6108';
  ctx.font = `bold ${r + 2}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('¢', x, y + r * 0.45);
}

function drawLeafIcon(ctx, x, y, s) {
  ctx.fillStyle = '#57d94a';
  ctx.beginPath();
  ctx.ellipse(x, y, s, s * 0.55, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c7a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.7, y + s * 0.4);
  ctx.lineTo(x + s * 0.7, y - s * 0.4);
  ctx.stroke();
}

// --- top bar: title, season calendar, coins, greenness --------------------

export function drawTopBar(ctx, state) {
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PANEL_EDGE;
  ctx.fillRect(0, TOP_BAR.h - 3, TOP_BAR.w, 3);
  // title
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 21px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BLOOMHAVEN ISLE', 14, 30);
  ctx.fillStyle = CREAM;
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('heal the isle, one bed at a time', 14, 50);
  drawSeasonCalendar(ctx, state);
  // coins
  drawCoin(ctx, 1012, 24, 11);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 1030, 31);
  // island greenness meter
  const green = islandGreenness(state);
  drawLeafIcon(ctx, 1112, 22, 10);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('ISLE GREEN', 1128, 20);
  ctx.fillStyle = '#57432a';
  ctx.fillRect(1128, 26, 128, 14);
  ctx.fillStyle = '#57d94a';
  ctx.fillRect(1128, 26, 128 * green / 100, 14);
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.strokeRect(1128, 26, 128, 14);
  ctx.fillStyle = '#0e2a0e';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${green}%`, 1192, 37);
  ctx.fillStyle = CREAM;
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText(greennessLabel(green), 1192, 56);
}

function drawSeasonCalendar(ctx, state) {
  const season = currentSeason(state);
  const startX = 352;
  for (let i = 0; i < 4; i++) {
    const x = startX + i * 106;
    const active = i === state.seasonIndex;
    ctx.fillStyle = active ? '#7a4a1f' : '#3d2b18';
    ctx.fillRect(x, 8, 98, 28);
    ctx.strokeStyle = active ? GOLD : PANEL_EDGE;
    ctx.lineWidth = active ? 3 : 1;
    ctx.strokeRect(x, 8, 98, 28);
    ctx.fillStyle = active ? '#ffffff' : '#cbb98f';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${SEASONS[i].icon} ${SEASONS[i].name}`, x + 49, 27);
  }
  // day pips: one square per day of the season
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const x = startX + (d - 1) * 30;
    ctx.fillStyle = d < state.day ? '#57d94a' : d === state.day ? GOLD : '#57432a';
    ctx.fillRect(x, 44, 22, 13);
    ctx.strokeStyle = '#1c1208';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 44, 22, 13);
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${state.day} of ${DAYS_PER_SEASON} · Year ${state.year}`, startX + 428, 56);
  void season;
}

// --- left panel: seed bag + harvest basket ---------------------------------

export function seedRowRect(i) {
  return { x: LEFT_PANEL.x + 8, y: 112 + i * 37, w: LEFT_PANEL.w - 16, h: 34 };
}

export function buySeedRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 30, y: r.y + 4, w: 26, h: 26 };
}

export function drawSeedBag(ctx, state) {
  panel(ctx, LEFT_PANEL, 'SEED BAG');
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = state.selectedCropId === crop.id && state.tool === 'plant';
    ctx.fillStyle = selected ? '#6b4a1f' : '#3d2b18';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? GOLD : '#57432a';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    drawCropIcon(ctx, crop, r.x + 20, r.y + 19, 30);
    ctx.fillStyle = CREAM;
    ctx.font = crop.name.length > 9 ? 'bold 11px Verdana, sans-serif' : 'bold 12.5px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 40, r.y + 15);
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillStyle = '#cbb98f';
    ctx.fillText(`${crop.growDays}d · ${crop.season}`, r.x + 40, r.y + 29);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[crop.id]}`, r.x + r.w - 36, r.y + 22);
    // buy-one-seed button
    const b = buySeedRect(i);
    ctx.fillStyle = '#57d94a';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#0e2a0e';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', b.x + b.w / 2, b.y + 19);
  });
  drawHarvestBasket(ctx, state);
}

function drawHarvestBasket(ctx, state) {
  const y0 = 424;
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARVEST BASKET', LEFT_PANEL.x + LEFT_PANEL.w / 2, y0);
  ctx.fillStyle = PANEL_EDGE;
  ctx.fillRect(LEFT_PANEL.x + 10, y0 + 8, LEFT_PANEL.w - 20, 2);
  CROPS.forEach((crop, i) => {
    const cx = LEFT_PANEL.x + 28 + (i % 4) * 46;
    const cy = y0 + 44 + Math.floor(i / 4) * 56;
    ctx.fillStyle = '#3d2b18';
    ctx.fillRect(cx - 21, cy - 21, 42, 42);
    ctx.strokeStyle = '#57432a';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 21, cy - 21, 42, 42);
    drawCropIcon(ctx, crop, cx - 4, cy, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${state.basket[crop.id]}`, cx + 19, cy + 17);
  });
  // compost stock + sell button
  drawLeafIcon(ctx, LEFT_PANEL.x + 24, y0 + 136, 9);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Compost ×${state.compost}`, LEFT_PANEL.x + 40, y0 + 141);
  ctx.fillStyle = '#c2543a';
  ctx.fillRect(SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h);
  ctx.strokeStyle = '#ffb59d';
  ctx.lineWidth = 2;
  ctx.strokeRect(SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL HARVEST', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 26);
}

// --- right panel: orders, upgrades, almanac --------------------------------

export function upgradeRowRect(i) {
  return { x: RIGHT_PANEL.x + 8, y: 352 + i * 44, w: RIGHT_PANEL.w - 16, h: 40 };
}

export function drawOrdersAndUpgrades(ctx, state) {
  panel(ctx, RIGHT_PANEL, 'SEASON ORDERS');
  state.orders.forEach((order, i) => {
    const y = 112 + i * 74;
    const crop = cropById(order.cropId);
    ctx.fillStyle = order.done ? '#2c5a24' : '#3d2b18';
    ctx.fillRect(RIGHT_PANEL.x + 8, y, RIGHT_PANEL.w - 16, 68);
    ctx.strokeStyle = order.done ? '#57d94a' : '#57432a';
    ctx.lineWidth = 2;
    ctx.strokeRect(RIGHT_PANEL.x + 8, y, RIGHT_PANEL.w - 16, 68);
    drawCropIcon(ctx, crop, RIGHT_PANEL.x + 30, y + 36, 40);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, RIGHT_PANEL.x + 56, y + 20);
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${orderProgress(state, order)} / ${order.need}`, RIGHT_PANEL.x + 56, y + 42);
    drawCoin(ctx, RIGHT_PANEL.x + 64, y + 56, 7);
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillStyle = GOLD;
    ctx.fillText(`${order.reward}`, RIGHT_PANEL.x + 76, y + 60);
    ctx.fillStyle = '#cbb98f';
    ctx.font = '11px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(order.done ? 'DONE ✓' : `${order.daysLeft}d left`, RIGHT_PANEL.x + RIGHT_PANEL.w - 14, y + 60);
  });
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UPGRADES', RIGHT_PANEL.x + RIGHT_PANEL.w / 2, 342);
  UPGRADES.forEach((up, i) => {
    const r = upgradeRowRect(i);
    const owned = state.upgrades[up.id];
    ctx.fillStyle = owned ? '#2c5a24' : '#3d2b18';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = owned ? '#57d94a' : '#57432a';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(up.name, r.x + 8, r.y + 16);
    ctx.font = '10.5px Verdana, sans-serif';
    ctx.fillStyle = '#cbb98f';
    ctx.fillText(up.blurb, r.x + 8, r.y + 31);
    if (owned) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#57d94a';
      ctx.font = 'bold 12px Verdana, sans-serif';
      ctx.fillText('OWNED ✓', r.x + r.w - 8, r.y + 16);
    } else {
      drawCoin(ctx, r.x + r.w - 36, r.y + 12, 7);
      ctx.textAlign = 'right';
      ctx.fillStyle = GOLD;
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.fillText(`${up.price}`, r.x + r.w - 8, r.y + 16);
    }
  });
  drawAlmanac(ctx, state);
}

function drawAlmanac(ctx, state) {
  const y = 540;
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ALMANAC', RIGHT_PANEL.x + RIGHT_PANEL.w / 2, y);
  const favs = seasonFavourites(currentSeason(state).id).map((c) => c.name).join(' + ');
  ctx.fillStyle = CREAM;
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText(`${currentSeason(state).name} loves:`, RIGHT_PANEL.x + RIGHT_PANEL.w / 2, y + 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12.5px Verdana, sans-serif';
  ctx.fillText(favs, RIGHT_PANEL.x + RIGHT_PANEL.w / 2, y + 38);
  ctx.fillStyle = '#cbb98f';
  ctx.font = '11.5px Verdana, sans-serif';
  ctx.fillText('in-season: ×2 price, full speed', RIGHT_PANEL.x + RIGHT_PANEL.w / 2, y + 56);
  const weatherText = state.weather === 'rain' ? 'Weather: RAIN — beds soaked!' : state.weather === 'snow' ? 'Weather: SNOW' : 'Weather: sunny';
  ctx.fillStyle = state.weather === 'rain' ? '#7fd4ff' : CREAM;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText(weatherText, RIGHT_PANEL.x + RIGHT_PANEL.w / 2, y + 76);
}

// --- bottom bar: tools, energy, end day, message ---------------------------

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 3;
  ctx.strokeRect(BOTTOM_BAR.x + 1, BOTTOM_BAR.y + 1, BOTTOM_BAR.w - 2, BOTTOM_BAR.h - 2);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOOLS', 16, 672);
  ctx.fillStyle = CREAM;
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('click a bed', 16, 688);
  ctx.fillText('keys 1-8 · W H C', 16, 702);
  for (const btn of TOOL_BUTTONS) {
    const active = state.tool === btn.tool;
    ctx.fillStyle = active ? '#7a4a1f' : '#3d2b18';
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
    ctx.strokeStyle = active ? GOLD : '#57432a';
    ctx.lineWidth = active ? 3 : 1;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
    drawToolIcon(ctx, btn.tool, btn.x + 30, btn.y + 26, state);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(btn.label, btn.x + 56, btn.y + 24);
    ctx.fillStyle = '#cbb98f';
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText(btn.tool === 'plant' ? cropById(state.selectedCropId).name : btn.key, btn.x + 56, btn.y + 41);
  }
  // energy pips
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ENERGY', 862, 672);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i < state.energy ? '#ffd23e' : '#57432a';
    ctx.fillRect(862 + i * 15, 680, 11, 16);
  }
  // end day
  ctx.fillStyle = '#2c7a2c';
  ctx.fillRect(END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h);
  ctx.strokeStyle = '#a5e8a5';
  ctx.lineWidth = 3;
  ctx.strokeRect(END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ☾', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 33);
}

function drawToolIcon(ctx, tool, x, y, state) {
  if (tool === 'water') { drawWateringCan(ctx, x, y, -0.2); return; }
  if (tool === 'plant') { drawCropIcon(ctx, cropById(state.selectedCropId), x, y, 36); return; }
  if (tool === 'harvest') {
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(x - 16, y - 4, 32, 18);
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 4, 13, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e83e4d';
    ctx.fillRect(x - 10, y - 12, 9, 8);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(x + 1, y - 13, 9, 8);
    return;
  }
  // compost: a leafy pile
  drawLeafIcon(ctx, x - 6, y + 2, 11);
  drawLeafIcon(ctx, x + 8, y - 4, 9);
  ctx.fillStyle = '#5a3d1e';
  ctx.fillRect(x - 14, y + 8, 28, 6);
}

// --- floating messages ------------------------------------------------------

export function drawMessagePill(ctx, state) {
  if (!state.message) return;
  ctx.font = 'bold 15px Verdana, sans-serif';
  const w = Math.min(820, ctx.measureText(state.message).width + 36);
  const x = 640 - w / 2;
  const y = 608;
  ctx.fillStyle = 'rgba(46,31,18,0.92)';
  ctx.fillRect(x, y, w, 30);
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 30);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, y + 20);
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.font = 'bold 26px Verdana, sans-serif';
  const w = ctx.measureText(state.banner).width + 56;
  const x = 640 - w / 2;
  ctx.fillStyle = '#2c7a2c';
  ctx.fillRect(x, 86, w, 46);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, 86, w, 46);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(state.banner, 640, 117);
}

export function drawFloaters(ctx, state, t) {
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const age = t - f.born;
    if (age < 0 || age > 2.2) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 2.2);
    ctx.fillStyle = '#1c1208';
    ctx.fillText(f.text, f.x + 2, f.y - age * 26 + 2);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - age * 26);
  }
  ctx.globalAlpha = 1;
}
