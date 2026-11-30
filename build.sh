#!/bin/bash
# Build the single-file game from src/ parts.
# Usage: bash build.sh   (from anywhere)
set -euo pipefail
cd "$(dirname "$0")"

OUT="DEAD SECTOR - ZERO HOUR.html"

# Guard: head.html MUST end with an opening <script> or the game never boots.
if ! tail -c 20 src/head.html | grep -q "<script>"; then
  echo "BUILD FAILED: src/head.html must end with an opening <script> tag" >&2
  exit 1
fi

cat src/head.html src/game.js src/tail.html > "$OUT"

node --check src/game.js
echo "SYNTAX OK -> $OUT ($(wc -c < "$OUT") bytes)"
