// Track art: sunset circuit, grandstand, item boxes, karts and HUD.
// Large full-colour shapes, few words — readable at a glance. Draw
// order matters for legibility: world first, then kart bodies, then
// name plates and the finish sign on top, so nothing important is
// ever covered by a kart that happens to drive over it.
import { W, H, LAPS, HALF_WIDTH, ITEMS, TREES, TYRE_STACKS, SUNSET } from './data-circuit-and-karts.js';
import { CENTRE, TRACK_LENGTH, pointAt } from './race-model.js';

function path(ctx, lat = 0) {
  ctx.beginPath();
  CENTRE.forEach((_, i) => {
    const s = (i / CENTRE.length) * TRACK_LENGTH;
    const p = pointAt(s, lat);
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, colour, align = 'center', weight = 900, shadow = false) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (shadow) { ctx.fillStyle = 'rgba(20,24,43,0.55)'; ctx.fillText(str, x + 2, y + 3); }
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
function clock(seconds) {
  const mm = Math.floor(seconds / 60);
  const ss = (seconds % 60).toFixed(1).padStart(4, '0');
  return mm + ':' + ss;
}

export function drawWorld(ctx, race, t) {
  // Golden-hour grass: warm at the top of the frame, dusk at the foot,
  // with mow stripes and a low sun glowing in the top-right corner.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, SUNSET.grassTop);
  g.addColorStop(0.6, SUNSET.grassMid);
  g.addColorStop(1, SUNSET.grassLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = 0; x < W; x += 128) ctx.fillRect(x, 0, 64, H);
  const sunGlow = ctx.createRadialGradient(1246, 30, 4, 1246, 30, 150);
  sunGlow.addColorStop(0, 'rgba(255,210,63,0.85)');
  sunGlow.addColorStop(0.35, 'rgba(255,138,61,0.35)');
  sunGlow.addColorStop(1, 'rgba(255,138,61,0)');
  ctx.fillStyle = sunGlow; ctx.fillRect(1096, 0, 184, 180);
  ctx.fillStyle = SUNSET.sun;
  ctx.beginPath(); ctx.arc(1246, 30, 27, 0, 7); ctx.fill();
  ctx.fillStyle = SUNSET.sunCore;
  ctx.beginPath(); ctx.arc(1246, 30, 19, 0, 7); ctx.fill();
  // Infield pond + sand, catching the sunset.
  ctx.fillStyle = '#f4d98a';
  ctx.beginPath(); ctx.ellipse(648, 252, 128, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#35b6e8';
  ctx.beginPath(); ctx.ellipse(648, 252, 112, 42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,80,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const y = 238 + i * 14;
    ctx.beginPath(); ctx.moveTo(606 + i * 16, y); ctx.lineTo(690 - i * 10, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(648, 252, 34 + i * 30 + Math.sin(t * 2 + i) * 3, 13 + i * 11, 0, 0.3, 2.6);
    ctx.stroke();
  }
  drawGrandstand(ctx, t);
  for (const [x, y] of TREES) drawTree(ctx, x, y);
  // Kerbs, asphalt, edge lines, centre dashes.
  ctx.lineJoin = 'round';
  path(ctx); ctx.strokeStyle = '#e63b3b'; ctx.lineWidth = HALF_WIDTH * 2 + 16; ctx.stroke();
  ctx.setLineDash([26, 26]); ctx.strokeStyle = '#ffffff';
  path(ctx); ctx.stroke(); ctx.setLineDash([]);
  path(ctx); ctx.strokeStyle = '#3c4257'; ctx.lineWidth = HALF_WIDTH * 2; ctx.stroke();
  path(ctx); ctx.strokeStyle = '#4a5169'; ctx.lineWidth = HALF_WIDTH * 2 - 14; ctx.stroke();
  ctx.setLineDash([18, 22]); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
  path(ctx); ctx.stroke(); ctx.setLineDash([]);
  drawStartLine(ctx);
  for (const [x, y] of TYRE_STACKS) drawTyres(ctx, x, y);
  // Item boxes: glowing rainbow cubes with a ? — pick one up, get an item.
  for (const box of race.boxes) {
    if (box.taken > 0) continue;
    const p = pointAt(box.s, box.lat);
    const bob = Math.sin(t * 4 + box.s) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 14, 5, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(p.x, p.y + bob); ctx.rotate(Math.sin(t * 2 + box.s) * 0.18);
    const hues = ['#ff5c5c', '#ffb400', '#37c978', '#2e9be6', '#8a5cf6'];
    ctx.fillStyle = hues[Math.floor(t * 3 + box.s / 200) % hues.length];
    roundRect(ctx, -13, -13, 26, 26, 6); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '?', 0, 1, 20, '#ffffff');
    ctx.restore();
  }
  for (const b of race.bananas) {
    const p = pointAt(b.d, b.lat);
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8a6d00'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -4, 10, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, -4, 10, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  }
  for (const sh of race.shells) {
    const p = pointAt(sh.d, sh.lat);
    // Motion trail so the shell's direction reads in a still frame.
    ctx.strokeStyle = 'rgba(55,201,120,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 1; i <= 3; i++) {
      const q = pointAt(sh.d - i * 17, sh.lat);
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 14);
    ctx.fillStyle = '#37c978'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Warm wash over the whole circuit, under the karts and HUD.
  const wash = ctx.createLinearGradient(0, 0, 0, H);
  wash.addColorStop(0, SUNSET.washTop);
  wash.addColorStop(0.55, SUNSET.washMid);
  wash.addColorStop(1, SUNSET.washLow);
  ctx.fillStyle = wash; ctx.fillRect(0, 0, W, H);
  // Kart bodies back-of-field first, then the finish sign, then every
  // name plate on top so a sign post never clips a racer's name.
  const sorted = [...race.karts].sort((a, b) => a.d - b.d);
  for (const k of sorted) drawKart(ctx, k, t);
  drawFinishSign(ctx);
  for (const k of sorted) drawPlate(ctx, k, t);
}

function drawStartLine(ctx) {
  const rows = 3, cols = 8;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const p1 = pointAt(r * 9 - 13, -HALF_WIDTH + (c * HALF_WIDTH * 2) / cols);
    ctx.save(); ctx.translate(p1.x, p1.y); ctx.rotate(p1.ang);
    ctx.fillStyle = (r + c) % 2 ? '#14182b' : '#ffffff';
    ctx.fillRect(0, 0, 9, (HALF_WIDTH * 2) / cols);
    ctx.restore();
  }
}

// The finish sign stands on the infield grass above the line, banner
// horizontal and readable, instead of a sideways pill across the track
// that the karts drive over and hide.
function drawFinishSign(ctx) {
  const cx = 570, top = 292;
  ctx.fillStyle = '#232a4a';
  ctx.fillRect(cx - 74, top + 30, 9, 46);
  ctx.fillRect(cx + 65, top + 30, 9, 46);
  ctx.fillStyle = '#e63b3b';
  roundRect(ctx, cx - 88, top, 176, 38, 10); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  // Chequer trim along the banner's top and bottom edges.
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i % 2 ? '#14182b' : '#ffffff';
    ctx.fillRect(cx - 80 + i * 15, top + 3, 15, 6);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#14182b';
    ctx.fillRect(cx - 80 + i * 15, top + 29, 15, 6);
  }
  text(ctx, '★ FINISH ★', cx, top + 19, 21, '#ffffff', 'center', 900, true);
}

function drawGrandstand(ctx, t) {
  ctx.save(); ctx.translate(712, 34);
  ctx.fillStyle = '#232a4a'; roundRect(ctx, -192, -26, 384, 52, 10); ctx.fill();
  const cols = ['#ff5c5c', '#ffb400', '#37c978', '#2e9be6', '#ff8ac2', '#ffffff'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 37; i++) {
    ctx.fillStyle = cols[(i + r * 3) % cols.length];
    ctx.beginPath();
    ctx.arc(-180 + i * 10, -12 + r * 13 + Math.sin(t * 5 + i) * 1.6, 3.6, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  // Bunting across the top corners.
  for (const [x0, x1] of [[16, 330], [950, 1206]]) {
    ctx.strokeStyle = 'rgba(20,24,43,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, 12);
    ctx.quadraticCurveTo((x0 + x1) / 2, 44, x1, 12); ctx.stroke();
    const cols = ['#ff5c5c', '#ffb400', '#37c978', '#2e9be6', '#8a5cf6'];
    for (let i = 0; i < 12; i++) {
      const u = i / 11, x = x0 + (x1 - x0) * u;
      const y = 12 + Math.sin(u * Math.PI) * 17;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 15);
      ctx.closePath(); ctx.fill();
    }
  }
}
function drawTree(ctx, x, y) {
  // Long evening shadow raking away from the sun.
  ctx.fillStyle = 'rgba(20,60,30,0.28)';
  ctx.beginPath(); ctx.ellipse(x - 16, y + 13, 30, 8, -0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 3, y, 6, 14);
  ctx.fillStyle = '#1e7a34'; ctx.beginPath(); ctx.arc(x, y - 8, 19, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c9c46'; ctx.beginPath(); ctx.arc(x - 8, y - 15, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8a3d';
  for (const [dx, dy] of [[-9, -12], [7, -18], [2, -4]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, 7); ctx.fill();
  }
}
function drawTyres(ctx, x, y) {
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#e63b3b';
    ctx.beginPath(); ctx.arc(x, y - i * 9, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#232a4a'; ctx.beginPath(); ctx.arc(x, y - i * 9, 5, 0, 7); ctx.fill();
  }
}

export function drawKart(ctx, k, t) {
  const p = pointAt(k.d, k.lat);
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.rotate(p.ang + (k.spin > 0 ? Math.sin(t * 22) * 0.9 : 0));
  // Shadow + boost flames.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(2, 5, 25, 13, 0, 0, 7); ctx.fill();
  if (k.boost > 0) {
    const fl = 16 + Math.sin(t * 40 + k.idx) * 6;
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(-22 - fl, 0); ctx.lineTo(-22, 7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-22 - fl * 0.6, 0); ctx.lineTo(-22, 4);
    ctx.closePath(); ctx.fill();
  }
  // Wheels.
  ctx.fillStyle = '#14182b';
  for (const [x, y] of [[13, -14], [13, 8], [-16, -15], [-16, 9]]) {
    roundRect(ctx, x, y, 12, 7, 3); ctx.fill();
  }
  // Body, nose, seat, wing.
  ctx.fillStyle = k.colour; roundRect(ctx, -21, -12, 42, 24, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(20,24,43,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(21, -8); ctx.lineTo(30, 0); ctx.lineTo(21, 8);
  ctx.closePath(); ctx.fillStyle = k.colour; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#232a4a'; roundRect(ctx, -24, -15, 7, 30, 3); ctx.fill();
  // Racing-number roundel on the rear flank: the field stays
  // identifiable even where name plates overlap.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-13, 0, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,24,43,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, String(k.num), -13, 0.5, 11, '#14182b');
  // Driver: suit + big helmet.
  ctx.fillStyle = '#232a4a'; ctx.beginPath(); ctx.arc(-1, 0, 9, 0, 7); ctx.fill();
  ctx.fillStyle = k.helmet; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#14182b'; roundRect(ctx, 4, -6, 6, 12, 3); ctx.fill();
  ctx.restore();
}

// Name plate + star sparkle, drawn after every kart body so a plate is
// never hidden behind the kart behind it.
function drawPlate(ctx, k, t) {
  const p = pointAt(k.d, k.lat);
  if (k.star > 0) {
    for (let i = 0; i < 5; i++) {
      const a = t * 6 + i * 1.26;
      text(ctx, '★', p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 20, 17, '#ffd23f', 'center', 900, true);
    }
  }
  const label = k.player ? '▼ YOU' : k.name;
  // Alternate plate height by grid-row pair so neighbouring plates
  // stagger instead of colliding when the field bunches up.
  const lift = Math.floor(k.idx / 2) % 2 ? 57 : 39;
  ctx.font = '900 12px system-ui, sans-serif';
  const wdt = ctx.measureText(label).width + 11;
  ctx.fillStyle = k.player ? '#ffb400' : 'rgba(20,24,43,0.85)';
  roundRect(ctx, p.x - wdt / 2, p.y - lift, wdt, 18, 9); ctx.fill();
  if (k.player) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
  text(ctx, label, p.x, p.y - lift + 9, 12, k.player ? '#14182b' : '#ffffff');
}

export function drawHud(ctx, race) {
  const p = race.player;
  ctx.fillStyle = 'rgba(16,20,42,0.92)';
  roundRect(ctx, 14, 12, 470, 56, 14); ctx.fill();
  ctx.strokeStyle = '#ffb400'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LAP', 52, 30, 15, '#9fb4ff');
  text(ctx, race.lapOf(p) + '/' + LAPS, 52, 53, 27, '#ffffff');
  text(ctx, 'POS', 126, 30, 15, '#9fb4ff');
  text(ctx, race.positionOf(p) + '/8', 126, 53, 27, race.positionOf(p) === 1 ? '#ffd23f' : '#ffffff');
  text(ctx, 'TIME', 214, 30, 15, '#9fb4ff');
  text(ctx, clock(race.time), 214, 53, 24, '#ffffff');
  // Speedometer: turbo and grass read instantly off this number.
  text(ctx, 'SPEED', 302, 30, 15, '#9fb4ff');
  const kmh = Math.round(Math.abs(p.speed) * 0.9);
  text(ctx, String(kmh), 302, 53, 27, p.boost > 0 ? '#ff8a3d' : '#ffffff');
  // Item slot (clickable; main.js hit-tests this exact rectangle).
  ctx.fillStyle = '#232a4a'; roundRect(ctx, 352, 19, 112, 42, 10); ctx.fill();
  ctx.strokeStyle = p.item ? ITEMS[p.item].colour : '#4a5578'; ctx.lineWidth = 3; ctx.stroke();
  if (p.item) {
    text(ctx, ITEMS[p.item].icon, 378, 41, 26, ITEMS[p.item].colour);
    text(ctx, ITEMS[p.item].label, 420, 41, 14, '#ffffff');
  } else text(ctx, 'NO ITEM', 408, 41, 14, '#8b98c4');
  // Position tower, right side, narrow enough to spare the bend.
  ctx.fillStyle = 'rgba(16,20,42,0.88)';
  roundRect(ctx, 1136, 72, 132, 8 * 26 + 34, 12); ctx.fill();
  text(ctx, 'POSITIONS', 1202, 90, 13, '#9fb4ff');
  race.order().forEach((k, i) => {
    const y = 116 + i * 26;
    ctx.fillStyle = k.colour; ctx.beginPath(); ctx.arc(1156, y, 8, 0, 7); ctx.fill();
    text(ctx, (i + 1) + '  ' + k.name, 1172, y, 15,
      k.player ? '#ffd23f' : '#ffffff', 'left');
  });
  // Banner / countdown.
  if (race.phase === 'countdown') {
    const n = Math.ceil(race.count);
    ctx.fillStyle = 'rgba(16,20,42,0.55)'; ctx.fillRect(0, 128, W, 164);
    text(ctx, 'SUNSET GRAND PRIX', W / 2, 164, 46, '#ffd23f', 'center', 900, true);
    text(ctx, '3 LAPS · 8 KARTS · ITEM BOXES · FIRST ACROSS THE LINE WINS', W / 2, 198, 19, '#ffffff');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = n === 3 - i ? '#e63b3b' : '#3a4266';
      ctx.beginPath(); ctx.arc(W / 2 - 86 + i * 52, 234, 19, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    }
    // The number beside the lights, for anyone reading a still frame.
    text(ctx, String(Math.max(1, n)), W / 2 + 66, 234, 44, '#ffffff', 'center', 900, true);
    text(ctx, 'YOU START P4 · ↑ DRIVE · ← → STEER · SPACE ITEM', W / 2, 274, 18, '#ffffff');
  } else if (race.bannerT > 0 && race.banner) {
    ctx.font = '900 34px system-ui, sans-serif';
    const wdt = ctx.measureText(race.banner).width + 56;
    ctx.fillStyle = 'rgba(16,20,42,0.88)';
    roundRect(ctx, W / 2 - wdt / 2, 86, wdt, 52, 14); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, race.banner, W / 2, 113, 34, '#ffd23f');
  }
}

export function drawFinish(ctx, race, t) {
  // Confetti over the line.
  const cols = ['#ff5c5c', '#ffb400', '#37c978', '#2e9be6', '#ff8ac2'];
  for (let i = 0; i < 90; i++) {
    const x = (i * 149) % W;
    const y = ((i * 83 + t * 130) % 330) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i);
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  const pos = race.positionOf(race.player);
  ctx.fillStyle = 'rgba(16,20,42,0.94)';
  roundRect(ctx, 400, 78, 480, 292, 20); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.stroke();
  // Chequer strip across the top of the results panel.
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#14182b' : '#ffffff';
    ctx.fillRect(424 + i * 27, 90, 27, 10);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#14182b';
    ctx.fillRect(424 + i * 27, 100, 27, 10);
  }
  text(ctx, pos === 1 ? '🏆 YOU WIN!' : 'FINISH — P' + pos, W / 2, 140, 40, '#ffd23f', 'center', 900, true);
  const best = race.bestLap > 0 ? ' · BEST LAP ' + clock(race.bestLap) : '';
  text(ctx, '3 LAPS · ' + race.player.pickups + ' ITEMS PICKED UP' + best, W / 2, 170, 17, '#9fb4ff');
  race.order().forEach((k, i) => {
    const y = 192 + i * 20;
    ctx.fillStyle = k.colour; ctx.beginPath(); ctx.arc(500, y, 8, 0, 7); ctx.fill();
    text(ctx, (i + 1) + '.  ' + k.name + '  #' + k.num, 522, y, 18,
      k.player ? '#ffd23f' : '#ffffff', 'left');
    text(ctx, i === 0 ? '★' : '', 780, y, 18, '#ffd23f');
  });
  text(ctx, 'R — RACE AGAIN', W / 2, 356, 17, '#ffffff');
}
