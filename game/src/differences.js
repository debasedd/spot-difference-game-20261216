// Glasshouse Twins — pure game rules: finding, penalties, hints, scoring,
// stars and unlocking. No DOM and no canvas, so logic-test.mjs can drive the
// exact code the browser plays.

import { HIT_R, HINTS_PER_LEVEL, WRONG_PENALTY, HINT_PENALTY, FIND_POINTS, LEVELS } from './config.js';
import { buildLevel } from './scenes.js';

export function newGame(levelIndex, seed = 1, mode = 'relaxed') {
  const built = buildLevel(levelIndex, seed);
  return {
    ...built,
    mode,                       // 'relaxed' counts up, 'timed' counts down from par*1.6
    foundCount: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    score: 0,
    elapsed: 0,                 // seconds in this level
    complete: false,
    failed: false,
    hintId: -1,                 // difference currently pulsing, or -1
    hintUntil: 0,               // elapsed time the pulse ends
    lastWrong: null,            // {x, y, panel, at} for the red X
    toast: '',                  // last event, shown under the panels
    toastAt: -9,
  };
}

export const remaining = (g) => g.diffs.length - g.foundCount;
export const timeLeft = (g) => Math.max(0, Math.round(g.level.par * 1.6) - g.elapsed);

// Click in panel space (either twin — coordinates are shared). Returns
// 'found' | 'wrong' | 'already' | 'done'. A click near an already-found
// difference is forgiven; anything else wrong costs points and a mistake.
export function clickAt(g, x, y, panel = 'left') {
  if (g.complete || g.failed) return 'done';
  let nearest = null, nearestD = Infinity;
  for (const d of g.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < nearestD) { nearestD = dist; nearest = d; }
  }
  if (nearest && nearestD <= HIT_R) {
    if (nearest.found) return 'already';
    nearest.found = true;
    g.foundCount++;
    g.score += FIND_POINTS;
    if (g.hintId === nearest.id) g.hintId = -1;
    g.toast = `Found: ${nearest.label}. ${remaining(g)} to go.`;
    g.toastAt = g.elapsed;
    if (remaining(g) === 0) {
      g.complete = true;
      g.score += timeBonus(g);
      g.toast = 'Every difference found. The twins match again.';
    }
    return 'found';
  }
  g.mistakes++;
  g.score = Math.max(0, g.score - WRONG_PENALTY);
  g.lastWrong = { x, y, panel, at: g.elapsed };
  g.toast = `Not there — that is the same in both twins. (-${WRONG_PENALTY})`;
  g.toastAt = g.elapsed;
  return 'wrong';
}

// Spend a hint: pulse one still-hidden difference for a few seconds.
export function useHint(g) {
  if (g.complete || g.failed || g.hintsLeft <= 0) return -1;
  const hidden = g.diffs.filter((d) => !d.found);
  if (!hidden.length) return -1;
  const target = hidden[(g.hintsUsed * 3 + g.foundCount) % hidden.length];
  g.hintsLeft--;
  g.hintsUsed++;
  g.score = Math.max(0, g.score - HINT_PENALTY);
  g.hintId = target.id;
  g.hintUntil = g.elapsed + 4;
  g.toast = `Hint: watch the pulsing ring. (-${HINT_PENALTY})`;
  g.toastAt = g.elapsed;
  return target.id;
}

export function tick(g, dt) {
  if (g.complete || g.failed) return;
  g.elapsed += dt;
  if (g.hintId >= 0 && g.elapsed > g.hintUntil) g.hintId = -1;
  if (g.mode === 'timed' && timeLeft(g) <= 0) {
    g.failed = true;
    g.toast = 'The light faded. Try the wing again.';
    g.toastAt = g.elapsed;
  }
}

export function timeBonus(g) {
  const under = g.level.par - g.elapsed;
  return under > 0 ? Math.round(under * 2) : 0;
}

// Three stars for a clean, quick wing; mistakes, hints and overtime dim them.
export function stars(g) {
  if (!g.complete) return 0;
  let s = 3;
  if (g.mistakes >= 2 || g.hintsUsed >= 1 || g.elapsed > g.level.par) s--;
  if (g.mistakes >= 5 || g.hintsUsed >= 3 || g.elapsed > g.level.par * 1.8) s--;
  return Math.max(1, s);
}

// Progress shape kept in localStorage: {unlocked, stars:[], best:[]}.
export function freshProgress() {
  return { unlocked: 1, stars: LEVELS.map(() => 0), best: LEVELS.map(() => 0) };
}

export function recordResult(progress, g) {
  const i = g.levelIndex;
  progress.stars[i] = Math.max(progress.stars[i] || 0, stars(g));
  progress.best[i] = Math.max(progress.best[i] || 0, g.score);
  if (g.complete) progress.unlocked = Math.min(LEVELS.length, Math.max(progress.unlocked, i + 2));
  return progress;
}

export const campaignDone = (progress) => progress.stars.every((s) => s > 0);
export const totalStars = (progress) => progress.stars.reduce((a, b) => a + b, 0);
