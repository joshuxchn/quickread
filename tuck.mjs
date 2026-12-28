// Tuck it and run: one key (E) or the button during a pass play, in Player vs Computer. Written up in POCKET.md.
// From that moment he is a runner: he cannot throw any more on this play. Pasted into the game by runs.mjs.
export const tuck = {
  speed: 7.2, slow: .15, start: .5,           // yards a second behind the line; for the first moment, while he puts the ball away, only this share of it
  ready: .3,                                  // seconds after the snap before he can
  pull: [.45, .4],                            // a throw he has begun can still be pulled back in this first part of it: feet set, and on the move
  zone: [.35, .2], deep: .45, spy: .08,       // seconds until they see it: men in short zones (from, plus up to), deep men, a man left to watch him
  up: .86,                                    // men in zones do not run flat out until he is over the line
  turn: .35, shed: [1.1, 1.2],                   // free rushers come straight at him after this; blocked ones get loose this soon, plus up to
  open: 2.6, lane: 4,                         // for the words after the play: yards of room that count as open, yards gained that count as a good lane
};

/* eslint-disable */
// $names are the game's own.
export function tuckRun() {
function __tkOn(P = $game.P) { return P?.tk?.t != null; }
function __tkCan() { const G = $game, P = G.P; return G.mode === "vs" && G.phase === "live" && !!P && !P.ru && !P.ruCall && !P.tk && __pkCan(); }
// The key or the button. It counts at once: whatever he was aiming is gone. He does it as soon as he can (__tkTick).
function __tkGo() {
  const G = $game, P = G.P; if (!__tkCan()) return; const x = P.hitch;
  if (x && G.t >= __tkLast(x)) { __sg.say("Too late, the ball is on its way"); $draw(); return; }
  P.tk = { t: null, steer: 0 }; __slAim = null; P.slCock = null; P.slWait = null; P.paWait = null; G.aim = null; __sg.say("Tuck and run"); $draw();
}
function __tkLast(x) { return x.t0 + x.w * __tk.pull[x.ran ? 1 : 0]; }
// Now, if the ball is in his hands: not before the snap has reached him, not while it is in the back's belly, and not in the middle of the hop before a throw.
function __tkTick(P, t) {
  const z = P.tk; if (!z || z.t != null) return; const x = P.hitch;
  if (t < (P.pa ? __paTm(P).pull + .1 : __tk.ready) || x && t < __tkLast(x)) return;
  if (x) { P.hitch = null; if (P.hop) P.hop[1] = Math.min(P.hop[1], t); } if (P.pkMove) P.pkMove.hold = 0; P.pkS = undefined; P.slB = false;
  const q = P.qb.p, luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 5.31 + n * 23.9) * 43758.5453) % 1; let n = 50; z.t = t; P.goRun = 1; P.eye = null;
  // Into the arm away from the nearest man, or the one at the sideline when nobody is close.
  const near = P.defs.reduce((a, d) => { const g = Math.hypot(d.p[0] - q[0], d.p[1] - q[1]); return g < a[1] ? [d, g] : a; }, [null, 5]), x0 = near[0] ? q[0] - near[0].p[0] : 0;
  z.side = Math.abs(x0) > .3 ? Math.sign(x0) : q[0] < 26.65 - .5 ? -1 : 1;
  z.open = P.recs.filter((r) => !r.blk && t >= r.ideal - .35 && r.p[1] > 1 && __tkRoom(P, r) >= __tk.open).sort((a, b) => __tkRoom(P, b) - __tkRoom(P, a))[0]?.id ?? null;
  // The defense sees it now, not when he gets to the line. The same list goes on being used once he is over it (__ruCross).
  const k = z.k = { rnd: () => luck(n++), lv: __ruLv(), who: P.qb, st: new Map(), blk: [], spans: new Map(), s: 1, seen: 0, v: [0, 0], mesh: t, late: t + 3, play: { block: "", aim: 0 }, X: (u) => 26.65 + u, U: (p) => p[0] - 26.65 }, c = __tk;
  for (const d of P.defs) if (!d.role.r) { const m = __ruSees(P, k, d, t); if (!m.eye) m.wait = t + (m.spy === 2 ? c.spy : d.role.z?.[1] > 14 ? c.deep : c.zone[0] + c.zone[1] * luck(n++)) * (__mv.level[__vs.v?.level] ?? 1) * (1 - .7 * k.often); k.st.set(d, m); }
  const L = __pkLine(P); if (L) for (const [d, f] of L.free) if (f > t) L.free.set(d, Math.min(f, t + c.shed[0] + c.shed[1] * luck(n++)));
  // His receivers stop running routes and find somebody to block.
  const taken = new Set(); for (const o of P.recs) if (!o.blk && o.s) { const d = __ruFind(P, o, taken); if (d) taken.add(d); k.blk.push({ e: o, d, sp: 6, push: [0, .3], v: [0, 0], t: 0, until: 0, off: 0, t0: t + .35 + .2 * luck(n++), set: 2, deep: 1, might: 1 }); }
  __sg.say("Tucked. Run!"); $draw();
}
function __tkRoom(P, r) { return Math.min(...P.defs.filter((d) => !d.role.r).map((d) => Math.hypot(d.p[0] - r.p[0], d.p[1] - r.p[1]))); }
// Which way he runs behind the line, yards a second. You steer; with nothing held he looks for the best lane himself.
function __tkWay(P, t) {
  const c = __tk, z = P.tk, q = P.qb.p, has = (k) => __pkKeys.has(k) ? 1 : 0, x = has("r") - has("l") + z.steer, y = has("u") - has("d"), sp = c.speed * (typeof __stRun === "function" ? __stRun(P.qb) : 1) * (t - z.t < c.slow ? c.start : 1);
  let d; if (Math.abs(x) > .2) d = [Math.max(-1, Math.min(1, x)), y > 0 ? 1 : y < 0 ? -.7 : .45]; else if (y) d = [0, y]; else d = __tkLane(P, t);
  const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l * sp, d[1] / l * sp];
}
// For every direction: how far upfield he gets before a free man can be there. Blocked men and his own linemen are in the way too.
function __tkLane(P, t) {
  const z = P.tk, q = P.qb.p; if (z.dir && t < z.think) return z.dir; z.think = t + .08; let best = -1e9, to = [0, 1]; const v0 = P.pkMove ? [P.pkMove.vx, P.pkMove.vy] : [0, 0];
  const free = [], held = []; for (const e of P.defs) { const m = z.k.st.get(e); if (m?.held || e.role.r && __pkStuck(P, e, t)) held.push(e); else free.push([e, e.role.r ? __pkPace(e, .5) : m ? m.sp : 7, m?.eye && m.saw == null ? .7 : m ? Math.max(0, m.wait - t) : 0]); }
  for (let a = -84; a <= 84; a += 12) {
    const x = Math.sin(a * Math.PI / 180), y = Math.cos(a * Math.PI / 180); let end = 1.7, s = 0, lag = 0;
    for (let f = .1; f < end; f += .1) {
      const g = Math.min(f, .12), px = q[0] + v0[0] * g * .5 + x * 6.8 * (f - g * .5), py = q[1] + v0[1] * g * .5 + y * 6.8 * (f - g * .5); if (px < 1.4 || px > 51.9) { end = f; break; }
      for (const [e, sp, late] of free) if (Math.hypot(px - e.p[0], py - e.p[1]) - Math.max(0, f + lag - late) * sp < 1) { end = f; break; }
      for (const e of held) { const l = Math.hypot(px - e.p[0], py - e.p[1]); if (l < .6) end = Math.min(end, f); else if (l < 1.1) s -= (1.1 - l) * 1.6; }
      if (py < 1) for (const o of P.ol) { const l = Math.hypot(px - o.p[0], py - o.p[1]); if (l < .8) { s -= (.8 - l) * 4; lag += .13; } }   // running into the back of a blocker costs him time
    }
    s += y * 6.8 * end + 1.5 * end; if (z.dir) s -= .9 * Math.hypot(x - z.dir[0], y - z.dir[1]);
    if (s > best) { best = s; to = [x, y]; z.far = q[1] + y * 6.8 * end; }
  }
  return z.dir = to;
}
// One step behind the line: whoever has seen it leaves his job and comes up; receivers block. Rushers are moved in pocket.mjs.
function __tkMen(P, t) {
  __rgStep(P, t); const z = P.tk, k = z.k, m0 = P.pkMove, q = P.qb.p, dt = 1 / 120, was = (e) => P.calm?.was?.get(e); if (!m0) return; k.v = [m0.vx, m0.vy];
  const go = k.blk.filter((x) => t >= x.t0); for (const x of go) { const w = was(x.e); if (w) { if (!x.on) x.v = [...w[1]]; x.e.p = [...w[0]]; } x.on = 1; }
  for (const [d, m] of k.st) {
    const w = was(d); __eyStep(P, k, d, m, t, dt); if (!m.held && t < m.wait) { if (w) m.v = [...w[1]]; continue; }
    if (w) d.p = [...w[0]]; d.lp = [...d.p]; if (m.held) continue;
    const gap = Math.hypot(q[0] - d.p[0], q[1] - d.p[1]), lead = Math.min(.7, gap / (m.sp + 3)), free = m.spy === 2 || m.eye;   // men in zones hold a few yards in front of him until he is close to the line, a man left to watch him goes and gets him
    __ruMove(d, m, [q[0] + k.v[0] * lead * (free ? 1 : .8), Math.max(q[1] + k.v[1] * lead, m.spy === 2 ? -2 : free ? 0 : Math.min(d.role.z?.[1] > 14 ? 11 : 3.4, 1 - q[1] * 1.1))], m.sp * (free ? 1 : __tk.up), dt, 20);
  }
  // Caught only when somebody really has him: the distance between the two men as they are drawn.
  const body = (e) => P.calm?.m.get(e)?.p ?? e.p, b = body(P.qb); m0.near = 99; for (const d of P.defs) { const p = d.role.r ? body(d) : d.p; let g = Math.hypot(p[0] - b[0], p[1] - b[1]); if (d.role.r && __pkStuck(P, d, t)) g = g < .6 ? 0 : 99; if (g < m0.near) { m0.near = g; z.by = d; } }   // a man still being blocked has to be run right into
  if (go.length) __ruBlocks(P, { ...k, blk: go }, t, dt);
  // What a receiver does now is written into his route, so nothing jumps when the play ends.
  for (const x of go) { const n = Math.round(t / dt); x.e.s = Array.from(x.e.s).slice(0, 2 * n); while (x.e.s.length < 2 * n + 2) x.e.s.push(x.e.p[0], x.e.p[1]); }
}
// Caught behind the line: a run that lost yards.
function __tkLost(P, loss) { return { run: 1, scr: 1, qb: 1, tuck: 1, play: "QB run", yds: -loss, td: false, tRel: P.tk.t }; }
function __tkSay(P, e) {
  const who = P.tk.open && __sg.who(P.tk.open, P.lab), first = e.td || e.yds >= P.need, good = first || e.yds >= __tk.lane;
  return good ? (who ? `There was a lane and you took it. ${__grCap(who)} was open too.` : "Nobody was open and there was a lane, so running was right.")
    : who ? `${__grCap(who)} was open when you tucked it.` : e.yds >= 0 ? "Nobody was open. A short run is better than a forced throw." : "Nobody was open, but there was no lane either. Throw it to the back, or get outside first.";
}
if (typeof window !== "undefined") window.addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key?.toLowerCase() !== "e" || !__tkCan() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
  e.preventDefault(); e.stopImmediatePropagation(); __tkGo();
}, true);
}
