// Shared test environment.
//
// jsdom has no 2D canvas, and the game draws every frame. Without a stub the
// boot check fails on infrastructure instead of on the game (LESSONS §6).
// Everything that needs a DOM goes through here so the stub exists once.

"use strict";

var fs = require("fs");
var path = require("path");

var ROOT = path.join(__dirname, "..");

function built() {
  var p = path.join(ROOT, "game.html");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
}

var drawLog = [];

function stubCanvas(w, opts) {
  var strict = !!(opts && opts.strict);
  var grad = { addColorStop: function () {} };

  // Every numeric argument handed to the canvas must be a real number.
  // A single NaN silently blanked the old build with no error at all.
  function guard(name, args) {
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (typeof a === "number" && !isFinite(a)) {
        var msg = "NaN/Infinity passed to " + name + "() argument " + i;
        if (strict) throw new Error(msg);
        drawLog.push(msg);
        return;
      }
    }
  }

  function ctx2d() {
    var target = {
      canvas: null,
      createLinearGradient: function () { return grad; },
      createRadialGradient: function () { return grad; },
      createPattern: function () { return null; },
      measureText: function (t) { return { width: String(t).length * 6 }; },
      getImageData: function (x, y, ww, hh) {
        return { width: ww, height: hh, data: new Uint8ClampedArray(ww * hh * 4) };
      },
      setTransform: function () {},
      save: function () {},
      restore: function () {}
    };
    return new Proxy(target, {
      get: function (t, k) {
        if (k in t) return t[k];
        return function () { guard(String(k), arguments); };
      },
      set: function (t, k, v) { t[k] = v; return true; }
    });
  }

  w.HTMLCanvasElement.prototype.getContext = function (kind) {
    return kind === "2d" ? ctx2d() : null;
  };
  w.HTMLCanvasElement.prototype.toDataURL = function () {
    return "data:image/png;base64,";
  };

  // The real loop never advances under jsdom, so it is disabled entirely;
  // tests drive the simulation through __NS.probe.tick() instead.
  w.requestAnimationFrame = function () { return 0; };
  w.cancelAnimationFrame = function () {};

  if (!w.AudioContext) w.AudioContext = null;
}

/** Boot the built game at a given viewport size. Returns null without jsdom. */
function bootGame(opts) {
  var jsdom;
  try {
    jsdom = require("jsdom");
  } catch (e) {
    return null;
  }

  var html = built();
  if (html === null) return { error: "game.html is missing — run `bash build.sh`" };

  var w = (opts && opts.width) || 800;
  var h = (opts && opts.height) || 450;
  var errs = [];
  var seed = (opts && opts.seed) || null;

  var dom = new jsdom.JSDOM(html, {
    url: "http://localhost/game.html",
    runScripts: "dangerously",
    pretendToBeVisual: false,
    beforeParse: function (win) {
      stubCanvas(win, { strict: !!(opts && opts.strict) });
      Object.defineProperty(win, "innerWidth", { value: w, configurable: true });
      Object.defineProperty(win, "innerHeight", { value: h, configurable: true });
      Object.defineProperty(win, "devicePixelRatio", { value: 1, configurable: true });
      // A fresh jsdom has no origin, so localStorage throws on access. A real
      // page is served over http, so mount on a real URL and seed any saved
      // state first - that is what makes save/reload behaviour testable.
      try { win.localStorage.clear(); } catch (e) {}
      if (seed) {
        try { win.localStorage.setItem(seed.key, seed.value); } catch (e) {}
      }
      win.addEventListener("error", function (e) { errs.push(e.message); });
    }
  });

  return { dom: dom, window: dom.window, document: dom.window.document, errs: errs, width: w, height: h };
}

/** Read what the game has written to storage, without booting it. */
function readSave(win) {
  try { return win.localStorage.getItem("lc_save_v1"); } catch (e) { return null; }
}

module.exports = {
  bootGame: bootGame,
  readSave: readSave,
  built: built,
  ROOT: ROOT,
  stubCanvas: stubCanvas,
  drawLog: drawLog
};
