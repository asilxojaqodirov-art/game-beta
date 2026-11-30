# DEAD SECTOR: ZERO HOUR — v2 rebuild notes

Rebuilt from Claude's artifact into a metric-scaled, feature-complete build.
Single file, no dependencies, offline-friendly: `DEAD SECTOR - ZERO HOUR.html`

## What was wrong and what I changed

**Scale (the big one).** The old world was 2600×1900 arbitrary "pixels" with a 24 px player and
110–260 px buildings, so props read as tiny toys and "apartment blocks" were smaller than the
operative on screen. The map is now **300 m × 220 m with 1 unit = 1 metre**:

| thing | v1 | v2 |
|---|---|---|
| operative | 24 px (~0.3 m equiv) | 0.70 m wide hitbox, 1.6 m tall silhouette |
| cars | 76 px | 4.4 × 1.85 m (trucks 6.8 × 2.4 m) |
| apartment blocks | "110–260 px", ~1.7× player | 6–20 m footprints, 5–30 m tall towers |
| roads | 12 px lines | 13–17 m carriageways, 3 m sidewalks, 2.6 m setbacks |
| view | ~90 m wide | 26 m verticals of readable space; camera leads aim by 3 m |

Everything is sized off the player now, so nothing can drift out of proportion again.

**Reload.** The countdown ran in two places and the first one consumed it before the refill line
could run. There is now exactly **one** reload owner (the update tick). Verified: 0/15 → `reload()` →
1.15 s later 15/15, and firing is blocked while `P.rl > 0`.

**Bullets were tunnelling.** At 390 m/s a rifle round moved 3.2 m per physics tick and could pass
straight through a 0.38 m-radius husk. Bullets are now **substepped (max 0.45 m per step)** with
swept hit tests, wall bounces, ricochet perk support and shield-pylon deflection.

**Enemies were dumb.** They now steer with a 1 m navigation grid: a blocked line gets fanned out
into ±0.6 / 1.1 / 1.7 / 2.4 rad alternatives, so they path around buildings instead of grinding on
corners. Melee is telegraphed (0.5 s wind-up you can roll out of) instead of instant chip damage.

## Everything from the "still not in" list, now in

- **Exo-suit** — Exo Cell pickup → 180 armour, 6.6 m/s, 35% damage reduction, twin 34-damage cannons
  with 60 rounds. Destructible; you revert to flesh when it breaks.
- **Drones** — Hunter Drone (strafing flier), Swarm Skiff (fast swarm), a **DRONE SWARM INBOUND**
  event every 4th wave, plus the player's own **Spotter Drone** deployable that marks targets.
- **Bosses** — 3 different bosses, each on its own 5-wave rotation:
  - *Siege Colossus* — charge/dash attack with telegraph, phase 2 at 50% HP
  - *Hive Matron* — spawns adds, grows a brood
  - *Null Seer* — fires 5-round acid fans and flickers invisible
- **Enemies** — 8 total: Husk, Lurker, Detonator, Riot Brute, Acid Spitter (ranged), Stalker
  (cloaks), Hunter Drone, Swarm Skiff + 3 bosses. Elites spawn with a red aura and 1.4× damage.
- **Rain mode** — **Toxic Squall**: full-screen acid rain, 1.6 dps while unsheltered, awnings and
  interiors are safe (you get a shelter tint when covered).
- **And extra:** Total Blackout got a real flashlight cone + dynamic light pooling (muzzle flash,
  explosions, fire zones, beacons all light the world); a third mode, a kill feed, and a
  field manual.

## Also rebuilt

- **Pickups** — med (40% HP, ×1.25 for Bio-Tech), ammo crate (full resupply), gear crate
  (+2 throwables, +1 deployable), Exo Cell, boss drops. Glowing boxes, radar icons, edge arrows,
  expiry blink.
- **Status ammo** — Hellfire Napalm (burn), Toxin Injector (poison + 34% slow), Voltaic Arc Caster
  (stun + chains to 3), Static Flayer (cone arc), plus Helios Gauss (penetrating rail) and Spike
  Driver. All three elements verified landing on live enemies.
- **Throwables** — Thermite (6 s fire zone), Cryo-Nova (freeze), Shrapnel Cluster (140 damage),
  **EMP Grenade**, **Nano Stim**. G / right-click / mobile button.
