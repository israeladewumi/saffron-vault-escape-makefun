// 144 medals: twelve per room across the 12 rooms. Each is earned by
// a measured feat in that room, tracked on the vault atlas wall.
export const MEDAL_DEFS = [
  { id: 'swift', name: 'Swift Nose', test: 'escape in under 2:00' },
  { id: 'nohint', name: 'Unaided', test: 'escape with no hint' },
  { id: 'scent', name: 'True Trail', test: 'dial, no wrong scent' },
  { id: 'jars', name: 'Light Touch', test: 'key in 4 jars or fewer' },
  { id: 'code', name: 'Plain Sight', test: 'keypad right first try' },
  { id: 'clues', name: 'Sharp Eye', test: 'all 4 clues found' },
  { id: 'streak', name: 'Hot Streak', test: 'streak of 6 or more kept' },
  { id: 'dawn', name: 'Before Dawn', test: 'time to spare' },
  { id: 'clean', name: 'Clean Hands', test: 'no wrong jar opened' },
  { id: 'unasked', name: 'Keeper Unasked', test: 'never asked Auntie Bisi' },
  { id: 'bell', name: 'Market Bell', test: 'escape in under 1:30' },
  { id: 'pockets', name: 'Heavy Pockets', test: 'rich score leaving the room' },
];

export function medalSlots() {
  return MEDAL_DEFS.length * 12;
}

export function emptyMedals() {
  return Array.from({ length: medalSlots() }, () => false);
}

export function medalsEarned(medals) {
  return medals.filter(Boolean).length;
}

// Judge a finished room and mark the medals it earned. Every test
// reads a stat the room really tracked: jars, hints, wrong scents,
// keypad tries, keeper asks, clock and score.
export function awardRoomMedals(state, roomState, stats) {
  const base = (roomState.room - 1) * MEDAL_DEFS.length;
  const earned = [
    roomState.elapsed < 120,
    stats.hintsUsed === 0,
    stats.wrongScents === 0,
    roomState.jarsOpened <= 4,
    stats.keypadTries <= 1,
    roomState.clues.every(c => c.found),
    state.bestStreak >= 6,
    stats.timeLeft > 0 || roomState.elapsed < 180,
    roomState.wrongJars === 0,
    stats.keeperAsks === 0,
    roomState.elapsed < 90,
    state.score >= roomState.room * 300000,
  ];
  earned.forEach((ok, i) => { if (ok) state.medals[base + i] = true; });
  return earned.filter(Boolean).length;
}
