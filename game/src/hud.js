// Glasshouse Twins — HUD bar, footer controls and the menu / results screens.
// Everything is drawn on the same canvas; button rectangles are exported so
// main.js can hit-test taps against exactly what was painted.

import { W, H, LEVELS } from './config.js';
import { remaining, timeLeft, stars, totalStars } from './differences.js';

export const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 872, y: 716, w: 118, h: 46 },
  { id: 'pause', label: 'Pause (P)', x: 1002, y: 716, w: 118, h: 46 },
  { id: 'restart', label: 'Restart (R)', x: 1132, y: 716, w: 124, h: 46 },
  { id: 'levels', label: 'Wings', x: 24, y: 716, w: 104, h: 46 },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function drawStage(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#14231d'); g.addColorStop(1, '#0d1813');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // faint glasshouse ribs behind everything
  c.strokeStyle = 'rgba(190,230,200,0.07)'; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.arc(W / 2, H + 240, 420 + i * 120, Math.PI, 0); c.stroke();
  }
}

export function drawHud(c, game, muted) {
  c.textBaseline = 'middle';
  // Wing name, top-left.
  c.textAlign = 'left';
  c.fillStyle = '#ffe9a3'; c.font = 'bold 30px Georgia, serif';
  c.fillText(`${game.level.wing} · ${game.level.name}`, 36, 38);
  c.fillStyle = 'rgba(235,245,235,0.75)'; c.font = '17px Georgia, serif';
  c.fillText(game.mode === 'timed' ? 'Timed — beat the fading light' : 'Relaxed — take your time', 36, 70);

  // The counter the whole game hangs on: found / remain, big and central.
  const left = remaining(game);
  rr(c, 404, 14, 472, 76, 38);
  c.fillStyle = left === 0 ? '#1d5c34' : '#f7ead2'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#c9a227'; c.stroke();
  c.textAlign = 'center';
  c.fillStyle = left === 0 ? '#eaffef' : '#24352a';
  c.font = 'bold 37px Georgia, serif';
  c.fillText(`${game.foundCount} OF ${game.diffs.length} FOUND · ${left} REMAIN`, W / 2, 53);

  // Timer / score / mistakes / hints, top-right.
  c.textAlign = 'right';
  const clock = game.mode === 'timed' ? timeLeft(game) : game.elapsed;
  c.fillStyle = game.mode === 'timed' && clock < 20 ? '#ff8fa3' : '#ffffff';
  c.font = 'bold 34px Georgia, serif';
  c.fillText(fmt(clock), 1244, 38);
  c.fillStyle = 'rgba(235,245,235,0.85)'; c.font = '18px Georgia, serif';
  c.fillText(`Score ${game.score} · Mistakes ${game.mistakes} · Hints ${game.hintsLeft}${muted ? ' · Muted' : ''}`, 1244, 72);

  // Progress pips under the counter.
  game.diffs.forEach((d, i) => {
    const x = W / 2 + (i - (game.diffs.length - 1) / 2) * 30;
    c.beginPath(); c.arc(x, 102, 8, 0, Math.PI * 2);
    c.fillStyle = d.found ? '#2ee66b' : 'rgba(255,255,255,0.22)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,233,163,0.7)'; c.stroke();
  });
}

export function drawFooter(c, game) {
  c.textBaseline = 'middle';
  for (const b of BUTTONS) {
    rr(c, b.x, b.y, b.w, b.h, 23);
    c.fillStyle = b.id === 'hint' && game.hintsLeft === 0 ? 'rgba(90,100,95,0.55)' : 'rgba(247,234,210,0.14)';
    c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,233,163,0.65)'; c.stroke();
    c.fillStyle = '#f7ead2'; c.font = 'bold 18px Georgia, serif'; c.textAlign = 'center';
    c.fillText(b.id === 'hint' ? `Hint ×${game.hintsLeft} (H)` : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  c.textAlign = 'left'; c.fillStyle = 'rgba(235,245,235,0.88)'; c.font = '19px Georgia, serif';
  const msg = game.toast && game.elapsed - game.toastAt < 6
    ? game.toast
    : 'Click a difference in either twin. Arrows + Enter work too.';
  c.fillText(msg, 148, 740);
}

function starRow(c, cx, cy, n, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    c.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + p * Math.PI / 5;
      const r = p % 2 ? size * 0.45 : size;
      const px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      p ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    c.fillStyle = i < n ? '#ffd23f' : 'rgba(255,255,255,0.16)'; c.fill();
    c.lineWidth = 2.4; c.strokeStyle = i < n ? '#c9a227' : 'rgba(255,255,255,0.3)'; c.stroke();
  }
}