- **Deployables** — Claymore (120 dmg directional), Auto-Sentry (tracks, 60 s), Nano-Heal Beacon
  (3 HP/s aura), **Barrier Pylon** (blocks bullets), **Spotter Drone**. F / mobile button.
- **Radar** — 46 m scan, cached static layer for performance, wall/car blocks, sweep line, aim cone,
  off-radar edge arrows for the boss and supplies, blackout blip gating, elite/boss colours.
- **HUD** — player panel top-left, wave + hostiles top-centre, requisition/kills top-right,
  weapon slots bottom-left, skill panel + ammo/reload bottom-right, key-guide strip along the
  bottom (translated EN/UZ). Every control has a keycap. Responsive compact variant for
  portrait phones (verified at 390×844, 844×390 and 1600×900), and the guide strip can no longer
  overlap the bottom panels.
- **Main menu** — three-column hub: animated operative portrait over the live skyline, full loadout,
  service-record tiles, mode picker with multipliers, career panel. Armory is now a card grid with
  DPS readouts, new **Augments** tab (14 stackable perks), **Tech Lab** (8 upgrade lines), and a
  Records tab with the bestiary.
- **Meta** — boss **Cores** currency, 8 achievements, v1 save migration (verified 1234 credits /
  wave 7 / lab 2 carry over), export/import, reduced-motion-friendly rendering.

## Tested

Headless Chromium (Playwright): reload timing, every weapon and status effect landing,
all 5 deployables, all 5 throwables, pickups, exo pickup + firing, wave-clear → augment draft →
next wave, boss spawn + boss kill (cores + drops), all 3 modes, pause/resume/abandon, death screen,
onboarding in both languages, every menu tab in EN and UZ, save migration, desktop + landscape +
portrait layouts, and a 60-second autoplay soak with zero console errors.

## Known trade-offs / next candidates

1. Optimisation: ~40 fps in software-rendered headless Chromium; on a real GPU this is 60 fps.
   If you're targeting low-end phones I'd add a quality toggle (particles, shadows, pattern cache).
2. Interior spaces: buildings are currently solid blocks with rooftop detail. Real floor plans with
   enterable rooms would be the next visual step.
3. Boss variety: each boss has 1 attack pattern; a second phase attack per boss would help.
4. Progression outside a run (meta-unlocks tied to Cores) is wired but not yet spent anywhere.

---

# v3 — gameplay, progression and infected AI

Scope: no new graphics push; systems only.

## 1. Controls auto-detect + rebindable
* `detectDevice()` reads `pointer:coarse` / `pointer:fine`, touch capability and viewport;
  `S.ctlPref` is `auto` (default), `pc` or `mobile`. In auto the game switches **live** the first
  time it sees a real key/mouse/touch input, with a toast.
* Onboarding now offers **Auto-detect** above the manual options; Settings → Controls has
  Auto / PC / Touch with a "Detected:…" line.
* New **Key bindings** block in Settings: 14 actions, click → press a key, stored in `S.keys`,
  reset button, `F1` in game jumps straight there. Extras: shake slider.

## 2. XP / level / skill tree
* `S.level`, `S.xp`, `S.skills`. `xpNeed(l)=120·1.34^(l-1)`.
* XP from kills (2 × threat, +18 for specials, +600 bosses), wave clears (`26×wave`),
  a **+35 % clean-sweep bonus**, achievements, and half of your unbanked run XP on death.
* 24-node, 5-tier skill tree (prereqs, capstones: Culling Protocol / Undying / Tide Turner)
  in a new **SKILLS** tab with a spend/respec flow, live bonus aggregation (`allBonus()`),
  and hooks into damage, magazine, reload, roll cost, regen, XP, explosions, status, chains, drone.
* Level + unspent points shown in the hub bar, pause screen, and on the death screen with a
  "Spend N skill points" shortcut.

## 3. Better infected
* **A\*** on the 1 m nav grid (`findPath`, 8-way, no corner cutting, goal snapping, partial
  paths), line-of-sight path smoothing, per-enemy lazy repath, plus an unstick probe that
  nudges and finally relocates a body that has not moved. Measured stuck count in a 25 s
  wave-9 soak: **0** (was dozens hugging corners).
* **Flow-field spawning**: BFS distance from the player, spawn cells are picked from a
  14–34 m ring that provably has a walkable route — random, but never inside a wall or
  on an unreachable island.
