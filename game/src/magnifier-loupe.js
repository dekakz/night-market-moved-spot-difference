// Magnifier loupe: a brass-rimmed 2x lens that follows the mouse over either panel, re-painting
// the cached panel image scaled inside the lens so tiny swaps can be studied up close.
export function drawLoupe(ctx, panelImage, panel, mouse, zoom = 2.1, radius = 104) {
  const { x, y } = mouse;
  const px = x - panel.x, py = y - panel.y;
  if (px < 0 || py < 0 || px > 608 || py > 600) return false;
  ctx.save();
  // Handle.
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + radius * 0.68, y + radius * 0.68); ctx.lineTo(x + radius * 1.28, y + radius * 1.28); ctx.stroke();
  ctx.strokeStyle = '#a8742c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + radius * 0.68, y + radius * 0.68); ctx.lineTo(x + radius * 1.28, y + radius * 1.28); ctx.stroke();
  // Lens contents: the panel image, zoomed about the cursor point.
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#170b33'; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.drawImage(panelImage, px - radius / zoom, py - radius / zoom, (radius * 2) / zoom, (radius * 2) / zoom,
    x - radius, y - radius, radius * 2, radius * 2);
  // Glass sheen.
  const sheen = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  // Brass rim + crosshair.
  ctx.save();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, radius + 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, radius + 7, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,61,0.85)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 16, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 16, y);
  ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 5); ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 16);
  ctx.stroke();
  ctx.restore();
  return true;
}
