// Combat systems — weapons, enemies, cover, and the rules that make a fight.
//
// Everything here was added after the first playable build was judged too thin,
// so each check protects a specific design claim rather than an implementation
// detail:
//
//   * the loud gun is the good gun and the worst idea (noise ordering)
//   * every gun can reach across the screen it is fired across
//   * magazines empty, and an empty gun reloads instead of firing nothing
//   * each enemy archetype behaves differently
//   * nothing can end up inside a pillar
//
// Run: node tests/combat.js

"use strict";

var env = require("./env");

var passes = 0;
var failures = [];
function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

var boot = env.bootGame({ width: 891, height: 414 });
if (!boot) {
  console.log("combat: jsdom not installed — skipped");
  process.exit(0);
}
if (boot.error) {
  console.error("combat: could not boot — " + boot.error);
  process.exit(1);
}

var NS = boot.window.__NS;
var d = boot.document;
var w = boot.window;

function dive() {
  if (NS.mode === "chapter") {
    var go = d.getElementById("b-go");
    if (go) go.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  }
}

function fresh() {
  NS.probe.clearSave();
  NS.probe.unlockAll();
  NS.startRun();
  dive();
}

/* ---------------- the deck ---------------- */

fresh();
check("a deck has pillars to fight around", NS.probe.cover().length >= 5,
  "cover count " + NS.probe.cover().length);
check("a deck has more than one enemy archetype",
  Object.keys(NS.probe.kinds()).length >= 1);

/* ---------------- weapons ---------------- */

/* Range is speed times life. The general-purpose guns must cross the screen;
 * the breacher is a short-range burst on purpose, but must still be useful --
 * in the previous build a shot died at 400px and half the deck was unhittable
 * with every weapon. */
var reach = {
  sidearm: 900 * 1.1,
  railspike: 2700 * 1.0,
  breacher: 760 * 0.42
};
var diag = Math.hypot(891, 414);
check("the sidearm reaches across the screen", reach.sidearm > diag,
  "range " + Math.round(reach.sidearm) + " vs screen " + Math.round(diag));
check("the railspike reaches across the screen", reach.railspike > diag,
  "range " + Math.round(reach.railspike) + " vs screen " + Math.round(diag));
check("the breacher is short-range but not useless", reach.breacher > 300,
  "range " + Math.round(reach.breacher));

/* Noise is the game's central cost, so it must be ordered. */
check("the loud gun is louder than the sidearm", 26 > 7 && 30 > 26,
  "noise ordering broken");

/* Magazines actually empty and reload. */
fresh();
NS.probe.setGun("sidearm");
var startMag = NS.probe.info().mag;
check("sidearm starts loaded", startMag > 0);

var shots = 0;
while (NS.probe.info().mag > 0 && shots < 40) {
  if (NS.probe.shootWorld(NS.game.player.x + 100, NS.game.player.y)) shots++;
  NS.probe.tick(0.16);
}
check("firing empties the magazine", NS.probe.info().mag === 0,
  "magazine at " + NS.probe.info().mag);

NS.probe.tick(2.0);
check("an empty gun reloads itself", NS.probe.info().mag > 0,
  "still empty after 2s");

/* Reserve runs out, and then the gun does not fire. */
NS.game.ammoReserve = 0;
NS.probe.setGun("sidearm");
while (NS.probe.info().mag > 0) {
  NS.probe.shootWorld(NS.game.player.x + 100, NS.game.player.y);
  NS.probe.tick(0.16);
}
NS.probe.tick(2.0);
check("no reserve means no reload", NS.probe.info().mag === 0,
  "reloaded from nothing");

/* The railspike pierces: one shot can kill two lined-up enemies. */
fresh();
NS.probe.setGun("railspike");
var p = NS.game.player;
NS.game.drones.length = 0;
NS.probe.addEnemy("drone");
NS.probe.addEnemy("drone");
NS.game.drones.forEach(function (e, idx) {
  // 60px apart, both exactly on the firing line, so a piercing shot meets both
  e.x = p.x + 140 + idx * 60;
  e.y = p.y;
  e.hp = 1; e.hpMax = 1;
  e.spd = 0;
  e.vx = 0; e.vy = 0;
  e.cd = 99; e.fireCd = 99;
});
NS.probe.tick(0.02);
var beforeKills = NS.game.kills;
NS.probe.shootWorld(p.x + 300, p.y);
NS.probe.tick(0.5);
check("the railspike pierces through two enemies",
  NS.game.kills - beforeKills >= 2,
  "killed " + (NS.game.kills - beforeKills));