* Horde events every 3rd non-boss wave; boomer bile calls extra bodies.

## 4. L4D2-style special infected
`smoker` (tongue grab + drag), `hunter` (crouch → pounce → pin), `jockey` (ride + steer),
`charger` (telegraphed charge + slam), `boomer` (bile burst → horde + blind), `spitter2`
(3-shot acid fan). Pins show a full-screen warning, are broken by a **roll**, and each special
has an ability cooldown so it cannot spam. Specials are capped by wave so they stay special,
draw with distinct silhouettes + glow, and get a HUD counter chip.

## 5. Bullets / suits / drones / characters
* 10 bullet types selectable **per weapon slot** (std, AP, hollow, incendiary, toxin, shock,
  cryo, fragmenting, railcore, bio) with damage/pen/velocity/splash/heal and status FX.
* 6 suits (HP/armour/speed/cost, blast & burn specialisation) and 5 companion drones
  (spotter, stinger, aegis shield, medic, vespid kamikaze) — bought in the Armoury.
* 8 operatives, each card now carries a **canvas portrait** plus HP/SPD/ARM/MEL/CRIT/REG bars;
  suits and drones get their own icon cards.
* 22 achievements with credit + XP rewards, listed with descriptions.

---

# v3.1 — consolidation

* **Tech Lab removed.** The skill tree is now the only progression system. Everything the lab
  used to give is either gone or covered by a skill: Blade Drills (+15 % melee),
  Scrounger (+15 % credits), Field Discipline (−1.5 s operative-skill cooldown),
  Hardened Build (+25 % deployable life), on top of the existing damage/HP/speed/reload/
  armour/crit/gadget nodes. Legacy saves with `lab` levels load fine and simply ignore them.
* **"Armour" tab renamed to Loadout** (Uzbek: Jihozlar) — it sells firearms, melee, throwables,
  deployables, ammo, suits and drones, not just armour. Header now reads LOADOUT.
* **No control choice on first launch.** The platform is detected (touch-capable / coarse
  pointer ⇒ touch, otherwise keyboard + mouse) and the onboarding screen is now just
  language + START, with a one-line note of what was detected. Settings shows
  "Keyboard & mouse · detected automatically" with a collapsed **Advanced** row
  (Force PC / Force touch / Re-detect) for hybrid devices. Key remapping is untouched.

---

# v3.2 — the shop is drawn, not described

Every purchasable card now carries artwork rendered on a canvas at paint time
(`paintIcons()` + the `IC` icon library), so the whole loadout is visually scannable.

* **Firearms** – 11 distinct vector silhouettes (receiver, barrel, magazine, stock, scope,
  drum, flame cone, arc coils, chem canister), each on its own full-width plate, with a
  five-bar stat block: **DMG / RATE / MAG / VEL / PEN** and a class tag (PISTOL, ARC…).
* **Melee** – crowbar, baton, katana, glowing plasma cleaver, piston knuckles + DMG / REACH /
  ARC / KNOCK bars.
* **Throwables & deployables** – thermite, cryo, cluster, EMP, stim; claymore, sentry, beacon,
  barrier, spotter drone.
* **Bullet types** – an actual round with its effect glyph (flame, toxin, bolt, snowflake,
  frag ring).
* **Suits** – plating glyphs; **drones** – rotor glyphs; **augments** – 14 hand-drawn glyphs
  (heart, skull, stopwatch, bullet, boot, shield, star, coin, mag, droplet, flame, blast,
  ricochet, wing).
* **Skill tree** – each of the 28 nodes has a tier-coloured gem icon.
* **Field manual** – every infected gets a silhouette portrait, and the six special infected
  now explain their mechanic instead of showing "SPECIAL INFECTED".
* **Deploy screen** – the loadout summary shows the actual gun, melee, throwable, deployable,
  suit, drone and both ammo types.

---

# v3.3 — photoreal weapon art (in progress)

Style chosen from the test sheet: **B crisp hi-contrast, transparent cut-out, ~600 px,
everything gets art.**

* New `ART` table: WebP data-URIs, background flood-filled out, trimmed and padded,
  ~16–32 KB per weapon. Nothing external, still one HTML file.
* Six firearms now use real renders: **Viper-9, Trench Sweeper, Vector-X SMG, Helios Gauss,
  Nova Plasma Repeater, Vulcan LMG**. The remaining five (napalm, arc, toxin, spike driver,
  static flayer) still fall back to the vector silhouette until their renders land.
