// farming-actions.js — everything the gardener can do: plant, water,
// harvest, spread compost, sell, fill seasonal orders, buy upgrades,
// and end the day so crops grow and the calendar turns.

import { CROPS, DAYS_PER_SEASON, cropById, isRipe, seasonGrowthRate, seasonPriceMultiplier, stageOf } from './crop-catalog.js';
import { ENERGY_PER_DAY, addFloater, currentSeason, islandGreenness, nextRandom } from './island-state.js';

export const UPGRADES = [
  { id: 'bigCan',     name: 'Big Can',     price: 80,  blurb: 'Waters a whole row at once' },
  { id: 'compostBin', name: 'Compost Bin', price: 60,  blurb: 'Every harvest yields compost' },
  { id: 'goldenHoe',  name: 'Golden Hoe',  price: 120, blurb: '+1 fruit at every harvest' },
  { id: 'sprinkler',  name: 'Sprinkler',   price: 150, blurb: 'Soaks 4 beds each morning' },
];

function spendEnergy(state, cost) {
  if (state.energy < cost) {
    state.message = 'Out of energy — end the day to rest.';
    return false;
  }
  state.energy -= cost;
  return true;
}

export function plantSeed(state, plot, cropId) {
  const crop = cropById(cropId);
  if (plot.cropId) { state.message = 'That bed is already planted.'; return false; }
  if (state.seeds[cropId] <= 0) { state.message = `No ${crop.name} seeds left — buy more below.`; return false; }
  if (!spendEnergy(state, 1)) return false;
  state.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.progress = 0;
  plot.dryDays = 0;
  state.focusPlot = plot.index;
  state.message = `${crop.name} planted. Now give it water!`;
  return true;
}

export function waterPlot(state, plot) {
  if (!spendEnergy(state, 1)) return false;
  plot.moisture = 2;
  plot.dryDays = 0;
  state.focusPlot = plot.index;
  state.wateringPlot = plot.index;
  state.message = plot.cropId ? `Watered the ${cropById(plot.cropId).name}.` : 'Soil soaked and ready.';
  return true;
}

// The Big Can upgrade: one swing waters the focused bed and its row neighbours.
export function waterWithBigCan(state, plot) {
  const row = Math.floor(plot.index / 5);
  const targets = state.plots.filter((p) => Math.floor(p.index / 5) === row);
  if (!spendEnergy(state, 1)) return false;
  for (const p of targets) { p.moisture = 2; p.dryDays = 0; }
  state.focusPlot = plot.index;
  state.wateringPlot = plot.index;
  state.message = 'Big Can: the whole row is soaked!';
  return true;
}

export function harvestPlot(state, plot, at) {
  if (!plot.cropId) { state.message = 'Nothing growing there yet.'; return false; }
  if (!isRipe(plot)) {
    state.message = `${cropById(plot.cropId).name} is still growing (stage ${stageOf(plot) + 1} of 4).`;
    return false;
  }
  if (!spendEnergy(state, 1)) return false;
  const crop = cropById(plot.cropId);
  const amount = crop.yieldN + (state.upgrades.goldenHoe ? 1 : 0);
  state.basket[crop.id] += amount;
  state.harvestedEver += amount;
  if (state.upgrades.compostBin || nextRandom(state) < 0.35) state.compost += 1;
  if (at) addFloater(state, at.x, at.y, `+${amount} ${crop.name}`, '#ffe9a8');
  state.focusPlot = plot.index;
  plot.cropId = null;
  plot.progress = 0;
  plot.composted = false;
  state.message = `Harvested ${amount} ${crop.name}! The isle feels greener.`;
  checkOrders(state);
  return true;
}

export function spreadCompost(state, plot) {
  if (state.compost <= 0) { state.message = 'No compost left — harvests make more.'; return false; }
  if (!plot.cropId) { state.message = 'Compost helps a growing crop — plant first.'; return false; }
  if (!spendEnergy(state, 1)) return false;
  state.compost -= 1;
  state.compostUsedEver += 1;
  plot.composted = true;
  state.focusPlot = plot.index;
  state.message = `${cropById(plot.cropId).name} will grow 50% faster.`;
  return true;
}

// One night of growth for a single bed, shared by endDay and the demo
// scenes: a soaked or damp bed grows, a dry bed stalls and wilts.
export function growPlotOvernight(state, plot) {
  if (!plot.cropId) return;
  const crop = cropById(plot.cropId);
  if (plot.moisture > 0) {
    let rate = seasonGrowthRate(crop, currentSeason(state).id);
    if (plot.composted) rate *= 1.5;
    plot.progress += rate;
    plot.dryDays = 0;
  } else {
    plot.dryDays += 1;
    if (plot.dryDays >= 3) {
      plot.progress = Math.max(0, plot.progress - 1); // wilting sets it back
      plot.dryDays = 1;
    }
  }
  plot.moisture = Math.max(0, plot.moisture - 1); // soil dries a step each night
}

