// Words and points for your own runs in Player vs Computer. Pasted into the game by runs.mjs. Written up in GRADES.md under "Runs".
// Nothing here changes a play. It writes down where everybody is while you run (__rgStep), and after the whistle it looks at that:
// was the call right for what they showed, which lane was open and which one he took, who made the tackle and why he was free.
// It reads the play's own data (aim, blockers, who has whom), so a new run needs nothing added here.
export const grading = {
  parts: { run: [90, 70, 20, 20], qb: [90, 60, 30, 20] },   // most points: the call (or the decision), the lane, the finish, the first down
  every: .05,                                 // seconds between two notes
  pace: { back: 6.9, qb: 6.6 },               // yards a second he is thought to run when a lane is measured
  touch: .95, held: .72,                      // this close a free man has him, or a blocked one is in his way
  most: 15,                                   // a lane is never said to be longer than this
  wrong: 2.5,                                 // a lane is wrong when another one was this many yards better
  // First guess of what a run is worth, by how many free men can be at the hole: least, plus up to, how fast it falls. It only picks which other runs are played out.
  est: [2, 3.3, .9],
  // The same play is run again with other luck, out of sight: your call, the best others, and the lanes. good: yards a run in a poor look and in a good one. cap: a longer one counts as this many.
  good: [2, 5.4], tries: { me: 8, look: 2, more: 6, lane: 2, sure: 5 }, others: 5, slow: { at: 4.5, tries: { me: 4, look: 1, more: 3, lane: 1, sure: 3 }, others: 3 }, cap: 12, better: 2,
  slice: 7, bit: 60,                          // at most one bit of that every so many milliseconds, and how many steps of the play a bit has
  hurry: 250,                                 // when the card opens before the work is done: at most about this many milliseconds more, then it goes with what it has
  share: [.2, .5],                            // and never more than this share of the time: while he runs, and once he is down. slow: a bit takes this many milliseconds, so the play is run again fewer times (cheap phones)
};

/* eslint-disable */
// $names are the game's own.
export function runGrades() {
const __rgLim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), __rgLen = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// ---- notes during the play. P.rg: at: everybody at the snap, log: one line every .05 seconds.
let __rgMs = 0;   // what a bit costs on this machine, on average
function __rgStep(P, t) {
  const G = $game; if (G.mode !== "vs" || __vs.v?.poss !== "you" || !P || P.ru?.pass || P.ru?.ro) return;   // ro: a hand off on a run or pass play. What mattered there was the choice (options.mjs)
  const k = P.ru ?? P.tk?.k; if (!k) return;
  // What else was there is worked out bit by bit while he runs and while the men get up, so nothing stutters.
  if (P.rg?.call && !P.rg.out && (!k.read || k.kept != null)) { const now = performance.now(), n = now < (P.rg.free ?? 0) && __rg.slice > 0 ? 0 : k.done ? 2 : 1; for (let i = 0; i < n; i++) __rgWork(P).next(); if (n) { const ms = performance.now() - now; __rgMs += (ms / n - __rgMs) * .15; P.rg.free = now + Math.max(__rg.slice, ms / __rg.share[k.done ? 1 : 0]); } }
  if (k.done) return;
  const r = P.rg ??= __rgOpen(P, k, t); if (P.ru) { const s = (__pkKeys.has("r") ? 1 : 0) - (__pkKeys.has("l") ? 1 : 0) + k.steer; r.way.push([t, Math.max(-1, Math.min(1, s))]); } if (t < r.next) return; r.next = t + __rg.every - .001;
  const b = k.who, L = P.ru ? null : __pkLine(P), D = P.defs.map((d) => { const m = k.st.get(d), rush = !m && L, held = m ? m.held?.e ?? null : __pkStuck(P, d, t) ? L.man.get(d) ?? 1 : null, v = m?.v ?? [0, 0]; return { d, p: [d.p[0], d.p[1]], v: [v[0], v[1]], held, sp: m ? m.sp : 5.5, lag: m ? (m.eye && m.saw == null ? .6 : Math.max(0, m.wait - t, m.miss - t)) : 0 }; });
  const keys = __pkKeys, st = P.ru ? k.steer : P.tk.steer, want = Math.abs((keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0) + st) > .3 ? Math.sign((keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0) + st) : 0;
  if (want && t >= k.mesh) { r.steer ??= t; r.want = want; } r.log.push({ t, b: [b.p[0], b.p[1]], v: [k.v[0], k.v[1]], want: t >= k.mesh ? want : 0, D, O: [...P.ol, ...P.recs].map((o) => [o.p[0], o.p[1]]) });
}
function __rgOpen(P, k, t) {
  const all = [...P.recs, ...P.defs, P.rb, P.qb, ...P.ol], r = { log: [], way: [], next: 0, t0: t, k0: k, call: P.ruCall ? { id: k.id, s: k.s } : null, all, at: P.rgAt ?? all.map((e) => [e.p[0], e.p[1]]) };
  if (!r.call) {   // the passer runs: who was open, how close the rush was, and how long until the best man came open
    const near = P.defs.filter((d) => d.role.r && !__pkStuck(P, d, t)).map((d) => __rgLen(d.p, P.qb.p)), best = P.recs.find((o) => o.g === "B");
    const men = P.defs.filter((d) => !d.role.r), by = (o) => men.reduce((a, d) => { const g = __rgLen(d.p, o.p); return g < a.g ? { d, g } : a; }, { g: 99 });
    r.tight = [...P.recs].filter((o) => !o.blk && o.p[1] > 0).map((o) => ({ o, soon: t < o.ideal - .35, ...by(o) })).filter((x) => x.d).sort((a, b) => (b.o === best) - (a.o === best) || b.g - a.g)[0];
    r.open = P.recs.filter((o) => !o.blk && t >= o.ideal - .35 && o.p[1] > 2.5).map((o) => ({ o, room: __tkRoom(P, o), y: o.p[1] })).filter((x) => x.room >= __tk.open).sort((a, b) => b.room - a.room);
    r.line = __pkLine(P)?.man; r.rush = Math.min(99, ...near); r.soon = best && !best.blk && best.o > t + .15 ? { o: best, dt: best.o - t } : null; r.clock = P.clockT - t;
  }
  return r;
}