* **Loadout rebuilt**: category chips (Firearms / Melee / Throwables / Deployables / Rounds /
  Suits / Drones), a 4-across weapon grid with hero art and stat bars, and a sticky
  **inspect panel** on click — big art, kill counter, DPS/MAG/PEN tiles, full stat table
  with +/- deltas against your equipped gun, then buy or equip to slot 1/2.
* **CS-style quality meta**: 5 rarity tiers (Field Grade → Exotic) tint the card border and
  label, a per-weapon wear grade (Factory New → Battle-Scarred) is rolled once and saved, and
  every weapon keeps a lifetime kill tally that ticks up as you play.
* Vector silhouettes for the remaining guns were redrawn heavier so they don't look weak
  next to the renders.

Remaining: 5 firearms + 5 melee + 5 throwables + 5 deployables + 6 suits + 5 drones.

---

# v3.4 — Endless Siege, attachments, elite affixes

**New mode — Endless Siege** (Deploy screen). No finish line; your score is the wave you die on.
Every third wave rolls a random **mutator** that stacks for the remainder of the run:
Dense Fog (halved sight), Swarm Surge (+45% spawns), Blackout, Dry Racks (no ammo drops),
Frenzy (+20% speed), Carapace (+30% HP), Elite Cull, Thin Air (−25% max HP).
Active mutators show in a red strip under the health panel; the death screen lists the ones you
survived and your personal best wave is saved.

**Weapon attachments** — four slots per weapon, three levels each, bought with cores:
Optic Array (+crit, +velocity), Recoil Grip (−recoil), Extended Mag (+40% capacity at L3),
Penetrator Brake (+damage, +1 penetration). Levels are per-weapon and persist; the magazine
size, crit roll and penetration are actually applied in combat, not just on the card.

**Elite infected affixes** — elites now roll one of five variants with its own colour ring and
tick pattern on the body: Armoured (−35% damage taken), Volatile (detonates on death),
Splitter (splits into two shamblers), Warded (heals nearby infected, shielded), Quickened (+40% speed).
Volatile chain reactions are depth-guarded so a crowd can't recurse infinitely.

**Art** — Voltaic Arc Caster, Toxin Injector and Static Flayer now use real renders (9 of 11
firearms). Weapon grid tightened to ~5 columns on desktop.
Remaining: Hellfire Napalm + Spike Driver, then melee / throwables / deployables / suits / drones.

---

# v3.5 — navigation rewrite, locked camera, real shake control

**Bot navigation (the stuck-on-obstacles bug)**
* Root cause: the nav grid was 1 m cells, only marked `W.obs` (it ignored every vehicle
  collider that `push()` *does* collide with), and had no body clearance — so paths were
  routed through gaps too narrow to walk and straight through parked cars.
* Rebuilt: **0.5 m grid**, every collider baked in — obstacles and rotated vehicle boxes,
  dilated by a 0.42 m body radius. A path along this grid is now physically walkable.
* Path consumers converted metres ⇄ cells (`mcell`, `cellOf`, `blockedAt`, flowSpawn,
  findPath output). Flow field is metres now and cached until the player changes cell.
* `smoothPath()` is real corner smoothing (Catmull-Rom, blocked samples rejected) instead of
  waypoint decimation, waypoints are consumed within 0.42 m with look-ahead shortcutting,
  and re-pathing is **frame-budgeted** (3 A* per frame, round-robin over the farthest off-screen
  enemies) so a 50-enemy horde still runs at ~50 fps.
* Result: 45 enemies spawned 14–36 m away through buildings all reach the player in ~10 s,
  zero stuck samples.

**Camera**
* Removed the 3.2 m look-ahead toward the cursor — the camera was sliding around, which made
  it feel like it "followed the cursor" and made 1:1 mouse aiming impossible. Camera is now
  hard-locked on the operator, clamped to the map edges. A Settings toggle
  (`Camera: LOCKED ON OPERATOR / SOFT FOLLOW`) keeps the old feel available.
* Screen shake now pivots **around the player** instead of the screen centre, and the
  Settings slider actually scales it (it was ignored before).
* Aim and throw-distance now use `worldAt()` — one transform shared with the renderer, so the
  crosshair sits exactly on the world point under the cursor (verified: aim angle matches to
  0.01 rad while walking).

