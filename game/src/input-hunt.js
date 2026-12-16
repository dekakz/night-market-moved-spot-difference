// Input hunt: mouse clicks on either panel, a keyboard reticle (arrows + Enter, Tab swaps panel),
// hint/pause/loupe/mute keys, and canvas coordinate scaling for any window size.
import { PANEL_LEFT, PANEL_RIGHT } from './markers-and-hud.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (800 / rect.height),
  };
}

// Which panel (if any) a point is in, and the point in panel coordinates.
export function panelAt(point) {
  for (const [name, panel] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    const x = point.x - panel.x, y = point.y - panel.y;
    if (x >= 0 && x <= 608 && y >= 0 && y <= 600) return { name, panel, x, y };
  }
  return null;
}

export class KeyboardReticle {
  constructor() { this.panel = 'right'; this.x = 304; this.y = 300; this.visible = false; }
  move(dx, dy) {
    this.visible = true;
    this.x = Math.max(8, Math.min(600, this.x + dx));
    this.y = Math.max(8, Math.min(592, this.y + dy));
  }
  swapPanel() { this.panel = this.panel === 'right' ? 'left' : 'right'; this.visible = true; }
  draw(ctx, now) {
    if (!this.visible) return;
    const panel = this.panel === 'right' ? PANEL_RIGHT : PANEL_LEFT;
    const x = panel.x + this.x, y = panel.y + this.y;
    ctx.save();
    ctx.strokeStyle = '#7fe7d2'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]); ctx.lineDashOffset = -now * 30;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x - 42, y); ctx.lineTo(x - 34, y); ctx.moveTo(x + 34, y); ctx.lineTo(x + 42, y);
    ctx.moveTo(x, y - 42); ctx.lineTo(x, y - 34); ctx.moveTo(x, y + 34); ctx.lineTo(x, y + 42);
    ctx.stroke();
    ctx.restore();
  }
}

export function inRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
