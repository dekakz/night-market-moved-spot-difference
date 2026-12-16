// Achievements: 12 market honours, checked after every find and every finished night.
export const ACHIEVEMENTS = [
  { id: 'first-swap', name: 'First Swap', how: 'Find your first swapped detail' },
  { id: 'sharp-eyes', name: 'Sharp Eyes', how: 'Find 5 details without a mistake' },
  { id: 'combo-8', name: 'Lantern Streak', how: 'Reach an x8 combo' },
  { id: 'no-hint-night', name: 'Unaided', how: 'Clear a night with no hints' },
  { id: 'perfect-night', name: 'Perfect Night', how: 'Clear a night with all hearts' },
  { id: 'district-done', name: 'District Regular', how: 'Clear all 5 nights of a district' },
  { id: 'half-market', name: 'Half the Market', how: 'Clear 20 of 40 nights' },
  { id: 'whole-market', name: 'The Market Stands Still', how: 'Clear all 40 nights' },
  { id: 'blitz-16', name: 'Ninety-Second Wonder', how: 'Clear a Blitz night' },
  { id: 'hardcore-16', name: 'One Heart', how: 'Clear a Hardcore night' },
  { id: 'cat-friend', name: 'Cat Friend', how: 'Spot the cat in 10 different nights' },
  { id: 'star-90', name: 'Ninety Stars', how: 'Earn 90 of 120 stars' },
];

export function checkAchievements(progress, event) {
  const newly = [];
  const grant = (id) => {
    if (!progress.achievements.includes(id)) { progress.achievements.push(id); newly.push(ACHIEVEMENTS.find(a => a.id === id)); }
  };
  if (event.foundTotal >= 1) grant('first-swap');
  if (event.cleanStreak >= 5) grant('sharp-eyes');
  if (event.combo >= 8) grant('combo-8');
  if (event.cleared && event.hintsUsed === 0) grant('no-hint-night');
  if (event.cleared && event.heartsLeft >= 3 && event.mode === 'campaign') grant('perfect-night');
  if (event.cleared && event.mode === 'blitz') grant('blitz-16');
  if (event.cleared && event.mode === 'hardcore') grant('hardcore-16');
  const cleared = Object.keys(progress.stars).length;
  if (cleared >= 20) grant('half-market');
  if (cleared >= 40) grant('whole-market');
  for (let d = 0; d < 8; d++) {
    if ([0, 1, 2, 3, 4].every(n => progress.stars[String(d * 5 + n)])) grant('district-done');
  }
  const stars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  if (stars >= 90) grant('star-90');
  return newly.filter(Boolean);
}
