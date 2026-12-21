// Saffron Vault — shared constants for the spice-merchant escape rooms.
export const W = 1280;
export const H = 720;
export const TITLE = 'SAFFRON VAULT';
export const HOOK = 'EVERY LOCK OPENS BY SCENT — FOLLOW THE SPICE TRAIL, EACH WRONG JAR RESETS THE DIAL';
export const ROOM_COUNT = 12;
export const LOCKS_PER_ROOM = 3;
export const CLUES_PER_ROOM = 4;
export const MEDALS_PER_ROOM = 8;
export const LOCK_POINTS = 12000;
export const CLUE_POINTS = 2500;
export const HINT_COST = 4000;
export const WRONG_COST = 1500;

export const MODES = [
  { id: 'story', name: 'STORY VAULT', blurb: '12 rooms, hints open, no clock pressure', mult: 1, hints: 99, limit: 0 },
  { id: 'dawn', name: 'DAWN RUSH', blurb: 'escape before market opens: 90s a room', mult: 2, hints: 3, limit: 90 },
  { id: 'master', name: 'SCENT MASTER', blurb: 'no hints, wrong jars cost double', mult: 3, hints: 0, limit: 0 },
  { id: 'daily', name: 'DAILY VAULT', blurb: 'one seeded vault a day, same for everyone', mult: 2, hints: 5, limit: 150 },
];

export const WINGS = [
  { name: 'PEPPER WING', wall: '#f3dfba', trim: '#b5502a', tile: '#2e7d74', floor: '#a85b33' },
  { name: 'CARDAMOM WING', wall: '#e9e4c3', trim: '#5d7a2e', tile: '#27665f', floor: '#8a5a34' },
  { name: 'SAFFRON WING', wall: '#f7e3ae', trim: '#c07a12', tile: '#7a3b5e', floor: '#9c4f2c' },
  { name: 'CINNAMON WING', wall: '#efd9bd', trim: '#8a3b2e', tile: '#31556e', floor: '#7c4a2d' },
];

export function wingForRoom(room) {
  return WINGS[Math.floor((room - 1) / 3) % WINGS.length];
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
