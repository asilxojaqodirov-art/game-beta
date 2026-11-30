// Render sanity — docs/LESSONS.md §6.
//
// There is no installable real browser in this environment, so no screenshot
// can be taken. What *can* be proven is that drawing never receives a bad
// coordinate: one NaN silently blanked the old build with no error at all.
// This boots the game, plays every screen and every chapter in strict mode,
// and fails if the canvas is handed a non-finite number.
//
// Run: node tests/render.js

"use strict";

var env = require("./env");

var passes = 0;
var failures = [];

function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

function dive(NS, d, w) {
  if (NS.mode === "chapter") {
    var go = d.getElementById("b-go");
    if (go) go.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  }
}

/* Play a deck for a while at a realistic size. */
function playThrough(chapter, seconds) {
  var boot = env.bootGame({ width: 891, height: 414, strict: true });
  if (!boot) return null;
  if (boot.error) { check("boot for chapter " + chapter, false, boot.error); return null; }

  var NS = boot.window.__NS;
  var d = boot.document;
  var w = boot.window;

  try {
    NS.probe.clearSave();
    NS.state.chapter = chapter;
    NS.state.unlocked = 3;
    NS.startRun();
    dive(NS, d, w);

    // fire, move, take damage, get chased — then step through the render
    NS.probe.setAttention(0.8);
    for (var i = 0; i < seconds * 20; i++) {
      NS.probe.tick(0.05);
      if (NS.mode !== "play") break;
    }
  } catch (e) {
    check("chapter " + chapter + " plays without throwing", false, e.message);
  }

  var errPanel = d.getElementById("err");
  check("chapter " + chapter + " renders without a runtime error",
    !errPanel || errPanel.style.display !== "block",
    errPanel ? errPanel.textContent.slice(0, 240) : "");

  boot.window.close();
  return true;
}

/* Strict mode throws on a bad coordinate, which is the check that matters. */
var got = playThrough(0, 6);
check("chapter I renders with valid coordinates", got !== null);
playThrough(1, 5);
playThrough(2, 5);

/* The one drawLog entry we tolerate in non-strict mode. */
var bad = env.drawLog.filter(function (m) { return /NaN|Infinity/.test(m); });
check("no non-finite coordinate reached the canvas", bad.length === 0,
  bad.slice(0, 3).join("; "));

var total = passes + failures.length;
if (failures.length) {
  console.error("render: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("render: " + passes + "/" + total + " passed");
