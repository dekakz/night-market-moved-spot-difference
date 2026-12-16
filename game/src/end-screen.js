// End screen: the scored confession — stars, score, time, accuracy, best combo, and every one
// of the 16 swapped details listed by name so the player learns what the shift actually did.
import { formatClock } from './markers-and-hud.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export const END_BUTTONS = [
  { id: 'next', label: 'NEXT NIGHT ▶', x: 330, y: 700, w: 280, h: 58 },
  { id: 'replay', label: '↻ REPLAY', x: 640, y: 700, w: 220, h: 58 },
  { id: 'map', label: '🗺 MARKET MAP', x: 890, y: 700, w: 260, h: 58 },
];

export function drawEndScreen(ctx, hunt, now) {
  const W = 1280, H = 800;
  const won = hunt.status === 'won';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, won ? '#2a1650' : '#1a1030'); g.addColorStop(1, '#120826');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Hanging lanterns across the top.
  const colours = ['#ff5a4e', '#ffb347', '#ffd93d', '#ff7eb6', '#7fe7d2', '#b388ff'];
  for (let i = 0; i < 12; i++) {
    const x = 60 + i * 106, y = 44 + Math.sin(i * 1.3) * 12 + (won ? Math.sin(now * 2 + i) * 3 : 0);
    const lg = ctx.createRadialGradient(x, y, 2, x, y, 52);
    lg.addColorStop(0, colours[i % 6]); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalAlpha = won ? 0.65 : 0.25; ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = won ? colours[i % 6] : '#4a4460';
    ctx.beginPath(); ctx.ellipse(x, y, 17, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 20); ctx.stroke();
  }

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd93d'; ctx.font = '900 46px Georgia, serif';
  ctx.fillText(won ? 'THE MARKET CONFESSES' : 'THE MARKET KEEPS ITS SECRETS', W / 2, 122);
  ctx.fillStyle = '#f2e3c3'; ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(`${hunt.scene.title} · ${hunt.mode.name} · ${hunt.found.size} of 16 swapped details caught`, W / 2, 160);

  // Stars.
  const stars = hunt.stars();
  ctx.font = '54px system-ui, sans-serif';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stars ? '#ffd93d' : 'rgba(255,255,255,0.18)';
    ctx.fillText('★', W / 2 - 64 + i * 64, 208);
  }
  // Score strip.
  const stats = [
    ['SCORE', hunt.score.toLocaleString()],
    ['TIME', formatClock(hunt.elapsed)],
    ['ACCURACY', `${hunt.accuracy()}%`],
    ['BEST COMBO', `×${Math.max(1, hunt.bestCombo)}`],
    ['MISTAKES', String(hunt.mistakes)],
    ['HINTS USED', String(hunt.hintsUsed)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 130 + i * 172;
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; rr(ctx, x, 244, 156, 74, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,61,0.4)'; ctx.lineWidth = 1.6; rr(ctx, x, 244, 156, 74, 14); ctx.stroke();
    ctx.fillStyle = '#b9a8d9'; ctx.font = '800 13px system-ui, sans-serif'; ctx.fillText(label, x + 78, 266);
    ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui, sans-serif'; ctx.fillText(value, x + 78, 296);
  });

  // Every swapped detail, named — found ones ticked, missed ones revealed.
  ctx.fillStyle = '#ffb347'; ctx.font = '900 19px Georgia, serif';
  ctx.fillText(won ? 'EVERYTHING THE SHIFT DID TONIGHT' : 'WHAT THE SHIFT DID — INCLUDING WHAT YOU MISSED', W / 2, 350);
  hunt.differences.forEach((d, i) => {
    const col = Math.floor(i / 8), row = i % 8;
    const x = 120 + col * 560, y = 388 + row * 37;
    const found = hunt.found.has(d.index);
    ctx.fillStyle = found ? 'rgba(46,213,115,0.12)' : 'rgba(255,71,87,0.12)';
    rr(ctx, x, y - 16, 520, 32, 9); ctx.fill();
    ctx.fillStyle = found ? '#2ed573' : '#ff6b81';
    ctx.beginPath(); ctx.arc(x + 22, y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px system-ui, sans-serif';
    ctx.fillText(String(d.index + 1), x + 22, y + 1);
    ctx.textAlign = 'left';
    ctx.fillStyle = found ? '#eafff2' : '#ffd9de'; ctx.font = '600 16.5px system-ui, sans-serif';
    ctx.fillText(`${found ? '✓' : '✗'} ${d.description}`, x + 46, y + 1);
    ctx.textAlign = 'center';
  });

  for (const b of END_BUTTONS) {
    if (b.id === 'next' && hunt.scene.index >= 39) continue;
    ctx.fillStyle = b.id === 'next' ? '#c0392b' : 'rgba(255,255,255,0.08)';
    rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 2.4; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.fillStyle = '#8a7aa8'; ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Enter = next night · R = replay · Esc = market map', W / 2, 782);
}
