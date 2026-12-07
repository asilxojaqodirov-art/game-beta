# HANDOFF — independent review of LAST CARGO

You are reviewing a finished game build. Your job is to **find what is wrong
with it**, not to be agreeable. The build has already passed its own test suite;
your value is in finding what that suite cannot see.

Write your findings as a report. Do not modify the code unless explicitly asked
to at the end.

---

## 1. What the project is

**LAST CARGO** — a top-down push-and-extract shooter delivered as **one
self-contained HTML file**. Mobile-first (landscape phone is the target), no
network at runtime, no external assets, no build tooling beyond a shell script.

The player is a salvage diver on a dead freighter. Each of three decks gives an
objective, then sends the player across the deck to a gate. Noise raises an
"attention" meter; high attention summons a pursuer that can be outrun or shot
but not ignored.

**Repository:** `https://github.com/asilxojaqodirov-art/game-beta`
Public. Default branch `main`.

**Read this first — the constraint that shapes everything:**
`docs/LESSONS.md` records the traps a previous, deleted version of this project
fell into. Every one is a real bug that shipped. Judges should read it because
several design choices only make sense as defences against those failures.

---

## 2. Where the code is

| Path | What it is |
|---|---|
| `src/game.js` | The entire game, ~2160 lines, one IIFE |
| `src/head.html` | Markup, CSS, touch policy |
| `src/tail.html` | Closing tags |
| `build.sh` | Concatenates the three into `game.html`, then `node --check` |
| `game.html` | The built artefact (~77.8 KB). **Generated. Never edit.** |
| `dev/serve.js` | Zero-dependency static server |
| `tests/` | 8 files, the regression net |
| `docs/DESIGN.md` | Design intent and the reasoning behind each tuning choice |
| `docs/LESSONS.md` | The trap list from the previous project |

Commit at time of handoff: `0800747` on `main` and on
`arena/1a725a56-game-beta`.

---

## 3. How to run it

```bash
git clone https://github.com/asilxojaqodirov-art/game-beta.git
cd game-beta
bash build.sh              # regenerates game.html
npm i --no-save jsdom      # only dependency the tests need
npm test                   # 316 checks, ~5 seconds
npm run test:balance       # difficulty curve, ~15 seconds, stochastic
node dev/serve.js 8080     # then open http://localhost:8080
```

Node 22 was used. Nothing else is installed or required.

**Expected results:**

```
boot: 43/43      hud: 122/122    touch: 94/94
render: 5/5      combat: 20/20   flow: 32/32
ipguard: clean (3 files scanned, 23 terms)
```

`test:balance` prints a three-column survival table and passes 10/10, but **is
stochastic** — it plays 30 bot runs per chapter, three times over. Expect a few
points of variance between runs. If a single check fails, run it again before
concluding anything; if it fails twice, it is real.

The three columns are: **skilled** (aims almost perfectly), **sloppy** (aims
badly and often misses) and **passive** (never fires at all). The passive column
is the honest test of whether enemies are a threat.

---

## 4. What to judge — the specific claims being made

Attack these. Each is a claim the build asserts about itself.

### 4.1 The core design claim

> Noise is the real cost. The gun that solves the fight is the gun that summons
> the pursuer.

Weapons: sidearm (noise 7, 24 dmg, 12 rounds), breacher (noise 26, 14×8 pellets,
5 shells, short range), railspike (noise 30, 105 dmg, pierces 2 bodies, 4
rounds). Credits earned by clearing decks buy them.

**Is this tension real, or is the loud gun simply worse?** If there is never a
situation where the breacher or railspike is the correct choice, the trade-off
is decorative. Check whether the economics work: does the game actually push you
toward the loud options, or can you finish everything with the starting pistol?

### 4.2 Is it actually playable on a phone?

Touch is twin-stick: left 45% of the screen is a floating movement stick, the
right side aims and fires. Pause and weapon-swap are DOM buttons positioned by
the same layout code the canvas uses.

**The build has never been played on real hardware.** No browser could be
installed in the authoring environment (downloads blocked), so touch, layout and
rendering are verified numerically, not visually. If you can run it on a real
device or a real browser, that is the single most valuable thing you can
contribute. Look for: unreachable controls, HUD collisions, text too small,
anything that only shows up at real pixel density.

