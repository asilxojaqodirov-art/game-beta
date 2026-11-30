/* LAST CARGO — a push-and-extract shooter with a story.
 *
 * Structure (docs/LESSONS.md §4): everything lives in this closure. Only __NS
 * is exposed on window, because inline HTML handlers can only reach what is
 * on window. State is exposed as a live accessor, never a snapshot.
 *
 * Coordinates: the world is in logical units, the camera follows the player.
 * Rendering is drawn shapes only - no images, no fonts, no external files.
 */
(function () {
  "use strict";

  var VERSION = "0.1.0";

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

  var DECK_W = 1500, DECK_H = 1100;      // one deck is a single room-sized arena

  var CHAPTERS = [
    { n: "I", title: "SALVAGE", colour: "#6fe4ff",
      goal: "Bring back 2 loads of cargo." },
    { n: "II", title: "THE LISTENERS", colour: "#a98bff",
      goal: "Something is tracking you. Get out." },
    { n: "III", title: "DEEP", colour: "#ff7a8a",
      goal: "Reach the core. Bring back what it knows." }
  ];

  var GUNS = [
    { key: "pistol", n: "SIDEARM", dmg: 24, rof: 0.15, spread: 0.03, spd: 900, pellets: 1, noise: 7 },
    { key: "smg", n: "SWEEPER", dmg: 13, rof: 0.09, spread: 0.10, spd: 680, pellets: 1, noise: 8 },
    { key: "shotgun", n: "BREACHER", dmg: 15, rof: 0.62, spread: 0.20, spd: 620, pellets: 7, noise: 12 }
  ];

  /* ================================ state ================================= */

  var S = null;          // persistent save
  var G = null;          // current run
  var mode = "menu";     // menu | play | pause | over | chapter
  var now = 0;           // seconds since boot (monotonic)
  var lastFrame = 0;

  /* ============================== save layer ============================== */

  var SAVE_KEY = "lc_save_v1";

  function defS() {
    return {
      chapter: 0,
      unlocked: 1,          // number of chapters available
      totalCargo: 0,
      runs: 0,
      best: 0,
      seen: {},             // story beats already read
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
      // Field-by-field, so a save from an older build still works.
      base.chapter = clamp(parseInt(o.chapter, 10) || 0, 0, CHAPTERS.length - 1);
      base.unlocked = clamp(parseInt(o.unlocked, 10) || 1, 1, CHAPTERS.length);
      base.totalCargo = Math.max(0, parseInt(o.totalCargo, 10) || 0);
      base.runs = Math.max(0, parseInt(o.runs, 10) || 0);
      base.best = Math.max(0, parseInt(o.best, 10) || 0);
      base.mute = !!o.mute;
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
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
  }

  /* =============================== story ================================== */

  /* Beats are shown once. Each is a list of log lines: [speaker, text]. */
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
      ["mira", "Whatever's tracking you, it learns from noise. Move quiet or move fast. Not both."]
    ],
    "2_won": [
      ["mira", "You're out. Good."],
      ["mira", "I pulled the return signal apart while you were running. It's not a machine."],
      ["mira", "It's a beacon. Something down there has been calling out for eleven days."]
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

  function beatLines(key) {
    return BEATS[key] || [];
  }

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

  function tone(freq, dur, type, vol) {
    if (!S || S.mute) return;
    var a = audio();
    if (!a) return;
    try {
      var o = a.createOscillator();
      var g = a.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, a.currentTime);
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, a.currentTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g); g.connect(a.destination);
      o.start(); o.stop(a.currentTime + dur + 0.02);
    } catch (e) { /* audio is never allowed to break the game */ }
  }

  var SFX = {
    shot: function () { tone(180, 0.05, "square", 0.035); },
    hit: function () { tone(320, 0.04, "sawtooth", 0.03); },
    damage: function () { tone(90, 0.16, "sawtooth", 0.07); },
    grab: function () { tone(660, 0.07, "triangle", 0.06); },
    bank: function () { tone(440, 0.1, "triangle", 0.07); tone(660, 0.14, "triangle", 0.05); },
    warn: function () { tone(140, 0.22, "sine", 0.05); },
    die: function () { tone(70, 0.6, "sawtooth", 0.08); }
  };

  /* ================================ world ================================= */

  /* The gate sits away from where the loot is thickest, so the run always ends
   * with a crossing under whatever pressure you have built up. */
  function gateSpot(chapter) {
    var spots = [
      { x: DECK_W * 0.86, y: DECK_H * 0.16 },
      { x: DECK_W * 0.14, y: DECK_H * 0.84 },
      { x: DECK_W * 0.5, y: DECK_H * 0.94 }
    ];
    return spots[chapter % spots.length];
  }

  function buildDeck(chapter) {
    var g = {
      chapter: chapter,
      t: 0,
      hull: 90 + chapter * 20,
      hullMax: 90 + chapter * 20,
      ammo: 60 + chapter * 20,
      cargo: 0,
      cargoCap: 3,
      carried: 0,          // banked this run
      kills: 0,
      noise: 0,            // 0..1, spikes then decays
      attention: 0,        // 0..1, drives the pursuer
      purse: 0,            // 0..1
      purseActive: false,
      purseHp: 0,
      exitOpen: false,
      exitAt: 0,
      fireCd: 0,
      reloadT: 0,
      hurtFlash: 0,
      dead: false,
      won: false,
      pickups: [],
      drones: [],
      shots: [],
      eshots: [],
      parts: [],
      loot: [],
      kits: [],
      gate: gateSpot(chapter),
      player: { x: 220, y: DECK_H * 0.5, vx: 0, vy: 0, aim: 0, r: 15 },
      cam: { x: 0, y: 0 },
      shake: 0,
      tip: "",
      tipT: 0,
      boss: chapter >= 2
    };

    // cargo crates scattered around the deck
    var n = 4 + chapter;
    var tries = 0;
    while (g.loot.length < n && tries++ < 400) {
      var lx = rnd(200, DECK_W - 200), ly = rnd(180, DECK_H - 180);
      if (dist(lx, ly, g.gate.x, g.gate.y) < 460) continue;   // not on the doorstep
      g.loot.push({ x: lx, y: ly, v: 1, r: 13, bob: rnd(0, TAU), taken: false });
    }

    // repair kits - the counterweight to a longer fight
    var kits = 1 + chapter;
    for (var r = 0; r < kits; r++) {
      g.kits.push({
        x: rnd(180, DECK_W - 180), y: rnd(180, DECK_H - 180),
        r: 15, bob: rnd(0, TAU), taken: false, heal: 30
      });
    }

    if (chapter >= 2) {
      // the core: a single heavy crate at the centre, heavily guarded
      g.core = { x: DECK_W * 0.5, y: 150, r: 22, hp: 100, taken: false, bob: 0 };
    }

    // enemies scale with chapter
    var count = 10 + chapter * 4;
    for (var j = 0; j < count; j++) spawnDrone(g);
    return g;
  }

  function spawnDrone(g) {
    // Roll a spawn point, and retry if it lands on top of the player. Bailing
    // out instead quietly shipped decks with fewer enemies than intended.
    var x = 0, y = 0, tries = 0;
    do {
      var edge = irnd(0, 3);
      if (edge === 0) { x = rnd(0, DECK_W); y = 60; }
      else if (edge === 1) { x = DECK_W - 60; y = rnd(0, DECK_H); }
      else if (edge === 2) { x = rnd(0, DECK_W); y = DECK_H - 60; }
      else { x = 60; y = rnd(0, DECK_H); }
      tries++;
    } while (dist(x, y, g.player.x, g.player.y) < 420 && tries < 24);

    // Too cramped to place safely: skip rather than spawn on the player's face.
    if (dist(x, y, g.player.x, g.player.y) < 260) return;

    var tough = g.chapter >= 1;
    g.drones.push({
      x: x, y: y, vx: 0, vy: 0,
      hp: (tough ? 40 : 26) + g.chapter * 4,
      hpMax: (tough ? 40 : 26) + g.chapter * 4,
      r: tough ? 16 : 13,
      spd: (tough ? 66 : 80) + g.chapter * 3,
      dmg: tough ? 13 : 11,
      cd: rnd(0.4, 1.6),
      hit: 0,
      kind: tough && Math.random() < 0.3 ? "stalker" : "drone"
    });
  }

  /* ================================ input ================================= */

  var keys = {};
  var aimTouch = null;     // right side of the screen: aim + fire
  var moveTouch = null;    // left side of the screen: a floating stick

  /* Twin-stick on a phone, mouse + WASD on a desktop. Which side a touch
   * starts on decides what it does, so one thumb can move while the other
   * shoots. Both are plain pointer events, which is the only input path that
   * works the same on iOS Safari and Android Chrome. */
  var STICK_R = 64;        // how far from its origin the stick reads full tilt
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
    if (e.key === " " && !aimTouch) {
      // keyboard fire: aim where the mouse last was, or straight ahead
      tryFire(mouse.x, mouse.y);
    }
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
    // Only the canvas consumes the gesture; nothing global is ever blocked.
    ev.preventDefault();
    if (cv.setPointerCapture) {
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    var p = canvasPoint(ev);
    var isLeft = p.x < W * 0.45;

    if (isLeft && !moveTouch) {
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
      moveTouch.x = p.x;
      moveTouch.y = p.y;
    } else if (aimTouch && aimTouch.id === ev.pointerId) {
      aimTouch.x = p.x;
      aimTouch.y = p.y;
    }
  });

  function endPointer(ev) {
    if (moveTouch && moveTouch.id === ev.pointerId) moveTouch = null;
    if (aimTouch && aimTouch.id === ev.pointerId) aimTouch = null;
  }
  cv.addEventListener("pointerup", endPointer);
  cv.addEventListener("pointercancel", endPointer);
  cv.addEventListener("lostpointercapture", endPointer);

  /* Stick output: -1..1 per axis, dead zone applied. */
  function stickVector() {
    if (!moveTouch) return { x: 0, y: 0, mag: 0 };
    var dx = moveTouch.x - moveTouch.ox;
    var dy = moveTouch.y - moveTouch.oy;
    var d = Math.hypot(dx, dy);
    if (d < 8) return { x: 0, y: 0, mag: 0 };
    var mag = Math.min(d / STICK_R, 1);
    return { x: (dx / d) * mag, y: (dy / d) * mag, mag: mag };
  }

  /* Draw the sticks, so the player can see them. */
  function drawSticks() {
    if (!moveTouch) return;
    cx.save();
    cx.globalAlpha = 0.5;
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
      g.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.2, 0.6), max: 0.6, col: col });
    }
  }

  function tryFire(atX, atY) {
    if (!G || mode !== "play" || G.dead) return false;
    if (G.fireCd > 0 || G.ammo <= 0) return false;

    var px = G.player.x, py = G.player.y;
    var ax = typeof atX === "number" ? atX + G.cam.x
           : aimTouch ? aimTouch.x + G.cam.x
           : px + Math.cos(G.player.aim) * 100;
    var ay = typeof atY === "number" ? atY + G.cam.y
           : aimTouch ? aimTouch.y + G.cam.y
           : py + Math.sin(G.player.aim) * 100;
    return fireAngle(Math.atan2(ay - py, ax - px));
  }

  /* The single place a shot leaves the barrel. */
  function fireAngle(base) {
    if (!G || mode !== "play" || G.dead) return false;
    if (G.fireCd > 0 || G.ammo <= 0) return false;

    var gun = GUNS[0];
    var px = G.player.x, py = G.player.y;
    G.fireCd = gun.rof;
    G.ammo--;
    addNoise(G, gun.noise);
    G.player.aim = base;

    for (var i = 0; i < gun.pellets; i++) {
      var a = base + rnd(-gun.spread, gun.spread);
      G.shots.push({
        x: px + Math.cos(base) * 18, y: py + Math.sin(base) * 18,
        vx: Math.cos(a) * gun.spd, vy: Math.sin(a) * gun.spd,
        life: 1.1, dmg: gun.dmg
      });
    }
    G.shake = Math.min(G.shake + 2.2, 7);
    SFX.shot();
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
    SFX.damage();
    if (g.hull <= 0) {
      g.hull = 0;
      g.dead = true;
      SFX.die();
      setTimeout(function () { if (G === g) endRun(false); }, 900);
    }
  }

  function openExit(g) {
    if (g.exitOpen) return;
    g.exitOpen = true;
    g.exitAt = g.t;
    g.tip = "CARGO SECURED — GET TO THE GATE";
    g.tipT = 4;
    SFX.bank();

    // Carrying cargo makes you loud. Every deck answers.
    var surge = 1 + g.chapter;
    for (var i = 0; i < surge; i++) spawnDrone(g);
    g.attention = Math.min(1, g.attention + (g.chapter === 0 ? 0.25 : 0.45));
    if (g.chapter >= 1 && !g.purseActive) {
      g.purseActive = true;
      g.purseHp = 140 + g.chapter * 70;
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
      vx: 0, vy: 0, r: 26, hit: 0,
      cd: 1.6,
      born: g.t
    };
  }

  function tick(dt) {
    if (mode !== "play" || !G) return;
    var g = G;
    g.t += dt;

    /* --- player movement ------------------------------------------------- */
    var p = g.player;
    var mx = 0, my = 0;
    if (keys["w"] || keys["arrowup"]) my -= 1;
    if (keys["s"] || keys["arrowdown"]) my += 1;
    if (keys["a"] || keys["arrowleft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"]) mx += 1;

    var stick = stickVector();
    if (stick.mag > 0) { mx = stick.x; my = stick.y; }

    if (mx || my) {
      var l = Math.hypot(mx, my) || 1;
      var spd = 250;
      var run = l > 0.72 ? 1.34 : 1;     // full tilt sprints and makes more noise
      p.vx = lerp(p.vx, (mx / l) * spd * run, 1 - Math.pow(0.001, dt));
      p.vy = lerp(p.vy, (my / l) * spd * run, 1 - Math.pow(0.001, dt));
      if (run > 1) addNoise(g, 0.9 * dt * 20);
    } else {
      p.vx *= Math.pow(0.002, dt);
      p.vy *= Math.pow(0.002, dt);
    }

    p.x = clamp(p.x + p.vx * dt, 40, DECK_W - 40);
    p.y = clamp(p.y + p.vy * dt, 40, DECK_H - 40);

    /* --- aiming ---------------------------------------------------------- */
    if (aimTouch) {
      p.aim = Math.atan2(aimTouch.y + g.cam.y - p.y, aimTouch.x + g.cam.x - p.x);
    } else if (mouse.seen) {
      p.aim = Math.atan2(mouse.y + g.cam.y - p.y, mouse.x + g.cam.x - p.x);
    }

    /* --- firing ---------------------------------------------------------- */
    g.fireCd = Math.max(0, g.fireCd - dt);
    if (aimTouch) tryFire(aimTouch.x, aimTouch.y);
    else if (keys[" "] && mouse.seen) tryFire(mouse.x, mouse.y);

    /* --- noise and attention --------------------------------------------- */
    g.noise = Math.max(0, g.noise - dt * 0.55);
    var heard = g.noise * (1 + g.chapter * 0.4);
    g.attention = clamp(g.attention + heard * dt * 0.5 - dt * 0.09, 0, 1);

    /* --- the pursuer ------------------------------------------------------ */
    if (!g.purseActive && g.attention > (g.chapter === 0 ? 0.78 : 0.68)) {
      g.purseActive = true;
      g.purseSpawned = (g.purseSpawned || 0) + 1;
      g.purseHp = 130 + g.chapter * 60;
      g.purse = makePursuer(g);
      g.tip = "SOMETHING HEARD YOU";
      g.tipT = 3.5;
      SFX.warn();
    }

    if (g.purseActive && g.purse) {
      var h = g.purse;
      var dx = g.player.x - h.x, dy = g.player.y - h.y;
      var d = Math.hypot(dx, dy) || 1;
      // Slower than a walking player: it is a pressure you can outrun and
      // shoot, not a guaranteed hit. Its threat is area denial.
      var hs = (g.chapter === 0 ? 58 : 66) + g.chapter * 8;
      h.vx = lerp(h.vx, (dx / d) * hs, 1 - Math.pow(0.05, dt));
      h.vy = lerp(h.vy, (dy / d) * hs, 1 - Math.pow(0.05, dt));
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.hit = Math.max(0, h.hit - dt * 4);
      h.cd -= dt;
      // no contact damage during the entry grace period
      if (g.t - h.born < 1.2) h.cd = Math.max(h.cd, 0.3);
      if (d < h.r + p.r + 4 && h.cd <= 0) {
        h.cd = 1.35;
        damagePlayer(g, 12, "pursuer");
        var ka = Math.atan2(dy, dx);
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

    if (g.boss) {
      var c = g.core;
      if (c && !c.taken) c.bob += dt;
    }

    /* --- shots ------------------------------------------------------------ */
    for (var i = g.shots.length - 1; i >= 0; i--) {
      var s = g.shots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      var gone = s.life <= 0 || s.x < 0 || s.y < 0 || s.x > DECK_W || s.y > DECK_H;
      if (!gone) {
        for (var j = 0; j < g.drones.length; j++) {
          var dr = g.drones[j];
          if (dist2(s.x, s.y, dr.x, dr.y) < (dr.r + 3) * (dr.r + 3)) {
            dr.hp -= s.dmg;
            dr.hit = 1;
            gone = true;
            SFX.hit();
            addParts(g, s.x, s.y, 3, "#ffce7a", 130);
            if (dr.hp <= 0) {
              addParts(g, dr.x, dr.y, 10, "#7fe8c0", 220);
              g.drones.splice(j, 1);
              g.kills++;
            }
            break;
          }
        }
        if (!gone && g.purseActive && g.purse) {
          var q = g.purse;
          if (dist2(s.x, s.y, q.x, q.y) < (q.r + 3) * (q.r + 3)) {
            g.purseHp -= s.dmg;
            q.hit = 1;
            gone = true;
            addParts(g, s.x, s.y, 4, "#ff8ba0", 160);
            if (g.purseHp <= 0) {
              g.purseActive = false;
              g.purse = null;
              g.attention = 0.2;
              g.tip = "IT BROKE. IT WILL BE BACK.";
              g.tipT = 3.5;
              addParts(g, q.x, q.y, 26, "#ff8ba0", 300);
            }
          }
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
      if (!esGone && dist2(es.x, es.y, p.x, p.y) < (p.r + 5) * (p.r + 5)) {
        esGone = true;
        damagePlayer(g, es.dmg, "shot");
        addParts(g, es.x, es.y, 5, "#ff7a8a", 150);
      }
      if (esGone) g.eshots.splice(ei, 1);
    }

    /* --- drones ----------------------------------------------------------- */
    for (var k = 0; k < g.drones.length; k++) {
      var e = g.drones[k];
      var ex = g.player.x - e.x, ey = g.player.y - e.y;
      var ed = Math.hypot(ex, ey) || 1;
      // drift toward the player but with a slight orbit so it never walks a straight line
      var orbit = e.kind === "stalker" ? 0.3 : 0.14;
      var tx = ex / ed + (-ey / ed) * orbit;
      var ty = ey / ed + (ex / ed) * orbit;
      var tl = Math.hypot(tx, ty) || 1;
      e.vx = lerp(e.vx, (tx / tl) * e.spd, 1 - Math.pow(0.1, dt));
      e.vy = lerp(e.vy, (ty / tl) * e.spd, 1 - Math.pow(0.1, dt));
      e.x = clamp(e.x + e.vx * dt, 20, DECK_W - 20);
      e.y = clamp(e.y + e.vy * dt, 20, DECK_H - 20);
      e.hit = Math.max(0, e.hit - dt * 4);
      e.cd -= dt;

      // Ranged attack. A pure melee chaser is free target practice: the player
      // out-ranges it and shoots it down before it ever lands a hit. Firing at
      // range is what makes a deck a fight instead of a chore.
      e.fireCd = (e.fireCd === undefined ? rnd(0.5, 1.6) : e.fireCd) - dt;
      if (ed < 460 && e.fireCd <= 0) {
        e.fireCd = Math.max(1.0, rnd(1.35, 2.3) - g.chapter * 0.12);
        var ea = Math.atan2(ey, ex) + rnd(-0.09, 0.09);
        if (g.eshots.length < 22) {
          g.eshots.push({
            x: e.x, y: e.y,
            vx: Math.cos(ea) * 330, vy: Math.sin(ea) * 330,
            life: 2.2, dmg: 10 + g.chapter * 3
          });
        }
      }

      if (ed < e.r + p.r && e.cd <= 0) {
        e.cd = 0.85;
        damagePlayer(g, e.dmg, e.kind);
        var a2 = Math.atan2(ey, ex);
        p.vx -= Math.cos(a2) * 240;
        p.vy -= Math.sin(a2) * 240;
      }
    }

    /* --- cargo pickup ------------------------------------------------------ */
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
          if (g.cargo >= g.cargoCap) openExit(g);
        } else if (g.tipT <= 0) {
          g.tip = "CARGO HOLD FULL — BANK AT THE GATE";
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
        if (g.hull >= g.hullMax) continue;      // leave it on the deck for later
        kit.taken = true;
        g.hull = Math.min(g.hullMax, g.hull + kit.heal);
        SFX.grab();
        addParts(g, kit.x, kit.y, 10, "#7fe8c0", 170);
        g.tip = "HULL PATCHED";
        g.tipT = 1.6;
      }
    }

    /* The gate opens the moment the hold is full, whatever filled it. Guarding
     * here as well as at the pickup means no future cargo source can leave the
     * player stranded in a deck with no way out. */
    if (g.cargo >= g.cargoCap) openExit(g);

    /* --- the deck pushes back ------------------------------------------------ */
    // A deck emptied in the first ten seconds is not a threat. Pressure keeps a
    // floor of enemies alive, rising while the exit is open.
    g.spawnCd = (g.spawnCd === undefined ? 2.5 : g.spawnCd) - dt;
    if (g.spawnCd <= 0) {
      var floorCount = (g.chapter === 0 ? 4 : 5) + (g.exitOpen ? 2 : 0);
      if (g.drones.length < floorCount) {
        spawnDrone(g);
        g.spawnCd = 1.1;
      } else {
        g.spawnCd = 0.8;
      }
    }

    /* --- the core (chapter III) -------------------------------------------- */
    if (g.boss && g.core && !g.core.taken) {
      var cc = g.core;
      if (dist2(p.x, p.y, cc.x, cc.y) < (cc.r + p.r + 8) * (cc.r + p.r + 8)) {
        cc.taken = true;
        g.cargo = g.cargoCap;
        openExit(g);
        g.tip = "CORE RECOVERED — GET OUT NOW";
        g.tipT = 4;
        SFX.bank();
      }
    }

    /* --- gate -------------------------------------------------------------- */
    if (g.exitOpen && dist2(p.x, p.y, g.gate.x, g.gate.y) < 90 * 90) {
      g.won = true;
      endRun(true);
      return;
    }

    /* --- particles / fx ----------------------------------------------------- */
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

    /* --- camera ------------------------------------------------------------ */
    var targetX = p.x - W / 2;
    var targetY = p.y - H / 2;
    targetX = clamp(targetX, 0, Math.max(0, DECK_W - W));
    targetY = clamp(targetY, 0, Math.max(0, DECK_H - H));
    g.cam.x = lerp(g.cam.x, targetX, 1 - Math.pow(0.0001, dt));
    g.cam.y = lerp(g.cam.y, targetY, 1 - Math.pow(0.0001, dt));
  }

  /* =============================== render ================================= */

  function drawGrid(g) {
    var step = 110;
    var ox = -(g.cam.x % step), oy = -(g.cam.y % step);
    cx.strokeStyle = "rgba(90,160,200,.075)";
    cx.lineWidth = 1;
    cx.beginPath();
    for (var x = ox; x < W; x += step) { cx.moveTo(x, 0); cx.lineTo(x, H); }
    for (var y = oy; y < H; y += step) { cx.moveTo(0, y); cx.lineTo(W, y); }
    cx.stroke();
  }

  function drawGate(g) {
    var sxp = g.gate.x - g.cam.x, syp = g.gate.y - g.cam.y;
    cx.save();
    cx.translate(sxp, syp);
    var col = g.exitOpen ? "#7fe8c0" : "#2a4250";
    cx.strokeStyle = col;
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(0, 0, 62, 0, TAU);
    cx.stroke();
    cx.globalAlpha = g.exitOpen ? 0.35 + Math.sin(now * 4) * 0.15 : 0.16;
    cx.fillStyle = col;
    cx.beginPath(); cx.arc(0, 0, 56, 0, TAU); cx.fill();
    cx.globalAlpha = 1;
    cx.fillStyle = col;
    cx.font = "700 11px system-ui, sans-serif";
    cx.textAlign = "center";
    cx.fillText(g.exitOpen ? "GATE OPEN" : "GATE", 0, 4);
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
      cx.fillStyle = "#9fe4ff";
      cx.globalAlpha = 0.18;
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

  function drawCore(g) {
    if (!g.boss || !g.core || g.core.taken) return;
    var c = g.core;
    var sx = c.x - g.cam.x, sy = c.y - g.cam.y;
    cx.save();
    cx.translate(sx, sy);
    var pulse = 1 + Math.sin(c.bob * 3) * 0.08;
    cx.globalAlpha = 0.2;
    cx.fillStyle = "#ff9f6a";
    cx.beginPath(); cx.arc(0, 0, 70 * pulse, 0, TAU); cx.fill();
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

  function drawDrones(g) {
    for (var i = 0; i < g.drones.length; i++) {
      var d = g.drones[i];
      var sx = d.x - g.cam.x, sy = d.y - g.cam.y;
      if (sx < -80 || sy < -80 || sx > W + 80 || sy > H + 80) continue;
      cx.save();
      cx.translate(sx, sy);
      cx.rotate(Math.atan2(d.vy, d.vx));
      cx.fillStyle = d.hit > 0 ? "#ffffff" : (d.kind === "stalker" ? "#b48bff" : "#ff7a8a");
      cx.beginPath();
      cx.moveTo(d.r, 0);
      cx.lineTo(-d.r * 0.7, d.r * 0.78);
      cx.lineTo(-d.r * 0.35, 0);
      cx.lineTo(-d.r * 0.7, -d.r * 0.78);
      cx.closePath(); cx.fill();
      cx.restore();

      if (d.hp < d.hpMax) {
        cx.fillStyle = "rgba(0,0,0,.55)";
        cx.fillRect(sx - 16, sy - d.r - 11, 32, 3);
        cx.fillStyle = "#ff7a8a";
        cx.fillRect(sx - 16, sy - d.r - 11, 32 * (d.hp / d.hpMax), 3);
      }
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
      cx.arc(0, 0, (18 + i * 10) * pump, now * (i % 2 ? -1.4 : 1.9) + i, now * (i % 2 ? -1.4 : 1.9) + i + 4.1);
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

    // barrel
    cx.fillStyle = "#7f98a8";
    cx.fillRect(6, -3, 22, 6);

    // body
    cx.fillStyle = "#eaf6ff";
    cx.beginPath(); cx.arc(0, 0, p.r, 0, TAU); cx.fill();
    cx.fillStyle = "#6fe4ff";
    cx.beginPath(); cx.arc(2, 0, p.r * 0.55, 0, TAU); cx.fill();

    // direction notch
    cx.fillStyle = "#05080d";
    cx.beginPath();
    cx.moveTo(p.r + 7, 0); cx.lineTo(p.r - 2, 5); cx.lineTo(p.r - 2, -5);
    cx.closePath(); cx.fill();
    cx.restore();
  }

  function drawShots(g) {
    cx.strokeStyle = "#ffe9a8";
    cx.lineWidth = 2;
    cx.beginPath();
    for (var i = 0; i < g.shots.length; i++) {
      var s = g.shots[i];
      cx.moveTo(s.x - g.cam.x, s.y - g.cam.y);
      cx.lineTo(s.x - g.cam.x - s.vx * 0.014, s.y - g.cam.y - s.vy * 0.014);
    }
    cx.stroke();
  }

  function drawEnemyShots(g) {
    cx.fillStyle = "#ff7a8a";
    for (var i = 0; i < g.eshots.length; i++) {
      var s = g.eshots[i];
      cx.beginPath();
      cx.arc(s.x - g.cam.x, s.y - g.cam.y, 4, 0, TAU);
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

  function drawHUD(g) {
    var pad = 14;
    var top = pad + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 0);

    // hull
    cx.fillStyle = "rgba(8,14,20,.7)";
    cx.fillRect(pad, top, 168, 44);
    cx.fillStyle = "#5a7182";
    cx.font = "700 9px system-ui, sans-serif";
    cx.textAlign = "left";
    cx.fillText("HULL", pad + 10, top + 14);
    var hpw = 148 * clamp(g.hull / g.hullMax, 0, 1);
    cx.fillStyle = "#1d2c38";
    cx.fillRect(pad + 10, top + 21, 148, 8);
    cx.fillStyle = g.hull > 50 ? "#7fe8c0" : g.hull > 25 ? "#ffcf6a" : "#ff6a7a";
    cx.fillRect(pad + 10, top + 21, hpw, 8);
    cx.fillStyle = "#8fa6b8";
    cx.font = "700 10px system-ui, sans-serif";
    cx.fillText("AMMO " + g.ammo, pad + 10, top + 40);

    // cargo
    var cw = 168;
    var cxx = W - pad - cw;
    cx.fillStyle = "rgba(8,14,20,.7)";
    cx.fillRect(cxx, top, cw, 44);
    cx.fillStyle = "#5a7182";
    cx.fillText("CARGO", cxx + 10, top + 14);
    for (var i = 0; i < g.cargoCap; i++) {
      var filled = i < g.cargo;
      cx.fillStyle = filled ? "#9fe4ff" : "#1d2c38";
      cx.beginPath();
      cx.arc(cxx + 20 + i * 22, top + 30, 7, 0, TAU);
      cx.fill();
    }

    // attention meter — the core tension readout
    var aw = 120, ax = W / 2 - aw / 2;
    cx.fillStyle = "rgba(8,14,20,.7)";
    cx.fillRect(ax - 8, top, aw + 16, 30);
    cx.fillStyle = "#1d2c38";
    cx.fillRect(ax, top + 17, aw, 5);
    var att = clamp(g.attention, 0, 1);
    cx.fillStyle = att > 0.7 ? "#ff4d6a" : att > 0.4 ? "#ffb454" : "#6fe4ff";
    cx.fillRect(ax, top + 17, aw * att, 5);
    cx.fillStyle = "#5a7182";
    cx.font = "700 9px system-ui, sans-serif";
    cx.textAlign = "center";
    cx.fillText("ATTENTION", W / 2, top + 12);

    // banked this run
    cx.textAlign = "left";
    cx.fillStyle = "#8fa6b8";
    cx.font = "700 11px system-ui, sans-serif";
    cx.fillText("BANKED " + fmt(g.carried), pad, top + 62);

    // tip
    if (g.tipT > 0) {
      cx.globalAlpha = clamp(g.tipT, 0, 1);
      cx.textAlign = "center";
      cx.fillStyle = "#ffe0b0";
      cx.font = "800 13px system-ui, sans-serif";
      cx.fillText(g.tip, W / 2, H - 44);
      cx.globalAlpha = 1;
    }

    // off-screen gate arrow
    if (!g.exitOpen) {
      var gx = g.gate.x - g.cam.x, gy = g.gate.y - g.cam.y;
      if (gx < 0 || gy < 0 || gx > W || gy > H) {
        var ang = Math.atan2(gy - H / 2, gx - W / 2);
        cx.save();
        cx.translate(W / 2 + Math.cos(ang) * Math.min(W, H) * 0.36,
                    H / 2 + Math.sin(ang) * Math.min(W, H) * 0.36);
        cx.rotate(ang);
        cx.fillStyle = "rgba(127,232,192,.55)";
        cx.beginPath();
        cx.moveTo(9, 0); cx.lineTo(-6, 6); cx.lineTo(-6, -6);
        cx.closePath(); cx.fill();
        cx.restore();
      }
    }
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

    // deck floor
    cx.fillStyle = "#070d14";
    cx.fillRect(-g.cam.x, -g.cam.y, DECK_W, DECK_H);

    drawGrid(g);
    var edge = cx.createLinearGradient(0, 0, 0, H);
    edge.addColorStop(0, "rgba(111,228,255,.05)");
    edge.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = edge;
    cx.fillRect(0, 0, W, H);

    drawGate(g);
    drawLoot(g);
    drawKits(g);
    drawCore(g);
    drawShots(g);
    drawEnemyShots(g);
    drawDrones(g);
    drawPurse(g);
    drawParts(g);
    drawPlayer(g);
    cx.restore();

    drawSticks();

    if (g.hurtFlash > 0) {
      cx.fillStyle = "rgba(255,60,80," + (g.hurtFlash * 0.22) + ")";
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
  }

  function hideUI() {
    ui.classList.add("live");
    ui.innerHTML = "";
    if (pauseBtn) pauseBtn.classList.add("on");
  }

  /* Portrait is guidance, never a blocker (LESSONS §2.5). A phone in portrait
   * still plays; the hint just says the deck reads better sideways. */
  function checkRotate() {
    if (!rotEl) return;
    var portrait = H > W && W < 620;
    rotEl.classList.toggle("show", portrait && mode === "play");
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

  function howtoHTML() {
    var touchy = ("ontouchstart" in window) ||
      (navigator && navigator.maxTouchPoints > 0);
    if (touchy) {
      return "<b>Left thumb</b> walks &middot; <b>right thumb</b> aims and fires<br>" +
        "<b>Goal:</b> grab cargo, then reach the gate. Noise draws attention.";
    }
    return "<b>Move:</b> WASD or arrow keys &middot; <b>Aim:</b> mouse &middot; <b>Fire:</b> click or space<br>" +
      "<b>Goal:</b> grab cargo, then reach the gate. Noise draws attention.";
  }

  function statHTML(label, value) {
    return '<div class="stat"><b>' + value + '</b><span>' + label + "</span></div>";
  }

  /* ---- title ---- */

  function titleScreen() {
    mode = "menu";
    var ch = CHAPTERS[S.chapter];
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
        '<div class="howto">' + howtoHTML() + "</div>" +
        '<div class="stats">' +
          statHTML("total cargo", fmt(S.totalCargo)) +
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
      S.mute = !S.mute;
      save();
      titleScreen();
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
    audio();

    var key = chapter === 0 ? "open" : chapter === 2 ? "3_open" : "2_open";
    if (!S.seen["beat_" + key]) {
      S.seen["beat_" + key] = 1;
      save();
      showIntro(key);
    } else {
      G.tip = CHAPTERS[chapter].goal;
      G.tipT = 4;
    }
  }

  function showIntro(key) {
    mode = "chapter";
    var lines = beatLines(key);
    showUI(
      '<div class="panel">' +
        '<div class="kicker">Comms</div>' +
        logHTML(lines) +
        '<button class="btn" id="b-go">Dive</button>' +
      "</div>"
    );
    document.getElementById("b-go").addEventListener("click", function () {
      mode = "play";
      hideUI();
      G.tip = CHAPTERS[G.chapter].goal;
      G.tipT = 5;
    });
  }

  function startRun() {
    S.runs++;
    save();
    beginDeck(S.chapter);
  }

  /* ---- run end ---- */

  function endRun(won) {
    if (!G) return;
    var g = G;
    var chapter = g.chapter;

    // banked value: cargo recovered, worth more the deeper you are
    var banked = won ? g.cargo * (100 + chapter * 120) : Math.floor(g.cargo * 50);
    g.carried = banked;

    S.totalCargo += banked;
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
      ? (chapter === 2 ? "3_won" : chapter === 1 ? "2_won" : (g.hull > 40 ? "1_clear" : "1_broke"))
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
          statHTML("cargo", g.cargo + "/" + g.cargoCap) +
          statHTML("total", fmt(S.totalCargo)) +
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

    document.getElementById("b-again").addEventListener("click", function () {
      startRun();
    });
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
  NS.reload = function () { location.reload(); };

  /* Probes for the test suite. These are how jsdom inspects a closure. */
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
        ammo: G ? G.ammo : null
      };
    },
    tick: function (sec) {
      var steps = Math.max(1, Math.round(sec / 0.016));
      for (var i = 0; i < steps; i++) tick(0.016);
      return NS.probe.info();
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
    shootWorld: function (wx, wy) {
      if (!G) return false;
      return fireAngle(Math.atan2(wy - G.player.y, wx - G.player.x));
    },
    addAmmo: function (n) { if (G) G.ammo += n; },
    enemyShots: function () { return G ? G.eshots.length : 0; },
    drones: function () {
      return G ? G.drones.map(function (d) {
        return { x: d.x, y: d.y, hp: d.hp, kind: d.kind };
      }) : [];
    },
    hurt: function (n) { if (G) damagePlayer(G, n, "test"); },
    damageLog: function () { return damageLog.slice(); },
    clearDamageLog: function () { damageLog.length = 0; },
    kits: function () {
      return G ? G.kits.map(function (k) { return { x: k.x, y: k.y, taken: k.taken }; }) : [];
    },
    endRun: function (won) { endRun(!!won); },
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
    window.addEventListener("resize", checkRotate);
    window.addEventListener("orientationchange", function () { setTimeout(checkRotate, 120); });

    titleScreen();
    requestAnimationFrame(frame);
  }

  try {
    boot();
  } catch (e) {
    showError("boot", e);
  }
})();
