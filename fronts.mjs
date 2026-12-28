// More defense for Player vs Computer: corner blitzes, blitzes of every size, line stunts and more looks before the snap.
// Used by versus.mjs. Written up in FRONTS.md. Spots are written as in macdonald.mjs: [yards toward the slot's side, yards deep, job].
// "C" is the receiver the blitzing corner left. cls: how the site counts it (late = hidden, show = shown, sim = fake, none = no blitz).
// l: how often everybody but Macdonald calls it, next to the others with the same coverage. m: his own weight. lv: lowest level that uses it.
export function fronts() {
  const roll = { n: "late roll", t: "Two safeties showed. At the snap one rolled over to the man the corner left." };
  const down = { n: "late spin", t: "Two safeties showed. At the snap one came down and the other took the deep middle." };
  const T3 = { CF: [14.6, 7, "Curl-flat"], WF: [-13.5, 7, "Curl-flat"], MID: [0, 22, "Deep third"], HK: [1, 8, "Hook"] };
  const calls = {
    // ---- one extra man
    nick1: { cov: "c1", cls: "late", l: 3, m: 0, rush: ["NB"], hot: "H", role: { W: [-5.5, 6.5, "Hook"] }, name: "Cover 1 with a nickel blitz", n: "a nickel blitz", t: "The nickel came off the edge and nobody took the slot: throw it where he came from." },
    nick1r: { cov: "c1", cls: "late", l: 3, m: .5, lv: 1, rush: ["NB"], hot: "H", rot: down, role: { SS: "H", FS: [0, 22, "Deep middle"], M: "Y", W: [-3, 7, "Hook"] }, name: "Cover 1 with a nickel blitz", n: "a nickel blitz", t: "The nickel came off the edge. A safety had to come down for the slot, so the quick throw there was open." },
    cat: { cov: "c1", cls: "late", l: 2.4, m: 1, lv: 1, rush: ["CR"], hot: "C", rot: roll, role: { SS: "C", FS: [0, 22, "Deep middle"], M: "Y", W: [-3, 7, "Hook"] }, name: "Cover 1 with a corner blitz", n: "a corner blitz", t: "The corner left his man and came off the edge. A safety had a long way to go to cover for him: throw it there right away." },
    catw: { cov: "c1", cls: "late", l: 2.4, m: .9, lv: 1, rush: ["CL"], hot: "C", rot: roll, role: { FS: "C", SS: [0, 22, "Deep middle"], M: "Y", W: [-3, 7, "Hook"] }, name: "Cover 1 with a corner blitz", n: "a corner blitz", t: "The corner left his man and came off the edge. A safety had a long way to go to cover for him: throw it there right away." },
    dogw: { cov: "c1", cls: "late", l: 3, m: 0, rush: ["W"], name: "Cover 1 with a linebacker blitz", n: "a linebacker blitz", t: "One linebacker came off the edge, with man coverage behind him." },
    ss1: { cov: "c1", cls: "late", l: 1.6, m: 0, rush: ["SS"], rot: down, role: { FS: [0, 22, "Deep middle"], M: "Y", W: [-3, 7, "Hook"] }, name: "Cover 1 with a safety blitz", n: "a safety blitz", t: "A safety came late off the edge and a linebacker took the tight end." },
    dogm: { cov: "c1", cls: "show", l: 4, m: 0, look: "mug", rush: ["M"], role: { W: [-4, 5, "Hook"] }, name: "Cover 1 with a linebacker blitz", n: "a linebacker blitz", t: "Two linebackers stood over the center. One came, the other dropped, and it was man coverage behind them." },
    bear: { cov: "c1", cls: "show", l: 2, m: .7, front: "bear", rush: ["M"], role: { W: [-6, 6, "Hook"] }, pre: { M: [0, 1.2], W: [-8, 2] }, name: "Cover 1 with five on the line", n: "five on the line", t: "Five men lined up over your five blockers and all of them came, so nobody could help anybody." },
    nick3: { cov: "c3", cls: "late", l: 3, m: 0, rush: ["NB"], hot: "H", rot: down, role: { SS: T3.CF, FS: T3.MID, M: T3.HK, W: T3.WF }, name: "Cover 3 with a nickel blitz", n: "a nickel blitz", t: "The nickel came off the edge and a safety had to come down to his spot, with three deep behind it." },
    ss3: { cov: "c3", cls: "late", l: 1.8, m: 0, rush: ["SS"], rot: down, role: { FS: T3.MID, NB: T3.CF, M: T3.HK, W: T3.WF }, name: "Cover 3 with a safety blitz", n: "a safety blitz", t: "A safety came late off the edge, with three deep behind it." },
    fire: { cov: "c3", cls: "late", l: 2, m: 1.8, lv: 1, rush: ["CR"], hot: "C", rot: roll, role: { SS: [18.65, 20, "Deep third"], FS: T3.MID, NB: T3.CF, M: T3.HK, W: T3.WF }, name: "Cover 3 with a corner blitz", n: "a corner blitz", t: "The corner came off the edge and a safety rolled over the top, too deep to stop a short throw to the man he left." },
    firew: { cov: "c3", cls: "late", l: 2, m: 1.5, lv: 1, rush: ["CL"], hot: "C", rot: roll, role: { FS: [-18.65, 20, "Deep third"], SS: T3.MID, NB: T3.CF, M: [3, 8, "Hook"], W: T3.WF }, name: "Cover 3 with a corner blitz", n: "a corner blitz", t: "The corner came off the edge and a safety rolled over the top, too deep to stop a short throw to the man he left." },
    dog3: { cov: "c3", cls: "late", l: 2, m: 0, rush: ["W"], rot: down, role: { SS: T3.MID, FS: T3.WF, M: T3.HK, NB: T3.CF }, name: "Cover 3 with a linebacker blitz", n: "a linebacker blitz", t: "A linebacker came off the edge and a safety took his spot, with three deep behind it." },
    dogm3: { cov: "c3", cls: "show", l: 4, m: 1, look: "mug", rush: ["M"], rot: down, role: { SS: T3.MID, FS: T3.WF, W: T3.HK, NB: T3.CF }, name: "Cover 3 with a linebacker blitz", n: "a linebacker blitz", t: "Two linebackers stood over the center. One came, the other dropped into the middle, with three deep behind it." },
    over5: { cov: "c3", cls: "show", l: 2.4, m: 1, lv: 1, rush: ["NB", "M"], rot: down, pre: { M: [3.4, 1.7] }, role: { SS: T3.CF, FS: T3.MID, W: T3.HK }, drop: { D0: [-9, 6, "Curl-flat"] }, name: "Cover 3 with an overload", n: "an overload", t: "Three came from the slot’s side and the far end dropped out. That side could not block them all." },
    nick2: { cov: "c2", cls: "late", l: 3, m: 0, rush: ["NB"], hot: "H", role: { M: [6, 9, "Hook"], W: [-6, 9, "Hook"] }, name: "Cover 2 with a nickel blitz", n: "a nickel blitz", t: "The nickel came off the edge, so the slot had room underneath." },
    nick4: { cov: "c4", cls: "late", l: 3, m: 0, rush: ["NB"], hot: "H", role: { M: [9, 7, "Curl-flat"], W: [-9, 7, "Curl-flat"] }, name: "Quarters with a nickel blitz", n: "a nickel blitz", t: "The nickel came off the edge. Four stayed deep, so the slot was open short." },
    dogm4: { cov: "c4", cls: "show", l: 3, m: 0, look: "mug", rush: ["M"], role: { W: [0, 8, "Hook"] }, name: "Quarters with a linebacker blitz", n: "a linebacker blitz", t: "One linebacker came through the middle. Four stayed deep, so the short throws were open." },
    dog2m: { cov: "c2m", cls: "late", l: 3, m: 0, rush: ["W"], name: "2-Man with a linebacker blitz", n: "a linebacker blitz", t: "A linebacker came off the edge, with man coverage and two safeties deep." },
    dog2s: { cov: "c2m", cls: "show", l: 3, m: 0, look: "mug", rush: ["W"], name: "2-Man with a linebacker blitz", n: "a linebacker blitz", t: "One linebacker came through the middle, with man coverage and two safeties deep." },
    // ---- two extra men
    dbl: { cov: "c1", cls: "show", l: 2.4, m: .7, six: 1, look: "mug", rush: ["M", "W"], name: "Cover 1 with two linebackers coming", n: "a double blitz", t: "Both linebackers came up the middle, so nobody was left there: throw it right behind them." },
    over: { cov: "c1", cls: "show", l: 1.4, m: .4, lv: 1, six: 1, rush: ["NB", "M"], hot: "H", rot: down, pre: { M: [3.4, 1.7] }, role: { SS: "H", FS: [0, 22, "Deep middle"], W: "Y" }, name: "Cover 1 with an overload", n: "an overload", t: "The nickel and a linebacker both came from the slot’s side, one more than that side could block." },
    fire6: { cov: "c3", cls: "show", l: 2, m: 0, six: 1, look: "mug", rush: ["NB", "W"], hot: "H", rot: down, role: { SS: [13, 7, "Curl-flat"], FS: T3.MID, M: [-7, 7, "Hook"] }, name: "Cover 3 with a double blitz", n: "a double blitz", t: "The nickel and a linebacker came. Only two men were left short, so the quick throws were open." },
    dbl2: { cov: "c2", cls: "show", l: 3, m: 0, six: 1, look: "mug", rush: ["M", "W"], role: { NB: [0, 8, "Hook"] }, name: "Cover 2 with two linebackers coming", n: "a double blitz", t: "Both linebackers came up the middle. One man was left there to cover it all." },
    // ---- everybody
    zero: { cov: "c0", cls: "show", l: 3, m: 0, look: "mug", name: "Cover 0, an all-out blitz", n: "an all-out blitz", t: "Everybody without a man to cover came. One missed tackle and it is a touchdown, so get it out fast." },
    zeroRat: { cov: "c0", cls: "show", l: 2, m: 0, look: "mug", role: { W: [0, 5.5, "Rat"] }, name: "Cover 0 with a man in the middle", n: "an all-out blitz", t: "One linebacker dropped into the middle to steal the quick throw inside. Outside or over the top was open." },
    zeroN: { cov: "c0", cls: "show", l: 2, m: .7, lv: 1, look: "mug", rush: ["NB", "M", "W"], hot: "H", fixed: 1, role: { FS: "H", SS: "Y" }, name: "Cover 0 with the nickel coming", n: "an all-out blitz", t: "The nickel came too, and a safety had to run down to the slot: throw it there right away." },
    // ---- four men, but not the four you think
    creep3: { cov: "c3", cls: "sim", l: 2, m: 0, lv: 1, rush: ["NB"], rot: down, role: { SS: T3.CF, FS: T3.MID, M: [5, 9, "Hook"], W: T3.WF }, drop: { D0: [-4, 5, "Hook"] }, name: "Cover 3 with a nickel rush", n: "a nickel rush", t: "Four rushed, but not the four you counted: the nickel came and the far end dropped." },
    creepC: { cov: "c3", cls: "sim", l: 1.6, m: 3, lv: 1, rush: ["CR"], rot: roll, role: { SS: [18.65, 20, "Deep third"], FS: T3.MID, NB: T3.CF, M: [4, 9, "Hook"], W: T3.WF }, drop: { D0: [-4, 5, "Hook"] }, name: "Cover 3 with a corner rush", n: "a corner rush", t: "Four rushed, but not the four you counted: the corner came and the far end dropped." },
    creep2: { cov: "c2", cls: "sim", l: 2, m: 0, lv: 1, rush: ["NB"], role: { M: [9, 9, "Curl"], W: [-9, 9, "Curl"] }, drop: { D0: [0, 6, "Hook"] }, name: "Cover 2 with a nickel rush", n: "a nickel rush", t: "Four rushed, but not the four you counted: the nickel came and the far end dropped into the middle." },
    bluff2m: { cov: "c2m", cls: "sim", l: 3, m: 0, look: "mug", role: { W: [0, 8, "Hook"] }, name: "2-Man with a fake blitz", n: "a fake blitz", t: "Two linebackers stood over the center. Both dropped out, and only the four linemen rushed." },
    // ---- no blitz
    one: { cov: "c1", cls: "none", l: 3, m: 0, role: { W: [-5.5, 6.5, "Hook"] }, name: "" },
    man2g: { cov: "c2m", cls: "none", l: 3, m: 0, role: { W: [0, 8, "Hook"] }, name: "" },
  };
  for (const c of Object.values(calls)) {
    Object.assign(c, { g: 1, w: c.m, shell: "2h", tight: c.cov === "c1" || c.cov === "c0" ? 1 : 0, fam: c.cls === "sim" ? "sim" : c.cls === "none" ? "base" : "blitz", k: c.cls === "sim" ? 1.05 : 1 });
    if (c.n && c.cls !== "none") c.press = { n: c.n, t: c.t };
  }
  const deg = { rookie: 0, pro: 1, allpro: 2, mac: 3 };
  // How much more, or less, two extra men and an all-out blitz come up in this spot.
  function heat(sit) {
    const late = (sit.q === 2 || sit.q === 4) && sit.clk <= 120, up = sit.sd <= -9 || (late && sit.sd < 0), chase = late && sit.sd > 0;
    const f = (sit.down >= 3 ? (sit.togo >= 7 ? 1.5 : 1.15) : .75) * (sit.g <= 12 ? 1.4 : 1) * (up ? .4 : 1) * (chase ? 1.6 : 1);
    return { six: f, zero: (sit.down === 1 ? .35 : sit.down >= 3 ? 1.6 : .8) * (sit.g <= 12 ? 1.8 : 1) * (up ? .15 : 1) * (chase ? 1.6 : 1) };
  }
  const draw = (w, rnd) => { const e = Object.entries(w).filter((x) => x[1] > 0); let x = rnd() * e.reduce((a, b) => a + b[1], 0); for (const [k, v] of e) if ((x -= v) <= 0) return k; return e[0]?.[0] ?? null; };
  // The call that goes with a coverage and a kind of pressure the site has picked. Null: the site's own.
  function fit(cov, cls, sit, level, rnd, last = []) {
    const h = heat(sit), w = {}; if (cov === "c0") cls = "show";
    if (cls === "sim" && cov !== "c2m" && rnd() < .55) return null;
    for (const [k, c] of Object.entries(calls)) if (c.cov === cov && c.cls === cls && deg[level] >= (c.lv ?? 0)) w[k] = c.l * (c.six ? h.six * (level === "rookie" ? .6 : 1) : 1) * (last.slice(-2).includes(k) ? .4 : 1);
    return draw(w, rnd);
  }
  // Your own blitz button: one extra most of the time, two sometimes, everybody now and then.
  function blitz(sit, level, rnd) {
    const h = heat(sit), size = draw({ one: 66, six: 20 * h.six, zero: 13 * h.zero }, rnd), w = {};
    for (const [k, c] of Object.entries(calls)) if (c.fam === "blitz" && /^c[013]$/.test(c.cov) && size === (c.cov === "c0" ? "zero" : c.six ? "six" : "one")) w[k] = c.l;
    return draw(w, rnd);
  }
  // Line stunts and slants, and the look before the snap. Written on the snap, so an audible or motion never changes them.
  function extras(sit, level, rnd, pz, cov) {
    const o = { bv: 1 }, long = sit.down >= 3 && sit.togo >= 5, p = [.13, .27, .31, .35][deg[level]] * (long ? 1.35 : sit.down === 1 ? .85 : 1), s = rnd() < .5 ? -1 : 1;
    if (rnd() < p) o.stu = draw({ TE: 13, ET: 6, TT: 6, LONG: long ? 5 : 1, SLANT: long ? 2 : sit.togo <= 3 ? 12 : 7 }, rnd) + (s < 0 ? "-" : "+");
    if (cov !== "c0" && rnd() < [.25, .5, .6, .45][deg[level]]) o.lk = draw({ tilt: 3, wide: 3, edge: pz === "none" ? 3 : 0, creep: pz === "none" && deg[level] ? 2 : 0, corner: pz === "none" && deg[level] < 3 ? 2 : 0, bear: pz === "none" && deg[level] < 3 ? 1.5 : 0 }, rnd);
    return o;
  }
  return { calls, fit, blitz, extras, heat };
}

