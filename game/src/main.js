// Main: boots The Night Market Moved One Stall Left — campaign map, the two-panel hunt with
// cached painted panels, end screen, pause, toasts, and ?shot= staging for screenshots
// (cover = mid-hunt 9/16 circled, map, hunt2 = Rain Court with hint ring + loupe, end = confession).
import { ALL_SCENES, MODES } from './scene-catalogue.js';
import { HuntState } from './hunt-state.js';
import { paintMarketPanel } from './market-painter.js';
import { drawHud, drawFoundRings, drawPanelFrames, PANEL_LEFT, PANEL_RIGHT, FOOTER_BUTTONS } from './markers-and-hud.js';
import { drawCampaignMap, MAP_NODES, MODE_BUTTONS } from './campaign-map.js';
import { drawEndScreen, END_BUTTONS } from './end-screen.js';
import { drawLoupe } from './magnifier-loupe.js';
import { canvasPoint, panelAt, KeyboardReticle, inRect } from './input-hunt.js';
import { MarketAudio } from './audio-synth.js';
import { loadProgress, saveProgress, recordSceneResult } from './storage-progress.js';
import { checkAchievements } from './achievements.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new MarketAudio();
const progress = loadProgress();
audio.muted = !!progress.muted;

let screen = 'map'; // map | hunt | end
let selectedMode = 'campaign';
let hunt = null;
let panelImages = { left: null, right: null };
let mouse = { x: -100, y: -100 };
let loupeOn = false;
let hoverScene = -1;
let endAt = 0;
let recorded = false;
let toasts = [];
const reticle = new KeyboardReticle();
const modeById = (id) => MODES.find(m => m.id === id);

function paintPanels() {
  panelImages = {};
  for (const side of ['left', 'right']) {
    const c = document.createElement('canvas');
    c.width = 608; c.height = 600;
    paintMarketPanel(c.getContext('2d'), hunt.layout, hunt.scene, side, hunt.diffMap);
    panelImages[side] = c;
  }
}

function startHunt(sceneIndex, modeId = selectedMode) {
  hunt = new HuntState(ALL_SCENES[sceneIndex], modeById(modeId));
  paintPanels();
  screen = 'hunt'; recorded = false; endAt = 0; reticle.visible = false;
  statusEl.textContent = hunt.message;
}

function toast(text) { toasts.push({ text, until: performance.now() / 1000 + 3.4 }); }

function finishHunt(now) {
  if (recorded) return;
  recorded = true;
  const won = hunt.status === 'won';
  if (won) {
    recordSceneResult(progress, hunt.scene.index, hunt.stars(), hunt.score);
    audio.win();
  } else audio.lose();
  const newly = checkAchievements(progress, {
    foundTotal: hunt.found.size, cleanStreak: hunt.cleanStreak, combo: hunt.bestCombo,
    cleared: won, hintsUsed: hunt.hintsUsed, heartsLeft: hunt.hearts, mode: hunt.mode.id,
  });
  saveProgress(progress);
  newly.forEach(a => toast(`🏆 Honour earned: ${a.name}`));
  endAt = now + 1.15;
}

function doMark(x, y, now) {
  const result = hunt.mark(x, y, now);
  statusEl.textContent = hunt.message;
  if (result === 'found') {
    audio.found(hunt.combo);
    if (hunt.combo === 5 || hunt.combo === 8) toast(`🔥 Combo ×${hunt.combo} — the lanterns approve`);
    if (hunt.status === 'won') finishHunt(now);
  } else if (result === 'mistake') {
    audio.mistake();
    if (hunt.status === 'lost') finishHunt(now);
  }
}

function doHint(now) {
  const target = hunt.useHint(now);
  if (target) { audio.hint(); statusEl.textContent = hunt.message; }
  else if (hunt.hintsLeft <= 0) { hunt.message = 'No hints left tonight — trust your eyes.'; audio.mistake(); }
}

