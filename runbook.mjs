// The run plays and where the quarterback and the back line up. Pasted into the game by runs.mjs. Written up in PLAYS.md.
//
// BACKFIELD: one letter per snap, on the play as sn.bf (none means shotgun, so the daily never changes).
//   qb, back: yards behind the line before the snap. drop: [steps, how deep, seconds until his feet are set].
//   In the game: __bfS(sn) the letter, __bfQ(sn) where the passer stands, __bfY(P, t) how deep he is t seconds after the snap,
//   __bfDrop(P) the drop he takes on this play, P.bfStop = t cuts it short.
export const backfield = {
  g: { n: "Shotgun", qb: -5 },
  p: { n: "Pistol", qb: -4, back: -7, drop: [[1, 6.4, .6]] },
  u: { n: "Under center", qb: -1.9, back: -6.8, drop: [[3, 5.3, .95], [5, 6.9, 1.4], [7, 8.2, 1.9]] },
  i: { n: "I formation", qb: -1.9, back: -7.4, drop: [[3, 5.3, .95], [5, 6.9, 1.4], [7, 8.2, 1.9]] },
  // How often each is used: [shotgun, pistol, under center, I]
  mix: { goal: [10, 10, 38, 42], short: [14, 16, 37, 33], first: [42, 22, 24, 12], normal: [44, 20, 25, 11], long: [58, 18, 20, 4], third: [80, 13, 7, 0] },
};

// THE RUNS, all drawn to the right; the other way is a mirror. u is yards to the right of the ball, y yards past the line.
//   from: backfields it works from. aim: where he hits the line. read: how far left and right of that he may go. via: spots he runs through first.
//   block: zone (all step the same way), reach (same, wide and flat), gap (block down, others pull), pass (show pass first), wedge (straight ahead).
//   pull: who leaves his spot (PT PG C BG BT, from the play side to the back side) and whether he leads or kicks out.
//   slow: extra seconds before a lineman, linebacker, safety or corner sees it. fool: they first go the wrong way for this long.
export const runBook = {
  iz: { n: "Inside zone", t: "Best against few up front", from: "gpui", aim: 1.5, read: [-3.6, 3.2], block: "zone", slow: { LB: -.12, S: -.25 }, w: 24 },
  oz: { n: "Outside zone", t: "Best against man coverage", from: "gpui", aim: 5.4, read: [-4.8, 4.6], via: [[2.6, -4.3]], block: "reach", slow: { S: -.05, CB: -.35 }, w: 20 },
  power: { n: "Power", t: "Best against a loaded front", from: "gpui", aim: 4, read: [-2.2, 2.4], block: "gap", pull: { BG: "lead" }, slow: { DL: .2, LB: .56, S: .3 }, w: 15 },
  counter: { n: "Counter", t: "Best when they chase", from: "gpui", aim: 4.4, read: [-2, 2.2], block: "gap", pull: { BG: "kick", BT: "lead" }, step: 1, slow: { DL: .25, LB: .6, S: .4 }, fool: .55, w: 12 },
  trap: { n: "Trap", t: "Best against a hard rush", from: "gpui", aim: .9, read: [-1.2, 1.4], block: "gap", pull: { BG: "trap" }, slow: { DL: .3, LB: .2 }, w: 7 },
  toss: { n: "Toss", t: "Best with safeties deep", from: "pui", aim: 8.6, read: [-2.6, 3.6], via: [[6.4, -5.2]], block: "reach", pull: { PT: "lead", PG: "lead" }, crack: 1, slow: { LB: -.08, S: -.25, CB: -.4 }, w: 9 },
  draw: { n: "Draw", t: "Best when they drop deep", from: "gp", aim: .8, read: [-2.8, 2.8], block: "pass", slow: { DL: .8, LB: .75, S: .5, CB: .2 }, w: 3 },
  jet: { n: "Jet sweep", t: "Best against a packed middle", from: "gpui", aim: 8.6, read: [-3, 4], via: [[5, -3.4]], block: "reach", who: "jet", slow: { LB: -.12, S: -.3, CB: -.4 }, w: 7 },
  around: { n: "End around", t: "Best when they chase", from: "gpui", aim: 8.8, read: [-3, 4], via: [[5, -4.6]], block: "away", pull: { PG: "lead" }, who: "around", slow: { DL: .3, LB: .15, S: .15 }, fool: .75, w: 3 },
  sneak: { n: "QB sneak", t: "Best for one yard", from: "ui", aim: .7, read: [-.8, .8], block: "wedge", who: "qb", w: 0 },
  qdraw: { n: "QB draw", t: "Best when they drop deep", from: "g", aim: .8, read: [-2.8, 2.8], block: "pass", who: "qb", slow: { DL: .7, LB: .5, S: .4, CB: .2 }, w: 2 },
};

/* eslint-disable */
// Pasted into the game after the helpers of runs.mjs. $names are the game's own.
export function engine() {
const __bfS = (sn) => __bf[sn?.bf]?.qb ? sn.bf : "g", __bfQ = (sn) => __bf[__bfS(sn)].qb;
// ---- where they stand, and the drop
function __bfRoll(sit, fm, form, roll) {
  if (fm === "empty") return null;
  const m = __bf.mix, w = sit.g <= 4 || sit.g <= 10 && sit.togo <= 3 ? m.goal : sit.togo <= 2 ? m.short : sit.down >= 3 ? (sit.togo >= 6 ? m.third : m.long) : sit.down === 1 && sit.togo <= 10 ? m.first : sit.togo >= 9 ? m.long : m.normal, hurry = sit.hs <= 120 && (sit.q === 2 || sit.sd < 0);
  const q = w.map((x, i) => x * (hurry && i ? .25 : 1) * (form === "S" && i > 1 ? .5 : 1) * (fm === "heavy" && i > 1 ? 1.5 : 1)); let r = roll * q.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 4; i++) if ((r -= q[i]) < 0) return [null, "p", "u", "i"][i]; return null;
}
// A play made for one of the two ways under center uses that one.
function __bfFit(b, bf) { return (bf === "u" || bf === "i") && b.uc ? b.uc : bf; }
function __bfAt(sn, x, y) { const b = __bf[__bfS(sn)].back; return b ? [26.65, b] : [x, y]; }
function __bfRoute(sn, s, path) { const b = __bf[__bfS(sn)].back; return b ? [[26.65, b], [26.65 + s * 3.2, b + .3], [26.65 + s * 7.8, -1.6], [26.65 + s * 10.4, .8]] : path; }
function __bfFor(sn, at) { const d = __bf[__bfS(sn)].drop; return d ? [...d].reverse().find((x) => x[2] <= at - .06) ?? d[0] : null; }
function __bfCurve(sn, d, t) { const q = __bfQ(sn); return d ? q - (d[1] + q) * (1 - (1 - Math.min(1, Math.max(0, (t - .05) / (d[2] - .05)))) ** 1.7) : -5 - 1.6 * (1 - (1 - Math.min(1, t / .45)) ** 3); }
// The drop fits the play: as many steps as he has time for before the best throw.
function __bfDrop(P) { if (P.drop !== undefined) return P.drop; const b = P.recs.find((r) => r.g === "B"); return (P.drop = __bfFor(P.sn, b ? b.ideal - (b.hw || 0) : 1.5)); }
function __bfY(P, t) {
  const d = __bfDrop(P); if (!d) return __bfCurve(P.sn, d, t);
  if (P.bfStop == null && P.hitch && $game.phase === "live" && $game.P === P) P.bfStop = P.hitch.t0;
  const s = P.bfStop ?? 1e9; if (t <= s) return __bfCurve(P.sn, d, t);
  const y = __bfCurve(P.sn, d, s), v = (y - __bfCurve(P.sn, d, s - .02)) / .02; return y + v * .09 * (1 - Math.exp(-(t - s) / .09));   // he plants his back foot
}
// Seconds he still needs before he can let go: under center he has to get away from the line first.
function __bfPlant(P, t) { const d = __bfDrop(P); return !d || t >= d[2] ? 0 : Math.max(.12, (P.sn.bf === "p" ? .3 : .55) - t); }
function __bfRush(P) { const d = P.sn && __bfDrop(P); return d ? Math.min(0, 6.6 - d[1]) : 0; }

