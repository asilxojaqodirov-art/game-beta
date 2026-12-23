#!/bin/bash
# Joins the modules and three.js into one self-contained index.html
set -e; cd "$(dirname "$0")/src"
{ echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
  cat head.html; echo '</head><body><canvas id="c"></canvas><div id="safe"></div><div id="ui"></div><div id="toasts" role="status"></div><script>'
  sed '1s/^console.warn(.*),$/void 0,/' vendor/three.min.js; echo '</script><script>'
  cat 1data.js 15lang.js 16text.js 2audio.js 3map.js 4art.js 5game.js 55story.js 57radio.js 58jump.js 6render.js 66fps.js 68view3d.js 65net.js 7ui.js; echo '</script></body></html>'; } > ../index.html
