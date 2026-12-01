# Mossgrove Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/shiyingusa/gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/shiyingusa/gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An entry for the [best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200) on make.fun.
Play it on make.fun, or join the fun yourself with my referral link: https://make.fun/r/4yvngmf0

## The game

**Mossgrove Garden** is a complete little gardening game that runs offline in a
desktop browser from static files. You tend 24 beds through a whole year —
four seasons of ten days each — planting seeds, watering them with your
watering can, pulling weeds, shooing aphids, and harvesting ripe crops for
coins.

Every crop has its own schedule and its own favourite season:

| Crop | Seed | Sells for | Grows in | Loves |
| --- | --- | --- | --- | --- |
| Turnip | 2 | 5 | 2 days | Spring |
| Carrot | 3 | 8 | 3 days | Autumn |
| Sunflower | 4 | 10 | 3 days | Summer |
| Tomato | 5 | 14 | 4 days | Summer |
| Pumpkin | 8 | 24 | 5 days | Autumn |

A crop grows one day faster in its favourite season; winter slows every crop
by a day. A watered bed grows overnight; a bed left dry two days in a row
withers. Weeds steal a bed's water, aphids nibble its growth — both need
your hand. The year ends after day 40, and your score is your harvest.

## How to play

- **Mouse:** click a bed to plant the selected seed; click a planted bed with
  the watering can to water it; click a ripe crop to harvest it.
- **Seed pouch (left):** click a seed row to pick it — click the picked seed
  again to buy one more. Keys **1–5** pick seeds too.
- **Tools:** **W** watering can, **H** hand (pull weeds, shoo aphids, clear
  withered plants, pick ripe crops).
- **R** or click the pond to refill the watering can.
- **Space** (or the End Day button) ends the day: watered crops grow overnight.
- **M** toggles sound.

## Screenshots

The cover shows the garden mid-spring: beds at several stages of growth, the
watering can in hand, the seed and harvest inventory, and the season calendar
on screen.

## Running it locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external libraries: every script,
image and sound is drawn or synthesized by the game's own code under `game/`.

## Layout

- `game/index.html` — the page and canvas.
- `game/src/config.js` — crops, seasons and tuning.
- `game/src/state.js` — the game state.
- `game/src/logic.js` — planting, watering, harvesting, days and seasons.
- `game/src/plants.js` — how each crop looks at every stage, plus the can.
- `game/src/render.js` — everything drawn: HUD, beds, calendar, screens.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — synthesized sounds (WebAudio, no files).
- `game/src/main.js` — bootstrap and game loop.
- `main.ts` — the make.fun hand-in program (Node 22, standard library only).
- `screenshots/` — real renders of the game running in a browser.

## License

MIT — see [LICENSE](LICENSE).
