// SUNSET GRAND PRIX — main loop, keyboard + mouse, screenshot states,
// and the ?test=1 self-test that drives a full race to the finish.
import { W, H, LAPS } from './data-circuit-and-karts.js';
import { Race, TRACK_LENGTH } from './race-model.js';
import { drawWorld, drawHud, drawFinish } from './track-art.js';
import { sfx, toggleMute } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const race = new Race();
const keys = new Set();
let paused = false;
let lastCount = 4;
let lastBanner = '';
let mouseSteer = 0;
let mouseDrive = false;

function input() {
  return {
    accel: keys.has('ArrowUp') || keys.has('KeyW') || mouseDrive,
    brake: keys.has('ArrowDown') || keys.has('KeyS'),
    steer: (keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0)
      + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) + mouseSteer,
    use: false,
  };
}
let useQueued = false;

addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'Space' || e.code === 'Enter') useQueued = true;
  if (e.code === 'KeyR') { race.reset(); lastCount = 4; }
  if (e.code === 'KeyP') paused = !paused;
  if (e.code === 'KeyM') race.say(toggleMute() ? 'SOUND OFF' : 'SOUND ON');
});
addEventListener('keyup', (e) => keys.delete(e.code));
// Losing the tab mid-race pauses instead of handing rivals free laps.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && race.phase === 'racing') paused = true;
});

// Mouse/touch: hold left/right half to steer (drag to change sides),
// hold to drive, click the item slot to use it. The slot rectangle
// here must match the one drawHud paints.
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  if (p.x > 348 && p.x < 468 && p.y > 14 && p.y < 66) { useQueued = true; return; }
  mouseDrive = true;
  mouseSteer = p.x < W / 2 ? -0.8 : 0.8;
});
canvas.addEventListener('pointermove', (e) => {
  if (!mouseDrive) return;
  mouseSteer = canvasPos(e).x < W / 2 ? -0.8 : 0.8;
});
const endPointer = () => { mouseDrive = false; mouseSteer = 0; };
addEventListener('pointerup', endPointer);
addEventListener('pointercancel', endPointer);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  const t = now / 1000;
  if (!paused && !shotMode) {
    const inp = input();
    inp.use = useQueued; useQueued = false;
    const pickupsBefore = race.player.pickups;
    race.step(dt, inp);
    if (race.phase === 'countdown') {
      const n = Math.ceil(race.count);
      if (n !== lastCount && n >= 1) { lastCount = n; sfx.count(n === 1); }
    }
    if (race.banner !== lastBanner) {
      lastBanner = race.banner;
      if (race.banner === 'GO!') sfx.go();
      else if (race.banner.startsWith('ITEM')) sfx.pickup();
      else if (race.banner === 'BANANA! SPIN!') sfx.spin();
      else if (race.banner.includes('HIT') || race.banner.includes('SPIN')) sfx.hit();
      else if (race.banner.includes('LAP')) sfx.lap();
      else if (race.banner.includes('WIN')) sfx.win();
      else if (race.banner.startsWith('FINISH')) sfx.lose();
      else if (race.banner) sfx.item();
    }
    if (race.player.pickups > pickupsBefore) sfx.pickup();
  }
  drawWorld(ctx, race, t);
  drawHud(ctx, race);
  if (race.phase === 'finished') drawFinish(ctx, race, t);
  if (paused) {
    ctx.fillStyle = 'rgba(16,20,42,0.6)'; ctx.fillRect(0, 0, W, H);
    ctx.font = '900 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff'; ctx.fillText('PAUSED — P TO RESUME', W / 2, H / 2);
  }
  if (testResult) drawTest(ctx, testResult);
}

// --- Deterministic screenshot states (real renders of the shipped code) --
const shotMode = params.has('shot');
function setupShot(name) {
  race.reset();
  const L = TRACK_LENGTH;
  if (name === 'grid') {
    race.phase = 'countdown'; race.count = 2.4;
  } else if (name === 'race') {
    race.phase = 'racing'; race.time = 31.4;
    const spots = [0.135, 0.075, 0.05, 0.105, 0.025, 0.0, -0.025, -0.05];
    race.karts.forEach((k, i) => {
      k.d = L + spots[i] * L; k.speed = 200;
      k.lat = [-12, 12, -6, 2, 16, -16, 8, -2][i];
    });
    race.player.item = 'boost'; race.player.boost = 1.6; race.player.pickups = 2;
    race.say('LAP 2 / 3');
  } else if (name === 'item') {
    race.phase = 'racing'; race.time = 47.8;
    const spots = [0.965, 0.935, 0.875, 0.905, 0.845, 0.815, 0.785, 0.755];
    race.karts.forEach((k, i) => {
      k.d = L + spots[i] * L; k.speed = 195;
      k.lat = [0, -12, 14, 2, -16, 10, -6, 16][i];
    });
    race.karts[0].spin = 1.2; race.karts[0].speed = 40;
    race.player.star = 2.4; race.player.boost = 2.4; race.player.pickups = 4;
    race.shells.push({ d: L + 0.922 * L, lat: -4, owner: 3, speed: 345 });
    race.bananas.push({ d: L + 0.888 * L, lat: -8, owner: 3 });
    for (const b of race.boxes) if (Math.abs(b.s / L - 0.92) < 0.01) b.taken = 6;
    race.say('SHELL HIT ZARA!');
  } else if (name === 'finish') {
    race.phase = 'racing'; race.time = 58.2;
    race.karts.forEach((k, i) => {
      k.d = LAPS * L - [110, 195, 280, 6, 365, 450, 535, 620][i];
      k.speed = 215; k.lat = [-12, 14, -4, 0, 16, -16, 8, -8][i];
    });
    race.player.boost = 1.4; race.player.pickups = 6;
    race.bestLap = 18.9; race.lastLap = 19.4;
    race.banner = ''; race.bannerT = 0;
    // Cross the line first, then show the win panel over the circuit.
    race.player.d = LAPS * L + 4;
    race.player.finished = true; race.player.finishTime = race.time;
    race.results = [race.player];
    race.phase = 'finished';
  }
}
if (shotMode) setupShot(params.get('shot'));