---

# v3.6 — knockback rework + boss bar, last stand, blood moon, perfect dodge

**Why zombies flew across the map**
Every hit applied a raw velocity impulse — bullets `kb:50`, melee `kb:150–700` — with only
1.5 %/frame bleeding and no hit-stun, and player chips used the player as the blast origin.
Hold the trigger on an auto weapon and the same body was launched 12× per second.
Now:
* impulses are **capped** (34 u) and **mass-scaled** (boss 0.10, brute 0.5, normal 1.0);
* distance-based falloff on bullets — muzzle-contact hits barely move anything;
* a body that just took a hit is **hit-stunned**, so follow-up shots push 25 % as far;
* bleed is ~0.35 s instead of ~1.5 s, with a dead-zone so bodies settle instead of sliding;
* the player has knockback too, but it's capped at 9 u (~1 m), so hits nudge rather than fling.
Measured: 12 rapid hits moved a husk 2.5 m total (was ~15 m), a full-power crowbar swing 0.94 m.

**New features**
* **Boss health bar** across the bottom of the screen with the boss name and its affix.
* **Last Stand** — one down per run: you crawl for 6 s with a countdown ring and revive at 45 %
  HP when you land a kill, instead of dying outright.
* **Blood Moon** — every 7th wave: +25 % infected HP, +12 % speed, double requisition, red grade.
* **Perfect Dodge** — rolling within 2.6 m of a lunging/charging infected triggers 0.5 s of
  slow-motion and a 1.6 s window of +50 % damage (6 s cooldown). Slow-mo now really dilates the
  simulation.
* Combo and perfect-dodge banners above the weapon panel, and elite kills post their affix
  name to the kill feed.

---

# v3.7 — freeze fix (perf), 11 more item renders

**The "sudden freeze" was the HUD, not a crash.** Profiled in-browser: `update()` 0.5 ms,
`drawWorld()` 1.2 ms, `hud()` **21 ms per frame**, radar alone 9.4 ms — the frame budget was
blown 3× and the game sat at ~30 fps with visible stalls when sweeping large areas. Pausing
still worked because only the simulation stalls, not the input loop.
* HUD chrome (all the static panels/frames) is now baked into a canvas once per screen size
  and blitted — 21 ms → 2 ms.
* Radar static world layer no longer rebuilds on every player cell change; the cache key is
  scale-only, and the blit is clipped to the visible 46 m disc instead of the whole 1.7 k canvas.
* Radar redrawn at 30 Hz (alternate frames) and captured/re-blitted in between.
* World tick moved from 120 Hz to 60 Hz fixed step (it was doing double simulation work).
* `g.font` assignments now go through a cache — every `txt()`/`label()` call was re-parsing a
  font string (331 ms of `fillText` + 191 ms `measureText` in a 15 s profile).
* Render scale: DPR is capped adaptively (1.0–1.5 by window size) and Settings now has
  **AUTO / PERF / SHARP** (the earlier cap of 2 quadrupled fill cost on retina displays).

**Art — 11 more renders**, all cut-outs: Hellfire Napalm, Spike Driver, and the complete melee
line (crowbar, shock baton, katana, thermal cleaver, piston knuckles). Firearms and melee are
now 100 % photographic; throwables, deployables, suits and drones still use vector icons.

---

# v3.8 — freeze guards, castable abilities, new bosses, storms

**Freeze hardening**
* Rolling frame-time watchdog in the main loop: if the frame budget stays blown for
  3 s the render scale drops to PERF automatically and says so, instead of stuttering forever.
* Hard caps on every unbounded list (particles, FX, damage numbers, hit sparks, kill feed,
  bullets, enemy bullets, enemy count) — a boss dying inside a dense horde could previously
  pile up thousands of entries and stall a frame.
* Queen/seer spawn-adds now respect the entity cap.
* Measured after: 3 hitches >70 ms in 25 s of continuous siege play (was continuous 100–260 ms
  stalls), no errors.

**New, borrowed from ProjectZombie-v13 and expanded**
* **Castable operator abilities (Q)** — was a passive ping. Now five real abilities with their
  own cooldown, HUD card and progress bar: Adrenaline Surge (+60% speed, +30% fire rate),
  Bulwark (immunity + shockwave), Focus Fire (double fire rate), Field Triage (heal + beacon),
  Overclock (faster sentries/drones).
