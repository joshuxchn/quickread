// "Tap a spot" throwing: tap or click a place on the field and the quarterback throws the ball there. You lead the receiver yourself.
// Pasted in by dragthrow.mjs, which has the ball, the wind-up, the catches and the rules on the run. Here is only what is different:
// the wanted landing place instead of a pull, the marks, the buttons and the words. Written up in CONTROLS.md.
export const spot = {
  slide: 14,           // a finger that moves farther than this (pixels) was not a tap
  twice: 300, near: 40, // a second press this soon (milliseconds) and this close (pixels) after the one that snapped the ball belongs to that one
  wind: .2,            // seconds the arm needs at the least. With a pull this happens while you pull
  still: .6,           // a second tap can move the target during this first part of the wind-up
  self: .8,            // a tap this close to himself (yards) is no throw
  off: [.95, .02],    // how far from the tap a throw with set feet can land: yards, plus this per yard of distance. A pull has the same error in your hand
  far: 40,             // how many yards downfield the picture is made for (others 30): you can only tap what you can see, and he can throw it about 48 past the line
  edge: .8,            // the line that shows how far he can reach comes up from this share of it
};

/* eslint-disable */
export function spotHelpers() {
let __spAt = null, __spSnap = null;   // the mouse over the field; the press that snapped the ball
function __spOn() { return __slOn === 2; }
function __spFar() { return __spOn() && __slActive() ? __sp.far : 30; }
function __spFit() { const P = $game.P; if (!P || $game.screen !== "game" || !["intro", "motion", "pre"].includes($game.phase)) return; $cam.far = Math.min(__spFar(), P.g + 11); $fit(); }
// The place on the grass under a point on the screen. Uses the picture as it was last drawn, so perspective, a moving camera and a shaking picture are all in it.
function __spGround(cx, cy) {
  const C = $ctx.canvas, r = C.getBoundingClientRect(), x = (cx - r.left) * C.width / $dpr / (r.width || 1), y = (cy - r.top) * C.height / $dpr / (r.height || 1);
  const at = (yd) => { const p = $proj(26.65, yd, 0); return p[3] < 1 ? 1e9 : p[1]; }; let lo = -30, hi = 130;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; at(m) > y ? lo = m : hi = m; }
  const a = $proj(26.65, hi, 0), b = $proj(27.65, hi, 0); return [26.65 + (x - a[0]) / (b[0] - a[0]), hi];
}
// The pull that would throw it this far, before his feet are counted. 100 is all he has.
function __spPull(P, a) {
  const q = P.qb.p, far = Math.hypot(a.to[0] - q[0], a.to[1] - q[1]), feet = __slFeet(P, a); let lo = 1, hi = __sl.max * feet;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; __slFly(m, a.bul).far < far ? lo = m : hi = m; }
  return hi / feet;
}
function __spDir(P, a) { const q = P.qb.p, x = a.to[0] - q[0], y = a.to[1] - q[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
// Where a throw at this place would come down: there, or as far as he can on that line. Everything his feet do is counted by the same functions as for a pull.
function __spReach(P, to, bul) {
  const a = { to, bul: !!bul }, q = P.qb.p, d = __spDir(P, a), far = Math.hypot(to[0] - q[0], to[1] - q[1]), most = __slFly(__sl.max * __slFeet(P, a), a.bul).far;
  return { a, d, far: Math.min(far, most), most, short: Math.max(0, far - most), at: far <= most ? to : [q[0] + d[0] * most, q[1] + d[1] * most] };
}
function __spCan(P) { const G = $game; return __spOn() && __slActive() && G.phase === "live" && !!P && !P.ru && !P.tk; }

// ---- throwing
function __spTap(to, bul) {
  const G = $game, P = G.P; if (!__spCan(P)) return;
  if (Math.hypot(to[0] - P.qb.p[0], to[1] - P.qb.p[1]) < __sp.self) return;
  const old = P.slWait; if (P.hitch && !(old && P.spTo && G.t < P.hitch.t0 + P.hitch.w * __sp.still)) return;   // the arm is already going
  const x = __spReach(P, to, bul); if (x.d[1] < -.17) { $say("Not backwards"); $draw(); return; }
  // Play fake: he shows the run first, then he throws. Until then the place can still be changed.
  if (P.pa && typeof __paTm === "function" && G.t < __paTm(P).ready) { P.spHold = { to, bul: !!bul }; P.paWait = null; $say("Faking, then the throw"); $draw(); return; }
  P.spHold = null; const was = P.hitch, look = P.pkS; P.slWait = P.hitch = null; P.spTo = x.at; P.spShort = x.short;
  __slAim = { ...x.a, on: 1, t: G.t }; __slRelease(); P.slCock = null;   // the arm starts from the bottom: nobody pulled it back
  // Moving the target keeps the wind-up he has begun, and gives him no more time to set his feet.
  const n = P.hitch, w = P.slWait; if (!was || !n || !w) return;
  n.w = was.ran ? was.w : Math.max(n.w, G.t + (typeof __bfPlant === "function" ? Math.max(.08, __bfPlant(P, G.t)) : .08) - was.t0); n.t0 = was.t0; w.at = n.t0 + n.w; if (n.k) P.hop = [n.t0, w.at];
  if (was.ran && look && P.pkS) Object.assign(P.pkS, { w: n.w, q: look.q, stop: look.stop });   // still the same throw, just another way
}
function __spTick(t) {
  const P = $game.P, w = P.spHold; if (!w || P.hitch) return;
  if (P.ru || P.tk) P.spHold = null; else if (t >= __paTm(P).ready) { P.spHold = null; __spTap(w.to, w.bul); }
}
// With his feet set the ball lands close to the tap, not on the inch. From the play's own seed.
function __spOff(P, far) {
  const luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 9.31 + Math.round($game.t * 60) * n) * 43758.5453) % 1, c = __sp.off;
  const r = (c[0] + c[1] * far) * Math.sqrt(-2 * Math.log(1 - .95 * luck(23.9))) * .8, a = luck(71.1) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)];
}
// Kept for the words after the play: where it came down next to the nearest man.
function __spAfter(P, to) {
  const e = $game.ev, r = P.mv?.rec; if (!e || !r) return;
  const x = to[0] - r.p[0], y = to[1] - r.p[1], l = Math.hypot(x, y) || 1, v = Math.hypot(...r.v), q = P.mv.q, m = Math.hypot(r.p[0] - q[0], r.p[1] - q[1]) || 1;
  const run = v > 2.5, u = run ? (x * r.v[0] + y * r.v[1]) / v / l : (x * (r.p[0] - q[0]) + y * (r.p[1] - q[1])) / m / l;
  e.sp = { way: Math.abs(u) < .6 ? "wide" : run ? (u < 0 ? "behind" : "ahead") : u < 0 ? "short" : "past", far: P.spShort || 0 };
}
function __spMiss(e, who, by) {
  const s = e.sp, on = e.across ? " Throwing across your body does that." : e.ran ? " Throwing on the run does that." : "";
  if (s.far > 1.5) return `That spot was too far for him, so it came down ${Math.round(s.far)} yards short of it`;
  if (e.by >= 12) return "Nobody was near that spot";
  return `You threw it ${s.way === "ahead" ? `${by} too far ahead of ${who}` : s.way === "wide" ? `${by} wide of ${who}` : s.way === "short" ? `${by} short of ${who}` : s.way === "past" ? `${by} past ${who}` : `${by} behind ${who}`}${on ? "." + on.slice(0, -1) : ""}`;
}

