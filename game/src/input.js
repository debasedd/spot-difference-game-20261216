// Glasshouse Twins — pointer + keyboard input, translated into panel space.

import { PANEL, W, H } from './config.js';

// Canvas is letterboxed to the window; map a client point back to the
// 1280x800 logical stage the renderer draws in.
export function stagePoint(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = r.left + (r.width - W * scale) / 2;
  const oy = r.top + (r.height - H * scale) / 2;
  return { x: (clientX - ox) / scale, y: (clientY - oy) / scale };
}

// Which twin (if any) a stage point falls in, and where inside it.
export function panelAt(p) {
  for (const [panel, x0] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
    if (p.x >= x0 && p.x <= x0 + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
      return { panel, x: p.x - x0, y: p.y - PANEL.y };
    }
  }
  return null;
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (e) => {
    const p = stagePoint(canvas, e.clientX, e.clientY);
    handlers.onTap(p, panelAt(p));
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = stagePoint(canvas, e.clientX, e.clientY);
    handlers.onHover(p, panelAt(p));
  });
  window.addEventListener('keydown', (e) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '];
    if (keys.includes(e.key)) e.preventDefault();
    handlers.onKey(e.key);
  });
}
