// Bottom inventory bar, the vault atlas (catalog of rooms, medals,
// spices and modes) and the dawn finale panel.
import { W, H, MODES, fmt } from './config.js';
import { ROOM_NAMES } from './rooms.js';
import { SPICES } from './spices.js';
import { MEDAL_DEFS, medalsEarned } from './medals.js';
import { rr, text, addHotspot } from './render-room.js';

const ICONS = { key: '🗝', crank: '⚙', note: '✎', keepsake: '✦', seal: '⬣', sample: '❀', token: '◎', map: '▦', vial: '⚗', stamp: '♟', bead: '●', scales: '⚖', tin: '▣', weight: '♜', ribbon: '🎀', cork: '⬤' };

export function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(0, 596, W, H - 596);
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 596, W, 3);
  text(ctx, 'INVENTORY — WHAT YOU HAVE FOUND', 24, 616, 13, '#ffd98a');
  for (let i = 0; i < 8; i++) {
    const x = 24 + i * 68;
    const item = state.inventory[i];
    ctx.fillStyle = item ? '#4a3820' : '#3a2c1a';
    rr(ctx, x, 630, 60, 62, 8); ctx.fill();
    ctx.strokeStyle = item ? '#e8a812' : 'rgba(255,220,150,0.25)';
    ctx.lineWidth = 2; ctx.stroke();
    if (item) {
      text(ctx, ICONS[item.icon] || '✦', x + 30, 652, 26, '#ffe9a8', 'center');
      const words = item.name.split(' ');
      text(ctx, words[0].toUpperCase(), x + 30, 676, 9.5, '#f7e3ae', 'center', '800');
      text(ctx, (words[1] || '').toUpperCase(), x + 30, 688, 9.5, '#f7e3ae', 'center', '800');
    }
  }
  // Notebook: the latest clue or narration, wrapped.
  ctx.fillStyle = '#fff6dd';
  rr(ctx, 584, 612, 408, 94, 8); ctx.fill();
  text(ctx, 'NOTEBOOK', 600, 628, 12, '#8a5a1e', 'left', '800');
  wrapText(ctx, state.message, 600, 650, 376, 15, '#3a2a14');
  if (state.lastGain) {
    text(ctx, state.lastGain, 976, 628, 13, '#2e6e1e', 'right', '800');
  }
  // Score maths, spelled out.
  const lockValue = 12000 * Math.max(1, state.streak) * state.mode.mult;
  text(ctx, 'NEXT LOCK 12,000 x' + Math.max(1, state.streak) +
    ' x' + state.mode.mult + ' = ' + fmt(lockValue),
    1012, 624, 14, '#ffd98a', 'left', '800');
  text(ctx, 'click jars · sacks · painting · dial', 1012, 646, 12.5, '#cfe8dd');
  text(ctx, '0-9 keypad · H hint · A atlas', 1012, 664, 12.5, '#cfe8dd');
  drawButton(ctx, 1012, 678, 112, 30, 'HINT (' + state.hintsLeft + ')', 'hint');
  drawButton(ctx, 1136, 678, 120, 30, 'VAULT ATLAS', 'atlas');
}

export function drawButton(ctx, x, y, w, h, label, action) {
  ctx.fillStyle = '#b5502a';
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 14, '#ffffff', 'center', '800');
  addHotspot(x, y, w, h, action, null, label);
}

function wrapText(ctx, str, x, y, maxWidth, size, colour) {
  ctx.font = '600 ' + size + 'px Georgia, serif';
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += size + 5;
      if (ly > y + 52) return;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, ly);
}

