// input-controls.js — mouse and keyboard. Click a bed to work it with
// the selected tool; click the seed bag, tools, upgrades and buttons;
// keys 1-8 pick a seed, W/H/C/P pick a tool, arrows move the focus
// bed, Enter works it, Space ends the day.

import { CROPS } from './crop-catalog.js';
import { applyToolToPlot, buySeed, buyUpgrade, endDay, sellBasket, UPGRADES } from './farming-actions.js';
import { END_DAY_BUTTON, SELL_BUTTON, TOOL_BUTTONS, plotAtPoint, plotCenter } from './screen-layout.js';
import { buySeedRect, seedRowRect, upgradeRowRect } from './render-hud.js';
import { chimeCoins, chimeHarvest, chimeNewDay, chimePlant, chimeWater, ensureAudio } from './audio-chimes.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function toolChime(tool, ok) {
  if (!ok) return;
  if (tool === 'plant') chimePlant();
  else if (tool === 'water') chimeWater();
  else if (tool === 'harvest') chimeHarvest();
  else chimePlant();
}

export function handleClick(state, x, y) {
  ensureAudio();
  const plotIndex = plotAtPoint(x, y);
  if (plotIndex >= 0) {
    const plot = state.plots[plotIndex];
    const at = plotCenter(plotIndex);
    const ok = applyToolToPlot(state, plot, { x: at.x, y: at.y - 30 });
    toolChime(state.tool, ok);
    return true;
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(x, y, buySeedRect(i))) {
      if (buySeed(state, CROPS[i].id)) chimeCoins();
      return true;
    }
    if (inside(x, y, seedRowRect(i))) {
      state.selectedCropId = CROPS[i].id;
      state.tool = 'plant';
      state.message = `${CROPS[i].name} seeds in hand — click a bed to plant.`;
      return true;
    }
  }
  for (const btn of TOOL_BUTTONS) {
    if (inside(x, y, btn)) {
      state.tool = btn.tool;
      state.message = btn.tool === 'water' ? 'Watering can ready — click a bed to soak it.' : `${btn.label} tool ready.`;
      return true;
    }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    if (inside(x, y, upgradeRowRect(i))) {
      if (buyUpgrade(state, UPGRADES[i].id)) chimeCoins();
      return true;
    }
  }
  if (inside(x, y, SELL_BUTTON)) {
    if (sellBasket(state) > 0) chimeCoins();
    return true;
  }
  if (inside(x, y, END_DAY_BUTTON)) {
    endDay(state);
    chimeNewDay();
    return true;
  }
  return false;
}

export function handleKey(state, key) {
  ensureAudio();
  const k = key.toLowerCase();
  if (k >= '1' && k <= '8') {
    state.selectedCropId = CROPS[Number(k) - 1].id;
    state.tool = 'plant';
    state.message = `${CROPS[Number(k) - 1].name} seeds in hand.`;
    return true;
  }
  if (k === 'w') { state.tool = 'water'; return true; }
  if (k === 'h') { state.tool = 'harvest'; return true; }
  if (k === 'c') { state.tool = 'compost'; return true; }
  if (k === 'p') { state.tool = 'plant'; return true; }
  if (k === ' ') { endDay(state); chimeNewDay(); return true; }
  if (k === 'enter') {
    const plot = state.plots[state.focusPlot];
    const at = plotCenter(state.focusPlot);
    toolChime(state.tool, applyToolToPlot(state, plot, { x: at.x, y: at.y - 30 }));
    return true;
  }
  const col = state.focusPlot % 5;
  const row = Math.floor(state.focusPlot / 5);
  if (k === 'arrowleft' && col > 0) state.focusPlot -= 1;
  else if (k === 'arrowright' && col < 4) state.focusPlot += 1;
  else if (k === 'arrowup' && row > 0) state.focusPlot -= 5;
  else if (k === 'arrowdown' && row < 3) state.focusPlot += 5;
  else return false;
  state.wateringPlot = -1;
  return true;
}

export function attachInput(canvas, state, onChange) {
  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    if (handleClick(state, x, y)) onChange();
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === ' ') ev.preventDefault();
    if (handleKey(state, ev.key)) onChange();
  });
}