// ---- choosing a run
const __rkDir = (s) => s > 0 ? "right" : "left", __rkName = (c) => __rk[c.id].who === "qb" ? __rk[c.id].n : `${__rk[c.id].n} ${__rkDir(c.s)}`;
const __rkU = (p, s) => (p[0] - 26.65) * s;
// The receiver who takes a jet sweep or an end around going to side s: he comes from the other side.
function __rkRunner(P, s) { return P.recs.filter((o) => o.id !== "Y" && !o.blk && __rkU(o.path[0], s) < -7.6).sort((a, b) => __rkU(b.path[0], s) - __rkU(a.path[0], s))[0] ?? null; }
function __rkOk(P, id, s) {
  const k = __rk[id], bf = __bfS(P.sn), x = __rkU(P.rb.p0 ?? P.rb.p, s); if (!k || P.look === "empty" || !k.from.includes(bf)) return false;
  if (bf === "g" && !k.who && x > 0) return false;                                 // from the shotgun he runs across in front of the passer
  if (id === "toss" && !P.recs.some((o) => __rkU(o.path[0], s) > 5 && __rkU(o.path[0], s) < 14)) return false;
  if (k.who) if (k.who !== "qb") { const o = __rkRunner(P, s); return !!o && __rkU(o.path[0], s) > -15.5 && (k.who !== "jet" || o.path[0][1] < -.55); }   // a man on the line may not be running at the snap
  return id !== "sneak" || P.sit.togo <= 2 || P.g <= 2;
}
// Men up close, and blockers for them, on one side.
function __rkEdge(P, s) { const n = (l) => l.filter((u) => u > .4 && u < 9).length; return n(P.recs.map((o) => __rkU(o.path[0], s))) - n(P.defs.filter((d) => d.lab !== "DL" && d.pre[1] < 8).map((d) => __rkU(d.pre, s))); }
function __rkBox(P) { return P.defs.filter((d) => d.pre[1] < 7.5 && Math.abs(d.pre[0] - 26.65) < 8.5).length; }
// Every run that works here, best first. roll: a number from 0 to 1 for each, so the order can vary. past: ids of your last runs.
function __rkList(P, past = [], roll = () => .5) {
  const { togo, down } = P.sit, g = P.g, box = __rkBox(P), close = togo <= 2 || g <= 3, far = down >= 3 && togo >= 6 || togo >= 13, out = [];
  for (const [id, k] of Object.entries(__rk)) {
    const s = [1, -1].filter((q) => __rkOk(P, id, q)).sort((a, b) => __rkEdge(P, b) - __rkEdge(P, a) || (roll(id + 1) < .5 ? 1 : -1))[0]; if (!s) continue;
    let w = k.w; if (box >= 7) w *= /power|counter|jet|toss/.test(id) ? 1.4 : id === "iz" ? .6 : 1; else if (box <= 6) w *= /iz|oz/.test(id) ? 1.25 : 1;
    if (close) w = id === "sneak" ? (togo <= 1 || g <= 1 ? 22 : 5) : w * (/power/.test(id) ? 2 : /iz/.test(id) ? 1.2 : /around|draw|jet/.test(id) ? .25 : .8);
    if (far) w *= /^draw/.test(id) ? 14 : id === "qdraw" ? 7 : /toss|jet|trap|counter/.test(id) ? 1 : .35;
    out.push({ id, s, w: w / (1 + 2.5 * past.slice(-5).filter((x) => x === id).length) });
  }
  return out.map((x) => ({ ...x, r: Math.pow(Math.max(1e-6, roll(x.id)), 1 / Math.max(.01, x.w)) })).sort((a, b) => b.r - a.r);
}
function __rkSeed(P) { return (id) => { let n = 7; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 9973; return Math.abs(Math.sin((P.sn.seed || 1) * .00017 + n * 12.9898) * 43758.5453) % 1; }; }
// The run you have: the one you chose, or the one that fits the situation.
function __rkNow(P = $game.P) {
  if (!P || P.look === "empty") return null; const c = P.sn.rk; if (c && __rkOk(P, c.id, c.s)) return c;
  if (P.rkMe === undefined) { const x = __rkList(P, __vs.v?.rl, __rkSeed(P))[0]; P.rkMe = x ? { id: x.id, s: x.s } : null; } return P.rkMe;
}
// For a small drawing: everybody's spot, the runner's path, the pullers and who blocks where. Yards from the left sideline and the line.
function __rkArt(P, c) {
  const k = __rk[c.id], X = (u) => 26.65 + c.s * u, spot = (o) => [o.path[0][0], o.path[0][1]], rb = P.rb.p0 ?? P.rb.p, m = k.who === "jet" || k.who === "around" ? __rkRunner(P, c.s) : null;
  const back = __rcPlan(P, c).path;
  const at = { PT: 4.4, PG: 2.2, C: 0, BG: -2.2, BT: -4.4 }, pull = Object.entries(k.pull ?? {}).map(([n, how]) => { const to = how === "kick" ? k.aim + 1.8 : how === "trap" ? k.aim + 1.3 : k.aim; return [[X(at[n]), -1], [X(at[n] + (at[n] < to ? .6 : 0)), -3], [X(to - .8), -3], [X(to), how === "lead" ? 3.4 : .6]]; });
  const sh = { zone: .9, reach: 1.6, gap: -.9, pass: 0, wedge: 0 }[k.block], blocks = Object.entries(at).filter(([n]) => !k.pull?.[n]).map(([n, u]) => [[X(u), -.8], [X(u + (k.block === "gap" && u < -1 ? 0 : sh)), 1.8]]);
  return { recs: P.recs.map((o) => ({ at: spot(o), path: o === m ? back : null })), rb: { at: [rb[0], rb[1]], path: m || k.who === "qb" ? null : back }, qb: k.who === "qb" ? back : null, pull, blocks };
}
// What the menu, the computer and the other parts use.
Object.assign(__vs, {
  runBook: __rk, runName: __rkName, runArt: __rkArt, runNow: __rkNow,
  // [{ id, s: 1 right or -1 left, n, t, art }], best first, for the snap on the field
  runList: (P = $game.P) => __rkList(P, __vs.v?.rl, __rkSeed(P)).map((x) => ({ id: x.id, s: x.s, n: __rkName(x), t: __rk[x.id].t, art: __rkArt(P, x) })),
  runPick: (id, s) => { const sn = $game.snaps?.[$game.i]; if (sn && $game.phase === "pre") { sn.rk = { id, s }; $game.P.sn.rk = sn.rk; $draw(); } },
});
// The computer: does it run, and what.
function __rkCpu(P, roll) {
  if (P.look === "empty") return null; const { togo, down, hs, q, sd } = P.sit, late = hs <= 120 && (q === 2 || sd < 0);
  const want = late ? .12 : down === 1 ? .46 : togo <= 2 ? .6 : down === 2 ? (togo >= 8 ? .3 : .44) : togo <= 4 ? .28 : .09; if (roll() > want) return null;
  const x = __rkList(P, __vs.v?.crl, roll)[0]; return x ? { id: x.id, s: x.s } : null;
}

