// The 12 rooms of the vault: four wings of three, each room a chained
// trio of locks — a hidden key, a keypad code in plain sight, and a
// scent dial that only turns for the right spice trail.
import { rng, wingForRoom } from './config.js';
import { SPICES, dialSpices } from './spices.js';

export const ROOM_NAMES = [
  'The Pepper Store', 'Auntie Bisi\'s Ledger Room', 'The Weighing Room',
  'Cardamom Cold Store', 'The Tea Blender\'s Nook', 'Sacks and Seals',
  'The Saffron Counting Room', 'The Perfumer\'s Pantry', 'Night Market Office',
  'Cinnamon Loft', 'The Export Vault', 'The Dawn Door',
];

// One signature prop per room, drawn big on the floor and named on
// the atlas card, so all 12 rooms read as different places — not
// one layout recoloured by wing.
export const ROOM_PROPS = [
  { kind: 'mill', name: 'PEPPER MILL' },
  { kind: 'ledgers', name: 'LEDGER STACK' },
  { kind: 'scales', name: 'BRASS SCALES' },
  { kind: 'ice', name: 'ICE BLOCKS' },
  { kind: 'teapot', name: 'TEA POTS' },
  { kind: 'seals', name: 'WAX SEAL PRESS' },
  { kind: 'abacus', name: 'COUNTING ABACUS' },
  { kind: 'perfume', name: 'PERFUME BOTTLES' },
  { kind: 'lanterns', name: 'MARKET LANTERNS' },
  { kind: 'bundles', name: 'CINNAMON BUNDLES' },
  { kind: 'export', name: 'EXPORT CRATES' },
  { kind: 'sunrise', name: 'DAWN WINDOW' },
];

export function propForRoom(room) {
  return ROOM_PROPS[(room - 1) % ROOM_PROPS.length];
}

export const CLUE_KINDS = [
  'sack weights in plain sight', 'ledger margin note', 'painting label',
  'jar lid inscription', 'rug corner motif', 'lamp shade tally',
];

export const ITEM_KINDS = [
  'Brass Key', 'Dial Crank', 'Ledger Note', 'Wax Seal', 'Spice Sample',
  'Iron Key', 'Copper Token', 'Folded Map', 'Glass Vial', 'Bent Spoon',
  'Tin of Saffron', 'Carved Stamp', 'Ribbon', 'Miniature Scales',
  'Amber Bead', 'Cork Stopper', 'Brass Weight', 'Key Ring',
];

// Build one room's puzzle from its number (and the mode seed for Daily).
export function buildRoom(room, seedSalt = 0) {
  const rand = rng(room * 7919 + seedSalt * 104729 + 17);
  const codeDigits = [0, 0, 0, 0].map(() => 1 + Math.floor(rand() * 9));
  const trail = [];
  while (trail.length < 3) {
    const pick = SPICES[Math.floor(rand() * SPICES.length)].name;
    if (!trail.includes(pick)) trail.push(pick);
  }
  const jars = [];
  for (let i = 0; i < 12; i++) {
    jars.push({
      spice: SPICES[Math.floor(rand() * SPICES.length)].name,
      searched: false,
    });
  }
  const keyJar = Math.floor(rand() * 12);
  const clues = CLUE_KINDS.slice(0, 4).map((kind, i) => ({
    kind,
    found: false,
    text: clueText(kind, codeDigits, trail, i),
  }));
  return {
    room,
    name: ROOM_NAMES[room - 1],
    wing: wingForRoom(room),
    prop: propForRoom(room),
    code: codeDigits.join(''),
    codeDigits,
    trail,
    dial: dialSpices(trail, rand),
    jars,
    keyJar,
    clues,
    locks: [
      { id: 'drawer', name: 'LOCK 1 · DRAWER', open: false },
      { id: 'keypad', name: 'LOCK 2 · KEYPAD', open: false },
      { id: 'dial', name: 'LOCK 3 · SCENT DIAL', open: false },
    ],
    keyFound: false,
    crankFound: false,
    crankFitted: false,
    sacksRead: false,
    trailRead: false,
    keypadEntry: '',
    dialStep: 0,
    jarsOpened: 0,
    wrongJars: 0,
    elapsed: 0,
  };
}

function clueText(kind, digits, trail, i) {
  if (kind === 'sack weights in plain sight') {
    return 'The four sacks are stencilled ' + digits.join(' · ') + ' kg, left to right. A code hiding in plain sight.';
  }
  if (kind === 'ledger margin note') {
    return 'Ledger margin: "Keypad takes the sack weights, in the order they stand."';
  }
  if (kind === 'painting label') {
    return 'Painting label: "First ' + trail[0] + ', then ' + trail[1] + ', last ' + trail[2] + ' — follow your nose."';
  }
  return 'Jar lid inscription: "The dial only turns with its crank fitted. Wrong scent, back to the start."';
}

export function totalLocks() { return ROOM_NAMES.length * 3; }
export function totalClues() { return ROOM_NAMES.length * 4; }
