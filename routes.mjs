// Route running in Player vs Computer: every receiver has his own bag of moves, and against a man each one is won or lost.
// Pasted into the game by stars.mjs. Written up in ROUTES.md.
//
// The moves are built into the route itself (r.s, where he is at every moment) before anything is worked out from it, so the best read, the ideal time, the lead on a throw,
// the wind-up and the computer's passing all use the route as it is really run. Who wins is settled then too, from the play's own luck. A lost move costs what a won one brings.
export const bags = {
  // For each part of the route: how often he does something there against a man (in off and press coverage, or on the way and at the break), and which moves he likes.
  styles: {
    glide: { n: "the smooth one", rel: [.15, .5], stem: .3, brk: .85, like: { walk: 3, dart: 2, split: 1, blind: 2, tempo: 1, same: 3, dime: 5, nod: 1, hips: 5, even: 2 } },
    dance: { n: "the dancer", rel: [.25, .65], stem: .3, brk: .95, like: { hop: 1.5, dart: 3, jab: 2, lean: 3, tempo: 2, same: 1, dime: 2.5, nod: 2.5, shoulder: 5, shimmy: 5, triple: 5 } },
    sudden: { n: "the sudden one", rel: [.4, .85], stem: .5, brk: .7, like: { hop: 5, jab: 4, split: 3, walk: 3, swipe: 2, hesi: 5, tempo: 1, dime: 4, nod: 1.5, shoulder: 3, hips: 3, triple: 2 } },
    speed: { n: "the fast one", rel: [.15, .5], stem: .5, brk: .65, like: { burst: 5, jab: 2, hesi: 2, tempo: 3, blind: 1, dime: 2, nod: 1.5, hips: 1.5, even: 5 } },
    power: { n: "the strong one", rel: [.2, .7], stem: .35, brk: .65, like: { swipe: 4, rip: 5, jab: 1, lean: 4, dime: 3, arm: 5, hips: 2, nod: 1 } },
    big: { n: "the tight end", rel: [.1, .4], stem: .15, brk: .4, like: { swipe: 2, rip: 3, lean: 2, dime: 3, arm: 3, nod: 1 } },
  },
  star: { deep: "speed", hands: ["glide", "dance", "sudden"], te: "big" },   // a star has all of his bag: he tries more, and his odds are better
  // ph: release, stem, break. gain: how much a win is worth (openness, 1 is wide open). cost and shape are in __wrShape. do: what a beaten defender does.
  moves: {
    hop: { ph: "rel", n: "Hop at the line", gain: .22, do: "stop" }, dart: { ph: "rel", n: "Shimmy at the line", gain: .22, do: "bite" }, jab: { ph: "rel", n: "Jab step", gain: .24, do: "bite" },
    split: { ph: "rel", n: "Split release", gain: .2, do: "stop" }, walk: { ph: "rel", n: "Slow start, then a burst", gain: .26, do: "stop" }, swipe: { ph: "rel", n: "Knocked the hands away", gain: .2, do: "miss" },
    rip: { ph: "rel", n: "Ripped through at the line", gain: .2, do: "miss" }, burst: { ph: "rel", n: "Quick off the line", gain: .18, do: "stop" },
    hesi: { ph: "stem", n: "Hesitation", gain: .28, do: "stop" }, tempo: { ph: "stem", n: "Change of pace", gain: .22, do: "stop" }, lean: { ph: "stem", n: "Leaned", gain: .24, do: "bite" }, blind: { ph: "stem", n: "Ran in the blind spot", gain: .22, do: "past" },
    same: { ph: "brk", n: "Gave nothing away", gain: .2, do: "past" }, dime: { ph: "brk", n: "Stopped on a dime", gain: .28, do: "past" }, nod: { ph: "brk", n: "Head fake", gain: .24, do: "bite" },
    shoulder: { ph: "brk", n: "Shoulder fake", gain: .28, do: "bite" }, shimmy: { ph: "brk", n: "Shimmy", gain: .3, do: "bite" }, hips: { ph: "brk", n: "Hard step", gain: .28, do: "bite" },
    even: { ph: "brk", n: "Cut at full speed", gain: .2, do: "past" }, arm: { ph: "brk", n: "Used an arm at the break", gain: .22, do: "stop" }, triple: { ph: "brk", n: "Three fakes", gain: .4, do: "bite" },
    double: { ph: "brk", n: "Double move", gain: 0, do: "bite" }, settle: { ph: "zone", n: "Found the open spot", gain: .06, do: "" }, pace: { ph: "zone", n: "Slowed down between them", gain: .05, do: "" },
  },
  win: { you: { rookie: .6, pro: .52, allpro: .45, mac: .38 }, cpu: { rookie: .38, pro: .46, allpro: .52, mac: .56 } },   // chance that an ordinary receiver beats an ordinary man; "you" is you with the ball
  zone: { often: .85, win: -.12, gain: .3, bite: .6 },                          // men in a zone watch the ball: he tries it less, it works less, and it matters little
  skill: 1.1, cover: 1.5, press: -.03, off: .02,                               // what a star's skill, or a star corner's, does to that; pressed, or with room in front of him
  again: .07, fade: .9,                                                       // every time that defender has seen that move from him; how fast it is forgotten, per play
  even: 1,                                                                    // how much of an average win the losses have to pay for
  gap: [2.5, .6],                                                              // yards between them after a won and after a lost move, before he closes in (movement.mjs)
  lost: .5,                                                                   // no more open than this after a lost move (.55 is where open starts)
  bite: { stop: .3, bite: .34, past: .32, miss: .24 }, react: .1,              // seconds the beaten man is fooled, and how long after the move it starts
  top: 9.2,                                                                    // nobody goes faster than this on a route, unless he was that fast anyway
  harder: { rookie: 1.15, pro: 1, allpro: .85, mac: .75 },                     // the same by level: better men find out sooner
};

