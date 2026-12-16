// Market painter: paints one dense lantern-lit night-market panel on canvas — gradient night sky,
// rooftops with lit windows, three lantern strings, bunting, seven stalls with striped scalloped
// awnings, glowing interiors, shelves of jars, fruit pyramids, steaming pots, skewer smoke, crowd,
// cobbles and puddle reflections. Both panels paint from the same seeded layout; the right panel
// additionally applies the 16 swapped details, so the pair is near-identical by construction.
import { makeRng, PANEL_W, PANEL_H, LANTERN_COLOURS, FRUIT_COLOURS, CLOTH_COLOURS } from './stall-layout.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function glow(ctx, x, y, r, colour, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g; circ(ctx, x, y, r); ctx.fill(); ctx.restore();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

export function paintMarketPanel(ctx, layout, scene, side, diffMap) {
  const D = layout.district;
  const rng = makeRng(scene.seed ^ 0x51ab);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();

  // --- sky, rooftops, distant town ---
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, D.sky[0]); sky.addColorStop(0.55, D.sky[1]); sky.addColorStop(1, D.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  for (let i = 0; i < 130; i++) { // faint field stars (identical in both panels)
    ctx.globalAlpha = 0.25 + rng() * 0.6; ctx.fillStyle = '#fff8e1';
    circ(ctx, rng() * PANEL_W, rng() * 190, rng() * 1.4 + 0.4); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawObjects(ctx, layout, side, diffMap, 0);
  // Rooftop silhouette with lit windows and tiled ridges.
  ctx.fillStyle = 'rgba(10,8,32,0.92)';
  let rx = -20;
  while (rx < PANEL_W + 20) {
    const w = 62 + rng() * 70, h = 66 + rng() * 74, top = 238 - h;
    ctx.fillRect(rx, top + 18, w, h);
    ctx.beginPath(); ctx.moveTo(rx - 8, top + 20); ctx.lineTo(rx + w / 2, top - 12); ctx.lineTo(rx + w + 8, top + 20); ctx.closePath(); ctx.fill();
    for (let wy = top + 30; wy < 232; wy += 17) for (let wx = rx + 8; wx < rx + w - 10; wx += 16) {
      if (rng() < 0.55) { ctx.fillStyle = rng() < 0.8 ? 'rgba(255,196,86,0.95)' : 'rgba(168,216,255,0.9)'; ctx.fillRect(wx, wy, 7, 9); ctx.fillStyle = 'rgba(10,8,32,0.92)'; }
    }
    rx += w + 4;
  }
  // Pagoda tower, left skyline.
  ctx.fillStyle = 'rgba(8,6,28,0.95)';
  for (let i = 0; i < 4; i++) {
    const w = 74 - i * 13, y = 196 - i * 34;
    ctx.fillRect(38 - w / 2 + 30, y, w - 18, 34);
    ctx.beginPath(); ctx.moveTo(68 - w / 2 - 8, y + 4); ctx.quadraticCurveTo(68, y - 18, 68 + w / 2 + 8, y + 4); ctx.quadraticCurveTo(68, y - 4, 68 - w / 2 - 8, y + 4); ctx.fill();
  }
  ctx.fillRect(66, 38, 4, 26); glow(ctx, 68, 34, 26, '#ffd93d', 0.5);
  ctx.fillStyle = '#ffd93d'; circ(ctx, 68, 34, 4); ctx.fill();

  // Lantern-string and bunting wires.
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.6;
  for (const s of layout.strings) {
    ctx.beginPath(); ctx.moveTo(-6, s.y0); ctx.quadraticCurveTo(PANEL_W / 2, s.y0 + s.sag * 2, PANEL_W + 6, s.y0); ctx.stroke();
  }
  for (let row = 0; row < 2; row++) {
    ctx.beginPath(); ctx.moveTo(-6, 182 + row * 74); ctx.quadraticCurveTo(PANEL_W / 2, 182 + row * 74 + 52, PANEL_W + 6, 182 + row * 74); ctx.stroke();
  }

  // --- stalls, back row then front row, objects layered between ---
  layout.stalls.filter(s => s.row === 'back').forEach((s, i) => paintStall(ctx, s, scene, i, D));
  drawObjects(ctx, layout, side, diffMap, 1);
  layout.stalls.filter(s => s.row === 'front').forEach((s, i) => paintStall(ctx, s, scene, i + 4, D));
  drawObjects(ctx, layout, side, diffMap, 2);

  // --- street: cobbles, warm light pools, wet sheen ---
  const ground = ctx.createLinearGradient(0, 462, 0, PANEL_H);
  ground.addColorStop(0, shade(D.ground, 1.35)); ground.addColorStop(1, shade(D.ground, 0.55));
  ctx.fillStyle = ground; ctx.fillRect(0, 462, PANEL_W, PANEL_H - 462);
  for (let i = 0; i < 150; i++) {
    const x = rng() * PANEL_W, y = 468 + rng() * 126, w = 16 + rng() * 30;
    ctx.fillStyle = `rgba(255,220,170,${0.04 + rng() * 0.07})`;
    ell(ctx, x, y, w / 2, w / 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1; ctx.stroke();
  }
  for (let i = 0; i < 3; i++) glow(ctx, 104 + i * 202, 512, 130, D.glow, 0.16);
  drawObjects(ctx, layout, side, diffMap, 3);
  drawObjects(ctx, layout, side, diffMap, 4);

  // --- weather and atmosphere ---
  if (D.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,255,0.4)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 150; i++) { const x = rng() * PANEL_W, y = rng() * PANEL_H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13); ctx.stroke(); }
  } else if (D.weather === 'mist' || D.weather === 'smoke') {
    for (let i = 0; i < 7; i++) {
      const y = 130 + rng() * 380;
      const g = ctx.createLinearGradient(0, y - 22, 0, y + 22);
      g.addColorStop(0, 'rgba(220,225,255,0)'); g.addColorStop(0.5, `rgba(220,225,255,${D.weather === 'mist' ? 0.13 : 0.08})`); g.addColorStop(1, 'rgba(220,225,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, y - 22, PANEL_W, 44);
    }
  } else if (D.weather === 'fireflies') {
    for (let i = 0; i < 46; i++) { const x = rng() * PANEL_W, y = 120 + rng() * 430; glow(ctx, x, y, 9, '#d9f99d', 0.5); ctx.fillStyle = '#ecfccb'; circ(ctx, x, y, 1.7); ctx.fill(); }
  }
  // Floating dust / steam motes in lantern light.
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.1 + rng() * 0.25; ctx.fillStyle = '#ffe9c4'; circ(ctx, rng() * PANEL_W, 150 + rng() * 400, 1 + rng() * 1.8); ctx.fill(); }
  ctx.globalAlpha = 1;
  // Painterly grain + vignette.
  for (let i = 0; i < 500; i++) { ctx.globalAlpha = rng() * 0.06; ctx.fillStyle = rng() < 0.5 ? '#000' : '#fff'; ctx.fillRect(rng() * PANEL_W, rng() * PANEL_H, 1.6, 1.6); }
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, 240, PANEL_W / 2, PANEL_H / 2, 460);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(5,2,18,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}

