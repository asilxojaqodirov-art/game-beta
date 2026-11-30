// Copyright guard — docs/LESSONS.md §7.
//
// The previous project had to be rebuilt because borrowed enemy and
// achievement names from another game were used. A rename was not enough.
// This check fails the build if any borrowed name reappears in player-facing
// text. Add to the list whenever something is discovered.
//
// Run: node tests/ipguard.js

"use strict";

var fs = require("fs");
var path = require("path");

var ROOT = path.join(__dirname, "..");
var SRC = path.join(ROOT, "src");

// Names that must never appear in the game. Case-insensitive, word-ish.
var BANNED = [
  // other survival-horror shooters
  "smoker", "boomer", "jockey", "hunter", "charger", "spitter",
  "tongue twister", "counter-pounce", "dry clean only",
  "left 4 dead", "left4dead", "l4d",
  // the previous project's own borrowed naming
  "project omega", "dead sector", "zero hour",
  // comic-book property names
  "marvel", "avengers", "spider-man", "x-men", "wolverine",
  "hydra", "shield initiative", "stark industries"
];

// Internal keys are deliberately exempt: renaming them risks save-breaking
// bugs for no user-visible gain (docs/LESSONS.md §7).
var EXEMPT_FILES = [];

var hits = [];
var scanned = 0;

function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    var full = path.join(dir, d.name);
    if (d.isDirectory()) return walk(full);
    if (!/\.(js|html|css|md|json)$/i.test(d.name)) return;
    if (EXEMPT_FILES.indexOf(d.name) !== -1) return;
    scanned++;
    var text = fs.readFileSync(full, "utf8").toLowerCase();
    BANNED.forEach(function (term) {
      var at = text.indexOf(term);
      if (at === -1) return;
      var line = text.slice(0, at).split("\n").length;
      hits.push(path.relative(ROOT, full) + ":" + line + "  contains '" + term + "'");
    });
  });
}

if (!fs.existsSync(SRC)) {
  console.error("ipguard: src/ is missing");
  process.exit(1);
}

walk(SRC);

if (hits.length) {
  console.error("ipguard: found borrowed names in player-facing source");
  hits.forEach(function (h) { console.error("  FAIL  " + h); });
  process.exit(1);
}

console.log("ipguard: clean (" + scanned + " files scanned, " +
  BANNED.length + " terms)");
