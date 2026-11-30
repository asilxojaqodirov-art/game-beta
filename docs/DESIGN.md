# LAST CARGO — design

## The one sentence

You are a salvage diver on a dead freighter: go in, take what you can carry, get
out before the deck notices you.

## Why this is a rebuild and not a rename

The previous project failed because a rename is not a rebuild. This one keeps
the *genre* the user asked for and changes everything that made the old one
tired:

| Then | Now |
|---|---|
| Endless waves on an open map | Three finite decks with an objective and an exit |
| Enemies as an obstacle course | Noise as the actual enemy: attention, not health bars |
| Story as flavour text on menus | Story told in comms between runs, one voice, unresolved |
| Rich sprite art (now deleted) | Drawn shapes: glow, motion, palette |

## The loop

1. Enter a deck. Your hold is empty.
2. Collect cargo crates. Each one is a small risk: they are scattered away from
   the gate.
3. The hold fills and the gate opens — and the deck answers, because carrying
   cargo is loud.
4. Cross to the gate. Survive the crossing.
5. Bank it. Read what the comms has to say. Go deeper.

## Attention, not health

The tension is not "can I kill this" but "how much noise have I made".

- Firing, sprinting and carrying cargo all raise attention.
- Attention decays when you move quietly. Standing still is a strategy.
- Past a threshold, a pursuer arrives: slower than a walking player, so it is
  always outrunnable, but it denies the area you wanted to cross.
- It can be shot, and it comes back. It is pressure, not a boss.

## Difficulty

Verified by `tests/balance.js`, which plays each chapter twenty times with a bot.
Current curve for a competent bot: chapter I ~100%, II ~95%, III ~75–95% with
real damage taken. A careless bot drops to ~60–85% on III.

Target for a human: chapter I is a tutorial you can lose by being careless;
chapter III is a fight.

Enemies are ranged as well as melee — a pure melee chaser is free target
practice because the player out-ranges it. The deck also maintains a floor of
enemies, so it cannot be cleared and then walked across empty.

## Chapters

| | Deck | Twist |
|---|---|---|
| I | SALVAGE | Learn the rules. Forgiving. |
| II | THE LISTENERS | The pursuer learns where you are faster. |
| III | DEEP | A core to recover instead of cargo. Touching it opens the gate at the far end. |

## Story

Told in four to six line exchanges between decks, by Mira, the voice on the
comms. Nothing is explained that the player does not need, and the last line
reframes everything before it:

> "It's a distress call. From a ship we already scuttled."

Beats are stored once (`S.seen`) so they play the first time and never repeat.
Winning and losing have separate beats — losing is not a dead end, it is a
different conversation.

## Weapons

Three, each answering a different version of "how much noise can I afford".

| | Noise | Role |
|---|---|---|
| Sidearm | 7 | default, precise, always loaded |
| Breacher | 26 | close-range burst, deletes a crowd, wakes the deck |
| Railspike | 30 | pierces two bodies, slow, expensive |

The loadout screen sells them for credits. There is exactly one currency
(credits) and one place to spend it. That is deliberate: the previous project
failed partly by stacking three progression systems that fought each other.

**Ordering rule:** noise rises with power. The gun that solves the fight is the
gun that summons the pursuer. If this is ever inverted the whole design
collapses, so `tests/combat.js` asserts the ordering directly.

## Enemies

Five archetypes, chosen so each demands a different response:

- **Drone** — circles and shoots. Punishes standing still.
- **Stalker** — orbits, then commits to a lunge. Punishes losing track of it.
- **Lobber** — keeps its distance, slow heavy shots. Punishes closing badly.
- **Brute** — slow, huge, charges the final stretch. Punishes being cornered.
- **Watcher** — never attacks, raises attention while it sees you. Punishes
  treating a fight as a shooting gallery.

Chapter I introduces three, chapter II adds the watcher, chapter III adds the
brute.

## Objectives

Each deck asks for something different, so the run does not become one repeated
chore:

- **Cargo** — collect and carry. Rewards route planning.
- **Relays** — hold position while a ring fills, and it is loud while it fills.
  Rewards timing and clearing space first.
- **Core** — one heavy item at the far end. Rewards the whole trip.

Completion pays a fee regardless of type. Tying the only reward to cargo meant
chapter II, which asks for relays, paid nothing for a clean clear — that shipped
for one build and is now covered by `tests/flow.js`.

## What is deliberately not here

- No upgrade tree, no skill points, no second currency. Credits and a loadout.
- No server. Single-player and offline; the save is client-side.
- No procedural decks yet. Three hand-tuned layouts is the right scope until
  someone has actually played them on a phone.

## Next steps, in order

1. Real-device playtest. Nothing else matters until this happens.
2. Weapon variety — two more guns with genuinely different noise profiles, since
   noise is the game.
3. A reason to go back to cleared decks (salvage left behind, riskier crates).
4. Chapter IV+, or a reason the story ends where it does.
