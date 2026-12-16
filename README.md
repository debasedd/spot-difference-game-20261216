# Glasshouse Twins

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/debasedd/spot-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/debasedd/spot-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game built for the
[make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
best-spot-the-difference-game bounty. No borrowed art, music, names or code:
every object is canvas paths and gradients, every sound is synthesized WebAudio.

## The game

At dusk, the botanical glasshouse shows you **two near-identical pictures** of
the same wing — Twin A and Twin B — except a few things have wandered. Click
each difference in either twin: a green ring marks it in **both** pictures,
and the big counter always tells you how many **remain**.

- **Six wings to clear**: Palm Court, Orchid Gallery, Cactus Wing, Lotus Pool,
  Herb Library and the Observatory Glass — each with its own palette, backdrop
  (arches, desert sun, still pool, shelves, star dome) and object mix.
- **5 to 10 differences per wing**, of six kinds: colour changed, vanished,
  appeared, grew/shrank, moved, and detail flipped (a lantern lit or dark, a
  clock's hands, a label reading A or B, stripes and dots).
- **Dense procedural scenes**: 40+ hand-drawn objects per panel — potted
  plants, orchids, cacti, lily pads, lanterns, butterflies, bees, birds,
  clocks, seed jars, field guides, watering cans and more.
- **Real stakes**: wrong clicks cost 25 points with a red X and a shake;
  three hints per wing pulse a hidden difference for 30 points; finishing
  under par earns a time bonus and up to three stars.
- **Relaxed or timed mode** (T), wings unlock in order, best scores and stars
  persist in localStorage, and a campaign-complete state waits at 18 stars.
- **Keyboard + mouse**: arrows move the ring (mirrored faintly on the other
  twin), Enter clicks, H hint, P pause, R restart, M mute, Esc back to wings.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ on http://localhost:8080
node logic-test.mjs    # 300 assertions over the pure game rules
```

Deterministic screenshot states: `?shot=cover|hint|complete|title&seed=1`.

## Layout

- `game/index.html` — the page; `game/src/` splits one job per file:
  `config` (wings/palettes), `scenes` (procedural twin building),
  `differences` (pure rules), `render` (painting), `hud` (counter/screens),
  `input`, `audio` (synthesized chimes), `main` (orchestration).
- `main.ts` — the make.fun entry program: copies `game/` + `screenshots/` to
  the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (cover first).

MIT licensed.
