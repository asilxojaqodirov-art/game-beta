// Zero-dependency static server for local play and the live preview.
//
//   node dev/serve.js 8080
//
// Binds 0.0.0.0 so the sandbox preview proxy can reach it, and sends no
// framing or origin restrictions (the preview embeds the page in an iframe).

"use strict";

var http = require("http");
var fs = require("fs");
var path = require("path");

var PORT = parseInt(process.argv[2] || "8080", 10);
var ROOT = path.join(__dirname, "..");

var TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function resolve(urlPath) {
  var clean = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  if (clean === "/" || clean === "") clean = "/game.html";
  var full = path.normalize(path.join(ROOT, clean));
  if (full.indexOf(ROOT) !== 0) return null; // path traversal
  return full;
}

var server = http.createServer(function (req, res) {
  var full = resolve(req.url || "/");

  if (!full) {
    res.writeHead(403, { "content-type": "text/plain" });
    return res.end("forbidden");
  }

  fs.stat(full, function (err, st) {
    if (err || !st.isFile()) {
      res.writeHead(404, { "content-type": "text/plain" });
      return res.end("not found: " + req.url);
    }

    var type = TYPES[path.extname(full).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "content-type": type,
      "content-length": st.size,
      "x-content-type-options": "nosniff",
      "cache-control": "no-store"
    });
    fs.createReadStream(full).pipe(res);
  });
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("serving " + ROOT + " on http://0.0.0.0:" + PORT);
  console.log("  /  ->  game.html (the built single file)");
});
