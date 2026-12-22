// Saffron Vault entry point: canvas, game loop, screen routing.
import { W, H } from './config.js';
import { newGame, tick } from './state.js';
import { drawHud, drawRoom, clearHotspots } from './render-room.js';
import { drawInventoryBar, drawAtlas, drawFinalePanel, drawFinalTrialBanner } from './render-hud.js';
import { drawDialCloseUp } from './render-dial.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { runSelftest } from './selftest.js';

const canvas = document.getElementById('vault');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = newGame(params.get('mode') || 'story');

if (params.get('shot')) {
  document.body.classList.add('shot');
  stageShot(state, params.get('shot'));
}

export function draw() {
  clearHotspots();
  ctx.fillStyle = '#173f3a';
  ctx.fillRect(0, 0, W, H);
  drawHud(ctx, state);
  if (state.screen === 'atlas') {
    drawAtlas(ctx, state);
  } else {
    drawRoom(ctx, state);
    if (state.screen === 'finale') drawFinalePanel(ctx, state);
    if (state.room.room === 12 && !state.finished && state.screen === 'room') {
      drawFinalTrialBanner(ctx, state);
    }
    if (state.dialZoom) drawDialCloseUp(ctx, state);
  }
  drawInventoryBar(ctx, state);
}

attachInput(canvas, state, draw);
draw();

if (params.get('selftest')) {
  const report = runSelftest();
  const el = document.getElementById('selftest');
  el.textContent = 'SELFTEST ' + report.passed + '/' + report.total +
    (report.passed === report.total ? ' PASS' : ' FAIL ' +
      report.results.filter(r => !r.ok).map(r => r.name).join('; '));
  document.title = el.textContent;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!params.get('shot')) {
    tick(state, dt);
    draw();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
