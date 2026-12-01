// Mossgrove Garden — tuning and content data.
// Every number that shapes the game lives here so the other modules stay
// free of magic constants.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_SIZE = 130;
export const PLOT_GAP = 12;

// Garden origin (top-left of the first bed) inside the canvas.
export const GARDEN_X = 224;
export const GARDEN_Y = 76;

// One year is four seasons of ten days each.
export const DAYS_PER_SEASON = 10;
export const SEASONS = [
  { key: 'spring', name: 'Spring', color: '#7ec850', light: '#e8f7d9' },
  { key: 'summer', name: 'Summer', color: '#f2b705', light: '#fdf3c4' },
  { key: 'autumn', name: 'Autumn', color: '#e07b39', light: '#fbe3cf' },
  { key: 'winter', name: 'Winter', color: '#7fb3d5', light: '#ddeef7' },
];

export const START_COINS = 30;
export const WATER_CAN_MAX = 10;
export const WATER_PER_PLOT = 1;

// A crop: what it costs, what it pays, how long it takes, and which
// season it loves. In its favourite season it grows one day faster;
// outside it, one day slower.
export const CROPS = [
  {
    id: 'turnip', name: 'Turnip', key: '1',
    seedCost: 2, sellPrice: 5, growDays: 2, favourite: 'spring',
    blurb: 'Quick and sturdy. Loves spring.',
    leaf: '#5da244', fruit: '#f2ead8',
  },
  {
    id: 'carrot', name: 'Carrot', key: '2',
    seedCost: 3, sellPrice: 8, growDays: 3, favourite: 'autumn',
    blurb: 'Sweet roots. Loves autumn.',
    leaf: '#4c9a3f', fruit: '#ef8b2c',
  },
  {
    id: 'sunflower', name: 'Sunflower', key: '3',
    seedCost: 4, sellPrice: 10, growDays: 3, favourite: 'summer',
    blurb: 'Tall and sunny. Loves summer.',
    leaf: '#4c9a3f', fruit: '#f6c90e',
  },
  {
    id: 'tomato', name: 'Tomato', key: '4',
    seedCost: 5, sellPrice: 14, growDays: 4, favourite: 'summer',
    blurb: 'Juicy and proud. Loves summer.',
    leaf: '#3f7d33', fruit: '#e23b2e',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', key: '5',
    seedCost: 8, sellPrice: 24, growDays: 5, favourite: 'autumn',
    blurb: 'Slow, heavy, worth it. Loves autumn.',
    leaf: '#3f7d33', fruit: '#ef7d1a',
  },
];

// Growth stages shown on a plot: 0 empty, 1 seed, 2 sprout, 3 growing, 4 mature.
export const STAGE_NAMES = ['empty', 'seed', 'sprout', 'growing', 'mature'];

export const WEED_CHANCE_PER_DAY = 0.08;
export const PEST_CHANCE_PER_DAY = 0.08;
export const WITHER_AFTER_DRY_DAYS = 2;

// Score: coins earned from harvests plus a bonus per harvested crop.
export const SCORE_PER_HARVEST = 10;
export const SCORE_PER_COIN_EARNED = 1;
