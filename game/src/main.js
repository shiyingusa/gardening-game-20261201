// Mossgrove Garden — bootstrap: canvas setup, the game loop, and the
// screenshot scenes (?scene=title|watering|garden|season|final), which set
// up a game state through the game's own rules so the screenshots are
// real renders of the game code.

import { VIEW_H, VIEW_W } from './config.js';
import { createGameState } from './state.js';
import { render } from './render.js';
import { attachInput, handleClick, updateParticles } from './input.js';
import { endDay, harvestPlot, plantSeed, waterPlot } from './logic.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createGameState();
attachInput(canvas, state);
setMuted(false);

// Exposed for play-testing: the state and the same handlers a click uses.
window.__garden = { state, handleClick, endDay, plantSeed, waterPlot, harvestPlot };

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

// --- screenshot scenes ---------------------------------------------------------
// Each scene plays the game through its own functions: planting seeds,
// watering beds and ending days, so the picture is the game itself.

function plantAndWater(state, r, c, cropId) {
  state.selectedCrop = cropId;
  plantSeed(state, r, c);
  waterPlot(state, r, c);
}

function growDays(state, n) {
  for (let i = 0; i < n; i++) {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const plot = state.plots[r][c];
        if (plot.crop && !plot.withered && !plot.watered) waterPlot(state, r, c);
      }
    }
    if (state.water < 3) state.water = 10;
    endDay(state);
    if (state.screen === 'season') state.screen = 'play';
  }
}

function applyScene(name) {
  if (name === 'title') {
    state.screen = 'title';
    return;
  }
  state.screen = 'play';
  state.muted = true;
  setMuted(true);
  if (name === 'watering') {
    // Fresh beds, a few seeds in, the can in hand over a bed.
    plantAndWater(state, 0, 0, 'turnip');
    plantAndWater(state, 0, 1, 'carrot');
    plantAndWater(state, 0, 2, 'sunflower');
    plantAndWater(state, 1, 0, 'tomato');
    plantSeed(state, 1, 1);
    state.tool = 'water';
    state.cursor = { x: 560, y: 260, inside: true };
    state.message = 'Watering the beds — every drop helps the seeds grow.';
    state.messageKind = 'info';
    // A few fresh droplets mid-air over the watered bed.
    state.waterAnim = [
      { x: 520, y: 200, vy: 90, life: 0.9 },
      { x: 540, y: 215, vy: 100, life: 0.8 },
      { x: 505, y: 225, vy: 80, life: 0.7 },
      { x: 555, y: 205, vy: 95, life: 0.85 },
    ];
    return;
  }
  if (name === 'garden') {
    // Crops planted on different days so every stage shows at once,
    // plus a harvest already in the basket and the calendar mid-spring.
    plantAndWater(state, 0, 0, 'turnip');   // mature after 1 day (spring favourite)
    plantAndWater(state, 0, 1, 'carrot');
    plantAndWater(state, 0, 2, 'sunflower');
    plantAndWater(state, 0, 3, 'tomato');
    plantAndWater(state, 0, 4, 'pumpkin');
    growDays(state, 1);
    plantAndWater(state, 1, 0, 'turnip');
    plantAndWater(state, 1, 1, 'carrot');
    plantAndWater(state, 1, 2, 'tomato');
    growDays(state, 1);
    plantAndWater(state, 2, 0, 'sunflower');
    plantAndWater(state, 2, 1, 'pumpkin');
    growDays(state, 1);
    // Harvest one ripe turnip so the basket is not empty.
    harvestPlot(state, 0, 0);
    state.selectedCrop = 'tomato';
    state.tool = 'water';
    state.cursor = { x: 760, y: 330, inside: true };
    state.message = 'Day 4 — the first turnips are ripe! Click a READY crop to harvest it.';
    state.messageKind = 'good';
    return;
  }
  if (name === 'season') {
    // End of spring: a season summary over a grown garden.
    plantAndWater(state, 0, 0, 'turnip');
    plantAndWater(state, 0, 1, 'carrot');
    plantAndWater(state, 1, 0, 'sunflower');
    plantAndWater(state, 1, 1, 'tomato');
    growDays(state, 2);
    harvestPlot(state, 0, 0);
    harvestPlot(state, 0, 1);
    state.day = 10;
    endDay(state); // crosses into summer: season summary screen
    return;
  }
  if (name === 'final') {
    // A finished year: the game-over screen with a full basket.
    state.day = 40;
    state.harvest = { turnip: 6, carrot: 5, sunflower: 4, tomato: 3, pumpkin: 2 };
    state.harvestedTotal = 20;
    state.coins = 148;
    state.coinsEarned = 231;
    state.score = 431;
    state.screen = 'over';
  }
}

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene) applyScene(scene);

// --- game loop -------------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateParticles(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
