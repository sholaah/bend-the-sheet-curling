# Bend the Sheet — curling around a 90° bend

[![make.fun competition](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

**The house is around the corner.** Deliver up the lane, ride the cambered
90-degree bend like a bobsled corner, and curl into a giant house you cannot
see from the hack. Spin carves the bend, sweeping bends the line and stretches
the slide, and the boards punish every greedy weight.

A complete curling match: **10 ends · 24 named AI skips · 16 rinks · 8 shot
calls** — every count is real in the shipped tables. Eight stones a team per
end, alternating, hammer to the team that did not score, blank ends keep the
hammer, only the closest team scores, hog-line and back-line removals, and an
extra end if it is tied after ten. The opposing skip announces its NEXT/THEN
plan and searches simulated deliveries with the real physics before throwing;
each of the 24 skips has a hometown, a personality (aggression / draw /
takeout / sweep) and a line they say at the hack. Each of the 16 rinks changes
ice friction, curl, bank strength and board bounce.

Entered in make.fun's best curling game bounty:
https://make.fun/bounty/best-curling-game-20261228-2125

## How to play

- **Mouse** — aim line (the dashed carve shows the simulated delivery)
- **W / S** — weight · **A / D** — spin
- **SPACE** — throw, then **hold SPACE + wiggle the mouse** to sweep hard
- **1–8 or click** — shot call: Draw, Guard, Takeout, Hit + Roll, Freeze,
  Raise, Peel, Wick In
- **H** help · **P** pause · **M** mute

Pick your opponent skip and rink on the title screen, then start the match.
All sound is synthesized with WebAudio — granite rumble, stone clack, board
thud, brush swish, crowd swell. No audio files, no network, no build step.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static file server in desktop Chrome.

Screenshot states (real renders of the game code): `?demo=cover`, `?demo=aim`,
`?demo=sweep`, `?demo=score` — see `shots.json`.

## Layout

- `game/` — static files, plain canvas 2D, one job per source file in
  `game/src/` (data tables, physics, match rules, AI planner, renderers,
  audio synth, demo states, main loop)
- `screenshots/` — the four entry screenshots, cover first
- `main.ts` — make.fun hand-in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
  (`MAKEFUN_OUTPUT_DIR=out node main.ts` locally)
- `serve.ts` — tiny static server for local play

MIT licensed; see `LICENSE`.
