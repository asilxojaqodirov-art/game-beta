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

## What is deliberately not here

- No shop, no currencies, no upgrade tree. The old project had three parallel
  progression systems and they fought each other.
- No weapon variety yet. One gun, tuned. Variety is the next layer, not the
  first.
- No server. Single-player and offline; the save is client-side.

## Next steps, in order

1. Real-device playtest. Nothing else matters until this happens.
2. Weapon variety — two more guns with genuinely different noise profiles, since
   noise is the game.
3. A reason to go back to cleared decks (salvage left behind, riskier crates).
4. Chapter IV+, or a reason the story ends where it does.
