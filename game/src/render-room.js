// Painting one room in a single frame: spice shelves, the clue sacks
// in plain sight, the ledger desk drawer, the three-lock door, the
// keypad and the scent dial — all clickable, all labelled.
import { W, HOOK, fmt, clockText, rng } from './config.js';
import { spiceByName } from './spices.js';
import { medalsEarned } from './medals.js';

export const hotspots = [];
export function addHotspot(x, y, w, h, action, arg, label) {
  hotspots.push({ x, y, w, h, action, arg, label });
}
export function clearHotspots() { hotspots.length = 0; }

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.font = weight + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 58, W, 3);
  text(ctx, 'SAFFRON VAULT', 24, 30, 27, '#f7e3ae');
  text(ctx, 'ROOM ' + state.room.room + '/12 · ' + state.room.name.toUpperCase(), 300, 30, 16, '#cfe8dd');
  text(ctx, 'SCORE ' + fmt(state.score), 760, 30, 24, '#ffffff');
  text(ctx, 'STREAK x' + state.streak, 985, 20, 15, '#ffd98a');
  text(ctx, 'MEDALS ' + medalsEarned(state.medals) + '/96', 985, 42, 15, '#cfe8dd');
  const limit = state.mode.limit;
  const t = limit ? clockText(limit - state.room.elapsed) + ' LEFT' : clockText(state.room.elapsed);
  text(ctx, t, 1252, 20, 17, '#ffffff', 'right');
  text(ctx, state.mode.name + ' x' + state.mode.mult, 1252, 42, 13, '#ffd98a', 'right');
  // The one rule, printed on every frame.
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 61, W, 27);
  text(ctx, HOOK, W / 2, 75, 16, '#3a2405', 'center', '800');
}

function drawWall(ctx, state) {
  const wing = state.room.wing;
  ctx.fillStyle = wing.wall;
  ctx.fillRect(0, 88, W, 382);
  // Stencilled diamond motif across the plaster.
  ctx.fillStyle = 'rgba(150,90,40,0.16)';
  for (let x = 30; x < W; x += 64) {
    for (let y = 112; y < 360; y += 56) {
      ctx.save();
      ctx.translate(x + ((y / 56) % 2) * 32, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }
  // Teal tile wainscot.
  ctx.fillStyle = wing.tile;
  ctx.fillRect(0, 386, W, 84);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 386); ctx.lineTo(x, 470); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 428); ctx.lineTo(W, 428); ctx.stroke();
  ctx.fillStyle = wing.trim;
  ctx.fillRect(0, 380, W, 8);
  // Terracotta floor with perspective boards.
  ctx.fillStyle = wing.floor;
  ctx.fillRect(0, 470, W, 126);
  ctx.strokeStyle = 'rgba(60,30,10,0.35)';
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 46, 470);
    ctx.lineTo(640 + i * 110, 596);
    ctx.stroke();
  }
  for (const y of [492, 522, 560]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Patterned rug.
  ctx.fillStyle = '#8a2e3e';
  ctx.beginPath();
  ctx.moveTo(430, 596); ctx.lineTo(520, 486); ctx.lineTo(820, 486); ctx.lineTo(910, 596);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(232,168,18,0.5)';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(520 + i * 52, 540);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
  }
  // Hanging brass lamps.
  for (const lx of [210, 640, 1130]) {
    ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 88); ctx.lineTo(lx, 128); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, 152, 4, lx, 152, 90);
    glow.addColorStop(0, 'rgba(255,205,90,0.55)');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, 152, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9973a';
    ctx.beginPath();
    ctx.moveTo(lx - 30, 152); ctx.lineTo(lx + 30, 152); ctx.lineTo(lx + 12, 126); ctx.lineTo(lx - 12, 126);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, 156, 9, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, state.room.wing.name, 24, 104, 13, 'rgba(90,50,20,0.75)');
}

function drawJar(ctx, x, y, jar, index, state) {
  const spice = spiceByName(jar.spice);
  // Glass body and spice fill.
  ctx.fillStyle = 'rgba(240,248,245,0.85)';
  rr(ctx, x, y, 62, 76, 9); ctx.fill();
  ctx.fillStyle = spice.colour;
  rr(ctx, x + 5, y + (jar.searched ? 40 : 26), 52, jar.searched ? 31 : 45, 6); ctx.fill();
  // Grain speckle so jars read as filled, not flat.
  const rand = rng(index * 131 + state.room.room * 17);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(x + 8 + rand() * 46, y + 30 + rand() * 38, 3, 3);
  }
  // Cork lid and paper label.
  ctx.fillStyle = '#b98a52';
  rr(ctx, x + 8, y - 9, 46, 13, 4); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  rr(ctx, x + 6, y + 34, 50, 26, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  const words = jar.spice.split(' ');
  const labelSize = words[0].length > 8 ? 8 : 10;
  text(ctx, words[0].toUpperCase(), x + 31, y + 43, labelSize, '#5a3a14', 'center', '800');
  text(ctx, (words[1] || '').toUpperCase(), x + 31, y + 55, 9, '#5a3a14', 'center', '800');
  if (jar.searched) {
    ctx.strokeStyle = 'rgba(60,40,20,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 54, y + 68);
    ctx.moveTo(x + 54, y + 8); ctx.lineTo(x + 8, y + 68);
    ctx.stroke();
  }
  if (!jar.searched && index === state.room.keyJar && state.hintsUsed > 0) {
    text(ctx, '✦', x + 56, y + 4, 18, '#e8a812', 'center');
  }
  addHotspot(x, y - 10, 62, 88, 'jar', index, 'Search the ' + jar.spice + ' jar');
}

