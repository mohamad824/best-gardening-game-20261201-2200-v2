// demo-scenes.js — deterministic scenes for screenshots (?scene=cover,
// awal, panen, musim) and the self-test (?autotest). Scenes are built
// with the game's own farming logic — seeds planted, beds watered,
// nights of growth applied — never painted over the top.

import { cropById } from './crop-catalog.js';
import { createIslandState, islandGreenness } from './island-state.js';
import { endDay, growPlotOvernight, harvestPlot, plantSeed, refreshOrders, sellBasket, waterPlot } from './farming-actions.js';
import { plotCenter } from './screen-layout.js';

export const DEMO_TIME = 2.4; // frozen animation clock for screenshots

// Plant a crop and grow it through real watered nights to a target stage.
function growToStage(state, plotIndex, cropId, stage, moistureAfter) {
  const plot = state.plots[plotIndex];
  plot.cropId = cropId;
  plot.progress = 0;
  const need = cropById(cropId).growDays;
  const target = stage === 3 ? need : stage === 2 ? need * 0.6 : stage === 1 ? 1 : 0;
  let guard = 0;
  while (plot.progress < target && guard < 24) {
    plot.moisture = 2;
    growPlotOvernight(state, plot);
    guard++;
  }
  plot.moisture = moistureAfter;
  plot.dryDays = 0;
  return plot;
}

function setOrder(state, cropId, need, reward, daysLeft, done) {
  state.orders.push({ cropId, need, reward, daysLeft, done: !!done });
}

function baseScene() {
  const state = createIslandState();
  state.clock = DEMO_TIME;
  state.orders = [];
  return state;
}

// The cover: a healed isle in high summer, every bed alive at a
// different stage, the gardener mid-watering with droplets in the air.
export function sceneCover() {
  const s = baseScene();
  s.seasonIndex = 1;
  s.day = 9;
  s.coins = 342;
  s.energy = 9;
  s.harvestedEver = 48;
  s.compostUsedEver = 6;
  s.compost = 3;
  s.upgrades.bigCan = true;
  s.upgrades.compostBin = true;
  Object.assign(s.seeds, { sunberry: 5, honeybloom: 4, moonmelon: 6, emberpepper: 7, goldcorn: 3, violetroot: 4, frostpea: 2, cloudcabbage: 3 });
  Object.assign(s.basket, { sunberry: 6, emberpepper: 4, honeybloom: 3, goldcorn: 2, moonmelon: 3 });
  const plan = [
    ['sunberry', 3, 1], ['moonmelon', 2, 2], ['emberpepper', 3, 1], ['goldcorn', 2, 1], ['honeybloom', 3, 1],
    ['violetroot', 1, 0], ['sunberry', 2, 2], ['moonmelon', 3, 1], ['emberpepper', 2, 2], ['cloudcabbage', 2, 1],
    ['honeybloom', 2, 1], ['goldcorn', 3, 1], ['moonmelon', 2, 2], ['sunberry', 3, 1], ['frostpea', 1, 0],
    ['emberpepper', 3, 1], ['violetroot', 2, 1], ['sunberry', 0, 0], ['honeybloom', 3, 2], ['goldcorn', 1, 0],
  ];
  plan.forEach(([crop, stage, moisture], i) => growToStage(s, i, crop, stage, moisture));
  s.plots[8].composted = true;
  setOrder(s, 'moonmelon', 5, 190, 2, false);
  setOrder(s, 'emberpepper', 4, 208, 0, true);
  setOrder(s, 'honeybloom', 3, 132, 3, false);
  s.tool = 'water';
  s.focusPlot = 12;
  s.wateringPlot = 12;
  s.selectedCropId = 'moonmelon';
  const at = plotCenter(13);
  s.floaters.push({ x: at.x, y: at.y - 34, text: '+2 Sunberry', color: '#ffe9a8', born: 1.8 });
  s.message = 'Summer on a healed isle — every bed tells the story.';
  return s;
}

