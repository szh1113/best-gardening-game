// Florwyn — garden rendering: the valley background, the twelve beds, every crop
// at every growth stage, the gardener with the watering can, water particles
// and floating score texts. All art is hand-drawn Canvas 2D.
import {
  CANVAS_HEIGHT, CANVAS_WIDTH, CROP_BY_ID, LAYOUT, bedIndexAt, bedRect, seasonOfDay,
} from './config.js';
import { growthStage, isMature } from './state.js';
import { fruitCount, stageDrawKind } from './plants.js';
import {
  drawBottomBar, drawFestivalScreen, drawHelpOverlay, drawPond, drawSidePanel,
  drawTitleScreen, drawToolBar, drawTopBar, panel, roundRect, text,
} from './ui.js';

function skyGradient(ctx, season) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  g.addColorStop(0, season.skyTop);
  g.addColorStop(0.55, season.skyBottom);
  g.addColorStop(1, '#fdf6df');
  return g;
}

function drawBackground(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = skyGradient(ctx, season);
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Sun or moon, drifting with the day — a faint glow behind the top bar.
  const sunX = 90 + (state.day / 28) * 1100;
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = season.id === 'winter' ? '#f4f7fb' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, 46, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(300, 60, 60, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(340, 52, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(900, 44, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Far hills, near hills, then the garden ground.
  ctx.fillStyle = season.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(320, 60, 640, 110);
  ctx.quadraticCurveTo(960, 150, 1280, 100);
  ctx.lineTo(1280, 200);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(0, 170);
  ctx.quadraticCurveTo(400, 110, 800, 160);
  ctx.quadraticCurveTo(1100, 200, 1280, 150);
  ctx.lineTo(1280, 260);
  ctx.lineTo(0, 260);
  ctx.closePath();
  ctx.fill();
  // Garden ground.
  ctx.fillStyle = season.id === 'winter' ? '#e6edf4' : '#8fbf6a';
  ctx.fillRect(0, 200, CANVAS_WIDTH, CANVAS_HEIGHT - 200);
  // Season tint over everything.
  ctx.fillStyle = season.tint;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Winter snowflakes drifting on the ground.
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 173 + state.day * 31) % 1280;
      const y = 210 + ((i * 97) % 560);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const col = index % 4;
  const row = Math.floor(index / 4);
  const r = bedRect(col, row);
  const ripe = isMature(bed);
  // Soil.
  ctx.fillStyle = bed.moisture > 0 ? '#5a3d24' : '#7a5230';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = ripe ? '#ffd94d' : 'rgba(60, 40, 15, 0.5)';
  ctx.lineWidth = ripe ? 4 : 2;
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  // Moisture shine.
  if (bed.moisture > 0) {
    ctx.fillStyle = 'rgba(90, 160, 220, 0.25)';
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 10);
    ctx.fill();
    text(ctx, '💧', r.x + r.w - 18, r.y + 18, 14, '#fff', 'center');
  }
  if (bed.crop) drawPlant(ctx, bed, r);
  if (bed.weed) drawWeed(ctx, r);
  // Ripe glow label.
  if (ripe) {
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, r.x + r.w / 2 - 46, r.y + r.h - 26, 92, 20, 10);
    ctx.fill();
    text(ctx, '✦ RIPE! ✦', r.x + r.w / 2, r.y + r.h - 15, 12, '#5a3c00', 'center', true);
  }
}

