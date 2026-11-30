# LESSONS FROM DEAD SECTOR / HOLLOW ORBIT

Everything here was learned the hard way across ~140 rounds of building and
fixing. The old project is deleted. This page is all that survives.

Nothing below is code you must copy — it is a list of traps, so the new game
does not re-earn them.

---

## 1. The shape that worked

- **One self-contained HTML file.** No CDNs, no external images, no `fetch`.
  Everything — art, fonts, CSS, JS — inlined as data URIs. The single file
  loads instantly, works offline, and is one thing to send someone.
- **Built from parts, never hand-edited.** A tiny `build.sh` concatenates
  `src/head.html` + `src/game.js` + `src/tail.html` into the one file, then
  runs `node --check`. If you edit the big HTML directly, the next build
  silently overwrites your work. This happened more than once.
- **A guard in the build:** `head.html` must end with an opening `<script>` tag.
  If it doesn't, the game never boots and you get a black screen instead of an
  error. The build now refuses to run in that case.

## 2. Mobile is the whole game

Every serious bug in the project was a touch bug, not a gameplay bug.

1. **Never blanket-block default touch behaviour.** Unconditionally calling
   `preventDefault()` on touchstart kills *every* button on iOS and Android.
   Skip it when the touch lands on UI, or when not in play mode. This was the
   infamous "can't click anything" bug.
2. **`touch-action` is per-element, not global.** `body{touch-action:none}`
   breaks clicks on iOS. Correct combination: `html,body{touch-action:manipulation}`,
   the game canvas `touch-action:none`, the UI layer `touch-action:pan-y`.
3. **Clamping buttons into the viewport is not enough.** If two buttons are
   clamped independently on a small screen they overlap, and since the touch
   handler takes the *first* match, one button becomes 0% reachable. Measured
   at 320×480: two buttons were 2% and 0% hittable. The fix separates any pair
   closer than `0.94 × (r₁+r₂)` and re-clamps.
4. **Test reachability numerically, at several screen sizes**, not by eye.
   A small script that samples a grid of points and asks "which button would
   this tap hit?" catches dead buttons instantly.
5. **Landscape is the design target.** A phone held upright produced a crumpled
   HUD with no explanation. Show a "rotate to landscape" hint — as advice only,
   never as a blocker.
6. **Safe-area insets.** Phones with notches/rounded corners clip edge UI unless
   you respect the inset. Clamp HUD elements clear of both insets and each other
   (radar below the credits panel, pause below radar on short screens).
7. **Never use inline `style="flex:1"` on menu rows.** It refuses to shrink and
   pushes buttons off-screen. Use a CSS class.

## 3. Performance was the second-biggest source of bugs

- Pathfinding was 65% of all CPU because the open list was a linear scan. A
  binary min-heap plus a short path cache plus a per-frame re-plan budget took
  frames over 60 ms from **88 to 0**.
- Rule: never introduce an O(n) scan inside the per-frame loop. If something
  is searched every frame, cache it or index it.
- Target: a steady frame on a mid-range Android, not on a desktop.

## 4. Structure that avoided some pain

- **Everything inside one closure.** Game state and internals are not global.
  Only a small namespace of functions that inline HTML handlers call is exposed
  on `window`. That namespace must stay on `window` or every button breaks.
- It must be a **live accessor** for state, not a snapshot copy — a copied
  reference goes stale the moment state is replaced.
- **Boot guard:** wrap world and menu construction so a crash shows a "reload"
  panel with the error, plus a global error listener for runtime failures.
  Never ship a black screen with no information.
- **Save compatibility:** any change to the save shape needs sane defaults and a
  one-time migration on load. Old plaintext saves migrate automatically.

## 5. Anti-cheat that actually worked

Client-side games can't be fully secured — say so honestly. What did work:

- Save stored as a signed, obfuscated string (obfuscation is not security; the
  signature is what catches edits). Two extra keys: a clean checkpoint and a
  strike counter.
- **Three strikes:** first two warnings plus rollback to the checkpoint, third
  wipes. Graded, not instant-punishment.
- **Check invariants, not ranges.** Range checks let `credits = 50000` through.
  Invariants that work: credits cannot exceed lifetime earnings; level cannot
  exceed the XP ledger; XP must be below the next-level cost; item counts cannot
  exceed what the level ceiling allows.
- **Never infer level from kill count.** Achievements grant XP without kills, so
  that heuristic punished legitimate players and produced false strikes.
- Known limit: wiping browser storage yields a clean account. You cannot keep
  unearned progress, but you cannot be permanently locked out. Only a server
  closes that hole.

## 6. Testing: what was possible and what wasn't

- **A headless browser was never installable** (blocked download). All testing
  was a simulated DOM, which is good for logic and bad for rendering. Several
  layout bugs reached the user because of this.
- Simulated DOM needs stubs for canvas, images, media queries and animation
  frames. Inside it, the animation loop **never runs**, so anything timer-based
  needs an explicit "advance time" hook added for tests.
- Consequence: **no layout or touch claim is trustworthy without a real device.**
  Either get a real browser, or state plainly that it is untested on hardware.
- What the automated suites were worth: 153 checks across five files covering
  touch reachability at multiple sizes, anti-cheat tamper cases, save migration,
  and level-progression flow. That net caught real regressions every time it was
  extended. Build the net early this time, not at round 100.
- A syntax check proves nothing about runtime. Always boot the page and walk
  every menu screen.

## 7. Content and copyright

- Source-game enemy names and achievement names are the thing lawyers notice,
  not just obvious trademark strings. Renaming was not enough once — the whole
  fiction had to change.
- Keep an automated guard: a grep over player-facing text for borrowed names
  that must return zero. Run it in the test suite.
- Rename **display names only**. Internal keys stay put; churning them risks
  save-breaking bugs for zero user-visible gain, and "finishing the job" on keys
  is a trap.

## 8. Process — why the first two attempts failed

- **A rename is not a rebuild.** One version was essentially the same game with
  new words and colours, and it was rejected on sight. If the fiction changes,
  the loop has to change with it.
- **Ask before big rewrites.** Large unrequested restructures cost a lot of
  rounds and got thrown away.
- Ambiguous "delete everything" needs a scope question. Code is disposable;
  artwork and origin files are not, and they lived somewhere the backups didn't
  cover.
- Report in plain language. The user of this project is not a programmer — no
  code in status updates, just what changed and what it feels like now.

## 9. Numbers that were tuned by hand (starting points, not gospel)

For a top-down push-and-extract shooter with a noise/attention system:

- Noise per action: gunshot 9, heavy weapon 14, explosion 20, melee 1.2,
  footstep 1.4, sprint ×1.7, thrown decoy 11.
- Attention gained per noise unit 0.030, decay 0.045/s, quiet period 5 s.
- Attention bands for escalation: ≥0.45 mild, ≥0.85 serious, ≥1.45 maximum.
- Pursuer: health 420–700, speed 3.05, spawn threshold 2.35 in the tutorial
  level and 1.45 below it.
- Enemy pressure scaling: `[0, 3, 5, min(12, 7 + depth×2)]` per depth tier.
- Death kept 25% of carried salvage.

## 10. What did not exist yet

- No real-device playtest of the last two versions.
- No server, so no true anti-cheat.
- The artwork that existed was AI-generated renders cut into sprites. That art is
  now deleted too, so the new game either generates new art or draws its own
  shapes procedurally — plan for that up front.