// ---- the play itself
function __ruEase(u) { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }
// Who does what. Everything is worked out toward the play side: u is yards that way from the ball.
function __ruPlan(P, level, share, call, past = []) {
  const c = __ru, lv = __blRunLv(P, (__vs.v?.poss === "cpu" ? c.levelsCpu : c.levels)[level] ?? [1, 1]); let r = (P.sn.seed || 1) % 2147483646 + 1; for (let i = 0; i < 5; i++) r = (r * 16807) % 2147483647;
  if ((__rk[call.id].who === "jet" || __rk[call.id].who === "around") && !__rkRunner(P, call.s)) call = { id: "oz", s: call.s };
  const b = __rk[call.id], s = call.s, bf = __bfS(P.sn), gun = bf === "g", U = (p) => (p[0] - 26.65) * s, X = (u) => 26.65 + s * u, seen = Math.min(1, past.slice(-4).filter((x) => x === call.id).length * .3);
  const k = { rnd: () => (r = (r * 16807) % 2147483647) / 2147483647, lv, on: 0, st: new Map(), blk: [], tries: 0, spans: new Map(), steer: 0, cut: -9, share, id: call.id, s, play: b, name: __rkName(call), seen, U, X, via: (b.via ?? []).map((v) => [...v]), think: 0, lane: b.aim };
  const man = b.who === "jet" || b.who === "around" ? __rkRunner(P, s) : null; k.who = b.who === "qb" ? P.qb : man ?? P.rb; k.aim = X(b.aim);
  // The exchange: when and where he gets the ball, his way there, and what the passer does. qb: [seconds, u, y].
  const q0 = [U(P.qb.p), P.qb.p[1]], w = k.who.p, from = [U(w), w[1]];
  if (b.who === "qb") { k.mesh = call.id === "sneak" ? .12 : .72; k.way = null; k.qb = call.id === "sneak" ? [[0, ...q0], [.12, ...q0]] : [[0, ...q0], [.45, 0, -6.3], [.72, .1, -6.1]]; }
  else if (b.who === "jet") { const y = gun ? -3.9 : bf === "p" ? -2.95 : -3.3; k.way = [from, [-1, y]]; k.mesh = Math.max(.16, Math.hypot(from[0] + 1, from[1] - y) / 7.4); k.even = 1; k.qb = [[0, ...q0], [Math.max(.15, k.mesh), -.1, gun ? -5 : bf === "p" ? -4 : -2.2], [k.mesh + .3, -.3, gun ? -5.2 : bf === "p" ? -4.3 : -2.7]]; }
  else if (b.who === "around") { k.way = [from, [from[0] + 1.5, from[1] - 1.2], [-5, -6], [-3, -6.1]]; const l = k.way.reduce((a, p, i) => i ? a + Math.hypot(p[0] - k.way[i - 1][0], p[1] - k.way[i - 1][1]) : 0, 0); k.mesh = Math.max(1.15, .2 + l / 8); k.qb = [[0, ...q0], [.55, -.6, gun ? -5.4 : -4.4], [k.mesh, -2, -5.4], [k.mesh + .3, -2.1, -5.4]]; }
  else if (call.id === "toss") { k.mesh = .81; k.way = [from, [2, from[1] + .1], [4.6, from[1] + .5]]; k.toss = .24; k.qb = [[0, ...q0], [.24, -.1, q0[1] - .9], [.8, -.5, q0[1] - 1.6]]; }
  else {
    const late = b.block === "pass" ? .42 : 0, step = b.step ? .27 : 0, wide = b.block === "reach" ? 1.1 : 0, to = gun ? [-1.25, -5] : [.8 + wide, bf === "p" ? -5.1 : -5];
    k.mesh = (gun ? .5 : bf === "p" ? .6 : bf === "u" ? .68 : .78) + late + step; k.way = [from, ...(b.step ? [[from[0] - (gun ? .5 : .9), from[1] + .25]] : []), to]; k.wait = late + .08;
    const y = gun ? -5.5 : to[1] + .35; k.qb = [[0, ...q0], ...(late ? [[.4, 0, gun ? -5.9 : -5.4]] : []), [k.mesh, to[0] - (gun ? -1 : .95), y], [k.mesh + .16, to[0] - (gun ? -1 : .95), y - .1]];
  }
  // The defense: how fast each man is and how long he needs to see it is a run. Pullers and a play they know give it away.
  const mid = 26.65, near = P.defs.filter((d) => d.p[1] < 9 && Math.abs(d.p[0] - mid) < 10), front = near.filter((d) => d.lab === "DL" || d.p[1] < 3.4 && Math.abs(d.p[0] - mid) < 8.8).sort((a, z) => U(z.p) - U(a.p)), second = near.filter((d) => !front.includes(d));
  k.box = __rkBox(P); k.have = 5 + P.recs.filter((o) => Math.abs(o.path[0][0] - mid) < 7.5).length;
  for (const d of P.defs) {
    const lab = c.def[d.lab] ? d.lab : "S", mine = /^[XHYZ]$/.test(d.role.m ?? ""), it = mine ? P.recs.find((o) => o.id === d.role.m) : null, late = b.slow?.[lab] ?? 0, slow = late > 0 ? late * (1 - seen) : late;
    let wait = d.role.r ? (lab === "DL" ? .05 : k.mesh * .75) : c.wait[lab] * (1 - c.keyed * Math.max(0, share - .35) / .65) * (1 - .5 * seen) * (.85 + .3 * k.rnd()) - (b.pull && lab === "LB" ? .06 : 0) + slow;
    if (it && it === man) wait = b.who === "jet" ? .1 : Math.min(wait, .5);
    const has = it ?? __eyHas(d, P), eye = has && has !== k.who ? { eye: 1, base: Math.max(.2, wait - Math.min(0, slow)), slow: __eyLevel() * (1 - c.keyed * Math.max(0, share - .35) / .65) * (.8 + .4 * k.rnd()) } : null;
    k.st.set(d, { lab, wait, man: it, ...eye, ...(eye ? { man: has } : {}), v: [...(P.jet?.w.get(d)?.v ?? [0, 0])], sp: c.def[lab] * lv[0] * (.96 + .08 * k.rnd()), miss: -9, tried: -9 });
  }
  // The blockers. push: which way he moves his man (toward the play side, downfield), yards a second.
  const zone = b.block === "zone", reach = b.block === "reach", gap = b.block === "gap", pass = b.block === "pass", names = ["PT", "PG", "C", "BG", "BT"], ol = [...P.ol].sort((a, z) => U(z.p) - U(a.p)), pull = {}, used = new Set();
  const add = (e, d, o) => { if (d) used.add(d); k.blk.push({ e, d, sp: 5.4, push: [0, .45], v: [0, 0], t: 0, until: 0, off: 0, t0: 0, might: .55 + .9 * k.rnd(), ...o }); };
  names.forEach((n, i) => { if (b.pull?.[n]) pull[n] = ol[i]; });
  // A man who came over in motion to block (runcall.mjs) is part of the line. As a lead man he goes through the hole first.
  const H = __rcHelper(P), lead = H?.how === "lead" && H.e !== k.who ? H.e : null;
  const line = [...ol.filter((e) => !Object.values(pull).includes(e)), ...P.recs.filter((o) => o !== k.who && o !== lead && Math.abs(U(o.p)) < (o === H?.e ? 9.5 : 7.8))], keep = [];
  // A man left alone on purpose: the pulling guard comes for him.
  const kick = b.pull && Object.values(b.pull).includes("kick") ? front.find((d) => U(d.p) > 3) : b.pull && Object.values(b.pull).includes("trap") ? [...front].reverse().find((d) => U(d.p) > .6) : null; if (kick) keep.push(kick);
  const shift = (u) => b.block === "away" ? (u > 3 ? .6 : -.3) : zone ? .7 : reach ? 1.3 : gap ? (u > 5.4 && !kick ? 0 : u > .5 ? -.9 : u > -1 ? (b.pull?.BG ? -1.9 : -1) : -.4) : 0, pairs = [];
  for (const e of line) for (const d of front) if (!keep.includes(d)) { const g = Math.abs(U(e.p) + shift(U(e.p)) - U(d.p)); if (g < 5) pairs.push([g, e, d]); }
  pairs.sort((a, z) => a[0] - z[0]); const busy = new Set();
  for (const [, e, d] of pairs) if (!busy.has(e) && !used.has(d)) {
    busy.add(e); const u = U(e.p), out = gap && (u > 5.4 || d === front[0] && U(d.p) > 4) && !kick;
    add(e, d, { push: b.block === "away" ? [u > 3 ? .5 : -.7, .3] : zone ? [.55, .5] : reach ? [1.5, .15] : pass ? [U(d.p) > k.play.aim ? 1.3 : -1.3, .1] : gap ? (out ? [.9, .3] : u > .5 ? [-.7, .55] : [-.35, .3]) : [0, .95], t0: pass ? .3 : 0, set: pass ? 1 : 0, long: reach ? -.1 : 0 });
  }
  // The rest help on the next man over, then climb to a linebacker.
  const free = () => second.filter((d) => !used.has(d)), closest = (u, y, l, far = 9) => l.map((d) => [Math.hypot(U(d.p) - u, (d.p[1] - y) * .7) - (d.role.r && d.lab !== "DL" ? 2.5 : 0), d]).filter((x) => x[0] < far).sort((a, z) => a[0] - z[0])[0]?.[1];
  for (const [n, e] of Object.entries(pull)) {
    const how = b.pull[n], u = U(e.p), y = gun ? -2.5 : -2.3;
    if (how !== "lead") { add(e, kick, { sp: 6.8, via: [[u + .5, y]], push: [how === "trap" ? 1.5 : 1.3, .2], pull: 1, long: .1 }); continue; }
    const wide = b.aim > 6, to = wide ? closest(n === "PT" ? b.aim + 3 : b.aim - 1, 4, P.defs.filter((d) => !used.has(d) && d.lab !== "DL" && d.p[1] < 11), 14) : closest(b.aim + .4, 4, free());
    add(e, to, { sp: wide ? 6.9 : 7.3, via: wide ? [[u + 1, k.who === P.rb ? -2.2 : -2.6], [b.aim - (n === "PT" ? .2 : 1.6), -1.8]] : [[u + .5, y], [b.aim - 1.3, y + .1], [b.aim - .1, -.2]], push: wide ? [.6, .7] : [.4, .6], deep: 1, pull: 1, lead: 1, long: .25 });
  }
  if (lead) { const wide = b.aim > 5, d = closest(b.aim + (wide ? .8 : .3), 4, free()); if (d) add(lead, d, { sp: 6.6, via: wide ? [[b.aim - .6, -1.4]] : [[b.aim + .1, -1]], push: [.35, .6], deep: 1, pull: 1, lead: 1, long: .1 }); }
  if (b.crack || H?.how === "crack" && H.e !== k.who) { const o = P.recs.filter((x) => x !== k.who && U(x.p) >= 7.8).sort((a, z) => U(a.p) - U(z.p))[0], d = o && closest(5.5, 2, [...front, ...second].filter((x) => !used.has(x) && U(x.p) > 2), 9); if (d) { busy.add(o); add(o, d, { sp: 6.4, push: [-.6, .3], deep: 1, long: .15 }); } }
  for (const e of line) {
    if (busy.has(e)) continue; const u = U(e.p), help = zone || gap || b.block === "wedge" ? closest(u + shift(u), 1, front.filter((d) => used.has(d)), 3) : null;
    const d = closest(u + (zone ? 1 : reach ? 2.4 : gap ? (u > .5 ? -2 : .5) : 0), 5, free()); busy.add(e);
    if (d || help) add(e, d, { sp: 6, deep: 1, help, t0: d?.role.r ? .1 : help ? .5 + .2 * k.rnd() : pass ? .45 : 0, set: pass ? 1 : 0, push: reach ? [.8, .4] : [U(d?.p ?? [mid]) > b.aim ? .5 : -.5, .5] });
  }
  for (const o of P.recs) if (!busy.has(o) && o !== k.who) { const d = P.defs.filter((x) => !used.has(x) && x.lab !== "DL" && Math.hypot(x.p[0] - o.p[0], x.p[1] - o.p[1]) < 9.5).sort((a, z) => Math.hypot(a.p[0] - o.p[0], a.p[1] - o.p[1]) - Math.hypot(z.p[0] - o.p[0], z.p[1] - o.p[1]))[0]; add(o, d ?? null, { sp: 5.8, deep: 1, t0: pass ? .5 : 0, set: pass ? 2 : 0 }); }
  // The man who came over to block got a running start, and the men beside him have one less to worry about. Cutting off the back side helps everybody there.
  if (H?.how === "cut") for (const [d, m] of k.st) if (U(d.p) < -1) m.wait += .16;
  if (H) for (const x of k.blk) { const u = U(x.e.p), own = x.e === H.e; if (own) x.might += .3; if (own || Math.abs(u - U(H.e.p)) < 4.6 || H.how === "cut" && u < 0) x.long = (x.long ?? 0) + (H.how === "lead" ? .1 : own || H.how === "cut" ? .4 : .2); }
  // Nobody blocks the man on the back side: he has to make sure the passer has not kept it.
  if (!pass) for (const d of front) if (!used.has(d) && U(d.p) < -4) k.st.get(d).wait += .45 * (1 - k.seen);
  if (b.who === "around") for (const x of k.blk) x.long = (x.long ?? 0) + .9 * (1 - k.seen);
  // The back without the ball sells the fake or leads.
  if (k.who !== P.rb) { const f = b.who === "qb" ? s : -s, u = b.who === "around" ? 3 : 1; add(P.rb, b.who === "qb" ? closest(b.aim, 4, free()) : null, { sp: 5.6, via: [[f * s * u, -3.2], [f * s * (u + .6), .4]], deep: 1, t0: b.who === "qb" ? .3 : b.who === "jet" ? k.mesh + .25 : .05, set: 3, fake: 1 }); }
  if (typeof __adRun === "function") __adRun(P, k);   // they expect a run, or they do not (adapt.mjs)
  return k;
}
function __ruStep(t) {
  const G = $game, P = G.P; if (!P || !["live", "after"].includes(G.phase)) return false;
  if (!P.ru && P.ruCall && G.phase === "live") P.ru = __ruPlan(P, __vs.v?.level, P.ruCall.share ?? 0, P.ruCall, P.ruCall.past);
  if (!P.ru && G.phase === "live" && __ruCross(P, t)) return true;
  const k = P.ru; if (!k) return false;
  const c = __ru, dt = 1 / 120, b = k.who, X = k.X, qb = b === P.qb;
  if (!k.on) {
    k.on = 1; if (!G.sim) __rgSpot(P); k.from = [b.p[0], b.p[1]]; k.v = [0, 0]; for (const [d, m] of k.st) { m.at = [d.p[0], d.p[1]]; } G.aim = null; G.call = null; G.ball = null; G.bp = null; G.thr = null; G.slo = null; G.brk = null; G.hint = null; if (typeof __slAim !== "undefined") __slAim = null;
    G.ev = { kind: "check", run: 1, tRel: 0, at: 0, to: [k.aim, 0], yds: 0, td: false, box: k.box, have: k.have, play: k.name, id: k.id, ...(qb ? { qb: 1 } : {}) }; G.phase = "after"; G.tA = k.mesh; G.whistle = 1e9; G.car = null; G.chip = k.name; if (!G.sim) $draw();
  }
  // The passer: to the exchange, then two hard steps the other way as if he still had it.
  if (!qb) {
    const l = k.qb, i = l.findIndex((x) => x[0] > t), z = l[l.length - 1];
    if (i > 0) { const a = l[i - 1], e = l[i], u = __ruEase((t - a[0]) / (e[0] - a[0])); P.qb.p = [X(a[1] + (e[1] - a[1]) * u), a[2] + (e[2] - a[2]) * u]; }
    else { const u = Math.min(1, (t - z[0]) / 1.1), w = 1 - (1 - u) * (1 - u); P.qb.p = [X(z[1] - 2.8 * w), z[2] - .7 * w]; }
  }
  if (t < k.mesh) {
    if (qb) { const l = k.qb, i = Math.max(1, l.findIndex((x) => x[0] > t)), a = l[i - 1], e = l[i] ?? a, u = e === a ? 1 : __ruEase((t - a[0]) / (e[0] - a[0])), was = b.p; b.p = [X(a[1] + (e[1] - a[1]) * u), a[2] + (e[2] - a[2]) * u]; k.v = [0, 0]; }
    else {
      const w0 = k.even ? 0 : k.wait ?? .08, u = Math.max(0, (t - w0) / (k.mesh - w0)), l = k.way, len = l.map((p, i) => i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), all = len.reduce((a, x) => a + x, 0); let d = all * (k.even ? u : u ** (k.toss || k.play.who === "around" ? 1.2 : 1.35)), i = 1;
      if (k.play.step) d = u < .42 ? len[1] * __ruEase(u / .42) : len[1] + len[2] * Math.min(1, (u - .42) / .58) ** 1.6;   // the counter step: he plants his foot before he comes back
      while (i < l.length - 1 && d > len[i]) d -= len[i++]; const f = Math.min(1, d / (len[i] || 1)), was = b.p; b.p = [X(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f), l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f];
      k.v = [(b.p[0] - was[0]) / dt, (b.p[1] - was[1]) / dt];
    }
  } else if (!k.done) { if (!G.car) { if (k.play.who === "jet" || k.play.who === "around") G.call = { e: b, txt: k.play.n + "!", c: "#a8740f", t0: t, rc: 1 }; G.car = b; b.run = { a: [b.p[0], b.p[1]], b: [k.aim, 0], t0: t, t1: 1e9 }; } __ruCarry(P, k, t, dt); }
  else { const d = k.done, u = __caGlide(d, Math.min(1, Math.max(0, (t - d.t) / (d.slow ?? .22)))); b.p = [d.a[0] + (d.b[0] - d.a[0]) * u, d.a[1] + (d.b[1] - d.a[1]) * u]; }
  __blSlant(P, k, t, dt); __ruBlocks(P, k, t, dt); __ruChase(P, k, t, dt); __ruRoom(P, k, dt); if (G.sim) return true;   // the same play once more, to see what it was worth (rungrade.mjs)
  if (G.call?.rc && t > G.call.t0 + 1.4) G.call = null;
  if (t >= k.mesh) G.bp = [b.p[0] + .35, b.p[1], 1.15, 1, 0];
  else if (k.toss && t >= k.toss) { const a = (k.pit ??= [P.qb.p[0], P.qb.p[1]]), u = (t - k.toss) / (k.mesh - k.toss); G.bp = [a[0] + (b.p[0] - a[0]) * u, a[1] + (b.p[1] - a[1]) * u, 1.1 + .7 * Math.sin(Math.PI * u), 1, 0]; }
  G.camT = Math.max(typeof __slView === "function" && b.p[1] < 6 ? __slView() : 0, Math.min(b.p[1] - 11, Math.max(0, P.g - 12))); G.k = (G.k || 0) + 1;
  __rgStep(P, t); $rec(); if (t >= G.whistle) $end.whistle();
  return true;
}
// Where the play sends him while he is behind the line: first through its landmarks, then into the best gap it allows.
function __ruLane(P, k, t) {
  const b = k.who.p, pl = k.play, u = k.U(b), y = b[1];
  while (k.via.length && (Math.hypot(u - k.via[0][0], y - k.via[0][1]) < 1 || u > k.via[0][0] - .3)) k.via.shift();
  if (k.via.length) return k.via[0];
  if (t >= k.think) {
    k.think = t + .08; let best = -1e9, pick = k.lane;
    for (let a = pl.aim + pl.read[0]; a <= pl.aim + pl.read[1] + .01; a += .5) {
      let s = -.17 * Math.abs(a - pl.aim) - .22 * Math.abs(a - k.lane) - .6 * Math.max(0, Math.abs(a - u) - 1.4 * (1.8 - y));
      for (const [d, m] of k.st) { if (t < m.miss || d.p[1] > 8 || d.p[1] < y - .5) continue; const x = k.U(d.p) + (m.held ? 0 : k.s * m.v[0] * .3), g = (a - x) / (m.held ? .95 : 1.35); s -= (m.held ? 1 : 1.35) * Math.exp(-g * g) * Math.exp(-((Math.max(0, d.p[1] - 1) / 4.5) ** 2)); }
      for (const e of P.ol) { if (e.p[1] < y) continue; const g = (a - k.U(e.p)) / .8; s -= .45 * Math.exp(-g * g) * Math.exp(-((e.p[1] / 2.5) ** 2)); }
      for (const x of k.blk) if (x.lead && !x.off) { const g = (a - k.U(x.e.p)) / 1.5; s += .3 * Math.exp(-g * g); }
      if (s > best) { best = s; pick = a; }
    }
    k.lane = pick;
  }
  return [k.lane, 1.8];
}
function __ruAim(P, k, t) {
  const b = k.who.p, to = __ruLane(P, k, t), x = k.X(to[0]) - b[0], y = Math.max(.35, to[1] - b[1]) * (k.via.length ? Math.sign(to[1] - b[1]) || 1 : 1), l = Math.hypot(x, y) || 1; k.dir = k.next = [x / l, y / l];
  // Patient until he is close, never on the heels of the man leading him.
  const lead = k.blk.find((q) => q.lead && !q.off && !q.until && Math.hypot(q.e.p[0] - b[0], q.e.p[1] - b[1]) < 1.35 && (q.e.p[0] - b[0]) * k.dir[0] + (q.e.p[1] - b[1]) * k.dir[1] > 0);
  // On power and counter he waits for the pulling lineman and follows him through the hole.
  const pull = k.play.block === "gap" && b[1] < -1 && k.blk.find((q) => q.lead && !q.off && !q.until), left = pull ? pull.via.reduce(([n, p], v) => [n + Math.hypot(k.X(v[0]) - p[0], v[1] - p[1]), [k.X(v[0]), v[1]]], [0, pull.e.p])[0] : 0, wait = pull ? left - Math.hypot(k.X(to[0]) - b[0], b[1]) + 1.6 : 0;
  return lead ? 5.4 : wait > 0 ? Math.max(3.4, 6.5 - 2.2 * wait) : k.play.who === "jet" ? 7.5 : k.play.who === "around" ? 8.2 : k.via.length ? 6.8 : k.id === "sneak" ? 3.4 : b[1] < -2 ? 6.5 : 7.4;
}
// Nobody stands inside anybody: men who are too close slide apart.
function __ruRoom(P, k, dt) {
  const all = [...P.ol, ...P.recs, P.rb, P.qb, ...P.defs], n = all.length, car = k.who, out = k.done ? .6 : .9;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = all[i], b = all[j], x = b.p[0] - a.p[0], y = b.p[1] - a.p[1]; if (Math.abs(x) > out || Math.abs(y) > out) continue;
    const l = Math.hypot(x, y); if (l >= out || l < 1e-5) continue; const c = a === car || b === car; if (c && (a.side !== b.side || k.done || $game.t < k.mesh + .1)) continue;
    const m = Math.min((out - l) / 2, 2.6 * dt), nx = x / l, ny = y / l, w = c ? (a === car ? [.4, 1.6] : [1.6, .4]) : [1, 1]; a.p = [a.p[0] - nx * m * w[0], a.p[1] - ny * m * w[0]]; b.p = [b.p[0] + nx * m * w[1], b.p[1] + ny * m * w[1]];
  }
  // The runner squeezes past a blocked man, and past one who just missed him, never through him.
  const t = $game.t; if (k.done || t < k.mesh + .1) return;
  const l = Math.hypot(...k.v), f = l > .5 ? [k.v[0] / l, k.v[1] / l] : [0, 1];
  for (const [d, m] of k.st) {
    const x = d.p[0] - car.p[0], y = d.p[1] - car.p[1], on = x * f[0] + y * f[1], off = x * f[1] - y * f[0]; if (!m.held && t >= m.miss || d.whiff || on > 2 || on < -.7 || Math.abs(off) > .75) { if (on < -.7 || on > 2.5) m.gap = 0; continue; }
    const S = m.gap ||= Math.sign(off) || 1, g = Math.min(.75 - S * off, 3.6 * dt), a = S * g * f[1], b = -S * g * f[0]; if (g <= 0) continue; d.p = [d.p[0] + a * .7, d.p[1] + b * .7]; if (m.held) { const e = m.held.e; e.p = [e.p[0] + a * .6, e.p[1] + b * .6]; } car.p = [car.p[0] - a * .3, car.p[1] - b * .3];
  }
}
// A man building up speed toward a spot. s holds his speed.
function __ruMove(e, s, to, sp, dt, a = 17) {
  const x = to[0] - e.p[0], y = to[1] - e.p[1], l = Math.hypot(x, y) || 1, v = Math.min(sp, l * 6), dx = x / l * v - s.v[0], dy = y / l * v - s.v[1], d = Math.hypot(dx, dy), g = Math.min(1, a * dt / (d || 1));
  s.v = [s.v[0] + dx * g, s.v[1] + dy * g]; e.p = [e.p[0] + s.v[0] * dt, e.p[1] + s.v[1] * dt];
}
function __ruBlocks(P, k, t, dt) {
  const c = __ru, b = k.who.p, S = k.s;
  for (const x of k.blk) {
    let d = x.d, m = d && k.st.get(d); const e = x.e, p = e.p;
    if (e === k.who) continue;
    const loose = () => { const far = Math.hypot(b[0] - p[0], b[1] - p[1]); __ruMove(e, x, k.done || far < 3 ? p : [p[0] + (b[0] - p[0]) * .3, Math.max(p[1], b[1] - 2.5)], k.done ? 1 : 2.6, dt, 12); };
    if (x.off || k.done || !d && !x.via?.length && !x.help && !x.set) { if (m?.held === x) { m.held = null; __ruSpan(k, x, t); } loose(); continue; }
    if (t < x.t0 && (x.set || x.help) && !(x.help && d && d.p[1] < 3.4 && t > .3)) {
      if (x.set === 1) { __ruMove(e, x, [e.x0 ?? p[0], -2.3], 3.4, dt); if (m && !m.held && Math.hypot(d.p[0] - p[0], d.p[1] - p[1]) < 1.1) x.t0 = t; }   // shows pass
      else if (x.help) { const q = x.help.p, w = Math.sign(p[0] - q[0]) || 1; __ruMove(e, x, [q[0] + w * .75, q[1] - .75], 4.6, dt); const y = k.st.get(x.help); if (y?.held && Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.2) { x.help.p = [x.help.p[0], x.help.p[1] + .55 * dt]; } }
      else if (x.set === 2) __ruMove(e, x, [p[0], p[1] + 3], 5, dt);
      continue;
    }
    if (x.via?.length) { const v = x.via[0], to = [k.X(v[0]), v[1]]; __ruMove(e, x, [to[0] + (to[0] - p[0]) * .6, to[1] + (to[1] - p[1]) * .6], x.sp, dt); if (x.lead && d && d.p[1] < 4 && Math.hypot(d.p[0] - e.p[0], d.p[1] - e.p[1]) < 3.4) x.via.length = 0; else if (Math.hypot(to[0] - e.p[0], to[1] - e.p[1]) < .7 || x.lead && x.via.length === 1 && d && Math.hypot(d.p[0] - e.p[0], d.p[1] - e.p[1]) < 1.6) x.via.shift(); continue; }
    // Through the hole the puller takes whoever is closest to him and the runner.
    const away = x.lead && k.play.block === "away";
    if (away && !x.until && Math.hypot(b[0] - p[0], b[1] - p[1]) > 6.5) { __ruMove(e, x, [k.X(k.play.aim - 1), .3], 6, dt); continue; }   // leading a long run around the end, he waits out there for him
    if (x.lead && (away || k.play.block === "gap") && !x.until) { let best = d && !m.held ? Math.hypot(d.p[0] - p[0], d.p[1] - p[1]) + .5 * Math.hypot(d.p[0] - b[0], d.p[1] - b[1]) - .8 : 1e9; for (const [q, n] of k.st) if (q !== d && !n.held && t >= n.miss && q.p[1] > p[1] - .6 && !k.blk.some((o) => o !== x && o.lead && o.d === q)) { const g = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) + .5 * Math.hypot(q.p[0] - b[0], q.p[1] - b[1]); if (g < best && g < 9) { best = g; d = x.d = q; m = n; } } }
    if (!d) { loose(); continue; }
    if (m.held && m.held !== x) { x.off = 1; continue; }
    if (!m.held) {
      // A lineman gets to the side he wants to move his man from; the others get between him and the runner.
      const l = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]) || 1, to = x.deep && !x.pull || x.set ? [d.p[0] + (b[0] - d.p[0]) / l * .6, d.p[1] + (b[1] - d.p[1]) / l * .6] : [d.p[0] - S * Math.sign(x.push[0]) * .45, d.p[1] - .65];
      __ruMove(e, x, [to[0] + m.v[0] * .22, to[1] + m.v[1] * .22], x.sp, dt);
      if (Math.hypot(d.p[0] - e.p[0], d.p[1] - e.p[1]) < (x.set === 1 || x.lead ? 1.3 : 1.05) && !__blHeld(P, d, t)) { const h = x.deep ? c.holdDown : c.hold; m.held = x; x.t = t; x.until = t + (h[0] + h[1] * k.rnd()) * k.lv[1] * __blHold(P, d) * (1 - .12 * k.seen) + (x.long ?? 0) + (m.eye && m.saw == null ? __ey.shed * m.slow : 0); const s = k.spans; s.get(d) ?? s.set(d, []); s.get(e) ?? s.set(e, []); s.get(d).push([t, 1e9]); s.get(e).push([t, 1e9]); }
      else if (t > (k.late ?? 3.4) || d.p[1] < p[1] - 2.5) x.off = 1;
      continue;
    }
    if (t >= x.until) { x.off = 1; m.held = null; __ruSpan(k, x, t); continue; }
    // Locked up: he moves his man the way the play wants, some better than others.
    const u = Math.min(1, (t - x.t) / .3), w = [S * x.push[0] * x.might * u, x.push[1] * x.might * u]; d.p = [d.p[0] + w[0] * dt, d.p[1] + w[1] * dt]; m.v = [0, 0];
    const l = Math.hypot(x.push[0], Math.max(.45, x.push[1])), at = [d.p[0] - S * x.push[0] / l * .85, d.p[1] - Math.max(.45, x.push[1]) / l * .85]; x.v = [0, 0]; e.p = __ruTo(p, at, 2.6, dt);
  }
}
// What a defender does before he knows it is a run: his pass job, or what the pullers and the motion tell him.
function __ruKey(P, k, d, m, t, dt) {
  const pl = k.play, S = k.s;
  if (d.role.r && m.lab !== "DL") { d.p = __ruTo(d.p, [d.p[0] + (P.qb.p[0] - (pl.who === "around" ? S * 3 : 0) - d.p[0]) * .25, -2.2], 5.4 * Math.min(1, .3 + t * 2), dt); return; }   // a blitzer shoots his gap
  if (m.lab === "DL") { const x = P.qb.p[0] - d.p[0]; if (pl.slow?.DL) d.p = __ruTo(d.p, [d.p[0] + x * (Math.abs(x) < 3 ? .04 : .2), -2.4], 2.8, dt); return; }   // the inside men stay in their lanes
  if (m.man && m.man !== k.who && m.man.p[1] > d.p[1] - 4) { d.p = __ruTo(d.p, [m.man.p[0], Math.max(d.p[1], m.man.p[1] + 2)], 2.5, dt); return; }
  const fool = pl.fool && t < pl.fool * (1 - k.seen), side = fool ? -S : pl.pull || pl.who === "jet" ? S : 0;
  { const f = Math.exp(-dt / .2); m.v = [m.v[0] * f, m.v[1] * f]; d.p = [d.p[0] + m.v[0] * dt, d.p[1] + m.v[1] * dt]; }   // a man who ran along with the motion slows down first
  d.p = [d.p[0] + side * (m.lab === "LB" ? 2.4 : 1.4) * Math.min(1, t * 4) * dt, d.p[1] + (pl.block === "pass" ? 1.6 : m.lab === "LB" ? -.5 : .5) * dt];
}

