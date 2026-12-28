// Server local: phuc vu web tinh + proxy WeMap (/api/wemap-proxy) giong production.
// Chay: node tools/dev-server.mjs   (hoac bam Run/F5 trong VS Code)
// Token WeMap doc tu bien moi truong WEMAP_TOKEN hoac file .env.local (khong commit).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import proxyHandler from "../api/wemap-proxy.mjs";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.env.PORT || 8000);

// Nap .env.local neu co (chi WEMAP_TOKEN/PORT), khong ghi de bien moi truong san co.
const envFile = join(ROOT, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".gz": "application/gzip",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

async function handleProxy(req, res) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const request = new Request(`http://localhost:${PORT}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD"].includes(req.method) || body.length === 0 ? undefined : body,
  });
  const response = await proxyHandler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (req.method === "HEAD" || !response.body) return res.end();
  res.end(Buffer.from(await response.arrayBuffer()));
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname === "/api/wemap-proxy") return await handleProxy(req, res);

    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    const filePath = normalize(join(ROOT, pathname));
    if (!filePath.startsWith(ROOT + sep) && filePath !== ROOT) {
      res.writeHead(403); return res.end("Forbidden");
    }
    const info = await stat(filePath).catch(() => null);
    if (!info || !info.isFile()) { res.writeHead(404); return res.end("Not found: " + pathname); }
    const data = await readFile(filePath);
    res.writeHead(200, {
      "content-type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache",
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch (err) {
    res.writeHead(500); res.end("Server error: " + err.message);
  }
});

server.listen(PORT, () => {
  console.log(`Local: http://localhost:${PORT}`);
  console.log(process.env.WEMAP_TOKEN
    ? "WeMap proxy: da co WEMAP_TOKEN, ban do se tai duoc."
    : "WeMap proxy: CHUA co WEMAP_TOKEN - web van chay, ban do bi khoa. Tao file .env.local tu .env.example va dien token.");
});
