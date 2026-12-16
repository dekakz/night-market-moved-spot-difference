// Swapped details: chooses the 16 differences for a night and what the shift did to each —
// colour swaps, vanishings, appearances, moves, count changes, sign rewrites, lanterns gone
// dark and puddle reflections repainted. Spread across the whole panel, never clustered.
import { makeRng } from './stall-layout.js';
import { DIFFERENCES_PER_SCENE } from './scene-catalogue.js';

const MUTATIONS = {
  lantern: ['unlit', 'colour'], bigLantern: ['unlit', 'colour'],
  sign: ['word'], awning: ['colour'], banner: ['pattern'],
  fruit: ['colour', 'count'], jars: ['count', 'colour'],
  pot: ['steam', 'colour'], skewers: ['count'], hanging: ['vanished', 'colour'],
  umbrella: ['colour', 'vanished'], flag: ['colour', 'vanished'],
  crate: ['vanished', 'moved', 'appeared'], stool: ['moved', 'vanished', 'appeared'],
  barrel: ['colour', 'moved'], basket: ['count', 'vanished'],
  puddle: ['reflection', 'vanished'], person: ['hat', 'vanished'],
  silhouette: ['hat'], cat: ['moved'], moon: ['phase'], stars: ['vanished'],
  bicycle: ['colour'],
};

const VISIBILITY = { cat: 5, moon: 5, bigLantern: 4, sign: 4, umbrella: 4, person: 3, silhouette: 3, pot: 3, skewers: 3, awning: 3, lantern: 3, fruit: 3, bicycle: 3, crate: 2, barrel: 2, banner: 2, puddle: 2, stool: 2, basket: 2, jars: 2, hanging: 2, flag: 1, stars: 1 };

function describe(obj, type, alt) {
  const L = obj.label[0].toUpperCase() + obj.label.slice(1);
  switch (type) {
    case 'unlit': return `${L} has gone dark`;
    case 'colour': return `${L} changed colour`;
    case 'word': return `${L} now reads “${alt}”`;
    case 'pattern': return `${L} was re-hung with a new pattern`;
    case 'count': return `${L} has one ${alt > 0 ? 'more' : 'fewer'} than before`;
    case 'steam': return `${L} stopped steaming`;
    case 'vanished': return `${L} is simply gone`;
    case 'appeared': return `${L} was not there before the shift`;
    case 'moved': return `${L} shuffled sideways`;
    case 'reflection': return `${L} reflects the wrong lantern`;
    case 'hat': return `${L} is wearing a different hat`;
    case 'phase': return `The moon changed its phase overnight`;
    default: return `${L} is wrong somehow`;
  }
}

export function chooseDifferences(layout, scene) {
  const rng = makeRng(scene.seed ^ 0x9e3779b9);
  const pool = [...layout.objects].sort(() => rng() - 0.5);
  const chosen = [];
  const farEnough = (o) => chosen.every(c => Math.hypot(c.x - o.x, c.y - o.y) >= 74);
  // Quotas first so every night mixes sky, stalls and street, then fill by spread.
  const quotas = ['cat', 'sign', 'bigLantern', 'lantern', 'fruit', 'person', 'puddle', 'awning', 'pot', 'flag'];
  for (const kind of quotas) {
    const cand = pool.find(o => o.kind === kind && !chosen.includes(o) && farEnough(o));
    if (cand) chosen.push(cand);
  }
  for (const o of pool) {
    if (chosen.length >= DIFFERENCES_PER_SCENE) break;
    if (!chosen.includes(o) && farEnough(o)) chosen.push(o);
  }
  for (const o of pool) { // relax spacing only if the street was too crowded to fill 16
    if (chosen.length >= DIFFERENCES_PER_SCENE) break;
    if (!chosen.includes(o)) chosen.push(o);
  }

  return chosen.slice(0, DIFFERENCES_PER_SCENE).map((obj, i) => {
    const types = MUTATIONS[obj.kind] || ['colour'];
    const type = types[Math.floor(rng() * types.length)];
    let alt = null;
    if (type === 'word') {
      const words = layout.district.signs.filter(w => w !== obj.word);
      alt = words[Math.floor(rng() * words.length)];
    } else if (type === 'count') alt = rng() < 0.5 ? 1 : -1;
    else if (type === 'moved') alt = (rng() < 0.5 ? -1 : 1) * (38 + Math.floor(rng() * 22));
    else if (type === 'colour' || type === 'hat' || type === 'reflection' || type === 'pattern') alt = (obj.c + 1 + Math.floor(rng() * 5)) % 8;
    return {
      index: i, objectId: obj.id, kind: obj.kind,
      // A moved detail can be circled at either its before or after spot.
      x: type === 'moved' ? obj.x + alt / 2 : obj.x, y: obj.y,
      r: type === 'moved' ? Math.max(46, Math.abs(alt) / 2 + 24) : Math.max(30, obj.r + 9),
      type, alt, label: obj.label, description: describe(obj, type, alt),
      visibility: VISIBILITY[obj.kind] || 2,
    };
  });
}

// Map objectId -> difference, for the painter's right-hand (shifted) panel.
export function differenceMap(differences) {
  const map = new Map();
  for (const d of differences) map.set(d.objectId, d);
  return map;
}
