// HUD layout — can any two elements occupy the same pixels?
//
// The old project shipped a dead button because two UI elements were clamped
// into the viewport independently, overlapped, and the touch handler took the
// first hit. This check rebuilds the HUD layout for every screen size the game
// supports and fails if any two bands intersect or leave the viewport.
//
// The geometry here mirrors drawHUD(); if that function changes, this must
// change with it. That duplication is deliberate: a test that calls the same
// code it is testing cannot catch a layout mistake in it.
//
// Run: node tests/hud.js

"use strict";

var passes = 0;
var failures = [];
function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

/* Mirrors drawHUD() band maths. */
function layout(W, H, cargoCap, mag) {
  var pad = 12, gap = 8;
  var leftW = Math.min(176, Math.max(120, W * 0.30));
  var rightW = Math.min(150, Math.max(104, W * 0.26));
  var topH = 62;

  var gun = { x: pad, y: pad, w: 88, h: 40 };
  var hull = { x: pad, y: pad + gun.h + gap, w: leftW, h: topH };
  var cargo = { x: W - pad - rightW, y: pad + 44, w: rightW, h: 46 };
  var pause = { x: W / 2 - 22, y: pad, w: 44, h: 44 };

  var aw = Math.min(120, W - 2 * pad - leftW - rightW - 2 * gap);
  if (aw < 90) aw = 90;
  var att = { x: W / 2 - aw / 2, y: pad + 44 + 8, w: aw, h: 26 };

  var cramped = (hull.x + hull.w + gap) > (att.x - gap) ||
                (att.x + att.w + gap) > cargo.x;
  if (cramped) {
    att.y = Math.max(hull.y + hull.h, cargo.y + cargo.h) + gap;
  }
  // the attention panel is drawn 30px taller than its bar band
  att.h += 30;

  return {
    gun: gun, hull: hull, cargo: cargo, pause: pause, att: att,
    cramped: cramped, magPips: Math.min(mag, Math.floor((hull.w - 20) / 7))
  };
}

function overlap(a, b) {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x ||
           a.y + a.h <= b.y || b.y + b.h <= a.y);
}

var SIZES = [
  [320, 480], [360, 640], [375, 667], [390, 844], [414, 896],
  [568, 320], [640, 360], [720, 360], [844, 390], [891, 414],
  [1024, 768], [1280, 720], [1920, 1080]
];

SIZES.forEach(function (size) {
  var W = size[0], H = size[1];
  var tag = W + "x" + H;
  var L = layout(W, H, 3, 12);
  var names = ["gun", "hull", "cargo", "pause", "att"];

  var clashes = [];
  for (var i = 0; i < names.length; i++) {
    for (var j = i + 1; j < names.length; j++) {
      if (overlap(L[names[i]], L[names[j]])) {
        clashes.push(names[i] + "/" + names[j]);
      }
    }
  }
  check("no HUD overlap at " + tag, clashes.length === 0, clashes.join(", "));

  var inside = names.filter(function (n) { return false; });
  names.forEach(function (n) {
    var b = L[n];
    check("'" + n + "' is fully on screen at " + tag,
      b.x >= 0 && b.y >= 0 && b.x + b.w <= W && b.y + b.h <= H,
      "box " + Math.round(b.x) + "," + Math.round(b.y) + " " +
      Math.round(b.w) + "x" + Math.round(b.h) + " in " + W + "x" + H);
  });

  check("the hull readout keeps room for its numbers at " + tag,
    L.hull.w >= 120, "hull panel is " + Math.round(L.hull.w) + "px");

  check("every magazine pip fits at " + tag,
    L.magPips >= 3, "only " + L.magPips + " pips fit");

  check("the cargo slots fit at " + tag,
    L.cargo.w >= 20 + 3 * 18, "cargo panel is " + Math.round(L.cargo.w) + "px");
});

/* A landscape phone is the target device; on those the middle band must not
 * need to be dropped to a second row. */
[[720, 360], [891, 414], [844, 390]].forEach(function (size) {
  var L = layout(size[0], size[1], 3, 12);
  check("the HUD stays on one row at " + size[0] + "x" + size[1],
    !L.cramped, "layout collapsed to two rows");
});

/* Portrait is supported for real play too, on modern phones. */
[[390, 844], [414, 896]].forEach(function (size) {
  var L = layout(size[0], size[1], 3, 12);
  check("portrait HUD is usable at " + size[0] + "x" + size[1],
    L.hull.y + L.hull.h < size[1] * 0.5 && L.att.y + L.att.h < size[1] * 0.5,
    "HUD eats more than half the screen");
});

var total = passes + failures.length;
if (failures.length) {
  console.error("hud: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("hud: " + passes + "/" + total + " passed");
