// Mossgrove Garden — game state.
// One plain object holds everything the game needs to draw and to play.
// No DOM, no globals besides the state itself.

import {
  CROPS, DAYS_PER_SEASON, GRID_COLS, GRID_ROWS, START_COINS,
  WATER_CAN_MAX,
} from './config.js';

export function makeEmptyPlot() {
  return {
    crop: null,      // crop id or null
    growth: 0,       // growth points earned so far
    watered: false,  // watered today
    dryDays: 0,      // consecutive days without water
    weed: false,
    pest: false,
    withered: false,
  };
}

export function createGameState() {
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) row.push(makeEmptyPlot());
    plots.push(row);
  }
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = crop.id === 'turnip' ? 6 : 3;
    harvest[crop.id] = 0;
  }
  return {
    screen: 'title',        // 'title' | 'play' | 'season' | 'over'
    day: 1,                 // 1..40
    seasonIndex: 0,         // 0..3
    coins: START_COINS,
    coinsEarned: 0,
    score: 0,
    harvestedTotal: 0,
    water: WATER_CAN_MAX,
    plots,
    seeds,
    harvest,
    selectedCrop: CROPS[0].id,
    tool: 'water',          // 'water' | 'hand'
    message: 'Welcome to Mossgrove Garden! Pick a seed, then click a bed to plant it.',
    messageKind: 'info',    // 'info' | 'good' | 'bad'
    seasonSummary: null,    // filled when a season ends
    muted: false,
    cursor: { x: -1, y: -1, inside: false },
    waterAnim: [],          // falling droplet particles {x, y, vy, life}
    sparkles: [],           // harvest sparkle particles {x, y, life}
    hoverPlot: null,        // {r, c} or null
  };
}

export function seasonOf(state) {
  return Math.floor((state.day - 1) / DAYS_PER_SEASON) % 4;
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function totalDays() {
  return DAYS_PER_SEASON * 4;
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// Days a crop needs in the current season (favourite: one faster).
export function growDaysFor(state, crop) {
  const season = ['spring', 'summer', 'autumn', 'winter'][seasonOf(state)];
  if (crop.favourite === season) return Math.max(1, crop.growDays - 1);
  if (season === 'winter') return crop.growDays + 1;
  return crop.growDays;
}

// Growth stage 0..4 of a plot, from its growth points.
export function stageOf(state, plot) {
  if (!plot.crop) return 0;
  const crop = cropById(plot.crop);
  const need = growDaysFor(state, crop);
  if (plot.growth <= 0) return 1;
  if (plot.growth < need * 0.45) return 2;
  if (plot.growth < need) return 3;
  return 4;
}

export function isMature(state, plot) {
  return plot.crop !== null && stageOf(state, plot) === 4;
}

export function plotCenter(r, c) {
  return { x: 0, y: 0, r, c }; // filled in by render; kept here for typing clarity
}
