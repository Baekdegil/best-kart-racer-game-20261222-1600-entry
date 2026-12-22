// Tiny WebAudio synth: countdown beeps, pickup chime, item whoosh,
// shell hit, banana spin, finish fanfare. No audio files, no network,
// and every sound is a few oscillators that clean up after themselves.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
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
  // The last countdown light beeps higher, so GO is audible blind.
  count: (last = false) => tone(last ? 660 : 440, 0.16),
  go: () => { tone(880, 0.4, 'square', 0.08); tone(1320, 0.3, 'sine', 0.05, 0, 0.05); },
  pickup: () => { tone(990, 0.1, 'sine', 0.09); tone(1320, 0.14, 'sine', 0.09, 0, 0.08); },
  item: () => tone(520, 0.28, 'sawtooth', 0.05, 700),
  hit: () => tone(220, 0.3, 'sawtooth', 0.08, -140),
  // Banana spin: a wobbling slide down, distinct from a shell hit.
  spin: () => { tone(700, 0.45, 'triangle', 0.09, -480); tone(520, 0.4, 'sine', 0.06, -320, 0.08); },
  lap: () => { tone(660, 0.12, 'sine', 0.09); tone(880, 0.18, 'sine', 0.09, 0, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, 0, i * 0.14)),
  // Beaten to the line: two falling notes, no fanfare.
  lose: () => { tone(392, 0.25, 'triangle', 0.09); tone(311, 0.4, 'triangle', 0.09, 0, 0.2); },
};
