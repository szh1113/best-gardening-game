// Florwyn — sound: every effect and the garden melody are synthesized with
// WebAudio oscillators and filtered noise. No audio files, no network.
let ctx = null;
let master = null;
let musicTimer = null;
let musicStep = 0;
let muted = false;

// A gentle pentatonic walk in C major, one soft note per beat.
const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
  523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];
const BASS = [130.81, 130.81, 174.61, 196.0, 130.81, 174.61, 196.0, 130.81];

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst(start, dur, filterFreq, vol = 0.12) {
  if (!ctx || muted) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(start);
}

export function playPlant() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(392, t, 0.12, 'triangle', 0.16);
  tone(523.25, t + 0.07, 0.16, 'triangle', 0.14);
}

export function playWater() {
  if (!ctx) return;
  const t = ctx.currentTime;
  noiseBurst(t, 0.35, 900, 0.14);
  tone(880, t, 0.1, 'sine', 0.05);
  tone(660, t + 0.12, 0.14, 'sine', 0.05);
}

export function playHarvest() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.07, 0.18, 'triangle', 0.16));
}

export function playCoin() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(987.77, t, 0.1, 'square', 0.07);
  tone(1318.5, t + 0.08, 0.18, 'square', 0.07);
}

export function playError() {
  if (!ctx) return;
  tone(180, ctx.currentTime, 0.16, 'sawtooth', 0.07);
}

export function playWeed() {
  if (!ctx) return;
  noiseBurst(ctx.currentTime, 0.15, 500, 0.1);
  tone(300, ctx.currentTime, 0.1, 'triangle', 0.1);
}

export function playDayChime() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + i * 0.12, 0.3, 'sine', 0.12));
}

export function playFestival() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * 0.11, 0.3, 'triangle', 0.14));
}

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = window.setInterval(() => {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    tone(MELODY[musicStep % MELODY.length], t, 0.5, 'sine', 0.06);
    if (musicStep % 2 === 0) tone(BASS[(musicStep / 2) % BASS.length | 0], t, 0.9, 'sine', 0.05);
    musicStep += 1;
  }, 480);
}

export function stopMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