// The barren start: cracked grey-brown soil, dry stumps, and the very
// first beds turning dark and wet under the watering can.
export function sceneAwal() {
  const s = baseScene();
  s.seasonIndex = 0;
  s.day = 1;
  s.coins = 40;
  s.energy = 11;
  s.harvestedEver = 0;
  s.compostUsedEver = 0;
  s.compost = 1;
  growToStage(s, 6, 'sunberry', 1, 2);
  growToStage(s, 7, 'sunberry', 0, 2);
  growToStage(s, 11, 'honeybloom', 0, 0);
  s.plots[12].moisture = 2; // freshly soaked, ready for seed
  setOrder(s, 'sunberry', 3, 84, 6, false);
  setOrder(s, 'honeybloom', 2, 88, 8, false);
  setOrder(s, 'frostpea', 4, 144, 5, false);
  s.tool = 'water';
  s.focusPlot = 6;
  s.wateringPlot = 6;
  s.selectedCropId = 'sunberry';
  s.message = 'Day 1: cracked and dry… and full of promise. Water the first beds!';
  return s;
}

// Harvest day: ripe crops everywhere, the basket filling, an order
// just completed and the coins still floating up.
export function scenePanen() {
  const s = baseScene();
  s.seasonIndex = 1;
  s.day = 12;
  s.coins = 286;
  s.energy = 8;
  s.harvestedEver = 30;
  s.compostUsedEver = 4;
  s.compost = 2;
  s.upgrades.bigCan = true;
  Object.assign(s.seeds, { sunberry: 3, honeybloom: 2, moonmelon: 4, emberpepper: 5, goldcorn: 2, violetroot: 3, frostpea: 1, cloudcabbage: 2 });
  Object.assign(s.basket, { sunberry: 4, emberpepper: 4, honeybloom: 2, goldcorn: 3, moonmelon: 1 });
  const plan = [
    ['sunberry', 3, 1], ['emberpepper', 3, 1], ['moonmelon', 2, 1], ['goldcorn', 3, 1], ['honeybloom', 3, 1],
    ['sunberry', 2, 1], ['emberpepper', 3, 2], ['moonmelon', 3, 1], ['violetroot', 2, 1], ['sunberry', 3, 1],
    ['goldcorn', 2, 1], ['honeybloom', 2, 1], ['emberpepper', 1, 2], ['cloudcabbage', 2, 1], ['sunberry', 1, 0],
    [null, 0, 2], ['violetroot', 3, 1], [null, 0, 0], ['honeybloom', 3, 1], [null, 0, 0],
  ];
  plan.forEach(([crop, stage, moisture], i) => {
    if (crop) growToStage(s, i, crop, stage, moisture);
    else s.plots[i].moisture = moisture;
  });
  setOrder(s, 'moonmelon', 5, 190, 0, true);
  setOrder(s, 'emberpepper', 6, 312, 2, false);
  setOrder(s, 'sunberry', 5, 140, 4, false);
  s.tool = 'harvest';
  s.focusPlot = 6;
  s.wateringPlot = -1;
  s.selectedCropId = 'emberpepper';
  s.banner = 'ORDER COMPLETE!  +190 coins';
  const a = plotCenter(6);
  const b = plotCenter(4);
  s.floaters.push({ x: a.x, y: a.y - 36, text: '+2 Emberpepper', color: '#ffb59d', born: 1.9 });
  s.floaters.push({ x: b.x, y: b.y - 36, text: '+1 Honeybloom', color: '#ffe9a8', born: 1.6 });
  s.message = 'Harvest day! Fill the basket, fill the orders.';
  return s;
}

