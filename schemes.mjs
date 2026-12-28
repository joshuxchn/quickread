// Who blocks whom on a run, and the runs that need more than one man doing something special.
// Pasted into the game by runs.mjs, after runbook.mjs. Written up in PLAYS.md under "Blocking".
//
// Fields of a run besides those in runbook.mjs:
//   fam: runs that start the same way. cross: { who, job, at, t }: a tight end, second back or tight receiver who comes across: kick, trap, insert (through the hole first) or wrap (behind the pulling guard).
//   mo "jet": a receiver runs across before the snap and only fakes. pin: men with somebody on their inside block down, the others pull. crack: the first receiver outside blocks in.
//   hold: seconds after the snap until he may hurry. body: how the run feels to him, "slow" or "fast". te: needs a tight man on this side (1 the play side, -1 the other).
export const schemes = {
  // double teams: at least, at most (by kind of block) seconds together, and how near a linebacker may come before one of them goes for him
  pair: { least: .38, most: { zone: 1.05, duo: 1.4, gap: 1.1, reach: .6, wedge: 1.6 }, near: 3, push: { zone: [.35, .85], duo: [.1, 1.15], gap: [-.6, .8], reach: [1.2, .3], wedge: [0, 1.2] } },
  again: [.55, 4.6],                          // a blocker who lost his man looks for another after this many seconds, this near
  left: { end: 4.5, wide: 7, up: 10, must: 16, far: 3 },   // what it costs to leave a man alone, when there are not enough blockers. far: nobody gets to a lineman inside who stands farther from him than this
  dodge: [2.8, 1.35],                         // how far ahead the runner sees a man in the backfield, and how wide he goes around him
  meet: [1.3, .5],                            // on the way to a linebacker: how near he gets a hand on him, and how many seconds ahead he looks at most
  crowd: -.35,                                // seconds shorter a block out wide lasts for each tight end after the first on that side
  slow3: -.8,                                 // the same for an end around with three tight ends, whose blocks would last forever
  room: 4.4, squeeze: 5,                      // yards a second: how fast his own men, and blocked men, make way for the runner
  chip: .42,                                  // a lineman whose blocker comes from the next spot over gets a hand from the man over him first: seconds he is held up
  shared: .12,                                // each of their last four runs that starts the same way tells them this much (the same run: .3)
};

// More runs, in the same form as in runbook.mjs.
export const moreRuns = {
  sz: { n: "Split zone", fam: "in", t: "Best when they chase", from: "gpui", aim: 1.2, read: [-4.6, 2.4], block: "zone", cross: { job: "kick" }, long: .35, slow: { LB: .22, S: .15 }, risk: .06, w: 14 },
  duo: { n: "Double teams", fam: "down", t: "Best with few men up close", from: "gpui", aim: 2.4, read: [-2.6, 5], block: "duo", hold: 1.15, slow: { LB: .1, S: -.1 }, risk: .03, w: 16 },
  pin: { n: "Pin and pull", fam: "wide", t: "Best when the edge is thin", from: "gpui", aim: 7.6, read: [-2.8, 3.2], via: [[4.6, -4.6]], block: "pin", pin: 1, te: 1, seal: 1, long: .2, slow: { DL: .15, LB: 1, CB: .2, S: .6 }, risk: .05, w: 5 },
  wham: { n: "Tight end trap", fam: "trap", t: "Best against a hard rush", from: "gpui", aim: 2.4, read: [-2.2, 2.4], block: "gap", cross: { job: "trap" }, slow: { DL: .3, LB: .4 }, risk: .03, w: 2 },
  lead: { n: "Lead", fam: "down", t: "Best for a yard or two", from: "gpui", aim: 1.7, read: [-1.8, 2.2], block: "duo", cross: { job: "insert" }, slow: { LB: -.05, S: -.15 }, risk: .06, w: 8 },
  ctr2: { n: "Tight end counter", fam: "back", t: "Best when they chase", from: "gpui", aim: 4.2, read: [-2, 3.4], block: "gap", pull: { BG: "kick" }, cross: { job: "wrap", from: -1 }, step: 1, long: .8, slow: { DL: .35, LB: 1.05, S: .6 }, fool: .65, w: 4 },
  ctoss: { n: "Crack toss", fam: "wide", t: "Best against man coverage", from: "pui", aim: 9, read: [-3, 3.6], via: [[6.6, -5.2]], block: "reach", pull: { PT: "lead" }, crack: "edge", seal: 1, toss: 1, slow: { DL: .05, LB: -.12, S: -.3, CB: -.45 }, risk: .16, w: 4 },
  jetin: { n: "Sweep fake", fam: "in", t: "Best after a jet sweep", from: "gpui", aim: 1.4, read: [-2.8, 2.8], block: "zone", mo: "jet", long: .2, slow: { LB: .36, NB: .8, S: .4 }, risk: .03, w: 4 },
};

