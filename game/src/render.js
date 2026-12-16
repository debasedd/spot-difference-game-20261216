// Glasshouse Twins — all canvas painting: the glasshouse backdrop, the little
// objects that fill each twin, and the rings that mark what has been found.

import { PANEL } from './config.js';

const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, rot, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, w, col) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
}
function leaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  c.fillStyle = col; c.fill();
  line(c, 2, 0, len - 3, 0, 1.6, 'rgba(0,0,0,0.18)');
  c.restore();
}
function flowerHead(c, x, y, r, petal, centre, dotted) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.58, r * 0.4, a, petal);
  }
  circ(c, x, y, r * 0.42, centre);
  if (dotted) for (let i = 0; i < 5; i++) circ(c, x + Math.cos(i * 2.4) * r * 0.2, y + Math.sin(i * 2.4) * r * 0.2, 1.8, '#5b3a1e');
}

// One object, drawn around its centre at unit scale (roughly 44px across).
export function drawItem(c, it, t) {
  c.save();
  c.translate(it.x, it.y);
  c.scale((it.flip ? -1 : 1) * it.s, it.s);
  c.rotate(it.tilt);
  const bob = ['butterfly', 'bee', 'bird'].includes(it.kind) ? Math.sin(t * 2.4 + it.id) * 2.5 : 0;
  c.translate(0, bob);
  // soft ground shadow for things that sit
  if (!['butterfly', 'bee', 'bird', 'clock', 'palm', 'lantern'].includes(it.kind)) {
    ell(c, 0, 21, 19, 5, 0, 'rgba(20,30,20,0.20)');
  }
  switch (it.kind) {
    case 'pot': {
      for (let i = -2; i <= 2; i++) leaf(c, 0, -4, 26, -Math.PI / 2 + i * 0.42, it.leaf);
      c.beginPath(); c.moveTo(-15, 2); c.lineTo(15, 2); c.lineTo(11, 22); c.lineTo(-11, 22); c.closePath();
      c.fillStyle = it.pot; c.fill();
      rr(c, -17, -3, 34, 8, 3); c.fillStyle = it.pot; c.fill();
      if (it.detail) { line(c, -13, 12, 13, 12, 3.4, '#ffe9a3'); line(c, -12, 17, 12, 17, 2.4, '#ffe9a3'); }
      break;
    }
    case 'flower': {
      line(c, 0, 22, 0, -2, 3.4, it.leaf);
      leaf(c, 0, 12, 17, -0.5, it.leaf); leaf(c, 0, 16, 15, Math.PI + 0.6, it.leaf);
      flowerHead(c, 0, -12, 13, it.bloom, '#ffcf4d', it.detail);
      break;
    }
    case 'fern': {
      for (let i = -3; i <= 3; i++) {
        const a = -Math.PI / 2 + i * 0.34;
        for (let j = 1; j <= 4; j++) {
          const d = j * 7;
          leaf(c, Math.cos(a) * d, 18 + Math.sin(a) * d, 15 - j * 2, a + (j % 2 ? 0.7 : -0.7), it.leaf);
        }
      }
      break;
    }
    case 'palm': {
      line(c, 0, 26, 2, -6, 6, '#7a5230');
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.08 + i * 0.14);
        c.beginPath(); c.moveTo(2, -8);
        c.quadraticCurveTo(Math.cos(a) * 34, -8 - Math.sin(a) * 30, Math.cos(a) * 52, -8 - Math.sin(a) * 22 + 16);
        c.lineWidth = 5; c.strokeStyle = it.leaf; c.lineCap = 'round'; c.stroke();
      }
      circ(c, -4, -4, 5, '#8a5a2b'); circ(c, 7, -3, 5, '#8a5a2b');
      break;
    }
    case 'lantern': {
      line(c, 0, -26, 0, -14, 2.4, '#3a2c1c');
      if (it.detail) { const g = c.createRadialGradient(0, 0, 2, 0, 0, 34);
        g.addColorStop(0, 'rgba(255,214,120,0.75)'); g.addColorStop(1, 'rgba(255,214,120,0)');
        circ(c, 0, 0, 34, g); }
      rr(c, -11, -15, 22, 30, 6); c.fillStyle = it.detail ? '#ffd97d' : '#9aa5a8'; c.fill();
      c.lineWidth = 3; c.strokeStyle = '#3a2c1c'; c.stroke();
      line(c, 0, -15, 0, 15, 2, '#3a2c1c'); line(c, -11, 0, 11, 0, 2, '#3a2c1c');
      rr(c, -14, -20, 28, 7, 3); c.fillStyle = '#3a2c1c'; c.fill();
      break;
    }
    case 'butterfly': {
      const flap = 0.55 + Math.abs(Math.sin(t * 6 + it.id)) * 0.45;
      ell(c, -11 * flap, -7, 12, 8, -0.6, it.bloom); ell(c, 11 * flap, -7, 12, 8, 0.6, it.bloom);
      ell(c, -9 * flap, 6, 9, 6.5, 0.5, it.bloom); ell(c, 9 * flap, 6, 9, 6.5, -0.5, it.bloom);
      if (it.detail) { circ(c, -12, -8, 3, '#fff'); circ(c, 12, -8, 3, '#fff'); circ(c, -8, 6, 2.2, '#fff'); circ(c, 8, 6, 2.2, '#fff'); }
      ell(c, 0, 0, 3.4, 12, 0, '#33241a');
      line(c, 0, -11, -7, -19, 1.8, '#33241a'); line(c, 0, -11, 7, -19, 1.8, '#33241a');
      break;
    }
    case 'bee': {
      ell(c, -6, -11, 9, 5, -0.5, 'rgba(230,245,255,0.85)'); ell(c, 7, -11, 9, 5, 0.5, 'rgba(230,245,255,0.85)');
      ell(c, 0, 0, 15, 11, 0, '#ffcf4d');
      c.save(); c.beginPath(); c.ellipse(0, 0, 15, 11, 0, 0, TAU); c.clip();
      if (it.detail) { rr(c, -8, -12, 5, 24, 2); c.fillStyle = '#33241a'; c.fill(); rr(c, 2, -12, 5, 24, 2); c.fill(); }
      c.restore();
      circ(c, 13, -2, 2.2, '#33241a');
      break;
    }
    case 'bird': {
      ell(c, 0, 2, 15, 11, -0.25, it.bloom);
      circ(c, 12, -8, 8.5, it.bloom);
      ell(c, -3, 1, 10, 6, -0.5, 'rgba(0,0,0,0.20)');
      c.beginPath(); c.moveTo(19, -9); c.lineTo(28, -6); c.lineTo(19, -3); c.closePath();
      c.fillStyle = '#ff9f1c'; c.fill();
      circ(c, 14, -10, 2.2, '#1c1c1c');
      line(c, -13, 4, -24, 10, 4.5, it.bloom); line(c, -13, 0, -25, 1, 4, it.bloom);
      line(c, 2, 12, 2, 19, 2, '#7a5230'); line(c, 8, 11, 9, 19, 2, '#7a5230');
      break;
    }
    case 'clock': {
      circ(c, 0, 0, 21, '#f7ead2');
      c.lineWidth = 4.5; c.strokeStyle = '#5b3a1e'; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU;
        line(c, Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 19, Math.sin(a) * 19, 2, '#5b3a1e'); }
      const ha = it.detail ? -0.6 : 2.2, ma = it.detail ? 0.9 : -2.4;
      line(c, 0, 0, Math.cos(ha) * 10, Math.sin(ha) * 10, 3.6, '#33241a');
      line(c, 0, 0, Math.cos(ma) * 15, Math.sin(ma) * 15, 2.6, '#33241a');
      circ(c, 0, 0, 2.6, '#b56545');
      break;
    }
    case 'sign': {
      line(c, 0, 6, 0, 23, 4, '#6b4a2f');
      rr(c, -19, -16, 38, 24, 4); c.fillStyle = '#f7ead2'; c.fill();
      c.lineWidth = 2.6; c.strokeStyle = '#6b4a2f'; c.stroke();
      c.fillStyle = '#4a3421'; c.font = 'bold 17px Georgia, serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(it.detail ? 'A' : 'B', 0, -7);
      line(c, -12, 2, 12, 2, 2, '#9a7b55');
      break;
    }
    case 'mushroom': {
      rr(c, -5, 2, 10, 17, 4); c.fillStyle = '#f4ead8'; c.fill();
      c.beginPath(); c.arc(0, 4, 18, Math.PI, 0); c.closePath(); c.fillStyle = it.bloom; c.fill();
      if (it.detail) { circ(c, -8, -6, 3.4, '#fff'); circ(c, 5, -11, 2.8, '#fff'); circ(c, 10, -3, 2.4, '#fff'); }
      rr(c, 11, 10, 7, 11, 3); c.fillStyle = '#f4ead8'; c.fill();
      c.beginPath(); c.arc(14.5, 11, 10, Math.PI, 0); c.closePath(); c.fillStyle = it.bloom; c.fill();
      break;
    }
    case 'cactus': {
      rr(c, -9, -24, 18, 40, 9); c.fillStyle = it.leaf; c.fill();
      rr(c, -21, -12, 10, 20, 5); c.fill(); rr(c, 11, -18, 10, 24, 5); c.fill();
      line(c, -21, 4, -9, 4, 8, it.leaf); line(c, 21, 2, 9, 2, 8, it.leaf);
      for (let i = 0; i < 7; i++) circ(c, -5 + (i % 3) * 5, -18 + i * 5, 1.5, 'rgba(255,255,255,0.8)');
      if (it.detail) flowerHead(c, 0, -27, 8, it.bloom, '#ffcf4d', false);
      rr(c, -14, 14, 28, 9, 3); c.fillStyle = it.pot; c.fill();
      break;
    }
    case 'orchid': {
      line(c, 0, 22, 3, -14, 3, it.leaf);
      leaf(c, 0, 18, 22, -0.35, it.leaf); leaf(c, 0, 20, 20, Math.PI + 0.4, it.leaf);
      flowerHead(c, 4, -16, 11, it.bloom, '#7b2d8b', false);
      flowerHead(c, -7, -4, 8.5, it.bloom, '#7b2d8b', false);
      flowerHead(c, 11, -3, 7.5, it.bloom, '#7b2d8b', false);
      break;
    }
    case 'lily': {
      c.beginPath(); c.moveTo(0, 0);
      c.arc(0, 0, 21, 0.5, TAU - 0.5); c.closePath(); c.fillStyle = it.leaf; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,0.15)';
      for (let i = 0; i < 5; i++) { const a = 0.9 + i * 1.15; line(c, 0, 0, Math.cos(a) * 18, Math.sin(a) * 18, 1.6, 'rgba(255,255,255,0.35)'); }
      if (it.detail) flowerHead(c, 6, -8, 9, it.bloom, '#ffcf4d', false);
      break;
    }
    case 'herb': {
      for (let i = -2; i <= 2; i++) {
        line(c, 0, 21, i * 7, -8 - Math.abs(2 - Math.abs(i)) * 5, 2.6, it.leaf);
        leaf(c, i * 7, -10 - Math.abs(2 - Math.abs(i)) * 5, 13, -Math.PI / 2 + i * 0.3, it.leaf);
        leaf(c, i * 4, 4, 11, i * 0.5 - 0.4, it.leaf);
      }
      rr(c, -8, 14, 16, 7, 3); c.fillStyle = '#c9a227'; c.fill();
      break;
    }
    case 'jar': {
      rr(c, -13, -12, 26, 34, 7); c.fillStyle = 'rgba(205,235,240,0.75)'; c.fill();
      c.lineWidth = 2.6; c.strokeStyle = 'rgba(70,90,95,0.8)'; c.stroke();
      ell(c, 0, 13, 10, 8, 0, it.pot);
      for (let i = 0; i < 6; i++) circ(c, -7 + (i % 3) * 7, 8 + Math.floor(i / 3) * 8, 2.6, '#5b3a1e');
      if (it.detail) { rr(c, -14, -18, 28, 8, 3); c.fillStyle = '#b56545'; c.fill(); }
      line(c, -8, -6, -8, 12, 3, 'rgba(255,255,255,0.65)');
      break;
    }
    case 'can': {
      rr(c, -14, -6, 28, 26, 6); c.fillStyle = it.pot; c.fill();
      line(c, -13, 2, -26, -12, 6, it.pot);
      circ(c, -27, -13, 6, it.pot);
      c.beginPath(); c.arc(4, -8, 12, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = it.pot; c.stroke();
      if (it.detail) flowerHead(c, 0, 7, 7, '#ffffff', '#ffcf4d', false);
      break;
    }
    case 'book': {
      rr(c, -14, -19, 28, 38, 3); c.fillStyle = it.pot; c.fill();
      rr(c, -10, -15, 20, 30, 2); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
      leaf(c, -6, 2, 14, -0.9, '#f7ead2');
      if (it.detail) { line(c, -8, 10, 8, 10, 2.4, '#ffe9a3'); line(c, -8, 14, 5, 14, 2.4, '#ffe9a3'); }
      line(c, -14, -19, -14, 19, 3, 'rgba(0,0,0,0.25)');
      break;
    }
    case 'teapot': {
      ell(c, 0, 6, 18, 14, 0, it.pot);
      c.beginPath(); c.moveTo(15, 0); c.lineTo(27, -9); c.lineTo(18, 8); c.closePath(); c.fillStyle = it.pot; c.fill();
      c.beginPath(); c.arc(-17, 4, 9, Math.PI * 0.5, Math.PI * 1.5); c.lineWidth = 4.5; c.strokeStyle = it.pot; c.stroke();
      rr(c, -8, -11, 16, 6, 3); c.fillStyle = it.pot; c.fill();
      circ(c, 0, -13, 4, '#ffcf4d');
      flowerHead(c, 0, 7, 6.5, '#ffffff', '#ffcf4d', false);
      break;
    }
    case 'key': {
      c.beginPath(); c.arc(-11, 0, 10, 0, TAU); c.lineWidth = 5; c.strokeStyle = '#c9a227'; c.stroke();
      line(c, -2, 0, 22, 0, 5.5, '#c9a227');
      line(c, 15, 0, 15, 9, 5, '#c9a227'); line(c, 22, 0, 22, 12, 5, '#c9a227');
      circ(c, -11, 0, 3, '#8a6d14');
      break;
    }
    default: circ(c, 0, 0, 14, it.bloom);
  }
  c.restore();
}

