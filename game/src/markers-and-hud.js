// Markers and HUD: numbered found rings on BOTH panels, the big "N LEFT" counter, progress pips,
// hearts, combo flame, score, timer bar + clock, hint button, mistake X and the message ribbon.
export const PANEL_LEFT = { x: 24, y: 104 };
export const PANEL_RIGHT = { x: 648, y: 104 };
export const HEADER_H = 96;
export const FOOTER_BUTTONS = [
  { id: 'hint', label: '💡 HINT (H)', x: 872, y: 724, w: 122, h: 34 },
  { id: 'loupe', label: '🔍 LOUPE (L)', x: 1006, y: 724, w: 132, h: 34 },
  { id: 'pause', label: '⏸ PAUSE (P)', x: 1150, y: 724, w: 122, h: 34 },
];

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function drawFoundRings(ctx, hunt, panel, now) {
  for (const d of hunt.differences) {
    if (!hunt.found.has(d.index)) continue;
    const x = panel.x + d.x, y = panel.y + d.y;
    const fresh = hunt.lastFind && hunt.lastFind.index === d.index ? Math.max(0, 1 - (now - hunt.lastFind.at) / 0.6) : 0;
    const R = 27 + fresh * 16;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, R - 4, 0, Math.PI * 2); ctx.stroke();
    // Number badge so the two panels' rings pair up at a glance.
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x + R * 0.72, y - R * 0.72, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(d.index + 1), x + R * 0.72, y - R * 0.72 + 1);
    ctx.restore();
  }
  // Golden hint pulse on the subtlest unfound detail.
  if (hunt.hintIndex !== null && now < hunt.hintUntil) {
    const d = hunt.differences[hunt.hintIndex];
    const x = panel.x + d.x, y = panel.y + d.y;
    const pulse = 34 + Math.sin(now * 7) * 9;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,61,0.95)'; ctx.lineWidth = 4.5;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -now * 40;
    ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd93d'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HINT', x, y - pulse - 10);
    ctx.restore();
  }
  // Mistake X flash.
  if (hunt.lastMistake && now - hunt.lastMistake.at < 0.55) {
    const { x, y } = hunt.lastMistake;
    ctx.save(); ctx.globalAlpha = 1 - (now - hunt.lastMistake.at) / 0.55;
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(panel.x + x - 15, panel.y + y - 15); ctx.lineTo(panel.x + x + 15, panel.y + y + 15);
    ctx.moveTo(panel.x + x + 15, panel.y + y - 15); ctx.lineTo(panel.x + x - 15, panel.y + y + 15);
    ctx.stroke(); ctx.restore();
  }
}