// --- screenshot staging: deterministic, honest mid-game states ---
function stageFound(n) {
  const bySubtlety = [...hunt.differences].sort((a, b) => a.visibility - b.visibility || a.index - b.index);
  // Prefer finds whose rings sit fully inside the panel (not clipped by an edge or caption).
  const inside = bySubtlety.filter(d => d.x > 52 && d.x < 556 && d.y > 64 && d.y < 548);
  const ordered = [...inside, ...bySubtlety.filter(d => !inside.includes(d))];
  const picked = [];
  for (const d of ordered) {
    if (picked.length >= n) break;
    if (picked.every(p => Math.hypot(p.x - d.x, p.y - d.y) >= 92)) picked.push(d);
  }
  for (const d of ordered) { if (picked.length >= n) break; if (!picked.includes(d)) picked.push(d); }
  picked.forEach(d => hunt.found.add(d.index));
  return picked;
}
function stageShot(shot) {
  const now = performance.now() / 1000;
  if (shot === 'cover') {
    startHunt(2, 'campaign');
    stageFound(9);
    hunt.combo = 6; hunt.bestCombo = 9; hunt.score = 2840; hunt.mistakes = 1; hunt.hearts = 2;
    hunt.timeLeft = 107; hunt.elapsed = 149; hunt.hintsLeft = 2; hunt.hintsUsed = 1;
    const unfound = hunt.differences.filter(d => !hunt.found.has(d.index) && d.x > 90 && d.x < 510 && d.y > 90 && d.y < 520);
    hunt.hintIndex = unfound.sort((a, b) => a.visibility - b.visibility)[0].index; hunt.hintUntil = now + 999;
    hunt.message = 'Found 9 of 16 — 7 swaps still hide among the lanterns, signs and crowd.';
  } else if (shot === 'map') {
    screen = 'map';
    progress.stars = {}; progress.unlocked = 23; progress.achievements = ['first-swap', 'sharp-eyes', 'combo-8', 'district-done'];
    for (let i = 0; i < 22; i++) progress.stars[String(i)] = i % 4 === 3 ? 2 : 3;
  } else if (shot === 'hunt2') {
    startHunt(17, 'campaign');
    stageFound(5);
    hunt.combo = 4; hunt.bestCombo = 5; hunt.score = 1320; hunt.mistakes = 0; hunt.hearts = 3;
    hunt.timeLeft = 151; hunt.elapsed = 96; hunt.hintsLeft = 2; hunt.hintsUsed = 1;
    const unfound = hunt.differences.filter(d => !hunt.found.has(d.index));
    const target = unfound.find(d => d.x > 110 && d.x < 480 && d.y > 110 && d.y < 500) || unfound[2];
    hunt.hintIndex = target.index; hunt.hintUntil = now + 999;
    loupeOn = true;
    mouse = { x: PANEL_RIGHT.x + 300, y: PANEL_RIGHT.y + 428 }; // loupe over the skewer grill
    hunt.message = 'Rain Court: the puddles hold a second market — and it disagrees with the first.';
  } else if (shot === 'end') {
    startHunt(7, 'campaign');
    hunt.differences.forEach(d => hunt.found.add(d.index));
    hunt.status = 'won'; hunt.score = 4215; hunt.elapsed = 214; hunt.timeLeft = 86;
    hunt.mistakes = 2; hunt.hintsUsed = 1; hunt.bestCombo = 11; hunt.hearts = 2;
    screen = 'end';
  }
}

