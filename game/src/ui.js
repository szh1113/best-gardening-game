// Florwyn — interface: the top bar with the four-season calendar, the tool bar,
// the seed bag and harvest basket panel, the bottom bar, and the title,
// festival and help screens. All drawing helpers live here; render.js draws
// the garden itself.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CROPS, CROP_BY_ID, LAYOUT, SEASONS, TOOLS,
  TOTAL_DAYS, bedRect, dayInSeason, seasonOfDay,
} from './config.js';
import { basketCount, cropList, isMature, season, seedCount } from './state.js';
import { cropTip, seasonHates, seasonLoves } from './plants.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function panel(ctx, x, y, w, h, fill = 'rgba(255, 253, 245, 0.92)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 90, 40, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// --- Top bar: title, season calendar (28 day cells), coins, day counter. ---
export function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = 'rgba(60, 48, 28, 0.55)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  text(ctx, '🌻 Florwyn', 18, 32, 26, '#fff3c4', 'left', true);
  text(ctx, 'Pocket Valley Garden', 182, 34, 13, '#ffe9a8');
  // Season calendar: 28 cells grouped by season.
  const calX = 330;
  const cellW = 24;
  const cellH = 26;
  const s = season(state);
  text(ctx, `${s.name} · Day ${state.day} / ${TOTAL_DAYS}`, calX, 14, 13, '#ffffff', 'left', true);
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const ss = seasonOfDay(d);
    const x = calX + (d - 1) * cellW;
    const y = 24;
    ctx.fillStyle = d === state.day ? '#ffd94d' : d < state.day ? ss.accent : 'rgba(255,255,255,0.28)';
    roundRect(ctx, x, y, cellW - 3, cellH, 5);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, String(d), x + (cellW - 3) / 2, y + cellH / 2 + 1, 11, d === state.day ? '#5a3c00' : '#ffffff', 'center', d === state.day);
  }
  // Season labels under the calendar.
  SEASONS.forEach((ss, i) => {
    text(ctx, `${ss.cn} ${ss.name}`, calX + i * 7 * cellW + 3.5 * cellW, 58, 11, '#ffffff', 'center');
  });
  // Coins and day counter, right side.
  text(ctx, `🪙 ${state.coins} coins`, 1160, 22, 20, '#ffd94d', 'left', true);
  text(ctx, `Day ${state.day} · ${s.name} ${dayInSeason(state.day)}/7`, 1160, 46, 13, '#ffffff');
}

export function toolButtonRect(i) {
  return { x: LAYOUT.toolBar.x + 8, y: LAYOUT.toolBar.y + 10 + i * 76, w: 92, h: 66 };
}
const TOOL_ICONS = { seeds: '🌱', water: '💧', harvest: '🧺', weed: '🌿' };

// --- Left tool bar: four tools with keys 1-4, plus the watering-can gauge. ---
export function drawToolBar(ctx, state) {
  const tb = LAYOUT.toolBar;
  panel(ctx, tb.x, tb.y, tb.w, tb.h);
  text(ctx, 'TOOLS', tb.x + tb.w / 2, tb.y + 14, 12, '#7a5a28', 'center', true);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffd94d' : '#f3ead2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#b8860b' : 'rgba(120, 90, 40, 0.4)';
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.stroke();
    text(ctx, TOOL_ICONS[tool.id], r.x + r.w / 2, r.y + 22, 24, '#333', 'center');
    text(ctx, tool.cn, r.x + r.w / 2, r.y + 48, 13, '#5a3c00', 'center', true);
    text(ctx, `[${tool.key}]`, r.x + r.w - 8, r.y + 12, 10, '#8a6a30', 'right');
  });
  // Watering-can gauge.
  const gy = tb.y + 10 + 4 * 76 + 8;
  text(ctx, '💧 Water can', tb.x + tb.w / 2, gy, 12, '#5a7fa6', 'center', true);
  const barX = tb.x + 12;
  const barW = tb.w - 24;
  ctx.fillStyle = '#dfe9f2';
  roundRect(ctx, barX, gy + 12, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#4d9de0';
  roundRect(ctx, barX, gy + 12, Math.max(14, (barW * state.canWater) / 6), 14, 7);
  ctx.fill();
  text(ctx, `${state.canWater} / 6`, tb.x + tb.w / 2, gy + 44, 12, '#33475c', 'center', true);
  text(ctx, 'Refill at the pond', tb.x + tb.w / 2, gy + 62, 11, '#8a6a30', 'center');
  text(ctx, 'H help · M mute', tb.x + tb.w / 2, tb.y + tb.h - 16, 11, '#8a6a30', 'center');
}