// ---- how far he gets
// From a note: he runs to spot x on the line, then upfield. Yards past the line until a free man can be there, or a blocked one is in his way.
function __rgReach(P, r, n, x, pace) {
  // A man who is about to be blocked counts as blocked, on the spot where that happens.
  const soon = (q) => { const s = !q.held && k.spans.get(q.d)?.find((z) => z[0] > n.t && z[0] < n.t + .6), f = s && r.log.find((m) => m.t >= s[0]); return f ? { ...q, held: 1, v: [0, 0], p: f.D.find((m) => m.d === q.d).p, until: Math.max(.1, Math.min(9, s[1] - n.t)) } : { ...q, until: end(q) }; };
  const c = __rg, k = P.ru ?? P.tk?.k, end = (q) => { if (!q.held) return 0; const s = k.spans.get(q.d)?.find((z) => z[1] > n.t); return s ? Math.max(.1, Math.min(9, s[1] - n.t)) : .8; }, men = n.D.map(soon), y0 = Math.max(n.b[1], .4), a = [x - n.b[0], y0 - n.b[1]], l1 = Math.hypot(...a) / pace; let best = -9;
  for (const w of [-35, 0, 35]) {
    const dx = Math.sin(w / 57.3), dy = Math.cos(w / 57.3); let y = n.b[1];
    for (let f = .06; f < 3; f += .06) {
      const u = f < l1 ? f / l1 : 1, g = Math.max(0, f - l1) * pace, q = [n.b[0] + a[0] * u + dx * g, n.b[1] + a[1] * u + dy * g]; if (q[0] < .8 || q[0] > 52.5) break;
      if (men.some((m) => { const w = Math.max(m.until, m.lag), d = Math.hypot(q[0] - m.p[0] - m.v[0] * Math.min(f, w, .25), q[1] - m.p[1] - m.v[1] * Math.min(f, w, .25)); return f < m.until ? d < c.held : d - Math.max(0, f - w) * m.sp < c.touch; })) break;
      y = q[1]; if (y >= Math.min(P.g, c.most)) break;
    }
    best = Math.max(best, y);
  }
  return Math.min(best, P.g);
}
// Every lane he could get to from here, half a yard apart.
function __rgLanes(P, r, n, pace) { const out = []; for (let x = Math.max(1.5, n.b[0] - 12); x <= Math.min(51.8, n.b[0] + 12); x += .5) out.push([x, __rgReach(P, r, n, x, pace)]); return out; }

// ---- the same play once more, out of sight, with the game's own men, blocks and tackles
function __rgSpot(P) { P.rgAt = [...P.recs, ...P.defs, P.rb, P.qb, ...P.ol].map((e) => [e.p[0], e.p[1]]); }
// c: the run. luck: a number, or 0 for the same luck. o.from: until this second it goes as it went, then o.x: he heads for this spot on the line (none: he steers as you did).
// Gives { y: yards, hit: where he crossed the line and where the big men stood }.
function* __rgAgain(P, c, luck, o = {}) {
  const G = $game, r = P.rg, v = __vs.v, moved = P.ruCall && __rk[P.ruCall.id].who === "jet" && __rk[c.id].who !== "jet", m = new Map(), dt = 1 / 120;
  r.all.forEach((e, i) => m.set(e, { ...e, p: [...(moved ? (e.side === "def" ? e.pre : e.path?.[0] ?? r.at[i]) : r.at[i])], run: undefined, pl: undefined, whiff: undefined, lp: undefined }));
  const to = (e) => m.get(e) ?? e, Q = { ...P, recs: P.recs.map(to), defs: P.defs.map(to), ol: P.ol.map(to), qb: to(P.qb), rb: to(P.rb), rbc: P.rbc && to(P.rbc), rec: P.rec && Object.fromEntries(Object.entries(P.rec).map(([k, e]) => [k, to(e)])), jet: P.jet && !moved ? { ...P.jet, w: new Map([...P.jet.w].map(([d, x]) => [to(d), x])) } : undefined, sn: o.from == null && luck ? { ...P.sn, seed: (P.sn.seed || 1) + luck * 7919 } : P.sn, ru: undefined, rg: undefined, ruCall: { ...P.ruCall, ...c } };
  let hit = null, t = 0, n = 0, rnd = 0, end = false, mine = { sim: 1, P: Q, phase: "live", call: null };
  while (!end && n < 960) {
    const was = { ...G }, poss = v.poss;
    try {
      v.poss = "you"; Object.assign(G, mine);
      for (let i = 0; i < __rg.bit && !end; i++, n++) {
        t = r.way[n]?.[0] ?? t + dt; G.t = t; const k = Q.ru;
        if (k && o.from != null) {
          const late = t >= o.from, p = k.who.p, x = o.x - p[0]; if (late && !rnd && luck) { rnd = (P.sn.seed || 1) % 1e6 * 31 + luck * 7919; k.rnd = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647; }
          k.steer = !late || o.x == null ? r.way[n]?.[1] ?? 0 : p[1] > 1.2 || Math.abs(x) < .35 ? 0 : Math.max(-1, Math.min(1, x / 1.2));
        }
        __ruStep(t); const q = Q.ru; if (q.read && P.ru.read && c.id === P.ruCall.id && q.kept == null) { Object.assign(q.read, { chase: P.ru.read.chase, lie: P.ru.read.lie, show: P.ru.read.show }); q.ask = P.ru.keep; } if (!hit && t >= q.mesh && q.who.p[1] > .3) hit = { b: [...q.who.p], O: [...Q.ol, ...Q.recs].map((e) => [...e.p]) }; end = !!q.done || q.who.p[1] > __rg.cap + 3;
      }
    } finally { mine = { ...G }; for (const k of Object.keys(G)) if (!(k in was)) delete G[k]; Object.assign(G, was); v.poss = poss; }
    yield;
  }
  return { y: Q.ru.done ? mine.ev.yds : __rg.cap, hit };
}
// All of it, in bits. What is left is done when the card needs it.
function __rgWork(P) { return P.rg.work ??= __rgPlay(P); }
function* __rgPlay(P) {
  const r = P.rg, c = { ...__rg, ...(__rgMs > __rg.slow.at ? __rg.slow : {}) }, T = c.tries, k = P.ru, avg = (l) => l.reduce((a, x) => a + Math.min(c.cap, x), 0) / l.length, S = r.sim = { me: [] }, few = 3;
  // on(i, n, least): n tries, or only the least when the card is waiting. A better run or lane is only named after enough tries.
  const on = (i, n, least = 0) => i <= n && (i <= least || !r.drain || performance.now() < r.drain);
  for (let i = 1; on(i, T.me, 1); i++) { S.me.push((yield* __rgAgain(P, r.call, i)).y); } S.E = avg(S.me);
  // Which other run was better: a quick look at the most likely ones, a longer one at the best two.
  const L = r.looks = __rgLooks(P, r); yield; let top = L.rest.filter((x) => __rk[x.id].who !== "jet" || __rk[r.call.id].who === "jet").map((x) => ({ x, l: [], g: __rgEst(x) + (x.id === r.call.id ? 9 : 0) })).sort((a, b) => b.g - a.g).slice(0, c.others);
  for (const z of top) for (let i = 1; on(i, T.look); i++) { z.l.push((yield* __rgAgain(P, z.x, i)).y); }
  top = top.filter((z) => z.l.length).sort((a, b) => avg(b.l) - avg(a.l)).slice(0, 2); for (const z of top) { z.l = []; for (let i = 1; on(i, T.more); i++) { z.l.push((yield* __rgAgain(P, z.x, i + 20)).y); } if (z.l.length >= few) z.x.E = avg(z.l); }
  S.alt = top.map((z) => z.x).filter((x) => x.E != null).sort((a, b) => b.E - a.E)[0];
  // The lanes: from the moment he had to choose, his way and the others, each with the same few kinds of luck.
  while (!k.done && !r.drain) yield; const run = r.log.filter((n) => n.t >= k.mesh - .001), cross = run.find((n) => n.b[1] > .3) ?? run.at(-1); if (!cross) return; const dn = r.dn = __rgWhen(k, run, cross), all = r.lanes = __rgLanes(P, r, dn, c.pace[k.who === P.qb ? "qb" : "back"]); yield;
  const most = Math.max(...all.map((z) => z[1])), u = cross.b[0], near = all.filter((z) => z[1] > most - .8).reduce((a, z) => (Math.abs(z[0] - u) < Math.abs(a[0] - u) ? z : a))[0], go = (x, i) => __rgAgain(P, r.call, i, { from: dn.t, x }), far = (x) => Math.abs(x - u) >= 1.5 && x > 1.5 && x < 51.8;
  S.mine = []; for (let i = 1; on(i, T.sure, 1); i++) { S.mine.push((yield* go(undefined, i)).y); } S.M = avg(S.mine); S.lanes = [];
  for (const x of [near, u - 2.5, u + 2.5, u - 5, u + 5].filter((x, i, l) => far(x) && l.findIndex((q) => Math.abs(q - x) < 1) === i)) { const l = []; for (let i = 1; on(i, T.lane); i++) { l.push(yield* go(x, i)); } if (l.length) S.lanes.push({ x, l }); }
  S.lanes.sort((a, b) => avg(b.l.map((z) => z.y)) - avg(a.l.map((z) => z.y))); for (const z of S.lanes.slice(0, 2)) { z.l = []; for (let i = 1; on(i, T.sure); i++) { z.l.push(yield* go(z.x, i + 10)); } if (z.l.length < few || S.mine.length < few) continue; z.y = avg(z.l.map((q) => q.y)); z.hit = z.l.find((q) => q.hit)?.hit; }
  S.best = S.lanes.filter((z) => z.y != null && z.hit).sort((a, b) => b.y - a.y)[0];
}
// When he had to choose his lane: when you began to steer, or a third of a second before the line.
function __rgWhen(k, run, cross) { const turn = run.find((n) => n.want && n.t <= cross.t); return turn && turn.t < cross.t - .35 ? turn : run.findLast((n) => n.t <= Math.max(k.mesh + .05, cross.t - .35)) ?? run[0]; }