function paintStall(ctx, s, scene, idx, D) {
  const rng = makeRng(scene.seed + idx * 131 + 7);
  const front = s.row === 'front';
  const h = s.counter - s.top;
  // Warm interior.
  const inner = ctx.createLinearGradient(0, s.top, 0, s.counter);
  inner.addColorStop(0, '#5a2d18'); inner.addColorStop(0.5, '#8a4b21'); inner.addColorStop(1, '#6b3418');
  ctx.fillStyle = inner; ctx.fillRect(s.x + 6, s.top + 26, s.w - 12, h - 26);
  glow(ctx, s.x + s.w / 2, s.top + h * 0.55, s.w * 0.62, D.glow, front ? 0.34 : 0.26);
  // Back shelves crowded with jars, bottles, bowls, boxes.
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = s.top + 58 + shelf * (front ? 42 : 34);
    ctx.fillStyle = '#3d1f10'; ctx.fillRect(s.x + 12, y + 16, s.w - 24, 4);
    for (let x = s.x + 16; x < s.x + s.w - 26; x += 15 + rng() * 8) {
      const c = CLOTH_COLOURS[Math.floor(rng() * 8)];
      if (rng() < 0.55) { ctx.fillStyle = shade(c, 0.85); rr(ctx, x, y - 2, 10, 18, 3); ctx.fill(); ctx.fillStyle = '#f5d76e'; ctx.fillRect(x + 2, y - 5, 6, 4); }
      else if (rng() < 0.5) { ctx.fillStyle = shade(c, 1.1); ell(ctx, x + 6, y + 12, 8, 5); ctx.fill(); }
      else { ctx.fillStyle = shade(c, 0.7); ctx.fillRect(x, y + 2, 12, 14); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeRect(x, y + 2, 12, 14); }
    }
  }
  // Hanging menu cards under the awning.
  for (let i = 0; i < (front ? 5 : 4); i++) {
    const x = s.x + 22 + i * (s.w - 44) / (front ? 4 : 3), y = s.top + 34;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x, s.top + 26); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#f7e3b8' : '#f2c94c'; rr(ctx, x - 8, y, 16, 22, 2); ctx.fill();
    ctx.fillStyle = '#7a2d1a'; ctx.fillRect(x - 4, y + 5, 8, 2); ctx.fillRect(x - 4, y + 10, 8, 2); ctx.fillRect(x - 4, y + 15, 5, 2);
  }
  // Posts and counter.
  ctx.fillStyle = '#4a2a14';
  ctx.fillRect(s.x + 2, s.top + 18, 9, h - 4); ctx.fillRect(s.x + s.w - 11, s.top + 18, 9, h - 4);
  const counterG = ctx.createLinearGradient(0, s.counter - 26, 0, s.counter + 34);
  counterG.addColorStop(0, '#9a5a2b'); counterG.addColorStop(1, '#5e3517');
  ctx.fillStyle = counterG; ctx.fillRect(s.x, s.counter - 8, s.w, 44);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.4;
  for (let x = s.x + 16; x < s.x + s.w; x += 24) { ctx.beginPath(); ctx.moveTo(x, s.counter - 6); ctx.lineTo(x, s.counter + 34); ctx.stroke(); }
  ctx.fillStyle = '#c98a4b'; ctx.fillRect(s.x - 3, s.counter - 14, s.w + 6, 9);
  // Counter-front cloth with pattern dots.
  ctx.fillStyle = shade(s.awning, 0.75); ctx.fillRect(s.x + 14, s.counter + 8, s.w - 28, 24);
  ctx.fillStyle = 'rgba(255,240,200,0.75)';
  for (let x = s.x + 24; x < s.x + s.w - 20; x += 18) { circ(ctx, x, s.counter + 20, 2.6); ctx.fill(); }
  // Striped awning with scalloped fringe.
  const awnH = front ? 40 : 32;
  for (let i = 0; i < 8; i++) {
    const x0 = s.x - 8 + i * (s.w + 16) / 8, wSeg = (s.w + 16) / 8;
    ctx.fillStyle = i % 2 ? '#f7e8c9' : s.awning;
    ctx.beginPath();
    ctx.moveTo(x0, s.top + awnH); ctx.lineTo(x0 + 10, s.top - 8); ctx.lineTo(x0 + wSeg + 10, s.top - 8); ctx.lineTo(x0 + wSeg, s.top + awnH);
    ctx.arc(x0 + wSeg / 2, s.top + awnH, wSeg / 2, 0, Math.PI);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(s.x - 8, s.top + awnH); ctx.lineTo(s.x + s.w + 8, s.top + awnH); ctx.stroke();
  // Bulb string along awning edge.
  for (let i = 0; i < 9; i++) {
    const x = s.x + 6 + i * (s.w - 12) / 8, y = s.top + awnH + 8 + Math.sin(i / 8 * Math.PI) * 5;
    glow(ctx, x, y, 11, '#ffd93d', 0.55); ctx.fillStyle = '#fff3b0'; circ(ctx, x, y, 2.8); ctx.fill();
  }
}