export function drawTitle(c, progress, mode) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9a3'; c.font = 'bold 92px Georgia, serif';
  c.fillText('Glasshouse Twins', W / 2, 150);
  c.fillStyle = 'rgba(235,245,235,0.92)'; c.font = 'italic 27px Georgia, serif';
  c.fillText('Two pictures of the same glasshouse wing — except a few things have wandered.', W / 2, 218);
  c.font = '22px Georgia, serif'; c.fillStyle = 'rgba(235,245,235,0.85)';
  const lines = [
    'Click each difference in either twin. Green rings mark what you found;',
    'the counter always tells you how many remain. Wrong clicks cost 25 points.',
    'Six wings to clear, 5 to 10 differences each. H = hint · P = pause · R = restart · M = mute.',
    'Keyboard: arrow keys move the ring, Enter clicks.',
  ];
  lines.forEach((s, i) => c.fillText(s, W / 2, 470 + i * 36));
  rr(c, W / 2 - 190, 640, 380, 64, 32);
  c.fillStyle = '#2ee66b'; c.fill();
  c.fillStyle = '#10331c'; c.font = 'bold 30px Georgia, serif';
  c.fillText('Choose a wing  →', W / 2, 673);
  c.fillStyle = 'rgba(255,233,163,0.9)'; c.font = '20px Georgia, serif';
  c.fillText(`Mode: ${mode === 'timed' ? 'TIMED' : 'RELAXED'}  (press T to switch)   ·   Stars so far: ${totalStars(progress)} / 18`, W / 2, 745);
}

export const CARD = { x: 116, y: 210, w: 330, h: 196, gapX: 29, gapY: 34 };
export function cardAt(p) {
  for (let i = 0; i < LEVELS.length; i++) {
    const x = CARD.x + (i % 3) * (CARD.w + CARD.gapX);
    const y = CARD.y + Math.floor(i / 3) * (CARD.h + CARD.gapY);
    if (p.x >= x && p.x <= x + CARD.w && p.y >= y && p.y <= y + CARD.h) return i;
  }
  return -1;
}

export function drawSelect(c, progress, mode) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9a3'; c.font = 'bold 58px Georgia, serif';
  c.fillText('Choose a Wing', W / 2, 92);
  c.fillStyle = 'rgba(235,245,235,0.85)'; c.font = 'italic 22px Georgia, serif';
  c.fillText(`${mode === 'timed' ? 'Timed' : 'Relaxed'} mode (T to switch) · ${totalStars(progress)} of 18 stars · wings unlock in order`, W / 2, 142);
  LEVELS.forEach((lv, i) => {
    const x = CARD.x + (i % 3) * (CARD.w + CARD.gapX);
    const y = CARD.y + Math.floor(i / 3) * (CARD.h + CARD.gapY);
    const locked = i >= progress.unlocked;
    const g = c.createLinearGradient(x, y, x, y + CARD.h);
    g.addColorStop(0, lv.sky[1]); g.addColorStop(1, lv.sky[0]);
    rr(c, x, y, CARD.w, CARD.h, 20);
    c.fillStyle = locked ? 'rgba(70,80,75,0.55)' : g; c.fill();
    c.lineWidth = 3; c.strokeStyle = locked ? 'rgba(255,255,255,0.25)' : lv.accent; c.stroke();
    c.fillStyle = locked ? 'rgba(255,255,255,0.55)' : '#ffffff';
    c.font = 'bold 17px Georgia, serif'; c.fillText(lv.wing.toUpperCase(), x + CARD.w / 2, y + 34);
    c.font = 'bold 31px Georgia, serif'; c.fillText(lv.name, x + CARD.w / 2, y + 70);
    c.font = '19px Georgia, serif'; c.fillStyle = 'rgba(255,255,255,0.88)';
    c.fillText(locked ? 'Locked — clear the wing before' : `${lv.diffs} differences · par ${fmt(lv.par)}`, x + CARD.w / 2, y + 106);
    if (!locked) starRow(c, x + CARD.w / 2, y + 148, progress.stars[i] || 0, 17);
    if (progress.best[i]) {
      c.font = '16px Georgia, serif'; c.fillStyle = 'rgba(255,233,163,0.95)';
      c.fillText(`Best ${progress.best[i]}`, x + CARD.w / 2, y + 178);
    }
  });
}

export function drawComplete(c, game, campaign) {
  c.fillStyle = 'rgba(10,18,14,0.62)'; c.fillRect(0, 0, W, H);
  rr(c, 340, 196, 600, 408, 28);
  c.fillStyle = '#f7ead2'; c.fill();
  c.lineWidth = 4; c.strokeStyle = '#c9a227'; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#24352a'; c.font = 'bold 46px Georgia, serif';
  c.fillText(campaign ? 'The Whole Glasshouse Matches!' : `${game.level.name} Complete`, W / 2, 262);
  starRow(c, W / 2, 336, stars(game), 36);
  c.font = '23px Georgia, serif'; c.fillStyle = '#40513f';
  c.fillText(`${game.diffs.length} of ${game.diffs.length} found · 0 remain`, W / 2, 404);
  c.fillText(`Time ${fmt(game.elapsed)} · Mistakes ${game.mistakes} · Hints used ${game.hintsUsed}`, W / 2, 442);
  c.font = 'bold 30px Georgia, serif'; c.fillStyle = '#1d5c34';
  c.fillText(`Score ${game.score}`, W / 2, 490);
  c.font = '20px Georgia, serif'; c.fillStyle = '#6b5138';
  c.fillText(campaign ? 'Press Enter for the wing list — replay for three stars everywhere.'
    : 'Press Enter for the next wing · R to replay · Esc for wings', W / 2, 552);
}

export function drawOverlay(c, title, sub) {
  c.fillStyle = 'rgba(10,18,14,0.66)'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9a3'; c.font = 'bold 64px Georgia, serif';
  c.fillText(title, W / 2, 360);
  c.fillStyle = 'rgba(235,245,235,0.9)'; c.font = '24px Georgia, serif';
  c.fillText(sub, W / 2, 430);
}
