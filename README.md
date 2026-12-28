# Bend the Sheet — curling on an L-shaped sheet: ride the bend or hit the boards (10 ends · 16 stones/end · 18 skips · 12 rinks · 6 shot calls)

![make.fun competition](https://make.fun/badge/best-curling-game-20261228-2125.svg)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/sholaah/bend-the-sheet-curling/reward.svg)

Entered in [best-curling-game-20261228-2125 on make.fun](https://make.fun/c/best-curling-game-20261228-2125).

The ice sheet bends 90 degrees. You deliver from the hack at the bottom of a vertical
lane, the lane turns a banked corner, and the house sits around the bend. Every stone
must ride the bend: spin carves the cambered corner, sweeping stretches the slide and
bends the line, and the boards are waiting for anyone who gets either wrong.

## How to play

- **Pick your opponent and rink** on the title screen (arrow keys, ENTER to start):
  18 named AI skips with different aggression, draw weight, takeout accuracy and
  sweeping discipline, across 12 rinks that vary ice speed, curl, bank carve and
  board bounce.
- **Shot calls (keys 1–6):** Draw, Guard, Takeout, Hit+Roll, Freeze, Raise. Picking
  one retargets the simulated guide line and suggests weight/spin; override freely.
- **Aim** with the mouse, **weight** with W/S (draw ≈ 52, guard ≈ 44, takeout ≈ 74),
  **spin** with A/D (−3…+3; +1 rides the bend, 0 runs wide, +2/+3 dive inside and
  roll, −1 finds the boards).
- **Throw** with SPACE or click, then **hold SPACE / mouse (or wiggle) to sweep** —
  sweeping visibly bends the line and extends the slide, brush trail and all.
- **Real curling rules:** 10 ends, 8 stones per team per end alternating, hammer
  (last stone) to the team that did not score, blank end keeps the hammer, only the
  closest team scores, hog-line and back-line removals, extra end if tied.
- The AI skip announces its plan — **NEXT / THEN** — and searches real simulated
  deliveries to execute it. H help, P pause, M mute (synthesized WebAudio: granite
  rumble, takeout clack, brush noise, crowd murmur).

## Run it

Static files, no build step, no network: serve `game/` with any static server, or
`node serve.ts` and open http://localhost:8080. Demo states for screenshots:
`?demo=cover`, `?demo=aim`, `?demo=sweep`, `?demo=score`.

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set locally) copies `game/` and
`screenshots/` to the output and writes the make.fun dossier.

## Layout

- `game/src/data-skips.js` — the 18 AI skips and their personalities
- `game/src/data-rinks.js` — the 12 rinks and their ice
- `game/src/data-shots.js` — the 6 shot calls, match shape
- `game/src/physics.js` — L-sheet geometry, friction, curl, bank carve, collisions
- `game/src/match.js` — ends, hammer, traditional scoring
- `game/src/ai-skip.js` — NEXT/THEN planning and simulated shot search
- `game/src/render-sheet.js` / `render-hud.js` / `render-screens.js` — drawing
- `game/src/demo-states.js` — deterministic screenshot states
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/main.js` — loop, input, state machine

MIT licensed; see `LICENSE`.
