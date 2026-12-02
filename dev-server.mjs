import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local if present (for local development only)
const envPath = path.join(__dirname, ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const API_ROUTES = {
  "/api/catalog": require("./api/catalog.js"),
  "/api/admin/overview": require("./api/admin/overview.js"),
  "/api/admin/catalog": require("./api/admin/catalog.js"),
  "/api/admin/quote": require("./api/admin/quote.js"),
  "/api/admin/orders": require("./api/admin/orders.js"),
};

const PORT = Number.parseInt(process.env.PORT || "3000", 10);

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = urlObj.pathname;

    if (API_ROUTES[pathname]) {
      await API_ROUTES[pathname](req, res);
      return;
    }

    // Block sensitive or internal paths
    if (
      pathname.startsWith("/api/") ||
      pathname.startsWith("/.env") ||
      pathname.startsWith("/.git") ||
      pathname.endsWith(".mjs")
    ) {
      res.statusCode = 404;
      res.end("Not Found");
      return;
    }

    const safePath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.resolve(__dirname, `.${safePath}`);
    if (!filePath.startsWith(__dirname) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.statusCode = 404;
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ success: false, error: err.message || "Internal server error" }));
  }
});

server.listen(PORT, () => {
  console.log(`MustyxStore local server running at http://localhost:${PORT}`);
  console.log(`- Storefront:     http://localhost:${PORT}/`);
  console.log(`- Admin Reseller: http://localhost:${PORT}/reseller.html`);
});
