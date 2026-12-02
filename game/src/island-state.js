// island-state.js — the whole game state: the isle's plots, the calendar,
// the seed bag, the harvest basket, coins, orders and upgrades.
// Also the island's "greenness": how far the barren isle has healed,
// which the renderer turns into grass, flowers, trees and butterflies.

import { CROPS, SEASONS, DAYS_PER_SEASON } from './crop-catalog.js';

export const PLOT_COLS = 5;
export const PLOT_ROWS = 4;
export const ENERGY_PER_DAY = 14;

export function makeEmptyPlot(index) {
  return {
    index,
    cropId: null,      // which crop grows here, or null for bare soil
    progress: 0,       // growth points earned from watered days
    moisture: 0,       // 0 dry, 1 damp, 2 soaked — carries between days
    dryDays: 0,        // consecutive unwatered days (2 = wilting)
    composted: false,  // compost worked in: +50% growth until harvest
  };
}

export function createIslandState() {
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    basket[crop.id] = 0;
  }
  seeds.sunberry = 8;
  seeds.honeybloom = 6;
  seeds.emberpepper = 4;
  seeds.frostpea = 4;
  seeds.violetroot = 3;
  seeds.moonmelon = 2;
  seeds.goldcorn = 2;
  seeds.cloudcabbage = 2;
  return {
    seasonIndex: 0,          // 0 spring … 3 winter
    day: 1,                  // day inside the season, 1..14
    year: 1,
    coins: 40,
    energy: ENERGY_PER_DAY,
    plots: Array.from({ length: PLOT_COLS * PLOT_ROWS }, (_, i) => makeEmptyPlot(i)),
    seeds,
    basket,
    compost: 1,
    selectedCropId: 'sunberry',
    tool: 'water',           // 'plant' | 'water' | 'harvest' | 'compost'
    focusPlot: 6,            // plot the gardener stands beside
    wateringPlot: -1,        // plot being watered right now (animation)
    harvestedEver: 0,        // lifetime harvests — the isle heals as this grows
    compostUsedEver: 0,
    orders: [],
    upgrades: { bigCan: false, sprinkler: false, goldenHoe: false, compostBin: false },
    banner: '',              // big centre message (order complete, new season…)
    floaters: [],            // rising "+1 Sunberry" texts {x, y, text, color, born}
    message: 'Welcome to Bloomhaven Isle. Plant, water, and heal the land!',
    weather: 'sun',          // 'sun' | 'rain' | 'snow' — rain waters every plot
    seed: 7,                 // deterministic RNG seed for orders and weather
  };
}

export function currentSeason(state) {
  return SEASONS[state.seasonIndex];
}

// Deterministic pseudo-random generator so demo scenes and the autotest
// always play out the same way.
export function nextRandom(state) {
  state.seed = (state.seed * 1103515245 + 12345) % 2147483648;
  return state.seed / 2147483648;
}

export function plantedPlotCount(state) {
  return state.plots.filter((p) => p.cropId).length;
}

// The island's healing, 0..100. Every harvest, every living bed and every
// shovelful of compost pushes the green a little further across the isle.
export function islandGreenness(state) {
  const raw = state.harvestedEver * 1.1 + plantedPlotCount(state) * 1.5 + state.compostUsedEver * 0.5;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function greennessLabel(green) {
  if (green >= 90) return 'Blooming paradise';
  if (green >= 65) return 'Lush and lively';
  if (green >= 40) return 'Greening nicely';
  if (green >= 15) return 'First shoots of hope';
  return 'Barren and cracked';
}

// What the healed isle shows: thresholds the renderer reads.
export function restorationFeatures(state) {
  const green = islandGreenness(state);
  return {
    green,
    grassPatches: Math.floor(green / 4),          // tufts spreading from the beds
    wildflowers: Math.floor(green / 7),
    trees: green >= 85 ? 5 : green >= 60 ? 4 : green >= 35 ? 3 : green >= 15 ? 2 : 0,
    butterflies: green >= 70 ? 4 : green >= 40 ? 3 : green >= 20 ? 1 : 0,
    birds: green >= 55 ? 2 : 0,
    stumpsLeft: green >= 50 ? 0 : green >= 25 ? 1 : 3,
  };
}

export function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#fff3d6', born: state.clock || 0 });
  if (state.floaters.length > 14) state.floaters.shift();
}

export function seasonDayLabel(state) {
  return `${currentSeason(state).name} · Day ${state.day} of ${DAYS_PER_SEASON}`;
}
