# SAFFRON VAULT: every lock opens by scent, follow the spice trail past Auntie Bisi - 12 rooms, 36 chained locks, 48 clues, 144 medals, 36 spices, 6 modes

![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/israeladewumi/saffron-vault-escape-makefun/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/israeladewumi/saffron-vault-escape-makefun/reward.svg)

An original browser escape room game entered in
[make.fun's best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600)
(competition `best-escape-room-game-20261221-1600`).

**The one rule: every lock opens by scent — follow the spice trail,
each wrong jar resets the dial.** You are locked in a Lagos spice
merchant's vault before dawn, and Auntie Bisi the vault keeper is
watching every lock with her lantern and key ring. One room fills
the frame: shelves of labelled spice jars, four stencilled sacks,
a painting, a ledger desk, and a door held by three chained locks.

- **12 rooms** in 4 wings (Pepper, Cardamom, Saffron, Cinnamon),
  each wing rebuilt in its own geometry — arch shape, wall motif,
  floor pattern and painting scene — and each room re-seeded:
  new code, new trail, new hiding jar
- **36 chained locks** — a brass key hidden in a jar opens the
  drawer (lock 1), the sack weights in plain sight are the keypad
  code (lock 2), and the crank from the drawer turns the scent
  dial through the painting's three-spice trail (lock 3)
- **48 clues** — sack weights, ledger margins, painting labels
  and jar-lid inscriptions, four per room, hiding in plain sight
- **144 medals** — twelve measured feats per room (Swift Nose,
  Unaided, True Trail, Light Touch, Plain Sight, Sharp Eye,
  Hot Streak, Before Dawn, Clean Hands, Keeper Unasked, Market
  Bell, Heavy Pockets) on the vault atlas wall
- **36 spices** in the collection, from saffron and smoked paprika
  to grains of paradise, alligator pepper, suya spice and dawadawa,
  every one named on the atlas and ringed on the scent dial
- **6 modes**: Story Vault, Dawn Rush (90 seconds a room), Scent
  Master (no hints, double penalties), Daily Vault (seeded daily),
  Night Market (120 seconds, two hints), Keeper's Terms (75
  seconds, no hints, x4 score)
- A signature prop in every room — pepper mill, ledger stack,
  brass scales, ice blocks, tea pots, wax seal press, counting
  abacus, perfume bottles, market lanterns, cinnamon bundles,
  export crates, dawn window — so the 12 rooms read as 12 places
- A scent-dial close-up (click the dial's zoom plate or press Z):
  lock 3 at reading size, next scent named huge, the three-scent
  trail as a chain, and the wrong-scent risk priced in the open
- Auntie Bisi herself: her eyes follow the lock you should work
  on, her speech bubble states the true next step, and clicking
  her (or pressing K) asks for a nudge — exact answers still cost
  a hint, she is kind, not careless
- The scent dial is ringed with spice names printed on its face,
  so the trail is read by name, never by colour alone
- Inventory of everything you find, a clue notebook, hints, streak
  scoring with the maths on screen (`25,000 x STREAK x MODE`,
  paid exactly as printed), timers, and WebAudio jar clinks,
  keypad chirps and tumblers

## Play

```sh
node serve.ts   # then open http://localhost:8080/
```

Or open `game/index.html` in desktop Chrome. No build step, no
network: every file the game loads lives under `game/`.

Controls: click jars, sacks, painting, drawer, keypad, dial, door
and Auntie Bisi; keys 0-9 type the keypad code, K ask the keeper,
H hint, A vault atlas, Z dial close-up, R restart, Tab+Enter
plays without a mouse.

## Layout

- `game/` — the static game (one job per file under `game/src/`:
  config, spices, rooms, medals, keeper, state, canvas-kit,
  render-room, render-keeper, render-dial, render-hud, input,
  audio, shots,
  selftest, main)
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