/* eslint-disable */
export function blocking() {
// ---- small things
function __scTe(P, o) { return o.te ?? (o.id === "Y" || P.look === "heavy" && o.id === "H"); }
function __scBig(P, o) { return o.k === "ol" ? 0 : __scTe(P, o) ? .3 : 2; }
// Pairs blockers with defenders so that nobody crosses anybody: both lists go from the play side to the back side. pay(e, d): what the pair costs, over 90 is never. skip(d): what it costs to leave him.
function __scMatch(L, D, pay, skip) {
  const n = L.length, m = D.length, T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), W = T.map((x) => x.map(() => 0));
  for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
    if (i === n && j === m) continue; let best = 1e9, w = 0;
    if (i < n && T[i + 1][j] < best) { best = T[i + 1][j]; w = 1; }
    if (j < m && T[i][j + 1] + skip(D[j]) < best) { best = T[i][j + 1] + skip(D[j]); w = 2; }
    if (i < n && j < m) { const c = pay(L[i], D[j]); if (c < 90 && T[i + 1][j + 1] + c < best) { best = T[i + 1][j + 1] + c; w = 3; } }
    T[i][j] = best; W[i][j] = w;
  }
  const out = new Map(); let i = 0, j = 0; while (i < n || j < m) { const w = W[i][j]; if (w === 3) out.set(L[i++], D[j++]); else if (w === 1) i++; else j++; } return out;
}
// The man who comes across: from the backfield, a wing, or the tight end on the side the job starts from. from: 1 the play side, -1 the back side, 0 either.
function __scCross(P, s, from = 1, runner = null) {
  const U = (o) => (o.path[0][0] - 26.65) * s, y = (o) => o.path[0][1];
  return P.recs.filter((o) => o !== runner && (y(o) < -3 && Math.abs(U(o)) < 5 || (!from || U(o) * from > 0) && Math.abs(U(o)) < (y(o) < -.9 ? 9.7 : 7.2) && (__scTe(P, o) || y(o) < -1.4))).sort((a, b) => y(a) - y(b))[0] ?? null;
}
// Can this run be run here, to this side? The parts that need a certain man.
function __scOk(P, k, s) {
  const U = (o) => (o.path[0][0] - 26.65) * s;
  if (k.te && !P.recs.some((o) => __scTe(P, o) && U(o) * k.te > 5 && U(o) * k.te < 7.8)) return false;
  if (k.cross && !__scCross(P, s, k.cross.from ?? 1)) return false;
  if (k.crack === "edge" && !P.recs.some((o) => U(o) >= 7.8 && U(o) < 14.6)) return false;
  return !k.mo || !!__scJet(P, k, s);
}
// The man in motion before the snap and which way he runs. On a fake he goes away from the run.
function __scJet(P, k, s) { const d = k.who === "jet" ? s : k.mo === "jet" ? -s : 0, o = d && __rkRunner(P, d); return o && (d === s || (o.path[0][0] - 26.65) * d > -16) ? { o, s: d } : null; }
function __scSeen(id, past) { const f = __rk[id].fam; return Math.min(1, past.slice(-4).reduce((a, x) => a + (x === id ? .3 : f && __rk[x]?.fam === f ? __sc.shared : 0), 0)); }

