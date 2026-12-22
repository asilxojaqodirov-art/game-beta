#!/bin/bash
# Joins the modules into one self-contained index.html
set -e; cd "$(dirname "$0")/src"
{ echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
  cat head.html; echo '</head><body><canvas id="c"></canvas><div id="safe"></div><div id="ui"></div><div id="toasts" role="status"></div><script>'
  cat 1data.js 15lang.js 16text.js 2audio.js 3map.js 4art.js 5game.js 55story.js 6render.js 65net.js 7ui.js; echo '</script>'; echo '</body></html>'; } > ../index.html
