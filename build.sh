#!/bin/bash
# Build the single self-contained game from src/ parts.
# Usage: bash build.sh
set -euo pipefail
cd "$(dirname "$0")"

OUT="game.html"

# Guard: head.html MUST end with an opening <script> or the game never boots
# and the user sees a black screen instead of an error (docs/LESSONS.md §1).
tail -c 40 src/head.html | grep -q "<script>" || {
  echo "BUILD FAILED: src/head.html must end with an opening <script> tag" >&2
  exit 1
}

cat src/head.html src/game.js src/tail.html > "$OUT"

node --check src/game.js
echo "SYNTAX OK -> $OUT ($(wc -c < "$OUT") bytes)"