// ---- what a call was worth against what they showed
// Everybody back on his spot at the snap, the play is planned as the game would, and the men nobody blocks who can be at the hole in time are counted.
function __rgLook(P, r, c) {
  const k = __ruPlan(P, __vs.v?.level, 0, c, []), hole = [k.X(k.play.aim), 2], from = k.who === P.qb ? [k.qb.at(-1)[1], k.qb.at(-1)[2]] : k.way?.at(-1) ?? [0, -5], tr = k.mesh + Math.hypot(k.play.aim - from[0], 2 - from[1]) / 6.8, has = new Set(k.blk.filter((x) => x.d).map((x) => x.d));
  const free = P.defs.map((d) => { const m = k.st.get(d), late = Math.max(0, m.wait) + Math.max(0, __rgLen(d.p, hole) - 1) / m.sp - tr; return { d, hit: d.role.r && d.lab !== "DL", w: (has.has(d) ? 0 : 1) / (1 + Math.exp((late - .15) / .25)) }; }).filter((x) => x.w > .15).sort((a, b) => b.w - a.w);
  return { ...c, k, free, F: free.reduce((a, x) => a + x.w, 0), luck: free.reduce((a, x) => a + (x.hit ? x.w : 0), 0), box: k.box, have: k.have, name: k.name };
}
function __rgLooks(P, r) {
  const was = r.all.map((e) => e.p), jet = P.jet;
  try {
    r.all.forEach((e, i) => { e.p = [...r.at[i]]; }); P.jet = undefined; const me = __rgLook(P, r, r.call), rest = [];
    for (const id of Object.keys(__rk)) for (const s of [1, -1]) if (!(id === r.call.id && s === r.call.s) && !__rk[id].opt && __rk[id].who !== "qb" && __rkOk(P, id, s)) rest.push(__rgLook(P, r, { id, s }));
    return { me, rest };
  } finally { r.all.forEach((e, i) => { e.p = was[i]; }); P.jet = jet; }
}
// ---- names
const __rgNum = (n) => ["no", "one", "two", "three", "four", "five", "six"][n] ?? String(n), __rgS = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, __rgHand = (x) => (x > 0 ? "right" : "left");
// One of your men. bare: without "your".
function __rgMan(P, e, bare) {
  if (e.star && P.st?.id === e.id && P.st.o?.n) return P.st.o.n; let n;
  if (e.k === "rb") n = "running back"; else if (e.k === "qb") n = "quarterback"; else if (e.k === "rec") { n = __moName(P, e.id); n = { slot: "slot receiver", HB: "second back", FB: "fullback" }[n] ?? n; }
  else n = ["left tackle", "left guard", "center", "right guard", "right tackle"][[...P.ol].sort((a, b) => a.x0 - b.x0).indexOf(e)] ?? "lineman";
  return bare ? n : `your ${n}`;
}
// One of theirs, by the spot he lined up on.
function __rgFoe(P, d) {
  if (d.who) return d.who; const x = d.pre[0] - 26.65, w = Math.abs(x), side = `on the ${__rgHand(x)}`;
  if (d.lab === "DL") return `their ${w > 3.4 ? "end" : "tackle"} ${side}`; if (d.lab === "LB") return w < 2 && P.defs.filter((q) => q.lab === "LB" && Math.abs(q.pre[0] - 26.65) < 2).length < 2 ? "their middle linebacker" : `their linebacker ${side}`;
  if (d.id === "NB" || d.lab === "NB") return "their slot corner"; if (d.lab === "CB") return `their corner ${side}`; return d.pre[1] > 10 ? (w < 6 ? "their deep safety" : `their deep safety ${side}`) : "their safety near the line";
}
// Which gap x is, by the linemen (and a tight end next to them) as they stood at that moment.
function __rgGap(P, n, x) {
  const men = [...P.ol, ...P.recs].map((e, i) => ({ e, p: n.O[i] })).filter(({ e, p }) => p[1] < 3.2 && p[1] > -2.4 && Math.abs((e.k === "rec" ? e.path[0][0] : e.x0) - 26.65) < 8).sort((a, b) => a.p[0] - b.p[0]), l = men.filter((m) => m.p[0] <= x).at(-1), r = men.find((m) => m.p[0] > x), N = (m) => __rgMan(P, m.e, 1), named = (m) => (m.e.star ? N(m) : `your ${N(m)}`);
  if (!l && !r) return { at: men.length, t: "away from your line" }; const at = men.filter((m) => m.p[0] <= x).length;
  const x0 = (m) => (m.e.k === "rec" ? m.e.path[0][0] : m.e.x0), next = l && r && x0(l) < x0(r) && !men.some((m) => x0(m) > x0(l) && x0(m) < x0(r) && m.p[1] < 1.5);
  if (next && r.p[0] - l.p[0] < 4.6) return { at, t: `between ${named(l)} and ${r.e.star || l.e.star ? named(r) : N(r)}` };
  const m = !l || r && r.p[0] - x < x - l.p[0] ? r : l; return { at, t: !l || !r ? `outside ${named(m)}` : `just ${m === r ? "left" : "right"} of ${named(m)}` };
}
function __rgFar(a, b, dx) { const n = Math.abs(a.at - b.at), w = Math.abs(dx), s = __rgHand(dx); return n === 1 && w < 5 ? `one gap to the ${s}` : n > 1 && w < 9 ? `${__rgNum(n)} gaps to the ${s}` : w < 3.5 ? `a step to the ${s}` : `${Math.round(w)} yards to the ${s}`; }