function drawPlant(ctx, bed, r) {
  const crop = CROP_BY_ID[bed.crop];
  const stage = growthStage(bed);
  const kind = stageDrawKind(bed.crop, stage);
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 34;
  if (kind === 'dots') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 24 + i * 24, baseY + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stem.
  const stemH = kind === 'sprout' ? 22 : kind === 'stem' ? 52 : 66;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = kind === 'sprout' ? 4 : 6;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 10);
  ctx.quadraticCurveTo(cx - 6, baseY - stemH / 2, cx, baseY - stemH);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  const leafY = baseY - stemH * 0.55;
  ctx.beginPath();
  ctx.ellipse(cx - 18, leafY, 18, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 18, leafY - 6, 18, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'sprout') {
    ctx.beginPath();
    ctx.ellipse(cx - 10, baseY - stemH, 12, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 10, baseY - stemH, 12, 6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (kind === 'stem') {
    // Bud.
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, baseY - stemH - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(cx - 3, baseY - stemH - 9, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Fruit: the ripe plant, fruit dots placed around the crown.
  const n = fruitCount(bed.crop);
  for (let i = 0; i < n; i += 1) {
    const angle = -Math.PI / 2 + (i - (n - 1) / 2) * 0.55;
    const fx = cx + Math.cos(angle) * 30;
    const fy = baseY - stemH - 4 + Math.sin(angle) * 22;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(fx, fy, bed.crop === 'goldpumpkin' ? 22 : 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(fx - 3, fy - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Star sparkle for Starleaf.
  if (bed.crop === 'starleaf') {
    ctx.fillStyle = '#fff3c4';
    text(ctx, '✦', cx, baseY - stemH - 34, 18, '#fff3c4', 'center');
  }
}

function drawWeed(ctx, r) {
  const cx = r.x + 30;
  const baseY = r.y + r.h - 30;
  ctx.strokeStyle = '#3a6b2f';
  ctx.lineWidth = 4;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY);
    ctx.quadraticCurveTo(cx + dx - 6, baseY - 18, cx + dx - 12, baseY - 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(cx, baseY - 34, 7, 0, Math.PI * 2);
  ctx.fill();
  // Label sits in the bed's top-left corner, clear of the crop.
  text(ctx, 'weed!', r.x + 8, r.y + 16, 11, '#c0392b', 'left', true);
}

// The gardener holding the watering can follows the mouse while the Water
// tool is chosen; water drops fall while the mouse is held down.
function drawGardener(ctx, state) {
  const { x, y } = state.mouse;
  if (state.tool !== 'water' || x < 0 || state.screen !== 'play') return;
  // Water drops from the spout.
  ctx.fillStyle = '#4d9de0';
  for (let i = 0; i < 5; i += 1) {
    const dropY = y + 34 + i * 12 + ((state.titleTime * 90 + i * 23) % 12);
    ctx.beginPath();
    ctx.ellipse(x + 34, dropY, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gardener: straw hat, face, body, arm holding the can.
  ctx.fillStyle = '#e8c37a';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c98b';
  ctx.beginPath();
  ctx.arc(x, y - 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5da85f';
  ctx.beginPath();
  ctx.arc(x, y + 14, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y + 14, 32, 18);
  // The watering can in hand.
  ctx.fillStyle = '#7a8a99';
  roundRect(ctx, x + 14, y + 2, 26, 20, 6);
  ctx.fill();
  ctx.strokeStyle = '#7a8a99';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 8);
  ctx.lineTo(x + 52, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#4d9de0';
  ctx.beginPath();
  ctx.arc(x + 52, y + 28, 5, 0, Math.PI * 2);
  ctx.fill();
  // Can water level.
  ctx.fillStyle = '#4d9de0';
  const level = (state.canWater / 6) * 16;
  ctx.fillRect(x + 17, y + 19 - level, 20, level);
}

function drawParticles(ctx, state, dt) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    text(ctx, f.text, f.x, f.y, 18, f.color, 'center', true);
  }
  ctx.globalAlpha = 1;
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floats) {
    f.y -= 40 * dt;
    f.life -= dt;
  }
  state.floats = state.floats.filter((f) => f.life > 0);
}

export function spawnWaterBurst(state, x, y) {
  for (let i = 0; i < 18; i += 1) {
    state.particles.push({
      x: x + (state.rng() - 0.5) * 40,
      y,
      vx: (state.rng() - 0.5) * 90,
      vy: -40 - state.rng() * 80,
      r: 2 + state.rng() * 3,
      color: '#4d9de0',
      life: 0.7,
      maxLife: 0.7,
    });
  }
}

export function spawnSparkle(state, x, y, color = '#ffd94d') {
  for (let i = 0; i < 12; i += 1) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * 140,
      vy: -60 - state.rng() * 90,
      r: 2 + state.rng() * 3,
      color,
      life: 0.6,
      maxLife: 0.6,
    });
  }
}

export function spawnFloat(state, x, y, str, color = '#fff3c4') {
  state.floats.push({ x, y, text: str, color, life: 1.1, maxLife: 1.1 });
}

// --- The whole frame ---
export function drawGame(ctx, state, dt) {
  drawBackground(ctx, state);
  if (state.screen === 'title') {
    for (let i = 0; i < 12; i += 1) drawBed(ctx, state, i);
    drawTitleScreen(ctx, state);
    return;
  }
  // Beds.
  for (let i = 0; i < 12; i += 1) drawBed(ctx, state, i);
  // Hover highlight on the bed under the mouse.
  if (state.screen === 'play') {
    const { x, y } = state.mouse;
    const idx = bedIndexAt(x, y);
    if (idx >= 0) {
      const r = bedRect(idx % 4, Math.floor(idx / 4));
      ctx.strokeStyle = 'rgba(255, 217, 77, 0.9)';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
      ctx.stroke();
    }
  }
  drawPond(ctx, state);
  drawToolBar(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  drawTopBar(ctx, state);
  drawParticles(ctx, state, dt);
  drawGardener(ctx, state);
  if (state.screen === 'festival') drawFestivalScreen(ctx, state);
  if (state.helpOpen) drawHelpOverlay(ctx);
}

export { panel, roundRect, text };
