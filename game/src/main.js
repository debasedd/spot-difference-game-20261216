// Glasshouse Twins — game orchestration: screens, the frame loop, persistence
// and deterministic screenshot states (?shot=cover|hint|complete|title&seed=1).

import { W, H, PANEL, LEVELS } from './config.js';
import { newGame, clickAt, useHint, tick, recordResult, freshProgress, campaignDone } from './differences.js';
import { drawPanel } from './render.js';
import { drawStage, drawHud, drawFooter, drawTitle, drawSelect, drawComplete, drawOverlay, BUTTONS, cardAt } from './hud.js';
import { bindInput } from './input.js';
import { sfx, toggleMute, muted, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');

let progress = freshProgress();
try {
  const saved = JSON.parse(localStorage.getItem('glasshouse-twins') || 'null');
  if (saved && Array.isArray(saved.stars)) progress = { ...freshProgress(), ...saved };
} catch { /* private mode: play without persistence */ }
const save = () => { try { localStorage.setItem('glasshouse-twins', JSON.stringify(progress)); } catch { /* ignore */ } };

let screen = 'title';           // title | select | play
let mode = 'relaxed';
let game = newGame(0, seed, mode);
let paused = false;
let cursor = { x: 280, y: 280 };
let hover = null;
let shakeUntil = 0;
let clock = 0;                  // animation time (frozen in shot mode)
let recorded = false;

function startLevel(i) {
  game = newGame(i, seed, mode);
  screen = 'play'; paused = false; recorded = false;
  cursor = { x: 280, y: 280 };
  announce(`${game.level.name}: find ${game.diffs.length} differences.`);
}
function announce(s) { if (status) status.textContent = s; }

function doClick(x, y, panel) {
  const before = game.foundCount;
  const result = clickAt(game, x, y, panel);
  if (result === 'found') {
    sfx.found();
    announce(`${game.toast}`);
    if (game.complete && !recorded) {
      recorded = true;
      recordResult(progress, game); save();
      sfx.complete();
    }
  } else if (result === 'wrong') {
    sfx.wrong(); shakeUntil = clock + 0.35;
    announce(game.toast);
  }
  return result;
}

function doHint() {
  if (useHint(game) >= 0) { sfx.hint(); announce(game.toast); }
}

bindInput(canvas, {
  onTap(p, hit) {
    unlockAudio();
    if (shot) return;
    if (screen === 'title') { screen = 'select'; sfx.click(); return; }
    if (screen === 'select') {
      const i = cardAt(p);
      if (i >= 0 && i < progress.unlocked) { sfx.click(); startLevel(i); }
      return;
    }
    if (paused) { paused = false; return; }
    if (game.complete) { nextAfterComplete(); return; }
    if (game.failed) { startLevel(game.levelIndex); return; }
    const btn = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) {
      if (btn.id === 'hint') doHint();
      else if (btn.id === 'pause') paused = true;
      else if (btn.id === 'restart') startLevel(game.levelIndex);
      else if (btn.id === 'levels') screen = 'select';
      return;
    }
    if (hit) { cursor = { x: hit.x, y: hit.y }; doClick(hit.x, hit.y, hit.panel); }
  },
  onHover(p, hit) { hover = hit; },
  onKey(key) {
    unlockAudio();
    if (shot) return;
    if (key === 'm' || key === 'M') { toggleMute(); return; }
    if (screen === 'title') {
      if (key === 't' || key === 'T') mode = mode === 'timed' ? 'relaxed' : 'timed';
      else screen = 'select';
      return;
    }
    if (screen === 'select') {
      if (key === 't' || key === 'T') mode = mode === 'timed' ? 'relaxed' : 'timed';
      else if (/^[1-6]$/.test(key) && Number(key) <= progress.unlocked) startLevel(Number(key) - 1);
      else if (key === 'Enter') startLevel(Math.min(progress.unlocked, LEVELS.length) - 1);
      return;
    }
    const step = 26;
    if (key === 'ArrowLeft') cursor.x = Math.max(16, cursor.x - step);
    else if (key === 'ArrowRight') cursor.x = Math.min(PANEL.w - 16, cursor.x + step);
    else if (key === 'ArrowUp') cursor.y = Math.max(16, cursor.y - step);
    else if (key === 'ArrowDown') cursor.y = Math.min(PANEL.h - 16, cursor.y + step);
    else if (key === 'Enter' || key === ' ') {
      if (game.complete) nextAfterComplete();
      else if (game.failed) startLevel(game.levelIndex);
      else if (!paused) doClick(cursor.x, cursor.y, 'left');
    }
    else if (key === 'h' || key === 'H') doHint();
    else if (key === 'p' || key === 'P') paused = !paused;
    else if (key === 'r' || key === 'R') startLevel(game.levelIndex);
    else if (key === 'Escape') screen = 'select';
  },
});

