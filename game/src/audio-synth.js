// Tiny WebAudio synth: countdown beeps, pickup chime, item whoosh,
// shell hit, finish fanfare. No audio files, no network.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'square', vol = 0.06, slide = 0, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
export const sfx = {
  count: () => tone(440, 0.16),
  go: () => tone(880, 0.4, 'square', 0.08),
  pickup: () => { tone(990, 0.1, 'sine', 0.09); tone(1320, 0.14, 'sine', 0.09, 0, 0.08); },
  item: () => tone(520, 0.28, 'sawtooth', 0.05, 700),
  hit: () => tone(220, 0.3, 'sawtooth', 0.08, -140),
  lap: () => { tone(660, 0.12, 'sine', 0.09); tone(880, 0.18, 'sine', 0.09, 0, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, 0, i * 0.14)),
};
