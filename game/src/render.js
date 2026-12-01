// Mossgrove Garden — everything drawn on the canvas: the top bar with
// coins, score and the season calendar, the seed pouch sidebar, the beds,
// the pond panel, the message bar, and the title / season / game-over
// screens. All art is canvas shapes; all text is system fonts.

import {
  CROPS, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y, GRID_COLS, GRID_ROWS,
  PLOT_GAP, PLOT_SIZE, SEASONS, VIEW_H, VIEW_W, WATER_CAN_MAX,
} from './config.js';
import {
  cropById, dayInSeason, isMature, seasonOf, stageOf, totalDays,
} from './state.js';
import { drawHandCursor, drawPlant, drawWateringCan } from './plants.js';

// --- geometry shared with input.js -------------------------------------------

export function plotRect(r, c) {
  return {
    x: GARDEN_X + c * (PLOT_SIZE + PLOT_GAP),
    y: GARDEN_Y + r * (PLOT_SIZE + PLOT_GAP),
    w: PLOT_SIZE,
    h: PLOT_SIZE,
  };
}

export function seedRowRect(i) {
  return { x: 12, y: 108 + i * 62, w: 184, h: 54 };
}

export function toolButtonRect(tool) {
  return tool === 'water'
    ? { x: 12, y: 452, w: 88, h: 44 }
    : { x: 108, y: 452, w: 88, h: 44 };
}

export function pondRect() {
  return { x: 1084, y: 96, w: 180, h: 120 };
}

export function endDayRect() {
  return { x: 1120, y: 656, w: 144, h: 48 };
}

export function muteRect() {
  return { x: 1064, y: 656, w: 44, h: 48 };
}

export function startButtonRect() {
  return { x: VIEW_W / 2 - 130, y: 540, w: 260, h: 62 };
}

export function continueButtonRect() {
  return { x: VIEW_W / 2 - 130, y: 470, w: 260, h: 56 };
}

