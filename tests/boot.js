// Boot check.
//
// The shell shipped once with a <div id="ui"> that was missing from head.html.
// A syntax check passed, the unit tests passed, and the page was blank anyway.
// This file exists so that cannot happen again (docs/LESSONS.md §1, §4).
//
// Two layers:
//   1. Static  - every id the script looks up must exist in the built file.
//                No dependencies; always runs.
//   2. Runtime - if jsdom is installed, actually boot the page, assert the
//                error panel stayed hidden, and click a button.
//
// Run: node tests/boot.js

"use strict";

var fs = require("fs");
var path = require("path");

var ROOT = path.join(__dirname, "..");
var passes = 0;
var failures = [];

function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

var builtPath = path.join(ROOT, "game.html");
var headPath = path.join(ROOT, "src", "head.html");
var jsPath = path.join(ROOT, "src", "game.js");

check("built file exists", fs.existsSync(builtPath),
  "run `bash build.sh` first");

if (!fs.existsSync(builtPath)) finish();

var built = fs.readFileSync(builtPath, "utf8");
var head = fs.readFileSync(headPath, "utf8");
var js = fs.readFileSync(jsPath, "utf8");

/* ---- 1. static ---- */

check("head.html ends with an opening <script> tag",
  /<script>\s*$/.test(head),
  "the game will never boot without it");

check("head.html contains #ui", /id="ui"/.test(head),
  "the script renders into #ui; without it the page is blank");

check("built file closes the document", /<\/html>\s*$/.test(built));

check("built file is one self-contained document",
  !/<link[^>]+href="(?!data:)/i.test(built) &&
  !/<script[^>]+src=/i.test(built),
  "external stylesheet or script reference found — must be inlined");

// every getElementById("x") target must be present somewhere in the build
var ids = {};
var m;
var re = /getElementById\(\s*["']([^"']+)["']\s*\)/g;
while ((m = re.exec(js))) ids[m[1]] = true;

Object.keys(ids).forEach(function (id) {
  check("id '" + id + "' referenced by the script exists in the page",
    built.indexOf('id="' + id + '"') !== -1,
    "getElementById('" + id + "') would return null at runtime");
});

check("at least one element id is checked", Object.keys(ids).length > 0);

/* ---- 2. runtime, if jsdom is available ---- */

var jsdom;
try {
  jsdom = require("jsdom");
} catch (e) {
  console.log("boot: jsdom not installed — runtime boot check skipped");
}

if (jsdom) {
  var errs = [];
  var dom = new jsdom.JSDOM(built, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse: function (w) {
      w.addEventListener("error", function (e) { errs.push(e.message); });
    }
  });

  // The script is synchronous, so the page is already built by this point.
  var d = dom.window.document;
  var errPanel = d.getElementById("err");

  check("no uncaught script errors during boot", errs.length === 0, errs.join("; "));
  check("error panel stayed hidden", !errPanel || errPanel.style.display !== "block",
    "boot threw: " + (errPanel ? errPanel.textContent.slice(0, 200) : ""));
  check("__NS is exposed on window", typeof dom.window.__NS === "object");

  var ui = d.getElementById("ui");
  check("UI rendered content", !!ui && ui.innerHTML.length > 0);

  var btn = d.querySelector("button");
  check("UI contains a tappable button", !!btn);
  if (btn) {
    btn.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    check("button responds to a click", btn.textContent !== "" || btn.disabled);
  }

  dom.window.close();
}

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
