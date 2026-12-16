// Hunt state: one night's hunt — found set, hearts, combo, score, timer, hints, mistakes,
// pause and win/lose. A find pays combo-scaled points; a mistake costs a heart and 10 seconds.
import { buildLayout } from './stall-layout.js';
import { chooseDifferences, differenceMap } from './swapped-details.js';
import { DIFFERENCES_PER_SCENE } from './scene-catalogue.js';

export class HuntState {
  constructor(scene, mode) {
    this.scene = scene; this.mode = mode;
    this.layout = buildLayout(scene);
    this.differences = chooseDifferences(this.layout, scene);
    this.diffMap = differenceMap(this.differences);
    this.found = new Set();
    this.hearts = mode.hearts; this.hintsLeft = mode.hints; this.hintsUsed = 0;
    this.combo = 0; this.bestCombo = 0; this.cleanStreak = 0;
    this.score = 0; this.mistakes = 0; this.elapsed = 0;
    this.timeLeft = mode.blitzSeconds || scene.timeLimit;
    this.status = 'playing'; // playing | paused | won | lost
    this.hintIndex = null; this.hintUntil = 0;
    this.lastFind = null; this.lastMistake = null; this.message = 'The market shifted one stall left. Find what is wrong.';
    this.shakeUntil = 0;
  }
  get remaining() { return DIFFERENCES_PER_SCENE - this.found.size; }
  tick(dt) {
    if (this.status !== 'playing') return;
    this.elapsed += dt;
    if (this.mode.timer) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.status = 'lost'; this.message = 'The last bell rang. The market folds away.'; }
    }
  }
  // Click in panel coordinates (either panel): returns 'found' | 'mistake' | 'already' | null.
  mark(x, y, now) {
    if (this.status !== 'playing') return null;
    let best = null, bestDist = Infinity;
    for (const d of this.differences) {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    if (best && this.found.has(best.index)) { this.message = 'Already circled — keep hunting.'; return 'already'; }
    if (best) {
      this.found.add(best.index);
      this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo); this.cleanStreak++;
      const points = 100 + (this.combo - 1) * 25 + Math.round(best.visibility * 10);
      this.score += points;
      this.lastFind = { index: best.index, at: now, points };
      this.message = `Found ${this.found.size} of 16 — ${best.description.toLowerCase()}. +${points}`;
      if (this.hintIndex === best.index) this.hintIndex = null;
      if (this.found.size >= DIFFERENCES_PER_SCENE) {
        this.status = 'won';
        this.score += Math.round(this.timeLeft) * 2 + this.hearts * 150;
        this.message = 'All 16 swapped details caught. The market stands still — tonight.';
      }
      return 'found';
    }
    this.mistakes++; this.combo = 0; this.cleanStreak = 0;
    this.lastMistake = { x, y, at: now }; this.shakeUntil = now + 0.35;
    if (this.mode.id !== 'zen') {
      this.hearts--;
      if (this.mode.timer) this.timeLeft = Math.max(0, this.timeLeft - 10);
      this.message = this.hearts > 0 ? 'That stall is innocent. −1 heart, −10 seconds.' : 'No hearts left. The market keeps its secrets.';
      if (this.hearts <= 0) this.status = 'lost';
    } else this.message = 'Not that one — Zen forgives. Keep looking.';
    return 'mistake';
  }
  useHint(now) {
    if (this.status !== 'playing' || this.hintsLeft <= 0) return null;
    const unfound = this.differences.filter(d => !this.found.has(d.index));
    if (!unfound.length) return null;
    // Hint points at the subtlest unfound detail — the one eyes keep sliding past.
    const target = unfound.sort((a, b) => a.visibility - b.visibility)[0];
    this.hintsLeft--; this.hintsUsed++;
    this.hintIndex = target.index; this.hintUntil = now + 3.2;
    this.score = Math.max(0, this.score - 50);
    this.message = `A golden ring pulses somewhere ${target.y < 200 ? 'high' : target.y < 400 ? 'among the stalls' : 'down in the street'}…`;
    return target;
  }
  stars() {
    if (this.status !== 'won') return 0;
    let s = 1;
    if (this.mistakes <= 3) s++;
    if (this.mistakes === 0 && this.hintsUsed === 0) s++;
    else if (this.timeLeft > 60 && this.mistakes <= 1) s++;
    return Math.min(3, s);
  }
  accuracy() {
    const clicks = this.found.size + this.mistakes;
    return clicks ? Math.round(this.found.size / clicks * 100) : 100;
  }
}
