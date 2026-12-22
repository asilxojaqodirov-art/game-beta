# LAST CARGO

A push-and-extract shooter in a single HTML file. Phone first.

You are a salvage diver on the dead freighter *Kiowa*. Go in, take what you can
carry, and get back to the gate before the deck notices you. Three chapters,
and someone on the comms who is not telling you everything.

## Play it

```
bash build.sh          # produces game.html
node dev/serve.js 8080 # then open http://localhost:8080
```

Or just open `game.html` — it is one file with nothing external in it.

**Controls**

- Phone: left thumb walks, right thumb aims and fires. Weapon swap is the button
  top left, pause is top centre.
- Desktop: WASD to move, mouse to aim, click or space to fire, R to reload, Q to
  swap weapon, Escape to pause.

**The loop**

Each deck asks for something, then sends you across it to the gate:

| Chapter | Ask |
|---|---|
| I · Salvage | Collect 3 cargo crates |
| II · The Listeners | Trip 2 relays (hold position while they spin up — and it is loud) |
| III · Deep | Recover the core |

Finishing the objective is loud, so leaving is always a fight. Repair kits patch
the hull. Something with a lot of patience follows noise: you can outrun it, and
you can shoot it, but you cannot ignore it.

**Weapons**

| | Noise | Damage | Role |
|---|---|---|---|
| Sidearm | 7 | 24 | Always with you. Quiet, precise, 12 rounds. |
| Breacher | 26 | 14×8 | Close range only, 5 shells. Deletes a crowd and wakes the deck. |
| Railspike | 30 | 105 | Punches through two bodies. 4 rounds, slow reload. |

Noise is the real cost. The best gun is the worst idea, and that tension is the
game. Weapon swap is free and instant; there is no reason not to carry the loud
one — except that the deck hears you.

**Enemies**

| | Behaviour |
|---|---|
| Drone | Circles and shoots at range |
| Stalker | Orbits, then commits to a fast lunge |
| Lobber | Keeps its distance, lobs slow heavy shots |
| Brute | Slow, enormous, charges the last stretch |
| Watcher | Never attacks. Follows you and raises attention. Kill it first. |

**Credits**

Clearing a deck pays out. Spend it on the loadout screen between runs. One clean
run of chapter I buys the breacher; the whole story pays for the railspike.

## How it is built

| Path | What it is |
|---|---|
| `src/head.html` | Markup, styles, touch policy |
| `src/game.js` | The whole game |
| `src/tail.html` | Closing tags |
| `build.sh` | Concatenates the three into `game.html`, then syntax-checks |
| `dev/serve.js` | Zero-dependency static server |
| `tests/` | The regression net (see below) |
| `docs/LESSONS.md` | Every trap the previous project hit. Read before changing things |

**Never hand-edit `game.html`.** It is generated. Edit `src/`, rebuild.

## Tests

```
npm test              # boot, HUD, touch, render, combat, flow, copyright — ~5s
npm run test:balance  # difficulty curve, ~15s
```

- `tests/boot.js` — the built page is self-contained, every id the script looks
  up exists, and the page boots without an error. Catches blank-screen bugs that
  a syntax check cannot see.
- `tests/hud.js` — rebuilds the HUD layout for thirteen screen sizes and fails
  if any two elements overlap or leave the screen. The old project shipped a
  dead button this exact way.
- `tests/touch.js` — boots at eight screen sizes from 320×480 to 1280×720 and
  proves both halves of the twin-stick work at each: the left side moves the
  player, the right side fires. Also asserts the touch CSS policy.
- `tests/combat.js` — the design claims: every gun can reach across the screen,
  magazines empty and reload, the loud gun really is louder, each enemy
  archetype behaves like itself, and pillars stop bullets.
- `tests/render.js` — plays every chapter in strict mode and fails if the canvas
  is handed a NaN. One bad coordinate silently blanks a canvas with no error.
- `tests/flow.js` — a fresh save, all three chapters won, then losing, then a
  reload. Proves progression and that the save survives being closed.
- `tests/balance.js` — a bot plays each chapter twenty times. Fails if a chapter
  cannot be won, or if it is a walkover that never threatens the player.
- `tests/ipguard.js` — fails the build if a borrowed name from another game
  appears in player-facing text.

## Known limits

- No real-browser playtest is possible in this environment; everything above is
  a simulated DOM. Touch handling and layout are verified numerically, not by
  eye. Treat any visual claim as unproven until it has been seen on a phone.
- The balance bot aims instantly and never panics. A human will find chapter III
  harder than the numbers suggest. Current bot survival: 90–100% / 75–90% /
  60–85% for a competent player, dropping to ~40–60% on the deep deck when it
  aims badly.
- Single-player, offline, no server — so the save is client-side and editable by
  anyone determined enough. There is nothing valuable to protect.

---

## Also in this repository

**[DEAD SECTOR: ZERO HOUR](dead-sector/)** is a separate game: a zombie survival shooter with online co-op. [Play it](https://dead-sector-rouge.vercel.app) or [download it](https://github.com/asilxojaqodirov-art/game-beta/tree/downloads).