// ---- why it ended where it did. Only what the notes of the play show.
function __rgTackle(P, k, r, e) {
  const d = e.tk ?? k.by ?? P.tk?.by; if (!d || e.td || e.out || k.slide) return null; const t = k.done?.t ?? r.log.at(-1)?.t ?? 0, m = k.st.get(d), who = __rgFoe(P, d), has = k.blk.filter((x) => x.d === d && x.e !== k.who), s = k.spans.get(d) ?? [], last = s.at(-1), b = k.done?.a ?? k.who.p, hit = d.role.r && d.lab !== "DL";
  const near = r.log.at(-1)?.D.find((q) => q.d === d), rushed = !m && r.line?.has(d) ? r.line.get(d) : null, v = k.v, l = Math.hypot(...v) || 1, back = near ? ((near.p[0] - b[0]) * v[0] + (near.p[1] - b[1]) * v[1]) / l < -.5 : false, out = { d, who, y: b[1], hit, back };
  if (rushed) return { ...out, how: "loose", x: rushed };   // one of the front men on a pass: he had a blocker in front of him
  if (!m && d.role.r && d.lab === "DL") return { ...out, how: "through" };
  if (m?.held) return { ...out, how: "held", x: m.held.e }; if (last && last[1] < 1e8 && t - last[1] < 1.6 && t - last[1] >= 0) { const x = k.blk.find((q) => (k.spans.get(q.e) ?? []).some((z) => z[0] === last[0])); return { ...out, how: "shed", x: x?.e, had: last[1] - last[0] }; }
  if (!s.length && !has.length) return { ...out, how: "free" }; if (!s.length && has.length) return { ...out, how: "missed", x: has[0].e }; return { ...out, how: back ? "chase" : "late" };
}
// The block that made the hole: the blocked man closest to him as he went through.
function __rgWin(P, k, n) {
  let best = null; for (const q of n.D) { if (!q.held?.p || q.held === k.who) continue; const g = __rgLen(q.p, n.b); if (g < 3.4 && (!best || g < best.g)) best = { g, d: q.d, e: q.held }; }
  return best && { ...best, pull: k.blk.some((x) => x.e === best.e && (x.pull || x.lead)) };
}