// ---- who does what. Counts the men who are really there. u: yards from the ball toward the play.
function __scPlan(P, k, front, second, gun, man) {
  const b = k.play, s = k.s, U = k.U, mid = 26.65, uo = (e) => U(e.p), ol = [...P.ol].sort((a, z) => uo(z) - uo(a)), names = ["PT", "PG", "C", "BG", "BT"], kind = b.block, duo = kind === "duo", zone = kind === "zone", reach = kind === "reach", gap = kind === "gap", pass = kind === "pass", away = kind === "away";
  const used = new Set(), busy = new Set(), H = typeof __rcHelper === "function" ? __rcHelper(P) : null, own = H && H.e !== k.who ? H : null;
  const add = (e, d, o) => { if (d) used.add(d); busy.add(e); const x = { e, d: d ?? null, sp: 5.4, push: [0, .45], v: [0, 0], t: 0, until: 0, off: 0, t0: 0, might: .55 + .9 * k.rnd(), ...o }; k.blk.push(x); return x; };
  const free = () => second.filter((d) => !used.has(d)), near = (u, y, l, far = 9) => l.map((d) => [Math.hypot(uo(d) - u, (d.p[1] - y) * .7) - (d.role.r && d.lab !== "DL" ? 1.5 : 0), d]).filter((x) => x[0] < far).sort((a, z) => a[0] - z[0])[0]?.[1];
  // The man who comes across, and the pulling men.
  let cross = b.cross ? __scCross(P, s, b.cross.from ?? 1, k.who) : null; const pull = {};
  if (b.pin) {
    const te = P.recs.some((o) => o !== k.who && uo(o) > 5 && uo(o) < 7.8), cov = (u, l = front) => l.some((d) => d.lab === "DL" && uo(d) > u - 1.9 && uo(d) < u + .75);
    // Who has a man on him or just inside him blocks down on him. The next man in is then free to pull.
    const took = new Set(); for (const [n, e] of [["PT", ol[0]], ["PG", ol[1]], ["C", ol[2]]]) { const d = front.find((x) => !took.has(x) && uo(x) > uo(e) - 2.6 && uo(x) < uo(e) + (n === "PT" && !te ? 2.6 : .4)); if (d) took.add(d); else if (n !== "PT" || te) pull[n] = e; }
    const l = Object.keys(pull); if (l.length > 2) delete pull[l[2]]; k.pullHow = {}; Object.keys(pull).forEach((n, i) => (k.pullHow[n] = i ? "lead" : "wide"));
  } else for (const [n, how] of Object.entries(b.pull ?? {})) { pull[n] = ol[names.indexOf(n)]; (k.pullHow ??= {})[n] = how; }
  // A second back goes first, whatever the run is.
  const lead = own?.how === "lead" ? own.e : cross || pass || kind === "wedge" ? null : P.recs.find((o) => o !== k.who && o !== k.fake && o.p[1] < -3 && Math.abs(uo(o)) < 5) ?? null, cracker = b.crack || own?.how === "crack" ? P.recs.filter((x) => x !== k.who && x !== cross && uo(x) >= 7.8 && uo(x) < 15.6).sort((a, z) => uo(a) - uo(z))[0] : null;
  const tight = P.recs.filter((o) => o !== k.who && !k.out?.has(o) && o !== k.fake && o !== lead && o !== cracker && (Math.abs(uo(o)) < (o === own?.e || __scTe(P, o) && uo(o) > 0 ? 9.6 : 7.8)) && o.p[1] > -3);
  // How far each man reaches toward the play for his first man.
  const shift = (u) => away ? (u > 3 ? .6 : -.3) : zone ? .7 : reach ? 1.3 : duo ? .1 : b.pin ? (u > .5 ? -1.6 : -.2) : gap ? (u > 5.4 ? 0 : u > .5 ? -.7 : u > -1 ? -1.2 : -.4) : 0;
  const end = [...front].filter((d) => uo(d) > 3)[0], bend = [...front].reverse().find((d) => uo(d) < -3);
  let keep = [], kick = null, across = null, first;
  for (let go = 0; go < 4; go++) {
    const hows = Object.keys(pull).map((n) => k.pullHow[n]); keep = [];
    kick = hows.includes("kick") ? end : hows.includes("trap") ? [...front].reverse().find((d) => uo(d) > .6) : null; if (kick) keep.push(kick);
    across = cross ? (b.cross.job === "kick" ? bend : b.cross.job === "trap" ? [...front].reverse().filter((d) => uo(d) > .3 && uo(d) < 4.2).sort((a, z) => (z.lab === "DL") - (a.lab === "DL"))[0] : null) : null; if (across) keep.push(across);
    if (cracker && b.crack === "edge" && end && !tight.some((o) => o !== cross && uo(o) > 5)) keep.push(end);
    if (b.free) { const d = [...front].reverse().find((x) => uo(x) < -3); if (d) { keep.push(d); k.left = d; } }
    const line = [...ol.filter((e) => !Object.values(pull).includes(e)), ...tight.filter((o) => o !== cross)].sort((a, z) => uo(z) - uo(a)), men = front.filter((d) => !keep.includes(d)).sort((a, z) => uo(z) - uo(a));
    const c = __sc.left, pay = (e, d) => { const u = uo(e), g = Math.abs(u + shift(u) - uo(d)), raw = Math.abs(u - uo(d)), inside = d.lab === "DL" && d.p[1] < 2 && (Math.abs(uo(d)) < 3.4 || Math.abs(uo(d)) < Math.abs(u)); return raw > (inside ? c.far : 5.4) ? 99 : g + .12 * g * g + (inside ? 1.5 * Math.max(0, raw - 1.8) : 0) + (d.lab === "DL" ? __scBig(P, e) : 0) + (d.p[1] > 2.4 ? .8 : 0); };
    const skip = (d) => { const u = uo(d); return u < -4 ? (pass ? 9 : c.end) : u > b.aim + 4.5 ? c.wide : d.lab !== "DL" ? c.up : c.must; };
    first = __scMatch(line, men, pay, skip); const got = new Set(first.values()), lost = men.filter((d) => !got.has(d) && uo(d) > -3.2 && uo(d) < b.aim + 3);
    if (!lost.length || !Object.keys(pull).length && !cross) { first.line = line; break; }
    // Too many men there for this play: whoever was going to leave that spot stays home.
    const d = lost[0], n = Object.keys(pull).sort((x, z) => Math.abs(uo(pull[x]) - uo(d)) - Math.abs(uo(pull[z]) - uo(d)))[0], far = n ? Math.abs(uo(pull[n]) - uo(d)) : 9;
    if (n && far < 4 && !(cross && Math.abs(uo(cross) - uo(d)) < far)) delete pull[n]; else if (cross && Math.abs(uo(cross) - uo(d)) < 4 && b.cross.job !== "insert") cross = null; else { first.line = line; break; }
  }
  const line = first.line ?? [], mine = new Map();
  for (const [e, d] of first) {
    if (d.lab === "DL" && !pass) { const f = Math.abs(uo(d)) < 3.4 || Math.abs(uo(d)) < Math.abs(uo(e)) ? Math.min(1, (Math.abs(uo(e) - uo(d)) - 1.2) / .9) : 0; if (f > 0) { const m = k.st.get(d); m.wait += __sc.chip * f; m.chip = 1; } }
    const u = uo(e), out = (gap || duo) && !kick && uo(d) > b.aim + .3 && uo(d) > 3;
    const seal = b.seal && uo(d) > 4.6 && u > 3, push = seal ? [-.35, .3] : away ? [u > 3 ? .5 : -.7, .3] : zone ? [.55, .5] : reach ? [u < -1 ? .7 : 1.5, .15] : pass ? [uo(d) > b.aim ? 1.3 : -1.3, .1] : b.pin ? [u > 3 ? -.7 : .4, .3] : duo ? (uo(d) > b.aim ? [out ? .7 : .25, .6] : [-.3, .7]) : gap ? (out ? [.9, .3] : u > .5 ? [-.7, .55] : [-.35, .3]) : [0, .95];
    mine.set(d, add(e, d, { push, t0: pass ? .3 : 0, set: pass ? 1 : 0, long: (reach || b.pin ? -.05 : 0) + (b.long ?? 0) }));
  }
  // The pulling men: one kicks out or traps the man left for him, the others go through or around and take the first man there.
  const y = gun ? -2.5 : -2.3; let nth = 0;
  for (const [n, e] of Object.entries(pull)) {
    const how = k.pullHow[n], u = uo(e);
    if (how === "kick" || how === "trap") { if (kick) add(e, kick, { sp: 6.8, via: [[u + .5, y]], push: [how === "trap" ? 1.5 : 1.3, .2], pull: 1, long: .1 + (b.long ?? 0), out: 1 }); else add(e, near(b.aim + 2, 3, free()), { sp: 6.8, via: [[u + .5, y], [b.aim + .4, -1.2]], push: [.6, .5], deep: 1, pull: 1, lead: 1 }); continue; }
    const wide = b.aim > 6, out = n === "PT" || how === "wide", l = P.defs.filter((d) => !used.has(d) && d.lab !== "DL" && d.p[1] < 11), to = wide ? near(out ? b.aim + 2 : b.aim - 1.4, 3.6, out ? l : l.filter((d) => uo(d) < b.aim + 2), 14) : near(b.aim + .4, 4, free());
    const back = nth++ * .35; add(e, to, { sp: wide ? 6.9 : 7.3, via: wide ? [[u + 1, (k.who === P.rb ? -2.2 : -2.6) - back], [b.aim - (out ? .2 : 1.6), -1.8 - back]] : [[u + .5, y - back], [b.aim - 1.3, y + .1], [b.aim - .1, -.2]], push: wide ? [out ? 1 : .4, .6] : [.4, .6], deep: 1, pull: 1, lead: 1, long: .25 });
  }
  if (across) { const m = k.st.get(across); m.wait = Math.max(m.wait, b.cross.job === "kick" ? .8 : .6); m.creep = 1; }   // nobody touches him: he comes up the field and looks for the ball
  if (cross) {
    const job = b.cross.job, u = uo(cross), deep = cross.p[1] < -3; tight.splice(tight.indexOf(cross) >>> 0, tight.includes(cross) ? 1 : 0);
    // Flat behind the line, always at the same depth, so it looks the same whatever he goes to do.
    if ((job === "kick" || job === "trap") && across) add(cross, across, { sp: 6.9 + (deep ? 0 : .5 * Math.max(0, u - 6.4)), via: job === "kick" ? (deep ? [[-1.6, -2.3]] : [[u - 1.3, -1.75], [.4, -1.8], [-2.8, -1.5]]) : (deep ? [[uo(across) + 1.6, -2.3]] : [[u - 1.2, -1.95], [uo(across) + 1.5, -1.7]]), push: job === "kick" ? [-1.3, .2] : [-1.5, .25], pull: 1, out: -1, long: .15 });
    else if (job === "wrap") add(cross, near(b.aim + .2, 4, free()), { sp: 7.2, t0: .12, set: 4, via: [[u + 1.4, -2.9], [b.aim - 2.2, -2.7], [b.aim - .2, -.4]], push: [.4, .6], deep: 1, pull: 1, lead: 1, long: .25 });
    else add(cross, near(b.aim + .2, 4, free()), { sp: 6.8, via: deep ? [[b.aim * .8, -2], [b.aim, -.1]] : [[Math.max(b.aim + 1.6, u - 2.6), -2], [b.aim + .1, -.3]], push: [.3, .7], deep: 1, pull: 1, lead: 1, long: .2 });
  }
  if (lead && lead !== cross) { const wide = b.aim > 5, d = near(b.aim + (wide ? .8 : .3), 4, free()); if (d) add(lead, d, { sp: 6.6, via: wide ? [[b.aim - .6, -1.4]] : [[b.aim + .1, -1]], push: [.35, .6], deep: 1, pull: 1, lead: 1, long: .1 }); }
  if (cracker) { const d = b.crack === "edge" && keep.includes(end) ? end : near(b.crack === "edge" ? 6 : 5.5, 3, [...front, ...second].filter((x) => !used.has(x) && x !== kick && uo(x) > 1.5), 9); if (d) add(cracker, d, { sp: 6.8, push: [-.7, .25], deep: 1, long: .2, crack: 1 }); }
  // The rest: help next door first, then on to a linebacker, again without crossing.
  const rest = line.filter((e) => !busy.has(e)).sort((a, z) => uo(z) - uo(a)), low = [...free(), ...front.filter((d) => !used.has(d) && !keep.includes(d) && d.lab !== "DL")].filter((d) => d.p[1] < 9).sort((a, z) => uo(z) - uo(a));
  const lean = zone ? .9 : reach ? 1.9 : duo ? .2 : gap || b.pin ? -1 : 0, flow = (d) => uo(d) + (d.lab === "LB" && !pass ? .12 * Math.max(-4, Math.min(5, b.aim - uo(d))) : 0);
  const climb = __scMatch(rest, low, (e, d) => { const g = Math.abs(uo(e) + lean - flow(d)); return g > 7 ? 99 : g + (d.p[1] > 6.5 ? 1.5 : 0) + (__scBig(P, e) > 1 ? 1 : 0); }, (d) => 11 - Math.min(8, 1.1 * Math.abs(uo(d) - b.aim)) + (d.role.r ? 2 : 0)), twin = new Set();
  for (const e of rest) {
    const d = climb.get(e) ?? null, u = uo(e); let help = null;
    if (!pass && !away) help = [...mine].filter(([q, x]) => !twin.has(q) && x.e !== e && Math.abs(uo(q) - u) < 2.75 && Math.abs(uo(x.e) - u) < 3 && q.p[1] < 2.4).sort((a, z) => Math.abs(uo(a[0]) - u - lean * .6) - Math.abs(uo(z[0]) - u - lean * .6))[0] ?? null;
    if (help) twin.add(help[0]);
    const x = add(e, d, { sp: 6, deep: 1, help: help?.[0] ?? null, w: help ? Math.sign(u - uo(help[1].e)) || 1 : 0, t0: pass ? .45 : 0, set: pass ? 1 : 0, push: reach ? [.8, .4] : [(d ? uo(d) : 0) > b.aim ? .5 : -.5, .5] });
    if (help) help[1].two = x;
  }
  // The receivers block whoever is over them. One with nobody there goes for the deep man on the way the ball is going.
  for (const o of [...P.recs].sort((a, z) => uo(z) - uo(a))) if (!busy.has(o) && o !== k.who && o !== k.fake) {
    const far = (x) => Math.hypot(x.p[0] - o.p[0], x.p[1] - o.p[1]), l = P.defs.filter((x) => !used.has(x) && x.lab !== "DL"), d = l.filter((x) => far(x) < 9.5).sort((a, z) => far(a) - far(z))[0] ?? l.filter((x) => far(x) < 17 && x.p[1] > 7).sort((a, z) => far(a) + Math.abs(uo(a) - b.aim) - far(z) - Math.abs(uo(z) - b.aim))[0];
    add(o, d ?? null, { sp: 5.8, deep: 1, t0: pass ? .5 : 0, set: pass ? 2 : 0 });
  }
  // Around the end with two or more tight ends out there: everybody sees where it goes, and small fast men do not stay blocked for long.
  if (b.aim > 6) { const n = P.recs.filter((o) => __scTe(P, o) && uo(o) > 5 && uo(o) < 13).length; if (n > 1) for (const x of k.blk) if (x.d && x.d.lab !== "DL" && uo(x.d) > 2) x.long = (x.long ?? 0) + __sc.crowd * (n - 1); }
  if (own) for (const x of k.blk) { const u = uo(x.e), me = x.e === own.e; if (me) x.might += .3; if (me || Math.abs(u - uo(own.e)) < 4.6 || own.how === "cut" && u < 0) x.long = (x.long ?? 0) + (me || own.how === "cut" ? .35 : .2); }
  { const a = __scgAnswer(P.sn, P.moD?.base ?? P.moD ?? {}); const w = a ? __scg.hold[a] : P.fk === "N" ? __scg.hold.tuck : 0; if (w) for (const x of k.blk) x.long = (x.long ?? 0) + w; }   // three tight ends against small men (groups.mjs)
  // Nobody blocks the man on the back side: he has to make sure the passer has not kept it.
  if (!pass) for (const d of front) if (!used.has(d) && uo(d) < -4) { k.st.get(d).wait += .45 * (1 - k.seen); k.left ??= d; }
}

