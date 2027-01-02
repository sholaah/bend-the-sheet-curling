# BEND THE SHEET — curling on a sheet bent 90 degrees into an L

[![make.fun competition](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

A complete curling match played on a sheet that is not straight. You deliver
from the hack at the bottom of a vertical corridor, bank the stone around a
90-degree corner, and only then does it run down the horizontal corridor into
the house. Weight that is greedy bounces off the boards. Spin that is wrong
curls you into the inner wall. The brush trail behind the stone is curved
because the road is curved.

## What is in the game

- **10 ends**, 8 stones per team per end, alternating deliveries, hammer to
  the team that did not score, blank end keeps the hammer, only the closest
  stone's team scores, extra end if tied after ten.
- **24 named AI skips**, each with a hometown, aggression / precision /
  patience / flair parameters, and a line they say when they plan a shot.
  The AI announces its NEXT and THEN intentions on the arena scoreboard and
  chooses shot, weight and spin by simulating deliveries with the same
  physics the player uses.
- **16 rinks**, each with its own friction, curl, bank and board-bounce
  parameters, from glassy championship ice to a bumpy community hall.
- **8 shot calls** on the hotbar: Draw, Guard, Takeout, Hit + Roll, Freeze,
  Raise, Peel, Wick In. Each call sets a target line, a recommended weight
  band and a spin hint; you still throw the stone yourself.
- Physics along the bent path: path-parameter travel with lateral offset,
  spin-driven curl, sweeping that cuts friction and straightens the line,
  board bounces that can put a stone out of play, and stone-on-stone
  collisions that move both stones.
- Synthesised WebAudio sound (stone rumble, brush swish, stone clack, crowd
  swell). No audio files, no network, no dependencies.

## How to play

- Title screen: pick your AI skip opponent and rink with the mouse or arrow
  keys, then start the match.
- Mouse: aim the dashed line (it follows the L to the house).
- `W` / `S`: weight up / down. `A` / `D`: spin left / right.
- `1`-`8`: choose a shot call.
- `SPACE`: throw. After release, hold `SPACE` and wiggle the mouse (or tap
  `A`/`D` quickly) to sweep — sweeping carries the stone farther and holds
  its line around the corner.
- `H`: help overlay. `P`: pause. `M`: mute.

## Run it

Open `game/index.html` in a browser, or serve the folder:

```sh
deno run --allow-net --allow-read serve.ts   # http://localhost:8077
```

Demo states used for the screenshots: `?demo=cover`, `?demo=aim`,
`?demo=sweep`, `?demo=score`.

## Layout

- `game/` — the static game (canvas 2D, plain scripts, one job per file).
- `main.ts` — builds the make.fun dossier into `MAKEFUN_OUTPUT_DIR`.
- `serve.ts` — tiny static server for `game/`.
- `shots.json` — the four screenshots and the demo state behind each.