export function restartButtonRect() {
  return { x: VIEW_W / 2 - 130, y: 540, w: 260, h: 62 };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// --- small drawing helpers -----------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// --- background ------------------------------------------------------------------

function drawBackground(ctx, state) {
  const season = SEASONS[seasonOf(state)];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, season.light);
  sky.addColorStop(0.45, '#f4fbf0');
  sky.addColorStop(1, '#dcecc8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Soft grass at the bottom.
  ctx.fillStyle = '#b8d98a';
  ctx.fillRect(0, 636, VIEW_W, VIEW_H - 636);
  ctx.fillStyle = '#a5cc74';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % VIEW_W;
    const y = 646 + ((i * 37) % 60);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- top bar: title, coins, score, day, season calendar ---------------------------

function drawCalendar(ctx, state) {
  const x0 = 712;
  const y0 = 12;
  const cell = 10;
  const gap = 2;
  text(ctx, 'Season calendar', x0, y0 + 4, 11, '#5a6b4a', 'left', '700');
  for (let s = 0; s < 4; s++) {
    const season = SEASONS[s];
    const sx = x0 + s * (DAYS_PER_SEASON * (cell + gap) + 14);
    text(ctx, season.name.slice(0, 3), sx, y0 + 18, 10, season.color, 'left', '700');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = sx + d * (cell + gap);
      const cy = y0 + 32;
      ctx.fillStyle = day < state.day ? season.color : '#ffffff';
      ctx.globalAlpha = day < state.day ? 0.85 : 0.9;
      roundRect(ctx, cx, cy, cell, cell, 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = season.color;
      ctx.lineWidth = day === state.day ? 2.5 : 1;
      ctx.stroke();
      if (day === state.day) {
        ctx.fillStyle = '#2f3a26';
        ctx.beginPath();
        ctx.arc(cx + cell / 2, cy + cell / 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, 64, VIEW_W, 3);
  text(ctx, 'Mossgrove Garden', 16, 24, 24, '#3c5a2e', 'left', '800');
  text(ctx, 'Grow a year of seasons', 16, 48, 12, '#6b7f5e');
  // Coins
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, 300, 12, 132, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#e0b93c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(322, 32, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d00';
  ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 322, 32);
  text(ctx, `${state.coins} coins`, 342, 32, 16, '#6b5310', 'left', '800');
  // Score
  text(ctx, `Score ${state.score}`, 452, 32, 16, '#3c5a2e', 'left', '800');
  // Day
  text(ctx, `Day ${Math.min(state.day, totalDays())} / ${totalDays()}`, 580, 32, 16, '#3c5a2e', 'left', '800');
  drawCalendar(ctx, state);
}

// --- sidebar: seed pouch and harvest basket ---------------------------------------

function drawSidebar(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, 8, 76, 192, 556, 12);
  ctx.fill();
  ctx.strokeStyle = '#cfe0b8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  text(ctx, 'Seed pouch', 20, 94, 15, '#3c5a2e', 'left', '800');
  text(ctx, 'Click a seed to buy · 1–5 to pick', 20, 112, 10, '#7a8a6d');
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#dcecc8' : '#f7fbf1';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#7fb069' : '#d5e2c2';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    drawPlant(ctx, crop.id, 4, r.x + 26, r.y + 40, 44);
    text(ctx, crop.name, r.x + 52, r.y + 16, 14, '#2f3a26', 'left', '700');
    text(ctx, `$${crop.sellPrice} · ${crop.growDays}d`, r.x + 52, r.y + 36, 11, '#6b7f5e');
    text(ctx, `x${state.seeds[crop.id]}`, r.x + r.w - 12, r.y + 16, 14, '#3c5a2e', 'right', '800');
    text(ctx, `seed $${crop.seedCost}`, r.x + r.w - 12, r.y + 36, 10, '#8a6d00', 'right');
  });

  // Tools
  text(ctx, 'Tools', 20, 436, 15, '#3c5a2e', 'left', '800');
  for (const tool of ['water', 'hand']) {
    const r = toolButtonRect(tool);
    const active = state.tool === tool;
    ctx.fillStyle = active ? '#4e7d96' : '#eef3e6';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#2f5568' : '#cfe0b8';
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.stroke();
    if (tool === 'water') {
      drawWateringCan(ctx, r.x + 28, r.y + 26, 0.55);
      text(ctx, 'Water', r.x + 50, r.y + 24, 13, active ? '#ffffff' : '#3c5a2e', 'left', '700');
    } else {
      drawHandCursor(ctx, r.x + 20, r.y + 24, 0.8);
      text(ctx, 'Hand', r.x + 42, r.y + 24, 13, active ? '#ffffff' : '#3c5a2e', 'left', '700');
    }
  }
  // Water level
  text(ctx, `Can: ${state.water}/${WATER_CAN_MAX}`, 20, 516, 12, '#3d6478', 'left', '700');
  ctx.fillStyle = '#dcebf2';
  roundRect(ctx, 12, 528, 184, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4e9ec4';
  roundRect(ctx, 12, 528, 184 * (state.water / WATER_CAN_MAX), 12, 6);
  ctx.fill();

  // Harvest basket
  text(ctx, 'Harvest basket', 20, 566, 15, '#3c5a2e', 'left', '800');
  let y = 590;
  let any = false;
  for (const crop of CROPS) {
    if (state.harvest[crop.id] > 0) {
      any = true;
      drawPlant(ctx, crop.id, 4, 32, y + 8, 34);
      text(ctx, `${crop.name} x${state.harvest[crop.id]}`, 52, y + 8, 12, '#3c5a2e');
      y += 22;
    }
  }
  if (!any) text(ctx, 'Nothing harvested yet.', 20, 590, 12, '#7a8a6d');
  text(ctx, `Total harvested: ${state.harvestedTotal}`, 20, 620, 11, '#6b7f5e');
}

// --- garden beds -------------------------------------------------------------------

function drawPlot(ctx, state, r, c) {
  const plot = state.plots[r][c];
  const rect = plotRect(r, c);
  const hovered = state.hoverPlot && state.hoverPlot.r === r && state.hoverPlot.c === c;
  // Soil
  ctx.fillStyle = plot.watered ? '#6b4a2a' : '#8a6b46';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffffff' : '#7a5c36';
  ctx.lineWidth = hovered ? 3 : 1.5;
  ctx.stroke();
  // Furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + (rect.h / 4) * i);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + (rect.h / 4) * i);
    ctx.stroke();
  }
  const cx = rect.x + rect.w / 2;
  const soilY = rect.y + rect.h - 18;
  if (plot.withered) {
    ctx.strokeStyle = '#5c4322';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 12, soilY);
    ctx.lineTo(cx - 20, soilY - 22);
    ctx.moveTo(cx + 4, soilY);
    ctx.lineTo(cx + 14, soilY - 16);
    ctx.stroke();
    text(ctx, 'withered', cx, rect.y + 18, 11, '#e8dcc0', 'center', '700');
    return;
  }
  if (plot.crop) {
    const stage = stageOf(state, plot);
    drawPlant(ctx, plot.crop, stage, cx, soilY, stage === 4 ? 96 : 78);
    if (stage === 4) {
      ctx.fillStyle = 'rgba(242,183,5,0.9)';
      roundRect(ctx, rect.x + rect.w / 2 - 34, rect.y + 8, 68, 20, 10);
      ctx.fill();
      text(ctx, 'READY', cx, rect.y + 19, 11, '#4a3400', 'center', '800');
    } else {
      const crop = cropById(plot.crop);
      const need = crop.growDays;
      text(ctx, `${crop.name} · ${stageOf(state, plot) === 1 ? 'seed' : stageOf(state, plot) === 2 ? 'sprout' : 'growing'}`, cx, rect.y + 14, 10, '#e8dcc0', 'center', '700');
    }
    if (plot.watered) {
      ctx.fillStyle = '#7ec8e3';
      ctx.beginPath();
      ctx.arc(rect.x + rect.w - 16, rect.y + rect.h - 14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('~', rect.x + rect.w - 16, rect.y + rect.h - 13);
    }
  } else {
    text(ctx, 'empty bed', cx, rect.y + rect.h / 2, 12, 'rgba(255,255,255,0.45)', 'center');
  }
  if (plot.weed) {
    // Weed tuft in the corner.
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    for (const [dx, h] of [[-8, 16], [0, 22], [8, 15]]) {
      ctx.beginPath();
      ctx.moveTo(rect.x + 20 + dx, rect.y + 26);
      ctx.quadraticCurveTo(rect.x + 20 + dx + 3, rect.y + 26 - h, rect.x + 20 + dx + 6, rect.y + 26 - h - 4);
      ctx.stroke();
    }
    text(ctx, 'weed!', rect.x + 20, rect.y + 40, 10, '#c8e6c9', 'center', '700');
  }
  if (plot.pest) {
    ctx.fillStyle = '#ff5252';
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 18, rect.y + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', rect.x + rect.w - 18, rect.y + 23, 13, '#ffffff', 'center', '800');
    text(ctx, 'aphids', rect.x + rect.w - 18, rect.y + 40, 10, '#ffcdd2', 'center', '700');
  }
}

function drawGarden(ctx, state) {
  // Fence behind the beds.
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(GARDEN_X - 8, GARDEN_Y - 14, GRID_COLS * (PLOT_SIZE + PLOT_GAP) + 16, 8);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) drawPlot(ctx, state, r, c);
  }
}

