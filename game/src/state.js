// Game state and the chained-lock rules. Every lock depends on the
// one before it: key -> drawer -> crank -> dial; sacks -> keypad code;
// painting -> scent trail. Nothing here touches the canvas.
import {
  MODES, LOCK_POINTS, CLUE_POINTS, KEY_POINTS, SCENT_POINTS,
  ESCAPE_POINTS, HINT_COST, WRONG_COST, ROOM_COUNT, streakMult,
} from './config.js';
import { buildRoom, ITEM_KINDS } from './rooms.js';
import { emptyMedals, awardRoomMedals } from './medals.js';

export function newGame(modeId = 'story') {
  const mode = MODES.find(m => m.id === modeId) || MODES[0];
  const seedSalt = mode.id === 'daily' ? dailySeed() : 0;
  const state = {
    screen: 'room',
    mode,
    seedSalt,
    roomNumber: 1,
    room: buildRoom(1, seedSalt),
    score: 0,
    best: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: mode.hints,
    hintsUsed: 0,
    wrongScents: 0,
    keypadTries: 0,
    inventory: [],
    medals: emptyMedals(),
    roomsDone: 0,
    locksOpened: 0,
    cluesFound: 0,
    message: 'Locked in the spice vault before dawn. Search the jars, read the room, follow the scent.',
    lastGain: '',
    focus: 0,
    time: 0,
    keeperAsks: 0,
    roomKeeperAsks: 0,
    dialZoom: false,
    finished: false,
  };
  return state;
}

function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
}

function gain(state, points, why) {
  const total = points * state.mode.mult;
  state.score += total;
  state.best = Math.max(state.best, state.score);
  state.lastGain = why + '  +' + total.toLocaleString('en-GB');
  return total;
}

// A lock pays what the amber plate promises: 25,000 x streak (max
// x8) x mode. The streak is read after it increments for this lock.
function gainLock(state, lockNumber) {
  const mult = streakMult(state.streak);
  const total = LOCK_POINTS * mult * state.mode.mult;
  state.score += total;
  state.best = Math.max(state.best, state.score);
  state.lastGain = 'LOCK ' + lockNumber + ' OPEN x' + mult +
    '  +' + total.toLocaleString('en-GB');
  return total;
}

function findClue(state, index) {
  const clue = state.room.clues[index];
  if (!clue || clue.found) return false;
  clue.found = true;
  state.cluesFound++;
  gain(state, CLUE_POINTS, 'CLUE ' + state.cluesFound + '/48');
  state.message = clue.text;
  return true;
}

export function searchJar(state, index) {
  const room = state.room;
  const jar = room.jars[index];
  if (!jar || jar.searched) return;
  jar.searched = true;
  room.jarsOpened++;
  if (index === room.keyJar && !room.keyFound) {
    room.keyFound = true;
    state.inventory.push({ name: 'Brass Key', icon: 'key' });
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    gain(state, KEY_POINTS, 'BRASS KEY IN THE ' + jar.spice.toUpperCase());
    state.message = 'Under the ' + jar.spice + ' — a brass key. It fits the drawer under the ledger desk.';
  } else {
    room.wrongJars++;
    state.streak = 0;
    state.score = Math.max(0, state.score - WRONG_COST * (state.mode.id === 'master' ? 2 : 1));
    state.message = 'Only ' + jar.spice + ' in this jar. The scent trail resets your streak — keep searching.';
  }
}

export function examineSacks(state) {
  state.room.sacksRead = true;
  if (!findClue(state, 0)) {
    state.message = 'Sack weights, left to right: ' + state.room.codeDigits.join(' · ') + ' kg. The keypad code in plain sight.';
  }
}

export function examinePainting(state) {
  state.room.trailRead = true;
  if (!findClue(state, 2)) {
    const t = state.room.trail;
    state.message = 'Painting label: first ' + t[0] + ', then ' + t[1] + ', last ' + t[2] + '.';
  }
}

export function examineLedger(state) {
  if (!findClue(state, 1)) {
    state.message = 'The ledger lists every sack, jar and seal in the vault. Nothing else hides here.';
  }
}

export function examineLid(state) {
  if (!findClue(state, 3)) {
    state.message = 'Jar lids are stamped with the vault rules. The dial needs its crank.';
  }
}

export function openDrawer(state) {
  const room = state.room;
  if (room.locks[0].open) {
    state.message = 'The drawer stands open, empty but for dust and a smell of cardamom.';
    return;
  }
  if (!room.keyFound) {
    state.message = 'The drawer is locked. A small brass keyhole — the key must be hidden in a jar.';
    return;
  }
  room.locks[0].open = true;
  room.crankFound = true;
  state.locksOpened++;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.inventory = state.inventory.filter(i => i.name !== 'Brass Key');
  state.inventory.push({ name: 'Dial Crank', icon: 'crank' });
  if (!state.inventory.some(i => i.name === 'Ledger Note')) {
    state.inventory.push({ name: 'Ledger Note', icon: 'note' });
  }
  gainLock(state, 1);
  state.message = 'The drawer slides open: a dial crank and a ledger note. Fit the crank to the scent dial.';
}

export function pressKeypad(state, digit) {
  const room = state.room;
  if (room.locks[1].open) return;
  if (digit === 'C') { room.keypadEntry = ''; return; }
  if (room.keypadEntry.length >= 4) return;
  room.keypadEntry += digit;
  if (room.keypadEntry.length === 4) {
    state.keypadTries++;
    if (room.keypadEntry === room.code) {
      room.locks[1].open = true;
      state.locksOpened++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      gainLock(state, 2);
      state.message = 'Keypad chirps green. Lock 2 open — the sack weights were the code all along.';
    } else {
      state.streak = 0;
      state.score = Math.max(0, state.score - WRONG_COST);
      state.message = 'Red buzz. Wrong code. Read the four sacks again, left to right.';
      room.keypadEntry = '';
    }
  }
}