// ---- the quarterback runs. Once he is over the line he cannot throw any more.
function __ruLv() { return (__vs.v?.poss === "cpu" ? __ru.levelsCpu : __ru.levels)[__vs.v?.level ?? "pro"] ?? [1, 1]; }
// How one defender takes it: when he sees it, whom he was with, how fast he comes.
function __ruSees(P, k, d, t) {
  const c = __ru, level = __vs.v?.level ?? "pro", cpu = __vs.v?.poss === "cpu", lv = k.lv, often = k.often = cpu ? 0 : (__vs.v?.qr ?? []).reduce((a, x) => a + x, 0) / 6;
  const lab = c.def[d.lab] ? d.lab : "S", m = __eyHas(d, P), z = d.role.z, w = c.qb.see, spy = !m && (d.lurk != null || /Hook|Robber/.test(d.role.zl ?? ""));
  const v = d.lp ? [(d.p[0] - d.lp[0]) * 120, (d.p[1] - d.lp[1]) * 120] : [0, 0], l = Math.hypot(...v) || 1, wait = d.role.r ? __ey.rush : m ? 0 : spy ? w.spy : z && z[1] > 14 ? w.deep : w.zone;
  const eye = m ? { eye: 1, base: __ey.react, slow: __eyLevel() * (.8 + .4 * k.rnd()) * (1 - .7 * often) } : null;
  return { lab, ...eye, spy: spy && d.lurk != null ? 2 : +spy, wait: t + wait * (cpu ? 1 : __mv.level[level] ?? 1) * (.8 + .4 * k.rnd()) * (1 - .7 * often), man: m, v: l > 9 ? v.map((x) => x * 9 / l) : v, sp: (c.def[lab] + .1 + (m || d.role.r ? 0 : c.qb.eyes) + .7 * often) * lv[0], miss: -9, tried: -9 };
}
// The closest free defender for a man who has to find somebody to block.
function __ruFind(P, o, taken) { return P.defs.filter((x) => !taken.has(x) && !x.role.r && Math.hypot(x.p[0] - o.p[0], x.p[1] - o.p[1]) < 7).sort((a, b) => Math.hypot(a.p[0] - o.p[0], a.p[1] - o.p[1]) - Math.hypot(b.p[0] - o.p[0], b.p[1] - o.p[1]))[0] ?? null; }
function __ruCross(P, t) {
  if (!P.pkMove || P.qb.p[1] < .05 || P.hitch) { if (P.pkMove) for (const o of [...P.recs, P.rb]) o.rq = [o.p[0], o.p[1]]; return false; }
  const G = $game, c = __ru, lv = __ruLv(); let r = (P.sn.seed || 1) % 2147483646 + 1; for (let i = 0; i < 5; i++) r = (r * 16807) % 2147483647;
  const k = P.ru = { rnd: () => (r = (r * 16807) % 2147483647) / 2147483647, lv, on: 1, st: new Map(), blk: [], tries: 0, spans: new Map(), steer: 0, cut: -9, share: 0, id: "scramble", s: 1, play: { block: "", aim: 0 }, name: "QB run", seen: 0, U: (p) => p[0] - 26.65, X: (u) => 26.65 + u, via: [], think: 0, lane: 0, who: P.qb, qbr: 1, mesh: t, top: c.qb.top, aim: P.qb.p[0], v: [P.pkMove.vx, P.pkMove.vy], box: __rkBox(P), have: 5 };
  G.ev = { kind: "check", run: 1, qb: 1, scr: 1, tRel: t, at: t, to: [P.qb.p[0], 0], yds: 0, td: false, box: k.box, have: 5, play: "QB run" }; G.phase = "after"; G.tA = t; G.whistle = 1e9; G.car = P.qb; G.aim = null; G.ball = null; G.thr = null; if (typeof __slAim !== "undefined") __slAim = null; P.slCock = null; P.lead = undefined; G.chip = "Running"; k.from = [...P.qb.p];
  P.qb.run = { a: [...P.qb.p], b: [P.qb.p[0], 5], t0: t, t1: 1e9 };
  // After a tuck they have seen it already (tuck.mjs).
  const z = P.tk?.k; if (z) { k.spans = z.spans; k.late = z.late; k.steer = P.tk.steer; G.ev.tuck = 1; }
  for (const d of P.defs) { d.pl = d.shad = d.brk = null; k.st.set(d, z?.st.get(d) ?? __ruSees(P, k, d, t)); }
  // The line keeps blocking whoever it has; the receivers turn and find somebody.
  const taken = new Set((z?.blk ?? []).map((x) => x.d).filter(Boolean));
  for (const e of P.ol) { const d = P.defs.filter((x) => x.role.r && !taken.has(x) && Math.hypot(x.p[0] - e.p[0], x.p[1] - e.p[1]) < 1.7).sort((a, b) => Math.hypot(a.p[0] - e.p[0], a.p[1] - e.p[1]) - Math.hypot(b.p[0] - e.p[0], b.p[1] - e.p[1]))[0], x = { e, d: d ?? null, sp: 4.5, push: [0, .2], v: [0, 0], t, until: d ? t + .35 + .7 * k.rnd() : 0, off: 0, t0: 0, might: 1 }; if (d) { taken.add(d); k.st.get(d).held = x; k.spans.set(d, [[t, 1e9]]); k.spans.set(e, [[t, 1e9]]); } k.blk.push(x); }
  for (const o of [...P.recs, P.rb]) { const has = z?.blk.find((x) => x.e === o); if (has) { k.blk.push(has); continue; } const d = __ruFind(P, o, taken); if (d) taken.add(d); k.blk.push({ e: o, d, sp: 6, push: [0, .3], v: o.rq && Math.hypot(o.p[0] - o.rq[0], o.p[1] - o.rq[1]) < .1 ? [(o.p[0] - o.rq[0]) * 120, (o.p[1] - o.rq[1]) * 120] : [0, 0], t: 0, until: 0, off: 0, t0: t + .45, set: 2, deep: 1, might: 1 }); }
  $draw(); return false;
}
// The best gap for a passer who has decided to run: -1 left, 0 straight, 1 right. Used by the Run button on a phone and by the computer.
function __ruGap(P, t) {
  const q = P.qb.p; if (P.gap && t < P.gap.t) return P.gap.x; let best = -1e9, x = 0;
  for (const a of [-1, -.6, 0, .6, 1]) {
    let s = (a ? 0 : .15) + (P.gap && P.gap.x === a ? .25 : 0);
    for (const e of [...P.ol, ...P.defs]) { const def = e.side === "def", px = q[0] + a * (def ? 2 : 1), py = q[1] + (def ? 2 : 1.1), g = Math.hypot(px - e.p[0], py - e.p[1]); s -= def ? 1.1 * Math.exp(-g * g / 4) : .8 * Math.exp(-g * g / .5); }
    if (s > best) { best = s; x = a; }
  }
  P.gap = { x, t: t + .1 }; return x;
}
// How he runs: you steer him all the way. S slides, and he slides by himself when he has the first down and somebody is on him.
function __ruKeep(P, k, t) {
  const c = __ru, b = k.who, cpu = __vs.v?.poss === "cpu", keys = cpu ? new Set() : __pkKeys, x = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0) + k.steer, y = (keys.has("u") ? 1 : 0) - (keys.has("d") ? 1 : 0);
  const [who, near] = [...k.st].reduce((a, [d, m]) => { if (m.held || t < m.miss) return a; const g = Math.hypot(d.p[0] - b.p[0], d.p[1] - b.p[1]); return g < a[1] ? [d, g] : a; }, [null, 99]);
  if (b.p[1] > .4 && t - k.mesh > .25 && (y < 0 || near < c.qb.near && (b.p[1] >= P.need + .2 || cpu && b.p[1] > 1.5) && b.p[1] < P.g - 2.2)) { k.slide = 1; __ruStop(P, k, t, null, "slide"); return true; }
  if (P.goRun && Math.abs(x) < .2 && y >= 0) return false;   // on a phone, or the computer: he finds his own way
  if (Math.abs(x) > .2 || y > 0) { const l = Math.hypot(x, Math.max(y, .15)) || 1, a = [x / l, Math.max(y, .15) / l]; if (Math.abs(x) > .3 && Math.sign(x) !== k.last) { if (k.last) k.cut = t; k.last = Math.sign(x); } k.dir = k.next = a; return "keys"; }
  return false;
}
// His way on a jet sweep before the snap: back behind the line first, then flat across.
function __ruJetGo(P, s, o, z, dt) { const y = __bfS(P.sn) === "g" ? -3.7 : __bfS(P.sn) === "p" ? -2.95 : -3.2, off = y - o.p[1]; __ruMove(o, z, [o.p[0] + s * (Math.abs(off) > .15 ? 2.4 : 6), y + off * .4], 7.2, dt, 14); }
// Before a jet sweep the receiver runs across; the ball is snapped as he gets to the tackle.
function __ruJet(P) {
  const G = $game, c = P.ruCall, dt = 1 / 120, s = c.s, U = (p) => (p[0] - 26.65) * s, o = __rkRunner(P, s), z = P.jet ??= { v: [0, 0], w: new Map() }; if (!o) { G.phase = "pre"; return $hike(); }
  __ruJetGo(P, s, o, z, dt);
  for (const d of P.defs) {
    if (d.lab === "DL" || d.role.r) continue; const m = z.w.get(d) ?? { v: [0, 0] }; z.w.set(d, m); if (G.mt < .16) continue;
    if (d.role.m === o.id) __ruMove(d, m, [o.p[0] - s * .8, Math.max(d.pre[1], 4.6)], 7, dt, 14); else if (!P.defs.some((x) => x.role.m === o.id)) __ruMove(d, m, [d.pre[0] + s * (d.lab === "LB" ? 1.3 : d.lab === "CB" ? 0 : 1), d.pre[1]], 2.4, dt);
  }
  if (U(o.p) > -3.6) { G.phase = "pre"; $hike(); }
}
// Snap it: a jet sweep needs the motion first.
function __ruHike() { const G = $game, P = G.P; if (G.phase !== "pre") return; if (P.ruCall && __rk[P.ruCall.id].who === "jet" && __rkRunner(P, P.ruCall.s)) { G.phase = "motion"; G.mt = 0; $draw(); } else $hike(); }
}
