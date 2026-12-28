// Pixel-art look for the daily game: draws our own animated players, ball and field (see sprites.mjs, RETRO.md).
// Only the drawing changes. Plays, timing and scoring are untouched.
import { sprites } from "./sprites.mjs";
import { bodies, bodyHelpers } from "./bodies.mjs";
import { carryPoses } from "./carry.mjs";
import { hits, hitPoses, hitHelpers } from "./hits.mjs";
import { tackles, tackleBook, tackleHelpers } from "./tackles.mjs";

export const RETRO = {
  size: 0.18,      // size of one art pixel, in yards of field (bigger = larger players)
  field: 2,        // size of the field's pixels on screen (1 = sharp field)
  sprint: 5,       // yards per second at which the run animation reaches full speed
  hideOthers: true // hide Primetime, 1v1 and Keys from the menus
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addRetro(js, cfg = RETRO) {
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`retro: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => {
    const m = find(what, src);
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };

  // Names used by today's version of the site.
  const [, ground, proj, ctx, dpr] = find("ground transform",
    `function (${N})\\(e,t\\)\\{const n=(${N})\\(e,t\\),s=\\2\\(e\\+1,t\\),r=\\2\\(e,t\\+1\\);return (${N})\\.setTransform\\((${N})\\*`);
  const [, G, STY, TINT, NAVY] = find("player colours",
    `w=(${N})\\.sty\\|\\|(${N})\\[0\\],M=(${N})\\(e,t\\),S=M\\|\\|\\(d\\?w\\.jer:(${N})\\)`);
  const g = esc(G);
  const [, duel] = find("ball", `if\\((${N})&&${g}\\.phase==="flight"&&\\(s\\|\\|t\\[0\\]<8`);

  // Players. Every name used by the code that follows is read from the site, never assumed.
  edit("player", `${esc(ground)}\\((${N})\\+\\.22,(${N})-\\.14\\)&&\\([\\s\\S]{200,3600}?if\\((${N})\\.hats&&${N}\\((${N}),(${N}),(${N})\\),(?=(?:e\\.k!=="ol"&&e\\.lab!=="DL"&&)?${N}\\.push\\(\\{id:e\\.k==="rb"\\?"R":e\\.id,b:\\[\\4-(${N})/2,\\5-\\6,\\4\\+\\7/2,(${N})\\[1\\]\\]\\}\\),(${N})&&)`,
    ([, x, y, hats, mid, top, size, wide, foot, tint]) =>
      `const ${foot}=${proj}(${x},${y},.1),${tint}=${TINT}(e,t),[${mid},${wide},${top},${size}]=__rbPlayer(e,t,${foot},${tint},!!${hats}.hats,${x},${y});if(`);
  // Name tags near the pile go away once he is down, or they would cover the tackle (hits.mjs).
  edit("name tags", `${g}\\.phase==="done"(\\)return;const ${N}=\\["pre","motion","intro"\\]\\.includes)`, (m) => `${G}.phase==="done"||__hiHush(e)${m[1]}`);
  // Ball.
  edit("ball", `function ${N}\\(\\)\\{const e=${g}\\.bp;if\\(!e\\|\\|!e\\[3\\]\\)return;const t=${esc(proj)}\\(e\\[0\\],e\\[1\\],e\\[2\\]\\),`,
    (m) => m[0].replace("const t=", `if(!${duel})return __rbBall(e);const t=`));
  // The players stand taller than before, so the ball and its trail fly at hand height.
  const dots = new RegExp(`=${esc(proj)}\\((${N})\\[0\\],\\1\\[1\\],\\1\\[2\\]\\)(?=;if\\(${N}\\[3\\]<\\(${N}\\?3:1\\)\\)return)`, "g");
  if ([...js.matchAll(dots)].length !== 2) throw new Error("retro: ball trail not found");
  js = js.replace(dots, (_, a) => `=${proj}(${a}[0],${a}[1],${a}[2]+(${duel}?0:__rbLift))`);
  // Field.
  edit("field", `,${N}\\(\\);const n=performance\\.now\\(\\);(${N}\\(n\\)),(${N}\\(e,n\\));const s=${g}\\.phase==="replay"`,
    (m) => m[0].replace(`${m[1]},${m[2]}`, () => `${m[1]},${duel}||__rbField(),${m[2]}`));
  // After the whistle the ball carrier is drawn on top of the pile.
  edit("draw order", `c=f=>a&&${esc(TINT)}\\(f,e\\)\\?1:0`, (m) => m[0].replace(/0$/, `__rbTop(f)`));
  // The figures are taller than before, so messages sit higher.
  edit("message height", `(${N})(\\.txt==="Touchdown!"\\?)4\\.2(:${N}\\?2\\.82:)3\\)`, (m) => `${m[1]}${m[2]}(${duel}?4.2:5.2)${m[3]}${m[1]}.txt==="Hurdled him!"?6.8:5)`);
  edit("turf", `"#2b6d47":"#2f744c"`, () => `"#3a8a3c":"#439646"`);
  js = js.replaceAll(`"#245d3b"`, `"#2f7534"`).replace(`="#1b4c32"`, `="#24602c"`);

  const code = `
const __rb=(${sprites.toString()})(),__bd=(${bodies.toString()})(__rb,[${carryPoses.toString()}]),__rbCfg=${JSON.stringify(cfg)},__rbPics=new Map(),__rbSeen=new WeakMap(),__hi=${JSON.stringify(hits)},__hiPoses=${hitPoses.toString()},__tc=${JSON.stringify(tackles)},__tcBook=(${tackleBook.toString()})(__bd.kit);
${(helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "") + "\n" + bodyHelpers.toString().replace(/^function bodyHelpers\(\) \{\n|\n\}$/g, "") + "\n" + hitHelpers.toString().replace(/^function hitHelpers\(\) \{\n|\n\}$/g, "") + "\n" + tackleHelpers.toString().replace(/^function tackleHelpers\(\) \{\n|\n\}$/g, ""))
    .replaceAll("$game", () => G).replaceAll("$ctx", () => ctx).replaceAll("$dpr", () => dpr)
    .replaceAll("$proj", () => proj).replaceAll("$sty", () => STY).replaceAll("$navy", () => NAVY)}
`;
  const end = js.lastIndexOf("export{");
  if (end < 0) throw new Error("retro: end of script not found");
  return js.slice(0, end) + code + js.slice(end);
}

// Pasted into the game. $names are swapped for the game's own names.
/* eslint-disable */
function helpers() {
if (__rbCfg.hideOthers) {
  const s = document.createElement("style");
  s.textContent = '.gm.mesh,.gm.dz-home,.tg-pt,.pt-tease,.ptcard,.nx-t.pt,.nx-t.mesh,.nv-off,.mn-off,a[href="/?rt"],a[href="/?play=keys"],a[href="/?play=primetime"],.tg-more button:nth-of-type(3){display:none!important}';
  document.head.append(s);
}
function __rbShade(c, k) {
  const m = /^#(\w\w)(\w\w)(\w\w)$/.exec(c);
  return m ? "#" + m.slice(1).map((x) => Math.round(parseInt(x, 16) * k).toString(16).padStart(2, "0")).join("") : c;
}
const __rbInk = new Map();
function __rbRgb(c) {
  let v = __rbInk.get(c);
  if (!v) { const a = /^rgba?\(([^)]*)\)$/.exec(c)?.[1].split(",").map(Number), f = c.length === 4 ? c.replace(/\w/g, "$&$&") : c; __rbInk.set(c, v = a ? [a[0], a[1], a[2], Math.round((a[3] ?? 1) * 255)] : [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16)).concat(255)); }
  return v;
}
function __rbPic(key, w, h, make, pal) {
  let c = __rbPics.get(key);
  if (!c) {
    if (__rbPics.size > 4000) { let i = 0; for (const k of __rbPics.keys()) { __rbPics.delete(k); if (++i > 600) break; } }   // the oldest go first
    c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    const art = make(); c.hand = art.hand;
    // All pixels in one go: much quicker than a rectangle each.
    const pix = x.createImageData(w, h), d = pix.data;
    for (let i = 0; i < art.length; i++) if (art[i]) { const c = __rbRgb(pal[art[i]] || "#ff00ff"); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = c[3]; }
    x.putImageData(pix, 0, 0);
    __rbPics.set(key, c);
  }
  return c;
}
// Art pixels always cover a whole number of screen pixels, so they stay square and crisp.
function __rbPx(scale, was) {
  const want = scale * __rbCfg.size * $dpr, r = Math.max(1, Math.round(want));
  return (was && Math.abs(want - was) < .65 ? was : r);
}
function __rbBlit(pic, x, y, px, ax, ay, flip) {
  $ctx.save();
  $ctx.setTransform(flip ? -px : px, 0, 0, px, Math.round(x * $dpr) + (flip ? ax + 1 : -ax) * px, Math.round(y * $dpr) - ay * px);
  $ctx.imageSmoothingEnabled = false;
  $ctx.drawImage(pic, 0, 0);
  $ctx.restore();
}
function __rbShadow(x, y, px, w) {
  $ctx.save(); $ctx.setTransform(px, 0, 0, px, Math.round(x * $dpr), Math.round(y * $dpr));
  $ctx.fillStyle = "rgba(10,40,14,.45)";
  $ctx.fillRect(-w + 1, -1, 2 * w - 2, 1); $ctx.fillRect(-w, 0, 2 * w, 1); $ctx.fillRect(-w + 1, 1, 2 * w - 2, 1);
  $ctx.restore();
}
const __rbLift = 1.7;
function __rbTop(e) { const o = __hiTop(e); if (o != null) return o; if (typeof __dvTop === "function" && __dvTop(e)) return 2; const n = e.k === "qb" && __rbSeen.get(e)?.now; if (n?.p === "move" && n.n > 5 && n.n < 22) return 1; return $game.car === e && ["dead", "done"].includes($game.phase) ? 1 : 0; }
function __rbNow() { return $game.phase === "replay" ? $game.rt : $game.t; }

// Which animation is this player in, and which frame?
function __rbPose(e, P, s, T, wall) {
  const G = $game, ev = G.ev, live = G.phase === "live", pre = ["pre", "intro", "motion"].includes(G.phase) || (G.phase === "replay" && T < .03);
  const thrown = !!ev && ev.kind !== "sack", over = !pre && !live && G.phase !== "flight" && (G.phase !== "replay" || T >= (G.tA ?? 1e9));
  const line = e.k === "ol" || e.lab === "DL";
  const at = (p, t, hold = 1) => { const n = Math.floor(Math.max(0, t) * __rb.FPS[p]); return hold ? Math.min(__rb.FRAMES[p] - 1, n) : n % __rb.FRAMES[p]; };
  const run = (p = "run") => [p, Math.floor(s.ph) % 6];
  const loop = (p) => [p, (Math.floor(wall * __rb.FPS[p]) + s.id) % __rb.FRAMES[p]];
  const rest = over && G.phase !== "replay" && T >= (G.whistle ?? 1e9) - .02;
  if (rest && !s.rest) s.rest = wall; if (!rest) s.rest = 0;
  const since = s.rest ? wall - s.rest : 0, go = s.v > .7 && !s.rest;
  if (pre) return line && !(go && (e.adIn || e.xl)) ? ["three", 0] : go ? run() : e.k === "qb" ? ["ready", 0] : e.side === "def" ? loop("ready") : ["stand", 0];

  if (P.ru && typeof __ruPose === "function") { const p = __ruPose(e, P, s, T, wall, since, at, loop, run); if (p) return p; }   // a handoff (runs.mjs)
  else if (P.tk?.k && typeof __ruPose === "function" && (P.tk.k.spans.get(e) ?? []).some(([a, b]) => T >= a && T < b)) return loop("block");   // blocking for a passer who has tucked it
  else if (typeof __dvPose === "function") { const p = __dvPose(e, P, s, T, wall, since); if (p) return p; }            // dives and break-ups (dives.mjs)

  if (e.k === "qb") {
    if (G.qbDown) return ["fall", at("fall", T - (G.tA ?? T))];
    if (ev && ev.kind === "sack" && over) return ["fall", 1];
    const gone = P.sl?.t0 ?? (thrown ? ev.at ?? ev.tRel ?? G.thr?.t0 ?? G.tA : 1e9), hop = P.hop;
    if (hop && T >= hop[0] && T < Math.min(hop[1], gone)) return ["hitch", Math.min(3, Math.floor(4 * (T - hop[0]) / (hop[1] - hop[0])))];
    if (P.pkMove && T >= .3 && T < gone && s.v > 1.4) return [...run(), 1];   // moving in the pocket, ball in both hands
    const own = typeof __slPose === "function" && !G.qbDown ? __slPose(P, T) : null; // drag n drop throwing has its own poses
    if (own) return own;
    const rel = thrown ? ev.tRel ?? G.thr?.t0 ?? G.tA : 1e9;
    if (T >= rel) return T < rel + .45 ? ["throw", T < rel + .12 ? 0 : 1] : ["stand", 0];
    if (T < .22) return ["ready", 0];
    const x = P.hitch;
    if (x) return ["cock", Math.min(2, Math.floor(3 * (T - x.t0) / x.w))];
    return T < .5 ? run() : loop("aim");
  }

  const car = over && thrown ? G.car : null, catchAt = thrown ? (over ? G.tA : G.thr?.t1 ?? G.ball?.t1 ?? 1e9) : 1e9;
  const td = !!ev?.td, target = thrown && (ev.kind === "check" ? e.k === "rb" : P.recs[ev.ri] === e);
  const end = car?.run ? car.run.t1 : 1e9;
  if (e === car) {
    if (T >= end) {
      if (e.side === "def") return ["stand", 0];
      if (td) return ["td", Math.floor(wall * __rb.FPS.td) % 2];
      if (since > .9 && ev.yds >= (P.need ?? 1e9)) { const n = Math.floor((since - .9) * __rb.FPS.point); return ["point", n < 6 ? n : 2 + n % 2]; }
      if (since > .9) return ["stand", 0];
      return ["fall", at("fall", T - end + (s.rest ? since : 0))];
    }
    return T < catchAt + .12 && s.jump ? ["jump", 4] : run();
  }
  if (target && T > catchAt - .32 && T < catchAt + .1) {
    if (s.jumpFor !== ev) { s.jumpFor = ev; s.jump = s.v < 4 || ev.tc === "lob" || ev.kind === "pbu"; }   // decided once, or he would change his mind as he speeds up
    return s.jump ? ["jump", at("jump", T - catchAt + .32)] : run("reach");
  }
  if (ev?.pm === e && T > catchAt - .3 && T < catchAt + .3) return ["jump", at("jump", T - catchAt + .3)];

  // Tackles: the diver leaves his feet just before contact.
  const hit = (t) => T >= t - .22 && T < t + .9 ? ["dive", at("dive", T - t + .22)] : null;
  if (e.whiff && T + since >= e.whiff.t1 - .22 && T + since < e.whiff.up) return ["dive", at("dive", T + since - e.whiff.t1 + .22)];   // he gets up again after the whistle too
  if (e.pl && !td && over) { const d = hit(e.pl.t1); if (d) return since > .8 ? ["stand", 0] : d; }

  if (line && !over) return e.k !== "ol" && s.v > 3 ? run() : loop("block");
  if (go) return run();
  return e.side === "def" && !over ? loop("ready") : ["stand", 0];
}

function __rbPlayer(e, P, foot, tint, hat, x, y) {
  const G = $game, wall = performance.now() / 1e3, T = G.phase === "motion" || e.adIn || e.xl && G.phase === "pre" ? wall : __rbNow(), off = e.side === "off";
  let s = __rbSeen.get(e);
  if (!s) {
    const n = P.ents.indexOf(e), id = P.sn?.rcId?.[n] ?? n;   // after a flip somebody else may have his job
    __rbSeen.set(e, s = { id, x, y, T, ph: id * 1.7 % 6, v: 0, vx: 0, vy: 0 });
  }
  // Speed and direction, from how far he moved since the last frame.
  const dt = T - s.T;
  if (dt < -.01 || dt > .3 || G.phase !== s.phase && (G.phase === "motion" || s.phase === "motion")) { if (s.phase !== "motion" || G.phase !== "live") s.v = 0; s.x = x; s.y = y; s.T = T; s.jump = false; s.jumpFor = null; }   // snapped on the run: he keeps running
  else if (dt > .004) {
    const k = 1 - Math.exp(-dt / .07);
    s.vx += ((x - s.x) / dt - s.vx) * k; s.vy += ((y - s.y) / dt - s.vy) * k;
    s.v = Math.hypot(s.vx, s.vy); s.x = x; s.y = y; s.T = T;
  }
  s.phase = G.phase;
  if (["dead", "done"].includes(G.phase)) s.v *= Math.exp(-Math.min(.1, wall - (s.bw ?? wall)) / .16);   // play over: he pulls up instead of freezing in full stride
  if (dt > 0 && dt < .3 && G.phase !== "done") s.bp = ((s.bp ?? s.id * 2.3) + __bdStep(s, dt * s.v)) % 8;
  if (dt > 0 && dt < .3 && G.phase !== "done") s.ph = (s.ph + dt * __rb.FPS.run * Math.min(1, .35 + .65 * s.v / __rbCfg.sprint) + 6) % 6;

  const [pose, n, hold] = __rbPose(e, P, s, T, wall), line = e.k === "ol" || e.lab === "DL";
  const after = G.ev && G.ev.kind !== "sack" && !["live", "flight"].includes(G.phase) && T >= (G.tA ?? 1e9);
  const ball = (after && G.car === e && G.ev.kind !== "pbu" && (!P.ru || P.ru.pass || T >= P.ru.mesh) && pose !== "point" && !(pose === "td" && s.v <= 2 && !(typeof __caLine === "function" && __caLine(e, P, T)))) || !!hold || (e.k === "qb" && !!G.qbDown && !P.ru);

  const w = G.sty || $sty[0], skin = [["#c98a5b", "#a06a40"], ["#8d5a3a", "#6c4229"], ["#6b4128", "#4d2d1b"], ["#e0ad82", "#b98457"]][(s.id * 7 + (P.sn?.seed || 0)) % 4];
  const jer = off ? tint || w.jer : $navy, hel = off ? w.hel : "#24345a", num = off ? (tint ? "#ffffff" : w.ink || "#4b5550") : "#ffffff";
  const pants = off ? "#f1f2ec" : "#c9a54e", trim = off ? tint || (w.ink ? w.jer : "#9aa49d") : "#e5c062", sock = off ? tint || w.jer : "#16203a";
  const lab = e.k === "rec" ? P.jer[e.id] : e.k === "rb" ? "RB" : e.k === "qb" ? "QB" : !off && e.lab !== "DL" ? e.lab : "";
  const pal = {
    H: hel, h: __rbShade(hel, .8), S: trim, J: jer, j: __rbShade(jer, .78), N: num, P: pants, p: __rbShade(pants, .8), K: skin[0], k: skin[1],
    C: sock, c: __rbShade(sock, .78), B: "#17191d", M: "#a4abb4", E: "#121212", F: "#8a4a22", f: "#5f2f12", L: "#ffffff", o: "rgba(12,28,16,.8)", D: "#a9d38c", R: "#d42a2f", w: "#ffffff", Y: "#f2c230", T: "rgba(255,255,255,.5)", O: "rgba(8,24,12,.5)",
  };
  const pre = ["pre", "intro", "motion"].includes(G.phase) || (G.phase === "replay" && T < .03), over = !pre && !["live", "flight"].includes(G.phase) && (G.phase !== "replay" || T >= (G.tA ?? 1e9));
  const body = __bdPlay(e, P, s, T, wall, pose, n, hold, ball, pre, over); s.now = body;
  const hi = body.hi, at = __hiMove(e, P, s, T, wall); if (at) { x += at[0]; y += at[1]; foot = $proj(x, y, .1); }   // a tackle or a walk over: drawn a little way from where the game has him (hits.mjs)
  const star = G.mode === "vs" ? e.star ? 2 : 1 : 0, look = [+hat, star, lab, jer, hel, num, trim, sock, skin[0]].join();
  const big = line ? e.xl ? 2 : 1 : 0, pic = __rbPic(["bd", body.p, body.n, body.yaw, body.eyes, JSON.stringify(body.m), +(hi?.ball ?? ball), big, look].join(), __rb.W, __rb.HT, () => __bd.raster(body.p, body.n, body.yaw, body.eyes, { num: lab, hat, star: star > 1, back: star > 0, big, ball: hi?.ball ?? (e.k === "qb" || ball) }, body.m), pal);
  if (body.p === "throw" && body.n > 2 || body.p === "move" && body.n > 7 && body.n < 13) { s.hand = pic.hand; s.handAt = [x, y]; }
  s.palm = body.p === "basket" || body.p === "grab" && body.n < 2 || body.m.reach || body.p === "dive" ? pic.hand : null;
  const px = s.px = __rbPx($proj(x, y, 0)[2], s.px), u = px / $dpr, low = body.p === "down" || ["dive", "lay", "plunge", "floor"].includes(body.p) && body.n > 1 || !!hi?.low;
  __rbShadow(foot[0], foot[1], px, low ? 10 : 6);
  __rbBlit(pic, foot[0], foot[1], px, __rb.CX, __rb.FOOT, false);
  // A tackle: his arm round the runner is drawn over the runner too, and the bang where they meet (tackles.mjs).
  if (hi?.arm) (hi.H.arms ??= []).push([__rbPic(["arm", body.n, body.yaw, JSON.stringify(body.m), big, look].join(), __rb.W, __rb.HT, () => __bd.raster(body.p, body.n, body.yaw, body.eyes, { big }, { ...body.m, only: 1 }), pal), foot[0], foot[1], px]);
  if (hi?.run) { __tcOver(hi.run); __tcBang(hi.run, hi.x, foot, u); }
  if (typeof __caMark === "function") __caMark(e, P, T, foot, u, $ctx);
  if (hi && (hi.drop || hi.spike != null)) __hiBall(hi, [x, y]);
  // Middle, width, helmet height and size: the game places its name tags with these.
  return [foot[0], 12 * u, foot[1] - (low ? 5 : 16) * u, 4 * u];
}

function __rbBall(b) {
  const G = $game, T = __rbNow(), after = G.phase !== "flight" && T >= (G.tA ?? 1e9);
  if (G.qbDown || G.phase === "live" && T > .22 || (G.car && (G.phase !== "replay" || after))) return;
  if (G.phase === "replay" && !(G.ev && G.ev.kind !== "sack" && T >= (G.ev.at ?? G.ev.tRel ?? 0))) return;
  // A dropped ball falls the rest of the way to the grass.
  const drop = G.ev && G.ev.kind === "pbu" && after ? Math.min(1, (T - G.tA) / .7) : 0;
  const p = $proj(b[0], b[1], b[2] + __rbLift * (1 - drop)), g = $proj(b[0], b[1], 0);
  if (p[3] < 1) return;
  if (__bdInHand(T)) return;   // still in his hand
  for (const o of [__bdHand(T), __bdMeet(T)]) { p[0] += o[0]; p[1] += o[1]; }
  // A spiral: the nose points along the flight, over the top and down again, while the ball turns about its long axis.
  const px = __rbPx(p[2]), was = __rbBall.p, step = was ? [b[0] - was[0], b[1] - was[1], b[2] - was[2]] : [0, 0, 0], far = Math.hypot(...step), air = G.ball;
  if (far > .04 && far < 6 && T > __rbBall.t) __rbBall.v = step.map((q) => q / far);
  else if (__rbBall.of !== air && air?.to) { const f = air.from, x = air.to[0] - f[0], y = air.to[1] - f[1], l = Math.hypot(x, y) || 1; __rbBall.v = [x / l, y / l, .25]; }
  if (!was || far > .04) { __rbBall.p = [b[0], b[1], b[2]]; __rbBall.t = T; } __rbBall.of = air;
  const v = __rbBall.v ?? [0, 1, 0], A = $proj(b[0], b[1], b[2] + __rbLift), B = $proj(b[0] + v[0] * .3, b[1] + v[1] * .3, b[2] + v[2] * .3 + __rbLift), C = $proj(b[0] + .3, b[1], b[2] + __rbLift);
  const long = Math.hypot(B[0] - A[0], B[1] - A[1]) / (Math.hypot(C[0] - A[0], C[1] - A[1]) || 1), len = long > .85 ? 2 : long > .5 ? 1 : 0;
  // Knocked down, it tumbles end over end instead.
  const nose = Math.atan2(B[1] - A[1], B[0] - A[0]) + (drop ? drop * 9 : 0), dir = ((Math.round(nose / (Math.PI / 16)) % 32) + 32) % 32;
  const turns = G.P?.sl?.sl?.bullet || G.ev?.tc === "bullet" ? 7 : 5.5, spin = drop ? 0 : Math.floor(((T * turns) % 1 + 1) % 1 * __rb.SPIN);
  const pic = __rbPic("ball" + dir + "." + spin + "." + len, __rb.BALL, __rb.BALL, () => __rb.rasterBall(dir, spin, len), { F: "#9a5428", f: "#6b3514", l: "#b9703c", L: "#ffffff", o: "rgba(12,28,16,.85)" });
  // In the air: a dark spot right below the ball and a thin dotted line up to it show where it is and how high.
  if (G.phase === "flight" || G.phase === "replay" && !after) {
    const gx = __rbPx(g[2]); __rbShadow(g[0], g[1], gx, 4); __rbShadow(g[0], g[1], gx, 3);
    const u = Math.max(1.5, gx / $dpr * .6); $ctx.save(); $ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let y = g[1] - u * 3; y > p[1] + 5 * px / $dpr; y -= u * 4) $ctx.fillRect(g[0] - u / 2, y - u, u, u * 2);
    $ctx.restore();
  } else __rbShadow(g[0], g[1], px, 3);
  __rbBlit(pic, p[0], p[1], px, 7, 7);
}

// Redraw the finished field in big square pixels.
let __rbLow = null;
function __rbField() {
  const c = $ctx.canvas, small = c && c.width / $dpr < 600 ? .67 : 1; // finer on phones, so yard numbers stay readable
  const k = Math.round(__rbCfg.field * $dpr * small);
  if (k < 2 || !c || !c.width) return;
  const w = Math.ceil(c.width / k), h = Math.ceil(c.height / k);
  __rbLow = __rbLow || document.createElement("canvas");
  if (__rbLow.width !== w || __rbLow.height !== h) { __rbLow.width = w; __rbLow.height = h; }
  const x = __rbLow.getContext("2d");
  x.globalCompositeOperation = "copy";
  x.imageSmoothingEnabled = true;
  x.drawImage(c, 0, 0, w * k, h * k, 0, 0, w, h);
  $ctx.save(); $ctx.setTransform(1, 0, 0, 1, 0, 0); $ctx.imageSmoothingEnabled = false;
  $ctx.drawImage(__rbLow, 0, 0, w * k, h * k);
  $ctx.restore();
}
}