### 4.3 Are the enemies meaningfully different?

Five archetypes: drone (circles and shoots), stalker (orbits then lunges),
lobber (keeps distance, slow heavy shots), brute (slow, huge, charges the final
stretch), watcher (never attacks, raises attention while it sees you).

**Do they demand different responses, or is every fight resolved the same way?**
The concern is that they are five skins on "approach and attack".

### 4.4 Is the difficulty curve honest?

Measured at handoff over 30 runs per chapter, three consecutive runs:

| | Ch I | Ch II | Ch III |
|---|---|---|---|
| Skilled | 93–97% | 90% | 47–63% |
| Sloppy | 97–100% | 80–83% | 27–47% |
| Passive (never fires) | 0% | 0% | 0% |

Chapter I is deliberately forgiving — it is a tutorial, and an earlier version
of the test that demanded the player take damage there was replaced, because a
gentle first deck is a feature. What the reach is pinned to instead is that
ignoring the game entirely is always fatal.

Two things to interrogate:
- The bot aims instantly and never panics, so the skilled column is an **upper
  bound** on human performance. Is chapter III at ~50% too hard for a person?
- Chapter II has bounced between 63% and 90% across runs, which is more variance
  than a well-tuned deck should have. Is its difficulty stable or is it a coin
  flip?

### 4.5 Does the fiction earn its place?

Story is delivered in 4–6 line comms exchanges between runs, from "Mira" on the
dock. It resolves: the distress call is coming from a ship that was already
scuttled. Beats play once and never repeat.

**Does the writing land, or is it scenery?** Is the reveal set up well enough to
mean anything? Would a player who skips reading miss anything that matters?

### 4.6 Code quality under the constraints

The game is one IIFE. Only `window.__NS` is exposed, because inline HTML
handlers can only reach globals. State is a live accessor, not a snapshot.

Judge: is this maintainable at 2160 lines? Is the closure-with-namespace pattern
justified, or is it anti-cheat theatre in a single-player offline game? Is there
anything that will not survive a fourth chapter?

---

## 5. What is already known to be imperfect

Do not spend your budget rediscovering these. They are recorded deliberately.

| Known issue | Status |
|---|---|
| Chapter I is forgiving by design | A tutorial. The pin is that a passive player always loses |
| No real-device playtest has ever happened | Structural limit of the authoring environment |
| The save is client-side and editable | Accepted; nothing of value to protect |
| The balance bot is not a human | Tuning is directional, not exact |
| Only three deck layouts, no procedural generation | Scope choice, not an oversight |
| `tests/hud.js` duplicates the HUD layout maths instead of calling it | Deliberate: a test that calls the code it tests cannot catch a layout error in it |
| `tests/balance.js` is stochastic | Uses 20 trials; a 12-point margin is demanded, not an exact ordering |

**Specifically do not report:** "there is no real browser test" or "the tests
don't prove it looks good" as a finding. That is already stated plainly in the
README and in §4.2 above. If you can *provide* a real browser test, that is a
contribution; noting its absence is not.

---

## 6. Rules of engagement

1. **Verify claims by running things.** Do not infer behaviour from reading. The
   whole point of this exercise is independent measurement.
2. **Report what you actually observed**, with the command or the number that
   showed it. "The HUD looks cluttered" is worth little; "at 320×480 the cargo
   pips overflow the panel by 6px" is worth a lot.
3. **Do not fix anything yet.** Findings first, then the owner decides. Several
   previous "improvements" were reverted for being unrequested.
4. **If you change a tuning constant to test a hypothesis, revert it before
   reporting**, and say what you tried.
5. Separate **bugs** (broken) from **design disagreements** (working as intended
   but you would do it differently). Both are useful; conflating them is not.

---

## 7. What a good report looks like

Ranked by severity, each item with evidence:

```
BUG — reload can be triggered twice with one keypress
  Repro: hold R while empty
  Observed: reloadT resets, losing 0.4s
  Location: src/game.js:~700
```

Then, separately:

- **Playability verdict** — would you keep playing? Where did you stop and why?
- **The single change with the highest impact**, if only one were made.
- **What the test suite fails to cover** that a player would notice.

The most useful thing you can tell the owner is something the build does not
already say about itself.