// --- right panel: pond, season card -------------------------------------------------

function drawRightPanel(ctx, state) {
  const season = SEASONS[seasonOf(state)];
  // Pond
  const pond = pondRect();
  text(ctx, 'The pond', pond.x + 4, pond.y - 12, 15, '#3c5a2e', 'left', '800');
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath();
  ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2, pond.w / 2, pond.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5aa8cc';
  ctx.beginPath();
  ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2 + 8, pond.w / 2 - 16, pond.h / 2 - 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (const [rx, ry, rw] of [[-30, -12, 26], [18, 8, 30], [-6, 22, 20]]) {
    ctx.beginPath();
    ctx.ellipse(pond.x + pond.w / 2 + rx, pond.y + pond.h / 2 + ry, rw, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawWateringCan(ctx, pond.x + pond.w / 2 + 52, pond.y + pond.h - 26, 0.6);
  text(ctx, 'Click the pond (or R) to refill', pond.x + pond.w / 2, pond.y + pond.h + 16, 11, '#3d6478', 'center');

  // Season card
  const sy = 268;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, 1076, sy, 188, 150, 12);
  ctx.fill();
  ctx.strokeStyle = '#cfe0b8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `${season.name} · Day ${dayInSeason(state)} of ${DAYS_PER_SEASON}`, 1090, sy + 22, 14, season.color, 'left', '800');
  const favs = CROPS.filter((c) => c.favourite === season.key);
  text(ctx, 'Loves this season:', 1090, sy + 52, 12, '#3c5a2e', 'left', '700');
  favs.forEach((crop, i) => {
    drawPlant(ctx, crop.id, 4, 1106, sy + 88 + i * 30, 30);
    text(ctx, `${crop.name} — grows faster`, 1124, sy + 88 + i * 30, 11, '#3c5a2e');
  });
  text(ctx, 'Winter slows all crops.', 1090, sy + 134, 11, '#7a8a6d');

  // Tips
  const ty = 436;
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  roundRect(ctx, 1076, ty, 188, 196, 12);
  ctx.fill();
  text(ctx, 'How to play', 1090, ty + 22, 14, '#3c5a2e', 'left', '800');
  const tips = [
    '1–5 pick a seed, click a bed',
    'to plant it. Water: click a',
    'bed to water it. Crops grow',
    'overnight. Hand: pull weeds,',
    'shoo aphids, clear withered',
    'plants, pick ripe crops.',
    '2 dry days wither a plant.',
    'End Day when beds are watered.',
  ];
  tips.forEach((tip, i) => text(ctx, tip, 1090, ty + 46 + i * 17, 10, '#5a6b4a'));
}

// --- bottom bar ----------------------------------------------------------------------

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillRect(0, 644, VIEW_W, 76);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, 644, VIEW_W, 3);
  const colors = { info: '#3c5a2e', good: '#2e7d32', bad: '#b03a2e' };
  text(ctx, state.message, 16, 682, 15, colors[state.messageKind] || '#3c5a2e', 'left', '600');
  // Mute
  const mute = muteRect();
  ctx.fillStyle = '#eef3e6';
  roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#cfe0b8';
  ctx.stroke();
  text(ctx, state.muted ? 'Muted' : 'Sound', mute.x + mute.w / 2, mute.y + mute.h / 2, 11, '#3c5a2e', 'center', '700');
  // End Day
  const end = endDayRect();
  ctx.fillStyle = '#4e7d96';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#2f5568';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'End Day  →', end.x + end.w / 2, end.y + end.h / 2, 16, '#ffffff', 'center', '800');
}

