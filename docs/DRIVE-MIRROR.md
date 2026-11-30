# Import note — files restored from Google Drive ("game workspace")

The `src/` tree in this repo was reconstructed from the Google Drive folder
**game workspace** on 2026-11-30.

## Repair applied to `src/head.html`

The Drive copies are served through Cloudflare Rocket Loader, which rewrites
HTML on download. `src/head.html` arrived mangled in two mechanical ways:

1. The opening tag was rewritten to
   `<script type="15dd78409547448ce6ae679f-text/javascript">` — **not a valid
   JavaScript MIME type**, so the browser refuses to execute the game.
2. Four inline `onclick=` handlers were prefixed with
   `if (!window.__cfRLUnblockHandlers) return false; `.
3. Four `data-cf-modified-…=""` attributes were injected.

All three were stripped. The repair is **provably lossless**: the repaired file
is 12,538 bytes, exactly the size Drive records for the original, and the
rebuilt artifact is 1,059,645 bytes — the exact size of the delivered v3.13
build described in `docs/HANDOFF.md`.

`src/game.js`, `src/tail.html` and `src/art.js` were **not** affected.
`src/art.js`'s `ART` block is byte-identical to the `ART` object inlined in
`src/game.js` (16 images, all in sync).

## Not mirrored into Git

These large binaries remain in Drive only:

| Drive folder | Contents | Size |
|---|---|---|
| `art/` | 34 source PNGs (raw + cut) | ~47 MB |
| `concepts/` | 3 rebrand title concepts | ~7.7 MB |
| `uploads/` | reference builds + screenshots | ~2 MB |

Reproduce them from Drive if the art pipeline needs to be re-run (`mkart.js`).

## Caveat

Cloudflare rewriting can affect **any** HTML file downloaded from Drive here.
If a future download will not boot, check the opening `<script>` tag first.
