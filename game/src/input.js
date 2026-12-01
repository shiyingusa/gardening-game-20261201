// Mossgrove Garden — mouse and keyboard input.
// Clicks are hit-tested against the rectangles render.js draws, so what
// you see is what you can click.

import { CROPS, GRID_COLS, GRID_ROWS, WATER_CAN_MAX } from './config.js';
import { isMature } from './state.js';
import {
  buySeed, clearPlot, continueAfterSeason, endDay, harvestPlot,
  plantSeed, refillCan, restartGame, setMessage, waterPlot,
} from './logic.js';
import {
  continueButtonRect, endDayRect, muteRect, plotRect, pointIn,
  pondRect, restartButtonRect, seedRowRect, startButtonRect,
  toolButtonRect,
} from './render.js';
import {
  playDay, playError, playHarvest, playPlant, playWater, playWeed,
  setMuted,
} from './audio.js';

export function attachInput(canvas, state) {
  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    state.cursor.x = p.x;
    state.cursor.y = p.y;
    state.cursor.inside = true;
    state.hoverPlot = plotAtPoint(state, p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    state.cursor.inside = false;
    state.hoverPlot = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    handleClick(state, p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    handleKey(state, event.key);
  });
}

function plotAtPoint(state, x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (pointIn(plotRect(r, c), x, y)) return { r, c };
    }
  }
  return null;
}

function spawnWaterDrops(state, x, y) {
  for (let i = 0; i < 10; i++) {
    state.waterAnim.push({
      x: x - 30 + Math.random() * 44,
      y: y - 30 + Math.random() * 12,
      vy: 90 + Math.random() * 60,
      life: 1,
    });
  }
}

function spawnSparkles(state, x, y) {
  for (let i = 0; i < 12; i++) {
    state.sparkles.push({
      x: x - 30 + Math.random() * 60,
      y: y - 30 + Math.random() * 60,
      life: 1,
    });
  }
}

// One click on a bed does what the active tool says: the watering can
// waters, the hand pulls weeds / picks ripe crops / clears withered ones.
// Clicking an empty bed with either tool plants the selected seed.
function clickPlot(state, r, c) {
  const plot = state.plots[r][c];
  const rect = plotRect(r, c);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (state.tool === 'water') {
    if (!plot.crop) {
      if (plantSeed(state, r, c)) playPlant();
      else playError();
      return;
    }
    if (isMature(state, plot)) {
      if (harvestPlot(state, r, c)) {
        playHarvest();
        spawnSparkles(state, cx, cy);
      } else playError();
      return;
    }
    if (waterPlot(state, r, c)) {
      playWater();
      spawnWaterDrops(state, cx, cy);
    } else playError();
    return;
  }
  // Hand tool.
  if (!plot.crop && !plot.weed && !plot.withered) {
    if (plantSeed(state, r, c)) playPlant();
    else playError();
    return;
  }
  const hadWeed = plot.weed;
  const hadPest = plot.pest;
  if (clearPlot(state, r, c)) {
    if (hadWeed || hadPest) playWeed();
    else {
      playHarvest();
      spawnSparkles(state, cx, cy);
    }
  } else playError();
}

export function handleClick(state, x, y) {
  if (state.screen === 'title') {
    if (pointIn(startButtonRect(), x, y)) {
      state.screen = 'play';
      setMessage(state, 'Pick a seed on the left, then click a bed to plant it.');
      playDay();
    }
    return;
  }
  if (state.screen === 'season') {
    if (pointIn(continueButtonRect(), x, y)) continueAfterSeason(state);
    return;
  }
  if (state.screen === 'over') {
    if (pointIn(restartButtonRect(), x, y)) {
      restartGame(state);
      setMessage(state, 'A fresh year! Pick a seed and plant the first bed.');
    }
    return;
  }

  // Play screen.
  const plot = plotAtPoint(state, x, y);
  if (plot) {
    clickPlot(state, plot.r, plot.c);
    return;
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (pointIn(seedRowRect(i), x, y)) {
      const crop = CROPS[i];
      if (state.selectedCrop === crop.id) {
        // Clicking the selected seed again buys one more.
        if (buySeed(state, crop.id)) playPlant();
        else playError();
      } else {
        state.selectedCrop = crop.id;
        setMessage(state, `${crop.name} selected — ${crop.blurb}`);
      }
      return;
    }
  }
  if (pointIn(toolButtonRect('water'), x, y)) {
    state.tool = 'water';
    setMessage(state, 'Watering can in hand. Click a bed to water it.');
    return;
  }
  if (pointIn(toolButtonRect('hand'), x, y)) {
    state.tool = 'hand';
    setMessage(state, 'Hand ready. Pull weeds, shoo aphids, pick ripe crops.');
    return;
  }
  if (pointIn(pondRect(), x, y)) {
    if (refillCan(state)) playWater();
    else playError();
    return;
  }
  if (pointIn(endDayRect(), x, y)) {
    if (endDay(state)) playDay();
    return;
  }
  if (pointIn(muteRect(), x, y)) {
    state.muted = !state.muted;
    setMuted(state.muted);
    setMessage(state, state.muted ? 'Sound off.' : 'Sound on.');
  }
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (state.screen === 'title') {
    if (k === ' ' || k === 'enter') {
      state.screen = 'play';
      setMessage(state, 'Pick a seed on the left, then click a bed to plant it.');
      playDay();
    }
    return;
  }
  if (state.screen === 'season') {
    if (k === ' ' || k === 'enter') continueAfterSeason(state);
    return;
  }
  if (state.screen === 'over') {
    if (k === ' ' || k === 'enter' || k === 'r') restartGame(state);
    return;
  }
  const crop = CROPS.find((c) => c.key === k);
  if (crop) {
    state.selectedCrop = crop.id;
    setMessage(state, `${crop.name} selected — ${crop.blurb}`);
    return;
  }
  if (k === 'w') {
    state.tool = 'water';
    setMessage(state, 'Watering can in hand. Click a bed to water it.');
  } else if (k === 'h') {
    state.tool = 'hand';
    setMessage(state, 'Hand ready. Pull weeds, shoo aphids, pick ripe crops.');
  } else if (k === 'r') {
    if (refillCan(state)) playWater();
    else playError();
  } else if (k === ' ') {
    if (endDay(state)) playDay();
  } else if (k === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    setMessage(state, state.muted ? 'Sound off.' : 'Sound on.');
  }
}

export function updateParticles(state, dt) {
  for (const d of state.waterAnim) {
    d.y += d.vy * dt;
    d.life -= dt * 2.2;
  }
  state.waterAnim = state.waterAnim.filter((d) => d.life > 0 && d.y < 720);
  for (const s of state.sparkles) {
    s.life -= dt * 1.6;
  }
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
}
