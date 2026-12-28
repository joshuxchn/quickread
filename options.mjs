// Plays where the passer decides after the snap: the read option (hand off or keep it) and run or pass (hand off or throw).
// Pasted into the game by runs.mjs, after schemes.mjs. Written up in PLAYS.md under "Options".
export const options = {
  ride: .36,                                  // seconds longer than on a normal run that ball and back stay together: the time to decide
  // The end left alone. show: seconds after the snap until you can see what he does. lie: how often he first shows the wrong thing, for liar seconds. chase: how often he chases the back, a little more for each time you handed off lately, less for each time you kept it.
  show: { rookie: .16, pro: .22, allpro: .28, mac: .32 }, lie: { rookie: 0, pro: .08, allpro: .16, mac: .25 }, liar: .2,
  chase: { start: .36, gave: .09, kept: .13, most: .7, least: .12 },
  speed: [6.8, 2.6],                          // how fast he chases, and how fast he slides outside when he waits
  end: 5.3,                                   // how fast the man who waited comes after the passer
  stuck: [.5, .3],                            // seconds after the exchange before he can turn around: after a chase, after waiting
  fool: { LB: [.6, .3], S: [.9, .4], CB: [.4, .2], DL: [.3, .2] },   // the others follow the back this long (from, plus up to) when the passer keeps it
  keep: { aim: 6.6, via: [[5.4, -3]], read: [-2.2, 2.6], top: 7.4 },
  loose: [3.5, .9],                             // when the bubble is right, the men out there back off this many yards, until this long after the exchange
  top: 10.5,                                  // on a run or pass play nobody covers ground faster than this, yards a second
  // Run or pass. step: how often the man you watch goes to the run, changed by what you did lately like above. away: how much later he turns to the run when he stayed for the pass. cpu: how often the computer decides right, and how often it calls one on early downs.
  step: { start: .5, ran: .08, threw: .1, most: .75, least: .25 }, away: .7, late: { LB: .25, S: .6, CB: .6, DL: 1 }, down: .85,
  cpu: { right: { rookie: .74, pro: .82, allpro: .88, mac: .92 }, often: .1 },
};
// More runs, as in runbook.mjs. opt: the man on the back side is left alone and the passer reads him.
export const optionRuns = {
  zread: { n: "Read option", fam: "in", t: "He chases: keep it. He waits: hand off", from: "gp", aim: 1.4, read: [-2.8, 3], block: "zone", free: 1, opt: 1, slow: { LB: .02, S: -.1 }, risk: .04, w: 7 },
};
// The run under each run or pass play (the pass side is in passbook.mjs). to: who gets the quick throw.
export const optionPasses = {
  ro_slant: { run: "iz", to: "X", say: "He steps up: throw the slant. He stays: hand off" },
  ro_stick: { run: "iz", to: "Y", say: "He steps up: throw the stick. He stays: hand off" },
  ro_bub: { run: "iz", to: "H", say: "He steps in: throw outside. He stays: hand off" },
};

