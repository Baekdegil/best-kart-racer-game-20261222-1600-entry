// Race model: centreline geometry, kart physics on rails-plus-steering,
// item boxes, shells and bananas, laps, positions and the finish.
// Karts are soft bodies now: they shoulder each other aside instead of
// passing through, and the player's lap times are kept for the HUD
// summary and the results panel.
import { CONTROL, RACERS, LAPS, HALF_WIDTH, BOX_ROWS, BOX_LATS, ITEM_CYCLE } from './data-circuit-and-karts.js';

// --- Centreline: closed Catmull-Rom through the control points -----------
function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}
export const CENTRE = [];
for (let i = 0; i < CONTROL.length; i++) {
  const p0 = CONTROL[(i - 1 + CONTROL.length) % CONTROL.length];
  const p1 = CONTROL[i];
  const p2 = CONTROL[(i + 1) % CONTROL.length];
  const p3 = CONTROL[(i + 2) % CONTROL.length];
  for (let j = 0; j < 48; j++) CENTRE.push(catmull(p0, p1, p2, p3, j / 48));
}
const SEG = [];
export let TRACK_LENGTH = 0;
for (let i = 0; i < CENTRE.length; i++) {
  const a = CENTRE[i], b = CENTRE[(i + 1) % CENTRE.length];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  SEG.push({ a, b, len, start: TRACK_LENGTH });
  TRACK_LENGTH += len;
}
// Point + heading at distance s along the lap, offset sideways by lat.
export function pointAt(s, lat = 0) {
  let d = ((s % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  let lo = 0, hi = SEG.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (SEG[mid].start + SEG[mid].len < d) lo = mid + 1; else hi = mid; }
  const seg = SEG[lo];
  const t = seg.len ? (d - seg.start) / seg.len : 0;
  const x = seg.a[0] + (seg.b[0] - seg.a[0]) * t;
  const y = seg.a[1] + (seg.b[1] - seg.a[1]) * t;
  const ang = Math.atan2(seg.b[1] - seg.a[1], seg.b[0] - seg.a[0]);
  return { x: x - Math.sin(ang) * lat, y: y + Math.cos(ang) * lat, ang };
}

export class Race {
  constructor() { this.reset(); }
  reset() {
    this.phase = 'countdown'; // countdown | racing | finished
    this.count = 3.999;
    this.time = 0;
    this.banner = '';
    this.bannerT = 0;
    this.itemSeq = 0;
    this.shells = [];
    this.bananas = [];
    this.boxes = [];
    for (const f of BOX_ROWS) for (const lat of BOX_LATS) {
      this.boxes.push({ s: f * TRACK_LENGTH, lat, taken: 0 });
    }
    this.karts = RACERS.map((r, i) => ({
      ...r, idx: i,
      d: -26 - Math.floor(i / 2) * 52,       // grid rows behind the line
      lat: i % 2 === 0 ? -17 : 17,
      speed: 0, spin: 0, boost: 0, star: 0, item: null,
      finished: false, finishTime: 0, wobble: i * 1.7, pickups: 0,
    }));
    this.player = this.karts.find((k) => k.player);
    this.results = [];
    // Player lap timing: the clock for the current lap starts at GO.
    this.lapStart = 0;
    this.lastLap = 0;
    this.bestLap = 0;
  }
  lapOf(k) { return Math.min(LAPS, Math.max(1, Math.floor(k.d / TRACK_LENGTH) + 1)); }
  order() {
    return [...this.karts].sort((a, b) =>
      (b.finished - a.finished) || (a.finished ? a.finishTime - b.finishTime : b.d - a.d));
  }
  positionOf(k) { return this.order().indexOf(k) + 1; }
  // Distance the player still has to make up on the race leader.
  gapToLeader() {
    const lead = Math.max(...this.karts.map((k) => k.d));
    return Math.max(0, Math.round(lead - this.player.d));
  }

  giveItem(k) {
    k.item = ITEM_CYCLE[this.itemSeq++ % ITEM_CYCLE.length];
    k.pickups++;
    if (k.player) this.say('ITEM: ' + k.item.toUpperCase() + ' — SPACE!');
  }
  say(text) { this.banner = text; this.bannerT = 2.2; }

  useItem(k) {
    if (!k.item || k.spin > 0 || this.phase !== 'racing') return false;
    const item = k.item; k.item = null;
    if (item === 'boost') { k.boost = 2.2; if (k.player) this.say('TURBO!'); }
    if (item === 'star') { k.star = 3.2; k.boost = Math.max(k.boost, 3.2); if (k.player) this.say('STAR POWER!'); }
    if (item === 'shell') {
      this.shells.push({ d: k.d + 30, lat: k.lat, owner: k.idx, speed: 345 });
      if (k.player) this.say('SHELL AWAY!');
    }
    if (item === 'banana') {
      this.bananas.push({ d: k.d - 34, lat: k.lat, owner: k.idx });
      if (k.player) this.say('BANANA DROPPED!');
    }
    return true;
  }

  // Soft kart-to-kart contact: overlapping karts shoulder apart across
  // the track, and the kart behind cannot simply drive through the one
  // in front — it has to lift, steer around, or spend a turbo/star.
  separate(dt) {
    for (let i = 0; i < this.karts.length; i++) {
      for (let j = i + 1; j < this.karts.length; j++) {
        const a = this.karts[i], b = this.karts[j];
        if (a.finished || b.finished) continue;
        const dd = b.d - a.d;
        const dl = b.lat - a.lat;
        if (Math.abs(dd) >= 36 || Math.abs(dl) >= 19) continue;
        const push = (19 - Math.abs(dl)) * Math.min(1, dt * 9) * 0.5;
        const dir = dl >= 0 ? 1 : -1;
        a.lat -= dir * push;
        b.lat += dir * push;
        const rear = dd >= 0 ? a : b;
        const front = dd >= 0 ? b : a;
        if (rear.boost === 0 && rear.star === 0 && rear.spin === 0) {
          rear.speed = Math.min(rear.speed, front.speed + 14);
        }
      }
    }
    for (const k of this.karts) {
      k.lat = Math.max(-HALF_WIDTH - 26, Math.min(HALF_WIDTH + 26, k.lat));
    }
  }

  // input: {accel, brake, steer:-1..1, use}
  step(dt, input = {}) {
    if (this.bannerT > 0) this.bannerT -= dt;
    if (this.phase === 'countdown') {
      this.count -= dt;
      if (this.count <= 0) { this.phase = 'racing'; this.say('GO!'); }
      return;
    }
    if (this.phase === 'finished') { this.time += dt; return; }
    this.time += dt;
    const lead = Math.max(...this.karts.map((k) => k.d));

    for (const k of this.karts) {
      if (k.finished) { k.speed = Math.max(0, k.speed - 60 * dt); k.d += k.speed * dt; continue; }
      k.spin = Math.max(0, k.spin - dt);
      k.boost = Math.max(0, k.boost - dt);
      k.star = Math.max(0, k.star - dt);
      const offTrack = Math.abs(k.lat) > HALF_WIDTH;
      let top = (k.player ? 226 : 206 * k.skill) + (k.boost > 0 ? 74 : 0);
      if (offTrack) top = Math.min(top, 124);
      if (k.spin > 0) top = 26;

      if (k.player) {
        if (input.use) this.useItem(k);
        if (input.accel && k.spin === 0) k.speed += 198 * dt;
        else if (input.brake) k.speed -= 190 * dt;
        else k.speed -= 26 * dt;
        k.speed = Math.max(input.brake ? -42 : 0, Math.min(top, k.speed));
        const steerRate = 100 * Math.min(1, Math.abs(k.speed) / 120 + 0.25);
        k.lat += (input.steer || 0) * steerRate * dt;
        k.lat = Math.max(-HALF_WIDTH - 26, Math.min(HALF_WIDTH + 26, k.lat));
      } else {
        // Rivals: pace with a wobble, mild catch-up, hunt item boxes.
        const gap = lead - k.d;
        const pace = top * (0.965 + 0.035 * Math.sin(this.time * 0.7 + k.wobble))
          + Math.min(16, Math.max(-8, gap * 0.02));
        k.speed += Math.sign(pace - k.speed) * Math.min(Math.abs(pace - k.speed), 130 * dt);
        const targetLat = Math.sin(k.d / 260 + k.wobble) * 17;
        k.lat += Math.max(-70 * dt, Math.min(70 * dt, targetLat - k.lat));
        if (k.item && ((this.time * 10 + k.idx * 7) % 23) < dt * 10) this.useItem(k);
      }
      const before = k.d;
      k.d += k.speed * dt;

      // Item boxes: same stretch of track, same lane.
      for (const box of this.boxes) {
        if (box.taken > 0) continue;
        const lapBase = Math.floor(k.d / TRACK_LENGTH) * TRACK_LENGTH;
        for (const base of [lapBase, lapBase - TRACK_LENGTH]) {
          const at = base + box.s;
          if (before < at && k.d >= at && Math.abs(k.lat - box.lat) < 17 && !k.item) {
            box.taken = 5; this.giveItem(k);
          }
        }
      }
      // Bananas.
      for (const b of this.bananas) {
        if (b.owner !== k.idx && Math.abs(k.d - b.d) < 16 && Math.abs(k.lat - b.lat) < 15 && k.star === 0) {
          k.spin = 1.3; k.speed *= 0.25; b.d = -1e9;
          if (k.player) this.say('BANANA! SPIN!');
        }
      }
      // Star bumps.
      if (k.star > 0) for (const o of this.karts) {
        if (o !== k && Math.abs(o.d - k.d) < 30 && Math.abs(o.lat - k.lat) < 20 && o.spin === 0) {
          o.spin = 1.4; o.speed *= 0.3;
        }
      }
      // Lap + finish, with the player's lap times banked on the line.
      const lapBefore = Math.floor(before / TRACK_LENGTH);
      const lapAfter = Math.floor(k.d / TRACK_LENGTH);
      if (k.player && lapAfter > lapBefore && k.d > 0) {
        if (lapAfter === 0) {
          // Crossing the line off the grid starts lap 1's clock; it is
          // not a completed lap and must not bank a bogus best time.
          this.lapStart = this.time;
        } else {
          this.lastLap = this.time - this.lapStart;
          this.lapStart = this.time;
          if (!this.bestLap || this.lastLap < this.bestLap) this.bestLap = this.lastLap;
          if (lapAfter === LAPS - 1) this.say('FINAL LAP!');
          else if (lapAfter < LAPS) this.say('LAP ' + (lapAfter + 1) + ' / ' + LAPS);
        }
      }
      if (k.d >= LAPS * TRACK_LENGTH && !k.finished) {
        k.finished = true; k.finishTime = this.time;
        this.results.push(k);
        if (k.player) {
          this.phase = 'finished';
          this.say(this.positionOf(k) === 1 ? 'YOU WIN!' : 'FINISH P' + this.positionOf(k));
        }
      }
    }
    this.separate(dt);
    for (const box of this.boxes) box.taken = Math.max(0, box.taken - dt);
    // Shells hunt the kart ahead of their owner.
    for (const sh of this.shells) {
      sh.d += sh.speed * dt;
      const target = this.karts
        .filter((k) => k.idx !== sh.owner && !k.finished && k.d > sh.d - 10)
        .sort((a, b) => a.d - b.d)[0];
      if (target) sh.lat += Math.max(-140 * dt, Math.min(140 * dt, target.lat - sh.lat));
      if (target && Math.abs(target.d - sh.d) < 18 && Math.abs(target.lat - sh.lat) < 18) {
        if (target.star === 0) { target.spin = 1.6; target.speed *= 0.25; }
        sh.d = 1e12;
        if (sh.owner === this.player.idx) this.say('SHELL HIT ' + target.name + '!');
      }
    }
    this.shells = this.shells.filter((s) => s.d < (LAPS + 1) * TRACK_LENGTH);
    this.bananas = this.bananas.filter((b) => b.d > -1e8);
  }

  summarise() {
    const p = this.player;
    return {
      phase: this.phase, time: +this.time.toFixed(1),
      lap: this.lapOf(p), laps: LAPS, position: this.positionOf(p),
      speed: Math.round(p.speed), item: p.item, pickups: p.pickups,
      gapToLeader: this.gapToLeader(),
      lastLap: +this.lastLap.toFixed(1), bestLap: +this.bestLap.toFixed(1),
      finished: p.finished,
      order: this.order().map((k) => k.name),
    };
  }
}