// ---- on the field. $sack is the site's sack time, $deep its "safeties deep" words.
/* eslint-disable */
function helpers() {
const __blM = 26.65, __blN = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
function __blRnd(e, n) { return Math.abs(Math.sin((e.seed || 1) * 3.7 + n * 91.7) * 43758.5453) % 1; }
// The stunt on this snap, and whether the line loses him. Only with all four linemen rushing and nobody else coming with them.
function __blTw(e, g, max) {
  if (!e.bv || !e.stu || g.fam === "blitz" || e.cov === "c0" || g.drop.some((d) => /^D\d/.test(d)) || g.rush.length) return null;
  const k = e.stu.slice(0, -1), odds = { TE: .27, ET: .22, TT: .26, LONG: .34, SLANT: 0 }[k] * (e.diff < 3 ? .75 : 1) * (max ? .4 : 1);
  return { k, s: e.stu.endsWith("-") ? -1 : 1, free: __blRnd(e, 5) < odds };
}
// Seconds until the rush is there. Corners and safeties are the fastest, linebackers a little slower, a stunt slower still unless nobody picks it up.
function __blClock(e, g, x, max) {
  if (!e.bv) return x;
  if (g.fam === "blitz") {
    if (e.cov === "c0" || max) return x;
    const db = g.rush.some((id) => !/^[MW]$/.test(id)), out = g.rush.some((id) => /^C/.test(id));
    const two = g.rush.length - g.drop.length > 1, slow = x > 3.3 ? .04 : 0, y = x * ((db ? .89 : .9) + slow) * (two ? .97 : 1);   // easier on a rookie
    if (out) return Math.max(y, 2.7);                       // an outside corner has farther to run
    return Math.min(x, two ? y : Math.max(y, db ? 2.45 : 2.5));   // never quicker than this, and a linebacker never before a safety or a nickel
  }
  const w = __blTw(e, g, max); if (!w || w.k === "SLANT") return x;
  return w.free ? Math.max(2.35, x * .84) : x + (w.k === "LONG" ? .24 : .15);
}
// Everything before the snap that is not a job: fronts, who creeps up, and the gap each man goes for (d.gap, yards from the ball: left is minus).
function __blPlan(e, g, defs, rec, max) {
  __adHold(e, defs); if (!e.bv) return null;
  const c = __dc.calls[g.dc] ?? {}, V = Math.sign(rec.H.path[0][0] - __blM) || 1, at = (id) => defs.find((d) => d.id === id), D = defs.filter((d) => d.lab === "DL").sort((a, b) => a.pre[0] - b.pre[0]);
  const put = (d, x, y) => { d.pre = [x, y ?? d.pre[1]]; d.p = [d.pre[0], d.pre[1]]; }, over = e.fm === "heavy" ? null : e.lk, front = c.front ?? over, W = at("W"), M = at("M"), mug = g.look === "mug";
  if (front === "bear") { put(D[1], __blM - 2.2); put(D[2], __blM + 2.2); if (!c.front && !mug && W.pre[1] < 7) put(W, __blM, 1.25); }
  if (front === "tilt") for (const d of D) put(d, d.pre[0] + V * 1.05);
  if (front === "wide") { put(D[0], D[0].pre[0] - 1.5); put(D.at(-1), D.at(-1).pre[0] + 1.5); }
  if (front === "edge" && !mug) { const s = Math.sign(W.pre[0] - __blM) || -V; put(W, (s < 0 ? D[0] : D.at(-1)).pre[0] + s * 1.5, 1.7); }
  const near = defs.filter((d) => d.lab === "CB" && d.pre[1] > 3).sort((a, b) => Math.abs(a.pre[0] - __blM) - Math.abs(b.pre[0] - __blM))[0];
  if (front === "corner" && near) put(near, near.pre[0], 1.4);
  // The tell: a man who comes from outside sneaks in a little before the snap. Sometimes one does it and then drops.
  const sneak = defs.filter((d) => d.role.r && /^(CB|NB|S)$/.test(d.lab)); if (front === "creep" && at("NB") && !at("NB").role.r) sneak.push(at("NB"));
  for (const d of sneak) {
    const s = Math.sign(__blM - d.pre[0]) || 1, cb = d.lab === "CB", deep = d.pre[1] > 9; if (Math.abs(d.pre[0] - __blM) < 7) continue;
    if (cb) put(d, d.pre[0] + s * 1.2, Math.min(d.pre[1], 4));
    d.cr = [d.pre[0] + s * (cb ? 1.9 : deep ? 1 : 1.2), deep ? d.pre[1] - 2 : 2.3];
  }
  const w = __blTw(e, g, max), L = {};
  for (const d of defs) if (d.role.r) d.gap = Math.round((d.pre[0] - __blM) * 10) / 10;
  if (w) {
    const s = w.s, S = s < 0 ? D : [...D].reverse(), set = (d, x) => (d.gap = s * x);   // S: the end on the stunt's side, his tackle, then the other two
    if (w.k === "TE") { set(S[1], 3.3); set(S[0], 1.1); L.a = S[1]; L.b = S[0]; }
    if (w.k === "ET") { set(S[0], 3.3); set(S[1], 6); L.a = S[0]; L.b = S[1]; }
    if (w.k === "TT") { set(S[1], -1.1); set(S[2], 1.1); L.a = S[1]; L.b = S[2]; }
    if (w.k === "LONG") { set(S[1], 3.3); set(S[2], -3.3); set(S[0], -1.1); L.a = S[1]; L.b = S[0]; L.c = S[2]; }
    if (w.k === "SLANT") for (const d of D) d.gap = Math.round((d.pre[0] - __blM + s * 2.1) * 10) / 10;
  }
  // A man off the edge: the end on that side goes inside him, his tackle one gap further in, so nobody runs into anybody.
  const extra = defs.filter((d) => d.role.r && d.lab !== "DL"), edge = extra.find((d) => Math.abs(d.pre[0] - __blM) > 4.2 && !D.includes(d)); let inn = null;
  if (edge && !w) {
    const s = Math.sign(edge.pre[0] - __blM), E = s < 0 ? D[0] : D.at(-1), I = s < 0 ? D[1] : D.at(-2);
    if (E.role.r && !extra.some((d) => d !== edge && Math.sign(d.pre[0] - __blM) === s && Math.abs(d.pre[0] - __blM) > .8)) { E.gap = s * 3.3; inn = { in: E, is: s }; if (I.role.r) { I.gap = s * 1.3; inn.in2 = I; } }
  }
  return { ...(w ?? {}), ...L, ...inn, at: new Map() };
}
// ---- how they move
function __blEase(u) { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }
function __blOy(t, T) { return -1 - 1.2 * (1 - (1 - Math.min(1, t / .4)) ** 3) - .9 * Math.min(1.1, t / T); }
// A smooth line through [seconds, x, y] points.
function __blWay(p, t) {
  if (t <= p[0][0]) return [p[0][1], p[0][2]]; const z = p.length - 1; if (t >= p[z][0]) return [p[z][1], p[z][2]];
  let i = 0; while (t > p[i + 1][0]) i++;
  const h = p[i + 1][0] - p[i][0], u = (t - p[i][0]) / h, m = (j, k) => { if (j === 0) return 0; if (j === z) return (p[z][k] - p[z - 1][k]) / (p[z][0] - p[z - 1][0]); const a = (p[j][k] - p[j - 1][k]) / (p[j][0] - p[j - 1][0]), b = (p[j + 1][k] - p[j][k]) / (p[j + 1][0] - p[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  return [1, 2].map((k) => (2 * u ** 3 - 3 * u * u + 1) * p[i][k] + (u ** 3 - 2 * u * u + u) * h * m(i, k) + (3 * u * u - 2 * u ** 3) * p[i + 1][k] + (u ** 3 - u * u) * h * m(i + 1, k));
}
// Where a rusher is at this moment, or null for the site's own way.
function __blAt(d, t, P) {
  const F = P.fr; if (!F) return null; let q = F.at.get(d);
  if (q === undefined) {
    q = __blMake(d, P, F);
    if (Array.isArray(q) && d.lab === "DL") for (let i = 1; i < q.length - 1; i++) q[i][0] = Math.min(q[i + 1][0] - .08, Math.max(q[i][0], q[i - 1][0] + Math.hypot(q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]) / 5.6));   // big men: no faster than they can run
    F.at.set(d, q);
  }
  if (!q) return null; const at = q.run ? q.run(t) : __blWay(q, t), low = typeof __bfRush === "function" ? __bfRush(P) : 0;   // from under center he drops deeper, so they come deeper
  return low && at[1] < -2.2 ? [at[0], at[1] + low * Math.min(1, (-2.2 - at[1]) / 3.1)] : at;
}
function __blMake(d, P, F) {
  const T = $sack(P), m = __blM, oy = (t, up = .8) => __blOy(t, T) + up, x0 = d.p[0], y0 = d.p[1], s = F.s, x = (v) => m + s * v, free = F.free, go2 = (a) => Math.max(a, T - 1.15);   // go2: when a man nobody picked up breaks through
  if (d.lab === "DL") {
    const end = (v) => [T, x(v), -5.6], stay = (v) => [T, x(v), oy(T, .55)], hold = (v, a) => [[a, x(v), oy(a)], [Math.max(a + .3, T * .72), x(v * .97), oy(T * .72)]];
    if (F.k === "SLANT") { const g = m + (d.gap * s > 6 ? s * 5.7 : d.gap), a = .75;   // the outside man has nobody left outside him: he turns the corner on the tackle
      return [[0, x0, y0], [.32, x0 + s * 1.1, -.5], [a, g, oy(a)], [Math.max(a + .3, T * .72), g, oy(T * .72)], ...(Math.abs(d.gap * s - 4.3) < .6 ? [[T, m + d.gap * .3, -5.3]] : [[T, g, oy(T, .55)]])]; }
    if (d === F.a) {   // the first man: hard into the gap, takes his blocker with him
      if (F.k === "TT") return [[0, x0, y0], [.3, x(1.1), -.75], ...hold(-1, .75), stay(-.9)];
      if (F.k === "ET") return [[0, x0, y0], [.32, x(5), -.7], ...hold(3.2, .75), stay(3)];
      return [[0, x0, y0], [.3, x(3), -.75], ...hold(3.6, .7), stay(3.4)];
    }
    if (d === F.b) {   // the second man: waits a beat, then loops tight behind him
      if (F.k === "TT") return [[0, x0, y0], [.35, x(-2.1), -.1], [.75, x(-.7), .1], [1.15, x(1.1), -.7], ...(free ? [[go2(1.6), x(1.25), -2.2], [T, x(.5), -5.5]] : [...hold(1.2, 1.5), end(.7)])];
      if (F.k === "ET") return [[0, x0, y0], [.35, x(2.4), -.2], [.8, x(3.9), .1], [1.25, x(5.9), -.8], ...(free ? [[go2(1.75), x(5.7), -2.4], [T, x(.6), -5.6]] : [...hold(5.3, 1.6), end(1)])];
      if (F.k === "LONG") return [[0, x0, y0], [.35, x(6.1), -.4], [.85, x(4.2), .15], [1.4, x(1.4), .1], [1.8, x(-.9), -.8], ...(free ? [[go2(2.15), x(-1.15), -2.2], [T, x(-.4), -5.5]] : [...hold(-1.1, 2.1), end(-.6)])];
      return [[0, x0, y0], [.35, x(6.1), -.5], [.8, x(4.4), -.1], [1.2, x(2.1), -.45], ...(free ? [[go2(1.65), x(1.25), -2.1], [T, x(.5), -5.5]] : [...hold(1.5, 1.55), end(.8)])];
    }
    if (d === F.c) return [[0, x0, y0], [.3, x(-2.7), -.6], ...hold(-3.3, .7), stay(-3.1)];
    // Everybody else: into his blocker, and stuck there. pocket.mjs says who gets loose, and holds the others from then on.
    const o = P.ol.reduce((a, b) => (Math.abs(b.x0 - x0) < Math.abs(a.x0 - x0) ? b : a)), g = o.x0 + (Math.sign(x0 - o.x0) || Math.sign(x0 - m) || 1) * (Math.abs(x0 - o.x0) < .3 ? .15 : .55);
    if (d === F.in || d === F.in2) { const v = m + d.gap, a = Math.max(.42, Math.abs(v - x0) / 5); return [[0, x0, y0], [a * .5, x0 + (v - x0) * .45, y0 - .5], [a, v, oy(a, .8)], [T * .6, v, oy(T * .6, .7)], [T, v, oy(T, .55)]]; }
    const wins = typeof __pkLine === "function" && __pkLine(P)?.free.get(d) === 0, sd = Math.sign(g - m) || 1, wide = Math.abs(g - m) > 4;
    const a = Math.max(.42, Math.abs(g - x0) / 4); return [[0, x0, y0], [a, g, oy(a, .85)], [T * .6, g, oy(T * .6, .7)], ...(wins ? [[T * .8, m + sd * (wide ? 5.5 : 1.1), wide ? -3.5 : -3.2], [T, m + sd * (wide ? 1.1 : .4), -5.5]] : [[T, g - sd * .15, oy(T, .55)]])];
  }
  // Blitzers. The first one there is loose; the others, and anyone in a four-man rush, meet a blocker on the way.
  const all = P.defs.filter((q) => q.role.r && q.lab !== "DL"), rank = (q) => (/^(CB|NB|S)$/.test(q.lab) ? 0 : 2) + (q === P.rbc ? 5 : 0) + Math.abs(q.pre[0] - m) * .01, order = all.sort((a, b) => rank(a) - rank(b)), n = order.indexOf(d);
  const loose = y0 > 7 || P.pk.fam === "blitz" && n < Math.max(1, all.length - 1), side = Math.sign(x0 - m) || 1, out = Math.abs(x0 - m) > 4.2 || y0 > 7, late = n * .07, A = T * (1 + late);
  if (out) {   // off the edge: around the tackle's outside shoulder, then a tight turn. He picks the tightest way that runs into nobody.
    const TT = Math.ceil(A / .055), at = [];   // where everybody will be
    for (let i = 1; i <= TT; i++) {
      const t = A * i / TT, l = [];
      for (const e of P.recs) if (!e.blk) l.push([$pos(e, t), 1.15]);
      if (P.rb) l.push([P.ck ? $pos(P.ck, t - P.ck.t0) : P.rb.p0, 1.2]);
      for (const o of P.ol) l.push([[o.x0 + __blOl(o, t, P), oy(t, 0)], .95]);
      for (const q of P.defs) if (q.lab === "DL" && q.role.r) { const z = __blAt(q, t, P); if (z) l.push([z, .95]); }
      at.push(l);
    }
    const ways = []; for (const w of [0, .6, 1.2, 1.9, 2.7]) for (const k of [0, 1, 2]) for (const wait of loose ? [0, .16, .32] : [0, .3, .6, .9]) ways.push([w, k, wait]);
    let best = null, cost = 1e9;
    for (const [w, k, wait] of ways) {
      const f = __blEdge(x0, y0, side, m, A, T, oy, loose, w, k, wait); let c = w * .12 + k * .04 + wait * .5;
      for (let i = 0; i < TT && c < cost; i++) { const q = f(A * (i + 1) / TT); for (const [z, r] of at[i]) { const g = Math.hypot(q[0] - z[0], q[1] - z[1]); if (g < r) c += ((r - g) / r) ** 2; } }
      if (c < cost) cost = c, best = f;
    }
    return { run: best };
  }
  // Through the middle: a burst to the gap, a moment in traffic, then clear.
  const gaps = [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5], taken = all.slice(0, 9).filter((q) => q !== d).map((q) => q.gapx), big = P.defs.filter((q) => q.lab === "DL" && q.role.r).map((q) => (__blAt(q, T * .45, P) ?? q.pre)[0] - m), far = (g) => Math.abs(m + g - x0) + (big.some((q) => Math.abs(q - g) < .9) ? 2.5 : 0), gx = gaps.filter((q) => !taken.includes(q)).sort((a, b) => far(a) - far(b))[0]; d.gapx = gx;
  const b = Math.max(.4, Math.hypot(m + gx - x0, y0 + .7) / 6.2);
  return loose ? [[0, x0, y0], [b, m + gx, -.9], [A * .64, m + gx * 1.05, -2.4], [A, m + gx * .35, -5.5]] : [[0, x0, y0], [b, m + gx, -.8], [Math.max(b + .4, T * .6), m + gx, oy(T * .6, .7)], [A, m + gx * .4, -5.4]];
}
// One way around the edge. w: how much wider, k: how he starts (at the line, flat across, or deep behind it), wait: a beat before he goes.
function __blEdge(x0, y0, side, m, A, T, oy, loose, w, k, wait) {
  const ex = m + side * (5.7 + w), ey = -1.6, y1 = [Math.min(y0, .6), Math.min(y0, 2.2), -.9][k];
  if (!loose) {
    const b = Math.min(A * .62, Math.max(.95, Math.hypot(ex - x0, ey - y0) / 5)), h = m + side * (5.2 + w * .5), p = [[wait, x0, y0], [wait + b * .5, x0 + (ex - x0) * .42, y0 + (y1 - y0) * .7], [wait + b, h, ey], [Math.max(wait + b + .3, T * .72), h, oy(T * .72, .4)], [Math.max(wait + b + .5, T * .88), m + side * (3.6 + w * .4), -4.4], [A, m + side * 1.4, -5.5]];
    return (t) => __blWay(p, t);
  }
  const go = Math.min(.45, A * .2), mid = [[x0, y0], y0 > 7 ? [ex + side * 1.2, 4.5 - k] : [x0 + (ex - x0) * .4, y1], [ex, ey], [m + side * (4.4 + w * .7), -4], [m + side * .6, -5.5]], cum = [0]; for (let i = 1; i < 5; i++) cum.push(cum[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
  // Even speed along the curve after the first steps.
  const line = mid.map((q, i) => [cum[i], q[0], q[1]]), way = [[0, x0, y0]]; let pt = Array.from({ length: 41 }, (_, i) => __blWay(line, cum[4] * i / 40));
  for (let n = 0; n < 10; n++) pt = pt.map((q, i) => (i && i < 40 ? [0, 1].map((j) => (pt[i - 1][j] + 2 * q[j] + pt[i + 1][j]) / 4) : q));   // round the corners
  for (let i = 1; i <= 40; i++) { const q = pt[i], v = way[i - 1]; way.push([v[0] + Math.hypot(q[0] - v[1], q[1] - v[2]), q[0], q[1]]); }
  const far = way[40][0], sp = far / (A - wait - go / 2);
  return (u) => { const t = Math.max(0, u - wait), z = Math.min(far - 1e-6, t < go ? sp * t * t / (2 * go) : sp * (t - go / 2)); let i = 0; while (way[i + 1][0] < z) i++; const a = way[i], b = way[i + 1], f = (z - a[0]) / (b[0] - a[0] || 1); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
}
// The line answers a stunt: they pass the two men off, or the guard chases the first one and leaves a hole.
function __blOl(o, t, P) {
  const F = P.fr; if (F?.in && Math.abs(o.x0 - __blM - F.is * 4.4) < .1) return -.4 * F.is * __blEase((t - .2) / .6);   // the tackle follows the end inside
  if (!F || !F.k) return 0;
  const i = Math.round((o.x0 - __blM) / 2.2) * F.s, e = (a, b) => __blEase((t - a) / (b - a)); let x = 0;   // i: 2 is the tackle on the stunt's side, 1 the guard, 0 the center
  if (F.k === "SLANT") x = .7 * e(.1, .8);
  else if (F.k === "TE") x = i === 2 ? -.5 * e(.3, .9) : i === 1 ? (F.free ? 1 * e(.15, .7) : .45 * e(.15, .6) - 1 * e(.8, 1.5)) : 0;
  else if (F.k === "ET") x = i === 2 ? (F.free ? -.9 * e(.1, .7) : -.6 * e(.1, .6) + 1.4 * e(.8, 1.5)) : i === 1 ? .7 * e(.3, .9) : 0;
  else if (F.k === "TT") x = i === 0 ? -.75 * e(.1, .7) : i === 1 ? (F.free ? .6 * e(.2, .8) : -.7 * e(.7, 1.4)) : i === -1 ? -.35 * e(.2, .8) : 0;
  else if (F.k === "LONG") x = i === 1 ? .9 * e(.15, .7) : i === 2 ? -.3 * e(.3, .9) : i === -1 ? -.7 * e(.15, .7) : i === 0 ? (F.free ? .6 * e(.4, 1.2) : -.9 * e(1.2, 1.9)) : 0;
  return x * F.s;
}
// Creeping up before the snap: he starts about a second after everyone is set.
function __blTick() {
  const G = $game, P = G.P; if (G.phase !== "pre" || !P?.fr || typeof __ruSet !== "undefined" && __ruSet) return;
  const now = performance.now(), F = P.fr, dt = Math.min(.05, (now - (F.last ?? now)) / 1000); F.last = now; F.set = (F.set ?? 0) + dt; if (F.set < .7) return;
  for (const d of P.defs) if (d.cr) { const x = d.cr[0] - d.p[0], y = d.cr[1] - d.p[1], l = Math.hypot(x, y), g = Math.min(l, 1.9 * dt); if (l < .02) continue; d.p = [d.p[0] + x / l * g, d.p[1] + y / l * g]; d.pre = [d.p[0], d.p[1]]; }
}
if (typeof requestAnimationFrame === "function") { const f = () => { if ($game.mode === "vs") __blTick(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
// ---- words
// The label on the field: only what can be seen before the snap.
function __blSeen(P) {
  const m = __blM, up = P.defs.filter((d) => d.lab !== "DL" && d.lab !== "CB" && d.pre[1] < 2.6 && Math.abs(d.pre[0] - m) < 10), deep = P.defs.filter((d) => d.lab !== "CB" && d.pre[1] >= 9.9).length, cb = P.defs.filter((d) => d.lab === "CB" && d.pre[1] <= 2.5).length;
  const mid = up.filter((d) => Math.abs(d.pre[0] - m) < 2.6).length, l = up.filter((d) => d.pre[0] < m - 2.6).length, r = up.filter((d) => d.pre[0] > m + 2.6).length, out = [];
  if (mid >= 2) out.push("blitz look"); else if (mid && P.defs.filter((d) => d.lab === "DL" && Math.abs(Math.abs(d.pre[0] - m) - 2.2) < .1).length === 2) out.push("five on the line"); else if (Math.max(l, r) >= 1) out.push(`extra man ${l > r ? "left" : "right"}`);
  if (cb === 2) out.unshift("corners tight"); else if (cb === 1) out.push("one corner tight");
  return [deep ? `${deep} safet${deep === 1 ? "y" : "ies"} deep` : "No safety deep", ...out.slice(0, 2)].join(", ");
}
function __blCount(P) { return P.defs.filter((d) => d.role.r).length - (P.rbc?.role.r && P.ck ? 1 : 0); }
function __blHow(P) { const n = __blCount(P), deep = P.defs.some((d) => (d.role.z?.[1] ?? 0) > 14); return `${__blN[n] ?? n} rushed. ${deep ? "" : "Nobody deep. "}`; }
function __blStunt(P) {
  const F = P.fr; if (!F?.free) return "";
  return { TE: "Their tackle and end crossed. Nobody picked up the end.", ET: "Their end and tackle crossed. Nobody picked up the tackle.", TT: "Their two tackles crossed. Nobody picked up the second one.", LONG: "Their end looped to the middle. Nobody picked him up." }[F.k];
}
// After a sack.
function __blSack(P, hot) {
  if (P.rr && typeof __rrHot === "function") hot = __rrHot(P);
  if (!P.fr) return ""; const F = P.fr, s = __blStunt(P); if (s) return s;
  if (P.pk.fam === "blitz") return `${__blHow(P)}${hot ? `${hot} was the quick throw.` : "Get it out before they are there."}`;
  return "";
}
// One line under the play, only when it mattered.
function __blLine(P, e, mine) {
  if (!P.fr || e.run || (mine && e.kind === "sack")) return "";   // your own sack is explained right below already
  const sack = e.kind === "sack";
  if (P.pk.fam === "blitz" && (sack || __blCount(P) >= 6 || P.pk.rush.some((r) => /^C/.test(r)))) return ` ${__blHow(P)}${P.pk.rush.some((r) => /^C/.test(r)) ? "A corner was one of them." : ""}`.trimEnd();
  return sack && __blStunt(P) ? ` ${__blStunt(P)}` : "";
}
// Handoffs: a slanting line is already on its way to the next gap when the ball is handed off.
function __blSlant(P, k, t, dt) {
  const F = P.fr; if (!F?.k || t > .5 || k.done) return;
  for (const d of P.defs) if (d.lab === "DL" && d !== k.read?.d && d.gap != null && (F.k || d === F.in || d === F.in2)) { const x = __blM + d.gap - d.p[0], y = -.35 - d.p[1]; d.p = [d.p[0] + Math.sign(x) * Math.min(Math.abs(x), 5.4 * dt), d.p[1] + Math.sign(y) * Math.min(Math.abs(y), 2.4 * dt)]; }
}
// Fewer men rush than they used to, so blocks on a run hold a little shorter: yards a run stay where they were.
function __blRunLv(P, lv) { return P.sn.bv ? [lv[0] * 1.01, lv[1] * .87] : lv; }
// A slant into the run is in the lane already and gets off his block early. A slant the other way is easy to wall off.
function __blHold(P, d) { const F = P.fr, a = P.ru?.aim; return __adShed(P, d) * (F?.k !== "SLANT" || d.lab !== "DL" || a == null ? 1 : Math.sign(a - __blM) === F.s ? .4 : 1.7); }
function __blHeld(P, d, t) { const F = P.fr; return !!F?.k && d.lab === "DL" && t < .34 && Math.abs((d.gap ?? 0) - (d.pre[0] - __blM)) > 1; }
function __blRunSay(P) {
  const F = P.fr, k = P.ru; if (F?.k !== "SLANT" || !k?.aim || Math.abs(k.aim - __blM) < 1) return "";
  return Math.sign(k.aim - __blM) === F.s ? " Their line slanted straight into it." : " Their line slanted the other way.";
}
}
export const frontsCode = (H, sack, pos) => helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$game\b/g, H).replace(/\$sack\b/g, sack).replace(/\$pos\b/g, pos);
