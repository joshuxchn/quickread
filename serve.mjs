// Runs QB Dimes on your own computer for testing: node qbdimes/serve.mjs  (Node 18+)
// Loads the game's public files from qbdimes.io as needed and keeps them in memory only.
// Ads, analytics, score uploads and the online 1v1 server are switched off.
// Adds a throwing wind-up (see hitch.mjs). Run with HITCH=0 for the original game.
import http from "node:http";
import { addHitch } from "./hitch.mjs";

const SITE = "https://qbdimes.io";
const PORT = Number(process.env.PORT) || 5173;
const cache = new Map();

async function load(path) {
  if (cache.has(path)) return cache.get(path);
  const r = await fetch(SITE + path);
  const type = r.headers.get("content-type") || "application/octet-stream";
  let body = Buffer.from(await r.arrayBuffer());
  if (type.includes("text/html")) {
    body = body.toString()
      .replace(/<script[^>]*scriptwrapper\.com[^>]*><\/script>/g, "")
      .replace(/<script[^>]*src="\/ga\.js"[^>]*><\/script>/g, "");
  } else if (type.includes("javascript")) {
    body = body.toString().replace(/wss:\/\/[\w.-]+\.workers\.dev/g, `ws://localhost:${PORT}/offline`);
    if (process.env.HITCH !== "0" && /^\/assets\/index-/.test(path)) {
      try {
        body = addHitch(body);
        console.log("Throwing wind-up added");
      } catch (e) {
        console.warn(`The site has changed, so the wind-up could not be added. Running the original game. (${e.message})`);
      }
    }
  }
  const out = { status: r.status, type, body };
  if (r.ok) cache.set(path, out);
  return out;
}

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname.startsWith("/api/") || pathname === "/ga.js" || req.method !== "GET") {
    res.writeHead(503).end("switched off in the local copy");
    return;
  }
  try {
    const f = await load(pathname);
    res.writeHead(f.status, { "content-type": f.type, "cache-control": "no-store" }).end(f.body);
  } catch (e) {
    res.writeHead(502).end(`Could not load ${pathname}: ${e.message}`);
  }
}).listen(PORT, "127.0.0.1", () => console.log(`QB Dimes is running at http://localhost:${PORT}`));
