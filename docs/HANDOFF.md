# HANDOFF — Game project context for a new chat

_Last updated: 2026-11-24 · Build: v3.13 · File: `DEAD SECTOR - ZERO HOUR.html` (1,059,645 B)_

Read this top to bottom before touching anything. It is the single source of truth
for state, decisions, and what must not be repeated.

---

## 1. What this project is

A **single self-contained HTML5 top-down survival shooter**, built for mobile
browsers (iPhone Safari, Android Chrome, Redmi landscape) with a desktop fallback.
Everything — art, audio, save, encryption — lives inside **one file**. No CDN, no
external images, no network calls at runtime.

- **Current title (to be replaced):** DEAD SECTOR: ZERO HOUR
- **Status:** fully playable, mobile-verified, anti-cheat added, awaiting rebrand.
- **The user is not a programmer.** They test on a real phone, send screenshots, and
  describe symptoms. Translate symptoms into measurements; never ask them to read code.

---

## 2. Where everything lives (workspace)

| Path | What it is |
|---|---|
| `DEAD SECTOR - ZERO HOUR.html` | **The deliverable.** Built artifact, ~1.06 MB. Never hand-edit. |
| `src/head.html` | `<!DOCTYPE>` → `</style>`, canvas + `#ui` markup, **`<script>` opening tag** |
| `src/game.js` | The entire game (~1.05 MB), wrapped in one IIFE |
| `src/tail.html` | `</script></body></html>` (24 bytes) |
| `src/art.js` | Source-of-truth for `ART = {id: "data:image/webp;base64,…"}` — 16 images. **Already inlined into `src/game.js`**; keep the two in sync (grep `const ART=` in game.js) |
| `build.sh` | `cat src/head.html src/game.js src/tail.html > out && node --check src/game.js` |
| `CHANGELOG.md` | Every version v2 → v3.13 with root causes. Read before changing behaviour. |
| `art/` | 34 source PNGs (raw + cut) used to generate `src/art.js` |
| `mkart.js` | Converts `art/` → `src/art.js` (webp, quality-tuned, base64) |
| `uploads/` | User-supplied reference files (see §8) — **their builds are authoritative for features** |
| `concepts/` | Three title-screen concepts for the rebrand (§7) |

### Build
```bash
cd /home/user && bash build.sh     # → "SYNTAX OK", writes the HTML
```
**`src/head.html` MUST end with `<script>` or the game silently never boots.**
This exact bug cost a delivery — verify `grep -c "<script>" out.html` returns 1.

---

## 3. Architecture (things that will bite you)

- **Everything is inside one IIFE.** `S`, `G`, `P`, `mode`, `killCheck`, `mk` are
  **not global** — that is deliberate anti-cheat. Only `window.__NS` is exposed,
  holding the ~24 functions that inline `onclick=` attributes call.
- Inline handlers are written `onclick="__NS.menu('deploy')"`. `__NS` **must stay on
  `window`**; putting it inside the closure breaks every button (shipped broken once).
- `__NS.S` is a **get/set accessor**, not a copy. A plain `{S:S}` goes stale the
  moment the save object is replaced.
- Any inline handler that assigns `S` must call a closure helper instead
  (e.g. `__NS.resetSave()`), or it throws.
- `node --check` passing means **nothing** about runtime. Always boot the page and
  walk every menu screen.
- `mode` is `"menu" | "play" | "over" | "pause"`. `#ui` keeps class `live` after the
  first render — never use it to detect "in play".

---

## 4. Key systems and where they live in `src/game.js`

Search these anchors (line numbers drift; use grep).

**Content tables** (all rename targets for the rebrand):

| Const | Count | Contents |
|---|---|---|
| `GUNS` | 12 | viper, sweeper, vector, helios, nova, vulcan, napalm, arc, toxin, railspike, flayer, singularity |
| `MEL` | 5 | crowbar, baton, katana, cleaver, knuck |
| `THR` | 5 | thermite, cryo, cluster, emp, stim |
| `DEP` | 5 | claymore, sentry, beacon, shield, drone |
| `AMMO` | 10 | std, ap, hollow, incend, toxin, shock, cryo, frag, rail, bio |
| `OPS` | 8 | valk, dead, bast, spec, bio, tink, ghoul, medic |
| `SUITS` | 6 | none, kevlar, riot, exo, pyro, ghost |
| `DRONE_U` | 5 | spot, gun, shield, medic, kamikaze |
| `EN` | 23 | husk, shambler, lurker, det, brute, spitter, stalker, drone, swarm, smoker, hunter, jockey, charger, boomer, spitter2, big, queen, seer, reaper, toxic, stormborn, sector, omega |
| `ACH` | 23 | First Contact … Personal Touch |
| `SKILLS` | 31 | skill tree nodes |
| `MAPS` | 4 | urban, desert, ice, nature |
| `MODES` | 4 | dusk, black, squall, siege |
| `DIFFS` | 3 | easy, med, hard |