// ---- the runner's eyes. Once, just behind the line, he looks at one man and which side his blocker has him on. Outside of his blocker: go inside him. Inside: go around.
function __scRead(P, k) {
  const pl = k.play, a = pl.aim, U = k.U; if (k.eye) return k.eye; if (pl.who === "qb") return (k.eye = {});
  const on = [...k.st].filter(([d, m]) => d.p[1] > -2.5 && d.p[1] < 7 && U(d.p) > a + pl.read[0] - 1 && U(d.p) < a + pl.read[1] + 2), lb = pl.block === "duo";
  const list = lb ? on.filter(([d, m]) => d.lab === "LB" && !m.held) : on.filter(([d, m]) => m.held && d.lab === "DL"), [d, m] = list.sort((x, y) => Math.abs(U(x[0].p) - a) - Math.abs(U(y[0].p) - a))[0] ?? []; if (!d) return (k.eye = {});
  const u = U(d.p), g = lb ? u - a : u - U(m.held.e.p); return (k.eye = { d, to: lb ? (g > -.3 ? u - 2.4 : u < a - 1 && d.p[1] < 3.6 ? a + 2 : a) : g > .3 ? u - 1.4 : g < -.3 ? u + 1.4 : a });
}
function __scBias(k, a) { const e = k.eye; return e?.to == null ? 0 : .3 * Math.exp(-(((a - e.to) / 1.3) ** 2)); }
// A blocked man in the backfield right in his way: he goes by on the side where the blocker is.
function __scDodge(P, k, to) {
  if (k.via.length || k.play.who === "qb") return to; const b = k.who.p, u = k.U(b), L = Math.hypot(to[0] - u, to[1] - b[1]) || 1, f = [(to[0] - u) / L, (to[1] - b[1]) / L]; let near = __sc.dodge[0], go = to;
  for (const [d, m] of k.st) {
    if (d.p[1] > .4 || !m.held) continue; const x = k.U(d.p) - u, y = d.p[1] - b[1], on = x * f[0] + y * f[1], off = x * f[1] - y * f[0]; if (on < .2 || on > near || Math.abs(off) > 1.05) continue;
    const w = k.U(m.held.e.p) - k.U(d.p), side = Math.abs(w) > .25 ? Math.sign(w) : -Math.sign(off) || 1; near = on; go = [k.U(d.p) + side * __sc.dodge[1], d.p[1] + .3];
  }
  return go;
}
// What he did with it, for the words after the play.
function __scCut(P, k, u) { const pl = k.play, g = u - pl.aim; k.cutSay = pl.who === "qb" || k.free ? "" : g < -2.1 ? "He cut it back. " : g > 2.1 && pl.aim < 6 ? "He took it outside. " : ""; }

