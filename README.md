# GLASSGARDEN — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/anjayammar74-ship-it/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/anjayammar74-ship-it/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

You are **Wren**, last gardener of a floating glass greenhouse. Build a deck
of seeds, thorns and sunlight, read every pest's intent, climb nine branching
terraces — and prune the **Mother of Thorns** at the top.

A complete, original roguelike deckbuilder that plays offline in a desktop
browser from its own static files. No build step, no network, no libraries:
hand-written HTML, CSS and ES modules, SVG art drawn in code, and procedural
WebAudio sound (a greenhouse pad with birdsong under synthesized effects).

## Play

Serve the folder and open the game:

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

- **Mouse:** click a card to play it, then click a pest to strike — or drag
  the card onto the pest.
- **Keyboard:** `1`–`9` select/play cards, `E` ends the turn, `Esc` cancels,
  `M` mutes.

## The game

- **30 cards** — attacks, skills and powers: multi-hit Glass Shards, Blight
  (poison) builds, Mirror Leaf block scaling, Root Slam, Compost deck-thinning,
  Elder Bloom and Deep Roots powers, and more. Every card upgrades.
- **9 kinds of pest** with readable intents (attack / defend / buff / debuff /
  drain / summon), two elites (Kiln Tortoise, Widow Moth) and a boss who
  summons her brood and enrages.
- **A branching map** of 9 terraces: fights, elites, the Pollen Exchange
  shop, rest benches (heal or upgrade), mystery events, relic roots, and the
  Mother at the top. Every run's map and drafts differ (`?seed=` reproduces one).
- **10 relics**, gold, card removal, status effects (Block, Blight, Wilted,
  Exposed, Strength, Thorns), a combat log, incoming-damage readout, deck and
  discard viewers, victory/defeat screens with run stats, and a saved climb
  you can continue.

## Layout

- `game/index.html` + `game/style.css` — the page and its greenhouse styling
- `game/src/data.js` — every card, pest, relic and event as data
- `game/src/state.js` — run state, seeded RNG, map generation, save/load
- `game/src/combat.js` — the combat engine: turns, intents, status, damage
- `game/src/screens.js` — title, map, combat, reward, shop, rest, events, endings
- `game/src/art.js` — original SVG art (Wren, pests, backdrop, card scenes)
- `game/src/audio.js` — procedural WebAudio music and effects
- `game/src/main.js` — boot, mouse/keyboard/drag input, effects, `?shot=` poses
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (combat cover, map, reward, boss)

## Hand in / verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=f7kszamt&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
