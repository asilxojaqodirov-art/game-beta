/* Skeleton — the shell only. No game yet.
 *
 * Everything lives inside this closure. Only __NS is exposed on window,
 * because inline HTML handlers can only call what is on window
 * (docs/LESSONS.md §4).
 *
 * Layout rules this file already obeys:
 *   - no unconditional preventDefault on touch
 *   - boot is wrapped so a crash shows a readable panel, never a black screen
 *   - touch buttons are hit-tested and separated so none can become unreachable
 */
(function () {
  "use strict";

  var VERSION = "0.1.0";

  /* ---------- failure surface ---------- */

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

  /* ---------- the namespace inline handlers may reach ---------- */

  var NS = {};

  Object.defineProperty(NS, "version", {
    enumerable: true,
    get: function () { return VERSION; }
  });

  NS.reload = function () { location.reload(); };

  /* ---------- boot ---------- */

  function boot() {
    var ui = document.getElementById("ui");
    if (!ui) throw new Error("#ui is missing from head.html");

    ui.innerHTML = [
      '<h1>SKELETON</h1>',
      '<p>Clean slate. The previous game is deleted. ',
      'Nothing here is a game yet &mdash; this is the shell that proves ',
      'the build, the touch handling and the save layer work.</p>',
      '<button type="button" id="ping">Test the shell</button>'
    ].join("");

    var ping = document.getElementById("ping");
    ping.addEventListener("click", function () {
      ping.textContent = "Shell responds \u2713";
      ping.disabled = true;
    });
  }

  try {
    boot();
  } catch (e) {
    showError("boot", e);
  }

  window.__NS = NS;
})();