/* eslint-disable */
// $names are the game's own.
export function optionCode() {
// ---- small things
function __scoTheirs() { return __vs.v?.poss === "cpu"; }
function __scoLevel() { const l = __vs.v?.level; return __so.show[l] ? l : "pro"; }
function __scoLim(x, a, b) { return Math.min(b, Math.max(a, x)); }
function __scoLast() { const v = __vs.v; return ((__scoTheirs() ? v?.cog : v?.og) ?? []).slice(-4); }   // what the passer did on the last few of these: g gave it, k kept it, t threw it
function __scoLuck(P, n) { return Math.abs(Math.sin((P.sn.seed || 1) * .00213 + n * 37.17) * 43758.5453) % 1; }
// The longer ride: the back runs along in front of the passer with the ball between them.
function __scoRide(P, k, bf) { const g = bf === "g", y = g ? -5.45 : -5.05; k.mesh += __so.ride; k.way.push(g ? [-.15, -4.5] : [k.way.at(-1)[0] + .5, -4.35]); k.wait = .12; const z = k.qb.at(-1), u = g ? -.25 : k.way.at(-2)[0] - .7; k.qb = [k.qb[0], [k.mesh - __so.ride * .9, u, y], [k.mesh, u + .2, y + .1], [k.mesh + .16, u + .2, y + .05]]; return z; }

// ---- the read option
// Who is read and what he will do. Worked out with the play, from its own luck.
function __scoRead(P, k) {
  const d = k.left; if (!d) return; const c = __so, L = __scoLevel(), last = __scoLast(), n = (x) => last.filter((q) => q === x).length, p = __scoLim(c.chase.start + c.chase.gave * n("g") - c.chase.kept * n("k"), c.chase.least, c.chase.most);
  k.read = { d, chase: __scoLuck(P, 1) < p, show: c.show[L] * (.9 + .2 * __scoLuck(P, 2)), lie: __scoLuck(P, 3) < c.lie[L], right: __scoLuck(P, 4) < c.cpu.right[L] };
}
// The man who is read. He makes up his mind, and then he cannot take it back at once.
function __scoEnd(P, k, d, m, t, dt) {
  const r = k.read; if (r?.d !== d || m.held || k.done || t > k.mesh + (k.keep && !r.chase ? 0 : __so.stuck[r.chase ? 0 : 1])) return false;
  const c = __so, u = k.U(d.p), lie = r.lie && t < r.show + c.liar, chase = lie ? !r.chase : r.chase; r.at ??= u;
  if (t < r.show) __ruMove(d, m, [k.X(u + .15), .25], 2.6, dt, 14);
  else if (chase) { const s = k.s0 ?? k.s; __ruMove(d, m, [26.65 + s * 1, -1.3], c.speed[0], dt); }   // down the line, to where the back will be
  else __ruMove(d, m, [k.X(Math.min(u, r.at - .9)), -.55], c.speed[1], dt, 14);
  return true;
}
function __scoAsk() { const G = $game, k = G.P?.ru; if (!k?.read || k.keep || G.t >= k.mesh || __scoTheirs()) return false; k.ask = 1; return true; }
// The moment of truth. Kept: everything is turned around, he runs where the end came from and the others still go after the back for a moment.
function __scoKeep(P, k, t) {
  if (!k.read || k.kept != null || t < k.mesh) return; const r = k.read; if (__scoTheirs()) k.ask = r.chase === r.right; k.kept = k.ask ? 1 : 0; $game.ev.opt = k.ask ? "k" : "g"; $game.ev.chase = r.chase ? 1 : 0; if (!k.ask) return;
  const c = __so, G = $game, rb = P.rb, flip = (p) => [-p[0], p[1]], s = (k.s0 = k.s); k.s = -s; k.U = (p) => (p[0] - 26.65) * k.s; k.X = (u) => 26.65 + k.s * u;
  for (const x of k.blk) { x.push = flip(x.push); if (x.f) x.f = flip(x.f); if (x.w) x.w = -x.w; if (x.out) x.out = -x.out; if (x.via) x.via = x.via.map(flip); }
  k.blk.push({ e: rb, d: null, sp: 6, push: [0, .4], v: [...k.v], t: 0, until: 0, off: 0, t0: 0, might: .7, deep: 1, fake: 1, via: [[-1.4, -1.6], [-1.8, 1.4]] });
  k.play = { ...k.play, aim: c.keep.aim, read: c.keep.read, who: "qb", block: "zone", hold: 0 }; k.via = c.keep.via.map((v) => [...v]); k.aim = k.X(c.keep.aim); k.lane = c.keep.aim; k.eye = {}; k.cross = null; k.think = 0; k.steer = 0; k.last = 0;
  k.who = P.qb; k.keep = 1; k.top = c.keep.top; const q = P.qb.lq; k.v = q ? [(P.qb.p[0] - q[0]) * 120, (P.qb.p[1] - q[1]) * 120] : [0, 0]; G.car = null; k.name = G.ev.play = "Quarterback keeps it"; G.ev.qb = 1; G.chip = "Kept it"; $draw();
  if (!r.chase) k.st.get(r.d).sp = c.end;
  for (const [d, m] of k.st) if (d !== r.d) { const f = c.fool[m.lab] ?? c.fool.S; m.fool = t + f[0] + f[1] * k.rnd(); }
}

// ---- run or pass
function __scoBook(P) { return P?.con?.ro ? __sop[P.con.ro] : null; }
function __scoTo(P) { const b = __scoBook(P); return b && P.rec[b.to]; }
// The run that goes with it. From the shotgun he runs across in front of the passer, so the side follows from where he stands.
function __scoRun(P) { const b = __scoBook(P), u = (P.rb?.p0 ?? P.rb?.p ?? [26.65])[0] - 26.65; if (!b || P.look === "empty") return null; const s = Math.abs(u) > 1 ? -Math.sign(u) : -Math.sign(__scoTo(P).path[0][0] - 26.65) || 1; return __rkOk(P, b.run, s) ? { id: b.run, s } : __rkOk(P, b.run, -s) ? { id: b.run, s: -s } : null; }
function __scoTag(P) { const c = __scoRun(P); return c ? `Runs ${__rkDir(c.s)}` : "Block"; }
// The man who cannot do both: nearest to the throw among those who are not rushing or out on an island.
function __scoMan(P) {
  if (P.scoM !== undefined) return P.scoM; const o = __scoTo(P); if (!o) return (P.scoM = null); const x0 = o.path[0][0], side = Math.sign(26.65 - x0), at = P.con.ro === "ro_bub" ? [x0 + side * .5, 5] : P.con.ro === "ro_stick" ? [x0 + side * 1.5, 4.5] : [x0 + side * 9.5, 5];
  const l = P.defs.filter((d) => d.lab !== "DL" && d.lab !== "CB" && d.pre[1] < 9.5 && d.pre[1] > 1.6), g = (d) => Math.hypot(d.pre[0] - at[0], (d.pre[1] - at[1]) * .8) + (d.role.r ? 4 : 0) + (d.role.m === o.id ? 1 : 0); return (P.scoM = l.sort((a, b) => g(a) - g(b))[0] ?? null);
}
function __scoStart(P, t) {
  P.scro = null; const c = __scoRun(P), man = __scoMan(P); if (!c || !man) return; const v = __vs.v, cpu = __scoTheirs(), q = __so, last = ((cpu ? v?.crn : v?.runs) ?? []).slice(-6), out = new Set(P.recs.filter((o) => !o.blk));
  const k = __ruPlan(P, v?.level, last.reduce((a, b) => a + b, 0) / Math.max(4, last.length), c, (cpu ? v?.crl : v?.rl) ?? [], { ride: 1, out }); k.name = P.con.n;
  const past = __scoLast(), n = (x) => past.filter((y) => y === x).length, go = man.role.r ? true : __scoLuck(P, 6) < __scoLim(q.step.start + q.step.ran * n("g") - q.step.threw * n("t"), q.step.least, q.step.most);
  // Until the choice is made only the men up front play the run. Everybody else is still in the pass.
  const st = new Map(k.st), front = (d) => d.role.r || d.lab === "DL", blk = k.blk, tight = (o) => o.k !== "rec" || o.blk && Math.abs(o.path[0][0] - 26.65) < 9.8; k.st = new Map([...st].filter(([d]) => front(d))); k.blk = blk.filter((x) => tight(x.e));
  const later = new Map(); for (const x of k.blk) if (x.d && !front(x.d)) { later.set(x, x.d); x.d = null; }
  P.scro = { k, st, rest: blk.filter((x) => !tight(x.e)), later, man, go, pos: new Map(), was: new Map(), right: __scoLuck(P, 7) < q.cpu.right[__scoLevel()] };
  const to = __scoTo(P), y = man.pre[1], S = c.s, x0 = to.path[0][0], in2 = Math.sign(26.65 - x0);
  if (!man.role.r) man.bite = go ? { y: 3, t0: .2, t1: k.mesh + .3, to: [26.65 + S * 1.5 + (man.pre[0] - 26.65 - S * 1.5) * .3, Math.max(1.6, y - 3.4)] } : { y: 0, t0: .15, t1: k.mesh + .25, to: P.con.ro === "ro_bub" ? [x0 - in2 * .6, Math.min(y, 4.2)] : P.con.ro === "ro_stick" ? [x0 + in2 * .4, 4.6] : [x0 + in2 * 6, 6.2] };
  to.a = go ? P.con.ro === "ro_bub" ? Math.max(to.a, .92) : __scoLim(to.a, .46, .54) : Math.min(to.a, .36);
  if (go && P.con.ro === "ro_bub") { const x = to.path.at(-1)[0], l = P.defs.filter((e) => e !== man && !e.role.r && (e.lab === "CB" || /flat/i.test(e.role.zl ?? "")) && Math.abs(e.pre[0] - x) < 14).sort((a, b) => Math.abs(a.pre[0] - x) - Math.abs(b.pre[0] - x)).slice(0, 2); for (const d of l) d.bite = { y: 0, t0: .1, t1: k.mesh + __so.loose[1], to: [d.pre[0], d.pre[1] + __so.loose[0]] }; }   // the corner, and whoever has the outside short, back off, so there is room
  if (go && P.con.ro === "ro_slant") {   // the nearest safety comes down behind him, so a slant is a good gain and not a long run
    const at = [x0 + in2 * 8, 8.5], d = P.defs.filter((e) => e !== man && e.lab === "S" && !e.role.r).sort((a, b) => Math.hypot(a.pre[0] - at[0], a.pre[1] - at[1]) - Math.hypot(b.pre[0] - at[0], b.pre[1] - at[1]))[0];
    if (d) { const l = Math.hypot(at[0] - d.pre[0], at[1] - d.pre[1]) || 1, f = Math.min(1, 4.5 / l); d.bite = { y: 0, t0: .35, t1: k.mesh + .5, to: [d.pre[0] + (at[0] - d.pre[0]) * f, d.pre[1] + (at[1] - d.pre[1]) * f] }; }
  }
}
// He has begun a throw, or has it in his hand.
function __scoThrow(P) { const G = $game; return G.phase !== "live" || !!(P.hitch || P.paWait || P.slWait || P.tk || P.goRun); }
function __scoAim(P) { return $game.aim != null || P.slCock != null || typeof __slAim !== "undefined" && !!__slAim?.on; }
function __scoVel(o, e) { const a = o.was.get(e); return a ? [(e.p[0] - a[0]) * 120, (e.p[1] - a[1]) * 120] : [0, 0]; }
// Quick routes cut hard, and the man on them would catch up faster than anybody runs. He gets there at a speed a man can run.
function __scoCalm(P, G) {
  const last = P.scoQ ??= new Map(), top = __so.top / 120; for (const d of P.defs) {
    const w = last.get(d), x = w && d.p[0] - w[0], y = w && d.p[1] - w[1], l = w ? Math.hypot(x, y) : 0;
    if (l > top && l < 1.6 && ["live", "flight"].includes(G.phase) && !(d.pl || d.shad || d.brk || d.role.r)) d.p = [w[0] + x / l * top, w[1] + y / l * top]; last.set(d, d.p);
  }
}
// Every step of the play, right after the pass has moved everybody. True while it is not decided: then line, back and passer go where the run wants them.
function __scoStep(P, t) {
  const G = $game; if (!P.con?.ro || G.mode !== "vs" || P.ru) return false; __scoCalm(P, G);
  if (P.scro === undefined) { if (G.phase === "live" && t < .06) __scoStart(P, t); else P.scro = null; }
  const o = P.scro; if (!o) { const z = P.scoP; if (z && ["live", "flight"].includes(G.phase)) { P.rb.p = z.p; __ruMove(P.rb, z, z.to, 5, 1 / 120, 14); z.p = P.rb.p; } return false; }
  const k = o.k, dt = 1 / 120, cpu = __scoTheirs(), all = [...P.ol, ...k.st.keys(), ...k.blk.filter((x) => x.e.k === "rec").map((x) => x.e), P.rb, P.qb], cover = [...P.recs, ...P.defs].filter((e) => !all.includes(e));
  if (cpu && !o.said && t >= k.mesh - .06 && G.phase === "live") { o.said = 1; if (o.go === o.right) { const i = P.recs.indexOf(__scoTo(P)); __sg.pass(i, P.recs[i].tch, true); } }
  if (__scoThrow(P)) { __scoPull(P, o, t); return false; }
  for (const e of all) { const p = o.pos.get(e); if (p) e.p = p; o.was.set(e, [e.p[0], e.p[1]]); }
  { const l = k.qb, i = Math.max(1, l.findIndex((x) => x[0] > t)), a = l[i - 1], e = l[i], u = __ruEase((t - a[0]) / (e[0] - a[0])); P.qb.p = [k.X(a[1] + (e[1] - a[1]) * u), a[2] + (e[2] - a[2]) * u]; }
  { const l = k.way, len = l.map((p, i) => (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0)); let d = len.reduce((a, x) => a + x, 0) * __scoLim((t - k.wait) / (k.mesh - k.wait), 0, 1) ** 1.35, i = 1; while (i < l.length - 1 && d > len[i]) d -= len[i++]; const f = Math.min(1, d / (len[i] || 1)); P.rb.p = [k.X(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f), l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f]; }
  k.v = __scoVel(o, P.rb); __scBlocks(P, k, t, dt); __ruChase(P, k, t, dt); __ruRoom(P, k, dt);
  for (const e of [...P.ol, ...P.recs]) if (all.includes(e) && e.p[1] > __so.down) { e.p = [e.p[0], Math.max(__so.down, (o.pos.get(e)?.[1] ?? 0) - .5 * dt)]; const x = k.blk.findLast((z) => z.e === e); if (x) x.v = [x.v[0], Math.min(0, x.v[1])]; }   // nobody goes downfield before the ball is out
  for (const e of all) o.pos.set(e, [e.p[0], e.p[1]]);
  if (t >= k.mesh) { if (__scoAim(P)) __scoPull(P, o, t); else __scoGive(P, o, t, cover); }
  for (const e of cover) o.was.set(e, [e.p[0], e.p[1]]);
  return true;
}
// He keeps the ball to throw it. The line and the back were already going forward: from here they block for a pass.
function __scoPull(P, o, t) {
  for (const [e, p] of o.pos) e.p = [p[0], p[1]];
  const k = o.k; P.scro = null; P.scoP = { v: __scoVel(o, P.rb), p: o.pos.get(P.rb) ?? P.rb.p, to: [k.X(1.2), -1.5], go: o.go, man: o.man }; if (!$game.P.hitch && $game.phase === "live") $game.chip = "Kept it to throw";
  for (const x of k.blk) if (x.e.k === "rec" && !x.off && x.e.s) {   // the tight end: the rest of his way starts from where he is
    const e = x.e, s = Array.from(e.s), n = Math.round(t * 120), z = { p: o.pos.get(e) ?? e.p, v: __scoVel(o, e) }, m = { p: z.p }, to = [z.p[0], Math.min(z.p[1], .2)]; for (let i = n; i < s.length / 2; i++) { __ruMove(m, z, to, 3, 1 / 120, 12); s[2 * i] = m.p[0]; s[2 * i + 1] = m.p[1]; } e.s = s;
  }
  P.calm = { t: t - .001, m: new Map([...o.pos].filter(([e]) => e.k !== "rec").map(([e, p]) => [e, { p: [p[0], p[1]], v: __scoVel(o, e) }])) };   // from here the usual rules move them on without a jerk
  const L = __pkLine(P); if (L?.pick) { L.free.delete(L.pick); L.pick = null; }   // the back is up there faking, he blocks nobody
  if (L) for (const [r, e] of L.man) { const a = o.pos.get(e), b = o.pos.get(r); if (a) L.ol.set(e, [a[0], a[1]]); if (b) { if (L.edge.has(r) && !L.free.get(r)) L.from.set(r, [b[0], b[1]]); else L.spot.set(r, [b[0], b[1]]); } }
}
// He hands it off: the plan that has moved the line all along takes over, from where everybody is.
function __scoGive(P, o, t, cover) {
  const k = o.k, st = k.st; for (const [d, m] of o.st) if (!st.has(d)) { st.set(d, m); m.v = __scoVel(o, d); const l = Math.hypot(...m.v); if (l > 9) m.v = m.v.map((x) => x * 9 / l); if (d === o.man) m.wait = o.go ? t : t + __so.away; else if (!m.eye) m.wait = t + m.wait * __so.late[m.lab]; }
  for (const x of o.rest) { x.v = __scoVel(o, x.e); k.blk.push(x); } for (const [x, d] of o.later) if (!x.d && !x.off && !(o.go && d === o.man)) x.d = d;   // nobody has time to pick up the man who came down

  for (const d of P.defs) d.bite = null;
  const z = [k.U(P.qb.p), P.qb.p[1]]; k.mesh = t; k.v0 = k.v; k.qb = [[t - .01, ...z], [t, ...z]]; k.ro = { man: o.man, go: o.go }; P.scro = null; P.eye = null; P.ru = k;
}

// ---- on the field and in words
// The man to watch, before the snap and until the ball is gone. Always the same mark: it never tells you what he will do.
function __scoWatch() {
  const G = $game, P = G.P; if (!P || G.mode !== "vs" || __vs.v?.poss !== "you") return null; const pre = ["pre", "intro", "motion"].includes(G.phase);
  if (P.ru) return P.ru.read && G.t < P.ru.mesh ? P.ru.read.d : null; if (P.scro) return P.scro.man; if (!pre || !__rcMine()) return null;
  const c = __rcCall(P); return c ? (__rk[c.id].opt ? __rcPlan(P, c).read : null) : P.con?.ro && __scoRun(P) ? __scoMan(P) : null;
}
function __scoRing() {
  const d = __scoWatch(); if (!d) return; const C = $ctx, z = $proj(d.p[0], d.p[1], 0); if (z[3] < 1) return; const r = Math.max(9, 1.15 * z[2]);
  C.save(); C.setLineDash([]); for (const [w, col] of [[Math.max(5, .34 * z[2]), __rcDark], [Math.max(2.5, .17 * z[2]), "#fff"]]) { C.beginPath(); C.ellipse(z[0], z[1], r, r * .5, 0, 0, 7); C.lineWidth = w; C.strokeStyle = col; C.stroke(); } C.restore();
}
// A run or pass play: the gold arrow of the run is added to the routes.
function __scoField() {
  const G = $game, P = G.P; if (!P || G.mode !== "vs") return; if (!P.con?.ro || __rcCall(P) || !["pre", "intro", "motion"].includes(G.phase) || !__rcMine()) { if (!__rcCall(P)) __scoRing(); return; }
  const c = __scoRun(P); if (!c) return; const s = $proj(26.65, 8, 0)[2], p = __rcPart(__rcCurve(__rcPlan(P, c).path), Math.min(1, (performance.now() - G.drawT0) / 700)), b = Math.max(4, .42 * s); $ctx.save(); __rcStroke(p, b + 4, __rcDark); __rcHead(p, 1.75, __rcDark); __rcStroke(p, b, __rcGold); __rcHead(p, 1.5, __rcGold); $ctx.restore(); __scoRing();
}
// The corner where a run has its name: what to look for, in two lines. After the snap only the two lines stay, and a small pointer over his head.
function __scoWords() {
  const G = $game, P = G.P, d = __scoWatch(); if (!d) return; const pre = ["pre", "intro", "motion"].includes(G.phase), c = P.ru || __rcCall(P), touch = matchMedia("(pointer:coarse)").matches;
  const C = $ctx, W = C.canvas.width / $dpr, small = W < 560 || C.canvas.height / $dpr < 300, a = small ? 19 : 27, b = small ? 13 : 16, x = small ? 6 : 10, y = x, pad = small ? 9 : 13, l = c ? [`He chases: keep it${touch ? "" : " (E)"}`, "He waits: do nothing"] : [`He steps ${P.con.ro === "ro_bub" ? "in" : "up"}: throw`, "He stays: do nothing"];
  C.save(); C.setLineDash([]); C.globalAlpha = 1; C.shadowBlur = 0; C.textBaseline = "alphabetic"; C.textAlign = "left"; const big = `700 ${a}px "Departure Mono",sans-serif`, low = `600 ${b}px "Departure Mono",sans-serif`, name = pre ? (c ? __rcName(c) : P.con.n) : "";
  C.font = big; const w1 = name ? C.measureText(name).width : 0; C.font = low; const w = Math.max(w1, ...l.map((q) => C.measureText(q).width)) + 2 * pad, top = name ? a + (small ? 3 : 5) : 0, h2 = top + 2 * (b + 5) + (small ? 9 : 12);
  C.fillStyle = "rgba(20,26,24,.88)"; C.fillRect(x, y, w, h2); C.fillStyle = __rcGold; if (name) { C.font = big; C.fillText(name, x + pad, y + a + (small ? 2 : 4)); C.font = low; }
  C.fillStyle = "#fff"; l.forEach((q, i) => C.fillText(q, x + pad, y + top + (i + 1) * (b + 5) + (small ? 2 : 3)));
  const z = $proj(d.p[0], d.p[1], 0), u = __rbPx(z[2]) / $dpr, t = d.lab === "DL" || c ? "Watch their end" : small ? "Watch this man" : `Watch their ${d.lab === "LB" ? "linebacker" : d.lab === "S" ? "safety" : "man here"}`; if (z[3] >= 1) {
    const s = small ? 5 : 7; let tx = z[0], ty = z[1] - 21 * u; if (tx - s < x + w && ty - s < y + h2) ty = Math.min(z[1] - 8 * u, y + h2 + s * 2 + 2);
    for (const [q, col] of [[2, "#1b2320"], [0, "#fff"]]) { C.fillStyle = col; C.beginPath(); C.moveTo(tx - s - q * 1.6, ty - s - q); C.lineTo(tx + s + q * 1.6, ty - s - q); C.lineTo(tx, ty + 2 + q * 1.4); C.fill(); }
    if (pre) { const w0 = C.measureText(t).width + 10; tx = __scoLim(tx, w0 / 2 + 2, W - w0 / 2 - 2); let by = ty - s - 1; if (by - b - 6 < y + h2 && tx - w0 / 2 < x + w) { tx = Math.max(tx, x + w + w0 / 2 + 3); if (tx + w0 / 2 > W) tx = z[0], by = y + h2 + b + 8; } C.fillStyle = "#fff"; C.fillRect(tx - w0 / 2, by - b - 6, w0, b + 6); C.fillStyle = "#1b2320"; C.textAlign = "center"; C.fillText(t, tx, by - 5); }
  }
  C.restore();
}
function __scoButton(J) {
  const G = $game, k = G.P?.ru; if (!k?.read || k.keep || k.kept != null || __scoTheirs() || G.mode !== "vs") return null;
  return J.jsxs("button", { type: "button", className: "btn hot sc-keep", "aria-keyshortcuts": "E", onPointerDown: (e) => { e.stopPropagation(); __scoAsk(); }, children: ["Keep it ", J.jsx("kbd", { "aria-hidden": "true", children: "E" })] }, "sckeep");
}
// After the play: was it the right choice?
function __scoSay(P, e) {
  const k = P.ru; if (k?.read) return k.read.chase ? (k.keep ? "The end chased the back, so keeping it was right. " : "The end chased the back. That was the time to keep it. ") : k.keep ? "The end waited for the quarterback. That was the time to hand off. " : "The end waited for the quarterback, so the hand off was right. ";
  const z = k?.ro ?? P.scoP; if (!z) return ""; const n = z.man.lab === "LB" ? "linebacker" : "man you watched"; return z.go ? `The ${n} went to the run, so ${k ? "the throw was there" : "throwing was right"}. ` : `The ${n} stayed for the pass, so ${k ? "the hand off was right" : "a hand off was better"}. `;
}
// What the defense remembers.
function __scoNote(v, P, e) { const x = e.opt ?? (P.ru?.ro ? "g" : P.scoP ? "t" : null); if (!x) return; const q = v.poss === "you" ? "og" : "cog"; v[q] = [...(v[q] ?? []), x].slice(-6); }
// The computer: now and then a run or pass play instead of the one it had. Early downs, one back.
function __scoCpu(sn, G) {
  const s = sn.sit; if (sn.fm === "empty" || !"gp".includes(__bfS(sn)) || s.down > 2 || s.togo > 10 || s.g < 6 || s.hs <= 120 && s.sd < 0 || Math.random() > __so.cpu.often) return sn;
  for (const ck of Object.keys(__sop).sort(() => Math.random() - .5)) { const x = __scoSnap(sn, ck, G); if (x) return x; } return sn;
}
// This snap with a run or pass play instead. null: does not work here.
function __scoSnap(sn, ck, G) {
  try { const c = G.flags([{ ...sn, pa: undefined, rc: 0, bf: "gp".includes(__bfS(sn)) ? sn.bf : undefined, ck }], 1e3)[0]; c.relax = 1; c.sk = 0; const P = G.build(c); return P.ok && __scoRun(P) && __scoMan(P) ? c : null; } catch { return null; }
}
// The Option group of the menu: the read option, then the run or pass plays. Under center he goes back to the shotgun for it.
const __scoMemo = new WeakMap();
function __scoList(sn, G) {
  if (__scoMemo.has(sn)) return __scoMemo.get(sn);
  const out = [], bf = "gp".includes(__bfS(sn)) ? sn.bf : undefined;
  try { const c = bf === sn.bf ? sn : G.flags([{ ...sn, pa: undefined, bf }], 1e3)[0], P = G.build(c); for (const x of __vs.runList("opt", P)) out.push({ ck: "run" + x.id + x.s, run: x, sn: c, n: x.n, t: x.t, art: x.art }); } catch {}
  if (sn.fm !== "empty") for (const ck of Object.keys(__sop)) { const c = ck === sn.ck ? sn : __scoSnap(sn, ck, G); if (c) { const P = G.build(c), r = __scoRun(P), a = __vs.probe.routes(c); out.push({ ck, sn: c, n: G.book[ck].n, t: __sop[ck].say, art: { ...a, gold: __rcPlan(P, r).path, eye: __scoMan(P)?.pre } }); } }
  __scoMemo.set(sn, out); return out;
}
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style"); css.textContent = "#root .ctrl .sc-keep{display:block;margin:4px auto 0;min-width:150px;min-height:46px;touch-action:none}@media (max-height:480px){#root .ctrl .sc-keep{min-height:34px;height:34px;margin-top:0;padding-top:2px;padding-bottom:2px}}"; document.head.append(css);
  window.addEventListener("keydown", (e) => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== "e" || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return; if (__scoAsk()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
}