// ---- what you see
function __spCross(x, y, alpha) {
  const C = $ctx, p = $proj(x, y, 0); if (p[3] < 1) return;
  const pic = __rbPic("spmark", 7, 5, () => [..."#.....#..#.#.....#.....#.#..#.....#"].map((k) => k === "#" ? "W" : ""), { W: "#ffffff" });
  C.save(); C.globalAlpha = alpha; __rbBlit(pic, p[0], p[1], Math.max(Math.round(__rbPx(p[2]) * 1.5), 2), 3, 2); C.restore();
}
function __spDraw(P) {
  const G = $game, t = __rbNow(); if (!__spOn() && !P.spTo) return;
  const b = P.sl; if (P.spTo && (P.slWait && G.phase === "live" || b && t >= b.t0 && t < b.t1)) __spCross(P.spTo[0], P.spTo[1], .9);
  if (P.spHold && G.phase === "live") __spCross(...__spReach(P, P.spHold.to, P.spHold.bul).at, .9);
  if (!__spAt || !__spCan(P) || P.hitch || P.spHold) return;
  // Under the mouse: where it would land, and the end of his reach when you are near it.
  const to = __spGround(__spAt[0], __spAt[1]), x = __spReach(P, to, P.slB); if (x.d[1] < -.17 || Math.hypot(to[0] - P.qb.p[0], to[1] - P.qb.p[1]) < __sp.self) return;
  __slRing(x.at[0], x.at[1], P.slB ? .55 : .9, "#ffffff", .6);
  if (x.far > x.most * __sp.edge) {
    const C = $ctx, q = P.qb.p, a0 = Math.atan2(x.d[0], x.d[1]); C.save(); C.globalAlpha = .4; C.fillStyle = "#fff";
    for (let i = -14; i <= 14; i++) { const a = a0 + i * .018, d = [Math.sin(a), Math.cos(a)], m = $proj(q[0] + d[0] * x.most, q[1] + d[1] * x.most, 0); if (m[3] < 1) continue; const s = Math.max(2, __rbPx(m[2]) / $dpr); C.fillRect(m[0] - s / 2, m[1] - s / 2, s, s); }
    C.restore();
  }
}
// In front of the players: how far downfield, and which ball.
function __spAir(P) {
  if (!__spAt || !__spCan(P) || P.hitch || P.spHold) return;
  const x = __spReach(P, __spGround(__spAt[0], __spAt[1]), P.slB); if (x.d[1] >= -.17 && x.far >= __sp.self) __slYards(x.at[0], x.at[1], null, P.slB ? " bullet" : "");
}

