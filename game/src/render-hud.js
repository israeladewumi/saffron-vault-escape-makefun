// Bottom inventory bar with the score maths spelled out huge, the
// vault atlas (catalog of rooms, medals, spices and modes, enlarged
// and simplified so every count reads at a glance) and the dawn
// finale panel, low on the frame so Auntie Bisi and the open door
// stay in shot.
import { W, H, MODES, fmt, LOCK_POINTS, streakMult, nextLockValue } from './config.js';
import { ROOM_NAMES, ROOM_PROPS } from './rooms.js';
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
  drawButton(ctx, 992, 678, 86, 32, 'HINT (' + state.hintsLeft + ')', 'hint');
  drawButton(ctx, 1086, 678, 86, 32, 'DIAL ZOOM', 'dialzoom');
  drawButton(ctx, 1180, 678, 84, 32, 'ATLAS', 'atlas');
}

export function drawButton(ctx, x, y, w, h, label, action) {
  ctx.fillStyle = '#b5502a';
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  textFit(ctx, label, x + w / 2, y + h / 2 + 1, w - 8, 14.5, '#ffffff');
  addHotspot(x, y, w, h, action, null, label);
}

export function drawAtlas(ctx, state) {
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 88, W, 508);
  textFit(ctx, 'THE VAULT ATLAS — 12 ROOMS · 36 LOCKS · 48 CLUES · 144 MEDALS · 36 SPICES · 6 MODES',
    W / 2, 112, 1220, 25, '#f7e3ae');
  text(ctx, 'Auntie Bisi guards every room: key in a jar, code on the sacks, trail on the painting',
    W / 2, 136, 15.5, '#cfe8dd', 'center', '600');
  // Room cards grouped by wing, each naming its signature prop.
  const wingNames = ['PEPPER', 'CARDAMOM', 'SAFFRON', 'CINNAMON'];
  ROOM_NAMES.forEach((name, i) => {
    const x = 36 + (i % 6) * 204;
    const y = 148 + Math.floor(i / 6) * 96;
    const done = i < state.roomsDone;
    const current = i + 1 === state.room.room && !state.finished;
    ctx.fillStyle = done ? '#2e6e4e' : current ? '#b5502a' : '#24524c';
    rr(ctx, x, y, 192, 88, 10); ctx.fill();
    ctx.strokeStyle = current ? '#ffd98a' : 'rgba(255,220,150,0.35)';
    ctx.lineWidth = current ? 3.5 : 1.5; ctx.stroke();
    text(ctx, wingNames[Math.floor(i / 3)] + ' · ROOM ' + (i + 1) +
      (done ? ' ✓' : current ? ' · HERE' : ''),
      x + 96, y + 15, 12, '#ffd98a', 'center', '800');
    wrapLines(ctx, name, 172, 15.5, '700', 2).forEach((line, li) => {
      text(ctx, line, x + 96, y + 35 + li * 17, 15.5, '#ffffff', 'center');
    });
    textFit(ctx, ROOM_PROPS[i].name, x + 96, y + 68, 176, 11.5, '#f7e3ae');
    const per = MEDAL_DEFS.length;
    const roomMedals = state.medals.slice(i * per, i * per + per)
      .filter(Boolean).length;
    text(ctx, '3 locks · 4 clues · medals ' + roomMedals + '/12',
      x + 96, y + 82, 11.5, '#cfe8dd', 'center');
    addHotspot(x, y, 192, 88, 'roomcard', i + 1, name);
  });
  // Medal wall: twelve feats, count huge.
  text(ctx, 'MEDAL WALL — 12 FEATS A ROOM', 36, 356, 16, '#ffd98a', 'left', '800');
  text(ctx, medalsEarned(state.medals) + '/144', 430, 356, 26, '#ffffff', 'left', '800');
  MEDAL_DEFS.forEach((medal, i) => {
    const x = 36 + (i % 6) * 204;
    const y = 368 + Math.floor(i / 6) * 44;
    ctx.fillStyle = '#24524c';
    rr(ctx, x, y, 192, 38, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    textFit(ctx, '✦ ' + medal.name.toUpperCase(), x + 96, y + 13, 182, 13, '#f7e3ae');
    textFit(ctx, medal.test, x + 96, y + 29, 182, 11.5, '#cfe8dd');
  });
  // Spice collection: all 36 named, three rows of twelve so every
  // name stays readable at contact-sheet size.
  text(ctx, 'SPICE COLLECTION', 36, 472, 15, '#ffd98a', 'left', '800');
  text(ctx, '36 NAMED SPICES', 240, 472, 20, '#ffffff', 'left', '800');
  SPICES.forEach((spice, i) => {
    const x = 36 + (i % 12) * 102;
    const y = 478 + Math.floor(i / 12) * 22;
    ctx.fillStyle = spice.colour;
    rr(ctx, x, y, 96, 20, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,221,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(20,10,24,0.38)';
    rr(ctx, x, y, 96, 20, 5); ctx.fill();
    textFit(ctx, spice.short, x + 48, y + 10, 90, 13, '#ffffff');
  });
  // Six mode cards.
  MODES.forEach((mode, i) => {
    const x = 36 + i * 204;
    const active = state.mode.id === mode.id;
    ctx.fillStyle = active ? '#b5502a' : '#24524c';
    rr(ctx, x, 548, 192, 42, 9); ctx.fill();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255,220,150,0.3)';
    ctx.lineWidth = active ? 3.5 : 1.5; ctx.stroke();
    textFit(ctx, (i + 1) + ' · ' + mode.name + ' x' + mode.mult,
      x + 96, 562, 182, 13.5, '#ffffff');
    textFit(ctx, mode.blurb, x + 96, 579, 182, 10.5, '#f7e3ae');
    addHotspot(x, 548, 192, 42, 'mode', mode.id, mode.name);
  });
}