/* eslint-disable */
// $names are the game's own.
export function moves() {
const __wrK = 1 / 120;
function __wrLuck(sn, n) { return Math.abs(Math.sin((sn.seed || 1) * 2.713 + n * 91.7) * 43758.5453) % 1; }
function __wrMid(x) { return Math.sign(26.65 - x) || 1; }
function __wrEase(u) { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }

// ---- who has which bag, for a whole game
function __wrDeal() { const one = () => { const l = ["glide", "dance", "sudden", "speed", "power"], o = {}; for (const k of "XHZ") o[k] = l.splice(Math.floor(Math.random() * l.length), 1)[0]; o.Y = "big"; return o; }; return { you: one(), cpu: one(), seen: { you: {}, cpu: {} } }; }
function __wrGood(x) { return !!x && ["you", "cpu"].every((p) => x[p] && [..."XHYZ"].every((k) => Object.hasOwn(__wr.styles, x[p][k])) && x.seen?.[p] && typeof x.seen[p] === "object"); }
// What a snap has to know: the bags, the level, and what the defense has seen lately.
function __wrSnap(v) { if (!__wrGood(v.wr)) v.wr = __wrDeal(); const p = v.poss === "cpu" ? "cpu" : "you"; return { b: v.wr[p], l: v.level, p, seen: { ...v.wr.seen[p] } }; }
function __wrCount(v, P) {
  if (!P.sn.wr || !__wrGood(v.wr)) return; const s = v.wr.seen[P.sn.wr.p];
  for (const k of Object.keys(s)) { s[k] = Math.round(s[k] * __wr.fade * 100) / 100; if (!(s[k] > .15)) delete s[k]; }
  for (const r of P.recs) for (const m of r.wr?.moves ?? []) if (r.wr.man) s[r.id + m.id] = (s[r.id + m.id] || 0) + 1;
}

// ---- choosing the moves and settling them, before the reads are worked out
function __wrPlan(sn, recs, call, press) {
  const w = sn.wr; if (!w || __pbT.book[sn.ck]?.scr) return;
  const man = ["c0", "c1", "c2m"].includes(sn.cov), hot = call.fam === "blitz";
  recs.forEach((r, i) => {
    if (r.blk || r.route.startsWith("hot")) return;
    const T = __pbT.routes[r.route], star = r.star && __wr.star[r.star], kind = star ? (Array.isArray(star) ? star[sn.seed % star.length] : star) : r.id === "Y" ? "big" : w.b[r.id], bag = __wr.styles[kind], luck = (n) => __wrLuck(sn, i * 17 + n);
    const x0 = r.path[0][0], mid = __wrMid(x0), at = Math.min(T.ov ?? -1, r.path.length - 2), tb = at > 0 ? r.tv[at] : null, turn = tb ? Math.sign(r.path[at + 1][0] - r.path[at][0]) || 1 : 0, long = r.depth >= 10 || !tb, near = press && r.id !== "Y";
    const o = r.wr = { bag: kind, man: man && call.hot !== r.id ? 1 : 0, press: near ? 1 : 0, moves: [], won: null, def: null };
    if (T.fake || /^(sluggo|outup)$/.test(r.route)) {   // these routes are a fake already (passbook.mjs)
      const k = T.fake?.[0] ?? (r.route === "sluggo" ? 2 : 2), t = r.tv[k] ?? 1; o.fixed = 1; o.moves.push({ id: "double", ph: "brk", side: Math.sign(r.path[k][0] - r.path[k - 1][0]) || turn || mid, t0: Math.max(.2, t - .45), t1: t + .15 }); return;
    }
    if (T.hold || r.route === "slide" || r.path[0][1] < -3) return;
    const M0 = (id) => __wr.moves[id], pick = (ph, n) => {
      const l = Object.entries(bag.like).filter(([k]) => __wr.moves[k].ph === ph && __wrCan(k, r, { tb, turn, long, near, hot, g: sn.sit.g })).map(([k, v]) => [k, v / (1 + .7 * (w.seen[r.id + k] || 0))]);
      let u = luck(n) * l.reduce((a, q) => a + q[1], 0); for (const q of l) if ((u -= q[1]) <= 0) return q[0]; return null;
    };
    const add = (id, side) => { if (id) o.moves.push({ id, ph: __wr.moves[id].ph, side }); }, more = r.star ? 1.25 : 1, away = turn ? -turn : luck(9) < .5 ? 1 : -1;
    if (!o.man) {   // against a zone only the pace and where he sits down matter
      const u = luck(1), z = __wr.zone;
      if (T.stop && tb) { if (luck(5) < .45 && bag.like.dime) add("dime", 0); if (u < (r.star ? .75 : .5)) add("settle", 0); } else if (tb > 1.1 && !hot && u < .2) add("pace", 0);
      else if (!hot && r.depth >= 5) { if (tb && luck(5) < bag.brk * z.often) add(pick("brk", 6), away); else if (luck(3) < bag.stem * z.often) add(pick("stem", 4), away); }
      if (!o.moves.length && !hot && luck(2) < bag.rel[0] * z.often) add(pick("rel", 6), away);
    } else {
      if (luck(1) < bag.rel[near ? 1 : 0] * more * (hot ? .5 : 1)) add(pick("rel", 2), away);
      if (!hot && luck(3) < bag.stem * more * (o.moves.length ? .4 : 1)) add(pick("stem", 4), away);
      if (tb && luck(5) < bag.brk * more * (o.moves.at(-1)?.ph === "stem" ? .35 : 1)) add(pick("brk", 6), away);
    }
    if (!o.moves.length) return;
    // The last move decides. An earlier one can only make it a little more likely.
    const last = o.moves.at(-1), soft = !o.man && M0(last.id).ph !== "zone", M = __wr.moves[last.id], up = r.star ? Math.max(0, __stUp(r, "skill")) : 0, base = o.man ? __wr.win[w.p][w.l] ?? .5 : .5;
    const fair = base + __wr.skill * up - (r.cb ? .17 * __wr.cover : 0) + (o.man ? near ? __wr.press : __wr.off : soft ? __wr.zone.win : 0), seen = o.man ? Math.min(.3, __wr.again * (w.seen[r.id + last.id] || 0)) : 0;
    o.p = Math.min(.85, Math.max(.06, fair - seen)); o.won = luck(7) < o.p ? 1 : 0; const mean = Math.min(.85, Math.max(.06, fair));
    const g = M.gain * (soft ? __wr.zone.gain : 1); o.up = o.won ? g * (1 - mean) : -g * mean * __wr.even;
    for (const m of o.moves) m.won = m === last ? o.won : o.won && luck(8) < .75 || !o.won && luck(8) < .25 ? 1 : 0;
    __wrShape(r, o, tb, turn);
  });
}
function __wrCan(k, r, c) {
  const stop = __pbT.routes[r.route].stop;
  if (__wr.moves[k].ph === "rel") return k === "swipe" || k === "rip" ? c.near : k === "walk" ? c.long && !c.hot : k === "hop" || k === "split" ? !c.hot && !(c.tb < .7) : !(c.tb < .5) || k === "burst";
  if (__wr.moves[k].ph === "stem") return !c.tb ? k !== "lean" : c.tb >= (k === "lean" ? .95 : 1.15) && !(stop && (k === "lean" || k === "blind"));
  if (k === "dime") return !!stop;
  if (k === "even") return !stop && c.tb >= .7;
  if (k === "same") return c.tb >= .8;
  if (k === "triple") return !stop && c.g <= 14 && r.depth <= 8 && /^(out|flat|whip|in5)$/.test(r.route) && c.tb >= .6 && !c.hot;
  if (k === "nod") return c.tb >= .55;
  return !stop && c.tb >= .7;
}
// Builds a man's moves into his route. Times here are on the route without them: pace says how fast he goes through it, push moves him to the side.
function __wrShape(r, o, tb, turn) {
  const pace = [], push = [], slow = (a, b, m) => pace.push([a, b, m]), side = (d, a, top, back, end) => push.push([d, a, top, back, end]), n = r.s.length / 2;
  for (const m of o.moves) {
    const s = m.side, lost = !m.won && o.man, z = m.ph === "rel" ? .06 : m.ph === "stem" || !tb ? (tb ? Math.max(.55, tb - 1.05) : .95) : tb;
    if (m.id === "hop") { slow(.08, .34, .7); slow(.4, 1, 1.05); [m.t0, m.t1] = [.05, .42]; }
    else if (m.id === "dart") { side(s * .24, .04, .28, .34, .7); slow(.08, .4, .8); slow(.45, .9, 1.05); [m.t0, m.t1] = [.05, .45]; }
    else if (m.id === "jab") { side(s * .4, .04, .38, .42, 1); slow(.16, .46, .8); slow(.5, 1, 1.05); [m.t0, m.t1] = [.06, .5]; }
    else if (m.id === "split") { slow(.04, .26, .5); slow(.34, 1, 1.06); [m.t0, m.t1] = [.02, .4]; }
    else if (m.id === "walk") { slow(-.1, .52, .62); slow(.6, 1.5, 1.07); [m.t0, m.t1] = [.05, .6]; }
    else if (m.id === "swipe" || m.id === "rip") { side(s * (m.id === "rip" ? .16 : .28), .1, .45, .5, 1); slow(.15, .4, .92); [m.t0, m.t1] = [.15, .5]; }
    else if (m.id === "burst") { slow(.1, 1, 1.05); [m.t0, m.t1] = [.02, .45]; }
    else if (m.id === "hesi") { slow(z, z + .24, .6); slow(z + .34, z + .95, 1.07); [m.t0, m.t1] = [z, z + .4]; }
    else if (m.id === "tempo" || m.id === "pace") { slow(z, z + .34, .78); slow(z + .44, z + 1, 1.06); [m.t0, m.t1] = [z, z + .5]; }
    else if (m.id === "lean") { side(s * .85, tb - .95, tb - .1, tb - .04, tb + .8); [m.t0, m.t1] = [tb - .8, tb]; }
    else if (m.id === "blind") { side(-s * .75, z - .1, z + .65, z + .8, z + 1.6); [m.t0, m.t1] = [z, z + .8]; }
    else if (m.id === "nod") { side(s * .12, tb - .36, tb - .1, tb - .06, tb + .3); slow(tb - .28, tb - .04, .92); [m.t0, m.t1] = [tb - .32, tb]; }
    else if (m.id === "shoulder") { side(s * .42, tb - .46, tb - .08, tb - .03, tb + .65); slow(tb - .3, tb, .86); [m.t0, m.t1] = [tb - .42, tb + .02]; }
    else if (m.id === "shimmy") { side(-s * .16, tb - .66, tb - .42, tb - .4, tb - .16); side(s * .34, tb - .42, tb - .08, tb - .02, tb + .6); slow(tb - .5, tb - .04, .8); [m.t0, m.t1] = [tb - .6, tb + .02]; }
    else if (m.id === "hips") { side(s * .52, tb - .48, tb - .06, tb - .02, tb + .7); slow(tb - .26, tb + .02, .82); [m.t0, m.t1] = [tb - .36, tb + .04]; }
    else if (m.id === "triple") { side(-s * .34, tb - .72, tb - .4, tb - .4, tb - .06); side(s * .55, tb - .42, tb - .04, tb, tb + .65); slow(tb - .62, tb, .72); [m.t0, m.t1] = [tb - .68, tb + .04]; }
    else if (m.id === "dime") { slow(tb - .9, tb - .3, 1.05); slow(tb - .1, tb + .1, .62); [m.t0, m.t1] = [tb - .25, tb + .3]; }
    else if (m.id === "even") { slow(tb - .12, tb + .3, 1.22); [m.t0, m.t1] = [tb - .15, tb + .35]; }
    else if (m.id === "arm") { slow(tb - .2, tb, .92); [m.t0, m.t1] = [tb - .2, tb + .12]; }
    else { [m.t0, m.t1] = [Math.max(.3, (tb ?? 1) - .4), (tb ?? 1) + .1]; }
    if (lost && m.ph === "rel" && o.press) slow(.3, .7, .8);   // they got their hands on him
  }
  // How long every bit of the old route takes now, and from that the new one.
  const K = __wrK, bell = (t, a, b) => __wrEase((t - a) / .12 + .5) * (1 - __wrEase((t - b) / .12 + .5)), rate = (t) => pace.reduce((q, [a, b, m]) => q * (1 + (m - 1) * bell(t, a, b)), 1), fast = (i) => Math.hypot(r.s[2 * i] - r.s[2 * i - 2], r.s[2 * i + 1] - r.s[2 * i - 1]) / K;
  const when = new Float64Array(n); for (let i = 1; i < n; i++) when[i] = when[i - 1] + K / Math.min(rate((i - .5) * K), Math.max(1, __wr.top / (fast(i) || 1)));
  const later = (t) => { const x = Math.min(n - 1.001, Math.max(0, t / K)), i = Math.floor(x); return when[i] + (when[i + 1] - when[i]) * (x - i); };
  const spot = (t, a) => { const x = Math.min(n - 1.001, t / K), i = Math.floor(x); let v = r.s[2 * i + a] + (r.s[2 * i + 2 + a] - r.s[2 * i + a]) * (x - i); if (!a) for (const [d, p, q, f, e] of push) v += d * __wrEase((t - p) / (q - p)) * (1 - __wrEase((t - f) / (e - f))); return v; };
  const out = new Array(2 * n); let j = 0; for (let i = 0; i < n; i++) { const t = i * K; while (j < n - 2 && when[j + 1] < t) j++; const u = Math.min(n - 1, j + Math.min(1, (t - when[j]) / (when[j + 1] - when[j]))) * K; out[2 * i] = Math.min(52.3, Math.max(1, spot(u, 0))); out[2 * i + 1] = spot(u, 1); }
  if (tb) {   // he rounds the corner a little instead of turning on a point
    const c = Math.round(later(tb) / K), W = 7, raw = out.slice(); for (let i = Math.max(W, c - 22); i < Math.min(n - W, c + 22); i++) for (const a of [0, 1]) { let v = 0; for (let k = -W; k <= W; k++) v += raw[2 * (i + k) + a]; out[2 * i + a] = v / (2 * W + 1); }
  }
  __wrMove(r, out, later); for (const m of o.moves) { m.t0 = later(Math.max(0, m.t0)); m.t1 = later(m.t1); }
}
function __wrMove(r, s, later) { const w = r.ideal - r.o; r.s = s; r.tv = r.tv.map(later); r.o = later(r.o); r.ideal = r.o + w; }
// A play fake starts every route a little later (fake.mjs).
function __wrLater(r, add) { if (r.wr) { for (const m of r.wr.moves) { m.t0 += add * __wrEase(m.t0 / 1.05); m.t1 += add * __wrEase(m.t1 / 1.05); } const d = r.wr.def; if (d) { d.t0 += add * __wrEase(d.t0 / 1.05); d.t1 += add * __wrEase(d.t1 / 1.05); } r.wr.line = null; } }
// How open it leaves him. The best read, the odds and the coverage all use this number.
function __wrOpen(sn, r) { const o = r.wr; if (!o || o.won == null || r.a <= .25) return; r.a = Math.max(.05, Math.min(1, r.a + o.up)); if (o.man && !o.won) r.a = Math.min(r.a, __wr.lost); }
function __wrEdge(r) { return r.wr?.man && r.wr.won ? .05 : 0; }

// ---- everybody is on the field: who is beaten by it, when, and how
function __wrDone(P) {
  const w = P.sn.wr; if (!w) return P;
  for (const r of P.recs) {
    const o = r.wr; if (!o || !o.moves.length) continue;
    const m = o.moves.at(-1), one = P.defs.find((x) => x.role.m === r.id && !x.role.r), d = one ?? (m.ph === "zone" ? null : __wrNear(P, r)); if (o.fixed) o.won = m.won = r.a >= .55 ? 1 : 0;
    if (d && (!r.dbl || !one)) {
      const M = __wr.moves[m.id], kind = o.won ? M.do : "stay", len = (one ? 1 : __wr.zone.bite) * (__wr.bite[M.do] ?? .3) * (w.p === "cpu" ? 1 : __wr.harder[w.l] ?? 1) * (d.star === "corner" ? .8 : 1), at = m.ph === "rel" ? m.t0 + .12 : m.id === "dime" || m.id === "even" || m.id === "same" ? Math.max(m.t0, m.t1 - .35) : m.t0 + __wr.react;
      o.def = { id: d.id, kind, side: kind === "bite" || kind === "miss" ? m.side : 0, t0: at, t1: at + len, own: o.fixed && __pbT.routes[r.route].fake ? 1 : 0 }; d.wr = o.def;
    } else o.man = 0;   // nobody has him alone, so there was nobody to beat
    if (m.id === "settle" && o.won && !o.sat) __wrSettle(P, r, o);
  }
  return P;
}
// The man whose part of the field he runs through, if somebody stands there.
function __wrNear(P, r) { const t = r.wr.moves.at(-1).t1, p = __sg.route(r, t); let b = null, g = 8; for (const d of P.defs) if (d.role.z && !d.role.r && !d.wr && d !== P.two && d.lurk == null) { const l = Math.hypot(d.role.z[0] - p[0], (d.role.z[1] - p[1]) * .6); if (l < g) { g = l; b = d; } } return b; }
// He stops, looks where they stand, and drifts a step into the open grass.
function __wrSettle(P, r, o) {
  const n = r.s.length / 2, i0 = Math.min(n - 2, Math.round((r.o + .05) / __wrK)), x = r.s[2 * i0], y = r.s[2 * i0 + 1]; let f = 0;
  for (const d of P.defs) if (d.role.z && !d.role.r) { const g = [x - d.role.z[0], y - d.role.z[1]], l = Math.hypot(...g) || 1; if (l < 11) f += g[0] / l * (1 - l / 11) ** 2; }
  if (Math.abs(f) < .04) return; const far = Math.sign(f) * .9; if (x + far < 2 || x + far > 51.3) return; o.sat = 1; o.moves.at(-1).side = Math.sign(f);
  for (let i = i0; i < n; i++) r.s[2 * i] += far * __wrEase((i - i0) * __wrK / .75);
}
// A beaten man really goes the wrong way, stops his feet or runs on. After that he has to get back at his own pace (movement.mjs).
function __wrDef(e, t, P) {
  const w = e.wr; if (w && t > w.t0) { const r = P.recs.find((r) => r.wr?.def === w); if (r && t < r.o + .45) w.gap = Math.hypot(r.p[0] - e.p[0], r.p[1] - e.p[1]); }   // for the words on the card
  if (w?.kind === "stay") return __wrSquat(e, t, P); if (!w || w.own || t < w.t0 || t > w.t1 || e.role.r || e.shad || e.pl || e.brk) return 0;
  const v = e.lp ? [(e.p[0] - e.lp[0]) / __mvK, (e.p[1] - e.lp[1]) / __mvK] : [0, 0], s = { p: e.p, v }; w.v ??= v;
  if (w.kind === "bite") __mvGo(s, w.side * 4.6, w.v[1] * .75, 8, 19);
  else if (w.kind === "miss") __mvGo(s, w.side * 2.5, 0, 6, 15);
  else if (w.kind === "stop") __mvGo(s, 0, w.v[1] * .15, 8, 17);
  else __mvGo(s, w.v[0], Math.max(w.v[1], 5), 8.6, 10);
  e.p = s.p; e.mt = null; w.ran = 1; return 1;
}

// He was not fooled and plays off: he comes up under control to stay on top of a short route, and does not run past it.
function __wrSquat(e, t, P) {
  const r = P.rec[e.role.m]; if (!r?.wr?.man || e.wr.own || e.role.r || e.shad || e.pl || e.brk || P.two === e || r.depth > 8 || e.pre[1] - r.path[0][1] < 3.5 || e.pre[1] > 9 || t < .25 || t > r.o + .4) return 0;
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) / __mvK, (e.p[1] - e.lp[1]) / __mvK] : [0, 0] }, on = __wrEase((t - r.o + .1) / .3), up = 1.3 - on;
  __mvTo(s, [r.p[0] + (e.pre[0] - r.p[0]) * .3 * (1 - on), Math.max(r.p[1] + up, .5)], 0, 6.5 + 1.7 * on, 15); e.p = s.p; e.mt = null; e.wr.ran = 1; return 1;
}

