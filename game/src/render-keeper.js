// Painting Auntie Bisi, the vault keeper: a large foreground figure
// with a face, a gele headwrap in her wing's colours, a lantern in
// one hand and her key ring in the other. Her eyes follow the lock
// you should be working on, her mouth follows keeperMood, and her
// speech bubble always states the room's true next step.
import { rr, text, wrapLines, groundShadow } from './canvas-kit.js';
import { KEEPER, keeperLine, keeperMood, keeperGazeTarget } from './keeper.js';

const SKIN = '#7c4a2e';
const SKIN_LIGHT = '#96603c';
const GOLD = '#e8a812';

const GAZE = {
  jars: [-3.5, 0.5], drawer: [-3.5, 1.5], sacks: [-2.5, 1.5],
  painting: [-2, -1], dial: [3.5, 0], door: [3, -1.5],
};

function drawLantern(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.translate(-x, -y);
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 86);
  glow.addColorStop(0, 'rgba(255,205,90,0.6)');
  glow.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 26, 10, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3a2a14';
  rr(ctx, x - 15, y - 20, 30, 42, 5); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  rr(ctx, x - 10, y - 14, 20, 30, 4); ctx.fill();
  ctx.fillStyle = '#f2a04a';
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.quadraticCurveTo(x + 6, y + 2, x, y + 12);
  ctx.quadraticCurveTo(x - 6, y + 2, x, y - 10);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.fillRect(x - 17, y - 24, 34, 6);
  ctx.fillRect(x - 17, y + 20, 34, 6);
  ctx.restore();
}

