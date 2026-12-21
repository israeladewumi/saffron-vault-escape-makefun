// Tiny WebAudio chimes: jar clinks, keypad chirps, lock tumblers.
// Created lazily on first user gesture; silent when unavailable.
let ctx = null;

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  jar() { tone(1320, 0.12, 'triangle', 0.05); tone(880, 0.1, 'triangle', 0.04, 0.05); },
  key() { tone(1568, 0.16, 'triangle', 0.07); tone(2093, 0.2, 'triangle', 0.06, 0.09); },
  wrong() { tone(196, 0.22, 'sawtooth', 0.05); },
  lock() { tone(523, 0.14, 'square', 0.05); tone(784, 0.16, 'square', 0.05, 0.1); tone(1047, 0.24, 'triangle', 0.07, 0.2); },
  scent(step) { tone(659 * Math.pow(1.335, step), 0.18, 'sine', 0.07); },
  door() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, i * 0.12)); },
};
