[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/szh1113/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/szh1113/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# 🌻 Florwyn — Pocket Valley Garden

An original gardening game for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

You are the keeper of **Florwyn**, a pocket valley garden that turns through four
seasons in 28 days. Plant seeds, water them, pull weeds, harvest at the market —
and reach the Harvest Festival on Day 28 with a full purse.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Mouse and keyboard only, no network requests, no build step.

- **Plant** — pick the Seeds tool (key `1`), choose a seed from the seed bag,
  click an empty bed.
- **Water** — pick the Water tool (key `2`); the gardener holds the can at your
  cursor. Click a bed to water it. Moist soil carries into the next day, and a
  bed watered twice stays moist for two days. Refill the can at the pond.
- **Grow** — watered crops grow overnight. Six invented crops (Sunberry,
  Moonmelon, Emberoot, Frostpea, Starleaf, Goldpumpkin) ripen on different
  schedules and each loves one season (grows twice as fast, double harvest)
  and hates another (stalls). Frostpea is the only crop that thrives in Winter.
- **Weed** — weeds sprout overnight and stop a bed growing; pull them with the
  Weed tool (key `4`).
- **Harvest & sell** — ripe crops go to the harvest basket (key `3` tool, or
  click a ripe bed); sell them at the market and buy more seeds.
- **End the day** — `Space` or the End Day button. Day 28 is the Harvest
  Festival, with your totals and a gardener grade from D to S.

Keys: `1-4` tools · `Tab` next seed · `Space` end day · `M` mute · `H` help.

## Files

- `game/src/config.js` — crops, seasons, prices, layout
- `game/src/state.js` — garden state, day-end settlement, market
- `game/src/plants.js` — growth stages and season advice
- `game/src/render.js` — Canvas 2D drawing of the valley and beds
- `game/src/ui.js` — calendar, tool bar, seed bag, basket, screens
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio effects and melody
- `game/src/shots.js` — screenshot scene presets (`?scene=cover|planting|harvest|seasons`)
- `game/src/main.js` — startup and main loop

All art is hand-drawn Canvas 2D and all sounds are synthesized WebAudio.
Everything is original: the name Florwyn, the crops, the art and the music.