export function drawAtlas(ctx, state) {
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 88, W, 508);
  text(ctx, 'THE VAULT ATLAS — 12 ROOMS · 36 LOCKS · 48 CLUES · 96 MEDALS · 24 SPICES · 4 MODES',
    W / 2, 116, 21, '#f7e3ae', 'center', '800');
  text(ctx, 'every lock opens by scent: key in a jar, code on the sacks, trail on the painting',
    W / 2, 142, 15, '#cfe8dd', 'center', '600');
  // Room cards.
  ROOM_NAMES.forEach((name, i) => {
    const x = 36 + (i % 6) * 204;
    const y = 162 + Math.floor(i / 6) * 104;
    const done = i < state.roomsDone;
    const current = i + 1 === state.room.room && !state.finished;
    ctx.fillStyle = done ? '#2e6e4e' : current ? '#b5502a' : '#24524c';
    rr(ctx, x, y, 192, 92, 9); ctx.fill();
    ctx.strokeStyle = current ? '#ffd98a' : 'rgba(255,220,150,0.35)';
    ctx.lineWidth = current ? 3 : 1.5; ctx.stroke();
    text(ctx, 'ROOM ' + (i + 1) + (done ? ' ✓ ESCAPED' : current ? ' · YOU ARE HERE' : ''),
      x + 96, y + 18, 12.5, '#ffd98a', 'center', '800');
    wrapCentred(ctx, name, x + 96, y + 42, 176, 15, '#ffffff');
    const roomMedals = state.medals.slice(i * 8, i * 8 + 8).filter(Boolean).length;
    text(ctx, '3 locks · 4 clues · medals ' + roomMedals + '/8', x + 96, y + 76, 12, '#cfe8dd', 'center');
    addHotspot(x, y, 192, 92, 'roomcard', i + 1, name);
  });
  // Medal wall.
  text(ctx, 'MEDAL WALL ' + medalsEarned(state.medals) + '/96', 36, 392, 16, '#ffd98a', 'left', '800');
  MEDAL_DEFS.forEach((medal, i) => {
    const x = 36 + i * 152;
    ctx.fillStyle = '#24524c';
    rr(ctx, x, 406, 142, 52, 8); ctx.fill();
    text(ctx, '✦ ' + medal.name.toUpperCase(), x + 71, 422, 12, '#f7e3ae', 'center', '800');
    wrapCentred(ctx, medal.test, x + 71, 442, 132, 11, '#cfe8dd');
  });
  // Spice collection strip.
  text(ctx, 'SPICE COLLECTION 24', 36, 478, 14, '#ffd98a', 'left', '800');
  SPICES.forEach((spice, i) => {
    const x = 230 + i * 42;
    ctx.fillStyle = spice.colour;
    rr(ctx, x, 464, 34, 30, 5); ctx.fill();
    ctx.fillStyle = '#b98a52';
    ctx.fillRect(x + 6, 458, 22, 8);
  });
  // Mode cards.
  MODES.forEach((mode, i) => {
    const x = 36 + i * 306;
    const active = state.mode.id === mode.id;
    ctx.fillStyle = active ? '#b5502a' : '#24524c';
    rr(ctx, x, 508, 294, 76, 9); ctx.fill();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255,220,150,0.3)';
    ctx.lineWidth = active ? 3 : 1.5; ctx.stroke();
    text(ctx, (i + 1) + ' · ' + mode.name + ' x' + mode.mult, x + 147, 530, 16, '#ffffff', 'center', '800');
    wrapCentred(ctx, mode.blurb, x + 147, 556, 274, 13, '#f7e3ae');
    addHotspot(x, 508, 294, 76, 'mode', mode.id, mode.name);
  });
}

function wrapCentred(ctx, str, cx, y, maxWidth, size, colour) {
  ctx.font = '700 ' + size + 'px Georgia, serif';
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(ctx, l, cx, y + i * (size + 3), size, colour, 'center'));
}

export function drawFinalePanel(ctx, state) {
  ctx.fillStyle = 'rgba(23,63,58,0.94)';
  rr(ctx, 360, 150, 560, 250, 14); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'OUT BEFORE DAWN ✓', 640, 192, 34, '#f7e3ae', 'center', '800');
  text(ctx, '12 rooms · 36 locks · ' + state.cluesFound + '/48 clues · ' +
    medalsEarned(state.medals) + '/96 medals', 640, 232, 18, '#cfe8dd', 'center');
  text(ctx, 'FINAL SCORE ' + fmt(state.score), 640, 272, 30, '#ffffff', 'center', '800');
  text(ctx, 'best streak x' + state.bestStreak + ' · ' + state.mode.name +
    ' x' + state.mode.mult + ' · inventory ' + state.inventory.length + ' treasures',
    640, 306, 15, '#ffd98a', 'center');
  wrapCentred(ctx, 'The market wakes. Auntie Bisi counts her saffron, finds it all there, and laughs: "You followed your nose."',
    640, 340, 500, 15, '#ffffff');
  drawButton(ctx, 520, 366, 240, 34, 'PLAY AGAIN (R)', 'restart');
}
