// Bottom inventory bar with the score maths spelled out huge, the
// vault atlas (catalog of rooms, medals, spices and modes, enlarged
// and simplified so every count reads at a glance) and the dawn
// finale panel, low on the frame so Auntie Bisi and the open door
// stay in shot.
import { W, H, MODES, fmt, LOCK_POINTS, streakMult, nextLockValue } from './config.js';
import { ROOM_NAMES } from './rooms.js';
import { SPICES } from './spices.js';
import { MEDAL_DEFS, medalsEarned } from './medals.js';
import { rr, text, addHotspot, wrapLines } from './canvas-kit.js';
import { textFit } from './render-room.js';

const ICONS = { key: '🗝', crank: '⚙', note: '✎', keepsake: '✦', seal: '⬣', sample: '❀', token: '◎', map: '▦', vial: '⚗', stamp: '♟', bead: '●', scales: '⚖', tin: '▣', weight: '♜', ribbon: '🎀', cork: '⬤' };

export function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(0, 596, W, H - 596);
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(0, 596, W, 3);
  text(ctx, 'INVENTORY — WHAT YOU HAVE FOUND (' + state.inventory.length + ' TREASURES)',
    24, 614, 13.5, '#ffd98a', 'left', '800');
  for (let i = 0; i < 8; i++) {
    const x = 24 + i * 68;
    const item = state.inventory[i];
    ctx.fillStyle = item ? '#4a3820' : '#3a2c1a';
    rr(ctx, x, 628, 60, 66, 8); ctx.fill();
    ctx.strokeStyle = item ? '#e8a812' : 'rgba(255,220,150,0.25)';
    ctx.lineWidth = 2; ctx.stroke();
    if (item) {
      text(ctx, ICONS[item.icon] || '✦', x + 30, 652, 28, '#ffe9a8', 'center');
      const words = item.name.split(' ');
      text(ctx, words[0].toUpperCase(), x + 30, 676, 10, '#f7e3ae', 'center', '800');
      text(ctx, (words[1] || '').toUpperCase(), x + 30, 689, 10, '#f7e3ae', 'center', '800');
    }
  }
  // Notebook: the latest clue or narration, wrapped large.
  ctx.fillStyle = '#fff6dd';
  rr(ctx, 580, 608, 398, 100, 9); ctx.fill();
  text(ctx, 'NOTEBOOK', 596, 624, 12, '#8a5a1e', 'left', '800');
  if (state.lastGain) {
    text(ctx, state.lastGain, 964, 624, 13.5, '#2e6e1e', 'right', '800');
  }
  wrapLines(ctx, state.message, 366, 15.5, '600', 3).forEach((line, i) => {
    text(ctx, line, 596, 648 + i * 21, 15.5, '#3a2a14', 'left', '600');
  });
  // Score maths on an amber plate: the next lock, priced in the open.
  ctx.fillStyle = '#e8a812';
  rr(ctx, 992, 608, 272, 62, 9); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'NEXT LOCK PAYS', 1128, 622, 12, '#5a3a05', 'center', '800');
  textFit(ctx, fmt(LOCK_POINTS) + ' x STREAK ' + streakMult(state.streak + 1) +
    ' x MODE ' + state.mode.mult + ' = ' + fmt(nextLockValue(state)),
    1128, 648, 258, 19, '#3a2405');
  drawButton(ctx, 992, 678, 130, 32, 'HINT (' + state.hintsLeft + ')', 'hint');
  drawButton(ctx, 1134, 678, 130, 32, 'VAULT ATLAS', 'atlas');
}

export function drawButton(ctx, x, y, w, h, label, action) {
  ctx.fillStyle = '#b5502a';
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 14.5, '#ffffff', 'center', '800');
  addHotspot(x, y, w, h, action, null, label);
}