function drawShelves(ctx, state) {
  ctx.fillStyle = '#6e4525';
  rr(ctx, 24, 118, 356, 352, 8); ctx.fill();
  ctx.fillStyle = '#7d5230';
  rr(ctx, 34, 128, 336, 332, 6); ctx.fill();
  text(ctx, 'SPICE SHELF — CLICK JARS TO SEARCH', 202, 142, 13, '#f7e3ae', 'center', '800');
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 168 + shelf * 102;
    for (let col = 0; col < 4; col++) {
      drawJar(ctx, 52 + col * 84, y, state.room.jars[shelf * 4 + col], shelf * 4 + col, state);
    }
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(40, y + 78, 328, 10);
  }
  addHotspot(24, 118, 356, 26, 'lid', null, 'Read the jar lid inscriptions');
}

function drawPainting(ctx, state) {
  ctx.fillStyle = '#8a5a1e';
  rr(ctx, 408, 116, 238, 152, 6); ctx.fill();
  const grad = ctx.createLinearGradient(0, 126, 0, 258);
  grad.addColorStop(0, '#f2b04a');
  grad.addColorStop(0.6, '#d96a3a');
  grad.addColorStop(1, '#7a3b5e');
  ctx.fillStyle = grad;
  ctx.fillRect(420, 128, 214, 104);
  // Market skyline silhouette with domes and a minaret-like tower.
  ctx.fillStyle = '#40284a';
  ctx.fillRect(420, 196, 214, 36);
  for (const [cx, r] of [[458, 24], [530, 30], [596, 20]]) {
    ctx.beginPath(); ctx.arc(cx, 198, r, Math.PI, 0); ctx.fill();
  }
  ctx.fillRect(618, 140, 10, 92);
  ctx.beginPath(); ctx.arc(623, 140, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(470, 152, 17, 0, Math.PI * 2); ctx.fill();
  // Brass label plate: the scent trail, hidden in plain sight.
  ctx.fillStyle = '#3a2a14';
  ctx.fillRect(420, 234, 214, 26);
  const t = state.room.trail;
  text(ctx, t[0].split(' ')[0] + ' → ' + t[1].split(' ')[0] + ' → ' + t[2].split(' ')[0],
    527, 248, 14, '#ffd98a', 'center', '800');
  addHotspot(408, 116, 238, 152, 'painting', null, 'Read the painting label');
}

function drawSacks(ctx, state) {
  const labels = ['PEPPER', 'RICE', 'CLOVE', 'SALT'];
  const fills = ['#c9a86a', '#b98d54', '#d4b478', '#a87f4c'];
  for (let i = 0; i < 4; i++) {
    const x = 404 + i * 96;
    const y = 372;
    ctx.fillStyle = fills[i];
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 98);
    ctx.quadraticCurveTo(x - 4, y + 40, x + 22, y + 14);
    ctx.lineTo(x + 62, y + 14);
    ctx.quadraticCurveTo(x + 88, y + 40, x + 74, y + 98);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,25,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#8a6a38';
    ctx.fillRect(x + 20, y + 6, 44, 14);
    // Stencilled weight: the keypad code, in plain sight.
    ctx.fillStyle = '#fff6dd';
    rr(ctx, x + 12, y + 38, 60, 44, 4); ctx.fill();
    text(ctx, labels[i], x + 42, y + 50, 11, '#7a4a1a', 'center', '800');
    text(ctx, state.room.codeDigits[i] + ' kg', x + 42, y + 70, 22, '#8a2e1e', 'center', '800');
  }
  text(ctx, 'SACK WEIGHTS, LEFT TO RIGHT', 596, 356, 13, '#5a3a14', 'center', '800');
  addHotspot(404, 356, 384, 116, 'sacks', null, 'Read the sack weights');
}

