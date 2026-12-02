// crop-catalog.js — the eight original crops of Bloomhaven Isle.
// Each crop: how many watered days it needs, the season that loves it
// (double price, full-speed growth), its seed price and harvest price,
// and the colours its fruit is drawn with at every growth stage.

export const SEASONS = [
  { id: 'spring', name: 'SPRING', icon: '❀', tint: '#ffd9ec' },
  { id: 'summer', name: 'SUMMER', icon: '☀', tint: '#ffe9a8' },
  { id: 'autumn', name: 'AUTUMN', icon: '🍂', tint: '#ffc98a' },
  { id: 'winter', name: 'WINTER', icon: '❄', tint: '#cfe9ff' },
];

export const DAYS_PER_SEASON = 14;

// fruit: 'berry' | 'melon' | 'pepper' | 'pod' | 'corn' | 'root' | 'flower' | 'cabbage'
export const CROPS = [
  { id: 'sunberry',   name: 'Sunberry',    fruit: 'berry',   season: 'spring', growDays: 3, seedPrice: 4,  sellPrice: 14, yieldN: 2, fruitColor: '#e83e4d', fruitDark: '#a81f30', leafColor: '#3f9e3f' },
  { id: 'honeybloom', name: 'Honeybloom',  fruit: 'flower',  season: 'spring', growDays: 4, seedPrice: 6,  sellPrice: 22, yieldN: 1, fruitColor: '#ffb62e', fruitDark: '#d97f06', leafColor: '#57b24a' },
  { id: 'moonmelon',  name: 'Moonmelon',   fruit: 'melon',   season: 'summer', growDays: 5, seedPrice: 9,  sellPrice: 38, yieldN: 1, fruitColor: '#7fd4e8', fruitDark: '#3d93ad', leafColor: '#2f8f57' },
  { id: 'emberpepper',name: 'Emberpepper', fruit: 'pepper',  season: 'summer', growDays: 4, seedPrice: 7,  sellPrice: 26, yieldN: 2, fruitColor: '#ff7a26', fruitDark: '#c24e08', leafColor: '#3d9b4f' },
  { id: 'goldcorn',   name: 'Goldcorn',    fruit: 'corn',    season: 'autumn', growDays: 6, seedPrice: 8,  sellPrice: 34, yieldN: 2, fruitColor: '#ffd23e', fruitDark: '#d9a40f', leafColor: '#6db83c' },
  { id: 'violetroot', name: 'Violetroot',  fruit: 'root',    season: 'autumn', growDays: 4, seedPrice: 5,  sellPrice: 20, yieldN: 2, fruitColor: '#9b5de5', fruitDark: '#6d34b8', leafColor: '#4aa864' },
  { id: 'frostpea',   name: 'Frostpea',    fruit: 'pod',     season: 'winter', growDays: 3, seedPrice: 5,  sellPrice: 18, yieldN: 3, fruitColor: '#a8e6ff', fruitDark: '#5fb2d9', leafColor: '#3e9e7a' },
  { id: 'cloudcabbage',name: 'Cloudcabbage',fruit: 'cabbage',season: 'winter', growDays: 5, seedPrice: 8,  sellPrice: 32, yieldN: 1, fruitColor: '#eaf6e3', fruitDark: '#9ccb8e', leafColor: '#5db35f' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

// Growth stage 0..3 from accumulated growth points (0 = seed in the soil,
// 1 = sprout, 2 = leafy and budding, 3 = ripe and ready to harvest).
export function stageOf(plot) {
  if (!plot.cropId) return -1;
  const need = cropById(plot.cropId).growDays;
  if (plot.progress >= need) return 3;
  if (plot.progress >= need * 0.5) return 2;
  if (plot.progress > 0) return 1;
  return 0;
}

export function isRipe(plot) {
  return stageOf(plot) === 3;
}

// A crop in its favourite season sells for double and grows at full speed;
// out of season it still grows, at half speed, for its base price.
export function seasonPriceMultiplier(crop, seasonId) {
  return crop.season === seasonId ? 2 : 1;
}

export function seasonGrowthRate(crop, seasonId) {
  return crop.season === seasonId ? 1 : 0.5;
}

export function seasonFavourites(seasonId) {
  return CROPS.filter((c) => c.season === seasonId);
}