// ---- buttons and help
function __spBar(J) {
  const G = $game, P = G.P; if (!__spCan(P)) return null;
  const ball = (b, n) => J.jsx("button", { type: "button", "aria-pressed": !!P.slB === b, disabled: !!P.hitch, onClick: (e) => { if (e.detail) e.currentTarget.blur(); if (!!P.slB !== b) __slFlip(); }, children: n }, n);
  return J.jsxs("div", { className: "sp-bar", children: [
    J.jsxs("div", { className: "sp-ball", role: "group", "aria-label": "Which ball", children: [ball(false, "Normal"), ball(true, "Bullet")] }, "ball"),
    J.jsx("button", { type: "button", className: "btn ghost sp-ck", disabled: !P.ck || !!P.hitch, onClick: (e) => { if (e.detail) e.currentTarget.blur(); P.spHold = null; $dump(); }, children: "Checkdown" }, "ck"),
  ] }, "spbar");
}
function __spHelp(touch) {
  return touch ? "Tap where you want the ball to land. Lead him: nobody is picked for you. For a bullet, press Bullet first."
    : `Click where you want the ball to land. Right click throws a bullet. C checks it down.${typeof __pkRun === "function" ? ` Move with WASD.${$game.mode === "vs" && typeof __ruTake === "function" ? " W runs past the line, E tucks the ball and runs." : ""}` : ""}`;
}

