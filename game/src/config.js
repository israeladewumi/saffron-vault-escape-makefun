// Saffron Vault — shared constants for the spice-merchant escape rooms.
// Four wings, each with its own geometry: arch shape, wall motif, floor
// pattern, painting scene and the keeper's colours all change per wing,
// so no two wings read as the same room in a different paint.
export const W = 1280;
export const H = 720;
export const TITLE = 'SAFFRON VAULT';
export const HOOK = 'EVERY LOCK OPENS BY SCENT — FOLLOW THE SPICE TRAIL, WRONG JAR RESETS THE DIAL';
export const ROOM_COUNT = 12;
export const LOCKS_PER_ROOM = 3;
export const CLUES_PER_ROOM = 4;
export const MEDALS_PER_ROOM = 12;
export const LOCK_POINTS = 25000;
export const CLUE_POINTS = 5000;
export const KEY_POINTS = 12000;
export const SCENT_POINTS = 8000;
export const ESCAPE_POINTS = 50000;
export const HINT_COST = 8000;
export const WRONG_COST = 3000;
export const STREAK_CAP = 8;

export const MODES = [
  { id: 'story', name: 'STORY VAULT', blurb: '12 rooms, hints open, no clock pressure', mult: 1, hints: 99, limit: 0 },
  { id: 'dawn', name: 'DAWN RUSH', blurb: 'escape before market opens: 90s a room', mult: 2, hints: 3, limit: 90 },
  { id: 'master', name: 'SCENT MASTER', blurb: 'no hints, wrong jars cost double', mult: 3, hints: 0, limit: 0 },
  { id: 'daily', name: 'DAILY VAULT', blurb: 'one seeded vault a day, same for everyone', mult: 2, hints: 5, limit: 150 },
  { id: 'night', name: 'NIGHT MARKET', blurb: 'stalls shut at midnight: 120s a room', mult: 2, hints: 2, limit: 120 },
  { id: 'terms', name: "KEEPER'S TERMS", blurb: 'Bisi sets the terms: 75s, no hints', mult: 4, hints: 0, limit: 75 },
];

// One entry per wing of three rooms. `arch` shapes the door and shelf
// pediment, `motif` is stencilled on the plaster, `floorStyle` lays
// the boards, `painting` is the scene over the sacks, and wrap/dress
// recolour Auntie Bisi so she belongs to the wing she guards.
export const WINGS = [
  {
    name: 'PEPPER WING', wall: '#f0d2a4', wallDark: '#c99a63', trim: '#a63a1e',
    tile: '#7a2e2e', floor: '#8a4a2a', arch: 'pointed', motif: 'diamond',
    floorStyle: 'planks', painting: 'market', wrap: '#b5502a', dress: '#8a2e3e',
  },
  {
    name: 'CARDAMOM WING', wall: '#dde0b2', wallDark: '#a9b078', trim: '#4a6e2e',
    tile: '#27665f', floor: '#7c5636', arch: 'round', motif: 'leaf',
    floorStyle: 'checker', painting: 'garden', wrap: '#5d7a2e', dress: '#2e6e5e',
  },
  {
    name: 'SAFFRON WING', wall: '#f2d492', wallDark: '#c9963e', trim: '#b06a08',
    tile: '#6e2e52', floor: '#8a4526', arch: 'horseshoe', motif: 'star',
    floorStyle: 'tiles', painting: 'field', wrap: '#c07a12', dress: '#7a3b5e',
  },
  {
    name: 'CINNAMON WING', wall: '#e2c6ac', wallDark: '#a87f5e', trim: '#5e3a6e',
    tile: '#2e4a6e', floor: '#6e4028', arch: 'lintel', motif: 'crescent',
    floorStyle: 'herringbone', painting: 'grove', wrap: '#31556e', dress: '#4a3a6e',
  },
];

export function wingForRoom(room) {
  return WINGS[Math.floor((room - 1) / 3) % WINGS.length];
}

export function wingIndexForRoom(room) {
  return Math.floor((room - 1) / 3) % WINGS.length;
}

// The streak multiplier the score maths on screen promises, capped so
// a long clean run stays readable: lock = 25,000 x streak (max x8)
// x mode. state.js pays exactly this; the HUD prints exactly this.
export function streakMult(streak) {
  return Math.min(STREAK_CAP, Math.max(1, streak));
}

export function nextLockValue(state) {
  // The next lock increments the streak before it pays, so the plate
  // prices streak + 1: the number printed is the number paid.
  return LOCK_POINTS * streakMult(state.streak + 1) * state.mode.mult;
}

export function fmt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function clockText(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// Small deterministic generator so every room is the same on every visit.
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