// --- input ---
canvas.addEventListener('pointermove', (e) => {
  mouse = canvasPoint(canvas, e);
  hoverScene = -1;
  if (screen === 'map') {
    const node = MAP_NODES.find(n => Math.hypot(n.x - mouse.x, n.y - mouse.y) < 32);
    if (node) hoverScene = node.scene;
  }
});
canvas.addEventListener('pointerdown', (e) => {
  audio.ensure(); audio.startMusic();
  const point = canvasPoint(canvas, e);
  const now = performance.now() / 1000;
  if (screen === 'map') {
    const modeBtn = MODE_BUTTONS.find(b => inRect(point, b));
    if (modeBtn) { selectedMode = modeBtn.mode.id; audio.click(); return; }
    const node = MAP_NODES.find(n => Math.hypot(n.x - point.x, n.y - point.y) < 34);
    if (node) {
      const unlocked = node.scene < progress.unlocked || selectedMode !== 'campaign';
      if (unlocked) { audio.bell(); startHunt(node.scene); }
      else { audio.mistake(); toast('🔒 Clear the night before this one first'); }
    }
    return;
  }
  if (screen === 'end') {
    const btn = END_BUTTONS.find(b => inRect(point, b));
    if (btn?.id === 'next' && hunt.scene.index < 39) startHunt(hunt.scene.index + 1, hunt.mode.id);
    else if (btn?.id === 'replay') startHunt(hunt.scene.index, hunt.mode.id);
    else if (btn?.id === 'map') screen = 'map';
    return;
  }
  if (screen === 'hunt' && hunt) {
    if (hunt.status === 'paused') { hunt.status = 'playing'; return; }
    if (inRect(point, { x: 1150, y: 56, w: 126, h: 40 })) { doHint(now); return; }
    const footerBtn = FOOTER_BUTTONS.find(b => inRect(point, b));
    if (footerBtn?.id === 'hint') { doHint(now); return; }
    if (footerBtn?.id === 'loupe') { loupeOn = !loupeOn; return; }
    if (footerBtn?.id === 'pause') { hunt.status = 'paused'; return; }
    const hit = panelAt(point);
    if (hit) doMark(hit.x, hit.y, now);
  }
});
window.addEventListener('keydown', (e) => {
  const now = performance.now() / 1000;
  const key = e.key.toLowerCase();
  if (key === 'm') {
    audio.muted = !audio.muted; progress.muted = audio.muted; saveProgress(progress);
    toast(audio.muted ? '🔇 Sound off' : '🔊 Sound on'); return;
  }
  if (screen === 'end') {
    if (e.key === 'Enter' && hunt.scene.index < 39) startHunt(hunt.scene.index + 1, hunt.mode.id);
    else if (key === 'r') startHunt(hunt.scene.index, hunt.mode.id);
    else if (e.key === 'Escape') screen = 'map';
    return;
  }
  if (screen !== 'hunt' || !hunt) return;
  if (e.key === 'Escape') { screen = 'map'; return; }
  if (key === 'p') { hunt.status = hunt.status === 'paused' ? 'playing' : 'paused'; return; }
  if (hunt.status !== 'playing') return;
  const step = e.shiftKey ? 42 : 14;
  if (e.key === 'ArrowLeft') reticle.move(-step, 0);
  else if (e.key === 'ArrowRight') reticle.move(step, 0);
  else if (e.key === 'ArrowUp') reticle.move(0, -step);
  else if (e.key === 'ArrowDown') reticle.move(0, step);
  else if (e.key === 'Tab') { e.preventDefault(); reticle.swapPanel(); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doMark(reticle.x, reticle.y, now); }
  else if (key === 'h') doHint(now);
  else if (key === 'l') { loupeOn = !loupeOn; toast(loupeOn ? '🔍 Loupe on — hover either panel' : '🔍 Loupe off'); }
});

// --- render loop ---
let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last); last = now;
  ctx.fillStyle = '#0d0a24'; ctx.fillRect(0, 0, 1280, 800);

  if (screen === 'map') {
    drawCampaignMap(ctx, progress, selectedMode, now, hoverScene);
  } else if (screen === 'end' && hunt) {
    drawEndScreen(ctx, hunt, now);
  } else if (hunt) {
    hunt.tick(dt);
    if ((hunt.status === 'won' || hunt.status === 'lost') && !recorded) finishHunt(now);
    if (endAt && now >= endAt) { screen = 'end'; endAt = 0; }
    const shake = now < hunt.shakeUntil ? Math.sin(now * 90) * 5 : 0;
    ctx.save(); ctx.translate(shake, 0);
    ctx.drawImage(panelImages.left, PANEL_LEFT.x, PANEL_LEFT.y);
    ctx.drawImage(panelImages.right, PANEL_RIGHT.x, PANEL_RIGHT.y);
    drawPanelFrames(ctx);
    drawFoundRings(ctx, hunt, PANEL_LEFT, now);
    drawFoundRings(ctx, hunt, PANEL_RIGHT, now);
    ctx.restore();
    drawHud(ctx, hunt, now);
    reticle.draw(ctx, now);
    if (loupeOn) {
      const hit = panelAt(mouse);
      if (hit) drawLoupe(ctx, panelImages[hit.name], hit.panel, mouse);
    }
    if (hunt.status === 'paused') {
      ctx.fillStyle = 'rgba(10,6,28,0.72)'; ctx.fillRect(0, 0, 1280, 800);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffd93d'; ctx.font = '900 52px Georgia, serif';
      ctx.fillText('⏸ THE MARKET HOLDS ITS BREATH', 640, 380);
      ctx.fillStyle = '#f2e3c3'; ctx.font = '700 21px system-ui, sans-serif';
      ctx.fillText('Press P or click to keep hunting · Esc for the map', 640, 428);
    }
  }

  toasts = toasts.filter(t => now < t.until);
  toasts.forEach((t, i) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (t.until - now) / 0.5);
    ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(t.text).width + 44;
    ctx.fillStyle = 'rgba(23,11,51,0.92)';
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 112 + i * 46, w, 38, 12); ctx.fill();
    ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff6d8'; ctx.textBaseline = 'middle';
    ctx.fillText(t.text, 640, 132 + i * 46);
    ctx.restore();
  });
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);