export function drawHud(ctx, hunt, now) {
  const W = 1280;
  // Header band.
  const g = ctx.createLinearGradient(0, 0, 0, HEADER_H);
  g.addColorStop(0, '#241243'); g.addColorStop(1, '#170b33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HEADER_H);
  ctx.fillStyle = '#ffb347'; ctx.fillRect(0, HEADER_H - 3, W, 3);

  ctx.textBaseline = 'middle';
  // Title block (left).
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd93d'; ctx.font = '900 20px Georgia, serif';
  ctx.fillText('THE NIGHT MARKET MOVED ONE STALL LEFT', 24, 27);
  ctx.fillStyle = '#e8dcc3'; ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`${hunt.scene.title} · ${hunt.mode.name} · night ${hunt.scene.index + 1} of 40`, 24, 55);
  // Progress pips: 16 lanterns that light as details are found.
  for (let i = 0; i < 16; i++) {
    const x = 32 + i * 24, y = 79;
    ctx.fillStyle = i < hunt.found.size ? '#ffd93d' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(x, y, 8, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    if (i < hunt.found.size) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x - 2, y - 3, 3, 4, 0, 0, Math.PI * 2); ctx.fill(); }
  }

  // THE big counter (centre): how many swapped details remain.
  const urgent = hunt.mode.timer && hunt.timeLeft < 30 && hunt.status === 'playing';
  ctx.textAlign = 'center';
  ctx.fillStyle = urgent && Math.floor(now * 2) % 2 ? '#ff4757' : '#ff5a4e';
  rr(ctx, W / 2 - 118, 10, 236, 76, 16); ctx.fill();
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3; rr(ctx, W / 2 - 118, 10, 236, 76, 16); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText(`${hunt.remaining} LEFT`, W / 2, 42);
  ctx.font = '800 15px system-ui, sans-serif'; ctx.fillStyle = '#ffe9c4';
  ctx.fillText(`of 16 swapped details · ${hunt.found.size} circled`, W / 2, 73);

  // Right cluster: clock + timer bar, hearts, combo, score, hint.
  const rx = W - 24;
  ctx.textAlign = 'right';
  ctx.fillStyle = urgent ? '#ff4757' : '#fff'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(hunt.mode.timer ? `⏱ ${formatClock(hunt.timeLeft)}` : '⏱ ∞ Zen', rx, 30);
  // Timer bar.
  const total = hunt.mode.blitzSeconds || hunt.scene.timeLimit;
  const frac = hunt.mode.timer ? Math.max(0, Math.min(1, hunt.timeLeft / total)) : 1;
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, rx - 340, 50, 340, 11, 6); ctx.fill();
  ctx.fillStyle = frac < 0.18 ? '#ff4757' : frac < 0.4 ? '#ffb347' : '#2ed573';
  if (frac > 0) { rr(ctx, rx - 340, 50, Math.max(11, 340 * frac), 11, 6); ctx.fill(); }
  // Hearts.
  ctx.font = '22px system-ui, sans-serif'; ctx.textAlign = 'left';
  const heartsShown = hunt.mode.id === 'zen' ? '♥ ∞' : '♥'.repeat(Math.max(0, hunt.hearts)) + '♡'.repeat(Math.max(0, hunt.mode.hearts - hunt.hearts));
  ctx.fillStyle = '#ff6b81'; ctx.fillText(heartsShown, rx - 340, 79);
  // Combo + score + hints.
  ctx.fillStyle = hunt.combo >= 3 ? '#ffd93d' : '#cbb8e8'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.font = '900 15px system-ui, sans-serif'; ctx.fillText(hunt.combo > 1 ? `🔥 COMBO ×${hunt.combo}` : 'COMBO ×1', rx - 272, 79);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'right';
  ctx.font = '900 16px system-ui, sans-serif'; ctx.fillText(`${hunt.score.toLocaleString()} pts`, rx - 62, 79);
  ctx.fillStyle = hunt.hintsLeft > 0 ? '#ffd93d' : '#8a7aa8';
  ctx.fillText(`💡×${hunt.hintsLeft}`, rx, 79);

  // Panel captions.
  ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(10,6,28,0.78)'; rr(ctx, PANEL_LEFT.x + 8, PANEL_LEFT.y + 8, 172, 25, 9); ctx.fill();
  ctx.font = '800 13.5px system-ui, sans-serif'; ctx.fillStyle = '#a8e063'; ctx.fillText('◀ BEFORE THE SHIFT', PANEL_LEFT.x + 18, PANEL_LEFT.y + 21);
  ctx.fillStyle = 'rgba(10,6,28,0.78)'; rr(ctx, PANEL_RIGHT.x + 424, PANEL_RIGHT.y + 8, 176, 25, 9); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.fillText('AFTER: ONE STALL LEFT ▶', PANEL_RIGHT.x + 432, PANEL_RIGHT.y + 21);

  // Footer message ribbon + controls.
  const fy = 716;
  ctx.fillStyle = '#170b33'; ctx.fillRect(0, fy, W, 84);
  ctx.fillStyle = '#ffb347'; ctx.fillRect(0, fy, W, 3);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff6d8'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(hunt.message, 24, fy + 27);
  for (const b of FOOTER_BUTTONS) {
    ctx.fillStyle = b.id === 'hint' && hunt.hintsLeft > 0 ? '#c0392b' : 'rgba(255,255,255,0.08)';
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 1.8; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 14.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#b9a8d9'; ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Click either panel to circle a swapped detail · H hint · L loupe · ←→↑↓ + Enter keyboard hunt · P pause · M mute · Esc map', 24, fy + 57);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd93d'; ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(`accuracy ${hunt.accuracy()}% · best combo ×${Math.max(1, hunt.bestCombo)}`, W - 24, fy + 57);
}

export function drawPanelFrames(ctx) {
  for (const p of [PANEL_LEFT, PANEL_RIGHT]) {
    ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
    rr(ctx, p.x - 3, p.y - 3, 614, 606, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.4;
    rr(ctx, p.x + 1, p.y + 1, 606, 598, 9); ctx.stroke();
  }
}
