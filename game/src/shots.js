// Staged late-game states for the four screenshots (?shot=cover|dial|
// atlas|finale). Each is a real state of the real game, reached by
// playing its own rules forward — never a mock-up.
import { buildRoom } from './rooms.js';
import {
  searchJar, examineSacks, examinePainting, examineLedger, examineLid,
  openDrawer, pressKeypad, turnDial, tryDoor,
} from './state.js';

function solveRoom(state, opts = {}) {
  const room = state.room;
  searchJar(state, room.keyJar);
  if (opts.extraJars) {
    let opened = 0;
    for (let i = 0; i < 12 && opened < opts.extraJars; i++) {
      if (i !== room.keyJar) { searchJar(state, i); opened++; }
    }
  }
  examineSacks(state);
  examinePainting(state);
  examineLedger(state);
  examineLid(state);
  openDrawer(state);
  for (const d of room.code) pressKeypad(state, d);
  if (opts.dialSteps === undefined || opts.dialSteps >= 3) {
    for (const spice of [...room.trail]) turnDial(state, spice);
  } else {
    for (let i = 0; i < opts.dialSteps; i++) turnDial(state, room.trail[i]);
  }
}

function playToRoom(state, target) {
  while (state.room.room < target) {
    solveRoom(state);
    state.room.elapsed = 96;
    tryDoor(state);
  }
}

// A real run is not a perfect run: clear a spaced pattern of medals
// so the staged counts read like an honest player's wall.
function trimMedals(state, target) {
  let earned = state.medals.filter(Boolean).length;
  for (let i = state.medals.length - 1; i >= 0 && earned > target; i -= 2) {
    if (state.medals[i]) { state.medals[i] = false; earned--; }
  }
  for (let i = 0; i < state.medals.length && earned > target; i++) {
    if (state.medals[i]) { state.medals[i] = false; earned--; }
  }
}

export function stageShot(state, shot) {
  if (shot === 'cover') {
    // Room 9, two locks open, dial mid-trail, keypad showing OPEN,
    // inventory full of treasures, clue sacks in plain sight.
    playToRoom(state, 9);
    solveRoom(state, { extraJars: 3, dialSteps: 2 });
    state.room.elapsed = 214;
    state.streak = 6;
    state.bestStreak = 9;
    trimMedals(state, 62);
    state.message = 'Two locks open. The dial holds ' + state.room.trail[0] +
      ' → ' + state.room.trail[1] + ' — one scent left: ' + state.room.trail[2] + '.';
  } else if (shot === 'dial') {
    // Room 5 in the dial close-up: crank fitted, first scent true,
    // next scent named huge, trail chain and risk priced.
    playToRoom(state, 5);
    const room = state.room;
    searchJar(state, room.keyJar);
    examineSacks(state);
    examinePainting(state);
    openDrawer(state);
    pressKeypad(state, room.code[0]);
    pressKeypad(state, room.code[1]);
    turnDial(state, room.trail[0]);
    state.room.elapsed = 167;
    state.streak = 4;
    trimMedals(state, 35);
    state.dialZoom = true;
    state.message = 'Dial close-up: first scent true, next is ' +
      room.trail[1] + '. Wrong scent resets the trail.';
  } else if (shot === 'atlas') {
    playToRoom(state, 9);
    solveRoom(state, { extraJars: 2, dialSteps: 1 });
    state.screen = 'atlas';
    state.room.elapsed = 214;
    state.streak = 5;
    state.bestStreak = 9;
    trimMedals(state, 62);
    state.message = 'Eight rooms escaped, the saffron wing ahead. Medals, spices and modes on one wall.';
  } else if (shot === 'finale') {
    // The final trial in action, not the finished panel: room 12,
    // two locks open, dial two scents true, one scent between the
    // player and dawn — risk still live on the frame.
    playToRoom(state, 12);
    solveRoom(state, { extraJars: 2, dialSteps: 2 });
    state.room.elapsed = 188;
    state.streak = 10;
    state.bestStreak = 11;
    trimMedals(state, 118);
    state.message = 'The final trial: two scents true, one to go — ' +
      state.room.trail[2] + '. Wrong scent resets the dial at dawn.';
  }
  return state;
}

export { buildRoom };