// ---- which run fits what you can see: men up close, how the front stands, man or zone once motion has told you, and what they did last time. Never what they are about to do.
function __scSee(P) {
  if (P.scSee) return P.scSee; const mid = 26.65, dl = P.defs.filter((d) => d.lab === "DL"), box = __rkBox(P), kn = typeof __moKnown === "function" ? __moKnown(P) : null, v = __vs.v, cpu = v?.poss === "cpu";
  const see = { box, light: box <= 6, loaded: box >= 8 || box > 5 + P.recs.filter((o) => Math.abs(o.path[0][0] - mid) < 7.8).length, man: kn ? kn.man : null, crowd: P.defs.filter((d) => d.lab !== "DL" && d.pre[1] < 2.4 && Math.abs(d.pre[0] - mid) < 6).length >= 2,
    deep: P.defs.filter((d) => /^(S|FS|SS|DB)$/.test(d.lab) && d.pre[1] > 10).length >= 2, chase: !cpu && v?.rc === 1, jet: ((cpu ? v?.crl : v?.rl) ?? []).slice(-6).includes("jet"), short: P.sit.togo <= 2 || P.g <= 3, one: dl.filter((d) => Math.abs(d.pre[0] - mid) < 1.75).map((d) => Math.sign(d.pre[0] - mid) || 0)[0] ?? 0,
    out: (s) => Math.max(0, ...P.defs.filter((d) => d.pre[1] < 3.4).map((d) => (d.pre[0] - mid) * s)) };
  if (!kn) return see; return (P.scSee = see);
}
const __scWhy = { short: "You need only a yard or two", chase: "They chased your last run", jet: "They saw you run the sweep", man: "Man coverage: they follow your men away", zone: "Zone: they stay in their spots", crowd: "They crowd the line", loaded: "Many men inside", light: "Few men up close", thin: "Nobody wide on that side", deep: "Two men play deep" };
const __scGood = { iz: ["light", "zone"], oz: ["man", "thin", "light"], power: ["short", "loaded"], counter: ["chase"], trap: ["crowd"], toss: ["thin", "deep"], jet: ["loaded", "thin", "man"], hide: ["loaded", "thin"], around: ["chase"], sz: ["chase", "man"], duo: ["light", "deep", "zone"], pin: ["thin", "loaded"], wham: ["crowd", "loaded"], lead: ["short", "light"], ctr2: ["chase", "loaded"], ctoss: ["man", "thin"], jetin: ["jet", "man"] };
const __scBad = { iz: ["loaded"], oz: ["crowd"], sz: ["loaded"], duo: ["loaded"], toss: ["man"], ctoss: ["zone"], pin: ["crowd", "crowd", "crowd"], wham: ["light"], jetin: ["nojet"] };
// w: how much likelier it is offered. why: one short reason, the one that says most.
function __scFit(P, id, s) {
  const e = __scSee(P), has = (x) => (x === "zone" ? e.man === false : x === "thin" ? e.out(s) < 6.1 : x === "nojet" ? !e.jet : !!e[x]), good = (__scGood[id] ?? []).filter(has), bad = (__scBad[id] ?? []).filter(has); let w = 1.45 ** good.length * .65 ** bad.length;
  // The side: wide runs and counters go where their tackle stands close to the center, power where he does not, double teams to the tight end.
  if (e.one) w *= /^(oz|pin|ctoss|toss|counter|ctr2)$/.test(id) ? (e.one === s ? 1.25 : .85) : id === "power" ? (e.one === s ? .85 : 1.2) : 1;
  if (/^(duo|power)$/.test(id)) w *= P.recs.some((o) => __scTe(P, o) && (o.path[0][0] - 26.65) * s > 5 && (o.path[0][0] - 26.65) * s < 9.7) ? 1.2 : .8;
  return { w, why: good.map((x) => __scWhy[x]) };
}
// Remembered for the next list: did somebody from the far side run him down?
function __scNote(P, k, by) { const v = __vs.v; if (P.ru !== k || !k.U || k.qbr || k.pass || k.keep) return; if (v && v.poss === "you" && !$game.sim) v.rc = by && (by.pre[0] - 26.65) * k.s < -1.5 && k.play.aim > 1 && by.pre[1] < 7 ? 1 : 0; __scCut(P, k, k.cross ?? k.U(k.who.p)); }

