// Florwyn — game state: the garden, the wallet, the calendar and the day-end rules.
// state.js owns every mutation of the world; render.js only reads it.
import {
  CAN_CAPACITY, CROPS, CROP_BY_ID, SEASONS, START_COINS, START_SEEDS,
  TOTAL_DAYS, WEED_CHANCE, LOVE_BONUS_YIELD, seasonOfDay,
} from './config.js';

// A small seeded RNG so screenshot scenes are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyBed() {
  return { crop: null, progress: 0, moisture: 0, weed: false };
}

export function createState(seed = 20261202) {
  const rng = mulberry32(seed);
  return {
    rng,
    screen: 'title', // 'title' | 'play' | 'festival'
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {}, // cropId -> count harvested, waiting to sell
    beds: Array.from({ length: 12 }, () => emptyBed()),
    tool: 'seeds',
    selectedCrop: 'sunberry',
    canWater: CAN_CAPACITY,
    harvestedTotal: 0,
    earnedTotal: 0,
    soldTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    mouse: { x: -100, y: -100, down: false },
    particles: [],
    floats: [], // floating "+12" texts
    message: 'Welcome to Florwyn! Pick a seed, plant it, water it.',
    helpOpen: false,
    muted: false,
    festival: null, // filled on day 28
    titleTime: 0,
  };
}

export function season(state) {
  return seasonOfDay(state.day);
}

export function isMature(bed) {
  if (!bed.crop) return false;
  return bed.progress >= CROP_BY_ID[bed.crop].days;
}

export function growthStage(bed) {
  if (!bed.crop) return -1;
  const crop = CROP_BY_ID[bed.crop];
  if (bed.progress >= crop.days) return 3;
  return Math.min(3, Math.floor((bed.progress / crop.days) * 4));
}

// How many growth points a watered bed gains tonight.
export function nightlyGrowth(bed, seasonId) {
  if (!bed.crop || bed.weed || bed.moisture <= 0) return 0;
  const crop = CROP_BY_ID[bed.crop];
  if (crop.hates === seasonId) return 0;
  return crop.loves === seasonId ? 2 : 1;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.crop) return 'This bed is already planted.';
  if (bed.weed) return 'Pull the weed first!';
  const cropId = state.selectedCrop;
  if ((state.seeds[cropId] ?? 0) <= 0) return `No ${CROP_BY_ID[cropId].name} seeds left — buy more at the market.`;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.progress = 0;
  state.plantedTotal += 1;
  state.message = `Planted ${CROP_BY_ID[cropId].name}. Water it so it grows tonight!`;
  return null;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.canWater <= 0) return 'The can is empty — click the pond to refill it.';
  if (!bed.crop) return 'Nothing planted here to water.';
  if (bed.moisture >= 2) return 'This soil is already soaked.';
  state.canWater -= 1;
  bed.moisture = Math.min(2, bed.moisture + 1);
  state.wateredTotal += 1;
  state.message = `Watered ${CROP_BY_ID[bed.crop].name}. Moist soil carries into tomorrow.`;
  return null;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Nothing planted here.';
  if (!isMature(bed)) return `${CROP_BY_ID[bed.crop].name} is not ripe yet — keep watering.`;
  const crop = CROP_BY_ID[bed.crop];
  const count = crop.loves === season(state).id ? LOVE_BONUS_YIELD : 1;
  state.basket[bed.crop] = (state.basket[bed.crop] ?? 0) + count;
  state.harvestedTotal += count;
  const name = crop.name;
  state.beds[bedIndex] = emptyBed();
  state.beds[bedIndex].moisture = 0;
  state.message = count > 1
    ? `Harvested ${count} ${name} — in-season bonus!`
    : `Harvested ${name}. Sell it at the market.`;
  return null;
}

export function pullWeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.weed) return 'No weed here.';
  bed.weed = false;
  state.message = 'Weed pulled. The bed can breathe again.';
  return null;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return null;
}

export function sellBasket(state) {
  let total = 0;
  let count = 0;
  for (const [cropId, n] of Object.entries(state.basket)) {
    total += n * CROP_BY_ID[cropId].price;
    count += n;
  }
  if (count === 0) return 'The harvest basket is empty.';
  state.coins += total;
  state.earnedTotal += total;
  state.soldTotal += count;
  state.basket = {};
  state.message = `Sold ${count} crops for ${total} coins at the market!`;
  return null;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return 'The can is already full.';
  state.canWater = CAN_CAPACITY;
  state.message = 'Can refilled at the pond. Fresh valley water!';
  return null;
}

export function festivalRating(earned, harvested) {
  if (earned >= 260 && harvested >= 18) return { grade: 'S', title: 'Legend of Florwyn' };
  if (earned >= 180 && harvested >= 12) return { grade: 'A', title: 'Master Gardener' };
  if (earned >= 110 && harvested >= 8) return { grade: 'B', title: 'Fine Gardener' };
  if (earned >= 50 && harvested >= 4) return { grade: 'C', title: 'Sprouting Gardener' };
  return { grade: 'D', title: 'A Quiet Season' };
}

// Advance one day: grow watered crops, spend moisture, sprout weeds, roll the season.
export function endDay(state) {
  const seasonId = season(state).id;
  let grew = 0;
  let weeds = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const gain = nightlyGrowth(bed, seasonId);
    if (gain > 0) {
      bed.progress = Math.min(CROP_BY_ID[bed.crop].days, bed.progress + gain);
      grew += 1;
    }
    if (bed.moisture > 0) bed.moisture -= 1;
    if (!bed.weed && state.rng() < WEED_CHANCE) {
      bed.weed = true;
      weeds += 1;
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    const rating = festivalRating(state.earnedTotal, state.harvestedTotal);
    state.festival = {
      earned: state.earnedTotal,
      harvested: state.harvestedTotal,
      planted: state.plantedTotal,
      coins: state.coins,
      grade: rating.grade,
      title: rating.title,
    };
    state.screen = 'festival';
    state.message = 'The Harvest Festival is here!';
    return;
  }
  const next = seasonOfDay(state.day);
  const changed = next.id !== seasonId;
  state.message = changed
    ? `${grew} crop${grew === 1 ? '' : 's'} grew overnight. ${next.name} arrives — the valley changes colour!${weeds ? ` ${weeds} weed${weeds === 1 ? '' : 's'} sprouted.` : ''}`
    : `${grew} crop${grew === 1 ? '' : 's'} grew overnight.${weeds ? ` ${weeds} weed${weeds === 1 ? '' : 's'} sprouted — pull them!` : ' Watered soil keeps working.'}`;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function seedCount(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}

// Keep the crop list in a stable order for the seed panel.
export function cropList() {
  return CROPS;
}
export { SEASONS };