**Logic anchors:** `rs()`, `zoomFor()`, `loop()`, `render()`, `hud()`, `radar()`,
`nextWave()`, `mk()`, `hitE()`, `killCheck()`, `hurt()`, `die()`, `fire()`,
`meleeAttack()`, `allBonus()`, `xpNeed()`, `addXP()`, `menu()`, `startRun()`,
`buildFlow()`, `findPath()`, `steerPath()`, `buildWorld()`, `bakeFloor()`.
**Touch:** `BTN_DEF`, `getBtnLayout()`, `btnScale()`, `tstart/tmove/tend`,
`openLayoutEditor()`. **Omega chain:** `omegaBossAI`, `omegaEnterLab`,
`omegaInteract`, `drawOmegaBossBar`. **Save:** `load/save/defS`, `_pack/_unpack`,
`_sane`, `_anomaly`, `_vaultCheck`. **Boot:** `bootUI()`, `bootFail()`.

---

## 5. Hard-won fixes — DO NOT REGRESS

Each of these shipped broken at least once. Re-verify after any change.

1. **Taps must click.** The global `tstart()` must **never** `preventDefault()` when
   the touch is on `#ui` or when `mode !== "play"`. An unconditional preventDefault
   kills every button on iOS *and* Android. This was the "can't click anywhere" bug.
2. **CSS touch policy:** `html,body{touch-action:manipulation}`, canvas
   `touch-action:none`, `#ui{touch-action:pan-y}`. `touch-action:none` on body kills
   clicks on iOS.
3. **Layout of menu rows:** never rely on inline `style="flex:1"` (cannot shrink) —
   use `.fb3` class. On a 320 px screen the Russian button fell off-screen untappable
   because of it.
4. **HUD clamping:** `getBtnLayout()` clamps every touch button inside the viewport
   and clear of safe-area insets. Radar sits **below** the top-right credits panel;
   pause sits below the radar on short screens.
5. **Perf — pathfinding.** `findPath` was 65 % of CPU (linear-scan A* pop). Now:
   binary min-heap open list + 900 ms path cache + per-frame re-plan budget.
   Result: frames >60 ms went **88 → 0**. Never reintroduce an O(n) pop scan.
6. **`meleeAttack()` must not reference an undefined `B`** — silent runtime crash.
7. **Skip wave** may only skip early easy waves: `canSkipWave()` blocks
   `wave > 4`, boss (÷5), blood moon (÷7), horde (÷3), endless, and any live special.
8. **Boot guard:** `bootUI()` wraps world/menu build in try/catch and shows a
   RELOAD panel. A global `error` listener shows a RUNTIME panel. Never a black screen.
9. **Save compat:** old plaintext saves migrate once automatically. Any change to the
   save shape must keep `defS()` defaults and migrate in `load()`.

---

## 6. Anti-cheat (v3.12) — behaviour to preserve

- Save at `ds_a1` = `encrypted|signature`. `ds_a2` = clean checkpoint, `ds_a3` = strikes.
- Save is XOR-keystream + rotated alphabet + base64; signature is a homemade FNV hash.
- **3 strikes:** 1st & 2nd → trilingual warning + rollback to checkpoint; 3rd → wipe.
- **Invariants, not ranges** (ranges alone failed — `cr=50000` passed):
  credits ≤ lifetime earnings + slack; level ≤ XP ledger (`best.xpTotal`); XP below
  next-level cost; cores ≤ level ceiling.
- Export/import is signed; tampering gives "Invalid or altered save string".
- **Known limitation:** localStorage is client-side. Deleting all storage yields a
  *clean* account — you cannot keep unearned progress, but you cannot be permanently
  locked out either. Only a server closes this. Say so honestly.
- **Never reintroduce a kills-based level heuristic** — it punished legitimate
  players (achievements grant XP without kills) and produced false strikes.

---

## 7. CURRENT TASK — the rebrand (phase 2, NOT STARTED)

The user wants **no copyright risk** and a theme that is *modern and marketable*,
explicitly rejecting zombies as "cliché and used so much".