// ---- the blocks, one step
function __scBlocks(P, k, t, dt) {
  const c = __ru, z = __sc, b = k.who.p, S = k.s, kind = z.pair.push[k.play.block] ? k.play.block : "zone";
  const span = (e, on) => { const l = k.spans.get(e) ?? k.spans.set(e, []).get(e), q = l.at(-1); if (on) { if (!q || q[1] < 1e8) l.push([t, 1e9]); } else if (q && q[1] > 1e8) q[1] = t; };
  const next = (x, o = {}) => { x.off = 1; const n = { ...x, d: null, help: null, two: null, via: null, set: 0, t: 0, until: 0, off: 0, hit: 0, deep: 1, sp: 5.2, look: 0, long: 0, lead: 0, pull: 0, out: 0, crack: 0, push: [0, .5], v: [0, 0], ...o }; k.blk.push(n); return n; };
  const take = (x, d, m) => {   // he has him
    const q = x.deep ? c.holdDown : c.hold; m.held = x; x.t = t; x.until = t + (q[0] + q[1] * k.rnd()) * k.lv[1] * __blHold(P, d) * (1 - .12 * k.seen) + (x.long ?? 0) + (m.eye && m.saw == null ? __ey.shed * m.slow : 0); if (k.play.risk && !x.deep && !x.two?.hit && !x.helped && d.lab === "DL" && k.rnd() < k.play.risk) x.until = t + .2 + .45 * k.rnd(); span(d, 1); span(x.e, 1);   // now and then one of them is beaten at once
    if (x.out && Math.sign(k.U(d.p) - k.play.aim) !== x.out && Math.abs(k.U(d.p) - k.play.aim) > .3 && x.out > 0) { x.push = [-x.push[0], x.push[1]]; k.log = 1; }   // he came inside: seal him there, and the runner goes around
  };
  const find = (x) => {   // the man who can hurt the runner most, near enough to get to
    const p = x.e.p; let best = 1e9, to = null;
    for (const [q, n] of k.st) {
      if (n.held || t < n.miss || k.read?.d === q && t < k.mesh + .55 || q.p[1] < b[1] - .8 || n.beat?.e === x.e && t < n.beat.t + 1.1) continue; const g = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]); if (g > z.again[1]) continue;
      if (k.blk.some((o) => o !== x && !o.off && o.d === q && Math.hypot(o.e.p[0] - q.p[0], o.e.p[1] - q.p[1]) < g + .5)) continue;
      const v = g + .6 * Math.hypot(q.p[0] - b[0], q.p[1] - b[1]); if (v < best) { best = v; to = q; }
    }
    return to;
  };
  // They cross right after the snap: two neighbors trade men instead of running after them.
  if (t > .1 && t < .5 && t >= (k.trade ?? 0) && k.play.block !== "pass") {
    k.trade = t + .07; const l = k.blk.filter((x) => x.e.k === "ol" && x.d && !x.off && !x.help && !x.via?.length && !x.until && !k.st.get(x.d).held), D = (x, y) => Math.hypot(x.e.p[0] - y.d.p[0], x.e.p[1] - y.d.p[1]);
    for (const x of l) for (const y of l) if (x !== y && (x.d.lab === "DL" || y.d.lab === "DL") && !x.two && !y.two && D(x, x) + D(y, y) > D(x, y) + D(y, x) + .5) { const d = x.d, q = x.deep, w = x.push; x.d = y.d; x.deep = y.deep; x.push = y.push; y.d = d; y.deep = q; y.push = w; }
  }
  for (const x of [...k.blk]) {
    const e = x.e, p = e.p; if (e === k.who || x.off && !(x.d && k.st.get(x.d)?.held === x)) continue; let d = x.d, m = d && k.st.get(d);
    if (k.done) { if (m?.held === x) { m.held = null; span(d); span(e); } if (x.hit) { x.hit = 0; span(e); } __ruMove(e, x, p, 1, dt, 12); continue; }
    if (t < x.t0 && x.set) {
      if (x.set === 1) { __ruMove(e, x, [e.x0 ?? p[0], -2.3], 3.4, dt); if (m && !m.held && Math.hypot(d.p[0] - p[0], d.p[1] - p[1]) < 1.1) x.t0 = t; }   // shows pass
      else if (x.set === 2) __ruMove(e, x, [p[0], p[1] + 3], 5, dt);
      continue;
    }
    if (x.via?.length) {
      const v = x.via[0], to = [k.X(v[0]), v[1]], n = x.via[1], a = n ? Math.max(0, 1 - Math.hypot(to[0] - p[0], to[1] - p[1]) / 1.6) : 0, go = a ? [to[0] + (k.X(n[0]) - to[0]) * a, to[1] + (n[1] - to[1]) * a] : to;   // he rounds the corner instead of stopping there
      __ruMove(e, x, [go[0] + (go[0] - p[0]) * .6, go[1] + (go[1] - p[1]) * .6], x.sp, dt);
      const g = d ? Math.hypot(d.p[0] - e.p[0], d.p[1] - e.p[1]) : 99; if (x.lead && d && d.p[1] < 4 && g < 3.2 || !x.lead && d && g < 1.9 && !m.held) x.via.length = 0; else if (Math.hypot(to[0] - e.p[0], to[1] - e.p[1]) < .7 || n && (e.p[0] - to[0]) * (k.X(n[0]) - to[0]) + (e.p[1] - to[1]) * (n[1] - to[1]) > -.25 && Math.hypot(to[0] - e.p[0], to[1] - e.p[1]) < 1.6 || x.lead && x.via.length === 1 && g < 1.6) x.via.shift(); continue;
    }
    const wide = x.lead && k.play.block === "away";
    if (wide && !x.until && Math.hypot(b[0] - p[0], b[1] - p[1]) > 6.5) { __ruMove(e, x, [k.X(k.play.aim - 1), .3], 6, dt); continue; }   // leading a long run around the end, he waits out there for him
    // Two on one. Shoulder to shoulder, eyes on the linebacker; the one on his side goes when he comes, or when it is time.
    if (x.help) {
      const q = x.help, n = k.st.get(q), y = k.blk.find((o) => o.two === x), old = y && !y.off ? y : null, gap = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]), W = S * x.w;
      if (old && gap < 1.16 && !x.hit && !__blHeld(P, q, t)) { x.hit = t; span(e, 1); if (!n.held) {
          if (Math.hypot(old.e.p[0] - q.p[0], old.e.p[1] - q.p[1]) < 1.75) take(old, q, n);
          else { x.hit = 0; const y = next(x, { d: q, push: old.push, deep: 0, might: old.might, v: x.v }); old.off = 1; old.two = null; take(y, q, n); next(old, { d, sp: 6, v: old.v }); continue; }   // his neighbor is late: this man takes him alone and the other goes on
        } }
      const on = x.hit ? t - x.hit : 0, by = d ? d.p[1] - q.p[1] : 9, side = d ? (k.U(d.p) - k.U(q.p)) * x.w : 0, late = z.pair.most[kind] ?? 1;
      const done = !old || n.held && n.held !== old || (x.hit ? on > z.pair.least && (d && by < z.pair.near + (d.role.r ? 1 : 0) || on > late) || !d && on > 1.7 || b[1] > q.p[1] - .6 : t > .95 || d && d.p[1] < q.p[1] + 1.2 && t > .3);
      if (!done) { __ruMove(e, x, [q.p[0] + W * .5 + n.v[0] * .15, q.p[1] - .76], x.hit ? 3.4 : 4.9, dt); if (x.hit && n.held === old) old.until = Math.max(old.until, t + .85 + .5 * old.might); continue; }
      if (x.hit) span(e);
      // He is over the other man's shoulder: then that one goes and this one stays.
      if (x.hit && d && side < -.8 && old && n.held === old && !(m.held)) { const stay = next(x, { d: q, t: x.hit, until: Math.max(old.until, t + 1), push: old.push, deep: 0, might: old.might, v: x.v }); old.off = 1; old.two = null; n.held = stay; span(e, 1); span(old.e); next(old, { d, sp: 6, v: [0, 0], t0: 0 }); continue; }
      x.help = null; if (old) old.two = null; x.hit = 0; x.v = [x.v[0], Math.max(x.v[1], 1)];
    }
    if (m?.held && m.held !== x) { d = x.d = null; }
    if (m && d && !m.held && (d.p[1] < b[1] - 1.2 || t < m.miss && !x.until)) d = x.d = null;
    // Through the hole a pulling man takes whoever is closest to him and the runner.
    if (x.lead && !x.until && (k.play.block !== "reach" || !d)) { let best = d ? Math.hypot(d.p[0] - p[0], d.p[1] - p[1]) + .5 * Math.hypot(d.p[0] - b[0], d.p[1] - b[1]) - .8 : 1e9; for (const [q, n] of k.st) if (q !== d && !n.held && t >= n.miss && !(k.read?.d === q && t < k.mesh + .55) && q.p[1] > p[1] - .6 && !k.blk.some((o) => o !== x && !o.off && o.lead && o.d === q)) { const g = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) + .5 * Math.hypot(q.p[0] - b[0], q.p[1] - b[1]); if (g < best && g < 9) { best = g; d = x.d = q; m = n; } } }
    if (!d && t >= (x.look ?? 0)) { x.look = t + .1; d = x.d = find(x); m = d && k.st.get(d); }
    if (!d) { const far = Math.hypot(b[0] - p[0], b[1] - p[1]); __ruMove(e, x, far < 2.4 && b[1] < p[1] ? [p[0], p[1] + 1] : [p[0] + (b[0] - p[0]) * .3, Math.max(p[1] + .4, b[1] - 2.5)], 2.8, dt, 12); continue; }
    if (!m.held) {
      // A lineman gets to the side he wants to move his man from; the others get between him and the runner.
      const l = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]) || 1, off = Math.hypot(d.p[0] - p[0], d.p[1] - p[1]), T = x.deep && !x.pull ? Math.min(z.meet[1], off / (x.sp + Math.hypot(...m.v))) : .22, to = x.deep && !x.pull || x.set ? [d.p[0] + (b[0] - d.p[0]) / l * .6, d.p[1] + (b[1] - d.p[1]) / l * .6] : [d.p[0] - S * Math.sign(x.push[0]) * .45, d.p[1] - .65];
      __ruMove(e, x, [to[0] + m.v[0] * T, to[1] + m.v[1] * T], x.sp, dt);   // to where he will be, not where he is
      if (Math.hypot(d.p[0] - e.p[0], d.p[1] - e.p[1]) < (x.set === 1 || x.lead ? 1.3 : x.deep ? z.meet[0] : m.chip ? 1.4 : 1.05) && !__blHeld(P, d, t)) take(x, d, m);
      else if (t > 1 && d.p[1] < p[1] - 2.2) x.d = null;
      continue;
    }
    // The man he had got away. After a moment he looks for another.
    if (t >= x.until) { m.held = null; m.beat = { e, t }; span(d); if (x.two?.hit) { x.two.hit = 0; } span(e); x.two = null; next(x, { look: t + z.again[0], v: [0, 0] }); continue; }
    // Locked up: he moves his man the way the play wants, some better than others. Two move him faster.
    const two = x.two?.hit ? x.two : null, f = two ? z.pair.push[kind] : x.push, shed = typeof __stShed === "function" ? __stShed(d) : 1, u = Math.min(1, (t - x.t) / .3); x.f = [(x.f?.[0] ?? x.push[0]) + (f[0] - (x.f?.[0] ?? x.push[0])) * Math.min(1, dt / .15), (x.f?.[1] ?? x.push[1]) + (f[1] - (x.f?.[1] ?? x.push[1])) * Math.min(1, dt / .15)];
    d.p = [d.p[0] + S * x.f[0] * x.might * shed * u * dt, d.p[1] + x.f[1] * x.might * shed * u * dt]; m.v = [0, 0];
    const q = Math.hypot(x.f[0], Math.max(.45, x.f[1])), at = two ? [d.p[0] - S * two.w * .5, d.p[1] - .76] : [d.p[0] - S * x.f[0] / q * .85, d.p[1] - Math.max(.45, x.f[1]) / q * .85]; x.v = [0, 0]; e.p = __ruTo(p, at, 2.6, dt);
  }
}
}
