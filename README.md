[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/c6mnxczqw8-beep/makefun-lullock-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/c6mnxczqw8-beep/makefun-lullock-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — Moon Dial, the bedtime puzzle

One slow rotating puzzle for the last minutes of the day.
Twelve moon tiles ring a full moon; each tile's crescent starts
turned away, and you turn the tiles one slow quarter turn at a
time — click a tile, or select it and use the arrow keys — until
every crescent faces the moon.

As the moons come home, the whole scene dims and the ambient
pad quiets with it: the light is a function of how many tiles
have settled, so it falls smoothly and never jumps. When the
last moon settles, the session closes on a short breathing cue —
a soft circle swelling and sinking through three slow breaths —
and then rests at a good-night screen. There is no score, no
timer, no fail state and nothing fast anywhere in it.

The app is plain static files under `game/` (no build step, no
network). `main.ts` hands it in: it copies `game/` and
`screenshots/` to the output directory and writes the dossier.
Serve it locally with `node serve.ts`, then open
http://localhost:8080.

The screenshots are real renders of this code, staged with the
app's own `?shot=` scenes: the bright opening under the title,
the night well fallen with eight of twelve moons home and one
caught mid-turn, and the closing breathing cue at its dimmest.
