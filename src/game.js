/* LAST CARGO — a push-and-extract shooter with a story.
 *
 * Structure (docs/LESSONS.md §4): everything lives in this closure. Only __NS
 * is exposed on window, because inline HTML handlers can only reach what is on
 * window. State is exposed as a live accessor, never a snapshot.
 *
 * Rendering is drawn shapes only - no images, no fonts, no external files.
 */
(function () {
  "use strict";

  var VERSION = "0.4.0";

  /* ============================ failure surface ============================ */

  var errEl = document.getElementById("err");
  function showError(where, e) {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent =
      "RUNTIME ERROR\n" + where + "\n\n" +
      (e && (e.stack || e.message) ? (e.stack || e.message) : String(e)) +
      "\n\nReload to try again.";
  }
  window.addEventListener("error", function (e) {
    showError("uncaught", e.error || e.message);
  });
  window.addEventListener("unhandledrejection", function (e) {
    showError("unhandled rejection", e.reason);
  });

  /* ============================== utilities =============================== */

  var TAU = Math.PI * 2;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function irnd(a, b) { return Math.floor(rnd(a, b + 1)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function dist2(ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    return dx * dx + dy * dy;
  }
  function dist(ax, ay, bx, by) { return Math.sqrt(dist2(ax, ay, bx, by)); }
  function fmt(n) {
    n = Math.round(n);
    return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n);
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* =============================== canvas ================================= */

  var cv = document.getElementById("stage");
  var cx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", function () {
    setTimeout(resize, 120);
  });
  resize();

  /* ============================== constants =============================== */

  var DECK_W = 1600, DECK_H = 1150;

  var CHAPTERS = [
    { n: "I", title: "SALVAGE", accent: "#6fe4ff",
      goal: "Take what the Kiowa is carrying." },
    { n: "II", title: "THE LISTENERS", accent: "#a98bff",
      goal: "Trip the relays. Something is listening." },
    { n: "III", title: "DEEP", accent: "#ff7a8a",
      goal: "Reach the core. Bring back what it knows." }
  ];

  /* Weapons. Noise is the real cost: the loudest gun is the best gun and the
   * worst idea. Range is speed x life, both derived here so a shot can always
   * cross the screen it was fired across. */
  var GUNS = {
    sidearm: {
      key: "sidearm", n: "SIDEARM", short: "SIDE",
      dmg: 24, rof: 0.15, spread: 0.03, spd: 900, pellets: 1,
      noise: 7, mag: 12, reload: 1.0, life: 1.1, kick: 2.2,
      col: "#ffe9a8", price: 0
    },
    breacher: {
      key: "breacher", n: "BREACHER", short: "BREACH",
      dmg: 14, rof: 0.58, spread: 0.19, spd: 760, pellets: 8,
      noise: 26, mag: 5, reload: 1.5, life: 0.42, kick: 7.5,
      col: "#ffb454", price: 550
    },
    railspike: {
      key: "railspike", n: "RAILSPIKE", short: "RAIL",
      dmg: 105, rof: 1.05, spread: 0.004, spd: 2700, pellets: 1,
      noise: 30, mag: 4, reload: 1.6, life: 1.0, kick: 9, pierce: 2,
      col: "#9fe4ff", price: 1400
    }
  };
  var GUN_ORDER = ["sidearm", "breacher", "railspike"];

  var KINDS = {
    drone:   { hp: 26, r: 13, spd: 80, dmg: 9,  col: "#ff7a8a", fire: true,  range: 460 },
    stalker: { hp: 34, r: 15, spd: 118, dmg: 12, col: "#b48bff", fire: false },
    lobber: { hp: 30, r: 15, spd: 52, dmg: 7,  col: "#7fe8c0", fire: true,  range: 620, slow: true },
    brute:   { hp: 150, r: 26, spd: 52, dmg: 22, col: "#ff9f6a", fire: false },
    watcher: { hp: 16, r: 14, spd: 62, dmg: 0,  col: "#ffe066", fire: false, watch: true }
  };

  /* ================================ state ================================= */

  var S = null;
  var G = null;
  var mode = "menu";
  var now = 0;
  var lastFrame = 0;

  /* ============================== save layer ============================== */

  var SAVE_KEY = "lc_save_v1";

  function defS() {
    return {
      chapter: 0,
      unlocked: 1,
      credits: 0,
      totalCargo: 0,
      runs: 0,
      best: 0,
      gun: "sidearm",
      owned: { sidearm: 1 },
      seen: {},
      mute: false
    };
  }

  function load() {
    var base = defS();
    var raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    if (!raw) return base;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return base;
      base.chapter = clamp(parseInt(o.chapter, 10) || 0, 0, CHAPTERS.length - 1);
      base.unlocked = clamp(parseInt(o.unlocked, 10) || 1, 1, CHAPTERS.length);
      base.credits = Math.max(0, parseInt(o.credits, 10) || 0);
      base.totalCargo = Math.max(0, parseInt(o.totalCargo, 10) || 0);
      base.runs = Math.max(0, parseInt(o.runs, 10) || 0);
      base.best = Math.max(0, parseInt(o.best, 10) || 0);
      base.mute = !!o.mute;
      if (o.owned && typeof o.owned === "object") {
        Object.keys(o.owned).forEach(function (k) {
          if (o.owned[k] && GUNS[k]) base.owned[k] = 1;
        });
      }
      if (GUNS[o.gun] && base.owned[o.gun]) base.gun = o.gun;
      if (o.seen && typeof o.seen === "object") {
        Object.keys(o.seen).forEach(function (k) {
          if (o.seen[k]) base.seen[k] = 1;
        });
      }
    } catch (e) {
      return defS();
    }
    return base;
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  }

  /* =============================== story ================================== */

  var BEATS = {
    open: [
      ["mira", "Vessel, do you read? I have you on the manifest but not the scope."],
      ["mira", "Freighter KIOWA went quiet eleven days ago. I'm the only thing still listening."],
      ["mira", "Cargo's still attached. Bring back what you can carry and I'll pay on the dock."]
    ],
    "1_clear": [
      ["mira", "That's a clean load. Dock's holding."],
      ["mira", "One thing — your hull is picking up a return signal. Something else is moving out there."]
    ],
    "1_broke": [
      ["mira", "You cut it fine. Cargo's damaged but usable."],
      ["mira", "Listen. There's a return signal on your hull. You are not alone in there."]
    ],
    "2_open": [
      ["mira", "New deck. This one's deeper and it's still warm."],
      ["mira", "Two relays are still live. Trip them and I can read the ship's last eleven days."],
      ["mira", "Whatever's tracking you learns from noise. Move quiet or move fast. Not both."]
    ],
    "2_won": [
      ["mira", "I have the logs. Fifty-one seconds of recording, then nothing."],
      ["mira", "They weren't attacked. They turned the relays off themselves and sealed the core."],
      ["mira", "Something down there has been calling out ever since."]
    ],
    "3_open": [
      ["vessel", "HULL BREACH TO CORE. HULL BREACH TO CORE."],
      ["mira", "That's not my voice. Vessel, that is not my voice."],
      ["mira", "Get to the core. Bring back whatever is transmitting. Then we stop asking questions."]
    ],
    "3_won": [
      ["mira", "You brought it back. It's still transmitting."],
      ["mira", "Eleven days of the same four seconds, over and over."],
      ["mira", "It's a distress call. From a ship we already scuttled."],
      ["mira", "I think we should stop listening now. Dock's open. Come home."]
    ]
  };

  function beatLines(key) { return BEATS[key] || []; }

  /* ================================ audio ================================= */

  var actx = null;
  function audio() {
    if (!actx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) actx = new AC();
      } catch (e) { actx = null; }
    }
    if (actx && actx.state === "suspended") { try { actx.resume(); } catch (e) {} }
    return actx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!S || S.mute) return;
    var a = audio();
    if (!a) return;
    try {
      var o = a.createOscillator();
      var g = a.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, a.currentTime);
      if (slideTo) {
        o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), a.currentTime + dur);
      }
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, a.currentTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g); g.connect(a.destination);
      o.start(); o.stop(a.currentTime + dur + 0.02);
    } catch (e) {}
  }

  var SFX = {
    shot: function (gun) {
      if (gun === "breacher") { tone(120, 0.14, "sawtooth", 0.06, 60); return; }
      if (gun === "railspike") { tone(880, 0.16, "sine", 0.05, 180); return; }
      tone(180, 0.05, "square", 0.035);
    },
    hit: function () { tone(320, 0.04, "sawtooth", 0.03); },
    kill: function () { tone(420, 0.09, "triangle", 0.05, 240); },
    damage: function () { tone(90, 0.16, "sawtooth", 0.07); },
    grab: function () { tone(660, 0.07, "triangle", 0.06); },
    reload: function () { tone(220, 0.06, "square", 0.04); tone(300, 0.06, "square", 0.03); },
    bank: function () { tone(440, 0.1, "triangle", 0.07); tone(660, 0.14, "triangle", 0.05); },
    warn: function () { tone(140, 0.22, "sine", 0.05); },
    relay: function () { tone(520, 0.18, "triangle", 0.06, 780); },
    die: function () { tone(70, 0.6, "sawtooth", 0.08); }
  };

  /* ============================ deck objective ============================ */

  function deckObjective(chapter) {
    if (chapter === 0) return { kind: "cargo", need: 3, label: "SALVAGE 3 CRATES" };
    if (chapter === 1) return { kind: "relays", need: 2, label: "TRIP 2 RELAYS" };
    return { kind: "core", need: 1, label: "RECOVER THE CORE" };
  }

  /* The gate sits away from the objective, so the run always ends with a
   * crossing under whatever pressure you have built up. */
  function gateSpot(chapter) {
    var spots = [
      { x: DECK_W * 0.87, y: DECK_H * 0.15 },
      { x: DECK_W * 0.13, y: DECK_H * 0.85 },
      { x: DECK_W * 0.5, y: DECK_H * 0.95 }
    ];
    return spots[chapter % spots.length];
  }

  /* Pillars break line of sight and give a fight somewhere to hide. Circles,
   * deliberately: circle-vs-circle resolution is stable, and a stable collision
   * is worth more than a pretty corner. */
  function buildCover(g) {
    var count = 5 + g.chapter * 2;
    var tries = 0;
    while (g.cover.length < count && tries++ < 400) {
      var x = rnd(160, DECK_W - 160);
      var y = rnd(160, DECK_H - 160);
      var r = rnd(38, 74);
      if (dist(x, y, g.gate.x, g.gate.y) < 200) continue;
      if (dist(x, y, g.player.x, g.player.y) < 260) continue;
      if (g.core && dist(x, y, g.core.x, g.core.y) < 190) continue;
      var clash = false;
      for (var i = 0; i < g.cover.length; i++) {
        if (dist(x, y, g.cover[i].x, g.cover[i].y) < r + g.cover[i].r + 110) {
          clash = true; break;
        }
      }
      if (clash) continue;
      g.cover.push({ x: x, y: y, r: r, spin: rnd(0, TAU) });
    }
  }

  function buildDeck(chapter) {
    var g = {
      chapter: chapter,
      obj: deckObjective(chapter),
      t: 0,
      hull: 80 + chapter * 30,
      hullMax: 80 + chapter * 30,
      ammoReserve: 90 + chapter * 30,
      mag: 0,
      gun: S.gun,
      reloadT: 0,
      cargo: 0,
      cargoCap: 3,
      carried: 0,
      kills: 0,
      streak: 0,
      streakT: 0,
      streakBest: 0,
      noise: 0,
      attention: 0,
      purseActive: false,
      purseHp: 0,
      exitOpen: false,
      fireCd: 0,
      hurtFlash: 0,
      dead: false,
      won: false,
      drones: [],
      shots: [],
      eshots: [],
      parts: [],
      loot: [],
      kits: [],
      relays: [],
      cover: [],
      gate: gateSpot(chapter),
      player: { x: 220, y: DECK_H * 0.5, vx: 0, vy: 0, aim: 0, r: 15 },
      cam: { x: 0, y: 0 },
      shake: 0,
      tip: "",
      tipT: 0,
      spawnCd: 2.5,
      objDone: false,
      holdProg: 0
    };

    g.mag = GUNS[g.gun].mag;

    if (chapter === 2) {
      g.core = { x: DECK_W * 0.5, y: 140, r: 24, taken: false, bob: 0 };
    }

    if (chapter === 1) {
      // relays: two hold-to-trip objectives, placed far apart
      var a = { x: rnd(260, DECK_W * 0.45), y: rnd(240, DECK_H - 240) };
      var b = { x: rnd(DECK_W * 0.55, DECK_W - 260), y: rnd(240, DECK_H - 240) };
      [a, b].forEach(function (spot) {
        g.relays.push({
          x: spot.x, y: spot.y, r: 28,
          done: false, prog: 0, bob: rnd(0, TAU)
        });
      });
    }

    buildCover(g);

    // cargo crates, never on the gate's doorstep
    var n = chapter === 0 ? 6 : 4;
    var tries = 0;
    while (g.loot.length < n && tries++ < 500) {
      var lx = rnd(200, DECK_W - 200), ly = rnd(180, DECK_H - 180);
      if (dist(lx, ly, g.gate.x, g.gate.y) < 460) continue;
      if (blocked(g, lx, ly, 30)) continue;
      g.loot.push({ x: lx, y: ly, v: 1, r: 13, bob: rnd(0, TAU), taken: false });
    }

    // repair kits: the counterweight to a longer fight
    var kits = 2 + chapter;
    var ktries = 0;
    while (g.kits.length < kits && ktries++ < 300) {
      var kx = rnd(180, DECK_W - 180), ky = rnd(180, DECK_H - 180);
      if (blocked(g, kx, ky, 24)) continue;
      g.kits.push({ x: kx, y: ky, r: 15, bob: rnd(0, TAU), taken: false, heal: 22 });
    }

    var count = 8 + chapter * 3;
    for (var j = 0; j < count; j++) spawnEnemy(g);
    return g;
  }

  function blocked(g, x, y, pad) {
    for (var i = 0; i < g.cover.length; i++) {
      var c = g.cover[i];
      if (dist(x, y, c.x, c.y) < c.r + pad) return true;
    }
    return false;
  }

  function enemyKindFor(chapter) {
    var roll = Math.random();
    if (chapter === 0) {
      if (roll < 0.62) return "drone";
      if (roll < 0.86) return "stalker";
      return "lobber";
    }
    if (chapter === 1) {
      if (roll < 0.40) return "drone";
      if (roll < 0.66) return "stalker";
      if (roll < 0.86) return "lobber";
      return "watcher";
    }
    if (roll < 0.28) return "drone";
    if (roll < 0.52) return "stalker";
    if (roll < 0.72) return "lobber";
    if (roll < 0.90) return "brute";
    return "watcher";
  }

  function spawnEnemy(g, forceKind) {
    var x = 0, y = 0, tries = 0;
    do {
      var edge = irnd(0, 3);
      if (edge === 0) { x = rnd(0, DECK_W); y = 60; }
      else if (edge === 1) { x = DECK_W - 60; y = rnd(0, DECK_H); }
      else if (edge === 2) { x = rnd(0, DECK_W); y = DECK_H - 60; }
      else { x = 60; y = rnd(0, DECK_H); }
      tries++;
    } while ((dist(x, y, g.player.x, g.player.y) < 420 || blocked(g, x, y, 26)) && tries < 30);

    if (dist(x, y, g.player.x, g.player.y) < 240) return;

    var kind = forceKind || enemyKindFor(g.chapter);
    var k = KINDS[kind];
    var scale = 1 + g.chapter * 0.09;
    g.drones.push({
      kind: kind,
      x: x, y: y, vx: 0, vy: 0,
      hp: k.hp * scale, hpMax: k.hp * scale,
      r: k.r, spd: k.spd, dmg: k.dmg,
      cd: rnd(0.4, 1.6),
      fireCd: rnd(0.8, 2.2),
      hit: 0,
      lungeT: 0,
      bob: rnd(0, TAU)
    });
  }

  /* ================================ input ================================= */

  var keys = {};
  var aimTouch = null;
  var moveTouch = null;
  var STICK_R = 64;
  var KNOB_R = 26;

  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    keys[k] = true;
    if (e.key === "Escape") {
      if (mode === "play") pauseGame();
      else if (mode === "pause") resumeGame();
      return;
    }
    if (mode !== "play") return;
    if (e.key === " " || e.key.indexOf("Arrow") === 0) e.preventDefault();
    if (e.key === "r") startReload();
    if (e.key === "q" || e.key === "e") cycleGun();
    if (e.key === " " && !aimTouch) tryFire(mouse.x, mouse.y);
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

  var mouse = { x: 0, y: 0, seen: false };
  cv.addEventListener("mousemove", function (ev) {
    var r = cv.getBoundingClientRect();
    mouse.x = ev.clientX - r.left;
    mouse.y = ev.clientY - r.top;
    mouse.seen = true;
  });

  function canvasPoint(ev) {
    var r = cv.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  cv.addEventListener("pointerdown", function (ev) {
    if (mode !== "play") return;
    ev.preventDefault();
    if (cv.setPointerCapture) {
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    var p = canvasPoint(ev);
    if (p.x < W * 0.45 && !moveTouch) {
      moveTouch = { ox: p.x, oy: p.y, x: p.x, y: p.y, id: ev.pointerId };
    } else if (!aimTouch) {
      aimTouch = { x: p.x, y: p.y, id: ev.pointerId };
      tryFire(p.x, p.y);
    }
  }, { passive: false });

  cv.addEventListener("pointermove", function (ev) {
    if (mode !== "play") return;
    var p = canvasPoint(ev);
    if (moveTouch && moveTouch.id === ev.pointerId) {
      moveTouch.x = p.x; moveTouch.y = p.y;
    } else if (aimTouch && aimTouch.id === ev.pointerId) {
      aimTouch.x = p.x; aimTouch.y = p.y;
    }
  });

  function endPointer(ev) {
    if (moveTouch && moveTouch.id === ev.pointerId) moveTouch = null;
    if (aimTouch && aimTouch.id === ev.pointerId) aimTouch = null;
  }
  cv.addEventListener("pointerup", endPointer);
  cv.addEventListener("pointercancel", endPointer);
  cv.addEventListener("lostpointercapture", endPointer);

  function stickVector() {
    if (!moveTouch) return { x: 0, y: 0, mag: 0 };
    var dx = moveTouch.x - moveTouch.ox;
    var dy = moveTouch.y - moveTouch.oy;
    var d = Math.hypot(dx, dy);
    if (d < 8) return { x: 0, y: 0, mag: 0 };
    var mag = Math.min(d / STICK_R, 1);
    return { x: (dx / d) * mag, y: (dy / d) * mag, mag: mag };
  }

  function drawSticks() {
    if (!moveTouch) return;
    cx.save();
    cx.globalAlpha = 0.45;
    cx.strokeStyle = "#6fe4ff";
    cx.lineWidth = 2;
    cx.beginPath(); cx.arc(moveTouch.ox, moveTouch.oy, STICK_R, 0, TAU); cx.stroke();
    var v = stickVector();
    cx.globalAlpha = 0.85;
    cx.fillStyle = "#6fe4ff";
    cx.beginPath();
    cx.arc(moveTouch.ox + v.x * STICK_R, moveTouch.oy + v.y * STICK_R, KNOB_R, 0, TAU);
    cx.fill();
    cx.restore();
  }

  /* ============================== simulation ============================== */

  function addNoise(g, amount) {
    g.noise = clamp(g.noise + amount / 40, 0, 1);
  }

  function addParts(g, x, y, n, col, spd) {
    for (var i = 0; i < n; i++) {
      var a = rnd(0, TAU), s = rnd(spd * 0.3, spd);
      g.parts.push({
        x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rnd(0.2, 0.65), max: 0.65, col: col
      });
    }
  }

  /* Resolve a circle against the deck's pillars. Used by everything that
   * moves, so nothing can ever end up inside a wall. */
  function resolveCover(obj, g) {
    for (var i = 0; i < g.cover.length; i++) {
      var c = g.cover[i];
      var dx = obj.x - c.x, dy = obj.y - c.y;
      var d = Math.hypot(dx, dy);
      var min = c.r + obj.r;
      if (d < min && d > 0.0001) {
        obj.x = c.x + (dx / d) * min;
        obj.y = c.y + (dy / d) * min;
      }
    }
    obj.x = clamp(obj.x, 40, DECK_W - 40);
    obj.y = clamp(obj.y, 40, DECK_H - 40);
  }

  function gun() { return GUNS[G.gun]; }

  function startReload() {
    if (!G || mode !== "play") return;
    var w = gun();
    if (G.reloadT > 0) return;
    if (G.mag >= w.mag) return;
    if (G.ammoReserve <= 0) return;
    G.reloadT = w.reload;
    SFX.reload();
    G.tip = "RELOADING";
    G.tipT = 0.7;
  }

  function finishReload() {
    var w = gun();
    var need = w.mag - G.mag;
    var take = Math.min(need, G.ammoReserve);
    G.mag += take;
    G.ammoReserve -= take;
  }

  function cycleGun() {
    if (!G || mode !== "play") return;
    var owned = GUN_ORDER.filter(function (k) { return S.owned[k]; });
    if (owned.length < 2) return;
    var i = owned.indexOf(G.gun);
    G.gun = owned[(i + 1) % owned.length];
    G.mag = 0;
    G.reloadT = 0;
    startReload();
    G.tip = GUNS[G.gun].n;
    G.tipT = 1.4;
  }

  function tryFire(atX, atY) {
    if (!G || mode !== "play" || G.dead) return false;
    if (G.reloadT > 0 || G.fireCd > 0) return false;

    if (G.mag <= 0) {
      startReload();
      return false;
    }

    var p = G.player;
    var ax = typeof atX === "number" ? atX + G.cam.x
           : aimTouch ? aimTouch.x + G.cam.x
           : p.x + Math.cos(p.aim) * 100;
    var ay = typeof atY === "number" ? atY + G.cam.y
           : aimTouch ? aimTouch.y + G.cam.y
           : p.y + Math.sin(p.aim) * 100;

    return fireAngle(Math.atan2(ay - p.y, ax - p.x));
  }

  /* The single place a shot leaves the barrel. */
  function fireAngle(base) {
    if (!G || mode !== "play" || G.dead) return false;
    var w = gun();
    if (G.reloadT > 0 || G.fireCd > 0) return false;
    // Holding the trigger on an empty gun must reload it. Without this the gun
    // stays empty forever, because the auto-reload only ran on the click path.
    if (G.mag <= 0) { startReload(); return false; }

    var p = G.player;
    G.fireCd = w.rof;
    G.mag--;
    addNoise(G, w.noise);
    p.aim = base;
    p.recoil = 1;

    for (var i = 0; i < w.pellets; i++) {
      var a = base + rnd(-w.spread, w.spread);
      G.shots.push({
        x: p.x + Math.cos(base) * 18,
        y: p.y + Math.sin(base) * 18,
        vx: Math.cos(a) * w.spd,
        vy: Math.sin(a) * w.spd,
        life: w.life,
        dmg: w.dmg,
        col: w.col,
        pierce: w.pierce || 0
      });
    }

    G.shake = Math.min(G.shake + w.kick, 10);
    SFX.shot(w.key);
    return true;
  }

  var damageLog = [];

  function damagePlayer(g, n, src) {
    if (g.dead) return;
    if (mode !== "play") return;
    damageLog.push({ src: src || "?", n: n, t: g.t, hull: g.hull - n });
    g.hull -= n;
    g.hurtFlash = 1;
    g.shake = Math.min(g.shake + 5, 10);
    g.streak = 0;
    SFX.damage();
    if (g.hull <= 0) {
      g.hull = 0;
      g.dead = true;
      SFX.die();
      setTimeout(function () { if (G === g) endRun(false); }, 900);
    }
  }

  function killEnemy(g, index, byPlayer) {
    var e = g.drones[index];
    addParts(g, e.x, e.y, 12, e.kind === "watcher" ? "#ffe066" : "#ff8ba0", 240);
    g.drones.splice(index, 1);
    g.kills++;
    if (byPlayer) {
      g.streak++;
      g.streakT = 3.2;
      if (g.streak > g.streakBest) g.streakBest = g.streak;
      SFX.kill();
    }
  }

  function openExit(g) {
    if (g.exitOpen) return;
    g.exitOpen = true;
    g.objDone = true;
    g.tip = "OBJECTIVE COMPLETE — GET TO THE GATE";
    g.tipT = 4;
    SFX.bank();

    var surge = 1 + g.chapter;
    for (var i = 0; i < surge; i++) spawnEnemy(g);
    g.attention = Math.min(1, g.attention + (g.chapter === 0 ? 0.25 : 0.45));
    if (g.chapter >= 1 && !g.purseActive) {
      g.purseActive = true;
      g.purseHp = 130 + g.chapter * 60;
      g.purse = makePursuer(g);
    }
  }

  /* A pursuer that materialises next to the player is an unavoidable hit.
   * It always enters from a distance and has a grace period to be seen. */
  function makePursuer(g) {
    var a = rnd(0, TAU);
    var d = rnd(560, 720);
    return {
      x: clamp(g.player.x + Math.cos(a) * d, 60, DECK_W - 60),
      y: clamp(g.player.y + Math.sin(a) * d, 60, DECK_H - 60),
      vx: 0, vy: 0, r: 26, hit: 0, cd: 1.6, born: g.t
    };
  }

  function enemyShoot(g, e, target) {
    var ea = Math.atan2(target.y - e.y, target.x - e.x) + rnd(-0.08, 0.08);
    var K = KINDS[e.kind];
    var spd = K.slow ? 210 : 330;
    if (g.eshots.length < 26) {
      g.eshots.push({
        x: e.x, y: e.y,
        vx: Math.cos(ea) * spd, vy: Math.sin(ea) * spd,
        life: 2.6,
        dmg: (K.slow ? 7 : 6) + g.chapter * 2,
        big: K.slow
      });
    }
  }

  function tick(dt) {
    if (mode !== "play" || !G) return;
    var g = G;
    var p = g.player;
    var w = gun();
    g.t += dt;

    /* --- player movement ------------------------------------------------- */
    var mx = 0, my = 0;
    if (keys["w"] || keys["arrowup"]) my -= 1;
    if (keys["s"] || keys["arrowdown"]) my += 1;
    if (keys["a"] || keys["arrowleft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"]) mx += 1;

    var stick = stickVector();
    if (stick.mag > 0) { mx = stick.x; my = stick.y; }

    if (mx || my) {
      var l = Math.hypot(mx, my) || 1;
      var run = l > 0.72 ? 1.34 : 1;
      p.vx = lerp(p.vx, (mx / l) * 250 * run, 1 - Math.pow(0.001, dt));
      p.vy = lerp(p.vy, (my / l) * 250 * run, 1 - Math.pow(0.001, dt));
      if (run > 1) addNoise(g, 0.9 * dt * 20);
    } else {
      p.vx *= Math.pow(0.002, dt);
      p.vy *= Math.pow(0.002, dt);
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    resolveCover(p, g);
    p.recoil = Math.max(0, (p.recoil || 0) - dt * 8);

    /* --- aiming ---------------------------------------------------------- */
    if (aimTouch) {
      p.aim = Math.atan2(aimTouch.y + g.cam.y - p.y, aimTouch.x + g.cam.x - p.x);
    } else if (mouse.seen) {
      p.aim = Math.atan2(mouse.y + g.cam.y - p.y, mouse.x + g.cam.x - p.x);
    }

    /* --- firing and reloading --------------------------------------------- */
    g.fireCd = Math.max(0, g.fireCd - dt);
    if (g.reloadT > 0) {
      g.reloadT -= dt;
      if (g.reloadT <= 0) { g.reloadT = 0; finishReload(); }
    }
    if (g.reloadT <= 0) {
      // An empty gun reloads itself even if the player stopped pulling the
      // trigger. Waiting for another shot to notice is how a gun ends up
      // empty forever while the player thinks it has jammed.
      if (g.mag <= 0) startReload();
      if (aimTouch) tryFire(aimTouch.x, aimTouch.y);
      else if (keys[" "] && mouse.seen) tryFire(mouse.x, mouse.y);
    }

    /* --- noise and attention --------------------------------------------- */
    g.noise = Math.max(0, g.noise - dt * 0.55);
    var heard = g.noise * (1 + g.chapter * 0.4);
    g.attention = clamp(g.attention + heard * dt * 0.5 - dt * 0.09, 0, 1);

    /* a watcher does not attack - it tells everything else where you are */
    for (var wi = 0; wi < g.drones.length; wi++) {
      var we = g.drones[wi];
      if (we.kind !== "watcher") continue;
      if (dist(we.x, we.y, p.x, p.y) < 420) {
        g.attention = clamp(g.attention + dt * 0.16, 0, 1);
      }
    }

    /* --- the pursuer ------------------------------------------------------ */
    if (!g.purseActive && g.attention > (g.chapter === 0 ? 0.78 : 0.68)) {
      g.purseActive = true;
      g.purseHp = 130 + g.chapter * 60;
      g.purse = makePursuer(g);
      g.tip = "SOMETHING HEARD YOU";
      g.tipT = 3.5;
      SFX.warn();
    }

    if (g.purseActive && g.purse) {
      var h = g.purse;
      var hdx = p.x - h.x, hdy = p.y - h.y;
      var hd = Math.hypot(hdx, hdy) || 1;
      var hs = (g.chapter === 0 ? 58 : 66) + g.chapter * 8;
      h.vx = lerp(h.vx, (hdx / hd) * hs, 1 - Math.pow(0.05, dt));
      h.vy = lerp(h.vy, (hdy / hd) * hs, 1 - Math.pow(0.05, dt));
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      resolveCover(h, g);
      h.hit = Math.max(0, h.hit - dt * 4);
      h.cd -= dt;
      if (g.t - h.born < 1.2) h.cd = Math.max(h.cd, 0.3);
      if (hd < h.r + p.r + 4 && h.cd <= 0) {
        h.cd = 1.35;
        damagePlayer(g, 12, "pursuer");
        var ka = Math.atan2(hdy, hdx);
        p.vx -= Math.cos(ka) * 320;
        p.vy -= Math.sin(ka) * 320;
      }
      if (g.attention < 0.06 && !g.dead) {
        g.purseActive = false;
        g.purse = null;
        g.tip = "IT LOST YOU";
        g.tipT = 2.5;
      }
    }

    /* --- player shots ------------------------------------------------------ */
    for (var i = g.shots.length - 1; i >= 0; i--) {
      var s = g.shots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      var gone = s.life <= 0 || s.x < 0 || s.y < 0 || s.x > DECK_W || s.y > DECK_H;

      if (!gone && blocked(g, s.x, s.y, 0)) {
        gone = true;
        addParts(g, s.x, s.y, 3, "#8fa6b8", 120);
      }

      if (!gone) {
        for (var j = 0; j < g.drones.length; j++) {
          var dr = g.drones[j];
          if (dist2(s.x, s.y, dr.x, dr.y) < (dr.r + 3) * (dr.r + 3)) {
            dr.hp -= s.dmg;
            dr.hit = 1;
            SFX.hit();
            addParts(g, s.x, s.y, 3, "#ffce7a", 130);
            if (dr.hp <= 0) {
              killEnemy(g, j, true);
            }
            if (s.pierce > 0) {
              s.pierce--;
              s.dmg *= 0.7;
            } else {
              gone = true;
            }
            break;
          }
        }
      }

      if (!gone && g.purseActive && g.purse) {
        var q = g.purse;
        if (dist2(s.x, s.y, q.x, q.y) < (q.r + 3) * (q.r + 3)) {
          g.purseHp -= s.dmg;
          q.hit = 1;
          addParts(g, s.x, s.y, 4, "#ff8ba0", 160);
          if (g.purseHp <= 0) {
            g.purseActive = false;
            g.purse = null;
            g.attention = 0.2;
            g.tip = "IT BROKE. IT WILL BE BACK.";
            g.tipT = 3.5;
            addParts(g, q.x, q.y, 26, "#ff8ba0", 300);
          }
          gone = true;
        }
      }

      if (gone) g.shots.splice(i, 1);
    }

    /* --- enemy fire -------------------------------------------------------- */
    for (var ei = g.eshots.length - 1; ei >= 0; ei--) {
      var es = g.eshots[ei];
      es.x += es.vx * dt;
      es.y += es.vy * dt;
      es.life -= dt;
      var esGone = es.life <= 0 || es.x < 0 || es.y < 0 || es.x > DECK_W || es.y > DECK_H;
      if (!esGone && blocked(g, es.x, es.y, 0)) esGone = true;
      if (!esGone && dist2(es.x, es.y, p.x, p.y) < (p.r + 5) * (p.r + 5)) {
        esGone = true;
        damagePlayer(g, es.dmg, "shot");
        addParts(g, es.x, es.y, 5, "#ff7a8a", 150);
      }
      if (esGone) g.eshots.splice(ei, 1);
    }

    /* --- enemies ----------------------------------------------------------- */
    for (var k = 0; k < g.drones.length; k++) {
      var e = g.drones[k];
      var K = KINDS[e.kind];
      var ex = p.x - e.x, ey = p.y - e.y;
      var ed = Math.hypot(ex, ey) || 1;
      e.hit = Math.max(0, e.hit - dt * 4);
      e.bob += dt;
      e.cd -= dt;
      e.fireCd -= dt;

      var tx, ty, speed = e.spd;

      if (e.kind === "lobber") {
        // keeps its distance and lobs slow shots
        var want = 330;
        var dirIn = ed > want ? 1 : -1;
        tx = (ex / ed) * dirIn; ty = (ey / ed) * dirIn;
        if (e.fireCd <= 0 && ed < K.range) {
          e.fireCd = rnd(2.0, 3.0);
          enemyShoot(g, e, p);
        }
      } else if (e.kind === "watcher") {
        // shadows you, never attacks, but reports your position
        tx = ex / ed; ty = ey / ed;
        if (ed < 260) { tx = -(ex / ed); ty = -(ey / ed); }
        speed *= 0.8;
      } else if (e.kind === "brute") {
        tx = ex / ed; ty = ey / ed;
        if (ed < e.r + p.r + 70) speed *= 1.5;      // charges the last stretch
      } else if (e.kind === "stalker") {
        // circles, then commits
        e.lungeT -= dt;
        if (e.lungeT <= 0) e.lungeT = rnd(2.2, 3.6);
        var lunging = e.lungeT > 2.9;
        var orbit = lunging ? 0.04 : 0.55;
        tx = ex / ed + (-ey / ed) * orbit;
        ty = ey / ed + (ex / ed) * orbit;
        if (lunging) speed *= 1.45;
      } else {
        tx = ex / ed + (-ey / ed) * 0.14;
        ty = ey / ed + (ex / ed) * 0.14;
        if (e.fireCd <= 0 && ed < K.range) {
          e.fireCd = Math.max(1.0, rnd(1.35, 2.3) - g.chapter * 0.12);
          enemyShoot(g, e, p);
        }
      }

      /* steer around pillars instead of grinding into them */
      for (var ci = 0; ci < g.cover.length; ci++) {
        var c = g.cover[ci];
        var cdx = e.x - c.x, cdy = e.y - c.y;
        var cd2 = Math.hypot(cdx, cdy);
        if (cd2 < c.r + e.r + 46 && cd2 > 0.001) {
          var push = (1 - (cd2 - c.r - e.r) / 46) * 1.5;
          tx += (cdx / cd2) * push;
          ty += (cdy / cd2) * push;
        }
      }

      var tl = Math.hypot(tx, ty) || 1;
      e.vx = lerp(e.vx, (tx / tl) * speed, 1 - Math.pow(0.1, dt));
      e.vy = lerp(e.vy, (ty / tl) * speed, 1 - Math.pow(0.1, dt));
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      resolveCover(e, g);

      if (K.dmg > 0 && ed < e.r + p.r && e.cd <= 0) {
        e.cd = e.kind === "brute" ? 1.1 : 0.85;
        damagePlayer(g, e.dmg, e.kind);
        var a2 = Math.atan2(ey, ex);
        p.vx -= Math.cos(a2) * (e.kind === "brute" ? 420 : 240);
        p.vy -= Math.sin(a2) * (e.kind === "brute" ? 420 : 240);
      }
    }

    /* --- cargo crates ------------------------------------------------------ */
    for (var m = 0; m < g.loot.length; m++) {
      var it = g.loot[m];
      if (it.taken) continue;
      it.bob += dt;
      if (dist2(p.x, p.y, it.x, it.y) < (it.r + p.r + 6) * (it.r + p.r + 6)) {
        if (g.cargo < g.cargoCap) {
          it.taken = true;
          g.cargo++;
          SFX.grab();
          addParts(g, it.x, it.y, 8, "#9fe4ff", 180);
        } else if (g.tipT <= 0) {
          g.tip = "HOLD FULL — BANK AT THE GATE";
          g.tipT = 2.2;
        }
      }
    }

    /* --- repair kits -------------------------------------------------------- */
    for (var kk = 0; kk < g.kits.length; kk++) {
      var kit = g.kits[kk];
      if (kit.taken) continue;
      kit.bob += dt;
      if (dist2(p.x, p.y, kit.x, kit.y) < (kit.r + p.r + 8) * (kit.r + p.r + 8)) {
        if (g.hull >= g.hullMax) continue;
        kit.taken = true;
        g.hull = Math.min(g.hullMax, g.hull + kit.heal);
        SFX.grab();
        addParts(g, kit.x, kit.y, 10, "#7fe8c0", 170);
        g.tip = "HULL PATCHED";
        g.tipT = 1.6;
      }
    }

    /* --- relays (chapter II) ------------------------------------------------ */
    var nearRelay = null;
    for (var ri = 0; ri < g.relays.length; ri++) {
      var rl = g.relays[ri];
      if (rl.done) continue;
      rl.bob += dt;
      if (dist(p.x, p.y, rl.x, rl.y) < 72) nearRelay = rl;
    }

    if (nearRelay) {
      nearRelay.prog += dt;
      // tripping a relay is loud: the whole deck hears you do it
      addNoise(g, 11 * dt * 20);
      if (nearRelay.prog >= 1.6) {
        nearRelay.done = true;
        nearRelay.prog = 0;
        // a tripped relay logs a data core; it takes hold space like cargo
        if (g.cargo < g.cargoCap) g.cargo++;
        addParts(g, nearRelay.x, nearRelay.y, 20, "#a98bff", 260);
        SFX.relay();
        g.tip = "RELAY TRIPPED";
        g.tipT = 1.8;
      }
    } else {
      for (var rj = 0; rj < g.relays.length; rj++) {
        if (!g.relays[rj].done) g.relays[rj].prog = Math.max(0, g.relays[rj].prog - dt * 0.9);
      }
    }

    /* --- the core (chapter III) --------------------------------------------- */
    if (g.core && !g.core.taken) {
      g.core.bob += dt;
      if (dist2(p.x, p.y, g.core.x, g.core.y) < (g.core.r + p.r + 8) * (g.core.r + p.r + 8)) {
        g.core.taken = true;
        g.cargo = g.cargoCap;
        SFX.bank();
        addParts(g, g.core.x, g.core.y, 24, "#ffb454", 300);
      }
    }

    /* --- objective completion ----------------------------------------------- */
    if (!g.exitOpen) {
      var done = false;
      if (g.obj.kind === "cargo") done = g.cargo >= g.obj.need;
      else if (g.obj.kind === "relays") {
        done = g.relays.length > 0 && g.relays.every(function (r) { return r.done; });
      } else if (g.obj.kind === "core") done = !!g.core && g.core.taken;
      if (done) openExit(g);
    }

    /* --- kill streak decay --------------------------------------------------- */
    if (g.streakT > 0) {
      g.streakT -= dt;
      if (g.streakT <= 0) g.streak = 0;
    }

    /* --- the deck pushes back ------------------------------------------------ */
    g.spawnCd -= dt;
    if (g.spawnCd <= 0) {
      var floorCount = (g.chapter === 0 ? 4 : 5) + (g.exitOpen ? 2 : 0);
      if (g.drones.length < floorCount) {
        spawnEnemy(g);
        g.spawnCd = 1.1;
      } else {
        g.spawnCd = 0.8;
      }
    }

    /* --- the gate ------------------------------------------------------------ */
    if (g.exitOpen && dist2(p.x, p.y, g.gate.x, g.gate.y) < 90 * 90) {
      g.won = true;
      endRun(true);
      return;
    }

    /* --- particles ------------------------------------------------------------ */
    for (var a3 = g.parts.length - 1; a3 >= 0; a3--) {
      var pt = g.parts[a3];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.1, dt); pt.vy *= Math.pow(0.1, dt);
      pt.life -= dt;
      if (pt.life <= 0) g.parts.splice(a3, 1);
    }

    g.hurtFlash = Math.max(0, g.hurtFlash - dt * 2.4);
    g.shake = Math.max(0, g.shake - dt * 14);
    if (g.tipT > 0) g.tipT -= dt;

    /* --- camera ---------------------------------------------------------------- */
    var targetX = clamp(p.x - W / 2, 0, Math.max(0, DECK_W - W));
    var targetY = clamp(p.y - H / 2, 0, Math.max(0, DECK_H - H));
    g.cam.x = lerp(g.cam.x, targetX, 1 - Math.pow(0.0001, dt));
    g.cam.y = lerp(g.cam.y, targetY, 1 - Math.pow(0.0001, dt));
  }

  /* =============================== render ================================= */

  function drawGrid(g) {
    var step = 110;
    var ox = -(g.cam.x % step), oy = -(g.cam.y % step);
    cx.strokeStyle = "rgba(90,160,200,.06)";
    cx.lineWidth = 1;
    cx.beginPath();
    for (var x = ox; x < W; x += step) { cx.moveTo(x, 0); cx.lineTo(x, H); }
    for (var y = oy; y < H; y += step) { cx.moveTo(0, y); cx.lineTo(W, y); }
    cx.stroke();
  }

  function drawCover(g) {
    for (var i = 0; i < g.cover.length; i++) {
      var c = g.cover[i];
      var sx = c.x - g.cam.x, sy = c.y - g.cam.y;
      if (sx < -c.r - 40 || sy < -c.r - 40 || sx > W + c.r + 40 || sy > H + c.r + 40) continue;
      cx.save();
      cx.translate(sx, sy);
      cx.fillStyle = "#0c1620";
      cx.strokeStyle = "#1b2c3a";
      cx.lineWidth = 3;
      cx.beginPath(); cx.arc(0, 0, c.r, 0, TAU); cx.fill(); cx.stroke();
      cx.globalAlpha = 0.5;
      cx.strokeStyle = "#243a4c";
      cx.lineWidth = 2;
      cx.beginPath(); cx.arc(0, 0, c.r * 0.62, 0, TAU); cx.stroke();
      cx.restore();
    }
  }

  function drawGate(g) {
    var sx = g.gate.x - g.cam.x, sy = g.gate.y - g.cam.y;
    cx.save();
    cx.translate(sx, sy);
    var col = g.exitOpen ? "#7fe8c0" : "#2a4250";
    cx.strokeStyle = col;
    cx.lineWidth = 3;
    cx.beginPath(); cx.arc(0, 0, 62, 0, TAU); cx.stroke();
    cx.globalAlpha = g.exitOpen ? 0.35 + Math.sin(now * 4) * 0.15 : 0.14;
    cx.fillStyle = col;
    cx.beginPath(); cx.arc(0, 0, 56, 0, TAU); cx.fill();
    cx.globalAlpha = 1;
    cx.fillStyle = col;
    cx.font = "700 11px system-ui, sans-serif";
    cx.textAlign = "center";
    cx.fillText(g.exitOpen ? "GATE OPEN" : "GATE", 0, 4);

    // how far to safety
    if (g.exitOpen) {
      var d = Math.round(dist(g.player.x, g.player.y, g.gate.x, g.gate.y) / 10);
      cx.font = "700 10px system-ui, sans-serif";
      cx.fillText(d + "M", 0, 20);
    }
    cx.restore();
  }

  function drawLoot(g) {
    for (var i = 0; i < g.loot.length; i++) {
      var it = g.loot[i];
      if (it.taken) continue;
      var sx = it.x - g.cam.x, sy = it.y - g.cam.y + Math.sin(it.bob * 2) * 3;
      cx.save();
      cx.translate(sx, sy);
      cx.rotate(it.bob * 0.6);
      cx.globalAlpha = 0.18;
      cx.fillStyle = "#9fe4ff";
      cx.beginPath(); cx.arc(0, 0, 22, 0, TAU); cx.fill();
      cx.globalAlpha = 1;
      cx.fillStyle = "#bfeeff";
      cx.beginPath();
      cx.moveTo(0, -10); cx.lineTo(10, 0); cx.lineTo(0, 10); cx.lineTo(-10, 0);
      cx.closePath(); cx.fill();
      cx.restore();
    }
  }

  function drawKits(g) {
    for (var i = 0; i < g.kits.length; i++) {
      var kit = g.kits[i];
      if (kit.taken) continue;
      var sx = kit.x - g.cam.x, sy = kit.y - g.cam.y + Math.sin(kit.bob * 2) * 3;
      cx.save();
      cx.translate(sx, sy);
      cx.globalAlpha = 0.16;
      cx.fillStyle = "#7fe8c0";
      cx.beginPath(); cx.arc(0, 0, 20, 0, TAU); cx.fill();
      cx.globalAlpha = 1;
      cx.strokeStyle = "#7fe8c0";
      cx.lineWidth = 3;
      cx.beginPath();
      cx.moveTo(-7, 0); cx.lineTo(7, 0);
      cx.moveTo(0, -7); cx.lineTo(0, 7);
      cx.stroke();
      cx.restore();
    }
  }

  function drawRelays(g) {
    for (var i = 0; i < g.relays.length; i++) {
      var r = g.relays[i];
      var sx = r.x - g.cam.x, sy = r.y - g.cam.y;
      cx.save();
      cx.translate(sx, sy);
      var col = r.done ? "#5a7182" : "#a98bff";
      if (!r.done) {
        cx.globalAlpha = 0.16 + Math.sin(r.bob * 3) * 0.06;
        cx.fillStyle = col;
        cx.beginPath(); cx.arc(0, 0, 44, 0, TAU); cx.fill();
        cx.globalAlpha = 1;
      }
      cx.strokeStyle = col;
      cx.lineWidth = 3;
      for (var ring = 0; ring < 3; ring++) {
        cx.beginPath();
        cx.arc(0, 0, 14 + ring * 10, r.bob + ring, r.bob + ring + 2.2);
        cx.stroke();
      }
      if (r.prog > 0) {
        cx.strokeStyle = "#ffffff";
        cx.lineWidth = 4;
        cx.beginPath();
        cx.arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + TAU * (r.prog / 1.6));
        cx.stroke();
      }
      cx.restore();
    }
  }

  function drawCore(g) {
    if (!g.core || g.core.taken) return;
    var c = g.core;
    var sx = c.x - g.cam.x, sy = c.y - g.cam.y;
    cx.save();
    cx.translate(sx, sy);
    var pulse = 1 + Math.sin(c.bob * 3) * 0.08;
    cx.globalAlpha = 0.2;
    cx.fillStyle = "#ff9f6a";
    cx.beginPath(); cx.arc(0, 0, 74 * pulse, 0, TAU); cx.fill();
    cx.globalAlpha = 1;
    cx.strokeStyle = "#ffb454";
    cx.lineWidth = 3;
    cx.beginPath();
    cx.moveTo(0, -26); cx.lineTo(23, 0); cx.lineTo(0, 26); cx.lineTo(-23, 0);
    cx.closePath(); cx.stroke();
    cx.fillStyle = "#ffcf9a";
    cx.beginPath(); cx.arc(0, 0, 7, 0, TAU); cx.fill();
    cx.restore();
  }

  function drawEnemy(g, e) {
    var sx = e.x - g.cam.x, sy = e.y - g.cam.y;
    if (sx < -100 || sy < -100 || sx > W + 100 || sy > H + 100) return;
    var K = KINDS[e.kind];
    var col = e.hit > 0 ? "#ffffff" : K.col;

    cx.save();
    cx.translate(sx, sy);

    if (e.kind === "stalker") {
      cx.rotate(Math.atan2(e.vy, e.vx));
      cx.fillStyle = col;
      cx.beginPath();
      cx.moveTo(e.r * 1.3, 0);
      cx.lineTo(-e.r * 0.8, e.r * 0.85);
      cx.lineTo(-e.r * 0.3, 0);
      cx.lineTo(-e.r * 0.8, -e.r * 0.85);
      cx.closePath(); cx.fill();
    } else if (e.kind === "brute") {
      cx.fillStyle = col;
      cx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * TAU + e.bob * 0.4;
        var rr = e.r * (i % 2 ? 0.82 : 1);
        if (i === 0) cx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      cx.closePath(); cx.fill();
      cx.fillStyle = "#2a1206";
      cx.beginPath(); cx.arc(0, 0, e.r * 0.34, 0, TAU); cx.fill();
    } else if (e.kind === "lobber") {
      cx.rotate(e.bob);
      cx.strokeStyle = col;
      cx.lineWidth = 3;
      cx.beginPath();
      cx.moveTo(0, -e.r); cx.lineTo(e.r, 0); cx.lineTo(0, e.r); cx.lineTo(-e.r, 0);
      cx.closePath(); cx.stroke();
      cx.fillStyle = col;
      cx.beginPath(); cx.arc(0, 0, e.r * 0.3, 0, TAU); cx.fill();
    } else if (e.kind === "watcher") {
      var blink = 0.55 + Math.sin(e.bob * 5) * 0.45;
      cx.strokeStyle = col;
      cx.lineWidth = 2;
      cx.globalAlpha = 0.35 + blink * 0.4;
      cx.beginPath(); cx.arc(0, 0, e.r + 8, 0, TAU); cx.stroke();
      cx.globalAlpha = 1;
      cx.fillStyle = col;
      cx.beginPath(); cx.arc(0, 0, e.r * 0.55, 0, TAU); cx.fill();
    } else {
      cx.rotate(Math.atan2(e.vy, e.vx));
      cx.fillStyle = col;
      cx.beginPath();
      cx.moveTo(e.r, 0);
      cx.lineTo(-e.r * 0.7, e.r * 0.8);
      cx.lineTo(-e.r * 0.35, 0);
      cx.lineTo(-e.r * 0.7, -e.r * 0.8);
      cx.closePath(); cx.fill();
    }
    cx.restore();

    if (e.hp < e.hpMax) {
      var bw = Math.max(26, e.r * 2.2);
      cx.fillStyle = "rgba(0,0,0,.55)";
      cx.fillRect(sx - bw / 2, sy - e.r - 11, bw, 3);
      cx.fillStyle = K.col;
      cx.fillRect(sx - bw / 2, sy - e.r - 11, bw * clamp(e.hp / e.hpMax, 0, 1), 3);
    }
  }

  function drawPurse(g) {
    if (!g.purseActive || !g.purse) return;
    var q = g.purse;
    var sx = q.x - g.cam.x, sy = q.y - g.cam.y;
    cx.save();
    cx.translate(sx, sy);
    var pump = 1 + Math.sin(now * 6) * 0.06;
    cx.globalAlpha = 0.22;
    cx.fillStyle = "#ff4d6a";
    cx.beginPath(); cx.arc(0, 0, 46 * pump, 0, TAU); cx.fill();
    cx.globalAlpha = 1;
    cx.strokeStyle = q.hit > 0 ? "#ffffff" : "#ff4d6a";
    cx.lineWidth = 3;
    for (var i = 0; i < 3; i++) {
      cx.beginPath();
      cx.arc(0, 0, (18 + i * 10) * pump,
        now * (i % 2 ? -1.4 : 1.9) + i, now * (i % 2 ? -1.4 : 1.9) + i + 4.1);
      cx.stroke();
    }
    cx.fillStyle = q.hit > 0 ? "#ffffff" : "#ff8ba0";
    cx.beginPath(); cx.arc(0, 0, 9, 0, TAU); cx.fill();
    cx.restore();
  }

  function drawPlayer(g) {
    var p = g.player;
    var sx = p.x - g.cam.x, sy = p.y - g.cam.y;
    cx.save();
    cx.translate(sx, sy);
    cx.rotate(p.aim);

    var back = (p.recoil || 0) * 6;

    var w = gun();
    cx.fillStyle = "#7f98a8";
    if (w.key === "breacher") cx.fillRect(6 - back, -6, 24, 12);
    else if (w.key === "railspike") cx.fillRect(6 - back, -3, 32, 6);
    else cx.fillRect(6 - back, -3, 22, 6);

    cx.fillStyle = "#eaf6ff";
    cx.beginPath(); cx.arc(0, 0, p.r, 0, TAU); cx.fill();
    cx.fillStyle = CHAPTERS[g.chapter].accent;
    cx.beginPath(); cx.arc(2, 0, p.r * 0.55, 0, TAU); cx.fill();

    cx.fillStyle = "#05080d";
    cx.beginPath();
    cx.moveTo(p.r + 7, 0); cx.lineTo(p.r - 2, 5); cx.lineTo(p.r - 2, -5);
    cx.closePath(); cx.fill();
    cx.restore();
  }

  function drawShots(g) {
    for (var i = 0; i < g.shots.length; i++) {
      var s = g.shots[i];
      var sx = s.x - g.cam.x, sy = s.y - g.cam.y;
      cx.strokeStyle = s.col;
      cx.lineWidth = 2.5;
      cx.beginPath();
      cx.moveTo(sx, sy);
      cx.lineTo(sx - s.vx * 0.016, sy - s.vy * 0.016);
      cx.stroke();
    }
  }

  function drawEnemyShots(g) {
    for (var i = 0; i < g.eshots.length; i++) {
      var s = g.eshots[i];
      cx.fillStyle = s.big ? "#7fe8c0" : "#ff7a8a";
      cx.beginPath();
      cx.arc(s.x - g.cam.x, s.y - g.cam.y, s.big ? 6 : 4, 0, TAU);
      cx.fill();
    }
  }

  function drawParts(g) {
    for (var i = 0; i < g.parts.length; i++) {
      var p = g.parts[i];
      cx.globalAlpha = clamp(p.life / p.max, 0, 1);
      cx.fillStyle = p.col;
      cx.fillRect(p.x - g.cam.x - 1.5, p.y - g.cam.y - 1.5, 3, 3);
    }
    cx.globalAlpha = 1;
  }

  /* The HUD reserves bands down each edge and the middle row, so nothing can
   * overlap anything. The old project shipped buttons on top of each other
   * because each element was positioned on its own; here every element is a
   * named band and the bands are disjoint by construction.
   *
   * tests/hud.js mirrors this maths on purpose: a test that calls the code it
   * is testing cannot catch a mistake in it. */
  function hudBands() {
    var pad = 12;
    var gap = 8;

    var leftW = Math.min(176, Math.max(120, W * 0.30));
    var rightW = Math.min(150, Math.max(104, W * 0.26));
    var topH = 62;

    var gunBox = { x: pad, y: pad, w: 88, h: 40 };
    var hull = { x: pad, y: pad + gunBox.h + gap, w: leftW, h: topH };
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

    return { pad: pad, gun: gunBox, hull: hull, cargo: cargo, pause: pause, att: att, cramped: cramped };
  }

  /* The two DOM buttons sit in the same bands the canvas draws into, so they
   * can never drift on top of a panel when the screen resizes. */
  function placeButtons() {
    var B = hudBands();
    if (gunBtn) {
      gunBtn.style.left = B.gun.x + "px";
      gunBtn.style.top = B.gun.y + "px";
    }
    if (pauseBtn) {
      pauseBtn.style.left = B.pause.x + "px";
      pauseBtn.style.top = B.pause.y + "px";
      pauseBtn.style.transform = "none";
    }
  }

  function drawHUD(g) {
    var B = hudBands();
    var hull = B.hull, cargo = B.cargo, att = B.att;
    var pad = B.pad;
    var textY = function (box, n) { return box.y + n; };

    placeButtons();

    /* ---- hull ---- */
    cx.fillStyle = "rgba(8,14,20,.74)";
    cx.fillRect(hull.x, hull.y, hull.w, hull.h);
    cx.fillStyle = "#5a7182";
    cx.font = "700 9px system-ui, sans-serif";
    cx.textAlign = "left";
    cx.fillText("HULL", hull.x + 10, textY(hull, 15));
    var barW = hull.w - 20;
    cx.fillStyle = "#1d2c38";
    cx.fillRect(hull.x + 10, hull.y + 21, barW, 8);
    cx.fillStyle = g.hull > g.hullMax * 0.5 ? "#7fe8c0"
                : g.hull > g.hullMax * 0.25 ? "#ffcf6a" : "#ff6a7a";
    cx.fillRect(hull.x + 10, hull.y + 21, barW * clamp(g.hull / g.hullMax, 0, 1), 8);

    var w = gun();
    cx.fillStyle = "#8fa6b8";
    cx.font = "700 10px system-ui, sans-serif";
    cx.textAlign = "left";
    cx.fillText(w.short, hull.x + 10, hull.y + 44);
    cx.textAlign = "right";
    cx.fillStyle = g.reloadT > 0 ? "#ffcf6a" : "#eaf6ff";
    cx.fillText(g.reloadT > 0 ? "RELOAD" : g.mag + " / " + g.ammoReserve,
      hull.x + hull.w - 10, hull.y + 44);
    cx.textAlign = "left";

    var pips = Math.min(w.mag, Math.floor((hull.w - 20) / 7));
    for (var i = 0; i < pips; i++) {
      cx.fillStyle = i < g.mag ? w.col : "#1d2c38";
      cx.fillRect(hull.x + 10 + i * 7, hull.y + 50, 4, 4);
    }

    /* ---- cargo ---- */
    cx.fillStyle = "rgba(8,14,20,.74)";
    cx.fillRect(cargo.x, cargo.y, cargo.w, cargo.h);
    cx.fillStyle = "#5a7182";
    cx.font = "700 9px system-ui, sans-serif";
    cx.fillText("CARGO", cargo.x + 10, cargo.y + 15);
    var slot = Math.min(22, (cargo.w - 20) / g.cargoCap);
    for (var c2 = 0; c2 < g.cargoCap; c2++) {
      cx.fillStyle = c2 < g.cargo ? "#9fe4ff" : "#1d2c38";
      cx.beginPath();
      cx.arc(cargo.x + 14 + c2 * slot, cargo.y + 31, Math.min(7, slot * 0.36), 0, TAU);
      cx.fill();
    }

    /* ---- attention + objective ---- */
    cx.fillStyle = "rgba(8,14,20,.74)";
    cx.fillRect(att.x, att.y, att.w, att.h + 30);
    cx.fillStyle = "#1d2c38";
    cx.fillRect(att.x + 8, att.y + 15, att.w - 16, 5);
    var attv = clamp(g.attention, 0, 1);
    cx.fillStyle = attv > 0.7 ? "#ff4d6a" : attv > 0.4 ? "#ffb454" : "#6fe4ff";
    cx.fillRect(att.x + 8, att.y + 15, (att.w - 16) * attv, 5);
    cx.textAlign = "center";
    cx.fillStyle = "#5a7182";
    cx.font = "700 9px system-ui, sans-serif";
    cx.fillText("ATTENTION", att.x + att.w / 2, att.y + 10);

    cx.fillStyle = "#8fa6b8";
    cx.font = "700 10px system-ui, sans-serif";
    cx.fillText(objectiveText(g), att.x + att.w / 2, att.y + 38);

    if (g.streak >= 3) {
      cx.fillStyle = "#ffe066";
      cx.font = "800 15px system-ui, sans-serif";
      cx.fillText("x" + g.streak, att.x + att.w / 2, att.y + 56);
    }

    /* ---- banked ---- */
    var lowest = Math.max(hull.y + hull.h, cargo.y + cargo.h,
      cramped ? att.y + att.h + 30 : att.y);
    cx.textAlign = "left";
    cx.fillStyle = "#8fa6b8";
    cx.font = "700 11px system-ui, sans-serif";
    cx.fillText("BANKED " + fmt(g.carried), pad, lowest + 16);

    /* ---- tip ---- */
    if (g.tipT > 0) {
      cx.globalAlpha = clamp(g.tipT, 0, 1);
      cx.textAlign = "center";
      cx.fillStyle = "#ffe0b0";
      cx.font = "800 13px system-ui, sans-serif";
      cx.fillText(g.tip, W / 2, H - 44);
      cx.globalAlpha = 1;
    }

    /* ---- off-screen gate arrow ---- */
    var gx = g.gate.x - g.cam.x, gy = g.gate.y - g.cam.y;
    if (gx < 0 || gy < 0 || gx > W || gy > H) {
      var ang = Math.atan2(gy - H / 2, gx - W / 2);
      cx.save();
      cx.translate(W / 2 + Math.cos(ang) * Math.min(W, H) * 0.36,
                  H / 2 + Math.sin(ang) * Math.min(W, H) * 0.36);
      cx.rotate(ang);
      cx.globalAlpha = g.exitOpen ? 0.85 : 0.4;
      cx.fillStyle = g.exitOpen ? "#7fe8c0" : "#4a6a78";
      cx.beginPath();
      cx.moveTo(9, 0); cx.lineTo(-6, 6); cx.lineTo(-6, -6);
      cx.closePath(); cx.fill();
      cx.restore();
      cx.globalAlpha = 1;
    }

    cx.textAlign = "left";
  }

  function objectiveText(g) {
    var o = g.obj;
    if (o.kind === "cargo") return "SALVAGE " + g.cargo + " / " + o.need;
    if (o.kind === "relays") {
      var done = g.relays.filter(function (r) { return r.done; }).length;
      return "RELAYS " + done + " / " + g.relays.length;
    }
    return g.core && g.core.taken ? "CORE HELD — RUN" : "RECOVER THE CORE";
  }

  var lastRotState = null;

  function render() {
    var rs = mode === "play" && H > W && W < 620;
    if (rs !== lastRotState) {
      lastRotState = rs;
      if (rotEl) rotEl.classList.toggle("show", rs);
    }

    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.fillStyle = "#05080d";
    cx.fillRect(0, 0, W, H);

    if (mode !== "play" && mode !== "pause" && mode !== "over") return;
    var g = G;
    if (!g) return;

    cx.save();
    if (g.shake > 0.1) {
      cx.translate(rnd(-g.shake, g.shake) * 0.5, rnd(-g.shake, g.shake) * 0.5);
    }

    cx.fillStyle = "#070d14";
    cx.fillRect(-g.cam.x, -g.cam.y, DECK_W, DECK_H);

    drawGrid(g);
    drawGate(g);
    drawRelays(g);
    drawLoot(g);
    drawKits(g);
    drawCore(g);
    drawCover(g);
    drawShots(g);
    drawEnemyShots(g);
    for (var i = 0; i < g.drones.length; i++) drawEnemy(g, g.drones[i]);
    drawPurse(g);
    drawParts(g);
    drawPlayer(g);
    cx.restore();

    drawSticks();

    if (g.hurtFlash > 0) {
      cx.fillStyle = "rgba(255,60,80," + (g.hurtFlash * 0.22) + ")";
      cx.fillRect(0, 0, W, H);
    }

    // low hull vignette - a warning you feel before you read
    var hpf = g.hull / g.hullMax;
    if (hpf < 0.3 && !g.dead) {
      var pulse = 0.10 + Math.sin(now * 7) * 0.05;
      var grad = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.24,
                                        W / 2, H / 2, Math.max(W, H) * 0.72);
      grad.addColorStop(0, "rgba(255,40,60,0)");
      grad.addColorStop(1, "rgba(255,40,60," + (pulse + (0.3 - hpf)) + ")");
      cx.fillStyle = grad;
      cx.fillRect(0, 0, W, H);
    }

    drawHUD(g);
  }

  /* ================================ loop ================================== */

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min((ts - lastFrame) / 1000, 0.05);
    lastFrame = ts;
    now += dt;

    try {
      tick(dt);
      render();
    } catch (e) {
      showError("frame", e);
    }
  }

  /* =============================== screens ================================ */

  var ui = document.getElementById("ui");
  var toastEl = document.getElementById("toast");
  var pauseBtn = document.getElementById("pausebtn");
  var rotEl = document.getElementById("rot");
  var gunBtn = document.getElementById("gunbtn");
  var toastT = 0;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2200);
  }

  function showUI(html) {
    ui.classList.remove("live");
    ui.innerHTML = html;
    if (pauseBtn) pauseBtn.classList.remove("on");
    if (gunBtn) gunBtn.classList.remove("on");
  }

  function hideUI() {
    ui.classList.add("live");
    ui.innerHTML = "";
    if (pauseBtn) pauseBtn.classList.add("on");
    if (gunBtn) gunBtn.classList.add("on");
    refreshGunBtn();
  }

  function refreshGunBtn() {
    if (!gunBtn) return;
    var n = GUN_ORDER.filter(function (k) { return S.owned[k]; }).length;
    gunBtn.textContent = G ? gun().short : GUNS[S.gun].short;
    gunBtn.style.display = n > 1 ? "block" : "none";
  }

  function logHTML(lines) {
    return '<div class="log">' + lines.map(function (l) {
      var who = l[0], txt = l[1];
      var label = who === "mira" ? "MIRA" : who === "vessel" ? "VESSEL" : "";
      var cls = who === "vessel" ? "vessel" : "mira";
      return '<div class="line"><div class="who ' + cls + '">' + label +
        '</div><div class="said">' + txt + "</div></div>";
    }).join("") + "</div>";
  }

  function statHTML(label, value) {
    return '<div class="stat"><b>' + value + '</b><span>' + label + "</span></div>";
  }

  function howtoHTML() {
    var touchy = ("ontouchstart" in window) ||
      (navigator && navigator.maxTouchPoints > 0);
    if (touchy) {
      return "<b>Left thumb</b> walks &middot; <b>right thumb</b> aims and fires<br>" +
        "<b>Goal:</b> finish the objective, then reach the gate. Noise draws attention.";
    }
    return "<b>Move:</b> WASD &middot; <b>Aim:</b> mouse &middot; <b>Fire:</b> click or space<br>" +
      "<b>Reload:</b> R &middot; <b>Swap gun:</b> Q &middot; <b>Pause:</b> Esc";
  }

  /* ---- title ---- */

  function titleScreen() {
    mode = "menu";
    var ch = CHAPTERS[S.chapter];
    var ownedGuns = GUN_ORDER.filter(function (k) { return S.owned[k]; });

    var loadout = GUN_ORDER.map(function (k) {
      var w = GUNS[k];
      var owned = !!S.owned[k];
      var cur = S.gun === k;
      var label = owned
        ? (cur ? "SELECTED" : "SELECT")
        : (S.credits >= w.price ? "UNLOCK " + w.price : w.price + " CR");
      return '<button class="btn' + (owned && !cur ? " ghost" : "") + '" data-gun="' + k + '"' +
        (owned || S.credits >= w.price ? "" : " disabled") + ">" +
        "<span>" + w.n + "<br><small style=\"opacity:.6;font-weight:600;font-size:11px\">" +
        "noise " + w.noise + " &middot; dmg " + w.dmg + "</small></span>" +
        '<span class="hint">' + label + "</span></button>";
    }).join("");

    showUI(
      '<div class="panel">' +
        '<div class="kicker">Chapter ' + ch.n + " &middot; " + ch.title + "</div>" +
        '<h1 class="title">LAST <em>CARGO</em></h1>' +
        '<p class="sub">' + ch.goal + "</p>" +
        '<div class="btnrow">' +
          '<button class="btn" id="b-deploy">Deploy into the deck<span class="hint">' +
            "CH " + ch.n + "</span></button>" +
          (S.chapter > 0 ? '<button class="btn ghost" id="b-chapters">Chapters</button>' : "") +
          '<button class="btn ghost" id="b-sound">Sound: ' + (S.mute ? "OFF" : "ON") + "</button>" +
        "</div>" +
        '<div class="kicker" style="margin-top:6px">Loadout</div>' +
        '<div class="btnrow">' + loadout + "</div>" +
        '<div class="howto">' + howtoHTML() + "</div>" +
        '<div class="stats">' +
          statHTML("credits", fmt(S.credits)) +
          statHTML("best run", fmt(S.best)) +
          statHTML("runs", S.runs) +
        "</div>" +
      "</div>"
    );

    var dep = document.getElementById("b-deploy");
    if (dep) dep.addEventListener("click", function () { startRun(); });

    var chap = document.getElementById("b-chapters");
    if (chap) chap.addEventListener("click", chapterScreen);

    var snd = document.getElementById("b-sound");
    if (snd) snd.addEventListener("click", function () {
      S.mute = !S.mute; save(); titleScreen();
    });

    Array.prototype.forEach.call(ui.querySelectorAll("[data-gun]"), function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-gun");
        var w = GUNS[k];
        if (S.owned[k]) {
          S.gun = k;
        } else if (S.credits >= w.price) {
          S.credits -= w.price;
          S.owned[k] = 1;
          S.gun = k;
          SFX.bank();
        } else {
          return;
        }
        save();
        titleScreen();
      });
    });
  }

  /* ---- chapters ---- */

  function chapterScreen() {
    mode = "menu";
    var rows = CHAPTERS.map(function (c, i) {
      var locked = i >= S.unlocked;
      var cur = i === S.chapter;
      return '<button class="btn' + (locked || cur ? " ghost" : "") + '" data-ch="' + i + '"' +
        (locked ? " disabled" : "") + ">" +
        "Chapter " + c.n + " &middot; " + c.title +
        '<span class="hint">' + (locked ? "LOCKED" : cur ? "CURRENT" : "SELECT") + "</span></button>";
    }).join("");

    showUI(
      '<div class="panel">' +
        '<div class="kicker">Select</div>' +
        '<h1 class="title">CHAP<em>TERS</em></h1>' +
        '<div class="btnrow">' + rows + "</div>" +
        '<button class="btn ghost" id="b-back">Back</button>' +
      "</div>"
    );

    Array.prototype.forEach.call(ui.querySelectorAll("[data-ch]"), function (b) {
      b.addEventListener("click", function () {
        var i = parseInt(b.getAttribute("data-ch"), 10);
        if (i >= S.unlocked) return;
        S.chapter = i;
        save();
        titleScreen();
      });
    });

    var back = document.getElementById("b-back");
    if (back) back.addEventListener("click", titleScreen);
  }

  /* ---- in-run pause ---- */

  function pauseGame() {
    if (mode !== "play") return;
    mode = "pause";
    showUI(
      '<div class="panel">' +
        '<div class="kicker">Paused</div>' +
        '<h1 class="title">HOLD<em>ING</em></h1>' +
        '<div class="stats">' +
          statHTML("hull", Math.round(G.hull)) +
          statHTML("cargo", G.cargo + "/" + G.cargoCap) +
          statHTML("kills", G.kills) +
        "</div>" +
        '<div class="btnrow">' +
          '<button class="btn" id="b-resume">Resume</button>' +
          '<button class="btn ghost" id="b-abandon">Abandon run</button>' +
        "</div>" +
      "</div>"
    );
    document.getElementById("b-resume").addEventListener("click", resumeGame);
    document.getElementById("b-abandon").addEventListener("click", function () {
      endRun(false);
    });
  }

  function resumeGame() {
    if (mode !== "pause") return;
    mode = "play";
    hideUI();
  }

  /* ---- run start ---- */

  function beginDeck(chapter) {
    G = buildDeck(chapter);
    mode = "play";
    hideUI();

    var key = chapter === 0 ? "open" : chapter === 2 ? "3_open" : "2_open";
    if (!S.seen["beat_" + key]) {
      S.seen["beat_" + key] = 1;
      save();
      showIntro(key);
    } else {
      G.tip = G.obj.label;
      G.tipT = 4;
    }
  }

  function showIntro(key) {
    mode = "chapter";
    showUI(
      '<div class="panel">' +
        '<div class="kicker">Comms</div>' +
        logHTML(beatLines(key)) +
        '<button class="btn" id="b-go">Dive</button>' +
      "</div>"
    );
    document.getElementById("b-go").addEventListener("click", function () {
      mode = "play";
      hideUI();
      G.tip = G.obj.label;
      G.tipT = 5;
    });
  }

  function startRun() {
    S.runs++;
    save();
    beginDeck(S.chapter);
  }

  /* ---- run end ---- */

  function streakBonus(g) {
    return 1 + Math.min(g.streakBest, 10) * 0.08;
  }

  function endRun(won) {
    if (!G) return;
    var g = G;
    var chapter = g.chapter;

    // Completing the deck's objective always pays, whatever the objective is.
    // Tying the only reward to cargo meant chapter II - which asks for relays -
    // paid nothing at all for a clean clear.
    var objFee = g.objDone ? (260 + chapter * 220) : 0;
    var base = objFee + g.cargo * (140 + chapter * 160) + g.kills * 20;
    var banked = won ? Math.round(base * streakBonus(g))
                     : Math.floor(base * 0.4);
    g.carried = banked;

    S.credits += banked;
    S.totalCargo += g.cargo * 100;
    if (banked > S.best) S.best = banked;

    var unlockedNew = false;
    if (won && chapter + 1 < CHAPTERS.length && S.unlocked < chapter + 2) {
      S.unlocked = chapter + 2;
      unlockedNew = true;
    }
    if (won && S.chapter === chapter && chapter + 1 < CHAPTERS.length) {
      S.chapter = chapter + 1;
    }
    save();

    mode = "over";

    var beatKey = won
      ? (chapter === 2 ? "3_won" : chapter === 1 ? "2_won"
         : (g.hull > g.hullMax * 0.4 ? "1_clear" : "1_broke"))
      : null;

    var lines = beatKey ? beatLines(beatKey) : [];
    var firstTime = beatKey && !S.seen["beat_" + beatKey];
    if (beatKey) { S.seen["beat_" + beatKey] = 1; save(); }

    showUI(
      '<div class="panel">' +
        '<div class="kicker">' + (won ? "Extracted" : "Lost in the deck") + "</div>" +
        '<h1 class="title">' + (won ? "BACK <em>ON DOCK</em>" : "SIGNAL <em>LOST</em>") + "</h1>" +
        (firstTime && lines.length ? logHTML(lines) : "") +
        '<div class="stats">' +
          statHTML("banked", fmt(banked)) +
          statHTML("kills", g.kills) +
          statHTML("streak", "x" + g.streakBest) +
          statHTML("credits", fmt(S.credits)) +
        "</div>" +
        (unlockedNew ? '<p class="sub">Chapter ' + CHAPTERS[chapter + 1].n +
          " unlocked: " + CHAPTERS[chapter + 1].title + "</p>" : "") +
        '<div class="btnrow">' +
          '<button class="btn" id="b-again">' +
            (won && chapter + 1 < CHAPTERS.length ? "Next chapter" : "Deploy again") +
          "</button>" +
          '<button class="btn ghost" id="b-menu">Dock</button>' +
        "</div>" +
      "</div>"
    );

    document.getElementById("b-again").addEventListener("click", function () { startRun(); });
    document.getElementById("b-menu").addEventListener("click", function () {
      G = null;
      titleScreen();
    });
  }

  /* ============================== namespace =============================== */

  var NS = {};

  Object.defineProperty(NS, "version", { enumerable: true, get: function () { return VERSION; } });
  Object.defineProperty(NS, "mode", { enumerable: true, get: function () { return mode; } });
  Object.defineProperty(NS, "state", { enumerable: true, get: function () { return S; } });
  Object.defineProperty(NS, "game", { enumerable: true, get: function () { return G; } });

  NS.title = titleScreen;
  NS.chapters = chapterScreen;
  NS.startRun = startRun;
  NS.pause = pauseGame;
  NS.resume = resumeGame;
  NS.cycleGun = cycleGun;
  NS.reload = function () { location.reload(); };

  NS.probe = {
    info: function () {
      return {
        mode: mode,
        version: VERSION,
        chapter: G ? G.chapter : null,
        hull: G ? G.hull : null,
        cargo: G ? G.cargo : null,
        cargoCap: G ? G.cargoCap : null,
        exitOpen: G ? G.exitOpen : null,
        drones: G ? G.drones.length : null,
        attention: G ? G.attention : null,
        purseActive: G ? G.purseActive : null,
        gun: G ? G.gun : null,
        mag: G ? G.mag : null,
        reserve: G ? G.ammoReserve : null,
        reloading: G ? G.reloadT > 0 : null,
        cover: G ? G.cover.length : null,
        objective: G ? G.obj.kind : null,
        streak: G ? G.streak : null
      };
    },
    tick: function (sec) {
      var steps = Math.max(1, Math.round(sec / 0.016));
      for (var i = 0; i < steps; i++) tick(0.016);
      return NS.probe.info();
    },
    drones: function () {
      return G ? G.drones.map(function (d) {
        return { x: d.x, y: d.y, hp: d.hp, kind: d.kind };
      }) : [];
    },
    kinds: function () {
      var out = {};
      if (!G) return out;
      G.drones.forEach(function (d) { out[d.kind] = (out[d.kind] || 0) + 1; });
      return out;
    },
    setAttention: function (v) { if (G) G.attention = clamp(v, 0, 1); },
    setNoise: function (v) { if (G) G.noise = clamp(v, 0, 1); },
    placePlayer: function (x, y) { if (G) { G.player.x = x; G.player.y = y; } },
    giveCargo: function (n) {
      if (!G) return null;
      for (var i = 0; i < G.loot.length && G.cargo < n; i++) {
        if (!G.loot[i].taken) { G.loot[i].taken = true; G.cargo++; }
      }
      return G.cargo;
    },
    toGate: function () { if (G) { G.player.x = G.gate.x; G.player.y = G.gate.y; } },
    relays: function () {
      return G ? G.relays.map(function (r) {
        return { x: r.x, y: r.y, done: r.done, prog: r.prog };
      }) : [];
    },
    tripRelay: function (i) {
      if (!G || !G.relays[i]) return false;
      G.relays[i].done = true;
      return true;
    },
    core: function () { return G && G.core ? { x: G.core.x, y: G.core.y, taken: G.core.taken } : null; },
    kits: function () {
      return G ? G.kits.map(function (k) { return { x: k.x, y: k.y, taken: k.taken }; }) : [];
    },
    cover: function () {
      return G ? G.cover.map(function (c) { return { x: c.x, y: c.y, r: c.r }; }) : [];
    },
    shootWorld: function (wx, wy) {
      if (!G) return false;
      return fireAngle(Math.atan2(wy - G.player.y, wx - G.player.x));
    },
    hitPlayer: function (n) { if (G) damagePlayer(G, n, "test"); },
    setGun: function (k) {
      if (!G || !GUNS[k]) return false;
      G.gun = k; G.mag = GUNS[k].mag; G.reloadT = 0;
      return true;
    },
    giveAmmo: function (n) { if (G) G.ammoReserve += n; },
    enemyShots: function () { return G ? G.eshots.length : 0; },
    addEnemy: function (kind) { if (G) spawnEnemy(G, kind); },
    damageLog: function () { return damageLog.slice(); },
    clearDamageLog: function () { damageLog.length = 0; },
    endRun: function (won) { endRun(!!won); },
    unlockAll: function () {
      GUN_ORDER.forEach(function (k) { S.owned[k] = 1; });
      return S.owned;
    },
    clearSave: function () {
      S = defS();
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      return S;
    }
  };

  window.__NS = NS;

  /* ================================ boot ================================== */

  function boot() {
    S = load();

    if (!ui) throw new Error("#ui is missing from head.html");
    if (!cv || !cx) throw new Error("#stage canvas is unavailable");

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        if (mode === "play") pauseGame();
        else if (mode === "pause") resumeGame();
      });
    }
    if (gunBtn) {
      gunBtn.addEventListener("click", function () { cycleGun(); });
    }
    window.addEventListener("orientationchange", function () {
      setTimeout(function () { resize(); placeButtons(); }, 120);
    });
    placeButtons();

    titleScreen();
    requestAnimationFrame(frame);
  }

  try {
    boot();
  } catch (e) {
    showError("boot", e);
  }
})();
