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

/* Complete whatever the deck actually asks for, then leave through the gate.
 * Each chapter has a different objective now, so this dispatches on it rather
 * than assuming cargo everywhere. */
function completeObjective(NS) {
  var g = NS.game;
  if (!g) return;

  if (g.obj.kind === "cargo") {
    var guard = 0;
    while (NS.game && NS.game.cargo < NS.game.obj.need && guard++ < 20) {
      var crate = NS.game.loot.filter(function (l) { return !l.taken; })[0];
      if (!crate) break;
      NS.probe.placePlayer(crate.x, crate.y);
      NS.probe.tick(0.05);
    }
  } else if (g.obj.kind === "relays") {
    var relays = NS.probe.relays();
    relays.forEach(function (r) {
      NS.probe.placePlayer(r.x, r.y);
      NS.probe.tick(2.0);          // relays take time to trip
    });
  } else if (g.obj.kind === "core") {
    var core = NS.probe.core();
    NS.probe.placePlayer(core.x, core.y);
    NS.probe.tick(0.1);
  }
}

function winOnce(NS) {
  completeObjective(NS);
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
check("chapter I asks for salvage", NS.game.obj.kind === "cargo",
  "objective is " + NS.game.obj.kind);

winOnce(NS);
check("winning chapter I ends the run", NS.mode === "over", "mode " + NS.mode);
check("chapter I banks cargo", NS.state.totalCargo > 0);
check("chapter I unlocks chapter II", NS.state.unlocked === 2, "unlocked " + NS.state.unlocked);
check("chapter I advances to chapter II", NS.state.chapter === 1);
check("best run recorded", NS.state.best > 0);

check("a completed deck pays credits", NS.state.credits > 0,
  "credits " + NS.state.credits);

/* The first weapon must be affordable after a single clear, or the loadout
 * screen is a shop you can never buy from. */
check("one clean run can buy the first weapon",
  NS.state.credits >= 550, "credits " + NS.state.credits + " vs price 550");

/* ---- chapter II ---- */
NS.startRun();
dive(NS, d, w);
check("chapter II runs deeper than chapter I", NS.game.drones.length >= 5,
  "enemies " + NS.game.drones.length);
check("chapter II asks for relays", NS.game.obj.kind === "relays",
  "objective is " + NS.game.obj.kind);
check("chapter II has two relays", NS.probe.relays().length === 2);
check("chapter II gate is closed at the start", NS.game.exitOpen === false);

winOnce(NS);
check("chapter II unlocks chapter III", NS.state.unlocked === 3, "unlocked " + NS.state.unlocked);
check("chapter II advances to chapter III", NS.state.chapter === 2);
check("chapter II pays out even though it asks for relays",
  NS.state.credits > 550, "credits " + NS.state.credits +
  " — a relay objective that pays nothing makes the deck pointless");

/* ---- chapter III ---- */
NS.startRun();
dive(NS, d, w);
check("chapter III has a core to recover", !!NS.game.core,
  "the core is the point of chapter III");
check("chapter III is the deepest deck", NS.game.drones.length >= 10,
  "enemies " + NS.game.drones.length);

check("chapter III asks for the core", NS.game.obj.kind === "core");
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
NS.probe.hitPlayer(999);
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
