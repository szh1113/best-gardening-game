// Florwyn — plant growth: what each crop looks like at each of its four stages,
// and how the garden answers the season. render.js draws from these descriptors.
import { CROP_BY_ID } from './config.js';

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ripe'];

// Per-crop drawing recipe, one entry per stage. `draw` is a small key render.js
// switches on: 'dots' (seeds in the soil), 'sprout' (two leaves), 'stem' (stem +
// leaves + bud), 'fruit' (full plant with its fruit).
export const STAGE_DRAW = {
  sunberry: ['dots', 'sprout', 'stem', 'fruit'],
  moonmelon: ['dots', 'sprout', 'stem', 'fruit'],
  emberoot: ['dots', 'sprout', 'stem', 'fruit'],
  frostpea: ['dots', 'sprout', 'stem', 'fruit'],
  starleaf: ['dots', 'sprout', 'stem', 'fruit'],
  goldpumpkin: ['dots', 'sprout', 'stem', 'fruit'],
};

// How many fruit dots a ripe plant shows (bigger crops show more).
export const FRUIT_COUNT = {
  sunberry: 5, moonmelon: 2, emberoot: 3, frostpea: 6, starleaf: 4, goldpumpkin: 1,
};

// A one-line gardening tip per crop, shown when it is the selected seed.
export const CROP_TIPS = {
  sunberry: 'Quick and sunny — ripe in 3 watered days. Loves Summer.',
  moonmelon: 'Slow moon fruit — 5 days, worth 22 coins. Loves Summer.',
  emberoot: 'A warm root for cool days — 4 days. Loves Autumn.',
  frostpea: 'The only crop that thrives in Winter — 3 days.',
  starleaf: 'Star-shaped leaves, 6 days, worth 30 coins. Loves Spring.',
  goldpumpkin: 'The festival prize — 7 days, worth 45 coins. Loves Autumn.',
};

export function stageName(bed) {
  if (!bed.crop) return '';
  const crop = CROP_BY_ID[bed.crop];
  if (bed.progress >= crop.days) return 'Ripe — harvest!';
  const stage = Math.min(3, Math.floor((bed.progress / crop.days) * 4));
  return `${STAGE_NAMES[stage]} (${bed.progress}/${crop.days} days)`;
}

export function stageDrawKind(cropId, stage) {
  return STAGE_DRAW[cropId][stage];
}

export function fruitCount(cropId) {
  return FRUIT_COUNT[cropId];
}

export function cropTip(cropId) {
  return CROP_TIPS[cropId];
}

// Season advice shown in the calendar tooltip area: which crops the season loves.
export function seasonLoves(seasonId) {
  const names = [];
  for (const crop of Object.values(CROP_BY_ID)) {
    if (crop.loves === seasonId) names.push(crop.name);
  }
  return names;
}

export function seasonHates(seasonId) {
  const names = [];
  for (const crop of Object.values(CROP_BY_ID)) {
    if (crop.hates === seasonId) names.push(crop.name);
  }
  return names;
}