function drawDesk(ctx, state) {
  const room = state.room;
  ctx.fillStyle = '#5e3d20';
  rr(ctx, 812, 330, 150, 140, 6); ctx.fill();
  ctx.fillStyle = '#6e4a28';
  ctx.fillRect(812, 330, 150, 16);
  // Open ledger on top.
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.moveTo(887, 306); ctx.lineTo(836, 296); ctx.lineTo(836, 330); ctx.lineTo(887, 338);
  ctx.lineTo(938, 330); ctx.lineTo(938, 296); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(844, 306 + i * 7); ctx.lineTo(880, 310 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(894, 310 + i * 7); ctx.lineTo(930, 306 + i * 7); ctx.stroke();
  }
  addHotspot(830, 290, 114, 52, 'ledger', null, 'Read the ledger');
  // The locked drawer (lock 1).
  const open = room.locks[0].open;
  ctx.fillStyle = open ? '#3a2812' : '#7d5230';
  rr(ctx, 828, open ? 398 : 362, 118, 62, 5); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
  if (open) {
    ctx.fillStyle = '#2a1c0c';
    rr(ctx, 828, 356, 118, 44, 5); ctx.fill();
    text(ctx, 'CRANK TAKEN', 887, 378, 12, '#ffd98a', 'center', '800');
  }
  drawPadlock(ctx, 887, open ? 429 : 393, open, 1);
  text(ctx, 'LOCK 1 · DRAWER', 887, 452, 12, '#f7e3ae', 'center', '800');
  addHotspot(828, 356, 118, 104, 'drawer', null, 'Open the drawer');
}

export function drawPadlock(ctx, cx, cy, open, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = open ? '#7ac74a' : '#d8d8d8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (open) ctx.arc(7, -12, 11, Math.PI * 0.9, Math.PI * 2.05);
  else ctx.arc(0, -10, 11, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = open ? '#4a8a2e' : '#b5502a';
  rr(ctx, -17, -10, 34, 30, 5); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath(); ctx.arc(0, 2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2, 2, 4, 9);
  ctx.restore();
}

function drawDoor(ctx, state) {
  const room = state.room;
  const allOpen = room.locks.every(l => l.open);
  // Arched door frame.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(972, 470); ctx.lineTo(972, 190);
  ctx.quadraticCurveTo(972, 104, 1042, 104);
  ctx.quadraticCurveTo(1112, 104, 1112, 190);
  ctx.lineTo(1112, 470); ctx.closePath(); ctx.fill();
  if (allOpen) {
    const dawn = ctx.createLinearGradient(0, 120, 0, 470);
    dawn.addColorStop(0, '#ffe9a8');
    dawn.addColorStop(0.55, '#f2a04a');
    dawn.addColorStop(1, '#d96a3a');
    ctx.fillStyle = dawn;
  } else {
    ctx.fillStyle = '#7a4a26';
  }
  ctx.beginPath();
  ctx.moveTo(986, 470); ctx.lineTo(986, 196);
  ctx.quadraticCurveTo(986, 118, 1042, 118);
  ctx.quadraticCurveTo(1098, 118, 1098, 196);
  ctx.lineTo(1098, 470); ctx.closePath(); ctx.fill();
  if (!allOpen) {
    ctx.strokeStyle = 'rgba(50,30,12,0.6)'; ctx.lineWidth = 3;
    for (const x of [1014, 1042, 1070]) {
      ctx.beginPath(); ctx.moveTo(x, 132); ctx.lineTo(x, 470); ctx.stroke();
    }
    // Iron bands and studs.
    ctx.fillStyle = '#33302e';
    ctx.fillRect(986, 210, 112, 14);
    ctx.fillRect(986, 420, 112, 14);
    ctx.fillStyle = '#c9973a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(1000 + i * 22, 217, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(1000 + i * 22, 427, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#40284a';
    ctx.fillRect(986, 400, 112, 70);
    for (const [cx, r] of [[1010, 20], [1066, 26]]) {
      ctx.beginPath(); ctx.arc(cx, 402, r, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(1042, 196, 28, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'DAWN', 1042, 150, 16, '#5a2405', 'center', '800');
  }
  // The three locks on the door face.
  const lockYs = [258, 326, 394];
  room.locks.forEach((lock, i) => {
    drawPadlock(ctx, 1042, lockYs[i], lock.open, 1.05);
    ctx.fillStyle = lock.open ? '#2e6e1e' : '#8a2e1e';
    rr(ctx, 1012, lockYs[i] + 22, 60, 18, 5); ctx.fill();
    text(ctx, lock.open ? (i + 1) + ' OPEN ✓' : 'LOCK ' + (i + 1), 1042, lockYs[i] + 32, 11,
      '#ffffff', 'center', '800');
  });
  // Scent trail dots above the door.
  room.trail.forEach((name, i) => {
    const done = room.locks[2].open || i < room.dialStep;
    ctx.fillStyle = spiceByName(name).colour;
    ctx.beginPath(); ctx.arc(1014 + i * 28, 96, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = done ? '#7ac74a' : '#fff6dd'; ctx.lineWidth = 3; ctx.stroke();
  });
  addHotspot(972, 104, 140, 366, 'door', null, 'Try the door');
}

function drawKeypad(ctx, state) {
  const room = state.room;
  ctx.fillStyle = '#26343a';
  rr(ctx, 1128, 104, 128, 196, 10); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LOCK 2 · KEYPAD', 1192, 122, 13, '#ffd98a', 'center', '800');
  ctx.fillStyle = room.locks[1].open ? '#2e6e1e' : '#10181c';
  rr(ctx, 1142, 136, 100, 34, 5); ctx.fill();
  const shown = room.locks[1].open ? 'OPEN ✓' :
    (room.keypadEntry + '····').slice(0, 4).split('').join(' ');
  text(ctx, shown, 1192, 154, 20, room.locks[1].open ? '#c8ffb0' : '#7ae8c8', 'center', '800');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const x = 1142 + (i % 3) * 36;
    const y = 180 + Math.floor(i / 3) * 29;
    ctx.fillStyle = '#3d545e';
    rr(ctx, x, y, 30, 24, 5); ctx.fill();
    text(ctx, k, x + 15, y + 13, 15, '#ffffff', 'center', '800');
    addHotspot(x, y, 30, 24, 'keypad', k, 'Keypad ' + k);
  });
}

function drawDial(ctx, state) {
  const room = state.room;
  ctx.fillStyle = '#3a2a3e';
  rr(ctx, 1128, 312, 128, 158, 10); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LOCK 3 · SCENT DIAL', 1192, 328, 12, '#ffd98a', 'center', '800');
  const cx = 1192, cy = 398, r = 52;
  room.dial.forEach((name, i) => {
    const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
    const isNext = !room.locks[2].open && name === room.trail[room.dialStep] && room.trailRead;
    ctx.fillStyle = spiceByName(name).colour;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0 + 0.03, a1 - 0.03);
    ctx.closePath(); ctx.fill();
    if (isNext) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    }
    const mid = (a0 + a1) / 2;
    const lx = cx + Math.cos(mid) * (r + 0);
    const ly = cy + Math.sin(mid) * (r + 0);
    addHotspot(lx - 20, ly - 20, 40, 40, 'dial', name, 'Turn dial to ' + name);
  });
  ctx.fillStyle = '#f7e3ae';
  ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
  text(ctx, room.crankFitted ? '✦' : 'NO', cx, cy - 4, 13, '#5a3a14', 'center', '800');
  text(ctx, room.crankFitted ? 'CRANK' : 'CRANK', cx, cy + 10, 9, '#5a3a14', 'center', '800');
  // Trail progress under the dial.
  text(ctx, room.locks[2].open ? 'TRAIL COMPLETE ✓' :
    'TRAIL ' + room.dialStep + '/3 ' + '✓'.repeat(room.dialStep) + '·'.repeat(3 - room.dialStep),
    1192, 460, 12, '#e8d8ff', 'center', '800');
}

