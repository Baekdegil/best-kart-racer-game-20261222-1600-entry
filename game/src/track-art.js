// Track art: sunset circuit, grandstand, item boxes, karts and HUD.
// Large full-colour shapes, few words — readable at a glance.
import { W, H, LAPS, HALF_WIDTH, ITEMS, TREES, TYRE_STACKS } from './data-circuit-and-karts.js';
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
function text(ctx, str, x, y, size, colour, align = 'center', weight = 900) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}

export function drawWorld(ctx, race, t) {
  // Sunset grass with mow stripes.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7ec850'); g.addColorStop(0.6, '#57b23e'); g.addColorStop(1, '#3f9c34');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = 0; x < W; x += 128) ctx.fillRect(x, 0, 64, H);
  // Infield pond + sand.
  ctx.fillStyle = '#f4d98a';
  ctx.beginPath(); ctx.ellipse(648, 252, 128, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#35b6e8';
  ctx.beginPath(); ctx.ellipse(648, 252, 112, 42, 0, 0, 7); ctx.fill();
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
    ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -4, 10, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  }
  for (const sh of race.shells) {
    const p = pointAt(sh.d, sh.lat);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 14);
    ctx.fillStyle = '#37c978'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Karts, back of the field first so leaders draw on top.
  for (const k of [...race.karts].sort((a, b) => a.d - b.d)) drawKart(ctx, k, t);
}

function drawStartLine(ctx) {
  const a = pointAt(0, -HALF_WIDTH), b = pointAt(0, HALF_WIDTH);
  const rows = 3, cols = 8;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const p1 = pointAt(r * 9 - 13, -HALF_WIDTH + (c * HALF_WIDTH * 2) / cols);
    ctx.save(); ctx.translate(p1.x, p1.y); ctx.rotate(p1.ang);
    ctx.fillStyle = (r + c) % 2 ? '#14182b' : '#ffffff';
    ctx.fillRect(0, 0, 9, (HALF_WIDTH * 2) / cols);
    ctx.restore();
  }
  // Gantry banner over the line.
  ctx.fillStyle = '#232a4a';
  ctx.fillRect(a.x - 8, a.y - 8, 16, 16); ctx.fillRect(b.x - 8, b.y - 8, 16, 16);
  ctx.save();
  ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2); ctx.rotate(a.ang + Math.PI / 2);
  ctx.fillStyle = '#e63b3b'; roundRect(ctx, -62, -16, 124, 32, 8); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '★ FINISH ★', 0, 1, 18, '#ffffff');
  ctx.restore();
}

