// Storage progress: stars, unlocks, best scores and achievements in localStorage (offline-safe).
const KEY = 'night-market-moved-one-stall-left-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { stars: {}, best: {}, unlocked: 1, achievements: [], muted: false, ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return { stars: {}, best: {}, unlocked: 1, achievements: [], muted: false };
}

export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export function recordSceneResult(progress, sceneIndex, stars, score) {
  const key = String(sceneIndex);
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  progress.best[key] = Math.max(progress.best[key] || 0, score);
  progress.unlocked = Math.max(progress.unlocked, Math.min(40, sceneIndex + 2));
  saveProgress(progress);
  return progress;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((a, b) => a + b, 0);
}