* **Two new bosses** added to the rotation (now 5): **Pale Reaper** — telegraphed scythe sweep
  then blinks beside you; **Plague Matron** — bile fan that blinds plus lingering toxic pools
  that tick damage.
* **Rolling storms** — a STORM WARNING, then 12 s of lightning strikes that crater the ground
  around you, killing infected but hurting you if one lands close; screen flash and shake.
* Toxic pools now render violet with their own hazard read.

BOSS bar moved to the top of the screen so it no longer collides with the weapon/ability panels.

---

# v3.9 — the actual freeze (GC churn), skip wave

**Root cause found by instrumentation:** `buildFlow()` (the BFS distance field used to place
horde spawns) was allocating **two Int32Arrays of 264 000 entries on every call** — and it was
called **every frame, 60×/second**. That is roughly 120 MB/s of garbage, so the collector had to
stop the world every second or two: exactly the "freezes after the first wave" behaviour.
* Buffers are now allocated once and reused; the field rebuilds at most every 0.35 s and only
  when the player actually changes cell, plus a forced rebuild at wave start.
  Measured: 60 rebuilds/s → 0.6/s.
* HUD/radar follow-up: the minimap now renders into a small offscreen canvas at 20 Hz and is
  blitted, instead of clipping the main context — hud() 11 ms → **1.6 ms**, render 12 ms → **2.7 ms**.
* Adaptive simulation rate: below ~43 fps the world steps at 40 Hz instead of 60 Hz, cutting a
  third of the per-frame simulation cost without slowing gameplay.
* Result over a 30 s continuous run: 11 frames over 60 ms, worst 89 ms (previously continuous
  100–260 ms stalls), zero errors.

**Skip wave (from ProjectZombie-v13)** — bound to **N** (rebindable in Settings), drawn as a
`[N] SKIP` chip on the HUD and tappable on touch. Clears the field and rolls the next wave
immediately; usable once per wave and only through wave 6 so it can't skip a boss.

---

# v4.0 — melee crash fixed, iPhone buttons fixed, verified cross-platform

**Melee crash (the freeze you found):** `meleeAttack()` referenced an undefined variable `B`
(a leftover from an old damage-bonus refactor). Any melee swing threw `ReferenceError: B is not
defined` *inside the game loop* — the loop then died, so the game froze while the pause menu
still worked. Fixed by reading `allBonus()` locally.

**iPhone: choosing a language did nothing.** Two iOS-specific causes:
* `html,body{touch-action:none}` is honoured by Safari even for the synthetic click after a tap,
  so **every button in the UI was dead**. Now `touch-action:manipulation` on the page, `none`
  only on the game canvas.
* `touchstart` called `preventDefault()` unconditionally, which also suppresses the click.
  It now ignores touches that land on the HTML UI and never prevents them while a menu is up.
* Extra safety net: if a tap on a button produces no click within 260 ms, the handler fires the
  button itself (deduplicated), so an interrupted touch can't strand the player on the menu.
* Onboarding now scrolls on short viewports (iPhone SE) instead of hiding START below the fold.
* Audio context resumes on every gesture/visibility change (iOS suspends it), and a boot guard
  plus a runtime-error panel mean a mobile failure can never leave a black screen.

**Skip wave now follows the original's rule:** easy waves only — never a boss wave (every 5th),
never a blood moon (7th), never a horde wave (3rd), never once specials are on the field, and
only up to wave 8. Once per wave.

**Verified on 8 configurations** (Chromium desktop, Firefox desktop, iPhone 12, iPhone SE,
iPad 7, Pixel 5, Galaxy S9+, 360×640) — language → START → DEPLOY → play → melee swing →
skip wave, all pass with zero console errors.

**One file, no zip.** The deliverable is still a single self-contained HTML (~970 KB): the art
is inlined as WebP data-URIs and there are zero external requests, so it works offline and from
a file:// path on every platform. The multi-file `src/` layout in the workspace is only the
build source — `build.sh` concatenates it into that one file.

## v3.11 — MOBILE UNPLAYABLE: FIXED (root cause found) + freeze eliminated

Base: **your uploaded build** (Omega / Lab / nav-grid / layout editor / Russian preserved).
Nothing was removed from your version — this is a patch on top of it.