export function seedRowRect(i) {
  return { x: LAYOUT.sidePanel.x + 12, y: LAYOUT.sidePanel.y + 118 + i * 46, w: 330, h: 40 };
}
export function sellButtonRect() {
  return { x: LAYOUT.sidePanel.x + 12, y: LAYOUT.sidePanel.y + 452, w: 160, h: 40 };
}
export function buyButtonRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 78, y: r.y + 6, w: 70, h: 28 };
}

// --- Right panel: seed bag, harvest basket, market. ---
export function drawSidePanel(ctx, state) {
  const p = LAYOUT.sidePanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  text(ctx, `🎒 Seed Bag  (${seedCount(state)} seeds)`, p.x + 16, p.y + 26, 16, '#5a3c00', 'left', true);
  text(ctx, 'Click a row to pick it · Tab cycles', p.x + 16, p.y + 48, 11, '#8a6a30');
  cropList().forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#fbf6e6';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a13a' : 'rgba(120, 90, 40, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(r.x + 22, r.y + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 22, r.y + 20, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} ${crop.cn}`, r.x + 42, r.y + 13, 13, '#4a3410', 'left', true);
    text(ctx, `${crop.days}d · sells ${crop.price}c`, r.x + 42, r.y + 29, 11, '#8a6a30');
    text(ctx, `×${state.seeds[crop.id] ?? 0}`, r.x + r.w - 88, r.y + 20, 15, '#4a3410', 'right', true);
    const buy = buyButtonRect(i);
    ctx.fillStyle = state.coins >= crop.seedPrice ? '#7cc47a' : '#cbb98f';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    text(ctx, `Buy ${crop.seedPrice}c`, buy.x + buy.w / 2, buy.y + buy.h / 2, 11, '#fff', 'center', true);
  });
  // Harvest basket.
  const by = p.y + 400;
  text(ctx, `🧺 Harvest Basket  (${basketCount(state)} crops)`, p.x + 16, by, 16, '#5a3c00', 'left', true);
  const names = Object.entries(state.basket).map(([id, n]) => `${CROP_BY_ID[id].name} ×${n}`).join(' · ');
  text(ctx, names || 'Empty — harvest ripe crops!', p.x + 16, by + 24, 12, '#6a4a20');
  const sell = sellButtonRect();
  const canSell = basketCount(state) > 0;
  ctx.fillStyle = canSell ? '#e8a13a' : '#cbb98f';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 9);
  ctx.fill();
  text(ctx, 'Sell All at Market', sell.x + sell.w / 2, sell.y + sell.h / 2, 13, '#fff', 'center', true);
  text(ctx, `Earned so far: ${state.earnedTotal}c`, sell.x + sell.w + 14, sell.y + sell.h / 2, 12, '#6a4a20');
  // Season tip.
  const s = season(state);
  text(ctx, `🍂 ${s.name} loves: ${seasonLoves(s.id).join(', ') || '—'}`, p.x + 16, p.y + 508, 12, s.accent, 'left', true);
  text(ctx, `Avoid in ${s.name}: ${seasonHates(s.id).join(', ') || '—'}`, p.x + 16, p.y + 528, 12, '#8a6a30');
}

// --- Bottom bar: message line, End Day button, pond hint. ---
export function endDayRect() {
  return { x: LAYOUT.bottomBar.x + LAYOUT.bottomBar.w - 150, y: LAYOUT.bottomBar.y + 12, w: 140, h: 42 };
}
export function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottomBar;
  panel(ctx, b.x, b.y, b.w, b.h);
  text(ctx, state.message, b.x + 16, b.y + 22, 14, '#4a3410');
  text(ctx, `${cropTip(state.selectedCrop)}`, b.x + 16, b.y + 46, 11, '#8a6a30');
  const end = endDayRect();
  ctx.fillStyle = '#5da85f';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  text(ctx, '🌙 End Day [Space]', end.x + end.w / 2, end.y + end.h / 2, 14, '#fff', 'center', true);
}

export function pondRect() {
  return LAYOUT.pond;
}

export function drawPond(ctx, state) {
  const r = LAYOUT.pond;
  ctx.fillStyle = '#7fc4e8';
  roundRect(ctx, r.x, r.y, r.w, r.h, 30);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(r.x + 60, r.y + 22, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r.x + 150, r.y + 44, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '💧 Pond — click to refill can', r.x + r.w / 2, r.y + r.h / 2, 14, '#1d4e6e', 'center', true);
}

