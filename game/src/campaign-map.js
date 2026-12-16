// Campaign map: the whole market from above — 8 districts x 5 nights as lantern nodes strung
// along a winding street, stars earned, locks on unreached nights, and the 4 mode gates.
import { DISTRICTS, MODES, ALL_SCENES } from './scene-catalogue.js';
import { totalStars } from './storage-progress.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export const MAP_NODES = [];
for (let d = 0; d < 8; d++) {
  for (let n = 0; n < 5; n++) {
    MAP_NODES.push({ scene: d * 5 + n, x: 262 + n * 198 + (d % 2 ? 26 : -8), y: 196 + d * 62 });
  }
}
export const MODE_BUTTONS = MODES.map((m, i) => ({ mode: m, x: 70 + i * 292, y: 706, w: 272, h: 66 }));

export function drawCampaignMap(ctx, progress, selectedMode, now, hoverScene = -1) {
  const W = 1280, H = 800;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1145'); g.addColorStop(0.6, '#2a1650'); g.addColorStop(1, '#170b33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Stars + moon.
  for (let i = 0; i < 160; i++) {
    const x = (i * 173) % W, y = (i * 97) % 640;
    ctx.globalAlpha = 0.3 + ((i * 37) % 60) / 100; ctx.fillStyle = '#fff8e1';
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const mg = ctx.createRadialGradient(1170, 74, 4, 1170, 74, 90);
  mg.addColorStop(0, 'rgba(249,231,178,0.8)'); mg.addColorStop(1, 'rgba(249,231,178,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1170, 74, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf3c9'; ctx.beginPath(); ctx.arc(1170, 74, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241243'; ctx.beginPath(); ctx.arc(1190, 64, 30, 0, Math.PI * 2); ctx.fill();

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd93d'; ctx.font = '900 40px Georgia, serif';
  ctx.fillText('THE NIGHT MARKET MOVED ONE STALL LEFT', W / 2, 48);
  ctx.fillStyle = '#f2e3c3'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Every night the market shifts one stall left — and 16 small things end up wrong. Catch all 640 in 40 nights.', W / 2, 86);
  ctx.fillStyle = '#ffb347'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`★ ${totalStars(progress)} of 120 stars · ${Object.keys(progress.stars).length} of 40 nights cleared · ${progress.achievements.length} of 12 honours`, W / 2, 116);

  // District rows: name plate, street line, 5 lantern nodes.
  DISTRICTS.forEach((district, d) => {
    const y = 196 + d * 62;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; rr(ctx, 34, y - 27, W - 68, 54, 14); ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = district.glow; ctx.font = '900 18px Georgia, serif';
    ctx.fillText(district.name, 50, y - 8);
    ctx.fillStyle = '#b9a8d9'; ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillText(district.tag, 50, y + 13);
    // String the nodes.
    ctx.strokeStyle = 'rgba(255,217,61,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
    ctx.beginPath();
    MAP_NODES.filter(n => Math.floor(n.scene / 5) === d).forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y));
    ctx.stroke(); ctx.setLineDash([]);
  });

  for (const node of MAP_NODES) {
    const scene = ALL_SCENES[node.scene];
    const stars = progress.stars[String(node.scene)] || 0;
    const unlocked = node.scene < progress.unlocked || selectedMode !== 'campaign';
    const isNext = node.scene === progress.unlocked - 1 && stars === 0;
    const pulse = isNext ? 1 + Math.sin(now * 4) * 0.08 : 1;
    const R = (node.scene === hoverScene ? 27 : 23) * pulse;
    const colour = DISTRICTS[scene.district].glow;
    if (unlocked) {
      const lg = ctx.createRadialGradient(node.x, node.y, 2, node.x, node.y, R * 2.2);
      lg.addColorStop(0, colour); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalAlpha = stars ? 0.75 : 0.45; ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(node.x, node.y, R * 2.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = unlocked ? (stars ? '#ffb347' : '#3a2a6b') : '#241a45';
    ctx.beginPath(); ctx.ellipse(node.x, node.y, R * 0.88, R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = unlocked ? '#ffd93d' : '#4a3a75'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,20,10,0.4)'; ctx.lineWidth = 1.2;
    for (const f of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(node.x, node.y, Math.abs(f) * R + 1, R, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#7a2d1a'; ctx.fillRect(node.x - 9, node.y - R - 4, 18, 5);
    ctx.textAlign = 'center';
    if (unlocked) {
      ctx.fillStyle = stars ? '#5a2d00' : '#fff6d8'; ctx.font = '900 17px system-ui, sans-serif';
      ctx.fillText(String(node.scene + 1), node.x, node.y + 1);
      ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#ffd93d';
      ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), node.x, node.y + R + 13);
    } else {
      ctx.fillStyle = '#8a7aa8'; ctx.font = '17px system-ui, sans-serif';
      ctx.fillText('🔒', node.x, node.y + 1);
    }
  }

  // Mode gates.
  for (const b of MODE_BUTTONS) {
    const active = b.mode.id === selectedMode;
    ctx.fillStyle = active ? '#c0392b' : 'rgba(255,255,255,0.07)';
    rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = active ? '#ffd93d' : '#5a4a8a'; ctx.lineWidth = active ? 3 : 1.6; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText(b.mode.name.toUpperCase(), b.x + b.w / 2, b.y + 24);
    ctx.fillStyle = active ? '#ffe9c4' : '#b9a8d9'; ctx.font = '600 14.5px system-ui, sans-serif';
    ctx.fillText(b.mode.blurb, b.x + b.w / 2, b.y + 47);
  }
  ctx.fillStyle = '#8a7aa8'; ctx.font = '600 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Pick a mode, then a lantern. In Campaign, nights unlock in order; other modes open the whole market.', W / 2, 788 - 6);
}
