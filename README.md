# 🔍 MIRROR MARKET — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Limit99/makefun-spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Limit99/makefun-spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that plays offline in a
desktop browser. Six hand-painted scenes — a lantern market at dusk, a
coral reef, a cozy bakery, a mountain camp, a wizard's library and a
sky harbor finale — each shown as two near-identical pictures side by
side, with **46 differences** hiding between them.

## How to play

- **Click a difference in either picture** — it is ringed in both, the
  counter in the middle drops, and a toast tells you what changed
  ("The market cat vanished", "Someone ate the cherry"…).
- **Magnifying lens** — your lens follows the mouse and enlarges the
  picture under it. Keyboard works too: arrows move the lens, `Tab`
  swaps pictures, `Enter` marks.
- **Combos** — quick finds in a row pay +100, +125, +150… A wrong
  click costs 5 seconds and breaks the combo.
- **Hints (`H`)** — a pulsing ring circles one hiding difference,
  for 150 points. Each scene gives you 2–3.
- **Race the clock** — every scene has its own timer bar. Clear it
  for a time bonus and up to 3 stars; run out and the missed
  differences are revealed in pink. `P` pause · `M` mute · `R` restart.
- Clear all six scenes to become **Mirror Market champion** and earn
  your grade (S/A/B/C from total stars).

Every scene is painted in code on canvas — stalls, lanterns, turtles,
treasure, cakes, campfires, potions and an airship — and every sound
(found chimes that climb with your combo, wrong buzz, hint shimmer,
fanfares) is synthesized with WebAudio. No assets, no network.

## Run it

Serve `game/` with any static server and open `index.html` in a
desktop browser. Screenshot scenes:
`?shot=cover|reef|library|win` (the cover is mid-hunt gameplay:
three differences ringed, four still hiding).

`main.ts` (Node 22, standard library only) hands the entry in: it
copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library in
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/css/style.css` — page shell
- `game/src/levels.js` — the six scenes and their 46 named differences
- `game/src/scenes.js` — every scene painted in code, original + mirror
- `game/src/draw.js` — shared canvas helpers (cats, birds, pines, stars)
- `game/src/main.js` — game state, lens, markers, HUD, screens, input
- `game/src/audio.js` — WebAudio synth sound bank
- `game/src/shots.js` — deterministic screenshot scenes
- `screenshots/` — 4 real renders of the game (cover first)

MIT licensed. An entry for make.fun's "Make the best spot the
difference game" bounty.