// --- Title screen ---
export function drawTitleScreen(ctx, state) {
  ctx.fillStyle = 'rgba(30, 40, 25, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cx = CANVAS_WIDTH / 2;
  panel(ctx, cx - 340, 150, 680, 420, 'rgba(255, 253, 245, 0.96)');
  text(ctx, '🌻 Florwyn', cx, 210, 54, '#5a7d2e', 'center', true);
  text(ctx, 'A pocket valley garden · 28 days · 4 seasons', cx, 258, 17, '#6a4a20', 'center');
  text(ctx, 'You are the keeper of Florwyn. Plant seeds, water them,', cx, 300, 15, '#4a3410', 'center');
  text(ctx, 'pull weeds, harvest at the market — and reach the', cx, 324, 15, '#4a3410', 'center');
  text(ctx, 'Harvest Festival on Day 28 with a full purse.', cx, 348, 15, '#4a3410', 'center');
  text(ctx, '🌱 6 invented crops   💧 water carries over days   🍂 seasons reward the bold', cx, 392, 14, '#5da85f', 'center', true);
  ctx.fillStyle = '#5da85f';
  roundRect(ctx, cx - 130, 420, 260, 52, 12);
  ctx.fill();
  text(ctx, '▶  Start Gardening', cx, 446, 20, '#fff', 'center', true);
  text(ctx, 'Mouse: pick tools & beds · Keys: 1-4 tools, Tab seed, Space end day', cx, 506, 13, '#8a6a30', 'center');
  text(ctx, 'Click anywhere to begin', cx, 540, 13, '#b8860b', 'center');
}

export function startButtonRect() {
  return { x: CANVAS_WIDTH / 2 - 130, y: 420, w: 260, h: 52 };
}

// --- Festival screen ---
export function drawFestivalScreen(ctx, state) {
  ctx.fillStyle = 'rgba(30, 40, 25, 0.5)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cx = CANVAS_WIDTH / 2;
  const f = state.festival;
  panel(ctx, cx - 320, 130, 640, 460, 'rgba(255, 253, 245, 0.97)');
  text(ctx, '🎉 Harvest Festival!', cx, 185, 40, '#c96a2e', 'center', true);
  text(ctx, 'Day 28 — the valley gathers to celebrate your garden', cx, 228, 15, '#6a4a20', 'center');
  text(ctx, f.grade, cx, 320, 90, '#e8a13a', 'center', true);
  text(ctx, f.title, cx, 388, 22, '#5a3c00', 'center', true);
  text(ctx, `Coins earned: ${f.earned}   ·   Crops harvested: ${f.harvested}`, cx, 436, 16, '#4a3410', 'center');
  text(ctx, `Seeds planted: ${f.planted}   ·   Coins in purse: ${f.coins}`, cx, 464, 16, '#4a3410', 'center');
  ctx.fillStyle = '#5da85f';
  roundRect(ctx, cx - 130, 500, 260, 52, 12);
  ctx.fill();
  text(ctx, '↻  Play Again', cx, 526, 20, '#fff', 'center', true);
  text(ctx, 'Tip: plant Frostpea in Winter, Goldpumpkin in Autumn.', cx, 566, 12, '#8a6a30', 'center');
}

export function playAgainRect() {
  return { x: CANVAS_WIDTH / 2 - 130, y: 500, w: 260, h: 52 };
}

// --- Help overlay ---
export function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(30, 40, 25, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cx = CANVAS_WIDTH / 2;
  panel(ctx, cx - 300, 170, 600, 380, 'rgba(255, 253, 245, 0.97)');
  text(ctx, 'How to play Florwyn', cx, 210, 26, '#5a3c00', 'center', true);
  const lines = [
    '1 · Pick the Seeds tool, choose a seed, click an empty bed.',
    '2 · Pick the Water tool and click a bed — moist soil grows tonight.',
    '3 · Water carries over: a bed watered twice stays moist two days.',
    '4 · Seasons matter: loved crops grow twice as fast, hated ones stall.',
    '5 · Pull weeds (Weed tool) or the bed stops growing.',
    '6 · Harvest ripe crops, sell them at the market, buy more seeds.',
    '7 · Reach Day 28, the Harvest Festival, with a full purse!',
    '',
    'Keys: 1-4 tools · Tab next seed · Space end day · M mute · H help',
  ];
  lines.forEach((line, i) => text(ctx, line, cx, 252 + i * 28, 14, '#4a3410', 'center'));
  text(ctx, 'Press H or click to close', cx, 520, 13, '#b8860b', 'center');
}

export function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
