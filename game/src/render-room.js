// Painting one room in a single frame: spice shelves, the painting
// that whispers the trail, the vault rules, clue sacks in plain
// sight, the ledger desk drawer, Auntie Bisi guarding the three-lock
// door, the keypad and the named scent dial — all clickable, all
// labelled, one room filling the frame. Each wing rebuilds the room
// geometry: arch shape, wall motif, floor pattern and painting scene.
import { W, HOOK, fmt, clockText, rng } from './config.js';
import { spiceByName, dialLabel } from './spices.js';
import { medalsEarned } from './medals.js';
import { rr, text, addHotspot, groundShadow } from './canvas-kit.js';
import { drawGuardian, drawSpeechBubble } from './render-keeper.js';

export { hotspots, addHotspot, clearHotspots, rr, text } from './canvas-kit.js';

// Centred text that shrinks to fit its plate instead of spilling.
export function textFit(ctx, str, cx, y, maxWidth, size, colour, weight = '800') {
  let s = size;
  ctx.font = weight + ' ' + s + 'px Georgia, "Times New Roman", serif';
  while (ctx.measureText(str).width > maxWidth && s > 9) {
    s -= 0.5;
    ctx.font = weight + ' ' + s + 'px Georgia, "Times New Roman", serif';
  }
  text(ctx, str, cx, y, s, colour, 'center', weight);
  return s;
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 58, W, 3);
  text(ctx, 'SAFFRON VAULT', 22, 30, 28, '#f7e3ae', 'left', '800');
  const open = state.room.locks.filter(l => l.open).length;
  text(ctx, 'ROOM ' + state.room.room + '/12 · ' + state.room.name.toUpperCase(),
    316, 21, 17, '#ffffff', 'left', '800');
  text(ctx, state.room.wing.name + ' · LOCKS ' + open + '/3 · CLUES ' +
    state.cluesFound + '/48', 316, 44, 13.5, '#cfe8dd');
  // The score, huge: it is the first number the eye should land on.
  text(ctx, 'SCORE', 1008, 17, 12, '#ffd98a', 'right', '800');
  text(ctx, fmt(state.score), 1008, 41, 31, '#ffffff', 'right', '800');
  text(ctx, 'STREAK x' + state.streak, 1026, 20, 15, '#ffd98a', 'left', '800');
  text(ctx, 'MEDALS ' + medalsEarned(state.medals) + '/144', 1026, 42, 15, '#cfe8dd', 'left', '800');
  const limit = state.mode.limit;
  const t = limit ? clockText(limit - state.room.elapsed) + ' LEFT' : clockText(state.room.elapsed);
  text(ctx, t, 1258, 20, 17, '#ffffff', 'right', '800');
  text(ctx, state.mode.name + ' x' + state.mode.mult, 1258, 42, 13, '#ffd98a', 'right', '800');
  // The one rule, printed on every frame on an amber plate.
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 61, W, 27);
  text(ctx, HOOK, W / 2, 75, 17.5, '#3a2405', 'center', '800');
}

function drawMotif(ctx, motif, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (motif === 'diamond') {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-8, -8, 16, 16);
  } else if (motif === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.quadraticCurveTo(11, 0, 0, 13);
    ctx.quadraticCurveTo(-11, 0, 0, -13);
    ctx.fill();
  } else if (motif === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 14;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI * 0.35, Math.PI * 1.65); ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(6, -3, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawFloor(ctx, wing) {
  ctx.fillStyle = wing.floor;
  ctx.fillRect(0, 500, W, 96);
  ctx.strokeStyle = 'rgba(50,26,10,0.4)';
  ctx.lineWidth = 2;
  if (wing.floorStyle === 'planks') {
    for (let i = -6; i <= 14; i++) {
      ctx.beginPath();
      ctx.moveTo(640 + i * 46, 500);
      ctx.lineTo(640 + i * 108, 596);
      ctx.stroke();
    }
    for (const y of [524, 556]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  } else if (wing.floorStyle === 'checker') {
    for (let row = 0; row < 3; row++) {
      const y = 500 + row * 32;
      for (let col = 0; col < 16; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,240,210,0.22)';
          ctx.fillRect(col * 80 + (row % 2) * 40 - 40, y, 80, 32);
        }
      }
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  } else if (wing.floorStyle === 'tiles') {
    for (let x = 0; x <= W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 30, 596); ctx.stroke();
    }
    for (const y of [532, 564]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(232,168,18,0.35)';
    for (let x = 32; x < W; x += 128) {
      ctx.save(); ctx.translate(x, 548); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14); ctx.restore();
    }
  } else {
    for (let x = -40; x < W + 40; x += 56) {
      ctx.beginPath(); ctx.moveTo(x, 596); ctx.lineTo(x + 48, 500); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 48, 596); ctx.lineTo(x, 500); ctx.stroke();
    }
  }
  // Patterned rug the keeper stands on, footprints crossing it.
  ctx.fillStyle = '#8a2e3e';
  ctx.beginPath();
  ctx.moveTo(372, 596); ctx.lineTo(462, 506); ctx.lineTo(858, 506); ctx.lineTo(948, 596);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(396, 588); ctx.lineTo(478, 514); ctx.lineTo(842, 514); ctx.lineTo(924, 588);
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = 'rgba(232,168,18,0.55)';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(512 + i * 52, 552);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
  }
}

