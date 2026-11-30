# DEAD SECTOR: ZERO HOUR — Beta

Single-file HTML5 top-down survival shooter built for mobile browsers
(iPhone Safari, Android Chrome, Redmi landscape) with a desktop fallback.
Everything — art, audio, save, encryption — lives inside one `.html` file.
No CDN, no external images, no network calls at runtime.

**Build: v3.13** · `DEAD SECTOR - ZERO HOUR.html` (1,059,645 bytes)

---

## Play the beta

**On a phone (easiest):** <https://asilxojaqodirov-art.github.io/game-beta/>
— open in Safari or Chrome, rotate to landscape, tap start.

**Locally:** open **`DEAD SECTOR - ZERO HOUR.html`** — one file, no server,
no install, no network. Best on a phone in landscape.

**Over HTTP** (useful for testing on a phone via your LAN, or for a static host
such as Vercel):

```bash
npm start          # -> http://0.0.0.0:8080
```

The repo is a plain static site: point any static host at the root and it works,
`index.html` forwards to the build. No build step is required to *serve* it —
`build.sh` only regenerates the artifact from `src/`.

---

## Repository layout

| Path | What it is |
|---|---|
| `DEAD SECTOR - ZERO HOUR.html` | **The deliverable.** Built artifact (~1.06 MB). Never hand-edit. |
| `src/head.html` | `<!DOCTYPE>` → `</style>`, canvas + `#ui` markup, **`<script>` opening tag** |
| `src/game.js` | The entire game (~1.05 MB), wrapped in one IIFE |
| `src/tail.html` | `</script></body></html>` (24 bytes) |
| `src/art.js` | Source of truth for `ART = {id: "data:image/webp;base64,…"}` — 16 images, inlined into `src/game.js` |
| `build.sh` | Concatenates the three parts and syntax-checks |
| `docs/HANDOFF.md` | Full project context: architecture, systems, pitfalls, roadmap |
| `docs/CHANGELOG.md` | Every version v2 → v3.13 with root causes |
| `dev/` | Scratch test harnesses (not part of the build) |
| `art/`, `concepts/`, `uploads/` | Source PNGs, rebrand concepts, reference files |

---

## Build

```bash
bash build.sh     # -> "SYNTAX OK -> DEAD SECTOR - ZERO HOUR.html (1059645 bytes)"
```

`src/head.html` **must** end with an opening `<script>` tag, or the game
silently never boots. `build.sh` guards against this.

---

## Read before changing anything

`docs/HANDOFF.md` is the single source of truth for state, decisions and
hard-won fixes that must not regress (touch handling, HUD clamping, pathfinding,
anti-cheat, save migration). `docs/CHANGELOG.md` records the root cause of every
bug fixed so far.

## Roadmap

Phase 2 — the rebrand — has **not** started. See §7 of `docs/HANDOFF.md`.
