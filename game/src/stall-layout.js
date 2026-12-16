// Stall layout: a seeded night-market street — 7 stalls in two rows, lantern strings, bunting,
// fruit pyramids, steaming pots, skewer grills, crates, stools, crowd, cat, moon and puddles.
// Every panel paints from the same layout, so the two pictures are near-identical by construction;
// only the 16 swapped details (swapped-details.js) differ. 120+ candidate objects per panel.
import { DISTRICTS } from './scene-catalogue.js';

export const PANEL_W = 608;
export const PANEL_H = 600;

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LANTERN_COLOURS = ['#ff5a4e', '#ffb347', '#ffd93d', '#ff7eb6', '#7fe7d2', '#b388ff', '#ff8c42', '#a8e063'];
export const FRUIT_COLOURS = ['#ff8c42', '#ffd93d', '#e63946', '#a8e063', '#ff7eb6', '#9b5de5'];
export const CLOTH_COLOURS = ['#c0392b', '#148f77', '#2e6da4', '#d4a017', '#7d3c98', '#ca6f1e', '#117a65', '#922b21'];

const where = (x, y) => `${x < 200 ? 'left' : x > 408 ? 'right' : 'centre'} ${y < 190 ? 'rooftops' : y < 380 ? 'stalls' : 'street'}`;