function drawGrandstand(ctx, t) {
  ctx.save(); ctx.translate(640, 34);
  ctx.fillStyle = '#232a4a'; roundRect(ctx, -230, -26, 460, 52, 10); ctx.fill();
  const cols = ['#ff5c5c', '#ffb400', '#37c978', '#2e9be6', '#ff8ac2', '#ffffff'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 44; i++) {
    ctx.fillStyle = cols[(i + r * 3) % cols.length];
    ctx.beginPath();
    ctx.arc(-214 + i * 10, -12 + r * 13 + Math.sin(t * 5 + i) * 1.6, 3.6, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  // Bunting across the top corners.
  for (const [x0, x1] of [[16, 330], [950, 1264]]) {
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
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x + 5, y + 10, 20, 8, 0, 0, 7); ctx.fill();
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
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(ctx, -6, -12, 9, 24, 4); ctx.fill();
  // Driver: suit + big helmet.
  ctx.fillStyle = '#232a4a'; ctx.beginPath(); ctx.arc(-4, 0, 9, 0, 7); ctx.fill();
  ctx.fillStyle = k.helmet; ctx.beginPath(); ctx.arc(-3, 0, 8.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#14182b'; roundRect(ctx, 1, -6, 6, 12, 3); ctx.fill();
  ctx.restore();
  // Name plate + star sparkle.
  if (k.star > 0) {
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 5; i++) {
      const a = t * 6 + i * 1.26;
      text(ctx, '★', p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 20, 17, '#ffd23f');
    }
  }
  const label = k.player ? '▼ YOU' : k.name;
  ctx.font = '900 13px system-ui, sans-serif';
  const wdt = ctx.measureText(label).width + 14;
  ctx.fillStyle = k.player ? '#ffb400' : 'rgba(20,24,43,0.82)';
  roundRect(ctx, p.x - wdt / 2, p.y - 40, wdt, 19, 9); ctx.fill();
  text(ctx, label, p.x, p.y - 30, 13, k.player ? '#14182b' : '#ffffff');
}

export function drawHud(ctx, race) {
  const p = race.player;
  ctx.fillStyle = 'rgba(16,20,42,0.92)';
  roundRect(ctx, 14, 12, 402, 56, 14); ctx.fill();
  ctx.strokeStyle = '#ffb400'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LAP', 58, 30, 15, '#9fb4ff');
  text(ctx, race.lapOf(p) + '/' + LAPS, 58, 53, 27, '#ffffff');
  text(ctx, 'POS', 138, 30, 15, '#9fb4ff');
  text(ctx, race.positionOf(p) + '/8', 138, 53, 27, race.positionOf(p) === 1 ? '#ffd23f' : '#ffffff');
  const mm = Math.floor(race.time / 60), ss = (race.time % 60).toFixed(1).padStart(4, '0');
  text(ctx, 'TIME', 232, 30, 15, '#9fb4ff');
  text(ctx, mm + ':' + ss, 232, 53, 24, '#ffffff');
  // Item slot.
  ctx.fillStyle = '#232a4a'; roundRect(ctx, 306, 19, 96, 42, 10); ctx.fill();
  ctx.strokeStyle = p.item ? ITEMS[p.item].colour : '#4a5578'; ctx.lineWidth = 3; ctx.stroke();
  if (p.item) {
    text(ctx, ITEMS[p.item].icon, 330, 41, 26, ITEMS[p.item].colour);
    text(ctx, ITEMS[p.item].label, 368, 41, 14, '#ffffff');
  } else text(ctx, 'NO ITEM', 354, 41, 14, '#8b98c4');
  // Position tower, right side.
  ctx.fillStyle = 'rgba(16,20,42,0.88)';
  roundRect(ctx, 1118, 76, 148, 8 * 27 + 16, 12); ctx.fill();
  race.order().forEach((k, i) => {
    const y = 100 + i * 27;
    ctx.fillStyle = k.colour; ctx.beginPath(); ctx.arc(1140, y, 8, 0, 7); ctx.fill();
    text(ctx, (i + 1) + '  ' + k.name, 1156, y, 15,
      k.player ? '#ffd23f' : '#ffffff', 'left');
  });
  // Banner / countdown.
  if (race.phase === 'countdown') {
    const n = Math.ceil(race.count);
    ctx.fillStyle = 'rgba(16,20,42,0.55)'; ctx.fillRect(0, 150, W, 150);
    text(ctx, 'SUNSET GRAND PRIX', W / 2, 188, 44, '#ffd23f');
    text(ctx, '3 LAPS · 8 KARTS · ITEM BOXES · FIRST ACROSS THE LINE WINS', W / 2, 226, 19, '#ffffff');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = n === 3 - i ? '#e63b3b' : '#3a4266';
      ctx.beginPath(); ctx.arc(W / 2 - 52 + i * 52, 268, 19, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    }
    text(ctx, '↑ DRIVE · ← → STEER · SPACE ITEM', W / 2, 330, 18, '#ffffff');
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
  text(ctx, pos === 1 ? '🏆 YOU WIN!' : 'FINISH — P' + pos, W / 2, 116, 40, '#ffd23f');
  text(ctx, '3 LAPS · ' + race.player.pickups + ' ITEMS PICKED UP', W / 2, 148, 17, '#9fb4ff');
  race.order().forEach((k, i) => {
    const y = 178 + i * 22;
    ctx.fillStyle = k.colour; ctx.beginPath(); ctx.arc(500, y, 8, 0, 7); ctx.fill();
    text(ctx, (i + 1) + '.  ' + k.name, 522, y, 18, k.player ? '#ffd23f' : '#ffffff', 'left');
    text(ctx, i === 0 ? '★' : '', 780, y, 18, '#ffd23f');
  });
  text(ctx, 'R — RACE AGAIN', W / 2, 352, 17, '#ffffff');
}