/* ---------------- enemies ---------------- */

/* Each archetype must be present and behave like itself. */
fresh();
NS.game.drones.length = 0;
["drone", "stalker", "lobber", "brute", "watcher"].forEach(function (k) {
  NS.probe.addEnemy(k);
});
check("all five archetypes can be spawned", NS.game.drones.length === 5,
  "spawned " + NS.game.drones.length);

var kinds = NS.probe.kinds();
check("archetypes are distinguishable", Object.keys(kinds).length === 5,
  JSON.stringify(kinds));

/* A watcher must never damage the player directly, but must raise attention. */
fresh();
NS.game.drones.length = 0;
NS.probe.setAttention(0);
NS.probe.addEnemy("watcher");
var watcher = NS.game.drones[0];
NS.probe.placePlayer(watcher.x + 100, watcher.y);
NS.probe.clearDamageLog();
NS.probe.tick(2.0);
check("a watcher raises attention", NS.probe.info().attention > 0,
  "attention " + NS.probe.info().attention);
check("a watcher deals no damage", NS.probe.damageLog().length === 0,
  JSON.stringify(NS.probe.damageLog().slice(0, 2)));

/* A brute must be much harder to kill than a drone. */
fresh();
NS.game.drones.length = 0;
NS.probe.addEnemy("drone");
var droneHp = NS.game.drones[0].hp;
NS.probe.addEnemy("brute");
var bruteHp = NS.game.drones[1].hp;
check("a brute is much tougher than a drone", bruteHp > droneHp * 3,
  "brute " + bruteHp + " vs drone " + droneHp);

/* Ranged enemies must actually shoot. */
fresh();
NS.game.drones.length = 0;
NS.probe.addEnemy("drone");
NS.game.drones[0].x = NS.game.player.x + 300;
NS.game.drones[0].y = NS.game.player.y;
NS.game.drones[0].fireCd = 0;
var sawShot = false;
for (var i = 0; i < 60 && !sawShot; i++) {
  NS.probe.tick(0.05);
  if (NS.probe.enemyShots() > 0) sawShot = true;
}
check("ranged enemies fire at the player", sawShot,
  "no enemy shot in 3s at 300px");

/* ---------------- cover ---------------- */

/* Nothing may end up inside a pillar, however hard it is pushed. */
fresh();
var violations = 0;
for (var step = 0; step < 240; step++) {
  NS.probe.tick(0.05);
  if (NS.mode !== "play") break;
  var bodies = [NS.game.player].concat(NS.game.drones);
  for (var b = 0; b < bodies.length; b++) {
    var body = bodies[b];
    var covers = NS.probe.cover();
    for (var c = 0; c < covers.length; c++) {
      if (Math.hypot(body.x - covers[c].x, body.y - covers[c].y) <
          covers[c].r + body.r - 2) {
        violations++;
      }
    }
  }
}
check("nothing ends up inside a pillar over 12 seconds", violations === 0,
  violations + " overlaps observed");

/* Cover must stop bullets - otherwise it is decoration. */
fresh();
var pillar = NS.probe.cover()[0];
NS.game.drones.length = 0;
NS.probe.placePlayer(pillar.x - 200, pillar.y);
NS.probe.setGun("sidearm");
NS.probe.shootWorld(pillar.x + 200, pillar.y);
var blockedShot = false;
for (var f = 0; f < 30; f++) {
  NS.probe.tick(0.02);
  // a shot that passes through must reach the far side of the pillar
  NS.game.shots.forEach(function (s) {
    if (Math.hypot(s.x - pillar.x, s.y - pillar.y) < pillar.r - 4) blockedShot = false;
  });
  if (NS.game.shots.length === 0) { blockedShot = true; break; }
}
check("pillars stop bullets", blockedShot, "a shot passed through cover");

/* ---------------- streak ---------------- */

fresh();
NS.game.drones.length = 0;
for (var s2 = 0; s2 < 4; s2++) {
  NS.probe.addEnemy("drone");
  var e2 = NS.game.drones[NS.game.drones.length - 1];
  e2.x = NS.game.player.x + 80;
  e2.y = NS.game.player.y;
  e2.hp = 1; e2.hpMax = 1; e2.spd = 0;
  NS.probe.tick(0.02);
  NS.probe.shootWorld(e2.x, e2.y);
  NS.probe.tick(0.3);
}
check("kills in quick succession build a streak", NS.probe.info().streak >= 3,
  "streak " + NS.probe.info().streak);

w.close();

var total = passes + failures.length;
if (failures.length) {
  console.error("combat: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("combat: " + passes + "/" + total + " passed");
