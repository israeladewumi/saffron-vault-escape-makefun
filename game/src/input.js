// Mouse and keyboard: click hotspots the renderer registered, type
// the keypad code, H for a hint, A for the atlas, Z zooms the scent
// dial close, 1-6 pick a mode on the atlas, Tab+Enter walks the
// room without a mouse.
import { hotspots } from './render-room.js';
import {
  searchJar, examineSacks, examinePainting, examineLedger, examineLid,
  openDrawer, pressKeypad, turnDial, useHint, tryDoor, newGame,
  toggleDialZoom,
} from './state.js';
import { askKeeper } from './keeper.js';
import { sfx } from './audio.js';

export function dispatch(state, action, arg) {
  const before = state.locksOpened;
  switch (action) {
    case 'jar': {
      const wasKey = arg === state.room.keyJar && !state.room.keyFound;
      searchJar(state, arg);
      if (wasKey) sfx.key(); else sfx.jar();
      break;
    }
    case 'sacks': examineSacks(state); sfx.jar(); break;
    case 'painting': examinePainting(state); sfx.jar(); break;
    case 'ledger': examineLedger(state); sfx.jar(); break;
    case 'lid': examineLid(state); sfx.jar(); break;
    case 'drawer': openDrawer(state); break;
    case 'keypad':
      if (arg === '⌫') state.room.keypadEntry = state.room.keypadEntry.slice(0, -1);
      else pressKeypad(state, arg);
      sfx.jar();
      break;
    case 'dial': {
      const step = state.room.dialStep;
      turnDial(state, arg);
      if (state.room.dialStep > step || state.room.locks[2].open) sfx.scent(step);
      else sfx.wrong();
      break;
    }
    case 'dialzoom': toggleDialZoom(state, true); sfx.jar(); break;
    case 'dialclose': toggleDialZoom(state, false); break;
    case 'door': if (tryDoor(state)) sfx.door(); else sfx.wrong(); break;
    case 'keeper': askKeeper(state); sfx.jar(); break;
    case 'hint': useHint(state); break;
    case 'atlas':
      state.screen = state.screen === 'atlas' ? 'room' : 'atlas';
      break;
    case 'mode': {
      const fresh = newGame(arg);
      Object.assign(state, fresh);
      state.message = fresh.mode.name + ' — room 1 of 12. ' + fresh.mode.blurb + '.';
      break;
    }
    case 'roomcard':
      state.message = 'Room ' + arg + ' waits behind its own three locks. Escape this one first.';
      state.screen = 'room';
      break;
    case 'restart': {
      const fresh = newGame(state.mode.id);
      Object.assign(state, fresh);
      break;
    }
  }
  if (state.locksOpened > before) sfx.lock();
}

export function attachInput(canvas, state, redraw) {
  canvas.addEventListener('pointerdown', event => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    for (let i = hotspots.length - 1; i >= 0; i--) {
      const h = hotspots[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        dispatch(state, h.action, h.arg);
        redraw();
        return;
      }
    }
  });
  window.addEventListener('keydown', event => {
    const k = event.key;
    if (state.screen === 'atlas' && ['1', '2', '3', '4', '5', '6'].includes(k)) {
      dispatch(state, 'mode',
        ['story', 'dawn', 'master', 'daily', 'night', 'terms'][Number(k) - 1]);
    }
    else if (/^[0-9]$/.test(k)) { pressKeypad(state, k); }
    else if (k === 'Backspace') { state.room.keypadEntry = state.room.keypadEntry.slice(0, -1); }
    else if (k === 'h' || k === 'H') useHint(state);
    else if (k === 'k' || k === 'K') dispatch(state, 'keeper');
    else if (k === 'a' || k === 'A') dispatch(state, 'atlas');
    else if (k === 'z' || k === 'Z') dispatch(state, state.dialZoom ? 'dialclose' : 'dialzoom');
    else if (k === 'Escape' && state.dialZoom) dispatch(state, 'dialclose');
    else if (k === 'r' || k === 'R') dispatch(state, 'restart');
    else if (k === 'Tab') {
      event.preventDefault();
      state.focus = (state.focus + 1) % Math.max(1, hotspots.length);
      const h = hotspots[state.focus];
      if (h) state.message = 'Focused: ' + h.label + '. Press Enter.';
    } else if (k === 'Enter') {
      const h = hotspots[state.focus];
      if (h) dispatch(state, h.action, h.arg);
    } else {
      return;
    }
    redraw();
  });
}