// --- Self-test: autopilot drives the full race; logic checks alongside --
let testResult = null;
function runTest() {
  const checks = [];
  const ok = (name, cond) => checks.push([name, !!cond]);
  const r = new Race();
  ok('8 karts on the grid', r.karts.length === 8);
  ok('player starts P4', r.positionOf(r.player) === 4);
  ok('15 item boxes', r.boxes.length === 15);
  ok('3 laps', LAPS === 3 && r.lapOf(r.player) === 1);
  // Overlapping karts shoulder apart instead of passing through.
  const [a, b] = [r.karts[0], r.karts[1]];
  a.d = b.d = 500; a.lat = 0; b.lat = 4;
  for (let i = 0; i < 30; i++) r.separate(1 / 60);
  ok('karts shoulder apart', Math.abs(b.lat - a.lat) > 12);
  r.reset();
  // Countdown then GO.
  for (let i = 0; i < 300 && r.phase === 'countdown'; i++) r.step(1 / 60, {});
  ok('countdown reaches GO', r.phase === 'racing');
  // Item logic: boost, shell, banana, star.
  r.player.item = 'boost'; r.useItem(r.player);
  ok('turbo boosts', r.player.boost > 0 && !r.player.item);
  r.player.item = 'banana'; r.useItem(r.player);
  ok('banana drops', r.bananas.length === 1);
  r.player.item = 'shell'; r.useItem(r.player);
  ok('shell fires', r.shells.length === 1);
  r.player.item = 'star'; r.useItem(r.player);
  ok('star powers', r.player.star > 0);
  // Full race on autopilot: drive, steer to the racing line, use items.
  let guard = 0;
  while (r.phase !== 'finished' && guard++ < 60 * 240) {
    const targetLat = Math.sin(r.player.d / 300) * 14;
    r.step(1 / 60, {
      accel: true,
      steer: Math.max(-1, Math.min(1, (targetLat - r.player.lat) / 12)),
      use: !!r.player.item,
    });
  }
  ok('full race finishes', r.phase === 'finished' && r.player.finished);
  ok('lap counter reached 3/3', r.lapOf(r.player) === 3);
  ok('best lap banked', r.bestLap > 5 && r.bestLap < 60);
  ok('gap to leader sane', r.gapToLeader() >= 0);
  ok('picked up items on track', r.player.pickups >= 1);
  ok('position is a real placing', r.positionOf(r.player) >= 1 && r.positionOf(r.player) <= 8);
  ok('race time sane', r.time > 25 && r.time < 240);
  const order = r.order();
  ok('order lists all 8', order.length === 8 && new Set(order.map((k) => k.name)).size === 8);
  const passed = checks.filter(([, c]) => c).length;
  return { checks, passed, total: checks.length, summary: r.summarise() };
}
function drawTest(c, res) {
  c.fillStyle = 'rgba(10,14,32,0.94)'; c.fillRect(340, 30, 600, 420);
  c.strokeStyle = '#37c978'; c.lineWidth = 4; c.strokeRect(340, 30, 600, 420);
  c.font = '900 30px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillStyle = res.passed === res.total ? '#37c978' : '#ff5c5c';
  c.fillText('TEST ' + (res.passed === res.total ? 'PASS' : 'FAIL') + ' ' + res.passed + '/' + res.total, W / 2, 70);
  // Row pitch shrinks to fit however many checks the suite grows to.
  const step = Math.min(24, 356 / res.checks.length);
  c.font = '600 16px system-ui, sans-serif'; c.textAlign = 'left';
  res.checks.forEach(([name, cond], i) => {
    c.fillStyle = cond ? '#c9f5d8' : '#ffb3b3';
    c.fillText((cond ? '✓ ' : '✗ ') + name, 390, 104 + i * step);
  });
}
if (params.has('test')) {
  testResult = runTest();
  window.__test = testResult;
  console.log('TEST', testResult.passed + '/' + testResult.total, JSON.stringify(testResult.summary));
}
window.__game = { race, summarise: () => race.summarise() };
requestAnimationFrame(frame);
