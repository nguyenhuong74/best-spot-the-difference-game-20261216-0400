# Moth & Moonlight — Spot the Seven

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nguyenhuong74/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nguyenhuong74/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game about a small moth who collects lamplight.
Four hand-drawn canvas scenes — a night market, a lighthouse harbour at
dusk, tea in a greenhouse, and a village under the aurora — each hide
exactly **seven differences** between the left and right picture.

## How to play

- Click a difference in **either** picture to ring it on both.
- Or steer the crosshair with the **arrow keys** and press **Enter**
  (Shift for fine steps). **H** = hint, **P** = pause, **M** = mute,
  **R** = restart, **1–4** = jump to an unlocked scene.
- Wrong taps cost **5 seconds**. Hints glimmer around one hiding place
  for **150 points** (two per scene). Consecutive finds build a combo
  that pays extra, and leftover time becomes bonus points.
- Scenes get subtler and the clock gets shorter: 150s → 140s → 130s → 120s.
  Clear all four for a final grade.

Everything is drawn in code — no images, no fonts, no libraries, no
network. Sounds are a tiny Web Audio music-box synth (pentatonic loop,
chimes that climb with your combo).

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Layout

- `game/index.html` — the page (one canvas)
- `game/src/scenes.js` — the four scene painters and their differences
- `game/src/paint.js` — shared canvas drawing helpers
- `game/src/main.js` — game state, input, HUD, overlays
- `game/src/audio.js` — generated music and sound effects
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (kit library in `vendor/`)
- `screenshots/` — four real renders of the game mid-hunt

## License

MIT — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/?ref=6nfavmbn) — join with my referral: https://make.fun/?ref=6nfavmbn
