// Headless self-test (?selftest=1): plays the real rules end to end —
// wrong jar, key, drawer, wrong code, right code, wrong scent reset,
// full trail, door, next room, hint, atlas counts — and reports.
import { newGame, searchJar, examineSacks, examinePainting, openDrawer,
  pressKeypad, turnDial, tryDoor, useHint, toggleDialZoom } from './state.js';
import { ROOM_NAMES, ROOM_PROPS, totalLocks, totalClues } from './rooms.js';
import { SPICES, dialLabel } from './spices.js';
import { medalSlots } from './medals.js';
import { MODES, WINGS, LOCK_POINTS, streakMult, nextLockValue } from './config.js';
import { keeperLine, keeperMood, keeperGazeTarget, askKeeper } from './keeper.js';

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
  check('144 medals', medalSlots() === 144);
  check('36 spices', SPICES.length === 36);
  check('6 modes', MODES.length === 6);
  // The keeper watches the right lock and says the true next step.
  const fresh = newGame('story');
  check('keeper line at start', /brass key sleeps/.test(keeperLine(fresh)) &&
    keeperGazeTarget(fresh) === 'jars' && keeperMood(fresh) === 'stern');
  searchJar(fresh, fresh.room.keyJar);
  check('keeper follows progress', keeperGazeTarget(fresh) === 'drawer');
  const asked = askKeeper(fresh);
  check('asking the keeper nudges', /Auntie Bisi:/.test(asked) && fresh.keeperAsks === 1);
  check('keeper celebrates finished', keeperMood({ ...fresh, finished: true }) === 'celebrating');
  // Four wings, four geometries: arch, motif, floor and painting differ.
  const distinct = key => new Set(WINGS.map(w => w[key])).size === 4;
  check('4 wing geometries distinct',
    distinct('arch') && distinct('motif') && distinct('floorStyle') && distinct('painting'));
  // Every dial label is short, unique and printed from real data.
  const labels = SPICES.map(sp => dialLabel(sp.name));
  check('dial labels short + unique',
    labels.every(l => l.length <= 9) && new Set(labels).size === 36);
  // The amber plate prices the next lock exactly as it will pay.
  const priced = newGame('master');
  priced.streak = 20;
  check('score maths capped + exact',
    streakMult(21) === 8 && nextLockValue(priced) === LOCK_POINTS * 8 * 3);
  // Twelve rooms, twelve signature props, all distinct.
  check('12 distinct room props',
    ROOM_PROPS.length === 12 &&
    new Set(ROOM_PROPS.map(p => p.kind)).size === 12 &&
    new Set(ROOM_PROPS.map(p => p.name)).size === 12);
  // The dial close-up opens, names the next scent, and closes.
  const zoomed = newGame('story');
  toggleDialZoom(zoomed, true);
  check('dial close-up opens + closes',
    zoomed.dialZoom && /Next scent/.test(zoomed.message) &&
    toggleDialZoom(zoomed, false) === false);
  // The two new modes carry their own clock, hints and multiplier.
  const terms = newGame('terms');
  const night = newGame('night');
  check('new modes playable',
    terms.mode.mult === 4 && terms.hintsLeft === 0 && terms.mode.limit === 75 &&
    night.mode.mult === 2 && night.hintsLeft === 2 && night.mode.limit === 120);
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
