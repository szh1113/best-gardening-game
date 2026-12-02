// Florwyn — configuration: every crop, season, price and layout number lives here.
// Nothing in this file is copied from any other game: all six crops, their names and
// their numbers are invented for Florwyn.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// --- Seasons: 28 days, 7 days each. ---
export const SEASONS = [
  { id: 'spring', name: 'Spring', cn: '春', skyTop: '#aee3ff', skyBottom: '#eafaf0', hill: '#7cc47a', hillFar: '#a8dba0', tint: 'rgba(120, 200, 120, 0.10)', accent: '#5da85f' },
  { id: 'summer', name: 'Summer', cn: '夏', skyTop: '#7ec8f7', skyBottom: '#fff3c4', hill: '#58a84e', hillFar: '#8ccb6e', tint: 'rgba(255, 210, 80, 0.08)', accent: '#e8a13a' },
  { id: 'autumn', name: 'Autumn', cn: '秋', skyTop: '#f7c98b', skyBottom: '#ffe9c9', hill: '#c98a4b', hillFar: '#d9a860', tint: 'rgba(220, 130, 50, 0.12)', accent: '#c96a2e' },
  { id: 'winter', name: 'Winter', cn: '冬', skyTop: '#b9cfe8', skyBottom: '#eef3fa', hill: '#e8eef5', hillFar: '#cfdce9', tint: 'rgba(170, 200, 240, 0.16)', accent: '#5b7fa6' },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

// --- Crops: six invented crops. days = days of watered growth to mature.
// loved season grows twice as fast, hated season does not grow at all. ---
export const CROPS = [
  { id: 'sunberry',  name: 'Sunberry',    cn: '太阳莓',   days: 3, price: 12, seedPrice: 4,  loves: 'summer', hates: 'winter', color: '#ffcf3d', fruit: '#ff5a3c', leaf: '#3f9e4d' },
  { id: 'moonmelon', name: 'Moonmelon',   cn: '月亮瓜',   days: 5, price: 22, seedPrice: 7,  loves: 'summer', hates: 'winter', color: '#bfe3ff', fruit: '#7fb8e8', leaf: '#2f7d46' },
  { id: 'emberoot',  name: 'Emberoot',    cn: '余烬根',   days: 4, price: 16, seedPrice: 6,  loves: 'autumn', hates: 'spring', color: '#ff8a4d', fruit: '#d94f1e', leaf: '#c96a2e' },
  { id: 'frostpea',  name: 'Frostpea',    cn: '霜豌豆',   days: 3, price: 14, seedPrice: 5,  loves: 'winter', hates: 'summer', color: '#cfeeff', fruit: '#7fd4ff', leaf: '#5b8fb0' },
  { id: 'starleaf',  name: 'Starleaf',    cn: '星叶菜',   days: 6, price: 30, seedPrice: 10, loves: 'spring', hates: 'autumn', color: '#c9b8ff', fruit: '#9a7ff0', leaf: '#6a4fc0' },
  { id: 'goldpumpkin', name: 'Goldpumpkin', cn: '金南瓜', days: 7, price: 45, seedPrice: 15, loves: 'autumn', hates: 'winter', color: '#ffb62e', fruit: '#ff8f1f', leaf: '#4a7d3a' },
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// --- Tools ---
export const TOOLS = [
  { id: 'seeds',   name: 'Seeds',   cn: '播种', key: '1' },
  { id: 'water',   name: 'Water',   cn: '浇水', key: '2' },
  { id: 'harvest', name: 'Harvest', cn: '收获', key: '3' },
  { id: 'weed',    name: 'Weed',    cn: '除草', key: '4' },
];

// --- Economy ---
export const START_COINS = 20;
export const START_SEEDS = { sunberry: 4, starleaf: 2 };
export const CAN_CAPACITY = 6;      // waterings per full can
export const WEED_CHANCE = 0.16;    // per planted bed, per night
export const LOVE_BONUS_YIELD = 2;  // harvest count when mature in loved season

// --- Layout (canvas space 1280x800) ---
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 62 },
  toolBar: { x: 10, y: 78, w: 108, h: 560 },
  beds: { x: 138, y: 96, cols: 4, rows: 3, w: 172, h: 168, gapX: 16, gapY: 18 },
  pond: { x: 150, y: 668, w: 210, h: 66 },
  sidePanel: { x: 916, y: 78, w: 354, h: 560 },
  bottomBar: { x: 138, y: 668, w: 760, h: 66 },
};

// Bed rectangles, computed from the layout above.
export function bedRect(col, row) {
  const b = LAYOUT.beds;
  return {
    x: b.x + col * (b.w + b.gapX),
    y: b.y + row * (b.h + b.gapY),
    w: b.w,
    h: b.h,
  };
}
export function bedIndexAt(px, py) {
  const b = LAYOUT.beds;
  for (let row = 0; row < b.rows; row += 1) {
    for (let col = 0; col < b.cols; col += 1) {
      const r = bedRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return row * b.cols + col;
    }
  }
  return -1;
}
export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
