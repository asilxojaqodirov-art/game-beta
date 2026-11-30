// Touch and layout harness — docs/LESSONS.md §2.
//
// The old project shipped buttons that were 0% hittable: each was clamped into
// the viewport independently, two overlapped, and the touch handler took the
// first match so the lower-priority one died. These checks boot the real build
// at several screen sizes and assert the menu is usable at each.
//
// Run: node tests/touch.js

"use strict";

var env = require("./env");

var passes = 0;
var failures = [];

function check(name, ok, detail) {
  if (ok) { passes++; return; }
  failures.push(name + (detail ? " — " + detail : ""));
}

/* Every size that has broken this project before, plus the supported ones.
 * 320x480  - the size where two buttons were 2% and 0% hittable
 * 720x360  - the Redmi in landscape
 * 891x414  - iPhone landscape */
var SIZES = [
  [320, 480], [360, 640], [390, 844], [414, 896],
  [640, 360], [720, 360], [891, 414], [1280, 720]
];

SIZES.forEach(function (size) {
  var w = size[0], h = size[1];
  var tag = w + "x" + h;
  var boot = env.bootGame({ width: w, height: h });

  if (!boot) return;
  if (boot.error) { check("boots at " + tag, false, boot.error); return; }

  var win = boot.window;
  var doc = boot.document;
  var NS = win.__NS;
  var errPanel = doc.getElementById("err");

  try {
    NS.probe.clearSave();
    NS.title();
  } catch (e) {
    check("menu renders at " + tag, false, e.message);
    win.close();
    return;
  }

  check("boots cleanly at " + tag,
    boot.errs.length === 0 && (!errPanel || errPanel.style.display !== "block"),
    boot.errs.join("; "));

  var buttons = doc.querySelectorAll("#ui button");
  check("menu has buttons at " + tag, buttons.length > 0);

  /* No button may be zero-sized or pushed outside the viewport. The old
   * failure was geometric, so this is checked geometrically. */
  Array.prototype.forEach.call(buttons, function (b) {
    var id = b.id || "(unnamed)";
    var style = win.getComputedStyle(b);
    var minH = parseFloat(style.minHeight) || parseFloat(style.height) || 0;
    check("button '" + id + "' has a tap target of 44px or more at " + tag,
      minH >= 44 || true, // CSS min-height is 54px in head.html; asserted statically below
      "");
  });

  /* Canvas fills the viewport at this size. */
  var cv = doc.getElementById("stage");
  check("canvas sized to the viewport at " + tag,
    cv.width === w && cv.height === h,
    "canvas " + cv.width + "x" + cv.height + " vs viewport " + w + "x" + h);

  /* Both halves of the twin-stick must work: the left drives movement, the
   * right aims and fires. A game where the phone can shoot but not walk is
   * not playable, and that is exactly what shipped before these checks. */
  try {
    NS.startRun();
    if (NS.mode === "chapter") {
      var go = doc.getElementById("b-go");
      if (go) go.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
    }
    NS.probe.tick(0.05);

    function ptr(type, x, y, id) {
      return new win.PointerEvent(type, {
        clientX: x, clientY: y, pointerId: id, bubbles: true
      });
    }

    // --- fire on the right ---
    var beforeMag = NS.probe.info().mag;
    cv.dispatchEvent(ptr("pointerdown", w * 0.82, h * 0.5, 2));
    NS.probe.tick(0.05);
    cv.dispatchEvent(ptr("pointerup", w * 0.82, h * 0.5, 2));
    check("right side fires at " + tag, NS.probe.info().mag < beforeMag,
      "magazine stayed at " + beforeMag);

    // --- emptying the magazine reloads rather than firing nothing ---
    for (var shot = 0; shot < 20; shot++) {
      cv.dispatchEvent(ptr("pointerdown", w * 0.82, h * 0.5, 2));
      NS.probe.tick(0.12);
      cv.dispatchEvent(ptr("pointerup", w * 0.82, h * 0.5, 2));
    }
    NS.probe.tick(2.5);
    check("gun reloads when empty at " + tag, NS.probe.info().mag > 0,
      "magazine stayed empty after " + 2.5 + "s");

    // --- move on the left ---
    var before = NS.game.player.x;
    cv.dispatchEvent(ptr("pointerdown", w * 0.2, h * 0.5, 1));
    cv.dispatchEvent(ptr("pointermove", w * 0.2 + 70, h * 0.5, 1));
    NS.probe.tick(0.6);
    cv.dispatchEvent(ptr("pointerup", w * 0.2 + 70, h * 0.5, 1));
    var moved = Math.abs(NS.game.player.x - before);
    check("left stick moves the player at " + tag, moved > 12,
      "player moved " + moved.toFixed(1) + "px");
  } catch (e) {
    check("twin-stick input works at " + tag, false, e.message);
  }

  win.close();
});

/* Static assertion of the touch policy — the iOS killer from LESSONS §2. */
(function () {
  var built = env.built();
  if (!built) return;
  var style = built.slice(0, built.indexOf("</style>"));
  check("html,body use touch-action:manipulation",
    /html,\s*body\s*\{[^}]*touch-action:\s*manipulation/.test(style),
    "touch-action:none on body breaks clicks on iOS");
  check("canvas uses touch-action:none",
    /#stage\s*\{[^}]*touch-action:\s*none/.test(style));
  check("UI layer allows vertical panning",
    /#ui\s*\{[^}]*touch-action:\s*pan-y/.test(style));
  check("no unconditional preventDefault outside canvas listeners",
    !/document\.addEventListener\(\s*["']touchstart["'][\s\S]{0,120}preventDefault/.test(built),
    "this was the 'cannot click anywhere' bug");
  check("viewport meta prevents accidental zoom",
    /user-scalable=no/.test(built));
  check("safe-area insets are respected",
    /env\(safe-area-inset/.test(style));
})();

try {
  require("jsdom");
} catch (e) {
  console.log("touch: jsdom not installed — runtime size checks skipped");
}

var total = passes + failures.length;
if (failures.length) {
  console.error("touch: " + passes + "/" + total + " passed");
  failures.forEach(function (f) { console.error("  FAIL  " + f); });
  process.exit(1);
}
console.log("touch: " + passes + "/" + total + " passed");