function drawWall(ctx, state) {
  const wing = state.room.wing;
  const grad = ctx.createLinearGradient(0, 88, 0, 404);
  grad.addColorStop(0, wing.wallDark);
  grad.addColorStop(0.35, wing.wall);
  grad.addColorStop(1, wing.wall);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 88, W, 316);
  // Stencilled wing motif across the plaster.
  ctx.fillStyle = 'rgba(120,70,30,0.18)';
  for (let x = 34; x < W; x += 68) {
    for (let y = 118; y < 386; y += 58) {
      drawMotif(ctx, wing.motif, x + ((y / 58) % 2) * 34, y);
    }
  }
  // Ceiling shadow under the hook plate: night presses in.
  const shade = ctx.createLinearGradient(0, 88, 0, 150);
  shade.addColorStop(0, 'rgba(30,18,40,0.4)');
  shade.addColorStop(1, 'rgba(30,18,40,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 88, W, 62);
  // Tile wainscot with a trim rail.
  ctx.fillStyle = wing.tile;
  ctx.fillRect(0, 404, W, 96);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, 404); ctx.lineTo(x, 500); ctx.stroke();
  }
  for (const y of [436, 468]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,233,168,0.3)';
  for (let x = 23; x < W; x += 184) ctx.fillRect(x - 8, 444, 16, 16);
  ctx.fillStyle = wing.trim;
  ctx.fillRect(0, 396, W, 9);
  drawFloor(ctx, wing);
  // Hanging brass lamps, warm pools against the night wall.
  for (const lx of [200, 640, 1120]) {
    ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 88); ctx.lineTo(lx, 122); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, 146, 4, lx, 146, 104);
    glow.addColorStop(0, 'rgba(255,205,90,0.5)');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, 146, 104, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9973a';
    ctx.beginPath();
    ctx.moveTo(lx - 32, 146); ctx.lineTo(lx + 32, 146);
    ctx.lineTo(lx + 13, 120); ctx.lineTo(lx - 13, 120);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, 150, 9, 0, Math.PI * 2); ctx.fill();
  }
}

function drawJar(ctx, x, y, jar, index, state) {
  const spice = spiceByName(jar.spice);
  groundShadow(ctx, x + 33, y + 86, 30, 5, 0.25);
  ctx.fillStyle = 'rgba(240,248,245,0.88)';
  rr(ctx, x, y, 66, 84, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = spice.colour;
  rr(ctx, x + 5, y + (jar.searched ? 46 : 28), 56, jar.searched ? 33 : 51, 7); ctx.fill();
  const rand = rng(index * 131 + state.room.room * 17);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(x + 8 + rand() * 50, y + 32 + rand() * 44, 3, 3);
  }
  ctx.fillStyle = '#b98a52';
  rr(ctx, x + 9, y - 10, 48, 14, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.stroke();
  // Paper label with the spice name big enough to read at a glance.
  ctx.fillStyle = '#fff6dd';
  rr(ctx, x + 5, y + 36, 56, 34, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,30,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  const labelSize = spice.short.length > 7 ? 10 : 12;
  text(ctx, spice.short, x + 33, y + 48, labelSize, '#5a3a14', 'center', '800');
  text(ctx, spice.note, x + 33, y + 62, 8.5, '#8a6a38', 'center', '600');
  if (jar.searched) {
    ctx.strokeStyle = 'rgba(60,40,20,0.65)'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 9); ctx.lineTo(x + 57, y + 75);
    ctx.moveTo(x + 57, y + 9); ctx.lineTo(x + 9, y + 75);
    ctx.stroke();
  }
  if (!jar.searched && index === state.room.keyJar && state.hintsUsed > 0) {
    text(ctx, '✦', x + 60, y + 2, 20, '#e8a812', 'center', '800');
  }
  addHotspot(x, y - 11, 66, 97, 'jar', index, 'Search the ' + jar.spice + ' jar');
}

function drawShelves(ctx, state) {
  const wing = state.room.wing;
  groundShadow(ctx, 182, 500, 170, 9, 0.3);
  ctx.fillStyle = '#5e3d20';
  rr(ctx, 16, 100, 332, 396, 9); ctx.fill();
  ctx.fillStyle = '#7d5230';
  rr(ctx, 26, 110, 312, 376, 7); ctx.fill();
  // Sign plate in the wing's own arch shape.
  ctx.fillStyle = wing.trim;
  ctx.beginPath();
  if (wing.arch === 'pointed') {
    ctx.moveTo(52, 148); ctx.lineTo(52, 128);
    ctx.quadraticCurveTo(182, 92, 312, 128);
    ctx.lineTo(312, 148);
  } else if (wing.arch === 'horseshoe') {
    ctx.moveTo(46, 148);
    ctx.ellipse(182, 148, 136, 46, 0, Math.PI, 0);
    ctx.lineTo(318, 148);
  } else if (wing.arch === 'round') {
    ctx.moveTo(60, 148);
    ctx.ellipse(182, 148, 122, 40, 0, Math.PI, 0);
    ctx.lineTo(304, 148);
  } else {
    ctx.moveTo(52, 148); ctx.lineTo(52, 108); ctx.lineTo(312, 108); ctx.lineTo(312, 148);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, wing.name + ' · SPICE SHELF', 182, 128, 15, '#fff6dd', 'center', '800');
  text(ctx, 'CLICK JARS TO SEARCH · SEARCHED ' + state.room.jarsOpened + '/12',
    182, 143, 11, '#f7e3ae', 'center', '800');
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 156 + shelf * 114;
    for (let col = 0; col < 4; col++) {
      drawJar(ctx, 34 + col * 77, y, state.room.jars[shelf * 4 + col], shelf * 4 + col, state);
    }
    ctx.fillStyle = '#4a3016';
    ctx.fillRect(30, y + 86, 304, 11);
    ctx.fillStyle = 'rgba(255,220,150,0.25)';
    ctx.fillRect(30, y + 86, 304, 3);
  }
  addHotspot(16, 100, 332, 48, 'lid', null, 'Read the jar lid inscriptions');
}

