// Mossgrove Garden — tiny synthesized sounds (WebAudio, no audio files).
// Every sound is a short oscillator blip so the game needs no assets.

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function ensureCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function blip(freqFrom, freqTo, duration, type, volume) {
  if (muted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPlant() {
  blip(320, 520, 0.12, 'sine', 0.12);
}

export function playWater() {
  // A little descending patter: three quick drops.
  blip(900, 300, 0.09, 'triangle', 0.08);
  setTimeout(() => blip(800, 260, 0.09, 'triangle', 0.07), 70);
  setTimeout(() => blip(700, 240, 0.1, 'triangle', 0.06), 140);
}

export function playHarvest() {
  blip(520, 520, 0.09, 'sine', 0.12);
  setTimeout(() => blip(660, 660, 0.09, 'sine', 0.12), 90);
  setTimeout(() => blip(880, 880, 0.16, 'sine', 0.12), 180);
}

export function playError() {
  blip(180, 120, 0.16, 'square', 0.05);
}

export function playDay() {
  blip(440, 660, 0.18, 'sine', 0.08);
}

export function playWeed() {
  blip(240, 90, 0.14, 'sawtooth', 0.05);
}