export function buildLayout(scene) {
  const district = DISTRICTS[scene.district];
  const rng = makeRng(scene.seed);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const objects = [];
  let id = 0;
  const add = (kind, x, y, r, layer, extra = {}) => {
    const o = { id: id++, kind, x: Math.round(x), y: Math.round(y), r, layer, c: Math.floor(rng() * 8), s: 0.85 + rng() * 0.4, ...extra };
    o.label = extra.label || `the ${kind} by the ${where(x, y)}`;
    objects.push(o); return o;
  };

  // Two rows of stalls: a smaller back row peeking between three big front stalls.
  const stalls = [];
  for (let i = 0; i < 4; i++) {
    stalls.push({ row: 'back', x: -14 + i * 158, w: 150, top: 168 + (i % 2) * 10, counter: 322, awning: district.awning[i % 3], sign: district.signs[(i + scene.night) % district.signs.length], goods: ['fruit', 'jars', 'cloth', 'pots'][i % 4] });
  }
  for (let i = 0; i < 3; i++) {
    stalls.push({ row: 'front', x: 6 + i * 202, w: 196, top: 282 + (i === 1 ? -12 : 0), counter: 468, awning: district.awning[(i + 1) % 3], sign: district.signs[(i + 3 + scene.night) % district.signs.length], goods: ['noodle', 'skewer', 'fruit'][i] });
  }

  // Sky: moon and star clusters.
  add('moon', 520 - scene.night * 26, 62, 30, 0, { label: 'the moon over the rooftops' });
  for (let i = 0; i < 5; i++) add('stars', 40 + rng() * 520, 26 + rng() * 90, 22, 0, { label: `a star cluster over the ${where(40 + i * 120, 40)}` });

  // Three sagging strings of lanterns across the street.
  const strings = [];
  for (let row = 0; row < 3; row++) {
    const y0 = 96 + row * 62, sag = 34 + row * 8;
    strings.push({ y0, sag });
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9, x = t * PANEL_W;
      const y = y0 + Math.sin(t * Math.PI) * sag + 14;
      add('lantern', x, y, 21, 1, { shape: Math.floor(rng() * 3), label: `a lantern on string ${row + 1}` });
    }
  }
  // Big hanging lanterns at front-stall corners.
  stalls.filter(s => s.row === 'front').forEach((s, i) => {
    add('bigLantern', s.x + 16, s.top + 34, 26, 2, { shape: i % 3, label: `the big lantern on the ${['left', 'centre', 'right'][i]} stall` });
    add('bigLantern', s.x + s.w - 16, s.top + 34, 26, 2, { shape: (i + 1) % 3, label: `the big lantern on the ${['left', 'centre', 'right'][i]} stall` });
  });

  // Stall signs, awnings and counter goods.
  stalls.forEach((s, i) => {
    const front = s.row === 'front';
    add('sign', s.x + s.w - 20, s.top + (front ? 78 : 56), front ? 27 : 21, front ? 2 : 1,
      { word: s.sign, stall: i, label: `the ${s.sign} sign` });
    add('awning', s.x + s.w / 2, s.top + 12, 30, front ? 2 : 1, { stall: i, label: `the striped awning of stall ${i + 1}` });
    const piles = front ? 3 : 2;
    for (let p = 0; p < piles; p++) {
      add('fruit', s.x + 34 + p * (s.w - 68) / Math.max(1, piles - 1), s.counter - 16, front ? 25 : 19, front ? 2 : 1,
        { label: `a fruit pyramid on stall ${i + 1}` });
    }
    add('jars', s.x + 26, s.counter - 34, 20, front ? 2 : 1, { label: `the preserve jars on stall ${i + 1}` });
    add('banner', s.x + s.w / 2, s.top + (front ? 52 : 40), 24, front ? 2 : 1, { stall: i, label: `the banner over stall ${i + 1}` });
  });

  // Steaming noodle pots, skewer grills, hanging dried goods, paper umbrellas.
  add('pot', 96, 440, 27, 2, { label: 'the steaming noodle pot' });
  add('pot', 512, 440, 27, 2, { label: 'the steaming soup pot' });
  add('pot', 238, 298, 20, 1, { label: 'the small steamer at the back' });
  add('skewers', 304, 442, 27, 2, { label: 'the skewer grill' });
  add('skewers', 420, 300, 20, 1, { label: 'the back skewer stand' });
  for (let i = 0; i < 6; i++) add('hanging', 60 + i * 98 + rng() * 20, 356 + (i % 2) * 14, 19, 2, { label: 'a string of dried goods' });
  add('umbrella', 150, 392, 28, 2, { label: 'the paper umbrella, left' });
  add('umbrella', 462, 392, 28, 2, { label: 'the paper umbrella, right' });

  // Bunting: two flag strings under the lanterns.
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) / 10, x = t * PANEL_W;
      add('flag', x, 196 + row * 74 + Math.sin(t * Math.PI) * 26, 17, 1, { label: `a bunting flag on line ${row + 1}` });
    }
  }

  // Street level: crates, stools, barrels, baskets, puddle reflections.
  for (let i = 0; i < 7; i++) add('crate', 34 + i * 86 + rng() * 22, 512 + (i % 2) * 30, 24, 3, { label: 'a wooden crate in the street' });
  for (let i = 0; i < 6; i++) add('stool', 58 + i * 98 + rng() * 26, 540 + (i % 2) * 22, 20, 3, { label: 'a little street stool' });
  for (let i = 0; i < 4; i++) add('barrel', 88 + i * 148 + rng() * 30, 500, 23, 3, { label: 'a sauce barrel' });
  for (let i = 0; i < 5; i++) add('basket', 48 + i * 124 + rng() * 30, 486, 20, 3, { label: 'a woven basket' });
  for (let i = 0; i < 5; i++) add('puddle', 70 + i * 118 + rng() * 34, 562 + (i % 2) * 18, 27, 3, { label: 'a lantern reflection in a puddle' });

  // Crowd: mid-ground shoppers between stalls, foreground silhouettes with hats.
  const crowd = district.crowd;
  for (let i = 0; i < crowd; i++) {
    add('person', 40 + (i + rng() * 0.7) * (PANEL_W - 70) / crowd, 452 + rng() * 16, 24, 3, { hat: Math.floor(rng() * 3), label: 'a shopper in the crowd' });
  }
  for (let i = 0; i < 5; i++) {
    add('silhouette', 52 + i * 128 + rng() * 36, 578, 27, 4, { hat: Math.floor(rng() * 3), label: 'a foreground passer-by' });
  }

  // Miso the market cat, asleep on a crate — she moves every night.
  add('cat', 548, 492, 27, 4, { label: 'Miso the market cat' });
  add('bicycle', 70, 528, 28, 3, { label: 'the delivery bicycle wheel' });

  return { district, stalls, strings, objects, rngSeed: scene.seed };
}
