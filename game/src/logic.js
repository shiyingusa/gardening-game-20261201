// Mossgrove Garden — the rules: planting, watering, harvesting,
// weeds and pests, and what happens when a day ends.

import {
  CROPS, DAYS_PER_SEASON, GRID_COLS, GRID_ROWS, PEST_CHANCE_PER_DAY,
  SCORE_PER_COIN_EARNED, SCORE_PER_HARVEST, WATER_CAN_MAX,
  WATER_PER_PLOT, WEED_CHANCE_PER_DAY, WITHER_AFTER_DRY_DAYS,
} from './config.js';
import {
  createGameState, cropById, growDaysFor, isMature, makeEmptyPlot,
  seasonOf, stageOf, totalDays,
} from './state.js';

export function setMessage(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

export function plotAt(state, r, c) {
  if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return null;
  return state.plots[r][c];
}

// --- planting ---------------------------------------------------------------

export function plantSeed(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return false;
  if (plot.withered) {
    setMessage(state, 'That bed holds a withered plant. Clear it with the hand tool first.', 'bad');
    return false;
  }
  if (plot.crop) {
    setMessage(state, 'Something is already growing there.', 'bad');
    return false;
  }
  const crop = cropById(state.selectedCrop);
  if (!crop) return false;
  if (state.seeds[crop.id] <= 0) {
    setMessage(state, `No ${crop.name} seeds left — buy more in the seed pouch (click a seed).`, 'bad');
    return false;
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  setMessage(state, `Planted a ${crop.name} seed. Water it so it can grow!`, 'good');
  return true;
}

// Buying a seed costs coins and adds one to the pouch.
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedCost) {
    setMessage(state, `Not enough coins for a ${crop.name} seed (needs ${crop.seedCost}).`, 'bad');
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[crop.id] += 1;
  state.selectedCrop = crop.id;
  setMessage(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`, 'good');
  return true;
}

// --- watering ----------------------------------------------------------------

export function waterPlot(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return false;
  if (state.water < WATER_PER_PLOT) {
    setMessage(state, 'The can is empty! Click the pond (or press R) to refill.', 'bad');
    return false;
  }
  if (!plot.crop) {
    setMessage(state, 'Nothing planted there yet — pick a seed and plant it first.', 'bad');
    return false;
  }
  if (plot.withered) {
    setMessage(state, 'That plant has withered. Clear it with the hand tool.', 'bad');
    return false;
  }
  if (plot.watered) {
    setMessage(state, 'Already watered today. It will drink overnight.', 'info');
    return false;
  }
  state.water -= WATER_PER_PLOT;
  plot.watered = true;
  plot.dryDays = 0;
  return true;
}

export function refillCan(state) {
  if (state.water >= WATER_CAN_MAX) {
    setMessage(state, 'The watering can is already full.', 'info');
    return false;
  }
  state.water = WATER_CAN_MAX;
  setMessage(state, 'Refilled the watering can at the pond.', 'good');
  return true;
}

// --- weeds, pests, clearing ---------------------------------------------------

export function clearPlot(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return false;
  if (plot.weed) {
    plot.weed = false;
    setMessage(state, 'Pulled the weed. The bed can breathe again.', 'good');
    return true;
  }
  if (plot.pest) {
    plot.pest = false;
    setMessage(state, 'Sh ooed the aphids away. The plant is safe.', 'good');
    return true;
  }
  if (plot.withered) {
    state.plots[r][c] = makeEmptyPlot();
    setMessage(state, 'Cleared the withered plant. The bed is ready again.', 'good');
    return true;
  }
  if (plot.crop && isMature(state, plot)) {
    return harvestPlot(state, r, c);
  }
  if (plot.crop) {
    setMessage(state, 'That plant is still growing — let it be, or water it.', 'info');
    return false;
  }
  setMessage(state, 'An empty bed. Plant a seed here!', 'info');
  return false;
}

export function harvestPlot(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot || !plot.crop) return false;
  if (!isMature(state, plot)) {
    setMessage(state, 'Not ripe yet — wait for it to grow.', 'bad');
    return false;
  }
  const crop = cropById(plot.crop);
  state.coins += crop.sellPrice;
  state.coinsEarned += crop.sellPrice;
  state.score += crop.sellPrice * SCORE_PER_COIN_EARNED + SCORE_PER_HARVEST;
  state.harvest[crop.id] += 1;
  state.harvestedTotal += 1;
  state.plots[r][c] = makeEmptyPlot();
  setMessage(state, `Harvested a ${crop.name} for ${crop.sellPrice} coins!`, 'good');
  return true;
}

// --- the day turns -------------------------------------------------------------

function spawnWeedsAndPests(state) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const plot = state.plots[r][c];
      // Weeds only trouble beds that hold a crop; empty beds stay clean.
      if (!plot.crop || plot.withered) continue;
      if (!plot.weed && Math.random() < WEED_CHANCE_PER_DAY) plot.weed = true;
      if (!plot.pest && stageOf(state, plot) >= 2 && Math.random() < PEST_CHANCE_PER_DAY) {
        plot.pest = true;
      }
    }
  }
}

export function endDay(state) {
  if (state.screen !== 'play') return false;
  const seasonBefore = seasonOf(state);
  let grew = 0;
  let withered = 0;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const plot = state.plots[r][c];
      if (!plot.crop || plot.withered) continue;
      if (plot.weed) {
        // Weeds steal the water: a weedy bed does not grow today.
        plot.watered = false;
        plot.dryDays += 1;
      } else if (plot.watered) {
        plot.growth += 1;
        plot.dryDays = 0;
        grew += 1;
      } else {
        plot.dryDays += 1;
      }
      if (plot.pest) plot.growth = Math.max(0, plot.growth - 0.5);
      if (plot.dryDays >= WITHER_AFTER_DRY_DAYS) {
        plot.withered = true;
        withered += 1;
      }
      plot.watered = false;
    }
  }
  state.day += 1;
  spawnWeedsAndPests(state);

  if (state.day > totalDays()) {
    state.screen = 'over';
    setMessage(state, 'The year is over — what a garden!', 'good');
    return true;
  }
  const seasonAfter = seasonOf(state);
  if (seasonAfter !== seasonBefore) {
    const names = ['Spring', 'Summer', 'Autumn', 'Winter'];
    state.seasonSummary = {
      season: names[seasonBefore],
      harvested: state.harvestedTotal,
      coins: state.coins,
      coinsEarned: state.coinsEarned,
    };
    state.screen = 'season';
    setMessage(state, `${names[seasonBefore]} has ended — ${names[seasonAfter]} begins!`, 'good');
    return true;
  }
  const bits = [];
  if (grew > 0) bits.push(`${grew} plant${grew > 1 ? 's' : ''} grew`);
  if (withered > 0) bits.push(`${withered} withered from thirst`);
  setMessage(
    state,
    bits.length > 0 ? `Day ${state.day} dawns. ${bits.join(', ')}.` : `Day ${state.day} dawns. Water your beds!`,
    withered > 0 ? 'bad' : 'info',
  );
  return true;
}

export function continueAfterSeason(state) {
  if (state.screen === 'season') state.screen = 'play';
}

export function restartGame(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.screen = 'play';
}

export function availableCrops() {
  return CROPS;
}