function drawRulesBoard(ctx, state) {
  ctx.fillStyle = '#274d43';
  rr(ctx, 664, 116, 292, 152, 8); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 6; ctx.stroke();
  text(ctx, 'THE VAULT RULES', 810, 138, 16, '#ffd98a', 'center', '800');
  const lines = [
    '1  KEY hides in a spice jar → drawer',
    '2  SACK weights are the keypad code',
    '3  PAINTING names the scent trail',
    'wrong jar or scent resets the dial',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 684, 168 + i * 25, 14.5, i === 3 ? '#ffb08a' : '#eaf6ee', 'left', '700');
  });
  addHotspot(664, 116, 292, 152, 'lid', null, 'Read the vault rules');
}

export function drawRoom(ctx, state) {
  drawWall(ctx, state);
  drawShelves(ctx, state);
  drawPainting(ctx, state);
  drawRulesBoard(ctx, state);
  drawSacks(ctx, state);
  drawDesk(ctx, state);
  drawDoor(ctx, state);
  drawKeypad(ctx, state);
  drawDial(ctx, state);
  // Locks progress ribbon over the scene.
  const open = state.room.locks.filter(l => l.open).length;
  ctx.fillStyle = 'rgba(23,63,58,0.92)';
  rr(ctx, 404, 278, 244, 34, 8); ctx.fill();
  text(ctx, 'LOCKS ' + open + '/3 · CLUES ' + state.cluesFound + '/48 · JARS ' +
    state.room.jarsOpened + '/12', 526, 296, 14, '#f7e3ae', 'center', '800');
}