// ---- everything together
function __rgSee(P, e) {
  const r = P.rg, c = __rg, k = P.ru ?? P.tk?.k ?? r.k0, qb = !r.call, run = r.log.filter((n) => n.t >= k.mesh - .001), pace = c.pace[k.who === P.qb ? "qb" : "back"], A = { qb, k, e, run };
  const ci = run.findIndex((n) => n.b[1] > .3), cross = run[ci] ?? run.at(-1), over = ci >= 0; A.cross = cross; A.over = over;
  // The lane. A handoff: the same run again from the moment he had to choose, into the other lanes. A quarterback run: measured from the moment he took off.
  r.drain = performance.now() + c.hurry; if (!qb) for (const _ of __rgWork(P)); const S = r.sim;
  if (cross) {
    const u = cross.b[0], steered = run.some((n) => n.want && n.t <= cross.t), dn = qb ? run[0] : r.dn; let best, mine, hole;
    if (qb) { const all = __rgLanes(P, r, dn, pace), top = Math.max(...all.map((z) => z[1])); best = all.filter((z) => z[1] > top - .8).reduce((a, z) => (Math.abs(z[0] - u) < Math.abs(a[0] - u) ? z : a)); mine = Math.max(...all.filter((z) => Math.abs(z[0] - u) < .8).map((z) => z[1]), -9); hole = [dn, best[0]]; }
    else { const b = S.best; mine = S.M; best = b && b.y > mine ? [b.hit.b[0], b.y] : [u, mine]; hole = b && b.y > mine ? [b.hit, b.hit.b[0]] : [cross, u]; }
    A.lane = { n: dn, best, mine, lost: Math.max(0, best[1] - mine), dx: best[0] - u, steered, side: run.find((n) => n.want)?.want ?? 0, a: __rgGap(P, cross, u), b: __rgGap(P, ...hole) };
    if (Math.abs(A.lane.dx) < 1.2) { A.lane.lost = Math.min(A.lane.lost, 1); }
    A.lane.lost = Math.max(0, Math.min(A.lane.lost, best[1] - (e.td ? 99 : e.yds)));   // he got as far anyway
    // He turned away before the lane was there: when it opened, if it did.
    if (steered && A.lane.lost >= c.wrong) { const at = run.find((n) => n.want).t, i = run.findIndex((n) => n.t >= at), was = __rgReach(P, r, run[i], best[0], pace), open = was >= 3 ? null : run.slice(i, i + 24).find((n) => n.b[1] < .3 && __rgReach(P, r, n, best[0], pace) >= Math.max(4, was + 2)); if (open && open.t - at > .15) A.lane.early = open.t - at; }
  }
  if (cross) A.win = __rgWin(P, k, cross); A.tk = __rgTackle(P, k, r, e); A.beat = (k.ca?.mv ?? []).filter((m) => m.d).map((m) => m.d);
  // Past the line: did he steer to the side with more room.
  const deep = run.filter((n) => n.b[1] > 1.5 && n.want).filter((_, i) => i % 4 === 0).map((n) => { const go = (s) => __rgReach(P, r, { ...n }, n.b[0] + s * 4, pace) - n.b[1]; return go(n.want) - Math.max(go(-n.want), go(0)); });
  if (deep.length) A.deep = { ok: deep.filter((x) => x > -1).length / deep.length, worst: Math.min(...deep) };
  if (!qb) {
    const L = A.looks = r.looks, sit = P.sit, me = S.E, alt = S.alt; A.est = me; if (alt && alt.E > me + c.better) { if (alt.id === r.call.id) A.flip = alt; else A.alt = alt; }
    const pass = P.recs.find((o) => o.g === "B" && !o.blk && o.conv >= .45); A.pass = pass; const look = __rgLim((me - c.good[0]) / (c.good[1] - c.good[0])), last = sit.down >= 3, reach = .5 / (1 + Math.exp((sit.togo - me - .4) / 1.6)) + .5 * S.me.filter((y) => y >= sit.togo).length / S.me.length;
    A.late = sit.q >= 4 && sit.sd < 0 && sit.hs <= 120 && sit.togo > 2 && P.g > 5; A.far = last && reach < .3 && sit.togo > 5; A.look = look;
    A.q = __rgLim((last ? .3 * look + .7 * Math.max(reach, sit.down === 3 && sit.togo <= 4 ? .35 : 0) : .22 + .78 * look) * (1 - .3 * k.seen) * (A.late ? .48 : 1) * (k.share > .8 ? .85 : 1));
    // The read option: what counts most is whether he watched the end (options.mjs).
    if (k.read) { A.pick = !!k.read.chase === !!k.keep; A.q = A.pick ? .6 + .4 * A.q : .15 + .3 * A.q; A.flip = A.alt = A.pass = null; A.far = A.late = false; }
  } else {
    const o = r.open?.[0], best = r.open?.find((x) => x.o.g === "B") ?? o, room = A.lane ? A.lane.best[1] : 0, need = Math.min(P.need, 8), lane = __rgLim(room / need), hot = __rgLim((4.5 - r.rush) / 3), open = best ? __rgLim(best.room / 5) * (best.y >= P.need ? 1 : .25 + .6 * best.y / P.need) : 0;
    A.o = best; A.hot = hot; A.room = room; A.q = best ? __rgLim(.72 - .55 * open + .42 * lane + .15 * hot, .1, .95) : __rgLim((r.soon && r.soon.dt < .7 && hot < .3 && lane < .7 ? .4 : .62) + .3 * Math.max(lane, hot * .8), 0, 1);
  }
  return A;
}
function __rgEst(x) { const c = __rg.est; return c[0] + c[1] * Math.exp(-c[2] * Math.max(0, x.F - x.luck)); }