**Research finding (already done, don't redo):** anomaly-containment / cosmic horror
is the live trend — SCP: Containment Breach hit 96 % on its Feb 2026 Steam launch,
SCP: Secret Laboratory holds ~34k concurrent, and cosmic-horror survival is named as
the growth direction for 2026. Zombies are saturated.

**Three concepts generated in `concepts/`** (user has seen them, has NOT chosen yet):

| # | Title | Hook |
|---|---|---|
| 1 | **HOLLOW ORBIT** | Last crew aboard a station something is hollowing out. Cold cosmic dread. Strongest logo, best long-term identity. |
| 2 | **NULLVECTOR** | Containment breach at a research facility; you're the response team. Most marketable; the accented V is a ready logo hook. |
| 3 | **SEVERANCE / BLACKOUT** | Flooded deep facility, bioluminescent swarms. Most visually distinctive, least like anything shipping. |

**My recommendation:** NULLVECTOR for marketing, HOLLOW ORBIT for identity.

**Agreed delivery model — user chose phase 1 first:**
- ✅ Phase 1 (done, v3.13): Redmi/landscape HUD fix.
- ⏳ Phase 2 (next): rebrand.

**Phase 2 scope — user asked to change:**
ideas · mechanics · script/story · progression framing · boss appearances and fights ·
secret achievements · all names.

**Phase 2 must preserve:** the engine, touch controls, anti-cheat, art pipeline,
single-file constraint, performance characteristics, and all §5 fixes.

### What actually needs renaming (measured, not guessed)
- 6 identity strings: 3 × `DEAD SECTOR`, 3 × `ZERO HOUR`, 2 × `BIOCYBERNETIC QUARANTINE SURVIVAL`.
- 23 enemies (all zombie-coded: Husk, Shambler, Lurker, Charger, Boomer, Jockey…).
- 23 achievements, 31 skill nodes, 12 guns, 5 melee, 5 throwables, 5 deployables,
  10 ammo types, 8 operatives, 6 suits, 5 drones, 4 maps, 4 modes.
- Boss roster: Siege Colossus, Hive Matron, Null Seer, Pale Reaper, Plague Matron,
  Stormborn, Sector Devourer, plus `PROJECT OMEGA` (the lab-chain finale).
- Terminology: infected, horde, blood moon, quarantine, requisition, cores, operative.

### Questions to ask the user before starting phase 2
1. Which title (1 / 2 / 3), or a new one?
2. Story tone: silent-protagonist survival, or a named character with voice/lore?
3. Keep the "waves of enemies" structure, or reframe it (e.g. containment breaches
   escalating, each wave a new anomaly)? *(This is the biggest gameplay decision.)*
4. Rename only, or also reskin enemy behaviour/art per entity?
5. Progression framing: XP+levels, or a diegetic alternative (clearance levels,
   research tiers, containment classification)?

---

## 8. Reference material in `uploads/`

- `DEAD SECTOR - ZERO HOUR.html` (1,040,218 B) — **the user's own newer feature build**;
  source of the Omega/lab/nav-grid/layout-editor/Russian systems. Their builds are
  authoritative for *features*; my `src/` is authoritative for *fixes*.
- `ProjectZombie-v13.html` — original design reference (skip waves, abilities, weather).
- `image-1.png`, `image-2.png` — Loadout UI screenshots the user wanted matched.
- `image-3.png` — the Redmi screenshot that exposed the v3.13 HUD bugs.

---

## 9. Testing protocol (non-negotiable)

Reinstall each session — **`node_modules` and Playwright browsers do not persist**:
```bash
npm i -D playwright@1.49.0 && npx playwright install chromium
sudo -n apt-get install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 \
  libatspi2.0-0 libxdamage1 libxkbcommon0 libcups2 libgbm1 libasound2 \
  libpango-1.0-0 libcairo2
```
- Launch with `--no-sandbox`.
- **Playwright `touchscreen.tap()` does NOT synthesise clicks.** Use CDP
  `Input.dispatchTouchEvent` (`touchStart` → `touchEnd`) with
  `Emulation.setTouchEmulationEnabled`. Verified working; use it.
- **WebKit cannot be installed here** (needs libicu66/libjpeg8/libwebp6/libffi7).
  iOS is validated on Chromium iOS profiles + CSS/event reasoning. **State this
  honestly to the user — do not claim real Safari testing.**
- Matrix that must pass before delivery: iPhone 12, iPhone SE, Pixel 5, Galaxy S9+,
  iPad 7, Redmi 891×414, Redmi 640×360, plus desktop.
- Detect "in play" by the menu text disappearing, **not** by `#ui.classList`.
- Target the deploy button by `onclick` containing `startRun` — several buttons read
  "DEPLOY" (tab, sector carousel, action).
- Always delete `dev/` scratch files before delivering.
- Deliver with `present_file` and tell the user which file to open.

---

## 10. Standing user constraints

- **One self-contained HTML file.** No CDNs, no external assets. Data-URI WebP approved.
- **Freeze = top priority.** The game must never stutter or lock up.
- Must be fully clickable and comfortable on iPhone Safari and Android Chrome **and**
  Redmi landscape.
- No control-choice prompt on first launch. Shop is "Loadout". No parallel upgrade
  systems (skill tree only — the Lab was removed).
- Enemies must path around obstacles, spawn randomly, show L4D2-style variety; never
  walk straight at the player.
- Knockback must feel physical but never launch bodies across the map.
- Borrowed ideas must be **made better**, in the same art/HUD language.
- Ask before big rewrites ("ask me everything first then rewrite codes").
- Test across platforms, with real touch events, before delivery.

---

## 11. Suggested first message for the new chat

> "Continue the game project. Read `HANDOFF.md` in the workspace first.
> We're starting phase 2: the rebrand. [Insert chosen title + answers to §7 questions].
> Keep all fixes listed in §5 and the constraints in §10 intact."