export function drawAtlas(ctx, state) {
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 88, W, 508);
  textFit(ctx, 'THE VAULT ATLAS — 12 ROOMS · 36 LOCKS · 48 CLUES · 96 MEDALS · 24 SPICES · 4 MODES',
    W / 2, 114, 1220, 25, '#f7e3ae');
  text(ctx, 'Auntie Bisi guards every room: key in a jar, code on the sacks, trail on the painting',
    W / 2, 140, 15.5, '#cfe8dd', 'center', '600');
  // Room cards, large enough to read the names.
  ROOM_NAMES.forEach((name, i) => {
    const x = 36 + (i % 6) * 204;
    const y = 156 + Math.floor(i / 6) * 106;
    const done = i < state.roomsDone;
    const current = i + 1 === state.room.room && !state.finished;
    ctx.fillStyle = done ? '#2e6e4e' : current ? '#b5502a' : '#24524c';
    rr(ctx, x, y, 192, 96, 10); ctx.fill();
    ctx.strokeStyle = current ? '#ffd98a' : 'rgba(255,220,150,0.35)';
    ctx.lineWidth = current ? 3.5 : 1.5; ctx.stroke();
    text(ctx, 'ROOM ' + (i + 1) + (done ? ' ✓ ESCAPED' : current ? ' · YOU ARE HERE' : ''),
      x + 96, y + 19, 13, '#ffd98a', 'center', '800');
    wrapLines(ctx, name, 172, 16, '700', 2).forEach((line, li) => {
      text(ctx, line, x + 96, y + 44 + li * 19, 16, '#ffffff', 'center');
    });
    const roomMedals = state.medals.slice(i * 8, i * 8 + 8).filter(Boolean).length;
    text(ctx, '3 locks · 4 clues · medals ' + roomMedals + '/8',
      x + 96, y + 82, 12.5, '#cfe8dd', 'center');
    addHotspot(x, y, 192, 96, 'roomcard', i + 1, name);
  });
  // Medal wall with the count huge.
  text(ctx, 'MEDAL WALL', 36, 388, 17, '#ffd98a', 'left', '800');
  text(ctx, medalsEarned(state.medals) + '/96', 196, 388, 26, '#ffffff', 'left', '800');
  MEDAL_DEFS.forEach((medal, i) => {
    const x = 36 + i * 152;
    ctx.fillStyle = '#24524c';
    rr(ctx, x, 404, 142, 54, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    textFit(ctx, '✦ ' + medal.name.toUpperCase(), x + 71, 420, 132, 13, '#f7e3ae');
    wrapLines(ctx, medal.test, 130, 11.5, '600', 2).forEach((line, li) => {
      text(ctx, line, x + 71, 439 + li * 14, 11.5, '#cfe8dd', 'center', '600');
    });
  });
  // Spice collection: 24 jars in a row, count stated big.
  text(ctx, 'SPICE COLLECTION', 36, 480, 15, '#ffd98a', 'left', '800');
  text(ctx, '24', 232, 480, 24, '#ffffff', 'left', '800');
  SPICES.forEach((spice, i) => {
    const x = 286 + i * 40;
    ctx.fillStyle = spice.colour;
    rr(ctx, x, 466, 33, 32, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,221,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#b98a52';
    ctx.fillRect(x + 6, 459, 21, 8);
  });
  // Mode cards.
  MODES.forEach((mode, i) => {
    const x = 36 + i * 306;
    const active = state.mode.id === mode.id;
    ctx.fillStyle = active ? '#b5502a' : '#24524c';
    rr(ctx, x, 510, 294, 76, 10); ctx.fill();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255,220,150,0.3)';
    ctx.lineWidth = active ? 3.5 : 1.5; ctx.stroke();
    text(ctx, (i + 1) + ' · ' + mode.name + ' x' + mode.mult,
      x + 147, 533, 17, '#ffffff', 'center', '800');
    wrapLines(ctx, mode.blurb, 272, 13.5, '600', 2).forEach((line, li) => {
      text(ctx, line, x + 147, 557 + li * 17, 13.5, '#f7e3ae', 'center', '600');
    });
    addHotspot(x, 510, 294, 76, 'mode', mode.id, mode.name);
  });
}

export function drawFinalePanel(ctx, state) {
  ctx.fillStyle = 'rgba(23,63,58,0.95)';
  rr(ctx, 296, 416, 588, 170, 14); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'OUT BEFORE DAWN ✓', 590, 450, 36, '#f7e3ae', 'center', '800');
  text(ctx, '12 rooms · 36 locks · ' + state.cluesFound + '/48 clues · ' +
    medalsEarned(state.medals) + '/96 medals', 590, 484, 18, '#cfe8dd', 'center');
  text(ctx, 'FINAL SCORE ' + fmt(state.score), 590, 520, 32, '#ffffff', 'center', '800');
  text(ctx, 'best streak x' + state.bestStreak + ' · ' + state.mode.name +
    ' x' + state.mode.mult + ' · ' + state.inventory.length + ' treasures carried out',
    590, 548, 14.5, '#ffd98a', 'center');
  ctx.fillStyle = '#b5502a';
  rr(ctx, 470, 556, 240, 24, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'PLAY AGAIN (R)', 590, 569, 14, '#ffffff', 'center', '800');
  addHotspot(470, 556, 240, 24, 'restart', null, 'Play again');
}