// Room 12 while the run is still live: the final-trial banner names
// the stakes (one scent left, wrong scent resets) over the dawn door
// scene, with the trail chain and the priced risk in reading size.
export function drawFinalTrialBanner(ctx, state) {
  const room = state.room;
  ctx.fillStyle = 'rgba(23,63,58,0.96)';
  rr(ctx, 272, 428, 636, 158, 14); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'THE FINAL TRIAL — ONE SCENT LEFT', 590, 460, 30, '#f7e3ae', 'center', '800');
  const chain = room.trail.map((spice, i) =>
    (i < room.dialStep ? '✓ ' : '') + spice.toUpperCase()).join('  →  ');
  textFit(ctx, chain, 590, 492, 600, 24, '#ffffff');
  text(ctx, 'wrong scent resets the dial · the dawn door waits · medals ' +
    medalsEarned(state.medals) + '/144', 590, 520, 16, '#ffb3a0', 'center', '800');
  ctx.fillStyle = '#e8a812';
  rr(ctx, 340, 532, 500, 42, 9); ctx.fill();
  textFit(ctx, 'LAST LOCK PAYS ' + fmt(LOCK_POINTS) + ' x STREAK ' +
    streakMult(state.streak + 1) + ' x MODE ' + state.mode.mult +
    ' = ' + fmt(nextLockValue(state)), 590, 553, 480, 20, '#3a2405');
}

export function drawFinalePanel(ctx, state) {
  ctx.fillStyle = 'rgba(23,63,58,0.95)';
  rr(ctx, 296, 416, 588, 170, 14); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'OUT BEFORE DAWN ✓', 590, 450, 36, '#f7e3ae', 'center', '800');
  text(ctx, '12 rooms · 36 locks · ' + state.cluesFound + '/48 clues · ' +
    medalsEarned(state.medals) + '/144 medals', 590, 484, 18, '#cfe8dd', 'center');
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
