// Florwyn — screenshot scenes: each one plays the real rules forward from a
// fresh garden for a fixed number of days, so the frame is what a real game
// looks like and the same seed always gives the same frame. The URL query
// ?scene=cover|planting|harvest|seasons&seed=N picks the scene.
import { CROP_BY_ID } from './config.js';
import { createState, endDay, harvestBed, isMature, plantSeed, waterBed } from './state.js';

// Plant a crop in a bed and water it, using the real rules.
function sow(state, bedIndex, cropId) {
  if (state.canWater <= 0) state.canWater = 6; // refill at the pond
  state.selectedCrop = cropId;
  plantSeed(state, bedIndex);
  waterBed(state, bedIndex);
}

function runDays(state, days) {
  for (let d = 0; d < days; d += 1) {
    // Water every planted bed each morning, like a diligent gardener. The
    // staging gardener refills at the pond as often as needed, so every bed
    // gets its morning water and grows every watered night.
    state.canWater = 99;
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      if (bed.crop && bed.moisture < 2) waterBed(state, i);
    }
    state.canWater = 6;
    if (state.day >= 28) break;
    endDay(state);
    // The staging gardener pulls every weed each morning, so no bed's growth
    // is blocked by a weed during the scene; stages add one weed back by hand
    // where the frame should show the mechanic.
    for (const bed of state.beds) bed.weed = false;
  }
}

function stageCover(state) {
  // Day 8, Summer: beds at all four stages, gardener holding the can mid-water.
  // Sown in three waves so the cover shows seeds, sprouts, stems and ripe fruit.
  state.screen = 'play';
  sow(state, 0, 'sunberry');
  sow(state, 1, 'sunberry');
  sow(state, 2, 'moonmelon');
  sow(state, 3, 'starleaf');
  runDays(state, 2);
  sow(state, 4, 'emberoot');
  sow(state, 5, 'frostpea');
  sow(state, 6, 'goldpumpkin');
  sow(state, 7, 'sunberry');
  runDays(state, 2);
  sow(state, 8, 'moonmelon');
  sow(state, 9, 'starleaf');
  sow(state, 10, 'sunberry');
  runDays(state, 3);
  state.tool = 'water';
  state.canWater = 4;
  state.mouse.x = 412;
  state.mouse.y = 180;
  // Hold the can over a thirsty bed, droplets in the air.
  const bed = state.beds[1];
  if (bed.crop) bed.moisture = 0;
  state.beds[0].weed = true; // one weed, to show the mechanic
  state.message = 'Summer in Florwyn — water the Sunberries before noon!';
  state.seeds = { sunberry: 3, moonmelon: 2, emberoot: 2, frostpea: 1, starleaf: 1, goldpumpkin: 1 };
  state.basket = { sunberry: 2, moonmelon: 1 };
  state.coins = 48;
  return state;
}

function stagePlanting(state) {
  // Day 2, Spring: fresh beds, seed bag full, about to sow Starleaf.
  state.screen = 'play';
  sow(state, 0, 'sunberry');
  sow(state, 1, 'sunberry');
  runDays(state, 1);
  state.tool = 'seeds';
  state.selectedCrop = 'starleaf';
  state.mouse.x = 470;
  state.mouse.y = 300;
  state.message = 'Spring, Day 2 — Starleaf loves Spring. Plant it now!';
  state.seeds = { sunberry: 4, moonmelon: 2, emberoot: 2, frostpea: 2, starleaf: 3, goldpumpkin: 1 };
  state.coins = 32;
  return state;
}

function stageHarvest(state) {
  // Day 20, Autumn: ripe Goldpumpkins and Emberoot, basket full of produce.
  state.screen = 'play';
  sow(state, 0, 'goldpumpkin');
  sow(state, 1, 'emberoot');
  sow(state, 2, 'emberoot');
  sow(state, 3, 'moonmelon');
  sow(state, 4, 'sunberry');
  sow(state, 5, 'frostpea');
  sow(state, 6, 'goldpumpkin');
  sow(state, 7, 'starleaf');
  runDays(state, 7);
  sow(state, 8, 'sunberry');
  sow(state, 9, 'sunberry');
  runDays(state, 7);
  sow(state, 10, 'emberoot');
  runDays(state, 5);
  // Harvest just three ripe beds into the basket and leave the rest standing
  // ripe, so the frame shows both the full basket and ripe crops.
  for (const i of [0, 1, 6]) {
    if (state.beds[i].crop && isMature(state.beds[i])) harvestBed(state, i);
  }
  state.beds[4].weed = true; // one weed, to show the mechanic
  state.tool = 'harvest';
  state.mouse.x = 470;
  state.mouse.y = 300;
  state.message = 'Autumn harvest! The basket is full — sell at the market.';
  state.seeds = { sunberry: 5, moonmelon: 2, emberoot: 3, frostpea: 2, starleaf: 1, goldpumpkin: 1 };
  state.canWater = 3;
  state.coins = 86;
  return state;
}

function stageSeasons(state) {
  // Day 25, Winter: snow on the valley, only Frostpea still growing.
  state.screen = 'play';
  sow(state, 0, 'frostpea');
  sow(state, 1, 'frostpea');
  sow(state, 2, 'frostpea');
  sow(state, 3, 'sunberry');
  sow(state, 4, 'emberoot');
  sow(state, 5, 'goldpumpkin');
  runDays(state, 7);
  sow(state, 6, 'frostpea');
  sow(state, 7, 'frostpea');
  runDays(state, 7);
  sow(state, 8, 'frostpea');
  runDays(state, 7);
  sow(state, 9, 'frostpea');
  runDays(state, 3);
  state.tool = 'water';
  state.canWater = 5;
  state.mouse.x = 470;
  state.mouse.y = 300;
  state.beds[3].weed = true; // one weed, to show the mechanic
  state.message = 'Winter, Day 25 — Frostpea loves the frost. The rest sleep.';
  state.seeds = { sunberry: 1, moonmelon: 1, emberoot: 2, frostpea: 4, starleaf: 1, goldpumpkin: 1 };
  state.basket = { frostpea: 3, emberoot: 2 };
  state.coins = 64;
  return state;
}

const STAGES = { cover: stageCover, planting: stagePlanting, harvest: stageHarvest, seasons: stageSeasons };

/**
 * Set `state` to the named scene (cover, planting, harvest or seasons; any
 * other name is the title screen) and return the state to draw.
 */
export function stageScene(name, seed = 20261202) {
  const state = createState(seed);
  // Scenes play the real rules, so they need a full seed stock to sow from;
  // each stage resets the displayed counts afterwards.
  state.seeds = { sunberry: 8, moonmelon: 8, emberoot: 8, frostpea: 8, starleaf: 8, goldpumpkin: 8 };
  const stage = STAGES[name];
  if (!stage) return state;
  return stage(state);
}

export { CROP_BY_ID };