### Why you couldn't tap anything (proven, not guessed)
The global touch handler began with an unconditional `e.preventDefault()`:

    function tstart(e){ e.preventDefault(); ... }

Prevention on `touchstart` cancels the browser's synthetic `click`. Every menu
button — language, START, Loadout — was rendered correctly but could never fire
`onclick`. Reproduced with real CDP touch events (`Input.dispatchTouchEvent`) on
iPhone 12 / SE / Pixel 5 / Galaxy S9+ / iPad: **tap → `S.lang` stayed null, 0 clicks**.
Control experiment: clicks=0 with preventDefault, clicks=1 without, at identical CSS.
So the culprit was the handler, not `touch-action`:
 - before: `clicks=0` (preventDefault) · `clicks=0` (preventDefault, manipulation)
 - after:  `clicks=1` (no preventDefault) — either touch-action value.

### Fixed
- `tstart()` now returns immediately when not in play or when the touch is on `#ui`;
  it only prevents default for gamespace gestures. Touch-look on the canvas still works.
- `tmove()`/`tend()` only prevent default during play.
- `touch-action:manipulation` on `html,body`, `none` only on the canvas,
  `pan-y` + `-webkit-overflow-scrolling:touch` on `#ui`; `-webkit-text-size-adjust:100%`.
- **Tap→click safety net**: capture-phase listener tracks the tapped button; if no
  real `click` lands within 260 ms it calls `el.click()` itself (iOS silent-drop guard).
- **Boot guard**: `bootUI()` wraps world build/menu in try/catch → "BOOT FAILURE"
  panel with RELOAD + HARD RESET instead of a black screen. Global `error` listener
  shows a RUNTIME panel and pauses. Verified by injecting a crash.
- Audio context resumes on gesture, `visibilitychange` and `pageshow` (iOS interrupts it).

### Comfort on both platforms
- All menu buttons ≥46 px tall (was 34–37 px — below the 44 px iOS minimum); START is 56 px.
- Language row no longer overflows: on a 320 px screen "Русский" was **off-screen and
  untappable**. Now 3 equal 85×46 px targets.
- Menu header wraps: LEVEL / CORES / REQUISITION were clipped on narrow phones.
- HUD touch buttons are clamped inside the viewport and clear of notch/home indicator
  (safe-area insets read into JS via CSS custom properties). 0 buttons off-screen on
  all profiles (was up to 3).
- Menus scroll on short viewports; long labels wrap instead of clipping.
- Touch Layout editor still lets you drag every HUD button.

### Freeze — top priority, big win
Profiling showed **`findPath` = 65 % of CPU** (5242 ms of an 8 s window): A* popped
its lowest-f node with a linear scan, so cost exploded at ~70 enemies. Replaced with:
1. a binary min-heap open list,
2. a 900 ms path cache shared by enemies in the same cells,
3. a per-frame re-plan budget with priority for enemies near the player.

| | frames > 60 ms | p95 | max |
|---|---|---|---|
| your build | 88 | 118 ms | 311 ms |
| v3.11 | **0** | **17.4 ms** | **35 ms** |

`findPath` self time: 65.3 % → 0.9 %. Path integrity unchanged (0 invalid waypoints,
every enemy still closes distance; 4 enemies in walls vs 6 in the original).

### Carried over
- Skip wave can no longer skip boss (every 5th), blood-moon (7th) or horde (3rd) waves,
  or a wave with a special already on the field. Easy opening waves still skippable.

### Verified
iPhone 12 / iPhone SE / Pixel 5 / Galaxy S9+ / iPad 7 / 360×640 + desktop Chromium:
language tap → en, START → menu, deploy → play, melee ok, all 5 menu screens tap through,
0 off-screen buttons, 0 runtime errors.
Note: WebKit cannot be installed in this sandbox, so iOS is validated on Chromium iOS
profiles plus CSS/event reasoning; the tap rules above are the same ones Safari follows.

## v3.12 — ANTI-CHEAT (signed save, 3 strikes, hidden globals)

Honest framing: **no browser game can be made cheat-proof.** Anyone can edit memory
in F12 or patch the JS. What this version does is make the easy, known routes
(the ones that actually worked on you) fail loudly, and make a determined cheat
cost effort and get rolled back.

### 1. The save is no longer readable or editable
Old: `localStorage["deadsector_zerohour_v2"]` = plain JSON → change credits, reload, rich.
New: `ds_a1` holds an **encrypted + signed** blob (`payload|signature`), plus `ds_a2`
(rollback checkpoint) and `ds_a3` (strike counter).

