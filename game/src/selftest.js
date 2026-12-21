// Headless self-test (?selftest=1): plays the real rules end to end —
// wrong jar, key, drawer, wrong code, right code, wrong scent reset,
// full trail, door, next room, hint, atlas counts — and reports.
import { newGame, searchJar, examineSacks, examinePainting, openDrawer,
  pressKeypad, turnDial, tryDoor, useHint } from './state.js';
import { ROOM_NAMES, totalLocks, totalClues } from './rooms.js';
import { SPICES } from './spices.js';
import { medalSlots } from './medals.js';
import { MODES } from './config.js';

export function runSelftest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const s = newGame('story');
  const room = s.room;
  const wrongJar = (room.keyJar + 1) % 12;
  searchJar(s, wrongJar);
  check('wrong jar resets streak', s.streak === 0 && room.wrongJars === 1);
  searchJar(s, room.keyJar);
  check('key found in jar', room.keyFound && s.inventory.some(i => i.name === 'Brass Key'));
  examineSacks(s);
  check('sack clue gives code', room.sacksRead && room.clues[0].found);
  examinePainting(s);
  check('painting gives trail', room.trailRead && room.trail.length === 3);
  openDrawer(s);
  check('drawer lock 1 + crank', room.locks[0].open && room.crankFound);
  for (const d of '0000') pressKeypad(s, d === room.code[0] ? '9' : d);
  check('wrong code rejected', !room.locks[1].open);
  for (const d of room.code) pressKeypad(s, d);
  check('keypad lock 2 opens', room.locks[1].open);
  const decoy = room.dial.find(n => n !== room.trail[0]);
  turnDial(s, decoy);
  check('wrong scent resets dial', room.dialStep === 0 && s.wrongScents === 1);
  for (const spice of [...room.trail]) turnDial(s, spice);
  check('dial lock 3 opens', room.locks[2].open);
  const scoreBefore = s.score;
  check('door escapes to room 2', tryDoor(s) && s.room.room === 2 && s.score > scoreBefore);
  check('medals awarded', s.medals.some(Boolean));
  useHint(s);
  check('hint names the jar', /Hint:/.test(s.message));
  check('12 rooms', ROOM_NAMES.length === 12);
  check('36 locks', totalLocks() === 36);
  check('48 clues', totalClues() === 48);
  check('96 medals', medalSlots() === 96);
  check('24 spices', SPICES.length === 24);
  check('4 modes', MODES.length === 4);
  // Full playthrough of all 12 rooms.
  const full = newGame('dawn');
  let guard = 0;
  while (!full.finished && guard++ < 20) {
    const r = full.room;
    searchJar(full, r.keyJar);
    examineSacks(full);
    examinePainting(full);
    openDrawer(full);
    for (const d of r.code) pressKeypad(full, d);
    for (const spice of [...r.trail]) turnDial(full, spice);
    tryDoor(full);
  }
  check('full 12-room escape', full.finished && full.roomsDone === 12);
  check('36 locks opened in run', full.locksOpened === 36);
  const passed = results.filter(r => r.ok).length;
  return { passed, total: results.length, results, score: full.score };
}
