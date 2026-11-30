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

- Phone: left thumb walks, right thumb aims and fires. Pause is the button top
  centre.
- Desktop: WASD or arrows to move, mouse to aim, click or space to fire, Escape
  to pause.

**The loop**

Cargo crates open the gate once your hold is full. Carrying cargo is loud, so
leaving is always a fight. Repair kits patch the hull. Something with a lot of
patience follows noise — you can outrun it, and you can shoot it, but you cannot
ignore it.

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
npm test              # boot, touch, render, story flow, copyright — ~4s
npm run test:balance  # difficulty curve, ~7s
```

- `tests/boot.js` — the built page is self-contained, every id the script looks
  up exists, and the page boots without an error. Catches blank-screen bugs that
  a syntax check cannot see.
- `tests/touch.js` — boots at eight screen sizes from 320×480 to 1280×720 and
  proves both halves of the twin-stick work at each: the left side moves the
  player, the right side fires. Also asserts the touch CSS policy.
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
  harder than the numbers suggest.
- Single-player, offline, no server — so the save is client-side and editable by
  anyone determined enough. There is nothing valuable to protect.
