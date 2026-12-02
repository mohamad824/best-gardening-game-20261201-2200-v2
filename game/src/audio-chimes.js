// audio-chimes.js — tiny WebAudio bleeps for planting, watering,
// harvesting and the day's end. No audio files, no network: three
// oscillators and a smile. Sound starts on the first click, as
// browsers require.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, dur, type, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur);
}

export function chimePlant() {
  tone(392, 0, 0.12, 'triangle');
  tone(523, 0.07, 0.14, 'triangle');
}

export function chimeWater() {
  tone(880, 0, 0.09, 'sine', 0.05);
  tone(1175, 0.06, 0.09, 'sine', 0.05);
  tone(1568, 0.12, 0.12, 'sine', 0.04);
}

export function chimeHarvest() {
  tone(523, 0, 0.1, 'triangle');
  tone(659, 0.08, 0.1, 'triangle');
  tone(784, 0.16, 0.18, 'triangle');
}

export function chimeCoins() {
  tone(988, 0, 0.08, 'square', 0.04);
  tone(1319, 0.07, 0.16, 'square', 0.04);
}

export function chimeNewDay() {
  tone(330, 0, 0.16, 'sine');
  tone(440, 0.12, 0.16, 'sine');
  tone(554, 0.24, 0.24, 'sine');
}
