// Florwyn — entry point: canvas setup, the main loop, and the ?scene=
// screenshot hook. The game runs at a fixed 1280x800 canvas, scaled by CSS
// to fit the window, and plays with mouse and keyboard only.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createState } from './state.js';
import { drawGame, updateParticles } from './render.js';
import { installInput } from './input.js';
import { ensureAudio, startMusic } from './audio.js';
import { stageScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
const seed = Number(params.get('seed') ?? '20261202') || 20261202;

// A ?scene= URL stages a real game forward for screenshots; otherwise the
// player starts fresh on the title screen.
const state = scene ? stageScene(scene, seed) : createState(seed);
// Debug hook for automated playtests (read-only from the outside).
window.__florwynState = state;
installInput(canvas, state);

let last = performance.now();
let firstInteraction = false;

function unlockAudio() {
  if (firstInteraction) return;
  firstInteraction = true;
  ensureAudio();
  startMusic();
}
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.titleTime += dt;
  updateParticles(state, dt);
  drawGame(ctx, state, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