// --- particles ------------------------------------------------------------------------

function drawParticles(ctx, state) {
  for (const d of state.waterAnim) {
    ctx.fillStyle = `rgba(80,160,220,${Math.max(0, d.life)})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of state.sparkles) {
    ctx.fillStyle = `rgba(242,183,5,${Math.max(0, s.life)})`;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.life * 6);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }
}

// --- screens ----------------------------------------------------------------------------

function drawTitleScreen(ctx, state) {
  drawBackground(ctx, state);
  // A little showcase garden behind the panel.
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 220;
    drawPlant(ctx, CROPS[i].id, 4, x, 560, 110);
  }
  ctx.fillStyle = 'rgba(47,58,38,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  roundRect(ctx, VIEW_W / 2 - 360, 84, 720, 520, 20);
  ctx.fill();
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 3;
  ctx.stroke();
  drawPlant(ctx, 'sunflower', 4, VIEW_W / 2 - 300, 190, 90);
  drawPlant(ctx, 'pumpkin', 4, VIEW_W / 2 + 300, 190, 90);
  text(ctx, 'Mossgrove Garden', VIEW_W / 2, 150, 46, '#3c5a2e', 'center', '800');
  text(ctx, 'A year of seasons in your own little garden', VIEW_W / 2, 200, 17, '#6b7f5e', 'center');
  const lines = [
    'Plant seeds in the beds, water them with your can, and watch them grow',
    'through sprout, leaf and fruit. Pull weeds, shoo aphids, harvest ripe crops',
    'for coins — and mind the seasons: every crop has a favourite one.',
    '',
    '40 days · 4 seasons · 5 crops · 1 watering can',
    'Mouse to plant, water and harvest · Keys 1–5 pick seeds',
    'W water · H hand · R refill · Space ends the day',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW_W / 2, 258 + i * 28, i === 4 ? 16 : 15, '#3c5a2e', 'center', i === 4 ? '800' : '500'));
  const btn = startButtonRect();
  ctx.fillStyle = '#4e7d96';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  text(ctx, 'Start gardening', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 20, '#ffffff', 'center', '800');
}

function drawSeasonScreen(ctx, state) {
  drawPlayScreen(ctx, state);
  ctx.fillStyle = 'rgba(47,58,38,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  roundRect(ctx, VIEW_W / 2 - 300, 130, 600, 400, 20);
  ctx.fill();
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 3;
  ctx.stroke();
  const sum = state.seasonSummary || { season: 'Spring', harvested: 0, coins: 0, coinsEarned: 0 };
  text(ctx, `${sum.season} has ended`, VIEW_W / 2, 190, 34, '#3c5a2e', 'center', '800');
  text(ctx, 'The garden rests, then wakes for the next season.', VIEW_W / 2, 232, 15, '#6b7f5e', 'center');
  const rows = [
    ['Crops harvested so far', `${sum.harvested}`],
    ['Coins in your pocket', `${sum.coins}`],
    ['Coins earned from harvests', `${sum.coinsEarned}`],
    ['Score', `${state.score}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 286 + i * 36;
    text(ctx, label, VIEW_W / 2 - 180, y, 16, '#3c5a2e', 'left');
    text(ctx, value, VIEW_W / 2 + 180, y, 16, '#3c5a2e', 'right', '800');
  });
  const btn = continueButtonRect();
  ctx.fillStyle = '#4e7d96';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  text(ctx, 'Begin the next season', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 18, '#ffffff', 'center', '800');
}