function drawPaintingScene(ctx, kind, x, y, w, h) {
  if (kind === 'market') {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#f2b04a'); grad.addColorStop(0.6, '#d96a3a');
    grad.addColorStop(1, '#7a3b5e');
    ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x + 52, y + 34, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#40284a';
    ctx.fillRect(x, y + h - 34, w, 34);
    for (const [cx, r] of [[44, 26], [118, 34], [186, 22]]) {
      ctx.beginPath(); ctx.arc(x + cx, y + h - 32, r, Math.PI, 0); ctx.fill();
    }
    ctx.fillRect(x + w - 26, y + 22, 11, h - 22);
    ctx.beginPath(); ctx.arc(x + w - 20, y + 22, 12, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 9; i++) ctx.fillRect(x + 18 + i * 26, y + h - 22, 5, 7);
  } else if (kind === 'garden') {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#bfe0d8'); grad.addColorStop(1, '#5d8a5e');
    ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(x + w - 44, y + 30, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e5e3a';
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(x + 26 + i * 42 + row * 12, y + h - 18 - row * 26, 30, 15, 0, Math.PI, 0);
        ctx.fill();
      }
    }
    ctx.strokeStyle = '#274d43'; ctx.lineWidth = 2.5;
    for (const [bx, by] of [[52, 30], [92, 20], [132, 36]]) {
      ctx.beginPath();
      ctx.moveTo(x + bx - 9, y + by);
      ctx.quadraticCurveTo(x + bx - 3, y + by - 7, x + bx, y + by);
      ctx.quadraticCurveTo(x + bx + 3, y + by - 7, x + bx + 9, y + by);
      ctx.stroke();
    }
  } else if (kind === 'field') {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#f7c65a'); grad.addColorStop(0.55, '#e88a3a');
    grad.addColorStop(1, '#8a4a6e');
    ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 44, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6e3a5e';
    ctx.fillRect(x, y + h - 46, w, 46);
    ctx.strokeStyle = 'rgba(255,220,150,0.6)'; ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + i * 14, y + h - 46);
      ctx.lineTo(x + w / 2 + i * 44, y + h);
      ctx.stroke();
    }
    const rand = rng(41);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 3 ? '#c98ad9' : '#e8a812';
      ctx.beginPath();
      ctx.arc(x + rand() * w, y + h - 44 + rand() * 42, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#a8c8d8'); grad.addColorStop(1, '#3e5e4a');
    ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(x + 44, y + 28, 15, 0, Math.PI * 2); ctx.fill();
    for (const tx of [52, 118, 184]) {
      ctx.fillStyle = '#5e3d20';
      ctx.fillRect(x + tx - 6, y + 44, 12, h - 44);
      ctx.fillStyle = '#2e6e44';
      for (const [dx, dy, r] of [[0, 30, 34], [-26, 48, 24], [26, 48, 24]]) {
        ctx.beginPath(); ctx.arc(x + tx + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#8a4a26'; ctx.lineWidth = 4;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(x + tx + dx, y + 58);
        ctx.quadraticCurveTo(x + tx + dx + 4, y + 78, x + tx + dx, y + 96);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#274d33';
    ctx.fillRect(x, y + h - 14, w, 14);
  }
}

function drawPainting(ctx, state) {
  groundShadow(ctx, 488, 266, 126, 7, 0.25);
  ctx.fillStyle = '#8a5a1e';
  rr(ctx, 364, 100, 248, 162, 7); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 2.5; ctx.stroke();
  drawPaintingScene(ctx, state.room.wing.painting, 376, 110, 224, 112);
  ctx.strokeStyle = 'rgba(58,42,20,0.7)'; ctx.lineWidth = 2;
  ctx.strokeRect(376, 110, 224, 112);
  // Brass label plate: the scent trail by name, hidden in plain sight.
  ctx.fillStyle = '#2a1c0c';
  ctx.fillRect(376, 224, 224, 30);
  const t = state.room.trail;
  const trailText = dialLabel(t[0]) + ' → ' + dialLabel(t[1]) + ' → ' + dialLabel(t[2]);
  textFit(ctx, trailText, 488, 240, 216, 18, '#ffd98a');
  addHotspot(364, 100, 248, 162, 'painting', null, 'Read the painting label');
  // Progress ribbon under the painting.
  const open = state.room.locks.filter(l => l.open).length;
  ctx.fillStyle = 'rgba(23,63,58,0.94)';
  rr(ctx, 364, 270, 248, 32, 8); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'LOCKS ' + open + '/3 · CLUES ' + state.cluesFound + '/48',
    488, 287, 16, '#f7e3ae', 'center', '800');
}

export function drawPadlock(ctx, cx, cy, open, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = open ? '#7ac74a' : '#e8e8e8';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  if (open) ctx.arc(8, -12, 11, Math.PI * 0.9, Math.PI * 2.05);
  else ctx.arc(0, -10, 11, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = open ? '#4a8a2e' : '#b5502a';
  rr(ctx, -18, -10, 36, 32, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath(); ctx.arc(0, 3, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2.2, 3, 4.4, 10);
  ctx.restore();
}

function drawRulesBoard(ctx, state) {
  ctx.fillStyle = '#274d43';
  rr(ctx, 628, 100, 268, 154, 9); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 6; ctx.stroke();
  text(ctx, 'THE VAULT RULES', 762, 121, 17, '#ffd98a', 'center', '800');
  const lines = [
    'KEY in a jar → drawer',
    'SACK kg = keypad code',
    'PAINTING trail → dial',
  ];
  lines.forEach((line, i) => {
    const y = 150 + i * 30;
    drawPadlock(ctx, 656, y - 2, state.room.locks[i].open, 0.62);
    text(ctx, line, 682, y, 16, '#eaf6ee', 'left', '700');
  });
  text(ctx, 'wrong scent resets the dial', 762, 235, 14.5, '#ffb08a', 'center', '800');
  addHotspot(628, 100, 268, 154, 'lid', null, 'Read the vault rules');
}

// Strings of dried chillies and bay leaves over the sacks: market
// dressing that fills the wall between painting and sacks.
function drawGarlands(ctx, state) {
  const strings = [
    { x: 368, colour: '#c41e1e', leaf: false },
    { x: 700, colour: '#4a7a44', leaf: true },
    { x: 742, colour: '#e8a812', leaf: false },
  ];
  for (const s of strings) {
    ctx.strokeStyle = 'rgba(90,60,30,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s.x, 304); ctx.lineTo(s.x, 352); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const y = 312 + i * 10;
      ctx.fillStyle = s.colour;
      if (s.leaf) {
        ctx.beginPath();
        ctx.ellipse(s.x + (i % 2 ? 6 : -6), y, 8, 4.5, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(s.x - 5, y - 4);
        ctx.quadraticCurveTo(s.x + 7, y, s.x - 2, y + 9);
        ctx.quadraticCurveTo(s.x - 7, y, s.x - 5, y - 4);
        ctx.fill();
      }
    }
  }
  text(ctx, 'SACK kg = KEYPAD CODE', 488, 322, 16, '#5a3a14', 'center', '800');
  ctx.strokeStyle = '#b5502a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(390, 334); ctx.lineTo(586, 334); ctx.stroke();
  text(ctx, 'read left to right', 488, 348, 12.5, '#7a4a1a', 'center', '600');
}

// One burlap sack: rolled cuff with the spice mound showing, rope
// tie, stitched seams, a patch, and the weight stencilled huge —
// the keypad code hiding in plain sight.
function drawSack(ctx, x, label, mound, digit, index) {
  const y = 368;
  const fills = ['#c9a86a', '#b98d54', '#d4b478', '#a87f4c'];
  groundShadow(ctx, x + 44, 502, 46, 8, 0.32);
  ctx.fillStyle = fills[index];
  ctx.beginPath();
  ctx.moveTo(x + 8, 500);
  ctx.quadraticCurveTo(x - 6, 440, x + 14, 402);
  ctx.lineTo(x + 74, 402);
  ctx.quadraticCurveTo(x + 94, 440, x + 80, 500);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,25,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
  // Burlap weave.
  ctx.strokeStyle = 'rgba(120,85,40,0.35)'; ctx.lineWidth = 1.5;
  for (let wy = 416; wy < 496; wy += 11) {
    ctx.beginPath(); ctx.moveTo(x + 6, wy); ctx.lineTo(x + 82, wy); ctx.stroke();
  }
  // Rolled cuff and the spice mound inside the open mouth.
  ctx.fillStyle = '#8a6a38';
  rr(ctx, x + 10, y + 16, 68, 24, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,18,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = mound;
  ctx.beginPath(); ctx.ellipse(x + 44, y + 18, 27, 10, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 44, y + 12, 15, 8, 0, Math.PI, 0); ctx.fill();
  // Rope tie with a knot and loose ends.
  ctx.strokeStyle = '#6e4a20'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 12, y + 44); ctx.lineTo(x + 76, y + 44); ctx.stroke();
  ctx.fillStyle = '#6e4a20';
  ctx.beginPath(); ctx.arc(x + 66, y + 46, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 66, y + 50); ctx.lineTo(x + 74, y + 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 64, y + 50); ctx.lineTo(x + 58, y + 64); ctx.stroke();
  // Stitched side seams and a patch.
  ctx.strokeStyle = 'rgba(90,60,25,0.7)'; ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x + 14, y + 52); ctx.lineTo(x + 12, 494); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 74, y + 52); ctx.lineTo(x + 76, 494); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(160,120,70,0.85)';
  rr(ctx, x + 58, 462, 20, 18, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,25,0.6)'; ctx.stroke();
  // Stencilled name and the huge weight digit.
  text(ctx, label, x + 44, y + 66, 16, '#5a3a14', 'center', '800');
  text(ctx, String(digit), x + 34, y + 102, 46, '#8a2e1e', 'center', '800');
  text(ctx, 'kg', x + 62, y + 112, 19, '#8a2e1e', 'center', '800');
}

function drawSacks(ctx, state) {
  const sacks = [
    ['PEPPER', '#7a2e1e'], ['RICE', '#f2e6c8'], ['CLOVE', '#4a2c1a'], ['SALT', '#ffffff'],
  ];
  sacks.forEach(([label, mound], i) => {
    drawSack(ctx, 368 + i * 96, label, mound, state.room.codeDigits[i], i);
  });
  addHotspot(364, 360, 388, 144, 'sacks', null, 'Read the sack weights');
}

function drawDesk(ctx, state) {
  const room = state.room;
  groundShadow(ctx, 808, 502, 62, 8, 0.3);
  // Open ledger on top, margin note and all.
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.moveTo(808, 342); ctx.lineTo(758, 332); ctx.lineTo(758, 368); ctx.lineTo(808, 376);
  ctx.lineTo(858, 368); ctx.lineTo(858, 332); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(766, 342 + i * 7); ctx.lineTo(800, 346 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(816, 346 + i * 7); ctx.lineTo(850, 342 + i * 7); ctx.stroke();
  }
  ctx.strokeStyle = '#b5502a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(816, 360); ctx.lineTo(850, 356); ctx.stroke();
  addHotspot(752, 326, 112, 54, 'ledger', null, 'Read the ledger');
  // Desk body and the locked drawer (lock 1).
  ctx.fillStyle = '#5e3d20';
  rr(ctx, 752, 374, 112, 126, 6); ctx.fill();
  ctx.fillStyle = '#6e4a28';
  ctx.fillRect(752, 374, 112, 14);
  const open = room.locks[0].open;
  if (open) {
    ctx.fillStyle = '#2a1c0c';
    rr(ctx, 764, 396, 88, 40, 5); ctx.fill();
    text(ctx, 'CRANK TAKEN', 808, 417, 12.5, '#ffd98a', 'center', '800');
    ctx.fillStyle = '#7d5230';
    rr(ctx, 764, 438, 88, 34, 5); ctx.fill();
    ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 2.5; ctx.stroke();
    drawPadlock(ctx, 808, 452, true, 0.72);
  } else {
    ctx.fillStyle = '#7d5230';
    rr(ctx, 764, 396, 88, 76, 5); ctx.fill();
    ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
    drawPadlock(ctx, 808, 428, false, 1.05);
  }
  ctx.fillStyle = '#3a2812';
  rr(ctx, 758, 478, 100, 20, 5); ctx.fill();
  text(ctx, 'LOCK 1 · DRAWER', 766, 489, 12, '#f7e3ae', 'left', '800');
  addHotspot(758, 390, 100, 112, 'drawer', null, 'Open the drawer');
}

function doorPath(ctx, arch, inset) {
  const x0 = 972 + inset;
  const x1 = 1104 - inset;
  const cx = 1038;
  ctx.beginPath();
  if (arch === 'pointed') {
    ctx.moveTo(x0, 500);
    ctx.lineTo(x0, 210);
    ctx.quadraticCurveTo(x0, 128, cx, 100 + inset);
    ctx.quadraticCurveTo(x1, 128, x1, 210);
    ctx.lineTo(x1, 500);
  } else if (arch === 'round') {
    ctx.moveTo(x0, 500);
    ctx.lineTo(x0, 198);
    ctx.arc(cx, 198, (x1 - x0) / 2, Math.PI, 0);
    ctx.lineTo(x1, 500);
  } else if (arch === 'horseshoe') {
    ctx.moveTo(x0 - 4, 500);
    ctx.lineTo(x0 - 2, 216);
    ctx.ellipse(cx, 202, (x1 - x0) / 2 + 6, 92 - inset, 0, Math.PI, 0);
    ctx.lineTo(x1 + 4, 500);
  } else {
    ctx.moveTo(x0, 500);
    ctx.lineTo(x0, 128 + inset);
    ctx.lineTo(x1, 128 + inset);
    ctx.lineTo(x1, 500);
  }
  ctx.closePath();
}

function drawDoor(ctx, state) {
  const room = state.room;
  const allOpen = room.locks.every(l => l.open);
  groundShadow(ctx, 1038, 503, 72, 8, 0.3);
  ctx.fillStyle = '#4a3220';
  doorPath(ctx, room.wing.arch, 0); ctx.fill();
  ctx.strokeStyle = '#2a1c0c'; ctx.lineWidth = 3; ctx.stroke();
  if (room.wing.arch === 'lintel') {
    ctx.fillStyle = '#3a2812';
    rr(ctx, 958, 98, 160, 28, 5); ctx.fill();
    ctx.fillStyle = '#c9973a';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(978 + i * 24, 112, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (allOpen) {
    const dawn = ctx.createLinearGradient(0, 110, 0, 500);
    dawn.addColorStop(0, '#ffe9a8');
    dawn.addColorStop(0.55, '#f2a04a');
    dawn.addColorStop(1, '#d96a3a');
    ctx.fillStyle = dawn;
  } else {
    ctx.fillStyle = '#7a4a26';
  }
  doorPath(ctx, room.wing.arch, 14); ctx.fill();
  if (!allOpen) {
    ctx.strokeStyle = 'rgba(50,30,12,0.6)'; ctx.lineWidth = 3;
    for (const x of [1010, 1038, 1066]) {
      ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 500); ctx.stroke();
    }
    ctx.fillStyle = '#33302e';
    ctx.fillRect(986, 216, 104, 15);
    ctx.fillRect(986, 430, 104, 15);
    ctx.fillStyle = '#c9973a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(998 + i * 20, 224, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(998 + i * 20, 438, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(1038, 196, 30, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'DAWN', 1038, 152, 17, '#5a2405', 'center', '800');
    ctx.fillStyle = '#40284a';
    ctx.fillRect(986, 428, 104, 72);
    for (const [cx, r] of [[1012, 22], [1066, 28]]) {
      ctx.beginPath(); ctx.arc(cx, 430, r, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 5; i++) ctx.fillRect(996 + i * 20, 452, 6, 8);
  }
  // The three locks on the door face, big and labelled.
  const lockYs = [258, 326, 394];
  room.locks.forEach((lock, i) => {
    drawPadlock(ctx, 1038, lockYs[i], lock.open, 1.2);
    ctx.fillStyle = lock.open ? '#2e6e1e' : '#8a2e1e';
    rr(ctx, 1000, lockYs[i] + 24, 76, 20, 6); ctx.fill();
    text(ctx, lock.open ? (i + 1) + ' OPEN ✓' : 'LOCK ' + (i + 1),
      1038, lockYs[i] + 35, 12.5, '#ffffff', 'center', '800');
  });
  addHotspot(966, 96, 144, 406, 'door', null, 'Try the door');
}

function drawKeypad(ctx, state) {
  const room = state.room;
  ctx.fillStyle = '#26343a';
  rr(ctx, 1116, 100, 152, 176, 11); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LOCK 2 · KEYPAD', 1192, 117, 14, '#ffd98a', 'center', '800');
  ctx.fillStyle = room.locks[1].open ? '#2e6e1e' : '#10181c';
  rr(ctx, 1130, 128, 124, 38, 6); ctx.fill();
  const shown = room.locks[1].open ? 'OPEN ✓' :
    (room.keypadEntry + '····').slice(0, 4).split('').join(' ');
  text(ctx, shown, 1192, 148, 23, room.locks[1].open ? '#c8ffb0' : '#7ae8c8', 'center', '800');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const x = 1132 + (i % 3) * 42;
    const y = 174 + Math.floor(i / 3) * 25;
    ctx.fillStyle = '#3d545e';
    rr(ctx, x, y, 36, 22, 5); ctx.fill();
    text(ctx, k, x + 18, y + 12, 15, '#ffffff', 'center', '800');
    addHotspot(x, y, 36, 22, 'keypad', k, 'Keypad ' + k);
  });
}

// The scent dial: eight wedges ringed with their spice names printed
// on the dial face, the next scent ringed in white and named below.
function drawDial(ctx, state) {
  const room = state.room;
  ctx.fillStyle = '#3a2a3e';
  rr(ctx, 1116, 284, 152, 216, 11); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3; ctx.stroke();
  const title = room.locks[2].open ? 'LOCK 3 · DIAL' :
    'LOCK 3 · TRAIL ' + room.dialStep + '/3';
  textFit(ctx, title, 1180, 301, 118, 14, '#ffd98a');
  // Zoom plate: opens the dial close-up at reading size (or Z).
  ctx.fillStyle = '#e8a812';
  rr(ctx, 1232, 290, 32, 22, 6); ctx.fill();
  text(ctx, '⤢', 1248, 302, 15, '#3a2405', 'center', '800');
  addHotspot(1228, 286, 40, 30, 'dialzoom', null, 'Zoom the scent dial close');
  const cx = 1192;
  const cy = 388;
  room.dial.forEach((name, i) => {
    const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
    const mid = (a0 + a1) / 2;
    const isNext = !room.locks[2].open && room.crankFitted &&
      name === room.trail[room.dialStep];
    const colour = spiceByName(name).colour;
    // Inner wedge.
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 46, a0 + 0.025, a1 - 0.025);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,8,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    // Outer name ring sector, darkened so white type reads on it.
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, a0 + 0.025, a1 - 0.025);
    ctx.arc(cx, cy, 48, a1 - 0.025, a0 + 0.025, true);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,10,24,0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,8,0.55)'; ctx.stroke();
    if (isNext) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 74, a0 + 0.02, a1 - 0.02);
      ctx.arc(cx, cy, 48, a1 - 0.02, a0 + 0.02, true);
      ctx.closePath(); ctx.stroke();
      const tx = cx + Math.cos(mid) * 82;
      const ty = cy + Math.sin(mid) * 82;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(cx + Math.cos(mid - 0.16) * 74, cy + Math.sin(mid - 0.16) * 74);
      ctx.lineTo(cx + Math.cos(mid + 0.16) * 74, cy + Math.sin(mid + 0.16) * 74);
      ctx.closePath(); ctx.fill();
    }
    // The spice name, tangential on its sector.
    const label = dialLabel(name);
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * 61, cy + Math.sin(mid) * 61);
    ctx.rotate(mid + Math.PI / 2 + (Math.cos(mid) < 0 ? Math.PI : 0));
    ctx.font = '800 ' + (label.length > 8 ? 8.5 : 10) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20,10,24,0.85)';
    ctx.fillText(label, 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 0, 0);
    ctx.restore();
    const hx = cx + Math.cos(mid) * 40;
    const hy = cy + Math.sin(mid) * 40;
    addHotspot(hx - 24, hy - 24, 48, 48, 'dial', name, 'Turn dial to ' + name);
  });
  ctx.fillStyle = '#f7e3ae';
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, room.crankFitted ? '✦' : 'NO', cx, cy - 6, 14, '#5a3a14', 'center', '800');
  text(ctx, 'CRANK', cx, cy + 9, 9, '#5a3a14', 'center', '800');
  if (room.locks[2].open) {
    textFit(ctx, 'TRAIL COMPLETE ✓', 1192, 482, 142, 15, '#7ac74a');
  } else if (!room.crankFitted) {
    textFit(ctx, 'NEEDS ITS CRANK', 1192, 482, 142, 15, '#ffb08a');
  } else {
    textFit(ctx, 'NEXT: ' + dialLabel(room.trail[room.dialStep]),
      1192, 482, 142, 16, '#ffd98a');
  }
}

