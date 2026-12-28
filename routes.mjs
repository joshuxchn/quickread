// Route running in Player vs Computer: every receiver has his own bag of moves, and against a man each one is won or lost.
// Pasted into the game by stars.mjs. Written up in ROUTES.md.
//
// The moves are built into the route itself (r.s, where he is at every moment) before anything is worked out from it, so the best read, the ideal time, the lead on a throw,
// the wind-up and the computer's passing all use the route as it is really run. Who wins is settled then too, from the play's own luck. A lost move costs what a won one brings.
export const bags = {
  // For each part of the route: how often he does something there against a man (in off and press coverage, or on the way and at the break), and which moves he likes.
  styles: {
    glide: { n: "the smooth one", rel: [.15, .5], stem: .3, brk: .85, like: { walk: 3, dart: 2, split: 1, blind: 2, tempo: 1, same: 3, dime: 5, nod: 1, hips: 5, even: 2 } },
    dance: { n: "the dancer", rel: [.25, .65], stem: .3, brk: .95, like: { hop: 1.5, fire: 2, dart: 3, jab: 2, lean: 3, tempo: 2, same: 1, dime: 2.5, nod: 2.5, shoulder: 5, shimmy: 5, triple: 5 } },
    sudden: { n: "the sudden one", rel: [.4, .85], stem: .5, brk: .7, like: { hop: 5, jab: 4, split: 3, walk: 3, swipe: 2, hesi: 5, tempo: 1, dime: 4, nod: 1.5, shoulder: 3, hips: 3, triple: 2 } },
    speed: { n: "the fast one", rel: [.15, .5], stem: .5, brk: .65, like: { burst: 5, jab: 2, hesi: 2, tempo: 3, blind: 1, dime: 2, nod: 1.5, hips: 1.5, even: 5 } },
    power: { n: "the strong one", rel: [.2, .7], stem: .35, brk: .65, like: { swipe: 4, rip: 5, fire: 1, jab: 1, lean: 4, dime: 3, arm: 5, hips: 2, nod: 1 } },
    big: { n: "the tight end", rel: [.1, .4], stem: .15, brk: .4, like: { swipe: 2, rip: 3, lean: 2, dime: 3, arm: 3, nod: 1 } },
  },
  star: { deep: "speed", hands: ["glide", "dance", "sudden"], te: "big" },   // a star has all of his bag: he tries more, and his odds are better
  // ph: release, stem, break. gain: how much a win is worth (openness, 1 is wide open). cost and shape are in __wrShape. do: what a beaten defender does.
  moves: {
    hop: { ph: "rel", n: "Hop at the line", gain: .22, do: "stop" }, dart: { ph: "rel", n: "Shimmy at the line", gain: .22, do: "bite" }, jab: { ph: "rel", n: "Jab step", gain: .24, do: "bite" },
    split: { ph: "rel", n: "Split release", gain: .2, do: "stop" }, walk: { ph: "rel", n: "Slow start, then a burst", gain: .26, do: "stop" }, swipe: { ph: "rel", n: "Knocked the hands away", gain: .2, do: "miss" },
    rip: { ph: "rel", n: "Ripped through at the line", gain: .2, do: "miss" }, burst: { ph: "rel", n: "Quick off the line", gain: .18, do: "stop" }, fire: { ph: "rel", n: "Quick feet at the line", gain: .22, do: "stop" },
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
    if (r.blk || r.msLead || r.route.startsWith("hot")) return;   // snapped while he was in motion: he is on the run already, no moves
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
  if (__wr.moves[k].ph === "rel") return k === "swipe" || k === "rip" ? c.near : k === "fire" ? c.near && !c.hot && !(c.tb < .9) : k === "walk" ? c.long && !c.hot : k === "hop" || k === "split" ? !c.hot && !(c.tb < .7) : !(c.tb < .5) || k === "burst";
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
    else if (m.id === "fire") { slow(.05, .4, .6); slow(.5, 1.3, 1.06); [m.t0, m.t1] = [.03, .46]; }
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
function __wrLater(r, add) { if (r.wr) { for (const m of r.wr.moves) { m.t0 += add * __wrEase(m.t0 / 1.05); m.t1 += add * __wrEase(m.t1 / 1.05); } const d = r.wr.def; if (d) { d.t0 += add * __wrEase(d.t0 / 1.05); d.t1 += add * __wrEase(d.t1 / 1.05); } r.wr.line = r.wr.sc = null; } }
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
  // Behind him he runs at his hip, on one side, not hidden in his shadow. The distance stays the same.
  { const x = at[0] - r.p[0], y = at[1] - r.p[1], l = Math.hypot(x, y), u = __wrEase((-y - .1) / .5) * Math.min(1, l / .7); w.hip ??= Math.abs(x) > .3 ? Math.sign(x) : __wrMid(r.p[0]); const want = Math.min(l * .92, 1); if (u && l > .1 && x * w.hip < want) { const X = x + (want * w.hip - x) * u; at = [r.p[0] + X, r.p[1] - Math.sqrt(Math.max(0, l * l - X * X))]; } }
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

// ---- how it looks. Every move is a short script: when and where each foot comes down, how he holds himself, which way he looks.
// A foot that is down stays on its spot of grass until the other one lands. x is to the side of the fake, y ahead, both in yards from under him.
function __wrPoses(K) {
  const run = {}, turnIn = (p, a) => { const c = Math.cos(a), q = Math.sin(a); return [p[0] * q + p[1] * c, p[0] * c - p[1] * q, p[2]]; };
  const wrap = (k, f) => { const was = K.POSE[k]; run[k] = (b, n, m, yaw) => { was(b, n, m, yaw); f(b, n, m, yaw); }; };
  // One foot in front of the other or far to the side: his hips have to come down so his legs reach.
  run.route = (b, n, m, yaw) => {
    for (const k of ["z", "lean", "tilt", "sh", "hip", "up", "nod"]) if (m[k] != null) b[k] = m[k]; b.la = m.la.slice(); b.ra = m.ra.slice();
    const a = (yaw + b.hip) * Math.PI / 180; let far = 0;
    for (const [k, s] of [["L", -1.9], ["R", 1.9]]) { b[k] = turnIn(m[k], a); if (m[k][2] < .3) far = Math.max(far, Math.hypot(b[k][0], b[k][1] - s)); }
    b.z = Math.max(3.4, Math.min(b.z, Math.sqrt(Math.max(9, 6.55 * 6.55 - far * far)) + .3));
  };
  // The way each of them runs.
  wrap("run", (b, n, m) => {
    const s = m.st; if (m.on) { b[m.on > 0 ? "ra" : "la"] = [2.6, m.on * 4.6, -.6]; b.sh *= .4; } if (!s) return; const a = Math.sin(2 * Math.PI * (n / 8 + .1));
    if (s === "glide") { b.z = 6.3; b.lean = Math.min(b.lean, 8); b.sh *= .3; b.la = [2.8 - a, .9, -2.4]; b.ra = [2.8 + a, -.9, -2.4]; }   // level, elbows in, nothing gives him away
    else if (s === "dance") { b.z += .7; b.lean = Math.min(b.lean, 5); b.tilt += 11 * a; b.la = [1.6 - 1.8 * a, -2.3, -3]; b.ra = [1.6 + 1.8 * a, 2.3, -3]; }   // tall and loose, arms away from him
    else if (s === "sudden") { b.z += .4; b.lean *= .4; b.sh *= .4; b.la = [.6 - 1.5 * a, -1.5, -5.4]; b.ra = [.6 + 1.5 * a, 1.5, -5.4]; }   // easy, hands low
    else if (s === "speed") { b.z -= .5; b.lean += 14; b.sh *= 1.5; b.la = a < 0 ? [3.4, -1.8, 1.4] : [-2, -1.6, -2.6]; b.ra = a < 0 ? [-2, 1.6, -2.6] : [3.4, 1.8, 1.4]; for (const k of ["L", "R"]) if (b[k][2] > .8) b[k][2] += 1; }   // leaning, big arms, knees up
    else if (s === "power" || s === "big") { b.lean += 8; b.z -= 1; b.L[1] -= .9; b.R[1] += .9; b.la = [2.4 - 1.2 * a, -2.4, -2]; b.ra = [2.4 + 1.2 * a, 2.4, -2]; }   // low and broad
  });
  for (const k of ["shuffle", "pedal"]) wrap(k, (b, n, m) => { if (m.on) b[m.on > 0 ? "ra" : "la"] = [3.2, m.on * 4, -.6]; });
  wrap("split", (b, n, m) => {
    if (m.st === "sudden") { b.z = 6.1; b.lean = 11; b.la = [.4, -.6, -5.4]; b.ra = [.8, .6, -5.3]; } else if (m.st === "dance") { b.z = 6; b.lean = 15; b.la = [1.6, -1.6, -4]; b.ra = [1.6, 1.6, -4]; }
    else if (m.st === "power" || m.st === "big") { b.z = 5.3; b.lean = 22; b.la = [3, .4, -2]; b.ra = [3, -.4, -2]; } else if (m.st === "speed") { b.z = 5.2; b.lean = 34; b.la = [2.4, 0, -4.6]; b.ra = [-1.6, .6, -3.4]; }
  });
  return run;
}
if (typeof __bd !== "undefined" && __bd.POSE) Object.assign(__bd.POSE, __wrPoses({ ...__bd.kit, POSE: __bd.POSE }));

// Arms, for a fake to the right: [left, right].
const __wrArms = {
  ready: [[2.4, .4, -3.2], [2.4, -.4, -3.2]], low: [[.6, -.9, -5.2], [.6, .9, -5.2]], wide: [[1.6, -3.6, -2.6], [1.6, 3.6, -2.6]], flash: [[1.4, .6, -3.8], [2.2, 4.4, -.6]], back: [[2.6, .8, -2.4], [-1.4, 1.2, -3.4]],
  go: [[4.2, .6, -.6], [-1.6, 2, -3]], og: [[-1.6, -2, -3], [4.2, -.6, -.6]], coil: [[-1.2, -2.6, -2.8], [-1.2, 2.6, -2.8]], show: [[4, 1, -.6], [4, -1, -.6]], hands: [[3.4, 1, -1.6], [3.4, -1, -1.6]],
  chop1: [[2.6, -1.6, 1.2], [1.8, 0, -3.4]], chop2: [[2.6, 2.6, -4], [1.2, 1, 3.6]], over: [[.6, .4, -3.8], [4.6, -1.6, 1]], dip: [[3, 2, -3.6], [.4, 1, -5]], scoop: [[1.4, .2, -3.6], [4.4, -2, 1.4]], push: [[4.8, -2.6, .2], [1, 1, -3.6]],
};
// k: [time, height of his hips, lean ahead, lean to the side, turn of the shoulders, arms, off the ground]. st: [time, foot (1: the one on the side of the fake), x, y]. eyes: [from, to, where].
// Times: rel and stem moves in shares of the move, moves at the break in seconds from the break.
const __wrScripts = {
  hop: { u: 1, end: 1.7, st: [[.62, 1, .5, .1], [.62, -1, -.5, .1], [1.2, -1, -.1, .3], [1.6, 1, .1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.16, 4.4, 26, 0, 0, "ready"], [.34, 6.4, 6, 0, 0, "wide", 3.6], [.5, 6.4, 6, 0, 0, "wide", 2.6], [.62, 4.2, 20, 0, 0, "wide"], [.92, 4.2, 20, 8, 0, "wide"], [1.15, 5, 32, -8, 0, "go"], [1.6, 5.8, 22, 0, 0, "og"]] },
  jab: { u: 1, end: 1.6, st: [[.34, 1, .55, .2], [1, -1, -.15, .3], [1.45, 1, .1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.34, 4.4, 22, 24, 16, "flash"], [.78, 4.3, 22, 26, 18, "flash"], [1, 4.8, 28, -16, -10, "go"], [1.5, 5.8, 20, 0, 0, "og"]], eyes: [[.15, .8, "s"]] },
  dart: { u: 1, end: 1.6, st: [[.3, 1, .38, .15], [.85, -1, -.3, .25], [1.35, 1, .1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.3, 5, 16, 20, 10, "wide"], [.62, 4.9, 16, 20, 10, "wide"], [.9, 5, 24, -18, -10, "go"], [1.4, 5.8, 18, 0, 0, "og"]] },
  fire: { u: 1, end: 1.65, st: [[.12, -1, -.44, .1], [.36, 1, .44, .1], [.6, -1, -.44, .1], [.82, 1, .55, .1], [1.2, -1, -.1, .3], [1.55, 1, .1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.12, 4.6, 16, 0, 0, "wide"], [.74, 4.6, 16, 0, 0, "wide"], [.86, 4.5, 20, 20, 10, "flash"], [1.05, 4.6, 24, 18, 8, "flash"], [1.25, 5, 30, -14, 0, "go"], [1.6, 5.8, 20, 0, 0, "og"]] },
  split: { u: 1, end: 1.7, st: [[.3, -1, -.45, 0], [.3, 1, .45, 0], [1.12, -1, -.1, .4], [1.55, 1, .1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.3, 4.5, 14, 0, 0, "wide"], [.5, 4.5, 14, 0, 0, "wide"], [.66, 4.4, 14, 20, 12, "wide"], [.88, 4.4, 16, 20, 12, "wide"], [1.12, 4.9, 34, -10, 0, "go"], [1.6, 5.8, 22, 0, 0, "og"]], eyes: [[.5, .9, "s"]] },
  walk: { u: 1, end: 1.75, st: [[.3, -1, -.12, .1], [.78, 1, .12, .1], [1.15, -1, -.1, .35], [1.5, 1, .1, .3]], k: [[0, 6, 8, 0, 0, "low"], [.2, 6.6, 0, 0, 0, "low"], [.76, 6.6, 0, 0, 0, "low"], [.94, 3.7, 34, 0, 0, "coil"], [1.08, 3.9, 38, 0, 0, "coil"], [1.25, 4.8, 38, 0, 0, "go"], [1.6, 5.7, 24, 0, 0, "og"]] },
  swipe: { u: 1, end: 1.5, st: [[.2, 1, .2, .2], [.62, -1, -.1, .3], [1.05, 1, .15, .25], [1.45, -1, -.1, .2]], k: [[0, 5.2, 20, 0, 0, "ready"], [.2, 5.4, 12, 0, -14, "chop1"], [.46, 5.1, 16, 8, 22, "chop2"], [.62, 5.2, 18, 12, 24, "chop2"], [.86, 5.3, 24, 6, -16, "over"], [1.1, 5.4, 26, 0, -20, "over"], [1.45, 5.9, 18, 0, 0, "go"]] },
  rip: { u: 1, end: 1.5, st: [[.2, 1, .2, .2], [.62, -1, -.1, .3], [1.05, 1, .15, .25], [1.45, -1, -.1, .2]], k: [[0, 5.2, 24, 0, 0, "ready"], [.3, 4.4, 34, 14, 18, "dip"], [.56, 4.2, 38, 16, 18, "dip"], [.85, 4.7, 32, 4, -18, "scoop"], [1.15, 5.2, 28, 0, -16, "scoop"], [1.45, 5.9, 18, 0, 0, "go"]] },
  burst: { u: 1, end: 1.5, st: [[.2, 1, .1, .3], [.6, -1, -.1, .3], [1, 1, .1, .3], [1.4, -1, -.1, .2]], k: [[0, 4.2, 36, 0, 0, "coil"], [.2, 4.2, 42, 0, 0, "og"], [.55, 4.6, 42, 0, 0, "go"], [.95, 5.4, 32, 0, 0, "og"], [1.4, 5.9, 22, 0, 0, "go"]] },
  hesi: { u: 1, end: 1.6, st: [[0, -1, -.15, .1], [.32, 1, .16, .05], [.9, -1, -.1, .4], [1.3, 1, .1, .3]], k: [[-.1, 6.2, 8, 0, 0, "ready"], [.16, 6.7, -6, 0, 0, "low"], [.62, 6.7, -6, 0, 0, "low"], [.84, 3.7, 34, 0, 0, "coil"], [.96, 3.9, 38, 0, 0, "coil"], [1.12, 4.8, 36, 0, 0, "go"], [1.5, 5.8, 22, 0, 0, "og"]], eyes: [[.05, .7, "q"]] },
  tempo: { u: 1, end: 1.5, st: [[0, -1, -.12, .1], [.36, 1, .12, .1], [.78, -1, -.1, .3], [1.15, 1, .1, .3]], k: [[-.1, 6.2, 8, 0, 0, "ready"], [.2, 6.6, 0, 0, 0, "ready"], [.52, 6.6, 0, 0, 0, "ready"], [.72, 4.2, 28, 0, 0, "coil"], [.84, 4.3, 32, 0, 0, "coil"], [1, 5, 30, 0, 0, "go"], [1.45, 5.9, 18, 0, 0, "og"]] },
  lean: { u: 0, a: -.62, end: .4, st: [[-.62, -1, 0, .1], [-.42, 1, .1, .2], [-.24, -1, 0, .2], [-.05, 1, .5, .25], [.18, -1, 0, .1], [.36, 1, 0, .1]], k: [[-.62, 6, 12, 6, 0, "ready"], [-.45, 5.5, 18, 20, 14, "flash"], [-.12, 5.3, 18, 22, 16, "flash"], [0, 4.2, 14, 6, 0, "back"], [.14, 4.8, 30, 0, 0, "go"], [.36, 5.8, 20, 0, 0, "og"]] },
  nod: { u: 0, a: -.42, end: .36, st: [[-.42, 1, .1, .1], [-.24, -1, -.1, .1], [-.05, 1, .45, .3], [.16, -1, 0, .1], [.33, 1, 0, .1]], k: [[-.42, 6.1, 10, 0, 0, "ready"], [-.32, 6.4, 0, 24, 34, "wide"], [-.14, 6.2, 0, 26, 38, "wide"], [-.02, 4.3, 12, 4, 0, "back"], [.12, 4.8, 28, 0, 0, "go"], [.32, 5.8, 20, 0, 0, "og"]], eyes: [[-.42, -.1, "s"]] },
  shoulder: { u: 0, a: -.52, end: .38, st: [[-.52, -1, -.1, .1], [-.34, 1, .5, .2], [-.14, -1, -.12, .15], [0, 1, .5, .25], [.2, -1, 0, .1], [.36, 1, 0, .1]], k: [[-.52, 6, 10, 0, 0, "ready"], [-.34, 4.9, 20, 30, 26, "flash"], [-.17, 4.8, 20, 30, 26, "flash"], [-.03, 4.3, 16, -4, 0, "back"], [.06, 4.3, 18, -12, -10, "back"], [.18, 4.9, 30, 0, 0, "go"], [.36, 5.8, 20, 0, 0, "og"]], eyes: [[-.42, -.16, "s"]] },
  shimmy: { u: 0, a: -.68, end: .38, st: [[-.62, -1, -.45, .15], [-.4, 1, .48, .15], [-.17, -1, -.2, .15], [0, 1, .5, .25], [.2, -1, 0, .1], [.36, 1, 0, .1]], k: [[-.68, 6, 8, 0, 0, "ready"], [-.58, 5.2, 10, -26, -24, "wide"], [-.46, 5.2, 10, -26, -24, "wide"], [-.35, 5, 12, 28, 26, "wide"], [-.17, 5, 12, 28, 26, "wide"], [-.02, 4.3, 16, -6, 0, "back"], [.16, 4.9, 30, 0, 0, "go"], [.36, 5.8, 20, 0, 0, "og"]] },
  hips: { u: 0, a: -.44, end: .42, st: [[-.42, 1, .1, .1], [-.26, -1, 0, .15], [-.09, 1, .72, .2], [.2, -1, 0, .1], [.38, 1, 0, .1]], k: [[-.44, 6.1, 10, 0, 0, "ready"], [-.24, 5.4, 12, 14, 10, "ready"], [-.08, 3.9, 14, 18, 10, "wide"], [.05, 3.7, 16, 6, 0, "wide"], [.16, 4.3, 26, -14, -10, "back"], [.28, 5, 30, -4, 0, "go"], [.42, 5.8, 20, 0, 0, "og"]] },
  triple: { u: 0, a: -.7, end: .42, st: [[-.54, -1, -.6, .1], [-.3, 1, .4, .1], [-.05, 1, .72, .15], [-.17, -1, .1, .1], [.2, -1, 0, .1], [.38, 1, 0, .1]], k: [[-.7, 6, 10, 0, 0, "ready"], [-.54, 4.6, 14, -24, -20, "wide"], [-.4, 4.6, 14, -24, -20, "wide"], [-.26, 4.7, 14, 28, 24, "flash"], [-.1, 4.5, 14, 28, 24, "flash"], [.04, 3.8, 16, -4, 0, "back"], [.2, 4.7, 30, -8, 0, "go"], [.42, 5.8, 20, 0, 0, "og"]], eyes: [[-.6, -.36, "o"], [-.36, -.06, "s"]] },
  arm: { u: 0, a: -.34, end: .38, st: [[-.34, -1, 0, .1], [-.17, 1, .15, .2], [.02, 1, .45, .2], [-.05, -1, -.1, .1], [.2, -1, 0, .1], [.36, 1, 0, .1]], k: [[-.34, 5.8, 14, 0, 0, "ready"], [-.16, 4.9, 16, -8, 0, "push"], [.05, 4.5, 14, -14, 0, "push"], [.18, 4.8, 28, 0, 0, "go"], [.36, 5.8, 20, 0, 0, "og"]] },
  same: { u: 0, a: -.24, end: .36, st: [[-.24, -1, 0, .1], [-.05, 1, .42, .25], [.16, -1, 0, .1], [.34, 1, 0, .1]], k: [[-.24, 6.2, 8, 0, 0, "ready"], [-.1, 6, 8, 0, 0, "ready"], [0, 4.3, 12, 0, 0, "ready"], [.12, 4.8, 24, 0, 0, "go"], [.34, 5.8, 16, 0, 0, "og"]] },
  even: { u: 0, a: -.2, end: .5, st: [[-.2, 1, .25, .2], [0, -1, .15, .15], [.2, 1, .3, .1], [.4, -1, .15, .1]], k: [[-.2, 5.7, 14, -8, 0, "og"], [0, 5.3, 16, -22, -10, "go"], [.2, 5.3, 16, -22, -10, "og"], [.38, 5.6, 16, -14, 0, "go"], [.5, 5.9, 14, 0, 0, "og"]] },
  // Stops. The long flat foot, the sit, the head, then the body.
  dime: { u: 0, stop: 1, a: -.4, end: .62, st: [[-.4, 1, .05, .15], [-.22, -1, -.38, .45], [-.02, 1, .55, .5], [.26, -1, -.34, .1]], k: [[-.4, 5.8, 22, 0, 0, "og"], [-.22, 5.2, 0, 0, 0, "ready"], [-.04, 3.7, -8, 0, 0, "wide"], [.16, 3.4, 14, 0, 0, "wide"], [.32, 4.6, 14, 0, 0, "ready"], [.44, 5.3, 8, 0, 0, "hands"], [.62, 5.5, 8, 0, 0, "hands"]], eyes: [[-.4, .04, "f"], [.04, .62, "q"]] },
  settle: { u: 0, stop: 1, a: -.2, end: .7, st: [[-.2, 1, .1, .15], [0, -1, -.36, .25], [.2, 1, .38, .15]], k: [[-.2, 5.9, 8, 0, 0, "ready"], [0, 5.1, 0, 0, 0, "ready"], [.2, 4.8, 8, 0, 0, "wide"], [.4, 5, 8, 0, 0, "hands"], [.7, 5.3, 8, 0, 0, "hands"]], eyes: [[0, .7, "q"]] },
  // Selling the short route: eyes on the passer, hands up for a ball that is not coming. Then a hard step and up the field.
  double: { u: 0, a: -.4, end: .46, st: [[-.4, -1, 0, .1], [-.2, 1, .15, .1], [.03, 1, .5, .1], [-.05, -1, -.05, .1], [.24, -1, 0, .2], [.42, 1, 0, .2]], k: [[-.4, 6, 8, 0, 0, "ready"], [-.26, 6, 2, 0, 0, "show"], [-.05, 5.4, 2, 6, 0, "show"], [.06, 4, 18, 8, 0, "back"], [.2, 4.7, 36, 0, 0, "go"], [.44, 5.7, 24, 0, 0, "og"]], eyes: [[-.4, 0, "q"], [0, .46, "f"]] },
};
__wrScripts.pace = __wrScripts.tempo;
function __wrAt(r, t) { const n = r.s.length / 2, x = Math.min(n - 1.001, Math.max(0, t / __wrK)), i = Math.floor(x), u = x - i; return [r.s[2 * i] + (r.s[2 * i + 2] - r.s[2 * i]) * u, r.s[2 * i + 1] + (r.s[2 * i + 3] - r.s[2 * i + 1]) * u]; }
function __wrBreak(r) { const T = __pbT.routes[r.route], at = Math.min(T?.ov ?? -1, r.path.length - 2); return at > 0 ? r.tv[at] : null; }
// Puts one script on his own route: real times, real spots on the grass.
function __wrStage(r, m) {
  const d = __wrScripts[m.id], tb = m.id === "double" ? m.t1 - .15 : __wrBreak(r) ?? m.t1, o = d.u ? m.t0 : tb, w = d.u ? m.t1 - m.t0 : 1, S = m.side || __wrMid(r.path[0][0]), when = (u) => o + u * w, rel = m.ph === "rel";
  const st = d.st.map(([u, f, x, y]) => [when(u), f * S, x * S, y]).sort((a, b) => a[0] - b[0]), feet = { [-1]: [], 1: [] }, z0 = when(d.end);
  if (rel) { const p = __wrAt(r, 0); feet[-1].push({ t: -1, up: 0, p: [p[0] - .2, p[1] + .43] }); feet[1].push({ t: -1, up: 0, p: [p[0] + .2, p[1] - .58] }); }
  st.forEach(([t, f, x, y], i) => { let j = i + 1; while (j < st.length && st[j][1] === f) j++; const to = j < st.length ? st[j][0] : t + .22 * (d.stop ? 0 : 1), off = Math.max(t, to) + (d.stop && j >= st.length ? 9 : .02), p = __wrAt(r, d.stop ? t : (t + Math.min(to, t + .3)) / 2); feet[f].push({ t, up: off, p: [p[0] + x, p[1] + y] }); });
  if (rel) for (const f of [-1, 1]) feet[f][0].up = f === st[0][1] ? .02 : Math.max(.02, st[0][0]);
  if (m.id === "hop") for (const f of [-1, 1]) feet[f][0].up = when(.2); if (m.id === "split") feet[-1][0].up = feet[1][0].up = .02;
  for (const f of [-1, 1]) for (const q of feet[f]) if (q.t >= 0) for (let t = Math.max(q.t, (q.t + Math.min(q.up, z0)) / 2); t < Math.min(q.up, z0); t += .01) if (Math.hypot(...__wrAt(r, t).map((v, i) => v - q.p[i])) > 1.03) { q.up = t; break; }   // he has run past it: it comes off the grass
  // Which way he faces: up the field while he sells it, then where he goes. To the passer when he stops.
  const go = (t) => { const a = __wrAt(r, t - .06), b = __wrAt(r, t + .06); return Math.hypot(b[0] - a[0], b[1] - a[1]) > .15 ? __bdAng(b[0] - a[0], b[1] - a[1]) : null; }, a = rel ? 0 : when(d.a ?? 0), z = z0;
  return { S, a, z, tb, rel, stop: d.stop, st, feet, k: d.k.map((q) => [when(q[0]), ...q.slice(1)]), eyes: (d.eyes ?? []).map(([x, y, q]) => [when(x), when(y), q]), f0: rel ? 0 : go(a) ?? 0, f1: d.stop ? null : go(z) ?? 0, turn: rel || m.ph === "stem" && d.u ? a : m.id === "even" ? tb - .02 : tb + .04, whip: r.route === "whip" };
}
function __wrNow(r, T) { const o = r.wr; if (!o?.moves?.length || r.blk) return null; o.sc ??= o.moves.filter((m) => __wrScripts[m.id]).map((m) => __wrStage(r, m)); return o.sc.findLast((c) => T >= c.a && T <= c.z) ?? null; }
function __wrFoot(l, T, side, p, f) {   // where a foot is: on its spot, or on the way to the next one
  let i = l.length - 1; while (i >= 0 && l[i].t > T) i--; const c = l[i], n = l[i + 1]; if (c && (T <= c.up || !n && c.up > T)) return [...c.p, 0];
  const q = f * Math.PI / 180, home = [p[0] + Math.cos(q) * side * .24, p[1] - Math.sin(q) * side * .24], t0 = c ? c.up : (n?.t ?? T) - .2, t1 = n ? n.t : t0 + .22, u = Math.min(1, Math.max(0, (T - t0) / Math.max(.05, t1 - t0))), e = __wrEase(u), a = c?.p ?? [home[0] - Math.sin(q) * .5, home[1] - Math.cos(q) * .5], b = n?.p ?? home;
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, 1.7 * Math.sin(Math.PI * u)];
}
// Spots on the grass, as the drawing wants them: in its own pixels from under him, to the right and away from the camera.
function __wrPut(w, e, s) { const u = (s.px || 2) / __sg.dpr, a = __sg.proj(e.p[0], e.p[1], 0), b = __sg.proj(w[0], w[1], 0), r = (v) => Math.round(v * 2) / 2 + 0; return [r((b[0] - a[0]) / u), r((a[1] - b[1]) / u / .6), r(w[2])]; }
function __wrHold(k, T, S) {   // how he holds himself at this moment, between two of the listed poses
  let i = 0; while (i < k.length - 2 && T >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = __wrEase((T - a[0]) / Math.max(.01, b[0] - a[0])), mid = (x = 0, y = 0, q) => Math.round((x + (y - x) * u) / q) * q + 0;
  const A = __wrArms[a[5]], B = __wrArms[b[5]], arm = (n) => A[n].map((v, j) => mid(v, B[n][j], .4)), l = arm(0), r = arm(1), flip = ([f, s, z]) => [f, -s + 0, z];
  return { z: mid(a[1], b[1], .25), lean: mid(a[2], b[2], 3), tilt: S * mid(a[3], b[3], 3) + 0, sh: S * mid(a[4], b[4], 5) + 0, up: mid(a[6], b[6], .5), la: S > 0 ? l : flip(r), ra: S > 0 ? r : flip(l) };
}
const __wrFeet = new Set(["run", "cut", "brake", "shuffle", "pedal", "stand", "split", "ready"]);
// Called for everybody, every time he is drawn. Null: nothing special.
// No more route moves: the ball was handed off, or the passer took off with it (tuck.mjs, runbook.mjs).
function __wrOff(P, T) { const k = P.ru; return !!k && !k.pass && (!k.qbr || T >= k.mesh) || P.tk?.t != null && T >= P.tk.t; }
function __wrLook(e, P, s, T, p, m, go, ball, pre, over) {
  if (__sg.game.mode !== "vs" || !P.sn?.wr || !__wrFeet.has(p) || ball || over || m.reach) return null;
  if (e.side === "def") return pre || __wrOff(P, T) ? null : __wrBeat(e, P, s, T, p, m, go);
  const o = e.wr; if (e.k !== "rec" || !o || e.blk) return null;
  const st = o.bag; if (pre) return p === "split" ? { p, m: { ...m, st } } : null;
  const c = __wrOff(P, T) ? null : __wrNow(e, T), b = __bdBall(P, T), left = b && P.recs[__sg.game.ev?.ri] === e ? b.t1 - T : 9;
  if (c && left > .3) {
    const at = __wrAt(e, T), off = [e.p[0] - at[0], e.p[1] - at[1]]; if (Math.hypot(...off) < 1) {
      let face = T < c.turn ? c.f0 : c.stop ? __bdAng(P.qb.p[0] - e.p[0], P.qb.p[1] - e.p[1]) : c.f1; if (c.whip && T > c.turn - .14 && T < c.turn + .1) face = 180;   // he turns back past the passer, not away from him
      const put = (f) => { const w = __wrFoot(c.feet[f], T, f, at, face); return __wrPut([w[0] + off[0], w[1] + off[1], w[2]], e, s); };
      const last = c.st.findLast((q) => q[0] <= T); if (last) s.bp = ((last[1] < 0 ? 0 : 4) + Math.min(3.5, (T - last[0]) * 9)) % 8;   // when it is over his legs go on from there
      return { p: "route", f: 0, m: { ...__wrHold(c.k, T, c.S), L: put(-1), R: put(1) }, face, quick: 760 };
    }
  }
  return p === "run" && !m.tw && !m.sell ? { p, m: { ...m, st } } : null;
}
// Where he looks, if a move decides that.
function __wrEyes(e, P, T) {
  if (__sg.game.mode !== "vs" || !P.sn?.wr || __wrOff(P, T)) return undefined;
  if (e.side === "def") { const w = e.wr; return !w || !w.ran || w.own || T < w.t0 || T >= w.t1 ? undefined : w.kind === "past" ? [e.p[0], e.p[1] + 9] : w.kind === "bite" && T < w.t1 - .06 ? [e.p[0] + w.side * 9, e.p[1] - 5] : undefined; }
  if (e.k !== "rec" || !e.wr) return undefined; const c = __wrNow(e, T), q = c?.eyes.find((x) => T >= x[0] && T < x[1]); if (!q) return undefined;
  return q[2] === "q" ? P.qb.p : q[2] === "f" ? [e.p[0], e.p[1] + 20] : [e.p[0] + (q[2] === "s" ? 1 : -1) * c.S * 20, e.p[1] + 5];
}
// ---- the man on him
// bite: hips open the wrong way, a wide step there, then a late plant. stop: caught standing up. past: running on, then brakes. miss: hands into the air. stay: low, square, a hand on him.
const __wrMan = {
  bite: [[0, 5.2, 20, 0, 0, "ready"], [.1, 4.4, 32, 10, 0, "wide"], [9, 4.4, 34, 10, 0, "wide"]], stop: [[0, 5.6, 14, 0, 0, "ready"], [.08, 6.7, -6, 0, 0, "wide"], [9, 6.7, -6, 0, 0, "wide"]],
  past: [[0, 5.4, 16, 0, 0, "ready"], [9, 5.4, 16, 0, 0, "ready"]], miss: [[0, 5.2, 22, 0, 0, "ready"], [.07, 4.8, 44, 0, 0, "show"], [9, 4.6, 48, 0, 0, "show"]],
  late: [[0, 4.4, 24, 8, 0, "wide"], [.09, 3.8, -14, -6, 0, "wide"], [.24, 4.4, -6, -12, 0, "back"], [9, 4.4, -6, -12, 0, "back"]], brake: [[0, 4.6, -12, 0, 0, "wide"], [.12, 4, -14, 0, 0, "wide"], [.24, 4.5, 16, 0, 0, "back"], [9, 4.5, 16, 0, 0, "back"]],
  trip: [[0, 4.2, 26, 14, 0, "wide"], [.1, 3.2, 52, 12, 0, "low"], [.24, 3.6, 46, 0, 0, "low"], [.36, 4.8, 28, 0, 0, "go"], [9, 4.8, 28, 0, 0, "go"]],
};
function __wrBeat(e, P, s, T, p, m, go) {
  const w = e.wr; if (!w || __bdBall(P, T) && T > (__bdBall(P, T).t0 + .15)) return null;
  const r = P.recs.find((r) => r.wr?.def === w); if (!r) return null; const at = (q) => __bdAng(q[0] - e.p[0], q[1] - e.p[1]), d = __bdNear(e.p, r.p);
  if (w.kind === "stay") {   // he was not fooled: he stays low and square, and his hand is on him
    if (T < w.t0 - .1 || T > r.o + .3 || d > 1.9 || !["run", "shuffle", "pedal"].includes(p)) return null; const face = s.yaw ?? go, k = __bdDiff(at(r.p), face); return Math.abs(k) > 150 ? null : { p, m: { ...m, tw: 0, on: k < 0 ? -1 : 1 } };
  }
  if (!w.ran && !(w.own && r.wr.won) || w.kind === "past" && T < w.t1) return null;
  const S = w.side || Math.sign(e.p[0] - r.p[0]) || 1, big = !r.wr.fixed && w.kind === "bite" && ["hips", "shoulder", "shimmy", "triple", "jab"].includes(r.wr.moves.at(-1).id) && (s.id + (P.sn.seed || 0)) % 3 === 0;
  const now = T < w.t0 ? null : T < w.t1 ? w.kind : T < w.t1 + (big ? .36 : .26) ? w.kind === "past" ? "brake" : big ? "trip" : w.kind === "stop" ? null : "late" : null; if (!now) { s.wf = null; return null; }
  const t = T - (T < w.t1 ? w.t0 : w.t1), first = s.wf?.k !== now, v = [s.vx, s.vy], F = S;
  if (first || t < s.wf.t - .01) {   // new spots for his feet
    const old = s.wf, q = (x, y) => [e.p[0] + x, e.p[1] + y], l = Math.hypot(...v) || 1, n = [v[0] / l, v[1] / l], near = { [-1]: q(-.3, 0), 1: q(.3, 0) }; let f;
    if (now === "bite") f = { [F]: q(S * 1.1, .1), [-F]: q(-S * .15, .1) }; else if (now === "stop") f = { [-1]: q(-.42 + v[0] * .05, v[1] * .05), 1: q(.42 + v[0] * .05, v[1] * .05) };
    else if (now === "brake") f = { [-1]: q(n[0] * .8 - .3, n[1] * .8), 1: q(n[0] * 1.05 + .3, n[1] * 1.05) }; else if (now === "miss") f = { [F]: q(S * .3, -.55), [-F]: q(-S * .3, .35) }; else f = { [F]: q(S * .85, v[1] * .05), [-F]: q(-S * .1, .1) };
    s.wf = { k: now, t, f, was: old?.f ?? near };
  }
  s.wf.t = t; const u = Math.min(1, t / .1), put = (f) => { const a = s.wf.was[f], b = s.wf.f[f]; let q = [a[0] + (b[0] - a[0]) * __wrEase(u), a[1] + (b[1] - a[1]) * __wrEase(u)], g = [q[0] - e.p[0], q[1] - e.p[1]], z = u < 1 ? .9 * Math.sin(Math.PI * u) : 0; if (Math.hypot(...g) > 1.15 && u >= 1) { s.wf.was = { ...s.wf.was, [f]: q }; s.wf.f[f] = [e.p[0] + s.vx * .07 + f * .25, e.p[1] + s.vy * .07]; q = s.wf.f[f]; } return __wrPut([q[0], q[1], z], e, s); };
  const face = now === "bite" ? S * 118 : now === "stop" || now === "miss" ? at(r.p) : now === "brake" ? s.wfa ??= go : s.wf.face ??= S * 118;
  return { p: "route", f: 0, m: { ...__wrHold(__wrMan[now], t, now === "bite" || now === "late" || now === "trip" ? __wrSide(face, S) : 1), L: put(-1), R: put(1) }, face, quick: 900 };
}
// A lean to the side of the field, as seen from the way he faces.
function __wrSide(face, S) { return Math.cos(face * Math.PI / 180) * S < 0 ? -1 : 1; }
}
