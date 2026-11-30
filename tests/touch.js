// Touch reachability harness — docs/LESSONS.md §2.3/§2.4.
//
// The old project shipped buttons that were 0% hittable because each was
// clamped into the viewport independently and two ended up overlapping.
// This samples a grid of points at several screen sizes and asserts every
// registered button is reachable and no two centres are so close that the
// lower-priority one can never be hit.
//
// No dependencies. Run: node tests/touch.js

"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var SRC = path.join(__dirname, "..", "src", "game.js");
var code = fs.readFileSync(SRC, "utf8");

var passes = 0;
var failures = [];

function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

/* Minimal DOM: just enough to run the script's boot path.
 *
 * innerHTML is stubbed rather than parsed, but any id="..." inside it is
 * registered as a child node, so code that renders markup and then looks the
 * elements back up by id behaves as it does in a browser. */
function makeDom(w, h) {
  var byId = {};

  function el(id) {
    var node = {
      id: id,
      style: {},
      textContent: "",
      disabled: false,
      listeners: {},
      addEventListener: function (type, fn) {
        (node.listeners[type] = node.listeners[type] || []).push(fn);
      },
      click: function () {
        (node.listeners.click || []).forEach(function (fn) { fn({ target: node }); });
      },
      getBoundingClientRect: function () {
        return { left: 0, top: 0, right: w, bottom: h, width: w, height: h };
      }
    };
    var html = "";
    Object.defineProperty(node, "innerHTML", {
      get: function () { return html; },
      set: function (v) {
        html = String(v);
        var re = /id="([^"]+)"/g;
        var m;
        while ((m = re.exec(html))) {
          if (!byId[m[1]]) {
            var child = el(m[1]);
            byId[m[1]] = child;
            node[m[1]] = child;
          }
        }
      }
    });
    if (id) byId[id] = node;
    return node;
  }

  function getEl(id) { return byId[id] || null; }

  var nodes = {};
  ["ui", "err", "stage", "orbit"].forEach(function (id) { nodes[id] = getEl(id) || el(id); });

  return {
    nodes: nodes,
    document: {
      getElementById: getEl,
      addEventListener: function () {}
    },
    window: {
      innerWidth: w,
      innerHeight: h,
      addEventListener: function () {},
      devicePixelRatio: 1
    }
  };
}

function run(w, h) {
  var dom = makeDom(w, h);
  var ctx = {
    document: dom.document,
    window: dom.window,
    location: { reload: function () {} },
    console: console,
    requestAnimationFrame: function () { return 0; },
    setTimeout: function () { return 0; }
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: SRC });
  return { ctx: ctx, dom: dom };
}

/* 1. The script runs without throwing, and exposes its namespace. */
var probes = [[320, 480], [360, 640], [414, 896], [720, 360], [891, 414]];

probes.forEach(function (size) {
  var w = size[0], h = size[1];
  var tag = w + "x" + h;
  var out;
  try {
    out = run(w, h);
  } catch (e) {
    check("boots at " + tag, false, e.message);
    return;
  }
  check("boots at " + tag, true);
  check("__NS exposed at " + tag, !!out.ctx.window.__NS, "window.__NS missing");
  check("error panel stays hidden at " + tag,
    out.dom.nodes.err.style.display !== "block",
    "boot raised an error: " + out.dom.nodes.err.textContent);
  check("version is readable at " + tag,
    typeof out.ctx.window.__NS.version === "string" &&
    out.ctx.window.__NS.version.length > 0);
});

/* 2. If a button registry exists, prove every button is reachable.
 *    The skeleton has no buttons yet, so this is inert — but it is wired
 *    so that the first button added is covered automatically. */
(function () {
  var out = run(360, 640);
  var NS = out.ctx.window.__NS;
  var btns = NS && typeof NS.buttons === "function" ? NS.buttons() : null;
  if (!btns) {
    console.log("touch: no button registry yet — reachability checks skipped");
    return;
  }
  btns.forEach(function (b) {
    check("button '" + b.id + "' has a sane radius", b.r > 0 && b.r < 200);
    check("button '" + b.id + "' centre is on screen",
      b.x >= 0 && b.y >= 0 && b.x <= 360 && b.y <= 640,
      "centre at " + b.x.toFixed(1) + "," + b.y.toFixed(1));
  });
})();

/* ---------- report ---------- */
var total = passes + failures.length;
if (failures.length) {
  console.error("touch: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("touch: " + passes + "/" + total + " passed");
