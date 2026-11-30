// Boot check.
//
// The shell shipped once with a <div id="ui"> missing from head.html. A syntax
// check passed, the unit tests passed, and the page was blank anyway. Then the
// first real build threw `CH is not defined` on the title screen, which a
// syntax check also cannot see. This file exists so neither recurs
// (docs/LESSONS.md §1, §4, §6).
//
// Two layers:
//   1. Static  - every id the script looks up must exist in the built file.
//   2. Runtime - boot the page in a stubbed DOM and walk the screens.
//
// Run: node tests/boot.js

"use strict";

var fs = require("fs");
var path = require("path");
var env = require("./env");

var ROOT = env.ROOT;
var passes = 0;
var failures = [];

function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

var built = env.built();
check("built file exists", built !== null, "run `bash build.sh` first");
if (built === null) finish();

var head = fs.readFileSync(path.join(ROOT, "src", "head.html"), "utf8");
var js = fs.readFileSync(path.join(ROOT, "src", "game.js"), "utf8");

/* ---------------- static ---------------- */

check("head.html ends with an opening <script> tag",
  /<script>\s*$/.test(head), "the game will never boot without it");

check("head.html contains #ui", /id="ui"/.test(head),
  "the script renders into #ui; without it the page is blank");

check("built file closes the document", /<\/html>\s*$/.test(built));

check("built file is self-contained",
  !/<link[^>]+href="(?!data:)/i.test(built) && !/<script[^>]+src=/i.test(built),
  "external stylesheet or script reference found");

// every static getElementById("x") target must exist in the page
var ids = {};
var m;
var re = /getElementById\(\s*["']([^"']+)["']\s*\)/g;
while ((m = re.exec(js))) ids[m[1]] = true;
Object.keys(ids).forEach(function (id) {
  check("id '" + id + "' exists in the page", built.indexOf('id="' + id + '"') !== -1,
    "getElementById('" + id + "') returns null at runtime");
});

/* ---------------- runtime ---------------- */

var boot = env.bootGame({ width: 900, height: 480 });
if (!boot) {
  console.log("boot: jsdom not installed — runtime checks skipped");
  finish();
}
if (boot.error) {
  check("game boots", false, boot.error);
  finish();
}

var w = boot.window;
var d = boot.document;
var NS = w.__NS;
var errPanel = d.getElementById("err");

check("no uncaught script errors", boot.errs.length === 0, boot.errs.join("; "));
check("error panel stayed hidden", !errPanel || errPanel.style.display !== "block",
  "boot threw: " + (errPanel ? errPanel.textContent.slice(0, 240) : ""));
check("__NS exposed on window", typeof NS === "object" && NS !== null);
check("title screen rendered", !!d.querySelector("h1"));
check("title screen has a deploy button", !!d.getElementById("b-deploy"));
check("starts in menu mode", NS.mode === "menu", "mode is " + NS.mode);
check("version readable", typeof NS.version === "string");

/* probe surface must exist or every later check is blind */
check("probe surface exposed", !!NS.probe && typeof NS.probe.tick === "function");
if (!NS.probe) finish();

/* fresh save */
NS.probe.clearSave();
check("save resets to chapter I", NS.state.chapter === 0);
check("save resets unlocked to 1", NS.state.unlocked === 1);

/* ---------------- walk a run ---------------- */

/* Starting a run may open an intro comms screen, which correctly pauses the
 * simulation. Dismiss it the way a player would. */
function dive() {
  if (NS.mode === "chapter") {
    var go = d.getElementById("b-go");
    check("intro screen offers a continue button", !!go);
    if (go) go.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  }
}

NS.startRun();
dive();
check("run starts in play mode", NS.mode === "play", "mode is " + NS.mode);

var info = NS.probe.info();
check("deck built with cargo", info.cargoCap > 0);
check("deck has enemies", info.drones > 0, "drones: " + info.drones);

/* the loop never runs under jsdom, so drive it by hand */
NS.probe.tick(1.0);
check("simulation advances without throwing", NS.mode === "play");

/* cargo pickup opens the gate */
NS.probe.giveCargo(3);
NS.probe.tick(0.1);
check("gate opens at full cargo", NS.probe.info().exitOpen === true);

/* reaching the gate banks the run */
NS.probe.toGate();
NS.probe.tick(0.2);
check("reaching the gate ends the run", NS.mode === "over", "mode is " + NS.mode);
check("banked cargo is recorded", NS.state.totalCargo > 0,
  "totalCargo: " + NS.state.totalCargo);
check("chapter II unlocks on a win", NS.state.unlocked >= 2,
  "unlocked: " + NS.state.unlocked);

/* noise raises attention; enough of it summons the pursuer */
NS.probe.clearSave();
NS.startRun();
dive();
NS.probe.setAttention(0.9);
NS.probe.tick(0.5);
check("high attention summons the pursuer",
  NS.probe.info().purseActive === true);

/* damage kills, and death ends the run */
NS.probe.hitPlayer(500);
NS.probe.tick(0.1);
check("lethal damage marks the player dead", NS.game.dead === true);

w.close();
finish();

function finish() {
  var total = passes + failures.length;
  if (failures.length) {
    console.error("boot: " + passes + "/" + total + " passed");
    failures.forEach(function (f) { console.error("  FAIL  " + f); });
    process.exit(1);
  }
  console.log("boot: " + passes + "/" + total + " passed");
  process.exit(0);
}