function drawGameOverScreen(ctx, state) {
  drawBackground(ctx, state);
  ctx.fillStyle = 'rgba(47,58,38,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  roundRect(ctx, VIEW_W / 2 - 320, 84, 640, 520, 20);
  ctx.fill();
  ctx.strokeStyle = '#e0b93c';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'A year in the garden', VIEW_W / 2, 140, 36, '#3c5a2e', 'center', '800');
  text(ctx, 'Winter has passed. The year is done — here is your harvest.', VIEW_W / 2, 182, 15, '#6b7f5e', 'center');
  const rows = [
    ['Final score', `${state.score}`],
    ['Crops harvested', `${state.harvestedTotal}`],
    ['Coins earned from harvests', `${state.coinsEarned}`],
    ['Coins left in your pocket', `${state.coins}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 240 + i * 38;
    text(ctx, label, VIEW_W / 2 - 200, y, 17, '#3c5a2e', 'left');
    text(ctx, value, VIEW_W / 2 + 200, y, 17, '#3c5a2e', 'right', '800');
  });
  let y = 410;
  text(ctx, 'Harvest basket', VIEW_W / 2, y, 15, '#3c5a2e', 'center', '800');
  y += 34;
  let x = VIEW_W / 2 - (CROPS.filter((c) => state.harvest[c.id] > 0).length * 90) / 2;
  let any = false;
  for (const crop of CROPS) {
    if (state.harvest[crop.id] > 0) {
      any = true;
      drawPlant(ctx, crop.id, 4, x + 30, y + 26, 52);
      text(ctx, `x${state.harvest[crop.id]}`, x + 30, y + 62, 13, '#3c5a2e', 'center', '800');
      x += 90;
    }
  }
  if (!any) text(ctx, 'Nothing harvested — the beds stayed empty.', VIEW_W / 2, y + 20, 14, '#7a8a6d', 'center');
  const btn = restartButtonRect();
  ctx.fillStyle = '#4e7d96';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  text(ctx, 'Play another year', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 20, '#ffffff', 'center', '800');
}

function drawPlayScreen(ctx, state) {
  drawBackground(ctx, state);
  drawTopBar(ctx, state);
  drawSidebar(ctx, state);
  drawGarden(ctx, state);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
  drawParticles(ctx, state);
  // The tool in hand, drawn at the cursor.
  if (state.cursor.inside && state.screen === 'play') {
    const { x, y } = state.cursor;
    if (state.tool === 'water') drawWateringCan(ctx, x + 6, y - 6, 0.9);
    else drawHandCursor(ctx, x, y, 1);
  }
}

// --- entry point --------------------------------------------------------------------------

export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'season') drawSeasonScreen(ctx, state);
  else if (state.screen === 'over') drawGameOverScreen(ctx, state);
  else drawPlayScreen(ctx, state);
}
