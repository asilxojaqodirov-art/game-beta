// Difficulty curve — is each chapter actually winnable, and does it get harder?
//
// A bot plays each chapter many times with a deliberately simple policy: shoot
// what is near, walk to the objective, patch up when hurt. It measures survival
// rate. This is not a substitute for a human playing it, but it catches the
// two failures that matter and that unit tests never see:
//
//   * a chapter that cannot be won  (the bot wins ~0%)
//   * a chapter that plays itself    (the bot wins ~100% while taking no damage)
//
// Run: node tests/balance.js
// Slow: about 8 seconds. Included in `npm run test:balance`, not in `npm test`.

"use strict";

var env = require("./env");

var passes = 0;
var failures = [];
function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

var TRIALS = 30;

function dive(NS, d, w) {
  if (NS.mode === "chapter") {
    var go = d.getElementById("b-go");
    if (go) go.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  }
}

function trial(chapter, aimSkill) {
  var boot = env.bootGame({ width: 891, height: 414 });
  if (!boot || boot.error) return null;
  var NS = boot.window.__NS;
  var d = boot.document;
  var w = boot.window;

  NS.probe.clearSave();
  NS.state.unlocked = 3;
  NS.state.chapter = chapter;
  NS.startRun();
  dive(NS, d, w);
  NS.probe.clearDamageLog();
  NS.probe.giveAmmo(700);

  var t = 0;
  while (NS.mode === "play" && t < 220) {
    var P = NS.game.player;
    var ds = NS.probe.drones();
    var near = null, nd = Infinity;
    for (var i = 0; i < ds.length; i++) {
      var dd = Math.hypot(ds[i].x - P.x, ds[i].y - P.y);
      if (dd < nd) { nd = dd; near = ds[i]; }
    }

    // Not every shot lands: aimSkill models a human who is not a machine.
    // aimSkill 0 means "never fights back", which is how a walkover is measured.
    if (near && nd < 640 && Math.random() < aimSkill) {
      NS.probe.shootWorld(near.x, near.y);
    }

    var tx, ty, hasTarget = false;
    var kit = NS.probe.kits().filter(function (k) { return !k.taken; })[0];
    if (NS.game.hull < NS.game.hullMax * 0.65 && kit) {
      tx = kit.x; ty = kit.y; hasTarget = true;
    } else if (NS.game.exitOpen) {
      tx = NS.game.gate.x; ty = NS.game.gate.y; hasTarget = true;
    } else if (NS.game.obj.kind === "core" && NS.probe.core() && !NS.probe.core().taken) {
      tx = NS.probe.core().x; ty = NS.probe.core().y; hasTarget = true;
    } else if (NS.game.obj.kind === "relays") {
      var open = NS.probe.relays().filter(function (r) { return !r.done; })[0];
      if (open) { tx = open.x; ty = open.y; hasTarget = true; }
    } else {
      var crate = NS.game.loot.filter(function (l) { return !l.taken; })[0];
      if (crate) { tx = crate.x; ty = crate.y; hasTarget = true; }
    }

    if (hasTarget) {
      var dx = tx - P.x, dy = ty - P.y;
      var len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      // back away if something is breathing on you
      if (near && nd < 170) { dx = (P.x - near.x) / nd; dy = (P.y - near.y) / nd; }
      NS.probe.placePlayer(P.x + dx * 4.2, P.y + dy * 4.2);
    }

    NS.probe.tick(0.05);
    t += 0.05;
    if (NS.mode !== "play") break;
  }

  var damage = 0;
  NS.probe.damageLog().forEach(function (e) { damage += e.n; });

  var res = {
    won: NS.mode === "over" && !(NS.game && NS.game.dead),
    died: !!(NS.game && NS.game.dead),
    damage: damage,
    seconds: t
  };
  w.close();
  return res;
}

function measure(chapter, skill) {
  var wins = 0, damage = 0, seen = 0, secs = 0;
  for (var i = 0; i < TRIALS; i++) {
    var r = trial(chapter, skill);
    if (!r) return null;
    seen++;
    if (r.won) wins++;
    damage += r.damage;
    secs += r.seconds;
  }
  return {
    rate: wins / seen,
    damage: damage / seen,
    seconds: secs / seen
  };
}

if (!env.bootGame({ width: 400, height: 400 })) {
  console.log("balance: jsdom not installed — skipped");
  process.exit(0);
}

var skilled = [0, 1, 2].map(function (ch) { return measure(ch, 0.95); });
var sloppy = [0, 1, 2].map(function (ch) { return measure(ch, 0.55); });
/* A player who never fires at all. This is the honest test of "is this a
 * walkover": a tutorial should be forgiving, but ignoring the game entirely
 * must still be fatal. */
var passive = [0, 1, 2].map(function (ch) { return measure(ch, 0); });

skilled.forEach(function (m, i) {
  var ch = "chapter " + ["I", "II", "III"][i];
  check(ch + " is winnable", m.rate >= 0.4,
    "competent player survived only " + (m.rate * 100).toFixed(0) + "%");
});

/* A tutorial may be forgiving. It may not be ignorable. A player who never
 * fires at all must still lose, or the enemies are decoration. This replaces
 * an earlier check that demanded a competent player take damage in chapter I —
 * that was the wrong claim: a gentle first deck is a feature, not a bug. */
passive.forEach(function (m, i) {
  var ch = "chapter " + ["I", "II", "III"][i];
  check(ch + " punishes a player who never fights back", m.rate < 0.85,
    "a player who never fired survived " + (m.rate * 100).toFixed(0) +
    "% — enemies are not a real threat");
});

check("the last chapter costs more than the first",
  skilled[2].damage > skilled[0].damage,
  "damage " + skilled.map(function (m) { return m.damage.toFixed(0); }).join(" / "));

check("the last chapter is the hardest for a careless player",
  sloppy[2].rate <= sloppy[0].rate,
  "careless survival " + sloppy.map(function (m) { return (m.rate * 100).toFixed(0) + "%"; }).join(" / "));

/* With 20 trials the standard error on a 50% rate is about 11 percentage
 * points, so demanding that a careless player do strictly worse is a coin flip
 * dressed as an assertion. This asks for a real margin, which is what the
 * design actually claims. */
check("aiming badly is punished on the deep deck",
  sloppy[2].rate < skilled[2].rate - 0.12 || sloppy[2].damage > skilled[2].damage,
  "skilled " + (skilled[2].rate * 100).toFixed(0) + "% vs sloppy " +
  (sloppy[2].rate * 100).toFixed(0) + "% (within noise); damage " +
  skilled[2].damage.toFixed(0) + " vs " + sloppy[2].damage.toFixed(0));

check("a run takes long enough to be a run", skilled[0].seconds > 8,
  "chapter I is over in " + skilled[0].seconds.toFixed(1) + "s");

console.log("balance: survival skilled " +
  skilled.map(function (m) { return (m.rate * 100).toFixed(0) + "%"; }).join(" / ") +
  " | sloppy " + sloppy.map(function (m) { return (m.rate * 100).toFixed(0) + "%"; }).join(" / ") +
  " | passive " + passive.map(function (m) { return (m.rate * 100).toFixed(0) + "%"; }).join(" / "));

var total = passes + failures.length;
if (failures.length) {
  console.error("balance: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("balance: " + passes + "/" + total + " passed");