// ---- words
function __rgWords(P, e, A) {
  const r = P.rg, k = A.k, L = A.lane, T = A.tk, W = A.win, cap = __grCap, sd = P.sn.seed || 1, V = (n, ...l) => l[Math.floor(Math.abs(Math.sin(sd * .013 + n * 7.7) * 9973)) % l.length], y = e.yds, short = !e.td && y < (P.sit.down < 3 ? Math.min(4, P.need) : P.need), yd = (v) => `${Math.max(1, Math.round(v))} yard${Math.round(v) <= 1 ? "" : "s"}`, me = A.looks?.me, him = k.who === P.qb ? "you" : "he";
  // How he was brought down.
  const spot = T && (y < 0 ? "behind the line" : y === 0 ? "at the line" : `after ${yd(y)}`), whose = T?.x && T.x !== k.who ? __rgMan(P, T.x) : null;
  const stop = !T ? (e.td && y > 12 ? (him === "you" ? "Nobody caught you." : "Nobody caught him.") : "") : T.hit && T.how === "free" ? `${cap(T.who)} blitzed and nobody was left for him.`
    : T.how === "free" ? V(2, `${cap(T.who)} came free. Nobody was left to block him.`, `Nobody was left to block ${T.who}, and he made the tackle ${spot}.`, `${cap(T.who)} had no blocker on him and got there ${spot}.`)
    : T.how === "held" ? V(3, `${cap(T.who)} reached out of ${whose}'s block and got him ${spot}.`, `${cap(T.who)} was blocked by ${whose} but still got an arm on him.`)
    : T.how === "shed" && whose ? T.had < .4 ? V(4, `${cap(T.who)} beat ${whose}'s block right away and made the tackle ${spot}.`, `${cap(whose)} could not hold ${T.who}, who made the tackle ${spot}.`) : V(4, `${cap(T.who)} got off ${whose}'s block and made the tackle ${spot}.`, `${cap(whose)} held ${T.who} for ${T.had.toFixed(1)} seconds, then he got loose.`)
    : T.how === "loose" ? V(4, `${cap(T.who)} got away from ${__rgMan(P, T.x)} and made the tackle ${spot}.`, `${cap(__rgMan(P, T.x))} could not hold ${T.who} any longer.`)
    : T.how === "through" ? `${cap(T.who)} broke through your line and got ${him === "you" ? "you" : "him"} ${spot}.`
    : T.how === "missed" ? V(5, `${cap(T.who)} got there before ${__rgMan(P, T.x)} could block him.`, `${cap(T.who)} slipped past ${__rgMan(P, T.x)} and made the tackle ${spot}.`)
    : T.how === "chase" ? `${cap(T.who)} caught ${him === "you" ? "you" : "him"} from behind ${spot}.` : `${cap(T.who)} made the tackle ${spot}.`;
  const same = W && T && W.d === T.d, made = W && !same ? V(6, `${cap(__rgMan(P, W.e))} ${W.pull ? "came across and took" : "walled off"} ${__rgFoe(P, W.d)}.`, `${cap(__rgMan(P, W.e))} kept ${__rgFoe(P, W.d)} out of the hole.`) : "";
  const hole = L && `The ${V(7, "hole", "room", "open lane")} was ${L.b.t === L.a.t ? __rgFar(L.a, L.b, L.dx) : L.b.t}.`, clear = L && L.lost >= __rg.wrong && Math.abs(L.dx) >= 1.2 && L.best[1] >= 2.5;
  const went = L && (L.a.t === L.b.t ? "" : `${him === "you" ? "You" : L.steered ? "You" : "He"} ${L.steered && him !== "you" ? `took it ${L.a.t}` : `went ${L.a.t}`}.`), more = L && `About ${yd(L.best[1])} were there.`;
  let first = "", then = "", fix = "", why = "", other = "";
  if (A.qb) {
    const o = A.o && `${cap(__rgMan(P, A.o.o))}`, z = r.tight, none = !z ? "Nobody was open." : z.g < __tk.open ? `Nobody was open: ${__rgFoe(P, z.d)} was ${z.g < 1.5 ? "right on" : `${yd(z.g)} from`} ${__rgMan(P, z.o)}.` : z.soon ? `Nobody was open yet: ${__rgMan(P, z.o)} was still in his route.` : "Nobody was open far enough downfield.", grass = A.room < .6 ? "There was no room to run." : `Only about ${yd(A.room)} ${A.room < 1.5 ? "was" : "were"} there to run.`, dash = r.rush < 3 ? `The rush was ${yd(r.rush)} away` : "", got = e.td || y >= P.need;
    if (A.o && A.q < .55) { why = "open"; first = `${o} was open ${yd(A.o.y)} downfield when you took off${r.rush < 5 ? "" : ", and nobody was near you"}.`; then = got ? "Running worked too, but that throw was there." : A.room < 4 ? grass : stop; fix = `Look at ${__rgMan(P, A.o.o)} once more before you run.`; }
    else if (!A.o && r.soon && r.soon.dt < .7 && A.hot < .3 && A.q < .6) { why = "early"; first = `You left ${r.soon.dt.toFixed(1)} seconds early: ${__rgMan(P, r.soon.o)} was about to come open.`; then = "Nobody was close to you yet."; fix = "Wait for his break when nobody is close to you."; }
    else {
      why = "run"; first = !A.o ? (dash ? V(8, `${none} The rush was ${yd(r.rush)} away, so running was right.`, `${dash} and nobody was open, so you had to go.`) : A.room >= 4 ? `Nobody was open and there were about ${yd(A.room)} of open grass. Good time to run.` : none) : A.room < 3.5 ? `${o} was open, but only ${yd(A.o.y)} downfield${A.hot > .4 ? ", and the rush was close" : ""}.` : `There were about ${yd(A.room)} of open grass${A.hot > .4 ? " and the rush was close" : ""}. ${o} was open too.`;
      then = clear && L.steered ? hole : k.slide ? V(9, "You got down before the hit.", "You slid before anybody could hit you.") : e.out ? "You got out of bounds before the hit." : e.td ? "Touchdown." : ""; if (!then && T) then = stop; if (clear) fix = `${hole} ${more}`; else if (T && y > 3) fix = "Slide with S before somebody hits you.";
    }
    if (!A.o && !then) then = "Running beat a forced throw.";
    if (first.split(". ").length > 1 && then) { const i = first.indexOf(". "); if (then !== "Touchdown." && !(clear && L.steered)) then = ""; }
  } else {
    const gap = me.box - me.have, free = me.free.filter((x) => !x.hit && x.w > .45), name = me.name.toLowerCase().replace(/^qb/, "QB"), blitz = T?.hit && T.how === "free", num = `They had ${me.box} up close and you had ${me.have} to block them`;
    const of = name.replace(/ (left|right)$/, "").replace(/^power$/, "power run"), bad = A.late ? `Down ${-P.sit.sd} with ${Math.floor(P.sit.hs / 60)}:${String(Math.floor(P.sit.hs % 60)).padStart(2, "0")} left, a run in bounds burns the clock.` : A.far ? `${P.sit.down === 3 ? "Third" : "Fourth"} and ${P.sit.togo} was too far for ${/^[aeiou]/.test(name) ? "an" : "a"} ${of}.` : k.seen >= .3 ? `They have seen ${name} from you lately, so they came up sooner.` : gap > 0 ? `${num}.` : free.length > 1 ? `${cap(__rgFoe(P, free[0].d))} and ${__rgFoe(P, free[1].d)} were both free on that side.` : free.length ? `${cap(__rgFoe(P, free[0].d))} was free on that side.` : `Against this look the ${of} ${A.est < -.5 ? "loses yards" : A.est < .5 ? "goes nowhere" : `gets only about ${yd(A.est)}`}.`;
    const p = A.pass && `${__rgMan(P, A.pass)} on the ${A.pass.rn.toLowerCase()}`, than = (x) => { const m = x.free.filter((z) => !z.hit && z.w > .45).length, n = `about ${__rgS(Math.round(x.E - A.est), "yard")} more`; return m < free.length ? (m ? `with only ${__rgFoe(P, x.free[0].d)} left free` : "with a blocker for everybody near the hole") : `good for ${n}`; }, sw = A.flip ?? A.alt, tip = sw && !A.far && !A.late ? (A.flip ? `The same run to the ${__rkDir(sw.s)} was better, ${than(sw)}.` : `${sw.name} was better, ${than(sw)}.`) : A.pass ? `A pass was there: ${p}.` : "";
    const ok = A.late || A.far ? "" : gap <= 0 && !free.length ? `Everybody near ${V(11, "the hole", "that side")} had a blocker on him` : gap < 0 ? `You had ${me.have} blockers for ${me.box} men up close` : free.length ? `Only ${__rgFoe(P, free[0].d)} was left free` : `They had ${me.box} up close`;
    other = tip; fix = clear ? `${hole} ${more}` : A.q < .5 ? other : "";
    if (A.q < .5) { why = "call"; first = bad; then = clear && L.steered ? hole : e.td || y >= P.need || P.sit.down < 3 && y >= 5 ? (A.beat.length ? `It worked because ${__rgFoe(P, A.beat[0])} missed the tackle.` : made ? `It worked this time. ${made}` : e.td ? "It worked this time." : `You still got ${yd(y)}.`) : other || stop; }
    else if (clear && L.steered) {
      why = "lane"; first = L.early ? `You cut ${L.early.toFixed(1)} seconds before the hole opened.` : `${hole} ${went}`.trim(); then = L.early ? hole : short ? more : "";
    }
    else if (short) { why = "stop"; first = blitz ? stop : A.q >= .7 ? V(12, "Right call.", "Good call.", "The call was fine.") + " " + stop : stop; then = blitz && T.d.pre[1] > 3.5 ? "You could not see that coming." : clear ? hole : ""; if (first.split(/\. (?=[A-Z])/).length > 2) then = ""; }
    else { why = "good"; fix = ""; first = A.beat.length && V(13, 1, 0) ? `${cap(__rgFoe(P, A.beat[0]))} missed ${him === "you" ? "you" : "him"}${L ? ` after the run ${L.a.t}` : ""}.` : L?.steered && L.lost < 1.5 && !/open$/.test(L.a.t) ? `You took it ${L.a.t}, right where the room was.` : made || (L ? `The hole opened ${L.a.t}.` : `${ok}.`); then = made && first === made && L ? `That opened the lane ${L.a.t}.` : e.td ? stop : A.deep && A.deep.ok < .4 && T ? `Then you steered back toward ${T.who}.` : V(14, stop, `${ok}.`) || stop; }
  }
  if (k.read) {   // the choice comes first, then how it went
    const s = __scoSay(P, e).trim(), i = s.indexOf(". "); first = s; then = i > 0 ? "" : clear && L.steered ? hole : e.td ? "Touchdown." : stop; if (!A.pick) { why = "call"; fix = "Watch the marked man: if he chases, keep it. If he waits, do nothing."; }
  }
  return { first, then, fix, why, other, stop, hole, went, more, clear, made, pass: !A.qb && A.q < .5 && !!A.pass && (A.far || A.late || !A.flip && !A.alt), say: [first, then].filter(Boolean).join(" ").split(/(?<=\.) (?=[A-Z])/).slice(0, 2).join(" ") };
}
function __rgGrade(P, e) {
  const r = P.rg; if (r.out) return r.out; const A = __rgSee(P, e), w = __rgWords(P, e, A), k = A.k, M = __rg.parts[A.qb ? "qb" : "run"], L = A.lane, lim = __rgLim, cap = __grCap, gone = e.td || e.yds >= P.need, y = e.yds, say = {};
  // The lane. He finds his own way when you do not steer, so then it hardly counts against you.
  let q = !L ? .85 : 1 - .9 * lim((L.lost - 1) / 6); if (L && !L.steered && !A.qb) q = .75 + .2 * q; const call = Math.round(M[0] * A.q), lane = Math.round(M[1] * q);
  let end, note; const more = k.slide || e.out ? Math.max(0, __rgReach(P, r, A.run.at(-1), A.run.at(-1).b[0], 6.6) - A.run.at(-1).b[1]) : 0;
  if (e.td) [end, note] = [1, "into the end zone"]; else if (A.qb && (k.slide || e.out)) { const soon = more > 5 && !gone; [end, note] = [soon ? .65 : 1, `${k.slide ? "slid" : "out of bounds"} before the hit${soon ? `, but about ${Math.round(more)} yards were left` : ""}`]; }
  else if (A.qb) [end, note] = [gone ? .7 : y > 2 ? .45 : .6, A.tk ? `hit by ${A.tk.who}` : "brought down"];
  else { const d = A.deep; end = d ? .3 + .6 * d.ok : .7; if (!A.over) end = .6; end = lim(end + .15 * A.beat.length); note = A.beat.length ? `got past ${A.beat.length === 1 ? __rgFoe(P, A.beat[0]) : `${__rgNum(A.beat.length)} men`}` : d ? (d.ok >= .6 ? "you steered him into open grass" : "you steered him toward their men") : e.out ? "out of bounds" : A.over ? (A.qb || L?.steered ? "ran it out" : "you let him run") : "never got past the line"; }
  end = Math.round(M[2] * end); const conv = e.td ? M[3] : gone ? Math.round(M[3] * (.85 + .15 * lim((y - P.need) / 8))) : Math.round(M[3] * .7 * lim(y / P.need)), pts = call + lane + end + conv;
  const f = A.looks?.me; say.call = k.read ? `the end ${k.read.chase ? "chased" : "waited"}, you ${k.keep ? "kept it" : "handed off"}` : A.qb ? (A.o ? `${__rgMan(P, A.o.o)} was open, ${Math.round(A.o.y)} yards downfield` : "nobody was open") + (r.rush < 5 ? `, rush ${r.rush.toFixed(1)} yards away` : ", no rush close") : `${f.box} up close, ${f.have} to block them${A.q < .5 && w.pass ? ", a pass was better" : A.q >= .7 ? ", a good look" : ""}`;
  say.lane = !L ? "caught before he could pick one" : `${L.a.t}${L.lost < 1.5 ? ", the best one" : `, ${Math.abs(L.dx) >= 1.2 && L.best[1] >= 2.5 ? `better ${L.a.t === L.b.t ? __rgFar(L.a, L.b, L.dx) : L.b.t}` : "nothing much better"}`}${L.steered || A.qb ? "" : ", his own choice"}`;
  say.end = note; say.chains = e.td ? "touchdown" : gone ? `${y > 0 ? "+" : ""}${y}, ${y > P.need ? `${y - P.need} more than needed` : "just enough"}` : `${y < 0 ? "−" : "+"}${Math.abs(y)}, needed ${P.need}`;
  const works = gone || P.sit.down < 3 && y >= 4, great = pts >= 185 && works, g = A.q >= .7 ? "Good" : A.q >= .5 ? "Fair" : "Bad", title = great ? "Great run" : A.qb ? (w.why === "run" ? (w.clear ? "Right to run, wrong lane" : works ? "Right to run, good run" : y < 0 ? "Right to run, stopped" : "Right to run, short") : w.why === "early" ? (works ? "Ran early, but it worked" : "Ran too early") : works ? "Throw was there, but it worked" : "Throw was there")
    : `${k.read ? (A.pick ? "Right choice" : "Wrong choice") : `${g} call`}, ${g === "Bad" ? (works ? "but it worked" : w.clear && L.steered ? "wrong lane" : "stopped") : w.clear && L.steered ? "wrong lane" : works ? "good run" : A.tk?.hit && A.tk.how === "free" ? "hit by a blitz" : y <= 1 ? "stuffed" : "short"}`;
  const first = gone; r.A = A; r.w = w;
  return (r.out = { tag: great ? "P" : pts >= 120 ? "G" : "M", dime: false, read: call, timing: 0, touch: 0, eyes: 0, conv, mot: 0, hit: 0, prot: 0, pts, head: `${e.play ?? "Handoff"}. ${__ruYards(e)}.`, ban: e.td ? "Touchdown" : first ? "First down" : __ruYards(e), sub: `${pts < 0 ? "−" : "+"}${Math.abs(pts)}`, title, coach: w.say, rows: [[A.qb ? "Decision" : k.read ? "Choice" : "Call", call, M[0], say.call], ["Lane", lane, M[1], say.lane], ["Finish", end, M[2], say.end], ["First down", conv, M[3], say.chains]] });
}
// ---- the panel, built from the same parts as the one for a throw
function __rgCard(J, P, e, R, row) {
  const w = P.rg.w, A = P.rg.A, gold = R.tag === "P", list = [["Play", `${e.play}, ${__ruYards(e).toLowerCase()}.`], ["Block", w.made], ["Lane", w.clear ? [w.hole, w.went, w.more].filter(Boolean).join(" ") : A.lane ? `He went ${A.lane.a.t}. ${A.lane.lost < 1.5 ? "There was no better way." : "No other way was much better."}` : ""], ["Tackle", w.stop]].filter((x) => x[1]).map(([k, t]) => [k, A.k.who === P.qb ? t.replace(/^He went/, "You went") : t]);
  return J.jsxs("div", { className: "card res", children: [
    J.jsx("span", { className: gold ? "tag gold" : "tag", style: gold ? undefined : { background: R.tag === "G" ? "#2f7d5b" : "#8f989f" }, children: R.title }),
    J.jsxs("div", { className: "big", children: ["+", R.pts, J.jsx("small", { children: " / 200" })] }),
    J.jsx("p", { className: "coach", children: R.coach }),
    J.jsx("ul", { className: "meters", "aria-label": "Points by part", children: R.rows.map(([n, v, most, t]) => J.jsxs("li", { className: v >= most ? "full" : "", children: [J.jsx("span", { className: "ml", children: n }), J.jsx("i", { className: "mb", "aria-hidden": "true", children: J.jsx("b", { style: { width: `${__rgLim(v / most) * 100}%` } }) }), J.jsxs("span", { className: "mv", children: ["+", v, J.jsxs("small", { children: ["/", most] })] }), J.jsx("span", { className: "mc", children: t })] }, n)) }),
    w.fix && !R.coach.includes(w.fix) && !(w.clear && R.coach.includes(w.hole)) && J.jsxs("div", { className: "p200", children: [J.jsx("span", { children: "Next time" }), J.jsx("b", { children: w.fix })] }),
    J.jsxs("details", { className: "fold", children: [J.jsxs("summary", { children: ["Why? ", J.jsx("span", { children: "the coach’s breakdown" })] }), J.jsx("ul", { className: "gs", children: list.map(([k, t]) => J.jsxs("li", { className: "nt", children: [J.jsx("i", { children: "" }), J.jsx("b", { children: k }), J.jsx("span", { children: t })] }, k)) }), J.jsx("p", { className: "p200d", children: "The points are for your choices, not for luck. He follows the play by himself, so the lane counts most when you steer. Runs do not change your QBR." })] }),
    row,
  ] });
}
// ---- the lesson: the look, the lane, the end
function __rgTape(P, e, end) {
  __rgGrade(P, e); const { A, w } = P.rg, k = A.k, L = A.lane, C = { y: "#ffd400", o: "#ff5a36", g: "#e5c062", w: "#ffffff" }, ring = (d, color, label) => ({ kind: "ring", at: { k: "def", id: d.id }, color, ...(label ? { label } : {}) }), him = { k: k.who.k === "rec" ? "rec" : k.who.k, id: k.who.id }, at = (t) => Math.min(Math.max(0, t), Math.max(.1, end - .05)), out = [];
  if (A.qb) { const r = P.rg; out.push({ t: at(r.t0), title: "When you took off", text: [A.o ? `${__grCap(__rgMan(P, A.o.o))} was open here.` : "Nobody was open here.", r.rush < 5 ? `The rush was ${r.rush.toFixed(1)} yards away.` : "Nobody was close to you."].join(" "), marks: [...(A.o ? [{ kind: "line", at: { k: "rec", id: A.o.o.id }, color: C.g }, { kind: "ring", at: { k: "rec", id: A.o.o.id }, color: C.g, label: "Open" }] : []), { kind: "ring", at: { k: "qb" }, color: C.y }] }); }
  else { const m = A.looks.me, free = m.free.filter((x) => x.w > .45); out.push({ t: 0, title: "What they showed", text: `${m.box} men up close, ${m.have} to block them.${free.length ? ` ${__grCap(__rgFoe(P, free[0].d))} had no blocker${free[0].hit ? ", and he was coming" : ""}.` : " Everybody near the hole had a blocker."}${A.q < .5 && w.why === "call" ? ` ${w.other}` : ""}`.trim(), marks: [...P.defs.filter((d) => d.pre[1] < 7.5 && Math.abs(d.pre[0] - 26.65) < 8.5 && !free.some((x) => x.d === d)).map((d) => ring(d, C.y)), ...free.slice(0, 3).map((x) => ring(x.d, C.o, "Free"))] }); }
  if (L) { const path = [L.n, ...A.run.filter((n) => n.t > L.n.t && n.t <= A.cross.t + .5)].map((n) => n.b), b = L.n.b, top = Math.max(1.5, Math.min(L.best[1], 9)); out.push({ t: at(Math.max(L.n.t, A.qb ? P.rg.t0 + .1 : 0)), title: w.clear ? "The hole" : "The lane", text: w.clear ? [w.hole, w.went, w.more].filter(Boolean).join(" ") : `${k.who === P.qb || L.steered ? "You" : "He"} went ${L.a.t}. ${w.made || (L.lost < 1.5 ? "There was no better way." : "No other way was much better.")}`, marks: [{ kind: "path", at: him, pts: path, color: C.w }, ...(w.clear ? [{ kind: "path", at: him, pts: [b, [L.best[0], Math.max(.4, b[1])], [L.best[0], Math.max(top, b[1] + 1)]], color: C.g, dash: 1 }] : []), ...(A.win && !w.clear ? [ring(A.win.d, C.y)] : [])] }); }
  const T = A.tk; out.push({ t: at((k.done?.t ?? end) - .12), title: __ruYards(e), text: [w.stop || (k.slide ? "You got down before the hit." : e.out ? "Out of bounds." : ""), A.qb && w.why !== "run" && !w.clear ? w.fix : ""].filter(Boolean).join(" ") || w.first, marks: T ? [ring(T.d, C.o), { kind: "arrow", at: { k: "def", id: T.d.id }, from: T.d.pre, color: C.o }] : [{ kind: "ring", at: him, color: C.y }] });
  return out;
}
// On top of the players, or the pile at the line would hide it.
function __rgTop() { const G = $game, b = G.phase === "replay" && G.mode === "vs" ? G.beat : null; if (b) for (const m of b.marks) if (m.kind === "path") __rgDraw(m, __ruEase((performance.now() - b.at) / 500)); }
function __rgDraw(m, s) { const p = __rcCurve(m.pts, m.dash ? 0 : 1), q = __rcPart(p, s); if (q.length < 2) return; __rcStroke(q, 7, "rgba(12,28,18,.6)", m.dash ? [10, 9] : null); __rcStroke(q, 4, m.color, m.dash ? [10, 9] : null); if (s > .9) __rcHead(p, .8, m.color); }
}
