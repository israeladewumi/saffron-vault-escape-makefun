// Auntie Bisi, the vault keeper. She stands in every room with her
// lantern and key ring, watches the lock you should be working on,
// and says so in her speech bubble. Clicking her asks for a nudge:
// she names the next lock and where its clue lives, but the exact
// answer still costs a hint — she is kind, not careless.
import { dialLabel } from './spices.js';

export const KEEPER = { name: 'AUNTIE BISI', role: 'VAULT KEEPER' };

// Which piece of furniture her eyes and pointing hand follow.
export function keeperGazeTarget(state) {
  const room = state.room;
  if (state.finished || room.locks.every(l => l.open)) return 'door';
  if (!room.keyFound) return 'jars';
  if (!room.locks[0].open) return 'drawer';
  if (!room.locks[1].open) return 'sacks';
  if (!room.trailRead) return 'painting';
  return 'dial';
}

// Her face: stern while the room is shut, pleased as locks fall,
// celebrating at the dawn door.
export function keeperMood(state) {
  const open = state.room.locks.filter(l => l.open).length;
  if (state.finished || open === 3) return 'celebrating';
  if (open === 2) return 'pleased';
  if (open === 1) return 'watching';
  return 'stern';
}

// The line in her speech bubble, always true of the room right now.
export function keeperLine(state) {
  const room = state.room;
  const open = room.locks.filter(l => l.open).length;
  if (state.finished) {
    return 'Out before dawn, and not a grain missing. You followed your nose, my dear.';
  }
  if (open === 3) {
    return 'All three locks sigh open. The door is yours — mind the market carts.';
  }
  if (room.dialStep === 2) {
    return 'Two scents true, one to go: ' + dialLabel(room.trail[2]) +
      '. Nearly dawn, nearly free.';
  }
  if (room.dialStep === 1) {
    return 'One scent true. Keep the trail — a wrong jar resets my dial.';
  }
  if (room.locks[2].open) {
    return 'The dial sighs open. The other locks still want their answers.';
  }
  if (room.locks[1].open) {
    return 'Keypad beaten. The painting knows the trail — turn the dial by name.';
  }
  if (room.locks[0].open) {
    return 'Crank in hand. Now — what do my sacks weigh, left to right?';
  }
  if (room.keyFound) {
    return 'You found my brass key. The drawer under the ledger — go on.';
  }
  return 'Locked in with my spices, eh? The brass key sleeps in one jar.';
}

// Flavour she rotates through when asked, so asking twice in the
// same spot never repeats herself word for word.
const ASK_FLAVOUR = [
  'Mind you put every jar back where it stood.',
  'Saffron is dearer than gold this season, you know.',
  'The market bell rings at dawn, lock or no lock.',
  'My mother kept this vault with nothing but her nose.',
];

export function askKeeper(state) {
  state.keeperAsks = (state.keeperAsks || 0) + 1;
  state.roomKeeperAsks = (state.roomKeeperAsks || 0) + 1;
  const target = keeperGazeTarget(state);
  const nudges = {
    jars: 'Search the spice jars, one by one. The key is under a spice.',
    drawer: 'That key fits the drawer under my ledger desk. Lock one.',
    sacks: 'Read the sack weights left to right. That is the keypad code.',
    painting: 'Read the painting label. It names the scent trail in order.',
    dial: 'Turn the dial to the named scents, in the painting order.',
    door: 'Nothing holds you now. Walk through the door.',
  };
  const flavour = ASK_FLAVOUR[(state.keeperAsks - 1) % ASK_FLAVOUR.length];
  state.message = 'Auntie Bisi: "' + nudges[target] + ' ' + flavour + '"';
  return state.message;
}