// The room behind the objects: sky through glass panes, arches or a dome,
// shelves, a tiled floor (or the lotus pool), hanging vines.
export function drawBackdrop(c, level, t) {
  const g = c.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, level.sky[0]); g.addColorStop(0.55, level.sky[1]); g.addColorStop(1, level.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, PANEL.w, PANEL.h);

  if (level.backdrop === 'dome') {
    for (let i = 0; i < 70; i++) {
      const x = (i * 137) % PANEL.w, y = (i * 89) % 330;
      circ(c, x, y, 1 + (i % 3) * 0.7, `rgba(255,255,255,${0.35 + (i % 5) * 0.13})`);
    }
    circ(c, 452, 84, 30, '#f7ead2'); circ(c, 440, 76, 26, level.sky[0]);
  } else if (level.backdrop === 'sun') {
    const sg = c.createRadialGradient(452, 92, 6, 452, 92, 110);
    sg.addColorStop(0, 'rgba(255,240,190,0.95)'); sg.addColorStop(0.35, 'rgba(255,205,110,0.55)');
    sg.addColorStop(1, 'rgba(255,205,110,0)');
    circ(c, 452, 92, 110, sg); circ(c, 452, 92, 34, '#ffe9a3');
  } else {
    circ(c, 452, 84, 27, 'rgba(255,240,205,0.9)');
    ell(c, 130, 84, 62, 17, 0, 'rgba(255,255,255,0.35)');
    ell(c, 330, 58, 48, 13, 0, 'rgba(255,255,255,0.28)');
  }

  // Glass panes: mullions and one big arch per panel.
  c.strokeStyle = 'rgba(240,250,255,0.35)'; c.lineWidth = 3;
  for (let x = 70; x < PANEL.w; x += 70) line(c, x, 0, x, 400, 2.4, 'rgba(240,250,255,0.22)');
  for (let y = 66; y < 400; y += 66) line(c, 0, y, PANEL.w, y, 2.4, 'rgba(240,250,255,0.18)');
  c.beginPath(); c.arc(280, 400, 252, Math.PI, 0);
  c.lineWidth = 7; c.strokeStyle = 'rgba(245,252,255,0.5)'; c.stroke();
  c.beginPath(); c.arc(280, 400, 196, Math.PI, 0);
  c.lineWidth = 4; c.strokeStyle = 'rgba(245,252,255,0.32)'; c.stroke();
  c.fillStyle = level.glass; c.fillRect(0, 0, PANEL.w, 400);

  // Distant hedge silhouette so the room has depth.
  c.fillStyle = 'rgba(24,48,36,0.42)';
  c.beginPath(); c.moveTo(0, 402);
  for (let x = 0; x <= PANEL.w; x += 28) c.quadraticCurveTo(x + 14, 356 + ((x * 7) % 23), x + 28, 402);
  c.lineTo(PANEL.w, 402); c.closePath(); c.fill();

  // Floor (or pool) with perspective tiles / ripples.
  c.fillStyle = level.floor; c.fillRect(0, 400, PANEL.w, 160);
  if (level.backdrop === 'pool') {
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.ellipse(70 + (i % 3) * 200, 428 + Math.floor(i / 3) * 48, 74, 13, 0, 0, TAU);
      c.lineWidth = 2.4; c.strokeStyle = 'rgba(220,250,245,0.4)'; c.stroke();
    }
  } else {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2) { c.fillStyle = level.floorAlt; c.fillRect(col * 70, 400 + row * 40, 70, 40); }
      }
    }
    c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 2;
    for (let y = 400; y <= 560; y += 40) line(c, 0, y, PANEL.w, y, 2, 'rgba(0,0,0,0.16)');
  }

  // Shelf planks the middle rows sit on.
  c.fillStyle = level.shelf;
  for (const y of [196, 258, 320, 382, 444]) { rr(c, 14, y, PANEL.w - 28, 9, 4); c.fill(); }

  // Hanging vines from the top corners, swaying a touch.
  for (const vx of [26, 534, 120, 440]) {
    const sway = Math.sin(t * 0.9 + vx) * 4;
    c.beginPath(); c.moveTo(vx, 0);
    c.quadraticCurveTo(vx + sway, 70, vx + sway * 1.6, 138);
    c.lineWidth = 3.4; c.strokeStyle = level.leaf[2]; c.stroke();
    for (let i = 1; i <= 5; i++) leaf(c, vx + sway * i * 0.3, i * 27, 17, i % 2 ? 0.5 : Math.PI - 0.5, level.leaf[i % 4]);
  }
}

