// Snap while one man is still running across (Player vs Computer). Called at the end of fake.mjs. Written up in MOTION.md.
//   When it is legal: __msLegal. The snap itself: __msTry puts sn.mo.ms on the play and builds it again from where everybody is.
//   sn.mo.ms = { id, p, v: where he is and how fast, way: his way from there to the start of his route, defs: where the defense is }
export const onTheRun = {
  still: 1,                                            // everybody else has stood still this long
  up: .12,                                             // yards a second toward the line that still count as sideways
  turn: 23, a: 11, brake: 13, top: 8.4,                // how he runs: sideways grip, speeding up, slowing down, top speed
  tackle: 7.7, late: .8,                               // he cannot turn upfield inside this; when that takes him longer than this he swings out for a short one instead
  man: [.06, .2], stuck: [.25, .12], zone: .04,        // how much more open he is: his man has to chase (from, to); how often that man gets stuck in traffic, and the extra; against zone
  cpu: { rookie: .12, pro: .25, allpro: .4, mac: .55 },   // how often the computer does it when one of its men is running
};

const N = "[\\w$]+";
export function addMotionSnap(js) {
  if (!js.includes("function __moStep(") || !js.includes("function __stDone(")) return js;   // needs motion and stars
  const edit = (what, src, fn) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`motion snap: expected one match for "${what}", found ${hits.length}`);
    const m = hits[0]; js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };
  // Building the play: his route starts with the way he still has to run, so its timing, the best read and the odds all know.
  edit("his route", `(Object\\.assign\\((${N}),)(__pbRun\\(${N}\\((${N}),(\\((${N})\\.v\\?\\?8\\.4\\)\\*__stPace\\(e,\\2\\))\\),\\6\\))(\\),\\6\\.od\\))`, (m) => `${m[1]}__msRun(e,${m[2]},${m[4]},${m[5]},${m[3]},${m[6]})${m[7]}`);
  edit("his block", `(\\.depth0=0,Object\\.assign\\((${N}),)(${N}\\(\\2\\.path,4\\))\\)`, (m) => `${m[1]}__msRun(e,${m[2]},${m[2]}.path,4,${m[3]}))`);
  let who = "";
  edit("short one", `(,${N}=)(${N}===(${N})\\?${N}:(?:__scgPick\\(e,)?(${N})\\.r\\[(${N})\\]\\)?)(,${N}=(${N})\\[${N}\\],${N}=\\7\\[)(\\4\\.r\\[\\5\\])\\]`, (m) => { who = m[3]; return `${m[1]}__msRoute(e,${who},${m[2]})${m[6]}__msRoute(e,${who},${m[8]})]`; });
  edit("his route's kind", `(key0:${N}\\[)(${N}\\.r\\[${N}\\])\\]`, (m) => `${m[1]}__msRoute(e,${who},${m[2]})]`);
  edit("room", `((${N})\\.g="C",__stOpen\\(e,\\2,${N}\\),)`, (m) => `${m[1]}__msOpen(e,${m[2]}),`);
  edit("the back", `(__pbBack\\(a,${N},${N},${N}\\(e,${N},${N}\\),n,e\\.mir,e\\))`, (m) => `__msBack(e,${m[1]})`);
  edit("finish", `function __stDone\\(P\\) \\{`, () => "function __stDone(P) { return __msEnd(__stDone1(P)); }\nfunction __stDone1(P) {");
  edit("lines", `(\\["pre","motion","intro"\\]\\.includes\\(${N}\\.phase\\)&&(${N})\\.art\\|\\|(?:\\2\\.path|__wrLine\\(\\2\\)),)`, (m) => `${m[2]}.msWay||${m[1]}`);
  // The clock, the runs and the computer.
  edit("each step", `function __moStep\\(P\\) \\{`, () => "function __moStep(P) { __msStep(P); }\nfunction __moStep0(P) {");
  edit("run plan", `function __ruPlan\\(P, `, (m) => `function __ruPlan(...a) { return __msPlan(__ruPlan0(...a), a[0]); }\nfunction __ruPlan0(P, `);
  edit("sweep", `function __rkRunner\\(P, s\\) \\{`, (m) => `${m[0]} if (P.msJet) return P.msJet.s === s ? P.rec[P.msJet.id] : null;`);
  edit("sweep back", `(?<=, )off = y - o\\.p\\[1\\];`, () => "off = P.msJet ? Math.min(0, y - o.p[1]) : y - o.p[1];");
  const follow = js.match(/get follow\(\)\{return/), route = js.match(/get route\(\)\{return/); if (!follow || !route) throw new Error("motion snap: names moved");
  const code = `\nconst __msC=${JSON.stringify(onTheRun)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|draw|route)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
const __msK = 1 / 120, __msMid = 26.65;
function __msOf(sn, id) { const m = sn?.mo?.ms; return m && m.id === id ? m : null; }
function __msLuck(sn, n) { return Math.abs(Math.sin((sn.seed || 1) * 3.917 + n * 17.3) * 43758.5453) % 1; }

// ---- is it legal right now? NFL rule 7-4-7 and 7-4-8, see MOTION.md
function __msLegal() {
  const G = $game, P = G.P, A = __moAll(P)?.fresh ? G.moA : null, no = (why) => ({ why }); if (G.phase !== "motion" || P.ruCall && !__moCpuBall() || !G.msPrev || G.mt < .05) return no("");
  let m, wait = "";
  if (A) {
    const t = G.mt, on = A.men.filter((x) => t > x.t0 && t < x.t0 + x.T), rest = A.men.filter((x) => !on.includes(x)); if (!on.length) return no("");
    if (on.length > 1) return no("two"); m = on[0];
    // Two who moved at the same time are a shift: then all eleven have to stand still together first.
    const w = A.men.filter((x) => t >= x.t0).map((x) => [x.t0, x.t0 + x.T]).sort((a, b) => a[0] - b[0]); if (w.some((x, i) => i && x[0] < w[i - 1][1] - .001)) return no("two");
    if (rest.some((x) => t > x.t0 && t < x.t0 + x.T + __msC.still)) return no("wait");
    if (m.id !== "R" && m.a[1] > -.55) return no("line");
  } else { const id = __moWho(P), e = P.rec[id]; m = { id, e }; if (e.path[0][1] > -.55) return no("line"); }
  if (G.msShift && (G.msAt ?? 0) - G.msShift < __msC.still * 1e3) return no("wait");   // he set off less than a second after everybody moved
  const was = G.msPrev.get(m.e); if (!was) return no("");
  const v = [(m.e.p[0] - was[0]) / __msK, (m.e.p[1] - was[1]) / __msK]; if (v[1] > __msC.up) return no("up");
  const next = A ? A.men.filter((x) => G.mt <= x.t0) : [];   // they had not gone yet and stay where they are
  if (P.recs.filter((r) => r !== m.e && (next.find((x) => x.e === r)?.a ?? r.path[0])[1] > -.55).length < 2) return no("line");   // seven on the line without him
  return { ok: 1, id: m.id, e: m.e, v, next };
}
function __msWhy(what, k) { return (k === "two" ? `Two moved at once. ${what} when set` : k === "up" ? `He turns upfield. ${what} when set` : k === "line" ? `He is on the line. ${what} when set` :  k === "back" ? `${what} when the back is there` : `${what} in a moment`); }

// ---- the way he runs
// Along the points with his own speed: as fast as his grip allows in the bend.
function __msWalk(pts, v0, top) {
  const q = [], ds = .05; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / ds)); for (let k = 0; k < n; k++) q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  q.push(pts[pts.length - 1]); const n = q.length, W = 9, v = q.map((p, i) => {
    const a = q[Math.max(0, i - W)], b = q[Math.min(n - 1, i + W)], x = p[0] - a[0], y = p[1] - a[1], z = b[0] - p[0], w = b[1] - p[1], l = Math.hypot(x, y), m = Math.hypot(z, w); if (l < .1 || m < .1) return top;
    const turn = Math.abs(Math.atan2(x * w - y * z, x * z + y * w)) / ((l + m) / 2); return Math.min(top, Math.max(turn * (l + m) / 2 > 1.4 ? .7 : 2.6, Math.sqrt(__msC.turn / Math.max(.01, turn))));
  });
  const L = (i) => Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
  for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * __msC.brake * L(i + 1)));
  v[0] = Math.max(.6, v0); for (let i = 1; i < n; i++) v[i] = Math.max(Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * __msC.a * L(i))), Math.sqrt(Math.max(.36, v[i - 1] ** 2 - 2 * 22 * L(i))));
  const s = [q[0][0], q[0][1]]; let t = 0, next = __msK; for (let i = 1; i < n; i++) { const d = L(i) / ((v[i] + v[i - 1]) / 2 || 1); while (next <= t + d) { const u = (next - t) / d; s.push(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u); next += __msK; } t += d; }
  return { s, v: v[n - 1], t };
}
// The game's own way of running a route, but he is already moving.
function __msGo(e, t, c) {
  const n = e.length, s = [], r = [0]; let o = 0, a = e[0].slice();
  for (let d = 0; d <= 8 / __msK; d++) {
    s.push(a[0], a[1]); if (o >= n - 1) continue; const f = e[o + 1], u = Math.hypot(f[0] - a[0], f[1] - a[1]); let m = t; const un = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    if (o + 2 < n && u < 1.5) { const v = un(f[0] - e[o][0], f[1] - e[o][1]), x = un(e[o + 2][0] - f[0], e[o + 2][1] - f[1]), j = v[0] * x[0] + v[1] * x[1]; m = t * (j > .75 ? 1 : j > -.2 ? .6 : .34); }
    c += (m - c) * Math.min(1, __msK * (m < c ? 9 : 3.6)); let p = c * __msK;
    for (; p > 0 && o < n - 1;) { const v = e[o + 1], x = Math.hypot(v[0] - a[0], v[1] - a[1]); if (p >= x) { a = v.slice(); p -= x; o++; r.push((d + 1) * __msK); } else { const j = un(v[0] - a[0], v[1] - a[1]); a = [a[0] + j[0] * p, a[1] + j[1] * p]; p = 0; } }
  }
  return { s, tv: r };
}
function __msJoin(ms, path, top, r) {
  const w = __msWalk(ms.way, Math.hypot(...ms.v), Math.max(top, Math.min(__msC.top, Math.hypot(...ms.v)))), q = r(__msGo(path, top, Math.min(top, w.v))), n = w.s.length / 2, f = n - w.t / __msK, g = q.s, on = []; for (let i = 0; i < g.length - 2; i++) on.push(g[i] + (g[i + 2] - g[i]) * f);   // the route goes on in the middle of a step
  // No turn sharper than legs can make: spread over a quarter of a second.
  const raw = [...w.s, ...on].slice(0, 2 * Math.round(8 / __msK) + 2), s = raw.slice(), sum = [[0], [0]]; for (let i = 0; i < raw.length; i++) sum[i % 2].push(sum[i % 2][i >> 1] + raw[i]);
  for (let i = 1; i < Math.min(n + 40, raw.length / 2 - 16); i++) { const W = Math.min(i, 14, n + 40 - i); for (const a of [0, 1]) s[2 * i + a] = (sum[a][i + W + 1] - sum[a][i - W]) / (2 * W + 1); }
  return { s, tv: q.tv.map((t) => t + w.t), msLead: w.t };
}
function __msRun(e, X, path, top, r, o) {
  const ms = __msOf(e, X.id); if (!ms) return r;
  X.msWay = [...ms.way, ...X.path.slice(1)]; X.art = X.msWay.map((p) => [p[0], p[1]]);
  return __msJoin(ms, path, top, (q) => (o ? __pbRun(q, o) : q));
}
function __msBack(e, ck) { const ms = __msOf(e, "R"); return !ms || !ck ? ck : { ...ck, t0: 0, ...__msJoin(ms, ck.path, 7.6 * __stPace(e, null), (q) => q) }; }
// Snapped while he is still behind the line: there is no time left for his own route, so he swings out for a short one.
function __msRoute(e, id, r) { return __msOf(e, id)?.swing && !__pbT.routes[r]?.blk && __pbT.book[e.ck]?.scr !== id ? "hotout" : r; }
// His man has to chase him, and sometimes gets stuck in traffic. A man in zone has to pass him on.
function __msOpen(e, o) {
  const ms = __msOf(e, o.id); if (!ms || o.a <= .25 && !ms.swing || __pbT.book[e.ck]?.scr === o.id) return; const c = __msC, k = Math.min(1, Math.abs(ms.v[0]) / 7), man = /^c(0|1|2m)$/.test(e.cov);
  o.a = Math.min(1, o.a + k * (man ? c.man[0] + (c.man[1] - c.man[0]) * __msLuck(e, 3) + (__msLuck(e, 4) < c.stuck[0] ? c.stuck[1] : 0) : o.depth < 9 ? c.zone : 0));
}
// Everybody is where he was when the ball was snapped.
function __msEnd(P) {
  const ms = P.sn?.mo?.ms; if (!ms) return P;
  for (const d of P.defs) { const q = ms.defs[d.id]; if (q) { d.pre = [q[0], q[1]]; d.p = [q[0], q[1]]; d.lp = [q[0] - q[2] * __msK, q[1] - q[3] * __msK]; } }
  const e = ms.id === "R" ? P.rb : P.rec[ms.id]; e.p = [...ms.p]; e.ms = 1; return P;
}

// ---- where he turns upfield, and how he gets there
function __msSpot(P, id, p, v) {
  const u = p[0] - __msMid, dir = Math.abs(v[0]) < .8 ? 0 : Math.sign(v[0]), x = u + dir * Math.min(3.2, Math.max(.9, Math.abs(v[0]) * .42)), c = __msC, T = c.tackle; let to = x;
  if (Math.abs(x) < T || dir && Math.sign(x) !== Math.sign(u) && Math.abs(u) > 1) to = dir * u < -T - Math.max(.7, v[0] ** 2 / 24 + .4) ? -dir * T : (dir || Math.sign(u) || 1) * T;
  // Not on top of somebody else's start.
  const s = Math.sign(to) || 1, busy = P.recs.filter((r) => r.id !== id).map((r) => r.path[0][0] - __msMid); for (let i = 0; i < 12 && busy.some((b) => Math.abs(b - to) < 1.7); i++) to += .4 * (dir || s);
  return __msMid + Math.max(-24.5, Math.min(24.5, to));
}
function __msWay(P, p, v, to, t, q, rb) {
  const l = Math.hypot(t[0] - to[0], t[1] - to[1]) || 1, up = [(t[0] - to[0]) / l, (t[1] - to[1]) / l], far = Math.abs(to[0] - p[0]), dir = Math.sign(to[0] - p[0]) || 1, sp = Math.hypot(...v), pull = Math.min(1.3, Math.max(.4, far * .4), Math.max(0, (to[1] - p[1] - .1) / Math.max(.4, up[1])));
  const drops = __bf[__bfS(P.sn)].drop ?? [null], qs = q ? [q] : P.pa ? [(T) => __paQ(P, T)] : drops.map((d) => (T) => [__msMid, __bfCurve(P.sn, d, T)]); /* his drop can still change with the new timing */ rb ??= (T) => (P.pa && !P.ck ? __paBack(P, T) : P.ck ? $route(P.ck, T - P.ck.t0) : P.rb.p); let best = null;
  const inside = far > 4 && Math.min(p[0] * dir, to[0] * dir) < (__msMid + 6 * dir) * dir && (p[0] - __msMid) * dir < 5;
  for (const y of inside ? [0, -.5, -1, -1.6, -2.3, -3, -4, -5, .6].map((d) => p[1] + d) : [p[1]]) {
    const mid = inside ? [.3, .55].map((k) => [p[0] + dir * far * k, y]) : [], run = Math.min(far * .3, 1.2, sp * .2);
    const way = __moWay([[...p], ...(run > .15 ? [[p[0] + Math.sign(v[0]) * run, p[1] + (v[1] / (sp || 1)) * run]] : []), ...mid, [to[0] - up[0] * pull, to[1] - up[1] * pull], [...to]]).map((a) => [a[0], a[1]]);
    if (!inside) return way;
    const w = __msWalk(way, sp, __msC.top); let near = 9; for (let i = 0; i < w.s.length / 2; i += 4) { const a = [w.s[2 * i], w.s[2 * i + 1]], T = i * __msK; for (const [b, r] of [...qs.map((f) => [f(T), 0]), ...(P.rb.msMe ? [] : [[rb(T), .1]]), ...P.ol.map((o) => [[o.x0, -1 - 1.2 * Math.min(1, T / .4) - .35 * T], -.12])]) near = Math.min(near, Math.hypot(a[0] - b[0], a[1] - b[1]) + r); }
    const cost = Math.max(0, 1.2 - near) * 6 + Math.abs(y - p[1]) * .5 + Math.max(0, -5.5 - y) * .4; if (!best || cost < best.cost) best = { cost, way, near };
  }
  return best.way;
}

// ---- the snap
function __msKind() { return typeof __rcOn === "function" && __rcOn() ? "Run" : "Snap"; }   // the call that is drawn (runcall.mjs)
// Builds the play again with him on the run and does fn (snap or run). what: "Snap" or "Run". 1 when it happened, else the reason why not.
function __msTry(fn, what) {
  const L = __msLegal(); if (!L.ok) return L.why; const G = $game, P = G.P, { id, e, v, next: later } = L, old = G.snaps[G.i], cpu = __moCpuBall(), in_ = id === "R" && !old.mo?.rb;
  let call = cpu ? P.ruCall : what === "Run" ? __rcCall(P) : null;
  if (id === "R" && (what === "Run" || in_ && (P.pa || !P.ck))) return "back";
  // You get the run that is drawn. One he would have to carry himself, but cannot from here, waits until he is set.
  const s = Math.sign(v[0]), sweep = !later.length && id !== "Y" && id !== "R" && Math.abs(v[0]) >= 3 && (e.p[0] - __msMid) * s <= -1.3, no = (c) => __rk[c.id].who === "jet" ? !sweep || !cpu && (c.s !== s || __rkRunner(P, s) !== e) : __rk[c.id].who === "around" && __rkRunner(P, c.s) === e;
  const go = (c) => { const last = (__vs.v.runs ?? []).slice(-6); return { ...c, share: last.reduce((a, b) => a + b, 0) / Math.max(4, last.length), past: __vs.v.rl ?? [] }; };
  const defs = {}; for (const d of P.defs) { const w = G.msPrev.get(d) ?? d.p; let x = (d.p[0] - w[0]) / __msK, y = (d.p[1] - w[1]) / __msK; const l = Math.hypot(x, y); if (l > 9) { x *= 9 / l; y *= 9 / l; } defs[d.id] = [d.p[0], d.p[1], x, y]; }
  if (what === "Run" && !call || call && no(call)) return "wait";
  // A jet sweep for the man who is running: he just keeps going and takes it.
  if (call && __rk[call.id].who === "jet") {
    P.msJet = { s, id }; P.ruCall = go({ id: "jet", s });
    P.jet = { v: [...v], w: new Map(P.defs.map((d) => [d, { v: [defs[d.id][2], defs[d.id][3]] }])) }; G.moQ = null; G.moA = null; G.mt = .2; G.chip = "Jet sweep"; $draw(); return 1;
  }
  const mir = (x) => (P.sn.mir ? 53.3 - x : x), b = P.moD.base ?? P.moD, mo = old.mo, note = { f: b.n, at: { ...(mo?.at ?? {}) }, rb: mo?.rb, bunch: mo?.bunch ?? 0 }, ms = { id, p: [e.p[0], e.p[1]], v, defs };
  for (const x of later) { const u = mir(x.a[0]); if (x.id !== "R") note.at[x.id] = [u, x.a[1], __moSide(u)]; else note.rb = Math.abs(u - __msMid) > 9 ? [u, x.a[1]] : 0; }
  let to; if (in_) to = [...P.ck.path[0]]; else { const x = __msSpot(P, id, e.p, v); to = [x, -1]; const u = mir(x); if (id === "R") note.rb = [u, -1]; else note.at[id] = [u, -1, __moSide(u)]; }
  if (id === "R") P.rb.msMe = 1; const next = in_ ? P.ck.path[1] : [to[0], to[1] + 3];
  ms.way = __msWay(P, ms.p, v, to, next); if (id !== "R") ms.swing = __msWalk(ms.way, Math.hypot(...v), __msC.top).t > __msC.late ? 1 : 0;
  // A man who came to block still does, if he is on the right side for it already.
  const bk = mo?.bk, side = bk && (P.sn.mir ? -bk.s : bk.s); if (bk && (bk.id !== id || /cut|keep/.test(bk.how) || Math.sign(to[0] - __msMid) === side)) note.bk = bk; if (mo?.pb) note.pb = mo.pb;
  note.ms = ms; const seen = G.mo === old, prot = G.prot, q = G.moQ?.key === __moKey() ? G.moQ.chip : G.chip, ai = cpu ? __vs.ai : null;
  G.phase = "pre"; let ok = false; try { ok = __vs.across(note, 1); } catch { ok = false; } if (!ok) { G.phase = "motion"; return "wait"; }
  const Q = G.P; __msEnd(Q); __moSame(P, Q); if (Q.rbc) { const d = Q.rbc, w = defs[d.id]; if (w) { d.pre = [w[0], w[1]]; d.p = [w[0], w[1]]; } }
  if (Q.recs.some((r) => r.star)) for (const r of Q.recs) if (r.id === id) r.trail = [];
  if (cpu && P.ruCall) Q.ruCall = P.ruCall;
  if (ai?.to?.r) { const r = Q.recs[ai.to.i]; ai.press += r.ideal - ai.to.r.ideal; ai.to = { ...ai.to, r }; }
  if (seen) G.mo = G.snaps[G.i]; G.moQ = null; G.moA = null; G.chip = q; G.msN = (G.msN ?? 0) + 1; if (what === "Run") { Q.ruCall = go(call); __mg.hike(); } else fn(); return 1;
}
function __msStep(P) {
  const G = $game, vs = G.mode === "vs"; if (vs) { if (G.mt < .0125) { G.msGo = null; G.msAt = performance.now(); } const m = G.msPrev = new Map(); for (const e of [...P.recs, P.rb, ...P.defs]) m.set(e, [e.p[0], e.p[1]]); }
  __moStep0(P); if (!vs || G.phase !== "motion") return;
  if (__moCpuBall()) return __msCpu();
  const q = G.moQ; if (q?.key === __moKey() && q.snap && !G.P.ruCall) { const w = __msTry(q.fn, __msKind()); if (w && w !== 1) { const c = __msWhy("Snap", w); if (c !== G.chip) { G.chip = c; $draw(); } } }
}
// The computer now and then does it too, more on the harder levels. Decided by the play itself.
function __msCpu() {
  const G = $game, P = G.P, A = __moAll(P); if (!A?.fresh || P.ruCall && __rk[P.ruCall.id].who === "jet") return;
  const g = G.msGo ??= { on: __moLuck(P, 41) < (__msC.cpu[__vs.v?.level] ?? .25), at: .2 + .5 * __moLuck(P, 42) }; if (!g.on) return;
  const m = A.men.find((x) => x.main); if (!m || G.mt < m.t0 + m.T * g.at) return;
  __msTry(() => __mg.hike(), "Snap");
}

// ---- running plays: he keeps going, turns the corner and blocks, or draws his man away
function __msPlan(k, P) {
  const ms = P.sn?.mo?.ms, e = ms && (ms.id === "R" ? P.rb : P.rec[ms.id]); if (!e || k.who === e) return k;
  let x = k.blk.find((b) => b.e === e); if (!x) k.blk.push(x = { e, d: null, push: [0, .3], t: 0, until: 0, might: 1, deep: 1 }); const v = Math.hypot(...ms.v), ln = (l) => (T) => { let i = 1; while (i < l.length - 1 && l[i][0] < T) i++; const a = l[i - 1], b = l[i], u = Math.min(1, Math.max(0, (T - a[0]) / (b[0] - a[0] || 1))); return [k.X(a[1] + (b[1] - a[1]) * u), a[2] + (b[2] - a[2]) * u]; };
  // The passer and the runner cross in the middle: he goes around them.
  const run = k.who === P.rb && k.way ? [[0, ...k.way[0]], [k.mesh, ...k.way[k.way.length - 1]], [k.mesh + .7, k.play.aim, 0]] : [[0, k.U(P.rb.p), P.rb.p[1]], [1, k.U(P.rb.p), P.rb.p[1]]], end = ms.way[ms.way.length - 1];
  const way = __msWay(P, ms.p, ms.v, end, [end[0], end[1] + 3], ln(k.qb), ln(run));
  Object.assign(x, { v: [...ms.v], t0: 0, set: 0, help: null, lead: 0, off: 0, sp: Math.max(5.8, Math.min(7.6, v)), via: way.filter((_, i) => i > 3 && i % 8 === 0 || i === way.length - 1).map((p) => [k.U(p), p[1]]) }); return k;
}
}