function drawKeyRing(ctx, x, y) {
  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  const keys = [[-9, 0.5], [0, 0], [9, -0.5]];
  for (const [dx, tilt] of keys) {
    ctx.save();
    ctx.translate(x + dx, y + 12);
    ctx.rotate(tilt * 0.35);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(8, 17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(7, 24); ctx.stroke();
    ctx.restore();
  }
}

function drawHeadwrap(ctx, cx, cy, wing) {
  // Layered gele: a broad fan over the crown, a gold band, a knot.
  ctx.fillStyle = wing.wrap;
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy - 8);
  ctx.quadraticCurveTo(cx - 50, cy - 58, cx - 8, cy - 66);
  ctx.quadraticCurveTo(cx + 34, cy - 72, cx + 46, cy - 34);
  ctx.quadraticCurveTo(cx + 50, cy - 12, cx + 42, cy - 4);
  ctx.quadraticCurveTo(cx, cy - 22, cx - 44, cy - 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  // Fold lines and gold speckle on the wrap.
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 2.5;
  for (const dx of [-30, -12, 8, 28]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 16);
    ctx.quadraticCurveTo(cx + dx + 6, cy - 44, cx + dx + 12, cy - 60);
    ctx.stroke();
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(cx + 40, cy - 30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = wing.trim;
  ctx.beginPath(); ctx.arc(cx + 40, cy - 30, 6, 0, Math.PI * 2); ctx.fill();
  // Band across the hairline.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx - 38, cy - 14);
  ctx.quadraticCurveTo(cx, cy - 30, cx + 38, cy - 14);
  ctx.lineTo(cx + 36, cy - 4);
  ctx.quadraticCurveTo(cx, cy - 19, cx - 36, cy - 4);
  ctx.closePath(); ctx.fill();
}

function drawFace(ctx, cx, cy, state) {
  const mood = keeperMood(state);
  const [gx, gy] = GAZE[keeperGazeTarget(state)] || [0, 0];
  // Ears and gold hoops.
  ctx.fillStyle = SKIN;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx + side * 36, cy + 4, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx + side * 38, cy + 16, 7, 0, Math.PI * 2); ctx.stroke();
  }
  // Head.
  ctx.fillStyle = SKIN;
  ctx.beginPath(); ctx.ellipse(cx, cy, 37, 41, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKIN_LIGHT;
  ctx.beginPath(); ctx.ellipse(cx - 12, cy - 8, 20, 26, -0.3, 0, Math.PI * 2); ctx.fill();
  drawHeadwrap(ctx, cx, cy, state.room.wing);
  // Brows: angled while stern, level once locks fall.
  ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const browTilt = mood === 'stern' ? 5 : mood === 'watching' ? 2 : 0;
  ctx.beginPath(); ctx.moveTo(cx - 24, cy - 8 + browTilt); ctx.lineTo(cx - 7, cy - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 24, cy - 8 + browTilt); ctx.lineTo(cx + 7, cy - 12); ctx.stroke();
  // Eyes, pupils tracking the next lock.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.ellipse(cx + side * 15, cy + 1, 8.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241408';
    ctx.beginPath(); ctx.arc(cx + side * 15 + gx, cy + 1 + gy, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx + side * 15 + gx + 1.2, cy - 0.5 + gy, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // Nose and cheeks.
  ctx.strokeStyle = 'rgba(42,26,14,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 1, cy + 4);
  ctx.quadraticCurveTo(cx + 5, cy + 14, cx, cy + 17);
  ctx.stroke();
  ctx.fillStyle = 'rgba(217,106,74,0.4)';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + side * 24, cy + 15, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Mouth by mood.
  ctx.strokeStyle = '#4a2412'; ctx.lineWidth = 3.5;
  if (mood === 'celebrating') {
    ctx.fillStyle = '#6e2e1e';
    ctx.beginPath(); ctx.ellipse(cx, cy + 27, 11, 8, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.fillRect(cx - 10, cy + 26, 20, 4);
  } else if (mood === 'pleased') {
    ctx.beginPath(); ctx.arc(cx, cy + 20, 13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (mood === 'watching') {
    ctx.beginPath(); ctx.arc(cx, cy + 22, 10, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(cx - 10, cy + 28); ctx.lineTo(cx + 10, cy + 28); ctx.stroke();
  }
}

export function drawGuardian(ctx, state, cx, feetY) {
  const wing = state.room.wing;
  const mood = keeperMood(state);
  groundShadow(ctx, cx, feetY + 4, 74, 13, 0.35);
  const shoulderY = feetY - 196;
  const hemY = feetY - 4;
  // Wrapper skirt: a broad trapezoid with a patterned hem.
  ctx.fillStyle = wing.dress;
  ctx.beginPath();
  ctx.moveTo(cx - 40, shoulderY + 52);
  ctx.lineTo(cx + 40, shoulderY + 52);
  ctx.lineTo(cx + 62, hemY);
  ctx.lineTo(cx - 62, hemY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,16,8,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  // Hem pattern: gold triangles and diamonds.
  for (let i = 0; i < 7; i++) {
    const x = cx - 54 + i * 18;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(x, hemY - 4); ctx.lineTo(x + 9, hemY - 24); ctx.lineTo(x + 18, hemY - 4);
    ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(x + 9, hemY - 40);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(255,233,168,0.8)';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  // Blouse and sash.
  ctx.fillStyle = wing.trim;
  ctx.beginPath();
  ctx.moveTo(cx - 42, shoulderY + 58);
  ctx.quadraticCurveTo(cx - 46, shoulderY, cx - 20, shoulderY - 8);
  ctx.lineTo(cx + 20, shoulderY - 8);
  ctx.quadraticCurveTo(cx + 46, shoulderY, cx + 42, shoulderY + 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.fillRect(cx - 42, shoulderY + 50, 84, 9);
  // Apron with spice pouches.
  ctx.fillStyle = '#f7ecd2';
  ctx.beginPath();
  ctx.moveTo(cx - 30, shoulderY + 62);
  ctx.lineTo(cx + 30, shoulderY + 62);
  ctx.lineTo(cx + 38, hemY - 52);
  ctx.lineTo(cx - 38, hemY - 52);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  const pouchColours = ['#b23a1e', '#e8a812', '#7a9a3a'];
  pouchColours.forEach((colour, i) => {
    const x = cx - 30 + i * 22;
    ctx.fillStyle = colour;
    rr(ctx, x, hemY - 92, 18, 24, 4); ctx.fill();
    ctx.fillStyle = '#8a6a38';
    ctx.fillRect(x + 2, hemY - 96, 14, 6);
  });
  // Arms: lantern raised on the right; key ring (or a wave) on the left.
  ctx.strokeStyle = SKIN; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 38, shoulderY + 12);
  ctx.quadraticCurveTo(cx + 66, shoulderY - 6, cx + 70, shoulderY - 44);
  ctx.stroke();
  ctx.fillStyle = wing.trim;
  ctx.beginPath(); ctx.arc(cx + 44, shoulderY + 8, 15, 0, Math.PI * 2); ctx.fill();
  drawLantern(ctx, cx + 72, shoulderY - 66);
  ctx.strokeStyle = SKIN; ctx.lineWidth = 17;
  if (mood === 'celebrating') {
    ctx.beginPath();
    ctx.moveTo(cx - 38, shoulderY + 12);
    ctx.quadraticCurveTo(cx - 68, shoulderY - 18, cx - 62, shoulderY - 62);
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(cx - 62, shoulderY - 70, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = SKIN; ctx.lineWidth = 5;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx - 62 + dx, shoulderY - 76);
      ctx.lineTo(cx - 62 + dx * 1.4, shoulderY - 90);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 38, shoulderY + 12);
    ctx.quadraticCurveTo(cx - 74, shoulderY + 40, cx - 72, shoulderY + 76);
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(cx - 72, shoulderY + 80, 10, 0, Math.PI * 2); ctx.fill();
    drawKeyRing(ctx, cx - 72, shoulderY + 100);
  }
  ctx.fillStyle = wing.trim;
  ctx.beginPath(); ctx.arc(cx - 44, shoulderY + 8, 15, 0, Math.PI * 2); ctx.fill();
  // Neck, bead necklace, head.
  ctx.fillStyle = SKIN;
  ctx.fillRect(cx - 11, shoulderY - 26, 22, 24);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.15 + i * 0.117);
    ctx.fillStyle = i % 2 ? '#2e7d74' : GOLD;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 24, shoulderY - 16 + Math.sin(a) * 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head a touch oversized, storybook-style, so her face reads
  // even when the whole room is shrunk to a contact sheet.
  ctx.save();
  ctx.translate(cx, feetY - 252);
  ctx.scale(1.14, 1.14);
  ctx.translate(-cx, -(feetY - 252));
  drawFace(ctx, cx, feetY - 252, state);
  ctx.restore();
  // Sandals peeking under the hem.
  ctx.fillStyle = '#5a3a1e';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 26, feetY + 1, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Her speech bubble: name plate, then the true next step in large type.
export function drawSpeechBubble(ctx, state, x, y, w) {
  const lines = wrapLines(ctx, keeperLine(state), w - 28, 16, '600', 3);
  const h = 34 + lines.length * 21;
  ctx.fillStyle = 'rgba(40,20,8,0.35)';
  rr(ctx, x + 4, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#b06a08'; ctx.lineWidth = 3; ctx.stroke();
  // Tail down toward her mouth.
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.moveTo(x + w - 46, y + h - 4);
  ctx.lineTo(x + w + 26, y + h + 26);
  ctx.lineTo(x + w - 8, y + h - 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b06a08'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w - 46, y + h - 4);
  ctx.lineTo(x + w + 26, y + h + 26);
  ctx.lineTo(x + w - 8, y + h - 2);
  ctx.stroke();
  text(ctx, KEEPER.name + ' · ' + KEEPER.role, x + 14, y + 17, 12.5, '#b5502a', 'left', '800');
  lines.forEach((line, i) => {
    text(ctx, line, x + 14, y + 42 + i * 21, 16, '#3a2405', 'left', '600');
  });
  return h;
}