// Afterwards: a beaten man trails by a step or two until the window closes, and one who was not fooled stays right on him.
function __wrGap(e, r, t, at) {
  const w = e.wr, o = r.wr; if (!w || !o?.man) return at;
  if (!o.won) { const c = 1 - __wrEase((t - r.o + .15) / .4); if (c > 0 && r.p[1] < r.s[2 * Math.round(r.o / __wrK) + 1] + .5) at = [at[0], Math.max(at[1], at[1] + (r.p[1] + .7 - at[1]) * c)]; }   // he stays on top of him until the break
  if (t < w.t0) return at;
  const x = at[0] - r.p[0], y = at[1] - r.p[1], l = Math.hypot(x, y) || .01, on = __wrEase((t - w.t0) / .3) * (1 - __wrEase((t - r.o - r.w - .1) / .45)), far = o.won ? Math.max(l, __wr.gap[0]) : Math.min(l, __wr.gap[1]), k = (l + (far - l) * on) / l;
  return [r.p[0] + x * k, r.p[1] + y * k];
}

// ---- the line that is drawn once he runs it, and the words on the card
function __wrLine(r) { if (!r.wr?.moves.length || r.wr.fixed) return r.path; if (r.wr.line) return r.wr.line; const l = [], n = Math.min(r.s.length / 2 - 1, Math.round((r.tv.at(-1) + .1) / __wrK)); for (let i = 0; i < n; i += 8) l.push([r.s[2 * i], r.s[2 * i + 1]]); l.push([r.s[2 * n], r.s[2 * n + 1]]); return (r.wr.line = l); }
function __wrSay(P, r, done) {
  const o = r?.wr, m = o?.moves.at(-1); if (!m || o.won == null || r.dbl) return "";
  const M = __wr.moves[m.id], d = o.def && P.defs.find((x) => x.id === o.def.id), who = d && ({ CB: "corner", NB: "corner", S: "safety", LB: "linebacker" }[d.lab] ?? "defender");
  if (m.ph === "zone") return o.won && done && (m.id !== "settle" || o.sat) ? `${M.n}.` : ""; if (!who || (o.won ? o.def.gap < .9 : o.def.gap > 2.6)) return "";   // only what you could see
  const way = ["bite"].includes(M.do) && m.side && m.id !== "triple" && m.id !== "double" ? (m.side === __wrMid(r.path[0][0]) ? " inside" : " outside") : "";
  if (m.id === "same") return o.won ? `Gave nothing away, and the ${who} turned late.` : `The ${who} saw the break coming.`;
  return `${M.n}${way}, ${o.won ? { bite: `and the ${who} bit`, stop: `and the ${who} froze`, past: `and the ${who} ran past`, miss: `and the ${who} missed` }[M.do] : `but the ${who} stayed with it`}.`;
}
function __wrNote(P, t, done) { return P.sn?.wr && t ? __wrSay(P, t, done) : ""; }
function __wrHelp(J) {
  return J.jsxs("details", { className: "fold", children: [J.jsx("summary", { children: "Moves on routes" }), J.jsx("p", { children: "In Player vs Computer every receiver runs routes in his own way: smooth, dancing, sudden, fast or strong. Head fakes, shimmies, jab steps, sudden stops. A man who has him alone can bite, or not. The card after the play tells you." }), J.jsx("p", { children: "Against a zone fakes do little. There a receiver looks for the open spot. A defender who has seen a move a few times falls for it less." })] }, "routes");
}
}
