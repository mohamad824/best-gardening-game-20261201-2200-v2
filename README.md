# Bloomhaven Isle

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v2/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v2/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An entry in make.fun's [best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

**Heal the isle, one bed at a time.** Bloomhaven Isle starts as a cracked,
grey-brown patch of land with dry stumps and thirsty soil. You plant, water,
and harvest your way through four 14-day seasons, fill seasonal orders, and
watch the island come back to life: grass spreads out from the beds,
wildflowers open, trees grow, and butterflies and birds return as the
island-greenness meter climbs.

## How to play

- **Plant** — pick a seed from the seed bag (keys 1–8) and click a bed.
- **Water** — the watering can soaks a bed; soaked soil turns deep dark
  brown and carries its moisture into the next day. Crops only grow on
  watered nights, and two dry days start to wilt them.
- **Harvest** — ripe crops sparkle. Pick them into the basket, then sell
  the harvest or deliver it against seasonal orders for bonus coins.
- **Compost** — spread it on a growing crop for 50% faster growth.
- **Seasons** — each season loves two crops (double price, full-speed
  growth); out-of-season crops still grow, at half speed. The almanac
  tells you what the season rewards.
- **Upgrades** — spend coins on a Big Can (waters a whole row), a
  Compost Bin, a Golden Hoe (+1 fruit per harvest), and a Sprinkler.
- **End Day** — sleep, and the isle grows: crops advance a stage, soil
  dries a step, orders tick down, and rain sometimes waters for free.

Eight original crops — Sunberry, Honeybloom, Moonmelon, Emberpepper,
Goldcorn, Violetroot, Frostpea, and Cloudcabbage — each drawn in four
growth stages from seed to ripe fruit, all procedural pixel art on a
plain canvas. No libraries, no network: the game is static files under
`game/` and plays offline in desktop Chrome.

## Running it

```sh
node serve.ts          # then open http://localhost:8080
```

Screenshot scenes (deterministic, built with the game's own logic):
`?scene=cover`, `?scene=awal`, `?scene=panen`, `?scene=musim`.
Self-test: `?autotest` plays plant → water → grow → harvest → sell and
reports PASS/FAIL on the page.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/src/crop-catalog.js` — the eight crops, seasons, growth stages
- `game/src/island-state.js` — game state and the island's greenness
- `game/src/farming-actions.js` — plant, water, harvest, orders, day cycle
- `game/src/render-island.js` — sea, healing soil, beds, weather
- `game/src/render-crops.js` — pixel-art plants in four stages
- `game/src/render-gardener.js` — the gardener, watering can, droplets
- `game/src/render-hud.js` — calendar, seed bag, basket, orders, tools
- `game/src/input-controls.js` — mouse and keyboard
- `game/src/demo-scenes.js` — screenshot scenes and the autotest
- `game/src/audio-chimes.js` — tiny WebAudio bleeps, no audio files
- `main.ts` — copies the game out and writes the dossier

MIT licensed; see `LICENSE`.
