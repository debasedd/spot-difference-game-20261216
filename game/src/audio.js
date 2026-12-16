// Glasshouse Twins — synthesized WebAudio: soft glasshouse chimes, no files.

let ctx = null;
let unlocked = false;   // browsers refuse AudioContext before a user gesture
export let muted = false;

export function toggleMute() { muted = !muted; return muted; }
export function unlockAudio() { unlocked = true; ensure(); }

function ensure() {
  if (!unlocked) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure(); if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  o.connect(g).connect(ac.destination);
  o.start(ac.currentTime + at); o.stop(ac.currentTime + at + dur + 0.05);
}

export const sfx = {
  click: () => tone(660, 0, 0.08, 'triangle', 0.05),
  found: () => { tone(880, 0, 0.22, 'sine', 0.14); tone(1318, 0.07, 0.3, 'sine', 0.12); tone(1760, 0.14, 0.34, 'triangle', 0.07); },
  wrong: () => tone(160, 0, 0.22, 'sawtooth', 0.05),
  hint: () => { tone(1046, 0, 0.18, 'sine', 0.09); tone(1568, 0.09, 0.24, 'sine', 0.08); },
  complete: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.11)),
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.09)),
};
