# THE NIGHT MARKET MOVED ONE STALL LEFT: catch 640 swapped details across 40 lantern-lit market nights

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dekakz/night-market-moved-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dekakz/night-market-moved-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**40 lantern-lit market nights · 640 swapped details · 8 districts · 16 swaps in every scene.**

Every night the whole night market shifts one stall left. The stalls, lanterns and
crowd all shuffle sideways — and 16 small things end up wrong: a lantern gone dark,
the NOODLE sign reading TEA, Miso the cat asleep one crate over, a puddle reflecting
a lantern that is not above it. Compare BEFORE THE SHIFT (left) with AFTER (right)
and circle all 16 before the last bell.

## The hunt

- **Two near-identical painted panels side by side** — seven stalls in two rows with
  striped scalloped awnings, three sagging lantern strings, bunting, fruit pyramids,
  steaming noodle pots, skewer grills, preserve jars, crates, stools, barrels,
  baskets, a crowd in hats, foreground silhouettes, a delivery bicycle, the moon,
  and one cat. Every scene is painted fresh on canvas from a seeded layout of 120+
  objects; the right panel applies exactly 16 swaps, so differences hide by design.
- **8 swap kinds**: colour swap, vanished, appeared, moved, count change, sign
  rewrite, lantern gone dark, puddle reflection repainted — spread across sky,
  stalls and street, never clustered, subtler as nights progress.
- **Numbered found rings on both panels**, a big red **N LEFT** counter, 16 lantern
  progress pips, hearts, combo flame, score, timer bar + clock that turns urgent
  under 30 seconds, and a message ribbon naming each find.
- **Feel**: combo-scaled points, mistake = −1 heart and −10 seconds with a shake and
  red X, a hint that pulses a golden ring around the subtlest unfound detail, a
  brass 2× magnifier loupe (L), a keyboard reticle (arrows + Enter, Tab swaps
  panel), pause (P), and fully synthesised WebAudio — market bells, find chimes
  that rise with your combo, and a pentatonic plucked-string loop. No audio files.
- **40 nights in 8 districts** (Lantern Row, River Steps, Spice Arcade, Rain Court,
  Firefly Garden, Ember Grill Alley, Mooncake Square, Last Stall Lane), each with
  its own palette, weather, crowd and sign words; rising difficulty, stars, locks,
  and a campaign map strung with lantern nodes.
- **4 modes**: Campaign, Blitz (90 seconds), Zen (no clock, no hearts), Hardcore
  (one heart, no hints). 12 honours to earn. Progress saves locally.
- **The confession**: the end screen scores stars, time, accuracy and best combo,
  and lists every one of the 16 swaps by name — including the ones you missed.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts        # http://localhost:8080
```

Click either panel to circle a swapped detail. `H` hint · `L` loupe ·
`←→↑↓` + `Enter` keyboard hunt · `Tab` swap panel · `P` pause · `M` mute · `Esc` map.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` + `screenshots/` to the output directory and writes `dossier.json`
via the vendored make.fun library. Node 22, standard library only, fully offline.

## Source layout

| File | Job |
| --- | --- |
| `game/src/market-painter.js` | Paints one dense market panel; applies the swaps on the right |
| `game/src/stall-layout.js` | Seeded street: 7 stalls, lantern strings, 120+ objects |
| `game/src/swapped-details.js` | Chooses the 16 differences and what the shift did |
| `game/src/hunt-state.js` | Found set, hearts, combo, score, timer, hints, win/lose |
| `game/src/markers-and-hud.js` | Numbered rings both panels, N LEFT counter, hearts, clock |
| `game/src/campaign-map.js` | 8 districts × 5 nights, stars, locks, mode gates |
| `game/src/end-screen.js` | Scored confession listing all 16 swaps |
| `game/src/magnifier-loupe.js` | Brass 2× lens over either panel |
| `game/src/input-hunt.js` | Mouse, keyboard reticle, panel hit-testing |
| `game/src/scene-catalogue.js` | 40 scenes, 8 districts, 4 modes |
| `game/src/audio-synth.js` | Synthesised bells, chimes and market music |
| `game/src/achievements.js` | 12 market honours |
| `game/src/storage-progress.js` | Local stars, unlocks and best scores |
| `game/src/main.js` | Screens, panel caching, screenshot staging |