// One full twin: backdrop, objects back-to-front, found rings, hint pulse,
// the red X of a wrong click, and the keyboard crosshair mirror.
export function drawPanel(c, game, items, originX, t, opts = {}) {
  c.save();
  rr(c, originX, PANEL.y, PANEL.w, PANEL.h, 18);
  c.clip();
  c.translate(originX, PANEL.y);
  if (opts.shake) c.translate(Math.sin(t * 70) * 4 * opts.shake, 0);
  drawBackdrop(c, game.level, t);
  for (const it of [...items].sort((a, b) => a.y - b.y)) drawItem(c, it, t);

  for (const d of game.diffs) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(t * 3.2 + d.id) * 0.05;
    c.beginPath(); c.arc(d.x, d.y, 34 * pulse, 0, TAU);
    c.lineWidth = 5; c.strokeStyle = '#2ee66b'; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, 40 * pulse, 0, TAU);
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    circ(c, d.x + 27, d.y - 27, 11, '#2ee66b');
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(d.x + 21.5, d.y - 27); c.lineTo(d.x + 25.5, d.y - 22.5);
    c.lineTo(d.x + 33, d.y - 32); c.stroke();
  }

  if (game.hintId >= 0) {
    const d = game.diffs[game.hintId];
    const r = 30 + (Math.sin(t * 5) * 0.5 + 0.5) * 26;
    c.beginPath(); c.arc(d.x, d.y, r, 0, TAU);
    c.lineWidth = 4.5; c.setLineDash([10, 8]); c.strokeStyle = '#ffe600'; c.stroke();
    c.setLineDash([]);
    circ(c, d.x, d.y, 4, '#ffe600');
  }

  const w = game.lastWrong;
  if (w && game.elapsed - w.at < 0.9 && opts.panel === w.panel) {
    const a = 1 - (game.elapsed - w.at) / 0.9;
    c.globalAlpha = a;
    line(c, w.x - 15, w.y - 15, w.x + 15, w.y + 15, 7, '#ff3355');
    line(c, w.x + 15, w.y - 15, w.x - 15, w.y + 15, 7, '#ff3355');
    c.globalAlpha = 1;
  }

  if (opts.cursor) {
    const { x, y } = opts.cursor;
    c.globalAlpha = opts.cursorAlpha ?? 1;
    c.beginPath(); c.arc(x, y, 24, 0, TAU);
    c.lineWidth = 3; c.setLineDash([7, 6]); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke();
    c.setLineDash([]);
    line(c, x - 32, y, x - 14, y, 3, '#fff'); line(c, x + 14, y, x + 32, y, 3, '#fff');
    line(c, x, y - 32, x, y - 14, 3, '#fff'); line(c, x, y + 14, x, y + 32, 3, '#fff');
    c.globalAlpha = 1;
  }
  c.restore();

  // Frame + caption tag.
  rr(c, originX, PANEL.y, PANEL.w, PANEL.h, 18);
  c.lineWidth = 5; c.strokeStyle = 'rgba(255,233,163,0.85)'; c.stroke();
  rr(c, originX + 16, PANEL.y + 14, 118, 34, 17);
  c.fillStyle = 'rgba(16,26,22,0.72)'; c.fill();
  c.fillStyle = '#ffe9a3'; c.font = 'bold 19px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(opts.caption || '', originX + 75, PANEL.y + 32);
}
