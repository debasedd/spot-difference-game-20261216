// Glasshouse Twins — logic tests. Drives the same pure modules the browser
// plays (config / scenes / differences) under Node: hit-testing, counter,
// penalties, hints, completion stars, unlocking and per-level invariants.
import assert from 'node:assert/strict';
import { LEVELS, PANEL, HIT_R } from './game/src/config.js';
import { buildLevel } from './game/src/scenes.js';
import {
  newGame, clickAt, useHint, tick, remaining, stars,
  freshProgress, recordResult, campaignDone, totalStars,
} from './game/src/differences.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// Every level: right difference count, all inside the panel, twins differ,
// types varied, objects dense, deterministic per seed.
for (let i = 0; i < LEVELS.length; i++) {
  const a = buildLevel(i, 1), b = buildLevel(i, 1);
  ok(a.diffs.length === LEVELS[i].diffs, `level ${i} diff count`);
  ok(JSON.stringify(a) === JSON.stringify(b), `level ${i} deterministic`);
  ok(a.left.length >= 36, `level ${i} dense (${a.left.length} objects)`);
  ok(new Set(a.diffs.map((d) => d.type)).size >= Math.min(5, LEVELS[i].diffs), `level ${i} type variety`);
  for (const d of a.diffs) {
    ok(d.x > 20 && d.x < PANEL.w - 20 && d.y > 20 && d.y < PANEL.h - 20, `level ${i} diff in panel`);
    ok(d.label.length > 8, `level ${i} diff labelled`);
  }
  ok(JSON.stringify(a.left) !== JSON.stringify(a.right), `level ${i} twins actually differ`);
  for (let j = 0; j < a.diffs.length; j++) for (let k = j + 1; k < a.diffs.length; k++) {
    ok(Math.hypot(a.diffs[j].x - a.diffs[k].x, a.diffs[j].y - a.diffs[k].y) > HIT_R,
      `level ${i} diffs ${j}/${k} not overlapping`);
  }
}

// Hit-test: exact, near (inside radius), far (wrong), re-click forgiven.
{
  const g = newGame(2, 1);
  const d0 = g.diffs[0];
  ok(clickAt(g, d0.x, d0.y, 'left') === 'found', 'exact click finds');
  ok(g.foundCount === 1 && remaining(g) === g.diffs.length - 1, 'counter decrements');
  ok(g.score === 100, 'find scores 100');
  ok(clickAt(g, d0.x, d0.y, 'right') === 'already', 're-click forgiven');
  ok(g.mistakes === 0, 're-click is not a mistake');
  const d1 = g.diffs[1];
  ok(clickAt(g, d1.x + HIT_R - 4, d1.y, 'right') === 'found', 'click inside radius finds (either twin)');
  const before = g.score;
  ok(clickAt(g, 12, 548, 'left') === 'wrong', 'far click is wrong');
  ok(g.mistakes === 1 && g.score === before - 25, 'wrong click penalised 25');
  ok(g.lastWrong && g.lastWrong.panel === 'left', 'wrong marker recorded');
}

// Score floor at zero.
{
  const g = newGame(0, 1);
  clickAt(g, 12, 548); clickAt(g, 548, 12);
  ok(g.score === 0 && g.mistakes === 2, 'score never negative');
}

// Hints: limited, cost points, pulse a hidden difference, expire.
{
  const g = newGame(3, 1);
  clickAt(g, g.diffs[0].x, g.diffs[0].y);
  const id = useHint(g);
  ok(id >= 0 && !g.diffs[id].found, 'hint targets a hidden difference');
  ok(g.hintsLeft === 2 && g.score === 70, 'hint costs 30');
  tick(g, 5);
  ok(g.hintId === -1, 'hint pulse expires');
  useHint(g); useHint(g);
  ok(useHint(g) === -1 && g.hintsLeft === 0, 'hints run out');
}

// Completion + stars: clean fast run = 3, sloppy slow run = 1.
{
  const g = newGame(0, 1);
  g.elapsed = 40;
  for (const d of g.diffs) clickAt(g, d.x, d.y);
  ok(g.complete && remaining(g) === 0, 'all found completes');
  ok(stars(g) === 3, 'clean fast run earns 3 stars');
  ok(g.score > 500, 'time bonus added');
  ok(clickAt(g, 100, 100) === 'done', 'clicks after complete ignored');

  const s = newGame(0, 1);
  s.elapsed = 400;
  for (let i = 0; i < 6; i++) clickAt(s, 12, 548);
  useHint(s); useHint(s); useHint(s);
  for (const d of s.diffs) clickAt(s, d.x, d.y);
  ok(stars(s) === 1, 'sloppy slow run earns 1 star');
}

// Timed mode fails at zero; relaxed never fails.
{
  const g = newGame(0, 1, 'timed');
  tick(g, LEVELS[0].par * 1.6 + 1);
  ok(g.failed, 'timed mode fails when light fades');
  const r = newGame(0, 1, 'relaxed');
  tick(r, 9999);
  ok(!r.failed, 'relaxed mode never fails');
}

// Unlocking + campaign bookkeeping.
{
  const p = freshProgress();
  ok(p.unlocked === 1 && !campaignDone(p), 'fresh progress locked to wing 1');
  const g = newGame(0, 1); g.elapsed = 40;
  for (const d of g.diffs) clickAt(g, d.x, d.y);
  recordResult(p, g);
  ok(p.unlocked === 2 && p.stars[0] === 3 && p.best[0] === g.score, 'clearing unlocks next wing');
  for (let i = 1; i < LEVELS.length; i++) {
    const gg = newGame(i, 1); gg.elapsed = 40;
    for (const d of gg.diffs) clickAt(gg, d.x, d.y);
    recordResult(p, gg);
  }
  ok(campaignDone(p) && totalStars(p) === 18, 'campaign completes at 18 stars');
  ok(p.unlocked === LEVELS.length, 'unlock capped at last wing');
}

console.log(`logic-test: ${n} assertions passed`);
