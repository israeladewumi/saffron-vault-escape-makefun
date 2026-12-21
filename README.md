# SAFFRON VAULT: every lock opens by scent, follow the spice trail - 12 rooms, 36 chained locks, 48 hidden clues, 96 medals, 4 modes

![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/israeladewumi/saffron-vault-escape-makefun/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/israeladewumi/saffron-vault-escape-makefun/reward.svg)

An original browser escape room game entered in
[make.fun's best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600)
(competition `best-escape-room-game-20261221-1600`).

**The one rule: every lock opens by scent — follow the spice trail,
each wrong jar resets the dial.** You are locked in a Lagos spice
merchant's vault before dawn. One room fills the frame: shelves of
labelled spice jars, four stencilled sacks, a painting, a ledger
desk, and a door held by three chained locks.

- **12 rooms** in 4 wings (Pepper, Cardamom, Saffron, Cinnamon),
  each procedurally re-seeded: new code, new trail, new hiding jar
- **36 chained locks** — a brass key hidden in a jar opens the
  drawer (lock 1), the sack weights in plain sight are the keypad
  code (lock 2), and the crank from the drawer turns the scent
  dial through the painting's three-spice trail (lock 3)
- **48 hidden clues** — sack weights, ledger margins, painting
  labels and jar-lid inscriptions, four per room
- **96 medals** — eight measured feats per room (Swift Nose,
  Unaided, True Trail, Light Touch, Plain Sight, Sharp Eye,
  Hot Streak, Before Dawn) on the vault atlas
- **24 spices** in the collection, from saffron and smoked paprika
  to grains of paradise and alligator pepper
- **4 modes**: Story Vault, Dawn Rush (90 seconds a room), Scent
  Master (no hints, double penalties), Daily Vault (seeded daily)
- Inventory of everything you find, a clue notebook, hints, streak
  scoring with the maths on screen (`12,000 x STREAK x MODE`),
  timers, and WebAudio jar clinks, keypad chirps and tumblers

## Play

```sh
node serve.ts   # then open http://localhost:8080/
```

Or open `game/index.html` in desktop Chrome. No build step, no
network: every file the game loads lives under `game/`.

Controls: click jars, sacks, painting, drawer, keypad, dial and
door; keys 0-9 type the keypad code, H hint, A vault atlas,
R restart, Tab+Enter plays without a mouse.

## Layout

- `game/` — the static game (one job per file under `game/src/`:
  config, spices, rooms, medals, state, render-room, render-hud,
  input, audio, shots, selftest, main)
- `screenshots/` — four 1280×720 renders of the game itself
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`,
  writes `dossier.json` via the kit's `vendor/makefun-game.ts`)
- `tools/smoke.mjs`, `tools/playtest.mjs`, `tools/shots.mjs` —
  checks and screenshot capture I ran before entering

Repository: `israeladewumi/saffron-vault-escape-makefun`.
GitHub About: homepage
`https://make.fun/bounty/best-escape-room-game-20261221-1600`,
topic `makefun`.

MIT licensed; see `LICENSE`.