// Winter: snow on the empty beds, frost crops in their element, the
// calendar and inventories carrying the story.
export function sceneMusim() {
  const s = baseScene();
  s.seasonIndex = 3;
  s.day = 6;
  s.coins = 214;
  s.energy = 10;
  s.harvestedEver = 48;
  s.compostUsedEver = 5;
  s.compost = 4;
  s.weather = 'snow';
  s.upgrades.bigCan = true;
  s.upgrades.goldenHoe = true;
  Object.assign(s.seeds, { sunberry: 2, honeybloom: 2, moonmelon: 3, emberpepper: 2, goldcorn: 4, violetroot: 5, frostpea: 9, cloudcabbage: 6 });
  Object.assign(s.basket, { frostpea: 7, cloudcabbage: 3, violetroot: 4, goldcorn: 2 });
  const plan = [
    ['frostpea', 3, 1], ['cloudcabbage', 2, 1], [null, 0, 0], ['violetroot', 2, 1], ['cloudcabbage', 3, 1],
    [null, 0, 0], ['frostpea', 3, 2], ['violetroot', 3, 1], [null, 0, 0], ['frostpea', 2, 1],
    ['cloudcabbage', 1, 0], [null, 0, 0], ['frostpea', 3, 2], ['goldcorn', 1, 0], ['violetroot', 1, 0],
    [null, 0, 0], ['cloudcabbage', 2, 1], ['frostpea', 1, 1], [null, 0, 0], ['violetroot', 2, 1],
  ];
  plan.forEach(([crop, stage, moisture], i) => {
    if (crop) growToStage(s, i, crop, stage, moisture);
    else s.plots[i].moisture = moisture;
  });
  setOrder(s, 'frostpea', 8, 288, 3, false);
  setOrder(s, 'cloudcabbage', 4, 256, 5, false);
  setOrder(s, 'violetroot', 4, 160, 0, true);
  s.tool = 'water';
  s.focusPlot = 12;
  s.wateringPlot = 12;
  s.selectedCropId = 'frostpea';
  s.message = 'Winter: frost crops thrive while the isle rests under snow.';
  return s;
}

export function sceneByName(name) {
  if (name === 'cover') return sceneCover();
  if (name === 'awal') return sceneAwal();
  if (name === 'panen') return scenePanen();
  if (name === 'musim') return sceneMusim();
  return null;
}

// ?autotest — plays the core loop headlessly: plant, water, grow over
// several days, harvest, sell, and checks every step landed.
export function runAutotest() {
  const log = [];
  const check = (label, ok) => log.push(`${ok ? 'ok' : 'FAIL'} ${label}`);
  const s = createIslandState();
  refreshOrders(s);
  const plot = s.plots[6];
  check('plant sunberry', plantSeed(s, plot, 'sunberry') && plot.cropId === 'sunberry');
  check('water soaks soil', waterPlot(s, plot) && plot.moisture === 2);
  endDay(s);
  // Moisture carries: a soaked bed is still damp next morning (or soaked
  // again when the night brought rain) — never bone dry after one night.
  check('moisture carries overnight', plot.moisture >= 1);
  check('crop grew after a watered night', plot.progress > 0);
  let guard = 0;
  while (plot.cropId && plot.progress < cropById('sunberry').growDays && guard < 12) {
    waterPlot(s, plot);
    endDay(s);
    guard++;
  }
  check('crop ripened', plot.progress >= cropById('sunberry').growDays);
  const before = s.basket.sunberry;
  check('harvest fills basket', harvestPlot(s, plot, null) && s.basket.sunberry > before);
  const coinsBefore = s.coins;
  check('sell pays coins', sellBasket(s) > 0 && s.coins > coinsBefore);
  check('orders exist', s.orders.length === 3);
  check('island greened', islandGreenness(s) > 0);
  check('calendar advanced', s.day > 1 || s.seasonIndex > 0);
  const pass = log.every((l) => l.startsWith('ok'));
  const text = `AUTOTEST ${pass ? 'PASS' : 'FAIL'} — ${log.join(' · ')}`;
  console.log(text);
  const el = document.getElementById('autotest-result');
  if (el) {
    el.textContent = text;
    el.style.display = 'block';
  }
  return pass;
}
