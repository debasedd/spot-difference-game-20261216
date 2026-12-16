// Glasshouse Twins — procedural scene building. A level is a dense arrangement
// of little drawn objects in panel space; the right-hand twin is the same
// arrangement with a handful of deliberate mutations. Pure data, no DOM, so
// the logic test can import it under Node.

import { LEVELS, KINDS, DIFF_COLORS, DIFF_TYPES } from './config.js';

// Small deterministic PRNG (mulberry32) so a seed always grows the same wing.
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// Grow the base arrangement: a jittered 7x6 lattice of objects plus three
// anchor pieces (a clock or palm up high, lanterns in the corners) so every
// panel reads as a furnished glasshouse, not a grid of icons.
export function growItems(level, seed) {
  const r = rng(seed * 7919 + level.diffs * 131);
  const items = [];
  let id = 0;
  const add = (kind, x, y, s) => {
    items.push({
      id: id++, kind, x: Math.round(x), y: Math.round(y), s,
      leaf: pick(r, level.leaf), bloom: pick(r, level.bloom), pot: pick(r, level.pot),
      // Only facing creatures/objects flip; signs and clocks must never mirror.
      detail: r() < 0.5,
      flip: ['bird', 'butterfly', 'bee', 'teapot', 'can', 'key'].includes(kind) && r() < 0.5,
      tilt: (r() - 0.5) * 0.22,
    });
  };
  // Anchors first so lattice objects never hide behind them in draw order.
  add(level.backdrop === 'dome' || level.backdrop === 'shelves' ? 'clock' : 'palm', 280, 86, 1.25);
  add('lantern', 58, 74, 1.05);
  add('lantern', 502, 74, 1.05);
  add('sign', 280, 512, 1.15);
  const cols = 7, rows = 6;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 52 + col * 76 + (r() - 0.5) * 26;
      const y = 158 + row * 62 + (r() - 0.5) * 20;
      if (Math.abs(x - 280) < 52 && y < 210) continue; // keep the anchor clear
      add(pick(r, level.pool), x, y, 0.82 + r() * 0.42);
    }
  }
  return items;
}

const clone = (items) => items.map((it) => ({ ...it }));

// Build one level: left items, right items (mutated), and the difference list.
// Differences are spread apart (greedy max-distance) so no two markers crowd,
// and types cycle through colour / missing / extra / size / moved / detail.
export function buildLevel(levelIndex, seed = 1) {
  const level = LEVELS[levelIndex];
  const r = rng(seed * 104729 + levelIndex * 6151 + 17);
  const left = growItems(level, seed + levelIndex * 100);
  const right = clone(left);

  // Candidate hosts: not too close to a panel edge, shuffled deterministically.
  const hosts = left.filter((it) => it.x > 44 && it.x < 516 && it.y > 52 && it.y < 524)
    .map((it) => ({ it, k: r() })).sort((a, b) => a.k - b.k).map((e) => e.it);
  const chosen = [];
  for (const host of hosts) {
    if (chosen.length >= level.diffs) break;
    if (chosen.every((c) => Math.hypot(c.x - host.x, c.y - host.y) >= 118)) chosen.push(host);
  }
  for (const host of hosts) { // relax spacing only if the wing is crowded
    if (chosen.length >= level.diffs) break;
    if (!chosen.includes(host)) chosen.push(host);
  }

  const diffs = [];
  chosen.forEach((host, i) => {
    let type = DIFF_TYPES[i % DIFF_TYPES.length];
    if (type === 'detail' && !KINDS[host.kind].detail) type = 'color';
    const twin = right.find((it) => it.id === host.id);
    const label = KINDS[host.kind].label;
    const d = { id: i, type, x: host.x, y: host.y, found: false, label: '' };
    if (type === 'color') {
      twin.bloom = DIFF_COLORS[(i * 2 + levelIndex) % DIFF_COLORS.length];
      twin.pot = twin.bloom; twin.leaf = twin.bloom;
      d.label = `The ${label} changed colour`;
    } else if (type === 'missing') {
      right.splice(right.indexOf(twin), 1);
      d.label = `The ${label} vanished`;
    } else if (type === 'extra') {
      // A newcomer appears beside its host in the right twin only.
      const guest = { ...host, id: 900 + i, kind: pick(r, ['butterfly', 'bee', 'flower', 'mushroom', 'bird']),
        x: host.x + (host.x < 280 ? 44 : -44), y: host.y - 30, s: 0.95,
        bloom: pick(r, DIFF_COLORS), detail: true };
      right.push(guest);
      d.x = guest.x; d.y = guest.y;
      d.label = `A ${KINDS[guest.kind].label} appeared`;
    } else if (type === 'size') {
      twin.s = host.s * (i % 2 ? 0.55 : 1.55);
      d.label = `The ${label} ${i % 2 ? 'shrank' : 'grew'}`;
    } else if (type === 'moved') {
      twin.x = host.x + (host.x < 280 ? 42 : -42);
      twin.y = host.y + (host.y < 280 ? 26 : -26);
      d.x = (host.x + twin.x) / 2; d.y = (host.y + twin.y) / 2;
      d.label = `The ${label} moved`;
    } else { // detail
      twin.detail = !host.detail;
      d.label = `The ${label} detail changed`;
    }
    diffs.push(d);
  });

  return { level, levelIndex, left, right, diffs };
}
