// Florwyn — input: mouse clicks on beds, tools, seeds, pond and buttons,
// plus the keyboard (1-4 tools, Tab seed, Space end day, M mute, H help).
import { CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, bedIndexAt, bedRect } from './config.js';
import {
  buySeed, createState, endDay, harvestBed, isMature, plantSeed, pullWeed,
  refillCan, sellBasket, waterBed,
} from './state.js';
import {
  buyButtonRect, endDayRect, inRect, playAgainRect, pondRect, seedRowRect,
  sellButtonRect, startButtonRect, toolButtonRect,
} from './ui.js';
import { spawnFloat, spawnSparkle, spawnWaterBurst } from './render.js';
import {
  playCoin, playDayChime, playError, playFestival, playHarvest, playPlant,
  playWater, playWeed, setMuted,
} from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function deny(state, message) {
  state.message = message;
  playError();
}

function actOnBed(state, index) {
  const bed = state.beds[index];
  const r = bedRect(index % 4, Math.floor(index / 4));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  let err = null;
  if (state.tool === 'seeds') {
    err = plantSeed(state, index);
    if (!err) {
      playPlant();
      spawnSparkle(state, cx, cy, '#a8e063');
      spawnFloat(state, cx, cy - 30, 'Planted!', '#e8f5d0');
    }
  } else if (state.tool === 'water') {
    err = waterBed(state, index);
    if (!err) {
      playWater();
      spawnWaterBurst(state, cx, r.y + 30);
      spawnFloat(state, cx, cy - 30, '💧 +moist', '#bfe3ff');
    }
  } else if (state.tool === 'harvest') {
    err = harvestBed(state, index);
    if (!err) {
      playHarvest();
      spawnSparkle(state, cx, cy);
      spawnFloat(state, cx, cy - 30, 'Harvest!', '#ffd94d');
    }
  } else if (state.tool === 'weed') {
    err = pullWeed(state, index);
    if (!err) {
      playWeed();
      spawnSparkle(state, cx, cy, '#c0392b');
    }
  }
  if (err) deny(state, err);
  return err;
}

function clickPlayScreen(state, x, y) {
  // Tool buttons.
  for (let i = 0; i < 4; i += 1) {
    if (inRect(x, y, toolButtonRect(i))) {
      state.tool = ['seeds', 'water', 'harvest', 'weed'][i];
      state.message = `Tool: ${['Seeds', 'Water', 'Harvest', 'Weed'][i]}.`;
      return;
    }
  }
  // Seed rows (pick) and buy buttons.
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inRect(x, y, buyButtonRect(i))) {
      const err = buySeed(state, CROPS[i].id);
      if (err) deny(state, err);
      else playCoin();
      return;
    }
    if (inRect(x, y, seedRowRect(i))) {
      state.selectedCrop = CROPS[i].id;
      state.tool = 'seeds';
      state.message = `Selected ${CROPS[i].name} seeds. Click an empty bed to plant.`;
      return;
    }
  }
  // Sell button.
  if (inRect(x, y, sellButtonRect())) {
    const err = sellBasket(state);
    if (err) deny(state, err);
    else playCoin();
    return;
  }
  // Pond refill.
  if (inRect(x, y, pondRect())) {
    const err = refillCan(state);
    if (err) deny(state, err);
    else playWater();
    return;
  }
  // End Day button.
  if (inRect(x, y, endDayRect())) {
    const before = state.day;
    endDay(state);
    if (state.screen === 'festival') playFestival();
    else {
      playDayChime();
      if (state.day !== before) spawnFloat(state, CANVAS_WIDTH / 2, 300, `Day ${state.day}`, '#fff3c4');
    }
    return;
  }
  // Beds.
  const index = bedIndexAt(x, y);
  if (index >= 0) {
    actOnBed(state, index);
  }
}

export function installInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.x = -100;
    state.mouse.y = -100;
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    if (state.helpOpen) {
      state.helpOpen = false;
      return;
    }
    if (state.screen === 'title') {
      if (inRect(p.x, p.y, startButtonRect())) {
        state.screen = 'play';
        state.message = 'Day 1 of Spring. Plant your first seeds!';
      }
      return;
    }
    if (state.screen === 'festival') {
      if (inRect(p.x, p.y, playAgainRect())) {
        const fresh = createState((Math.random() * 1e9) | 0);
        Object.assign(state, fresh, { screen: 'play' });
        state.message = 'A new season in Florwyn! Plant your first seeds.';
      }
      return;
    }
    clickPlayScreen(state, p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      setMuted(!state.muted);
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off.' : 'Sound on.';
      return;
    }
    if (key === 'h') {
      state.helpOpen = !state.helpOpen;
      return;
    }
    if (state.screen !== 'play' || state.helpOpen) {
      if (key === ' ' || key === 'enter') {
        if (state.screen === 'title') state.screen = 'play';
        else if (state.screen === 'festival') {
          const fresh = createState((Math.random() * 1e9) | 0);
          Object.assign(state, fresh, { screen: 'play' });
        }
      }
      return;
    }
    if (key >= '1' && key <= '4') {
      state.tool = ['seeds', 'water', 'harvest', 'weed'][Number(key) - 1];
      state.message = `Tool: ${['Seeds', 'Water', 'Harvest', 'Weed'][Number(key) - 1]}.`;
    } else if (key === 'tab') {
      event.preventDefault();
      const i = CROPS.findIndex((c) => c.id === state.selectedCrop);
      state.selectedCrop = CROPS[(i + 1) % CROPS.length].id;
      state.tool = 'seeds';
      state.message = `Selected ${CROPS[(i + 1) % CROPS.length].name} seeds.`;
    } else if (key === ' ') {
      event.preventDefault();
      const before = state.day;
      endDay(state);
      if (state.screen === 'festival') playFestival();
      else {
        playDayChime();
        if (state.day !== before) spawnFloat(state, CANVAS_WIDTH / 2, 300, `Day ${state.day}`, '#fff3c4');
      }
    }
  });
}

export { isMature };
