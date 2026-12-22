// The scent-dial close-up (lock 3 zoomed to reading size): eight
// wedges with their spice names printed big on the dial face, the
// next scent named huge beside it, the three-scent trail as a chain
// of chips, and the risk priced in the open — a wrong scent resets
// the trail and costs points. Wedges are clickable here exactly as
// on the small dial; Z or the close plate returns to the room.
import { W, fmt, LOCK_POINTS, streakMult, nextLockValue } from './config.js';
import { spiceByName, dialLabel } from './spices.js';
import { rr, text, addHotspot } from './canvas-kit.js';
import { textFit, drawPadlock } from './render-room.js';

function drawZoomWedge(ctx, state, name, i, cx, cy) {
  const room = state.room;
  const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
  const a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
  const mid = (a0 + a1) / 2;
  const isNext = !room.locks[2].open && room.crankFitted &&
    name === room.trail[room.dialStep];
  const done = room.trail.slice(0, room.dialStep).includes(name);
  const colour = spiceByName(name).colour;
  // Coloured wedge body.
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, 120, a0 + 0.018, a1 - 0.018);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,16,8,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // Name ring sector, darkened so white type reads at any size.
  ctx.beginPath();
  ctx.arc(cx, cy, 196, a0 + 0.018, a1 - 0.018);
  ctx.arc(cx, cy, 124, a1 - 0.018, a0 + 0.018, true);
  ctx.closePath();
  ctx.fillStyle = colour; ctx.fill();
  ctx.fillStyle = 'rgba(20,10,24,0.45)'; ctx.fill();
  ctx.strokeStyle = 'rgba(30,16,8,0.6)'; ctx.stroke();
  if (isNext) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 196, a0 + 0.012, a1 - 0.012);
    ctx.arc(cx, cy, 124, a1 - 0.012, a0 + 0.012, true);
    ctx.closePath(); ctx.stroke();
    const tx = cx + Math.cos(mid) * 212;
    const ty = cy + Math.sin(mid) * 212;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(cx + Math.cos(mid - 0.13) * 208, cy + Math.sin(mid - 0.13) * 196);
    ctx.lineTo(cx + Math.cos(mid + 0.13) * 208, cy + Math.sin(mid + 0.13) * 196);
    ctx.closePath(); ctx.fill();
  }
  if (done) {
    const tx = cx + Math.cos(mid) * 88;
    const ty = cy + Math.sin(mid) * 88;
    ctx.fillStyle = '#2e6e1e';
    ctx.beginPath(); ctx.arc(tx, ty, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '✓', tx, ty + 1, 21, '#ffffff', 'center', '800');
  }
  // The spice name, tangential and large on its sector.
  const label = dialLabel(name);
  ctx.save();
  ctx.translate(cx + Math.cos(mid) * 160, cy + Math.sin(mid) * 160);
  ctx.rotate(mid + Math.PI / 2 + (Math.cos(mid) < 0 ? Math.PI : 0));
  ctx.font = '800 ' + (label.length > 8 ? 19 : 23) + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20,10,24,0.9)';
  ctx.fillText(label, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, 0, 0);
  ctx.restore();
  const hx = cx + Math.cos(mid) * 142;
  const hy = cy + Math.sin(mid) * 142;
  addHotspot(hx - 62, hy - 62, 124, 124, 'dial', name,
    'Turn the dial to ' + name);
}

