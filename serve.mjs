// Runs QB Dimes on your own computer for testing: node qbdimes/serve.mjs  (Node 18+)
// Loads the game's public files from qbdimes.io as needed and keeps them in memory only.
// Ads, analytics, score uploads and the online 1v1 server are switched off.
// Adds a throwing wind-up (hitch.mjs), pixel-art graphics (retro.mjs) and Player vs Computer with a weather switch (versus.mjs)
// "Retro Bowl style" throwing (dragthrow.mjs) moving in the pocket (pocket.mjs), diving catches and break-ups (dives.mjs), handoffs and audibles (runs.mjs), realistic movement (movement.mjs), clearer motion before the snap (motion.mjs), star players (stars.mjs), play action (fake.mjs), full screen (fullscreen.mjs), a minimal look (look.mjs) and its own name (brand.mjs, BRAND.md).
// Those files bring their own parts: more plays and screens (passbook.mjs), runs (runbook.mjs), man and zone eyes (eyes.mjs), blitzes, stunts and looks (fronts.mjs), the Macdonald defense (macdonald.mjs).
// Shows only those and the daily five-throw game.
// Run with HITCH=0, RETRO=0, VERSUS=0, DRAG=0, POCKET=0, DIVES=0, RUNS=0, MOVE=0, MOTION=0, STARS=0, FAKE=0, FULL=0, LOOK=0 and/or BRAND=0 to switch one off. Player vs Computer needs the wind-up; Retro Bowl style throwing needs all three; moving in the pocket needs that too; motion needs the graphics.
import http from "node:http";
import { addHitch } from "./hitch.mjs";
import { addRetro } from "./retro.mjs";
import { addVersus } from "./versus.mjs";
import { addDragThrow } from "./dragthrow.mjs";
import { addPocket } from "./pocket.mjs";
import { addDives } from "./dives.mjs";
import { addRuns } from "./runs.mjs";
import { addMovement } from "./movement.mjs";
import { addMotion } from "./motion.mjs";
import { addGrades } from "./grades.mjs";
import { addFake } from "./fake.mjs";
import { addStars } from "./stars.mjs";
import { addFullScreen } from "./fullscreen.mjs";
import { addLook } from "./look.mjs";
import { addBrand, brandPage } from "./brand.mjs";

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
    if (path === "/" && process.env.BRAND !== "0") body = brandPage(body);
  } else if (type.includes("javascript")) {
    body = body.toString().replace(/wss:\/\/[\w.-]+\.workers\.dev/g, `ws://localhost:${PORT}/offline`);
    if (/^\/assets\/index-/.test(path)) {
      for (const [name, on, add] of [["wind-up", process.env.HITCH, addHitch], ["pixel graphics", process.env.RETRO, addRetro], ["player vs computer", process.env.VERSUS, addVersus], ["Retro Bowl style throwing", process.env.DRAG, addDragThrow], ["moving in the pocket", process.env.POCKET, addPocket], ["dives and break-ups", process.env.DIVES, addDives], ["handoffs and audibles", process.env.RUNS, addRuns], ["realistic movement", process.env.MOVE, addMovement], ["clearer motion", process.env.MOTION, addMotion], ["finer grades", process.env.GRADES, addGrades], ["star players", process.env.STARS, addStars], ["play action", process.env.FAKE, addFake], ["full screen", process.env.FULL, addFullScreen], ["minimal look", process.env.LOOK, addLook], ["name", process.env.BRAND, addBrand]]) {
        if (on === "0") continue;
        try {
          body = add(body);
          console.log(`Added: ${name}`);
        } catch (e) {
          console.warn(`The site has changed, so the ${name} could not be added. The game runs without it. (${e.message})`);
        }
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
}).listen(PORT, "127.0.0.1", () => console.log(`${process.env.BRAND === "0" ? "QB Dimes" : "Hot Read"} is running at http://localhost:${PORT}`));
