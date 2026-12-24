// Minimal, zero-dependency static file server for the production build.
// Serves dist/ exactly like any real host would — no dev-server machinery.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT || 4321);
// The build's pages and assets are addressed under this path (astro.config base).
const BASE = "/ai-agents-skillmark";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    let pathname = decodeURIComponent(url.pathname);

    if (pathname === "/") {
      return send(res, 302, "", { Location: `${BASE}/` });
    }
    if (pathname === BASE || pathname.startsWith(`${BASE}/`)) {
      pathname = pathname.slice(BASE.length) || "/";
    }

    // Directory → index.html
    if (pathname.endsWith("/")) pathname += "index.html";

    let filePath = path.join(DIST, pathname);

    // Prevent path traversal
    if (!filePath.startsWith(DIST)) {
      return send(res, 403, "Forbidden");
    }

    // Directory without trailing slash → serve its index.html (e.g. /skills → /skills/index.html)
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      const indexFile = path.join(filePath, "index.html");
      if (fs.existsSync(indexFile)) {
        filePath = indexFile;
      }
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // SPA-style fallback: unknown route → 404 page
      const notFound = path.join(DIST, "404.html");
      if (fs.existsSync(notFound)) {
        return send(res, 404, fs.readFileSync(notFound), {
          "Content-Type": "text/html; charset=utf-8",
        });
      }
      return send(res, 404, "Not found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const body = fs.readFileSync(filePath);

    // Never let the preview cache stale HTML
    const cache = ext === ".html" ? "no-cache" : "max-age=3600";
    send(res, 200, body, {
      "Content-Type": type,
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
    });
  } catch (err) {
    send(res, 500, "Server error: " + err.message);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Agent Skillmark static server → http://0.0.0.0:${PORT}/ (serving dist/)`);
});