export function sellBasket(state) {
  let earned = 0;
  for (const crop of CROPS) {
    const n = state.basket[crop.id];
    if (n > 0) {
      earned += n * crop.sellPrice * seasonPriceMultiplier(crop, currentSeason(state).id);
      state.basket[crop.id] = 0;
    }
  }
  if (earned === 0) { state.message = 'The basket is empty — harvest something first.'; return 0; }
  state.coins += earned;
  state.message = `Sold the harvest for ${earned} coins!`;
  return earned;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) { state.message = 'Not enough coins for that seed.'; return false; }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.selectedCropId = cropId;
  state.message = `Bought a ${crop.name} seed.`;
  return true;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.upgrades[upgradeId]) return false;
  if (state.coins < up.price) { state.message = `${up.name} costs ${up.price} coins.`; return false; }
  state.coins -= up.price;
  state.upgrades[upgradeId] = true;
  state.message = `${up.name} is yours! ${up.blurb}.`;
  return true;
}

// --- Seasonal orders -------------------------------------------------------
// Three standing orders ask for crops the season rewards; filling one pays
// a bonus and nudges the island's healing along.

export function refreshOrders(state) {
  const seasonId = currentSeason(state).id;
  const pool = CROPS.filter((c) => c.season === seasonId || nextRandom(state) < 0.35);
  state.orders = [];
  for (let i = 0; i < 3; i++) {
    const crop = pool[Math.floor(nextRandom(state) * pool.length)] || CROPS[i];
    const need = 3 + Math.floor(nextRandom(state) * 4);
    state.orders.push({
      cropId: crop.id,
      need,
      reward: need * crop.sellPrice * 2,
      daysLeft: 4 + Math.floor(nextRandom(state) * 5),
      done: false,
    });
  }
}

export function orderProgress(state, order) {
  return Math.min(order.need, state.basket[order.cropId]);
}

export function checkOrders(state) {
  for (const order of state.orders) {
    if (!order.done && state.basket[order.cropId] >= order.need) {
      state.basket[order.cropId] -= order.need;
      state.coins += order.reward;
      order.done = true;
      state.banner = `ORDER COMPLETE!  +${order.reward} coins`;
      state.message = `Order filled: ${order.need} ${cropById(order.cropId).name} delivered.`;
    }
  }
}

// --- The day cycle ---------------------------------------------------------

export function endDay(state) {
  state.banner = '';
  state.wateringPlot = -1;
  for (const plot of state.plots) growPlotOvernight(state, plot);
  if (state.upgrades.sprinkler) {
    const dry = state.plots.filter((p) => p.cropId && p.moisture === 0).slice(0, 4);
    for (const p of dry) p.moisture = 2;
  }
  for (const order of state.orders) {
    if (!order.done) {
      order.daysLeft -= 1;
      if (order.daysLeft <= 0) order.done = true; // expired; replaced below
    }
  }
  state.day += 1;
  state.energy = ENERGY_PER_DAY;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % 4;
    if (state.seasonIndex === 0) state.year += 1;
    state.banner = `${currentSeason(state).name} HAS COME TO THE ISLE`;
    refreshOrders(state);
  } else if (state.orders.every((o) => o.done)) {
    refreshOrders(state);
  }
  const roll = nextRandom(state);
  state.weather = currentSeason(state).id === 'winter' ? (roll < 0.4 ? 'snow' : 'sun') : (roll < 0.22 ? 'rain' : 'sun');
  if (state.weather === 'rain') {
    for (const plot of state.plots) { plot.moisture = 2; plot.dryDays = 0; }
    state.message = 'Rain! Every bed is soaked for free.';
  } else if (state.weather === 'snow') {
    state.message = 'Snow dusts the isle. Winter crops love this.';
  } else {
    state.message = `Day ${state.day} of ${currentSeason(state).name}. Isle green: ${islandGreenness(state)}%.`;
  }
  return state;
}

// The one verb the mouse and keyboard share: apply the selected tool to a bed.
export function applyToolToPlot(state, plot, at) {
  if (state.tool === 'plant') return plantSeed(state, plot, state.selectedCropId);
  if (state.tool === 'water') return state.upgrades.bigCan ? waterWithBigCan(state, plot) : waterPlot(state, plot);
  if (state.tool === 'harvest') return harvestPlot(state, plot, at);
  if (state.tool === 'compost') return spreadCompost(state, plot);
  return false;
}