function drawCrate(ctx, x, y, w, h, mound, label) {
  groundShadow(ctx, x + w / 2, y + h + 3, w / 2, 7, 0.3);
  ctx.fillStyle = '#8a6238';
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,16,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,38,16,0.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x, y + (h / 3) * i); ctx.lineTo(x + w, y + (h / 3) * i); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + w - 4, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 4, y + 4); ctx.lineTo(x + 4, y + h - 4); ctx.stroke();
  ctx.fillStyle = mound;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 2, w / 2 - 8, 13, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w / 2, y - 4, w / 4, 9, 0, Math.PI, 0); ctx.fill();
  text(ctx, label, x + w / 2, y + h - 14, 12, '#fff6dd', 'center', '800');
}

// Each room's signature prop, drawn big on the floor boards with
// its name plate: pepper mill, ledger stack, brass scales, ice
// blocks, tea pots, seal press, abacus, perfume bottles, market
// lanterns, cinnamon bundles, export crates, dawn window.
function drawRoomProp(ctx, state) {
  const prop = state.room.prop;
  const x = 14;
  const y = 506;
  groundShadow(ctx, x + 84, y + 90, 86, 8, 0.32);
  ctx.fillStyle = '#4a3220';
  rr(ctx, x, y, 168, 88, 8); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save();
  ctx.translate(x + 84, y + 40);
  if (prop.kind === 'scales') {
    ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-52, -24); ctx.lineTo(52, -24); ctx.stroke();
    for (const sx of [-52, 52]) {
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx, -24); ctx.lineTo(sx - 20, 4);
      ctx.moveTo(sx, -24); ctx.lineTo(sx + 20, 4); ctx.stroke();
      ctx.fillStyle = '#c9973a';
      ctx.beginPath(); ctx.ellipse(sx, 8, 24, 8, 0, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = '#e8a812';
    ctx.beginPath(); ctx.ellipse(-52, 2, 16, 8, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#33302e';
    ctx.fillRect(38, -6, 28, 12);
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-26, 26, 52, 8);
  } else if (prop.kind === 'abacus') {
    ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 5;
    ctx.strokeRect(-62, -30, 124, 62);
    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle = 'rgba(240,220,180,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-62, -18 + r * 16); ctx.lineTo(62, -18 + r * 16); ctx.stroke();
      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = ['#b5502a', '#e8a812', '#2e6e5e', '#7a3b5e'][r];
        ctx.beginPath();
        ctx.ellipse(-48 + b * 17 + (r % 2) * 7, -18 + r * 16, 7, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (prop.kind === 'ice') {
    for (const [bx, by, s] of [[-52, 6, 52], [2, -14, 60], [48, 10, 44]]) {
      ctx.fillStyle = 'rgba(190,228,240,0.92)';
      rr(ctx, bx - s / 2, by - s / 2, s, s, 7); ctx.fill();
      ctx.strokeStyle = '#7ab8cc'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(bx - s / 4, by - s / 3); ctx.lineTo(bx, by);
      ctx.lineTo(bx - s / 5, by + s / 3); ctx.stroke();
    }
  } else if (prop.kind === 'lanterns') {
    for (const [lx, c] of [[-50, '#e8a812'], [0, '#c41e1e'], [50, '#2e9a8a']]) {
      ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, -38); ctx.lineTo(lx, -22); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(lx, 2, 24, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(60,30,10,0.55)'; ctx.lineWidth = 2;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath(); ctx.ellipse(lx + dx / 2, 2, Math.abs(dx) + 6, 28, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(lx, 2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 30); ctx.lineTo(lx, 38); ctx.stroke();
    }
  } else if (prop.kind === 'perfume') {
    const bottles = [[-52, '#d96a8a', 44], [-18, '#7ac7b8', 58], [18, '#e8a812', 50], [52, '#9a7ad9', 40]];
    for (const [bx, c, h] of bottles) {
      ctx.fillStyle = c;
      rr(ctx, bx - 14, 32 - h, 28, h, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,221,0.75)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#c9973a';
      ctx.fillRect(bx - 6, 24 - h, 12, 10);
      ctx.beginPath(); ctx.arc(bx, 18 - h, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff6dd';
      ctx.fillRect(bx - 9, 14, 18, 12);
    }
  } else if (prop.kind === 'bundles') {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(-52 + i * 26, 4);
      ctx.rotate((i - 2) * 0.14);
      ctx.fillStyle = i % 2 ? '#8a4a26' : '#a85e32';
      rr(ctx, -9, -34, 18, 68, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(60,32,12,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(10, 8); ctx.stroke();
      ctx.restore();
    }
  } else if (prop.kind === 'sunrise') {
    const grad = ctx.createLinearGradient(0, -36, 0, 34);
    grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(1, '#d96a3a');
    ctx.fillStyle = grad;
    rr(ctx, -62, -36, 124, 70, 8); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(0, 6, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#40284a';
    ctx.fillRect(-62, 18, 124, 16);
    for (const cx of [-38, 30]) {
      ctx.beginPath(); ctx.arc(cx, 20, 17, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = '#5e3d20'; ctx.lineWidth = 5;
    ctx.strokeRect(-62, -36, 124, 70);
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, 34); ctx.stroke();
  } else if (prop.kind === 'teapot') {
    for (const [tx, c, s] of [[-42, '#27665f', 1], [34, '#b5502a', 0.8]]) {
      ctx.save(); ctx.translate(tx, 8); ctx.scale(s, s);
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 8, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-52, -8, -54, -22);
      ctx.lineTo(-40, -16); ctx.quadraticCurveTo(-34, -6, -26, -4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(36, 4, 15, -1.1, 1.1); ctx.stroke();
      ctx.fillStyle = '#c9973a';
      ctx.beginPath(); ctx.arc(0, -18, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (prop.kind === 'ledgers') {
    const books = [['#7a2e3e', 104], ['#27665f', 92], ['#8a5a1e', 80]];
    books.forEach(([c, w], i) => {
      ctx.fillStyle = c;
      rr(ctx, -w / 2, 16 - i * 20, w, 19, 3); ctx.fill();
      ctx.fillStyle = '#fff6dd';
      ctx.fillRect(-w / 2 + 7, 19 - i * 20, w - 14, 4);
      ctx.fillStyle = '#e8c85a';
      ctx.fillRect(-w / 2 + 12, 16 - i * 20, 5, 19);
    });
    ctx.strokeStyle = '#33302e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, -30); ctx.quadraticCurveTo(48, -38, 58, -26); ctx.stroke();
  } else if (prop.kind === 'mill') {
    ctx.fillStyle = '#5e3d20';
    ctx.beginPath();
    ctx.moveTo(-26, 32); ctx.lineTo(-18, -18); ctx.lineTo(18, -18); ctx.lineTo(26, 32);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.ellipse(0, -18, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33302e';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-14 + (i % 3) * 14, -24 - Math.floor(i / 3) * 7, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(38, -38); ctx.stroke();
    ctx.fillStyle = '#b5502a';
    ctx.beginPath(); ctx.arc(42, -38, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(51,48,46,0.85)';
    ctx.beginPath(); ctx.ellipse(0, 36, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (prop.kind === 'seals') {
    ctx.fillStyle = '#6e4a28';
    rr(ctx, -58, 18, 116, 14, 4); ctx.fill();
    ctx.fillRect(-8, -30, 16, 50);
    ctx.fillStyle = '#c9973a';
    ctx.beginPath(); ctx.arc(0, -34, 12, 0, Math.PI * 2); ctx.fill();
    for (const sx of [-40, 0, 40]) {
      ctx.fillStyle = '#a81e3e';
      ctx.beginPath(); ctx.arc(sx, 12, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, '✦', sx, 13, 15, '#ffd98a', 'center', '800');
    }
  } else {
    // Export crates with stencilled stamps.
    drawCrate(ctx, -78, -34, 72, 66, '#e8a812', 'EXPORT');
    drawCrate(ctx, 8, -34, 72, 66, '#b23a1e', 'LAGOS');
    ctx.save();
    ctx.translate(42, -16); ctx.rotate(-0.22);
    ctx.strokeStyle = '#a81e3e'; ctx.lineWidth = 3;
    ctx.strokeRect(-30, -12, 60, 24);
    text(ctx, 'SEALED', 0, 1, 13, '#a81e3e', 'center', '800');
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(23,63,58,0.95)';
  rr(ctx, x + 8, y + 64, 152, 20, 6); ctx.fill();
  textFit(ctx, prop.name, x + 84, y + 75, 144, 13, '#f7e3ae');
  addHotspot(x, y, 168, 88, 'lid', null, 'Look at the ' + prop.name.toLowerCase());
}

// The floor earns its keep: the room's signature prop, crates of
// spice, open piles, scattered grains and a footprint trail.
function drawFloorDressing(ctx, state) {
  drawRoomProp(ctx, state);
  drawCrate(ctx, 1110, 514, 78, 80, '#7a9a3a', 'CARDAMOM');
  drawCrate(ctx, 1194, 514, 78, 80, '#d96a8a', 'ROSE');
  const piles = [[470, '#e0b400'], [592, '#b23a1e'], [714, '#7a9a3a']];
  for (const [px, colour] of piles) {
    groundShadow(ctx, px, 594, 44, 7, 0.3);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(px - 42, 594);
    ctx.quadraticCurveTo(px - 12, 560, px, 556);
    ctx.quadraticCurveTo(px + 12, 560, px + 42, 594);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(px - 8, 572, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  const rand = rng(state.room.room * 977 + 5);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = ['#e8a812', '#b23a1e', '#7a9a3a', '#f2e6c8'][i % 4];
    ctx.globalAlpha = 0.5;
    ctx.fillRect(210 + rand() * 880, 512 + rand() * 78, 3.5, 3.5);
  }
  ctx.globalAlpha = 1;
  // Footprints: whoever was here before followed the same trail.
  const steps = [[248, 582], [338, 570], [432, 580], [532, 564],
    [636, 574], [738, 558], [832, 568]];
  steps.forEach(([sx, sy], i) => {
    ctx.save();
    ctx.translate(sx, sy + (i % 2 ? 7 : -7));
    ctx.rotate(-0.25 + (i % 2 ? 0.18 : -0.1));
    ctx.fillStyle = 'rgba(40,22,10,0.38)';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, 0, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}

function drawNightVignette(ctx) {
  const grad = ctx.createRadialGradient(640, 330, 360, 640, 330, 840);
  grad.addColorStop(0, 'rgba(26,14,36,0)');
  grad.addColorStop(1, 'rgba(26,14,36,0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 88, W, 508);
}

export function drawRoom(ctx, state) {
  drawWall(ctx, state);
  drawShelves(ctx, state);
  drawPainting(ctx, state);
  drawRulesBoard(ctx, state);
  drawGarlands(ctx, state);
  drawSacks(ctx, state);
  drawDesk(ctx, state);
  drawDoor(ctx, state);
  drawKeypad(ctx, state);
  drawDial(ctx, state);
  drawFloorDressing(ctx, state);
  drawNightVignette(ctx);
  // Auntie Bisi in the foreground, guarding the door, bubble above.
  drawGuardian(ctx, state, 920, 592);
  drawSpeechBubble(ctx, state, 600, 246, 276);
  addHotspot(852, 262, 140, 332, 'keeper', null,
    'Ask Auntie Bisi, the vault keeper');
}