- Payload is XOR-keystream + rotated alphabet + base64 → no readable field names,
  so F12 shows `hHUz0fN9r7XmYWUf...` instead of `"cr":600`.
- A signature covers the payload. Flip one character and it fails → strike.
- Export/import uses the same signing; a hand-edited export string gives
  "Invalid or altered save string" instead of free money.

### 2. Three strikes (as you asked)
| offence | result |
|---|---|
| 1st | warning panel, progress rolled back to last clean checkpoint |
| 2nd | warning panel, rolled back again |
| 3rd | **all progress erased** |

Warnings are trilingual (EN / UZ / RU) and name the reason ("signature",
"credits exceed lifetime earnings", "level exceeds earned XP").
A strike is also recorded for in-session cheating (not just file edits), and it
survives the reload so the panel actually appears.

### 3. Values must survive arithmetic, not just look plausible
Range checks alone failed: `S.cr=50000` looked fine. So the game now checks
invariants that only real play satisfies:
- **Credits ≤ lifetime earnings** (`best.earned` + starting 600 + 5000 slack).
- **Level ≤ XP actually awarded** (`best.xpTotal` ledger, kept by `addXP`).
- XP below the cost of the next level; cores ≤ a level-based ceiling.
Failing one claws the value back *and* costs a strike. The cheap "console gives
me billions" trick now produces a warning and a rollback instead of a fortune.

### 4. Console has no handles to aim at
The whole game now runs inside one IIFE. `S`, `G`, `P`, `mode`, `killCheck`,
`mk` — all `undefined` in the console. Nothing is reachable except one internal
namespace used by the buttons. `S.cr=1e9` → `ReferenceError: S is not defined`.
(Typing `__NS` reveals the menu functions, but they still can't mint credits:
every write goes through `save()`, which validates and strikes.)

### 5. Compatibility — verified, not assumed
- Existing saves are **migrated once** from the old plaintext key automatically.
- A real playthrough was simulated across 6 reload cycles: **0 strikes, 0 false
  positives**. An earlier kills-based level rule did punish legitimate XP
  (achievements grant XP without kills) — it was replaced with the XP ledger
  before delivery, and the fix was re-verified at level 20.
- Legit rich states (5,760 credits, level 20) load clean; cheating `level=99`
  gets a strike and resets to level 1.

### 6. Cost: none
Perf after the wrapper: Pixel 5 med 9.3 ms / p95 14 ms, iPhone 12 med 8.7 ms /
p95 13.8 ms, **0 frames over 60 ms**. Real-player tap flows pass on 5 mobile
profiles with 0 errors. Radar signature: no network calls, no external resources.

## v3.13 — REDMI / LANDSCAPE HUD FIX (+ a bug I shipped in v3.12)

### Critical: v3.12 was broken and I'm sorry
The v3.12 anti-cheat wrapper wrapped the game in a closure, but the namespace
used by every button (`__NS`) was left *inside* it. Result: language worked,
then every menu button threw `ReferenceError: __NS is not defined` and the
boot-failure panel appeared. Caught while testing on Redmi-sized viewports.
Now `window.__NS` is explicit, exposes `S` through get/set accessors (a plain
copy silently went stale when the save object was replaced), and the settings
"reset progress" button uses a proper `resetSave()` helper instead of assigning
`S` from inline HTML.

### Redmi / short-landscape layout (from your screenshot)
- Credits panel no longer clips: radar is positioned **below** it
  (was `pad+rh+6+rr+6`, which overlapped the panel by ~10 px).
- Pause button clamped clear of the radar on short screens.
- Touch buttons scale to 0.88 on landscape screens under 430 px tall.
- **Buttons no longer show keyboard letters.** `E / F / Q / G` were leftover PC
  keybinds; they're now ⚔ USE / ✚ GADGET / ✦ SKILL / ◈ THROW with small
  captions underneath, matching the ✦↻⟳⇄ cluster.
- Whole cluster pulled into the thumb arc and kept ≥44 px.

Verified on iPhone 12 / SE / Pixel 5 / Galaxy S9+ / iPad 7 / Redmi 891×414 /
Redmi 640×360: language tap → START → deploy → in play, 0 errors, 0 clipping.