// ---- mouse and touch
{
  const css = document.createElement("style");
  css.textContent = "#root .sp-bar{display:flex;gap:8px;flex:1 1 auto;justify-content:center;align-items:stretch}#root .sp-ball{display:flex;flex:0 1 220px}#root .sp-ball button{flex:1 1 0;min-height:44px;padding:0 12px;border:0;font:inherit;font-size:14px;font-weight:600;cursor:pointer;background:rgba(128,128,128,.22);color:inherit}#root .sp-ball button[aria-pressed=true]{background:var(--ink,#1a1a1a);color:var(--bg,#fff)}#root .sp-bar .sp-ck{min-height:44px;padding:0 14px;margin:0;font-size:14px;white-space:nowrap}@media (pointer:coarse){#root .ctrl:has(.sp-bar) .ru-go{margin:0;min-width:64px;min-height:44px;padding:0 14px;font-size:14px}}@media (max-width:600px){#root .ctrl .sp-bar{gap:6px;flex:1 1 230px}#root .sp-ball{flex:1 1 auto}#root .sp-ball button,#root .sp-bar .sp-ck,#root .ctrl:has(.sp-bar) .ru-go{font-size:13px;padding:0 6px;min-width:0}#root .sp-bar .sp-ck{flex:none}#root .ctrl:has(.sp-bar) .ru-go{min-width:44px;flex:none}#root .ctrl:has(.sp-bar){column-gap:6px}}@media (max-height:480px),(max-width:600px){html.qfs #root .ctrl:has(.sp-bar) .sl-help{display:none}}";
  document.head.append(css);
  const field = (e) => __spOn() && __slActive() && e.target instanceof Element && !!e.target.closest(".game .screen") && !e.target.closest("button,a,input,select,label,summary") && !$game.P?.ru && !$game.P?.tk && ["intro", "motion", "pre", "live"].includes($game.phase) && !document.querySelector("[role=dialog]");
  const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const on = (type, fn) => window.addEventListener(type, fn, { capture: true, passive: false });
  let finger = null, last = -1e9;
  const snap = (e) => { __spSnap = { x: e.clientX, y: e.clientY, at: performance.now() }; $hike(); };
  const twice = (e) => __spSnap && performance.now() - __spSnap.at < __sp.twice && Math.hypot(e.clientX - __spSnap.x, e.clientY - __spSnap.y) < __sp.near;
  const press = (e, bul) => { const G = $game; if (G.phase === "pre" || G.phase === "motion") return bul ? 0 : snap(e);   /* with a man in motion: when he is set, as with the Snap button */ if (G.phase === "live" && !twice(e)) __spTap(__spGround(e.clientX, e.clientY), bul || !!G.P.slB); };
  // Mouse: the ball goes on the press. Right button: a bullet.
  on("mousedown", (e) => { if (!field(e)) return; eat(e); if (performance.now() - last < 700) return; document.activeElement?.blur?.(); if (e.button === 0) press(e, e.ctrlKey); else if (e.button === 2) press(e, true); });
  on("mousemove", (e) => { __spAt = field(e) && performance.now() - last > 700 ? [e.clientX, e.clientY] : null; });
  document.addEventListener("mouseleave", () => { __spAt = null; });
  // Touch: the finger has to come up again where it went down. One that slides never throws. The place is where it went down, in the picture of that moment.
  on("pointerdown", (e) => {
    if (!field(e)) return;
    if (e.pointerType === "mouse") return void e.stopImmediatePropagation();
    eat(e); last = performance.now(); __spAt = null; document.activeElement?.blur?.();
    finger = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, was: $game.phase, P: $game.P, to: $game.phase === "live" && !twice(e) ? __spGround(e.clientX, e.clientY) : null };
  });
  on("pointermove", (e) => { if (finger?.id === e.pointerId && Math.hypot(e.clientX - finger.clientX, e.clientY - finger.clientY) > __sp.slide) finger = null; });
  on("pointerup", (e) => {
    if (e.pointerType !== "mouse") last = performance.now();
    const f = finger; if (f?.id !== e.pointerId) return; finger = null; eat(e); if (!__spOn() || Math.hypot(e.clientX - f.clientX, e.clientY - f.clientY) > __sp.slide) return;
    if (f.was !== "live") { if (["pre", "motion"].includes($game.phase)) snap(f); } else if (f.to && f.P === $game.P) __spTap(f.to, !!$game.P.slB);
  });
  on("pointercancel", (e) => { if (finger?.id === e.pointerId) finger = null; });
  window.addEventListener("blur", () => { finger = null; __spAt = null; });
}
}
