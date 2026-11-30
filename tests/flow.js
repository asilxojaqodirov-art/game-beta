// Progression flow — does a run actually reward the player and open the story?
//
// Tested from a genuinely fresh save, because that is the only path a new
// player takes. A run must be winnable by walking to the cargo and leaving,
// the chapters must unlock in order, and the save must survive a page reload.
//
// Run: node tests/flow.js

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

/* Walk the deck collecting cargo, then leave through the gate. Teleporting the
 * player stands in for walking, so the test measures the rules and not the
 * frame rate. */
function winOnce(NS) {
  var guard = 0;
  while (NS.game && NS.game.cargo < NS.game.cargoCap && guard++ < 16) {
    var crate = NS.game.loot.filter(function (l) { return !l.taken; })[0];
    if (!crate) break;
    NS.probe.placePlayer(crate.x, crate.y);
    NS.probe.tick(0.05);
    if (NS.game && NS.game.boss && NS.game.core && !NS.game.core.taken) {
      NS.probe.placePlayer(NS.game.core.x, NS.game.core.y);
      NS.probe.tick(0.05);
    }
  }
  NS.probe.toGate();
  NS.probe.tick(0.2);
}

var boot = env.bootGame({ width: 891, height: 414 });
if (!boot) {
  console.log("flow: jsdom not installed — skipped");
  process.exit(0);
}

var NS = boot.window.__NS;
var d = boot.document;
var w = boot.window;

NS.probe.clearSave();
check("fresh save starts at chapter I", NS.state.chapter === 0);
check("fresh save has one chapter unlocked", NS.state.unlocked === 1);
check("fresh save has no cargo", NS.state.totalCargo === 0);

/* ---- chapter I ---- */
NS.startRun();
dive(NS, d, w);
check("chapter I has enemies", NS.game.drones.length > 0);
check("chapter I cargo hold is 3", NS.game.cargoCap === 3);

winOnce(NS);
check("winning chapter I ends the run", NS.mode === "over", "mode " + NS.mode);
check("chapter I banks cargo", NS.state.totalCargo > 0);
check("chapter I unlocks chapter II", NS.state.unlocked === 2, "unlocked " + NS.state.unlocked);
check("chapter I advances to chapter II", NS.state.chapter === 1);
check("best run recorded", NS.state.best > 0);

/* ---- chapter II ---- */
NS.startRun();
dive(NS, d, w);
check("chapter II runs deeper than chapter I", NS.game.drones.length >= 5,
  "enemies " + NS.game.drones.length);

winOnce(NS);
check("chapter II unlocks chapter III", NS.state.unlocked === 3, "unlocked " + NS.state.unlocked);
check("chapter II advances to chapter III", NS.state.chapter === 2);

/* ---- chapter III ---- */
NS.startRun();
dive(NS, d, w);
check("chapter III has a core to recover", !!NS.game.core,
  "the core is the point of chapter III");
check("chapter III is the deepest deck", NS.game.drones.length >= 10,
  "enemies " + NS.game.drones.length);

var core = NS.game.core;
NS.probe.placePlayer(core.x, core.y);
NS.probe.tick(0.1);
check("touching the core fills the hold", NS.game.cargo >= NS.game.cargoCap);
check("recovering the core opens the gate", NS.game.exitOpen === true);

NS.probe.toGate();
NS.probe.tick(0.2);
check("chapter III can be completed", NS.mode === "over", "mode " + NS.mode);
check("chapter III does not loop past the end", NS.state.chapter === 2);

/* ---- losing ---- */
var before = NS.state.totalCargo;
NS.startRun();
dive(NS, d, w);
NS.probe.giveCargo(1);
NS.probe.tick(0.1);
NS.probe.hurt(999);
NS.probe.tick(0.1);
check("lethal damage kills the player", NS.game.dead === true);

/* Wait for the delayed end-of-run screen, then confirm the penalty. */
setTimeout(function () {
  check("dying still ends the run", NS.mode === "over", "mode " + NS.mode);
  check("dying banks less than extracting",
    NS.state.totalCargo - before < NS.game.cargo * 100 + 120,
    "banked " + (NS.state.totalCargo - before) + " from " + NS.game.cargo + " cargo");
  check("dying does not unlock a chapter", NS.state.unlocked === 3);

  /* ---- save survives a reload ---- */
  var savedTotal = NS.state.totalCargo;
  var savedUnlocked = NS.state.unlocked;

  var raw = env.readSave(w);
  check("game writes a save to storage", typeof raw === "string" && raw.length > 0,
    "nothing at lc_save_v1");

  var again = env.bootGame({
    width: 891, height: 414,
    seed: raw ? { key: "lc_save_v1", value: raw } : null
  });
  check("save persists across a reload",
    again.window.__NS.state.totalCargo === savedTotal &&
    again.window.__NS.state.unlocked === savedUnlocked,
    "expected total " + savedTotal + " / unlocked " + savedUnlocked +
    ", got " + again.window.__NS.state.totalCargo + " / " +
    again.window.__NS.state.unlocked);

  again.window.__NS.probe.clearSave();
  again.window.close();
  w.close();
  finish();
}, 1100);

function finish() {
  var total = passes + failures.length;
  if (failures.length) {
    console.error("flow: " + passes + "/" + total + " passed");
    failures.forEach(function (f) { console.error("  FAIL  " + f); });
    process.exit(1);
  }
  console.log("flow: " + passes + "/" + total + " passed");
  process.exit(0);
}