function drawTrailChain(ctx, state, x, y) {
  const room = state.room;
  room.trail.forEach((name, i) => {
    const cx = x + i * 176;
    const done = i < room.dialStep || room.locks[2].open;
    const isNext = i === room.dialStep && !room.locks[2].open;
    ctx.fillStyle = done ? '#2e6e1e' : isNext ? '#e8a812' : '#3a2c1a';
    rr(ctx, cx, y, 158, 56, 10); ctx.fill();
    ctx.strokeStyle = isNext ? '#ffffff' : 'rgba(255,220,150,0.4)';
    ctx.lineWidth = isNext ? 3.5 : 1.5; ctx.stroke();
    ctx.fillStyle = spiceByName(name).colour;
    ctx.beginPath(); ctx.arc(cx + 24, y + 28, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,221,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    textFit(ctx, (done ? '✓ ' : '') + dialLabel(name), cx + 94, y + 28,
      108, 19, done || isNext ? '#ffffff' : '#cfe8dd');
    if (i < 2) {
      text(ctx, '→', cx + 167, y + 28, 24, '#ffd98a', 'center', '800');
    }
  });
}

export function drawDialCloseUp(ctx, state) {
  const room = state.room;
  // Dim the room behind; the dial takes the frame.
  ctx.fillStyle = 'rgba(16,10,24,0.72)';
  ctx.fillRect(0, 88, W, 508);
  ctx.fillStyle = '#2a1e33';
  rr(ctx, 56, 98, 1168, 488, 16); ctx.fill();
  ctx.strokeStyle = '#e8a812'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'LOCK 3 · SCENT DIAL CLOSE-UP', 92, 128, 24, '#ffd98a',
    'left', '800');
  text(ctx, 'ROOM ' + room.room + '/12 · ' + room.name.toUpperCase() +
    ' · TRAIL ' + room.dialStep + '/3', 92, 156, 15, '#cfe8dd',
    'left', '800');
  // Close plate.
  ctx.fillStyle = '#b5502a';
  rr(ctx, 1086, 110, 112, 40, 9); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'CLOSE (Z)', 1142, 131, 15, '#ffffff', 'center', '800');
  addHotspot(1086, 110, 112, 40, 'dialclose', null, 'Close the dial close-up');
  // The dial itself, big enough to read every name.
  const cx = 330;
  const cy = 368;
  ctx.fillStyle = '#1c1424';
  ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 5; ctx.stroke();
  room.dial.forEach((name, i) => drawZoomWedge(ctx, state, name, i, cx, cy));
  ctx.fillStyle = '#f7e3ae';
  ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 4; ctx.stroke();
  drawPadlock(ctx, cx, cy - 12, room.locks[2].open, 1.15);
  text(ctx, room.crankFitted ? 'CRANK FITTED' : 'NO CRANK', cx, cy + 34,
    13.5, '#5a3a14', 'center', '800');
  // Right column: lock chain, next scent huge, trail, rule, risk.
  const rx = 612;
  const chain = ['1 DRAWER', '2 KEYPAD', '3 DIAL'];
  chain.forEach((label, i) => {
    const cx2 = rx + i * 150;
    const open = room.locks[i].open;
    ctx.fillStyle = open ? '#2e6e1e' : i === 2 ? '#e8a812' : '#3a2c1a';
    rr(ctx, cx2, 118, 142, 34, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    textFit(ctx, (open ? '✓ ' : '') + 'LOCK ' + label, cx2 + 71, 136,
      132, 14, open || i === 2 ? '#ffffff' : '#cfe8dd');
    if (i < 2) text(ctx, '→', cx2 + 146, 136, 16, '#ffd98a', 'center', '800');
  });
  if (room.locks[2].open) {
    text(ctx, 'TRAIL COMPLETE ✓', rx, 208, 40, '#7ac74a', 'left', '800');
    text(ctx, 'All three scents true. The dial lock is open.', rx, 244,
      17, '#eaf6ee', 'left', '600');
  } else {
    const next = room.trail[room.dialStep];
    text(ctx, 'NEXT SCENT', rx, 192, 17, '#ffd98a', 'left', '800');
    ctx.fillStyle = spiceByName(next).colour;
    rr(ctx, rx, 208, 64, 64, 10); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    textFit(ctx, dialLabel(next), rx + 292, 242, 440, 54, '#ffffff');
    text(ctx, spiceByName(next).note + ' — click its wedge on the dial',
      rx, 292, 16, '#cfe8dd', 'left', '600');
  }
  text(ctx, 'THE PAINTING TRAIL, IN ORDER', rx, 330, 15, '#ffd98a',
    'left', '800');
  drawTrailChain(ctx, state, rx, 344);
  // One rule + risk, priced.
  ctx.fillStyle = '#274d43';
  rr(ctx, rx, 416, 576, 66, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  textFit(ctx, 'ONE RULE: FOLLOW THE SCENT TRAIL IN ORDER', rx + 288,
    437, 552, 19, '#f7e3ae');
  textFit(ctx, 'wrong scent resets the trail to zero and costs ' +
    fmt(3000 * (state.mode.id === 'master' ? 2 : 1)) + ' points',
    rx + 288, 463, 552, 16, '#ffb08a');
  // Score maths for finishing the trail.
  ctx.fillStyle = '#e8a812';
  rr(ctx, rx, 492, 576, 62, 10); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'FINISHING THE TRAIL PAYS', rx + 288, 510, 13, '#5a3a05',
    'center', '800');
  textFit(ctx, fmt(LOCK_POINTS) + ' x STREAK ' +
    streakMult(state.streak + 1) + ' x MODE ' + state.mode.mult +
    ' = ' + fmt(nextLockValue(state)), rx + 288, 536, 552, 24, '#3a2405');
}
