// audio.js — tiny Web Audio synth: every sound is generated, nothing loads.
// A soft music-box arpeggio under the hunt, chimes that climb with your
// combo, a dull thud for a wrong tap, and a little fanfare per scene.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// A gentle pentatonic loop (C major pentatonic, music-box register).
const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 440.0, 523.25,
  587.33, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0];
const BASS = [130.81, 196.0, 146.83, 196.0];

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export function unlockAudio() {
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (!musicTimer) {
    musicTimer = setInterval(() => {
      if (!ctx || muted) return;
      const now = ctx.currentTime + 0.03;
      tone(MELODY[step % MELODY.length], now, 0.85, 'triangle', 0.045);
      if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], now, 1.6, 'sine', 0.05);
      step++;
    }, 460);
  }
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}

export function isMuted() {
  return muted;
}

// Found one: a bright two-note chime that rises a step with each combo.
export function playFound(combo) {
  if (!ensure()) return;
  const now = ctx.currentTime;
  const base = 659.25 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, now, 0.5, 'sine', 0.2);
  tone(base * 1.5, now + 0.07, 0.65, 'sine', 0.18);
  tone(base * 2, now + 0.14, 0.8, 'triangle', 0.1);
}

export function playWrong() {
  if (!ensure()) return;
  const now = ctx.currentTime;
  tone(146.83, now, 0.28, 'square', 0.05);
  tone(110, now + 0.02, 0.34, 'sine', 0.14);
}

export function playHint() {
  if (!ensure()) return;
  const now = ctx.currentTime;
  [1318.5, 1567.98, 2093].forEach((f, i) => tone(f, now + i * 0.09, 0.6, 'sine', 0.09));
}

export function playTick() {
  if (!ensure()) return;
  tone(1174.66, ctx.currentTime, 0.09, 'sine', 0.06);
}

export function playSceneClear() {
  if (!ensure()) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * 0.13, 0.9, 'triangle', 0.16));
  tone(1318.5, now + 0.55, 1.3, 'sine', 0.12);
}

export function playGameOver() {
  if (!ensure()) return;
  const now = ctx.currentTime;
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, now + i * 0.2, 0.8, 'triangle', 0.13));
}

export function playClick() {
  if (!ensure()) return;
  tone(880, ctx.currentTime, 0.12, 'triangle', 0.07);
}