function nextAfterComplete() {
  if (campaignDone(progress) || game.levelIndex >= LEVELS.length - 1) screen = 'select';
  else startLevel(game.levelIndex + 1);
}

// Deterministic screenshot states: real gameplay states reached through the
// same click/hint code a player uses, with the animation clock frozen.
function setupShot(name) {
  clock = 2.4;
  if (name === 'title') {
    screen = 'title';
    game = newGame(0, seed, 'relaxed');
    progress = { unlocked: 4, stars: [3, 2, 0, 0, 0, 0], best: [640, 560, 0, 0, 0, 0] };
    return;
  }
  if (name === 'hint') {
    startLevel(3);                       // Lotus Pool, 8 differences
    game.elapsed = 96;
    game.diffs.slice(0, 4).forEach((d) => doClick(d.x, d.y, 'right'));
    doHint();
    game.toast = 'Hint: watch the pulsing ring in both twins.';
    game.toastAt = game.elapsed;
    return;
  }
  if (name === 'complete') {
    startLevel(1);                       // Orchid Gallery, all 6 found
    game.elapsed = 74;
    game.diffs.forEach((d) => doClick(d.x, d.y, 'left'));
    return;
  }
  // cover: Cactus Wing mid-game — 3 found and ringed, 4 still hiding.
  startLevel(2);
  game.elapsed = 83;
  game.diffs.slice(0, 3).forEach((d) => doClick(d.x, d.y, 'left'));
  clickAt(game, 70, 520, 'left');        // one honest mistake on the record
  game.toast = 'Found: three so far. Four differences still hide in the Cactus Wing.';
  game.toastAt = game.elapsed;
}
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    clock += dt;
    if (screen === 'play' && !paused) {
      const wasFailed = game.failed;
      tick(game, dt);
      if (game.failed && !wasFailed) sfx.fail();
    }
  }
  drawStage(ctx);
  if (screen === 'title') {
    // Live twin panels behind the title card, dimmed.
    ctx.save(); ctx.globalAlpha = 0.5;
    drawPanel(ctx, game, game.left, PANEL.leftX, clock, { panel: 'left', caption: 'TWIN A' });
    drawPanel(ctx, game, game.right, PANEL.rightX, clock, { panel: 'right', caption: 'TWIN B' });
    ctx.restore();
    ctx.fillStyle = 'rgba(10,18,14,0.55)'; ctx.fillRect(0, 0, W, 430);
    ctx.fillRect(0, 430, W, H - 430);
    drawTitle(ctx, progress, mode);
  } else if (screen === 'select') {
    drawSelect(ctx, progress, mode);
  } else {
    const shake = clock < shakeUntil ? (shakeUntil - clock) / 0.35 : 0;
    drawHud(ctx, game, muted);
    const showCursor = !game.complete && !game.failed && !paused;
    drawPanel(ctx, game, game.left, PANEL.leftX, clock,
      { panel: 'left', caption: 'TWIN A', cursor: showCursor ? cursor : null, shake });
    drawPanel(ctx, game, game.right, PANEL.rightX, clock,
      { panel: 'right', caption: 'TWIN B', cursor: showCursor ? cursor : null, cursorAlpha: 0.35, shake });
    // "≠" badge in the gutter between the twins.
    ctx.beginPath(); ctx.arc(W / 2, PANEL.y + PANEL.h / 2, 27, 0, Math.PI * 2);
    ctx.fillStyle = '#f7ead2'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#c9a227'; ctx.stroke();
    ctx.fillStyle = '#24352a'; ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('≠', W / 2, PANEL.y + PANEL.h / 2 + 1);
    drawFooter(ctx, game);
    if (paused) drawOverlay(ctx, 'Paused', 'Press P or click to keep looking.');
    else if (game.complete) drawComplete(ctx, game, campaignDone(progress));
    else if (game.failed) drawOverlay(ctx, 'The Light Faded', 'Press Enter or click to try this wing again.');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
