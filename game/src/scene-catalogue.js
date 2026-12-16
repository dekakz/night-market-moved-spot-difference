// Scene catalogue: 40 market nights = 8 districts x 5 nights, 16 swapped details each = 640.
// Districts change palette, weather, crowd density, stall goods and sign language of the hunt.
export const DIFFERENCES_PER_SCENE = 16;
export const SCENE_COUNT = 40;
export const TOTAL_DIFFERENCES = DIFFERENCES_PER_SCENE * SCENE_COUNT; // 640

export const DISTRICTS = [
  { name: 'Lantern Row',      tag: 'paper moons & noodle steam', sky: ['#1b1145', '#3a1c5e', '#7a2d5a'], glow: '#ffb347', awning: ['#c0392b', '#e67e22', '#16a085'], ground: '#2a1a3e', weather: 'clear',  crowd: 7, signs: ['NOODLE', 'TEA', 'DUMPLING', 'SKEWER', 'MELON', 'CAKE'] },
  { name: 'River Steps',      tag: 'teal mist over the canal',   sky: ['#062a3a', '#0b4a5a', '#14666b'], glow: '#7fe7d2', awning: ['#148f77', '#1a7f8c', '#d4a017'], ground: '#10333a', weather: 'mist',   crowd: 5, signs: ['FISH', 'SOUP', 'HERB', 'RICE', 'PEARL', 'BOAT'] },
  { name: 'Spice Arcade',     tag: 'saffron, chilli & brass',    sky: ['#2e0f2e', '#5c1a3a', '#8c2f39'], glow: '#ffd166', awning: ['#b03a2e', '#ca6f1e', '#7d3c98'], ground: '#33182e', weather: 'clear',  crowd: 9, signs: ['SPICE', 'CHILLI', 'BRASS', 'HONEY', 'DATE', 'SILK'] },
  { name: 'Rain Court',       tag: 'puddles hold a second market', sky: ['#101c3f', '#1d3461', '#2e5a7b'], glow: '#a8d8ff', awning: ['#2e6da4', '#7d3c98', '#c0392b'], ground: '#16263f', weather: 'rain',   crowd: 4, signs: ['UMBRELLA', 'BROTH', 'PLUM', 'TOFU', 'GINGER', 'LAMP'] },
  { name: 'Firefly Garden',   tag: 'green dark, drifting sparks', sky: ['#0a2e1f', '#14532d', '#1f6f4a'], glow: '#d9f99d', awning: ['#1e8449', '#b7950b', '#a93226'], ground: '#123524', weather: 'fireflies', crowd: 6, signs: ['MINT', 'MELON', 'BAMBOO', 'HONEY', 'FERN', 'CAKE'] },
  { name: 'Ember Grill Alley', tag: 'charcoal smoke & skewers',  sky: ['#260d14', '#4a1420', '#7b241c'], glow: '#ff8c42', awning: ['#922b21', '#ca6f1e', '#616a6b'], ground: '#2e1418', weather: 'smoke',  crowd: 8, signs: ['GRILL', 'SKEWER', 'CORN', 'SQUID', 'EMBER', 'ALE'] },
  { name: 'Mooncake Square',  tag: 'festival banners & drums',   sky: ['#191038', '#33205e', '#5b2a86'], glow: '#f9c5d5', awning: ['#8e44ad', '#c0392b', '#d4a017'], ground: '#241640', weather: 'clear',  crowd: 10, signs: ['MOONCAKE', 'DRUM', 'RIBBON', 'PEACH', 'FAN', 'STAR'] },
  { name: 'Last Stall Lane',  tag: 'the market folds itself away', sky: ['#0b1026', '#1c2450', '#3a2a6b'], glow: '#f5d76e', awning: ['#6c3483', '#922b21', '#117a65'], ground: '#171233', weather: 'mist', crowd: 6, signs: ['LAST', 'CLOCK', 'KEY', 'MAP', 'CAT', 'HOME'] },
];

export const NIGHT_NAMES = ['First Bell', 'Second Bell', 'The Crowded Hour', 'Nearly Midnight', 'One Stall Left'];

export function sceneAt(index) {
  const district = Math.floor(index / 5) % 8;
  const night = index % 5;
  return {
    index, district, night,
    id: `district-${district + 1}-night-${night + 1}`,
    title: `${DISTRICTS[district].name} — ${NIGHT_NAMES[night]}`,
    seed: 7919 * (index + 1) + 104729,
    // Rising difficulty: later nights hide differences smaller and give less time.
    timeLimit: 300 - district * 8 - night * 14,
    subtlety: Math.min(1, 0.25 + district * 0.07 + night * 0.11),
  };
}

export const ALL_SCENES = Array.from({ length: SCENE_COUNT }, (_, i) => sceneAt(i));

export const MODES = [
  { id: 'campaign', name: 'Campaign', blurb: '40 nights, stars & locks', hearts: 3, hints: 3, timer: true },
  { id: 'blitz', name: 'Blitz', blurb: '90 seconds, combo fever', hearts: 5, hints: 1, timer: true, blitzSeconds: 90 },
  { id: 'zen', name: 'Zen', blurb: 'no clock, no hearts', hearts: 99, hints: 9, timer: false },
  { id: 'hardcore', name: 'Hardcore', blurb: 'one heart, no hints', hearts: 1, hints: 0, timer: true },
];