function drawObjects(ctx, layout, side, diffMap, layer) {
  for (const obj of layout.objects) {
    if (obj.layer !== layer) continue;
    const d = side === 'right' ? diffMap.get(obj.id) : null;
    if (side === 'left' && [...diffMap.values()].some(v => v.objectId === obj.id && v.type === 'appeared')) continue;
    if (d && d.type === 'vanished') continue;
    const o = { ...obj };
    if (d) {
      if (d.type === 'moved') o.x += d.alt;
      if (['colour', 'hat', 'reflection', 'pattern'].includes(d.type)) o.c = d.alt;
      if (d.type === 'unlit') o.unlit = true;
      if (d.type === 'word') o.word = d.alt;
      if (d.type === 'count') o.countDelta = d.alt;
      if (d.type === 'steam') o.noSteam = true;
      if (d.type === 'phase') o.phaseFlip = true;
    }
    PAINTERS[o.kind]?.(ctx, o, layout);
  }
}

function lanternBody(ctx, o, R) {
  const colour = o.unlit ? '#5a5a6e' : LANTERN_COLOURS[o.c % 8];
  if (!o.unlit) glow(ctx, o.x, o.y, R * 2.6, colour, 0.5);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(o.x, o.y - R - 12); ctx.lineTo(o.x, o.y - R * 0.8); ctx.stroke();
  const ry = o.shape === 1 ? R * 1.25 : o.shape === 2 ? R * 0.8 : R;
  const g = ctx.createRadialGradient(o.x - R * 0.3, o.y - R * 0.3, 2, o.x, o.y, R * 1.3);
  g.addColorStop(0, o.unlit ? '#7a7a8e' : '#fff6d8'); g.addColorStop(0.45, colour); g.addColorStop(1, shade(o.unlit ? '#4a4a5e' : colour, 0.55));
  ctx.fillStyle = g; ell(ctx, o.x, o.y, R, ry); ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,10,0.45)'; ctx.lineWidth = 1.1;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) { ctx.beginPath(); ctx.ellipse(o.x, o.y, Math.abs(f) * R + 1, ry, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = '#7a2d1a'; ctx.fillRect(o.x - R * 0.42, o.y - ry - 3, R * 0.84, 5); ctx.fillRect(o.x - R * 0.42, o.y + ry - 2, R * 0.84, 5);
  ctx.strokeStyle = o.unlit ? '#555' : '#e63946'; ctx.lineWidth = 2;
  for (const f of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y + ry + 3); ctx.lineTo(o.x + f * 1.4, o.y + ry + 15); ctx.stroke(); }
  if (!o.unlit) { ctx.fillStyle = 'rgba(255,255,230,0.9)'; ell(ctx, o.x - R * 0.32, o.y - R * 0.36, R * 0.24, R * 0.14); ctx.fill(); }
}