export function fitCrank(state) {
  const room = state.room;
  if (room.crankFitted) return true;
  if (!room.crankFound) {
    state.message = 'The dial has no crank. It must be locked away somewhere in this room.';
    return false;
  }
  room.crankFitted = true;
  state.inventory = state.inventory.filter(i => i.name !== 'Dial Crank');
  state.message = 'Crank fitted. Now turn the dial through the scent trail: ' +
    (room.trailRead ? room.trail.join(' → ') : 'read the painting first.');
  return true;
}

export function turnDial(state, spiceName) {
  const room = state.room;
  if (room.locks[2].open) return;
  if (!fitCrank(state)) return;
  const want = room.trail[room.dialStep];
  if (spiceName === want) {
    room.dialStep++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (room.dialStep >= 3) {
      room.locks[2].open = true;
      state.locksOpened++;
      gainLock(state, 3);
      state.message = 'The dial sighs, tumblers fall. All three locks open — the door is yours.';
    } else {
      gain(state, SCENT_POINTS, 'SCENT ' + room.dialStep + '/3 · ' + spiceName.toUpperCase());
      state.message = spiceName + ' — the trail holds. ' + (3 - room.dialStep) + ' scent(s) to go.';
    }
  } else {
    room.dialStep = 0;
    state.wrongScents++;
    state.streak = 0;
    state.score = Math.max(0, state.score - WRONG_COST * (state.mode.id === 'master' ? 2 : 1));
    state.message = spiceName + ' is wrong. Each wrong jar resets the dial — back to the first scent.';
  }
}

export function useHint(state) {
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left in ' + state.mode.name + '. Trust your nose.';
    return;
  }
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - HINT_COST);
  const room = state.room;
  if (!room.keyFound) state.message = 'Hint: the brass key sleeps in the ' + room.jars[room.keyJar].spice + ' jar.';
  else if (!room.locks[0].open) state.message = 'Hint: use the brass key on the drawer under the ledger desk.';
  else if (!room.locks[1].open) state.message = 'Hint: keypad code is the sack weights: ' + room.code + '.';
  else if (!room.locks[2].open) state.message = 'Hint: dial trail is ' + room.trail.join(' → ') + '.';
  else state.message = 'Hint: all locks open. Walk through the door.';
}

export function tryDoor(state) {
  const room = state.room;
  const open = room.locks.filter(l => l.open).length;
  if (open < 3) {
    state.message = 'The door holds: ' + open + '/3 locks open. ' +
      room.locks.filter(l => !l.open).map(l => l.name).join(' and ') + ' still shut.';
    return false;
  }
  const timeBonus = Math.max(0, 300 - Math.floor(room.elapsed)) * 250;
  gain(state, ESCAPE_POINTS + timeBonus, 'ROOM ' + room.room + ' ESCAPED + TIME BONUS');
  const stats = {
    hintsUsed: state.hintsUsed,
    wrongScents: state.wrongScents,
    keypadTries: state.keypadTries,
    keeperAsks: state.roomKeeperAsks,
    timeLeft: state.mode.limit ? state.mode.limit - room.elapsed : 1,
  };
  const won = awardRoomMedals(state, room, stats);
  state.roomsDone++;
  const treasures = ['Wax Seal', 'Spice Sample', 'Copper Token', 'Folded Map',
    'Glass Vial', 'Carved Stamp', 'Amber Bead', 'Miniature Scales',
    'Tin of Saffron', 'Brass Weight', 'Ribbon', 'Cork Stopper'];
  const icons = ['seal', 'sample', 'token', 'map', 'vial', 'stamp',
    'bead', 'scales', 'tin', 'weight', 'ribbon', 'cork'];
  const keepsake = treasures[(room.room - 1) % treasures.length];
  if (!state.inventory.some(i => i.name === keepsake)) {
    state.inventory.push({ name: keepsake, icon: icons[(room.room - 1) % icons.length] });
  }
  if (room.room >= ROOM_COUNT) {
    state.finished = true;
    state.screen = 'finale';
    state.message = 'Dawn over the market. You are out, pockets full of saffron, ' + won + ' medals from the last room.';
    return true;
  }
  const next = room.room + 1;
  state.roomNumber = next;
  state.room = buildRoom(next, state.seedSalt);
  state.hintsUsed = 0;
  state.wrongScents = 0;
  state.keypadTries = 0;
  state.roomKeeperAsks = 0;
  state.dialZoom = false;
  state.message = 'Through the door into room ' + next + '/12 — ' + state.room.name + '. Three fresh locks.';
  return true;
}

// The scent-dial close-up: a real zoom on lock 3, opened from the
// dial panel or the Z key. Wedges stay clickable inside it, so the
// trail can be turned by name at reading size.
export function toggleDialZoom(state, open) {
  state.dialZoom = open === undefined ? !state.dialZoom : !!open;
  if (state.dialZoom) {
    const room = state.room;
    state.message = room.locks[2].open
      ? 'The scent dial, close up. Trail complete — every scent true.'
      : 'The scent dial, close up. Next scent: ' +
        room.trail[room.dialStep] + '. Wrong scent resets the trail.';
  }
  return state.dialZoom;
}

export function tick(state, dt) {
  state.time += dt;
  if (state.screen === 'room' && !state.finished) {
    state.room.elapsed += dt;
    if (state.mode.limit && state.room.elapsed > state.mode.limit) {
      state.room.elapsed = 0;
      state.streak = 0;
      state.score = Math.max(0, state.score - 20000);
      state.message = 'The market bell rings — the room resets its clock. Dawn waits for no one.';
    }
  }
}