const PAINTERS = {
  moon(ctx, o) {
    glow(ctx, o.x, o.y, 74, '#f9e7b2', 0.5);
    ctx.fillStyle = '#fdf3c9'; circ(ctx, o.x, o.y, 27); ctx.fill();
    ctx.fillStyle = 'rgba(210,190,140,0.7)';
    circ(ctx, o.x - 8, o.y - 6, 5); ctx.fill(); circ(ctx, o.x + 7, o.y + 10, 4); ctx.fill(); circ(ctx, o.x + 12, o.y - 12, 3); ctx.fill();
    ctx.fillStyle = 'rgba(24,16,64,0.88)';
    circ(ctx, o.x + (o.phaseFlip ? -17 : 17), o.y - 5, 24); ctx.fill();
  },
  stars(ctx, o) {
    const rng = makeRng(o.id * 97 + 13);
    for (let i = 0; i < 7; i++) {
      const x = o.x + (rng() - 0.5) * 44, y = o.y + (rng() - 0.5) * 30, r = 2 + rng() * 3;
      ctx.fillStyle = '#fff8e1'; ctx.globalAlpha = 0.75 + rng() * 0.25;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2); ctx.quadraticCurveTo(x, y, x + r * 2, y); ctx.quadraticCurveTo(x, y, x, y + r * 2);
      ctx.quadraticCurveTo(x, y, x - r * 2, y); ctx.quadraticCurveTo(x, y, x, y - r * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  lantern(ctx, o) { lanternBody(ctx, o, 15 * o.s); },
  bigLantern(ctx, o) { lanternBody(ctx, o, 21 * o.s); },
  sign(ctx, o) {
    const w = 36, h = Math.max(74, o.word.length * 15 + 18);
    glow(ctx, o.x, o.y, 56, '#ffb347', 0.28);
    ctx.fillStyle = '#3d1f10'; rr(ctx, o.x - w / 2 - 3, o.y - h / 2 - 3, w + 6, h + 6, 7); ctx.fill();
    ctx.fillStyle = CLOTH_COLOURS[o.c % 8]; rr(ctx, o.x - w / 2, o.y - h / 2, w, h, 6); ctx.fill();
    ctx.strokeStyle = '#f5d76e'; ctx.lineWidth = 2; rr(ctx, o.x - w / 2 + 3, o.y - h / 2 + 3, w - 6, h - 6, 4); ctx.stroke();
    ctx.fillStyle = '#fff6d8'; ctx.font = '900 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [...o.word].forEach((ch, i) => ctx.fillText(ch, o.x, o.y - h / 2 + 15 + i * 15));
    ctx.fillStyle = '#ffd93d'; circ(ctx, o.x, o.y - h / 2 - 8, 4); ctx.fill();
  },
  awning(ctx, o, layout) {
    // A contrasting valance strip along the awning's scalloped edge.
    const s = layout.stalls[o.stall]; if (!s) return;
    const colour = CLOTH_COLOURS[o.c % 8], y = s.top + (s.row === 'front' ? 40 : 32);
    for (let i = 0; i < 8; i++) {
      const x0 = s.x - 8 + i * (s.w + 16) / 8, wSeg = (s.w + 16) / 8;
      ctx.fillStyle = i % 2 ? shade(colour, 1.25) : colour;
      ctx.beginPath(); ctx.moveTo(x0, y - 7); ctx.lineTo(x0 + wSeg, y - 7); ctx.arc(x0 + wSeg / 2, y - 7, wSeg / 2, 0, Math.PI); ctx.closePath(); ctx.fill();
    }
  },
  banner(ctx, o, layout) {
    const s = layout.stalls[o.stall]; if (!s) return;
    const w = Math.min(120, s.w - 50), colour = CLOTH_COLOURS[o.c % 8];
    ctx.fillStyle = colour; rr(ctx, o.x - w / 2, o.y - 13, w, 26, 5); ctx.fill();
    ctx.strokeStyle = '#f5d76e'; ctx.lineWidth = 1.8; rr(ctx, o.x - w / 2 + 3, o.y - 10, w - 6, 20, 4); ctx.stroke();
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 6; i++) { const x = o.x - w / 2 + 14 + i * (w - 28) / 5; circ(ctx, x, o.y, 3.4); ctx.fill(); }
    ctx.fillStyle = '#ffd93d';
    for (const f of [-w / 2 + 6, w / 2 - 6]) { ctx.beginPath(); ctx.moveTo(o.x + f - 4, o.y + 13); ctx.lineTo(o.x + f + 4, o.y + 13); ctx.lineTo(o.x + f, o.y + 26); ctx.closePath(); ctx.fill(); }
  },
  fruit(ctx, o) {
    const colour = FRUIT_COLOURS[o.c % 6];
    ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.moveTo(o.x - 26, o.y + 14); ctx.lineTo(o.x + 26, o.y + 14); ctx.lineTo(o.x + 19, o.y + 26); ctx.lineTo(o.x - 19, o.y + 26); ctx.closePath(); ctx.fill();
    const rows = [5, 4, 3];
    if (o.countDelta === 1) rows.push(2); if (o.countDelta === -1) rows.pop();
    rows.forEach((n, row) => {
      for (let i = 0; i < n; i++) {
        const x = o.x + (i - (n - 1) / 2) * 13, y = o.y + 8 - row * 11;
        const g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 8);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, colour); g.addColorStop(1, shade(colour, 0.6));
        ctx.fillStyle = g; circ(ctx, x, y, 7.4); ctx.fill();
        ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.quadraticCurveTo(x + 3, y - 11, x + 6, y - 10); ctx.stroke();
      }
    });
  },
  jars(ctx, o) {
    const n = 3 + (o.countDelta || 0);
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * 17, colour = CLOTH_COLOURS[(o.c + i) % 8];
      ctx.fillStyle = 'rgba(240,230,200,0.92)'; rr(ctx, x - 7, o.y - 8, 14, 24, 5); ctx.fill();
      ctx.fillStyle = shade(colour, 0.9); ell(ctx, x, o.y + 8, 5.6, 7); ctx.fill();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 7, o.y - 13, 14, 6);
    }
  },
  pot(ctx, o) {
    glow(ctx, o.x, o.y + 14, 44, '#ff8c42', 0.4);
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(o.x - 24, o.y + 16, 48, 10); // stove
    ctx.fillStyle = '#ff8c42'; for (const f of [-14, -5, 4, 13]) { ctx.beginPath(); ctx.moveTo(o.x + f - 4, o.y + 16); ctx.quadraticCurveTo(o.x + f, o.y + 4, o.x + f + 4, o.y + 16); ctx.fill(); }
    const g = ctx.createLinearGradient(o.x - 26, 0, o.x + 26, 0);
    g.addColorStop(0, '#6b7280'); g.addColorStop(0.5, '#d1d5db'); g.addColorStop(1, '#4b5563');
    ctx.fillStyle = g; ell(ctx, o.x, o.y + 8, 27, 17); ctx.fill();
    ctx.fillStyle = shade(CLOTH_COLOURS[o.c % 8], 0.9); ell(ctx, o.x, o.y - 6, 24, 8); ctx.fill(); // lid / broth
    ctx.fillStyle = '#f7e3b8'; for (const f of [-14, -5, 5, 14]) { ell(ctx, o.x + f, o.y - 7, 5, 2.6); ctx.fill(); }
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x + 16, o.y - 10); ctx.lineTo(o.x + 32, o.y - 30); ctx.stroke();
    if (!o.noSteam) {
      ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (const f of [-13, 0, 13]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y - 16); ctx.bezierCurveTo(o.x + f - 8, o.y - 30, o.x + f + 8, o.y - 40, o.x + f - 2, o.y - 56); ctx.stroke(); }
    }
  },
  skewers(ctx, o) {
    glow(ctx, o.x, o.y + 10, 46, '#ff6b35', 0.42);
    ctx.fillStyle = '#374151'; rr(ctx, o.x - 30, o.y + 2, 60, 22, 4); ctx.fill();
    ctx.fillStyle = '#ff8c42'; for (let i = 0; i < 7; i++) { circ(ctx, o.x - 24 + i * 8, o.y + 6, 3); ctx.fill(); }
    const n = 5 + (o.countDelta || 0);
    for (let i = 0; i < n; i++) {
      const x = o.x - 24 + i * 48 / Math.max(1, n - 1);
      ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 6, o.y + 12); ctx.lineTo(x + 8, o.y - 30); ctx.stroke();
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = ['#b5541e', '#e07a2f', '#7a9e43', '#c0392b'][(j + o.c) % 4];
        rr(ctx, x + 1 + j * 2.4 - 5, o.y - 6 - j * 8, 11, 8, 3); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(230,230,240,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const f of [-12, 8]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y - 34); ctx.bezierCurveTo(o.x + f - 7, o.y - 46, o.x + f + 7, o.y - 54, o.x + f, o.y - 68); ctx.stroke(); }
  },
  hanging(ctx, o) {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - 30); ctx.lineTo(o.x, o.y + 26); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const y = o.y - 22 + i * 12, colour = CLOTH_COLOURS[(o.c + i) % 8];
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.moveTo(o.x, y); ctx.quadraticCurveTo(o.x + 11, y + 5, o.x, y + 12); ctx.quadraticCurveTo(o.x - 11, y + 5, o.x, y); ctx.fill();
    }
  },
  umbrella(ctx, o) {
    const colour = CLOTH_COLOURS[o.c % 8];
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x, o.y - 6); ctx.lineTo(o.x + 4, o.y + 44); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + i * Math.PI / 6, a1 = Math.PI + (i + 1) * Math.PI / 6;
      ctx.fillStyle = i % 2 ? '#f7e8c9' : colour;
      ctx.beginPath(); ctx.moveTo(o.x, o.y - 8);
      ctx.arc(o.x, o.y - 8, 40, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(o.x, o.y - 8, 40, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffd93d'; circ(ctx, o.x, o.y - 50, 3.6); ctx.fill();
  },
  flag(ctx, o) {
    ctx.fillStyle = LANTERN_COLOURS[o.c % 8];
    ctx.beginPath(); ctx.moveTo(o.x - 11, o.y - 8); ctx.lineTo(o.x + 11, o.y - 8); ctx.lineTo(o.x, o.y + 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; circ(ctx, o.x, o.y - 2, 2.6); ctx.fill();
  },
  crate(ctx, o) {
    ctx.fillStyle = '#8a5a2b'; rr(ctx, o.x - 24, o.y - 18, 48, 38, 3); ctx.fill();
    ctx.strokeStyle = '#5e3517'; ctx.lineWidth = 2.4; rr(ctx, o.x - 24, o.y - 18, 48, 38, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x - 24, o.y - 18); ctx.lineTo(o.x + 24, o.y + 20); ctx.moveTo(o.x + 24, o.y - 18); ctx.lineTo(o.x - 24, o.y + 20); ctx.stroke();
    ctx.fillStyle = FRUIT_COLOURS[o.c % 6];
    for (const f of [-13, 0, 13]) { circ(ctx, o.x + f, o.y - 21, 7); ctx.fill(); }
  },
  stool(ctx, o) {
    ctx.fillStyle = CLOTH_COLOURS[o.c % 8]; ell(ctx, o.x, o.y - 8, 19, 7); ctx.fill();
    ctx.strokeStyle = '#4a2a14'; ctx.lineWidth = 3.4;
    for (const f of [-13, 13]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y - 5); ctx.lineTo(o.x + f * 1.25, o.y + 18); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(o.x - 15, o.y + 10); ctx.lineTo(o.x + 15, o.y + 10); ctx.stroke();
  },
  barrel(ctx, o) {
    const g = ctx.createLinearGradient(o.x - 20, 0, o.x + 20, 0);
    g.addColorStop(0, '#5e3517'); g.addColorStop(0.5, '#9a5a2b'); g.addColorStop(1, '#4a2a14');
    ctx.fillStyle = g; ell(ctx, o.x, o.y, 20, 27); ctx.fill();
    ctx.strokeStyle = shade(CLOTH_COLOURS[o.c % 8], 0.8); ctx.lineWidth = 4;
    for (const f of [-15, 0, 15]) { ctx.beginPath(); ctx.moveTo(o.x - 19, o.y + f); ctx.quadraticCurveTo(o.x, o.y + f + 5, o.x + 19, o.y + f); ctx.stroke(); }
    ctx.fillStyle = '#c98a4b'; ell(ctx, o.x, o.y - 26, 17, 5.5); ctx.fill();
  },
  basket(ctx, o) {
    ctx.fillStyle = '#b07a3f'; ctx.beginPath(); ctx.moveTo(o.x - 22, o.y - 6); ctx.lineTo(o.x + 22, o.y - 6); ctx.lineTo(o.x + 16, o.y + 20); ctx.lineTo(o.x - 16, o.y + 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,20,0.65)'; ctx.lineWidth = 1.8;
    for (const f of [0, 8, 16]) { ctx.beginPath(); ctx.moveTo(o.x - 21 + f * 0.2, o.y + f); ctx.lineTo(o.x + 21 - f * 0.2, o.y + f); ctx.stroke(); }
    const n = 4 + (o.countDelta || 0);
    for (let i = 0; i < n; i++) { ctx.fillStyle = FRUIT_COLOURS[(o.c + i) % 6]; circ(ctx, o.x - 14 + i * 28 / Math.max(1, n - 1), o.y - 10, 7); ctx.fill(); }
  },
  puddle(ctx, o) {
    ctx.fillStyle = 'rgba(38,64,120,0.85)'; ell(ctx, o.x, o.y, 38, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 1.4; ell(ctx, o.x, o.y, 38, 12); ctx.stroke();
    const colour = LANTERN_COLOURS[o.c % 8];
    for (let i = 0; i < 6; i++) {
      ctx.globalAlpha = 0.75 - i * 0.1; ctx.fillStyle = colour;
      const w = 20 - i * 2.6;
      rr(ctx, o.x - w / 2 + (i % 2 ? 3 : -3), o.y - 7 + i * 3, w, 2.2, 1); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ell(ctx, o.x + 16, o.y + 2, 8, 2.6); ctx.stroke();
  },
  person(ctx, o) {
    const coat = CLOTH_COLOURS[o.c % 8];
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ell(ctx, o.x, o.y + 40, 17, 5); ctx.fill();
    ctx.fillStyle = shade(coat, 0.8);
    ctx.beginPath(); ctx.moveTo(o.x - 13, o.y + 40); ctx.quadraticCurveTo(o.x - 15, o.y + 2, o.x - 7, o.y - 8);
    ctx.lineTo(o.x + 7, o.y - 8); ctx.quadraticCurveTo(o.x + 15, o.y + 2, o.x + 13, o.y + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c094'; circ(ctx, o.x, o.y - 17, 9.5); ctx.fill();
    ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.arc(o.x, o.y - 19, 9.5, Math.PI, 0); ctx.fill();
    // Hat: cone, cap or bobble — its colour is a favourite swap.
    ctx.fillStyle = LANTERN_COLOURS[o.c % 8];
    if (o.hat === 0) { ctx.beginPath(); ctx.moveTo(o.x - 15, o.y - 22); ctx.lineTo(o.x + 15, o.y - 22); ctx.lineTo(o.x, o.y - 40); ctx.closePath(); ctx.fill(); }
    else if (o.hat === 1) { ell(ctx, o.x, o.y - 24, 12, 6); ctx.fill(); ctx.fillRect(o.x + 6, o.y - 26, 12, 4); }
    else { ctx.beginPath(); ctx.arc(o.x, o.y - 22, 10, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, o.x, o.y - 34, 4.4); ctx.fill(); }
    ctx.fillStyle = shade(coat, 1.25); rr(ctx, o.x + 10, o.y + 12, 13, 17, 3); ctx.fill(); // shopping bag
    ctx.strokeStyle = '#f5d76e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x - 7, o.y - 6); ctx.quadraticCurveTo(o.x, o.y + 2, o.x + 7, o.y - 6); ctx.stroke(); // scarf
  },
  silhouette(ctx, o) {
    ctx.fillStyle = 'rgba(8,6,24,0.94)';
    ctx.beginPath(); ctx.moveTo(o.x - 34, 604); ctx.quadraticCurveTo(o.x - 36, o.y + 6, o.x - 14, o.y - 4);
    ctx.lineTo(o.x + 14, o.y - 4); ctx.quadraticCurveTo(o.x + 36, o.y + 6, o.x + 34, 604); ctx.closePath(); ctx.fill();
    circ(ctx, o.x, o.y - 20, 17); ctx.fill();
    ctx.fillStyle = LANTERN_COLOURS[o.c % 8];
    if (o.hat === 0) { ctx.beginPath(); ctx.moveTo(o.x - 24, o.y - 30); ctx.lineTo(o.x + 24, o.y - 30); ctx.lineTo(o.x, o.y - 56); ctx.closePath(); ctx.fill(); }
    else if (o.hat === 1) { ell(ctx, o.x, o.y - 32, 19, 8); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(o.x, o.y - 30, 16, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, o.x, o.y - 48, 6); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,190,100,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(o.x, o.y - 20, 17, -0.6, 1.1); ctx.stroke();
  },
  cat(ctx, o) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ell(ctx, o.x, o.y + 20, 24, 6); ctx.fill();
    ctx.fillStyle = '#3a3348';
    ell(ctx, o.x, o.y + 6, 19, 15); ctx.fill(); // body
    circ(ctx, o.x - 12, o.y - 10, 12); ctx.fill(); // head
    for (const f of [-20, -5]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y - 18); ctx.lineTo(o.x + f + 4, o.y - 30); ctx.lineTo(o.x + f + 9, o.y - 17); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = '#3a3348'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + 16, o.y + 14); ctx.quadraticCurveTo(o.x + 36, o.y + 10, o.x + 30, o.y - 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,140,0.5)'; ctx.lineWidth = 2;
    for (const f of [-6, 2, 10]) { ctx.beginPath(); ctx.moveTo(o.x + f, o.y - 6); ctx.quadraticCurveTo(o.x + f + 3, o.y + 4, o.x + f, o.y + 14); ctx.stroke(); }
    ctx.fillStyle = '#ffd93d'; circ(ctx, o.x - 16, o.y - 11, 2.2); ctx.fill(); circ(ctx, o.x - 8, o.y - 11, 2.2); ctx.fill();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x - 11, o.y - 2, 9, 0.3, 2.6); ctx.stroke();
    ctx.fillStyle = '#ffd93d'; circ(ctx, o.x - 11, o.y + 7, 3.4); ctx.fill(); // bell
  },
  bicycle(ctx, o) {
    ctx.strokeStyle = shade(CLOTH_COLOURS[o.c % 8], 1.15); ctx.lineWidth = 3.4;
    circ(ctx, o.x - 20, o.y + 14, 19); ctx.stroke();
    circ(ctx, o.x + 26, o.y + 14, 19); ctx.stroke();
    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(220,220,235,0.8)';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(o.x - 20, o.y + 14); ctx.lineTo(o.x - 20 + Math.cos(a) * 18, o.y + 14 + Math.sin(a) * 18); ctx.stroke(); }
    ctx.strokeStyle = shade(CLOTH_COLOURS[o.c % 8], 1.15); ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(o.x - 20, o.y + 14); ctx.lineTo(o.x - 2, o.y - 12); ctx.lineTo(o.x + 26, o.y + 14); ctx.lineTo(o.x + 2, o.y + 14); ctx.lineTo(o.x - 20, o.y + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + 20, o.y - 16); ctx.lineTo(o.x + 30, o.y - 20); ctx.stroke(); // handlebar
    ctx.fillStyle = '#8a5a2b'; rr(ctx, o.x + 18, o.y - 12, 24, 16, 3); ctx.fill(); // basket
  },
};
