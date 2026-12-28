// The defense answers what you call in Player vs Computer. Pasted in by versus.mjs. Written up in ADAPT.md.
// The memory is v.ad on the saved game: l how far you lean (above 0 runs, below 0 throws), s their answer now, k plays since it last changed,
// n plays seen, id this game's own number for luck, m how they answer throwing, g what the last throws against it gained, say a new answer not shown yet, men who was on for the last snap (big, db or nobody extra).
// What they do on one snap is sn.ad: { m: "run" | "back" | "blitz" | "short", s: 1 or 2, k: how strong, big, db, lie }. No sn.ad means everything as before.
export const adapt = {
  // How often a run is called in each spot in an ordinary game. Only the surprise counts: a run on third and 1 tells them little.
  usual: { first: .38, short: .5, mid: .33, long: .24, third: [.62, .3, .12, .05], goal: .5, lead: .72, chase: .08 },
  half: { rookie: 10, pro: 7, allpro: 5, mac: 4 },              // plays until an old call counts half
  most: [-.29, .48], back: 1.35,                                // the memory never goes past these, and a call the other way counts this much more
  run: [[.25, .13], [.39, .27]], pass: [[-.17, -.09], [-.225, -.15]], // step one and two: comes on past the first number, goes off below the second
  keep: { rookie: 3, pro: 2, allpro: 2, mac: 1 },               // plays an answer stays at least
  power: { rookie: .45, pro: 1, allpro: 1.1, mac: 1.1 },
  often: { rookie: .55, pro: .85, allpro: .94, mac: .95 },      // how many snaps really show it; the others are a step milder
  blitz: { rookie: .2, pro: .38, allpro: .42, mac: .4 },        // against throwing: how often they send more men instead of sitting back
  beaten: 34,                                                   // yards on the last three throws that make them change that answer
  lie: { rookie: 0, pro: .05, allpro: .12, mac: .25 },          // the safeties show one thing and do another. The number of big men is always true
  // Weights for the coverages (all out, one deep man, two deep zone, two deep man, three deep, four deep) and for blitzes.
  cov: { run: [[1.3, 1.6, .6, .45, 1.4, .6], [1.5, 1.8, .25, .1, 1.9, .25]], back: [[.6, .75, 1.3, 1.4, .9, 1.4], [.3, .5, 1.5, 1.8, .8, 1.9]], short: [[1, 1.3, 1.5, 1.3, .8, .7], [1, 1.5, 1.8, 1.5, .6, .4]], blitz: [[1.5, 1.4, .8, .7, 1.2, .7], [2, 1.7, .6, .5, 1.4, .5]] },
  heat: { run: [[1, .9, .7, .6], [1, .5, .3, .2]], back: [[1, .7, .7, .8], [1, .35, .35, .4]], short: [[1, .8, .8, 1], [1, .7, .7, .8]], blitz: [[1, 2, 2, 1], [1, 3.2, 3.2, .8]] },   // none, shown, hidden, faked
  // How much more or less open: [short, middle, deep] by step.
  open: { run: [[.04, .08, .12], [.08, .18, .24]], back: [[0, -.11, -.15], [0, -.2, -.28]], short: [[-.1, 0, .05], [-.2, -.03, .1]], blitz: [[.16, -.03, -.09], [.32, -.05, -.18]] },
  // How tight they cover, on top of what the level has (skill in movement.mjs): man, zone, a hand on the ball, two men at a deep one. run: that much of it is left.
  tight: { back: [[.24, .24, .2, .3], [.66, .72, .68, .85]], short: [[.12, .18, .1, 0], [.26, .36, .22, 0]], run: [.7, .35], blitz: [.6, .2], near: [.06, .12], long: [[.2, .14, .2, .25], [.55, .45, .55, .6]] },   // long: with more men coming, the ones left stay on the long routes. near: sitting back, the short ones are left as they are
  react: { run: [[1.15, 1.35], [1.1, 1.25]], back: [[1, .64], [.95, .4]], short: [[.9, .8], [1.1, 1.25]], blitz: [[1.25, 1.6], [.9, .7]] },   // seconds before they go to a thrown ball, times this: short ones, long ones
  rush: { run: [.03, .08], back: [-.12, -.4], short: [0, 0], blitz: [-.25, -.75] },   // seconds more until the rush is there. With a blitz only when five or more come
  // Runs against it, by step: how fast they are, how soon they see it, how long blocks last.
  ground: { run: [{ fast: 1.01, see: .8, block: .88 }, { fast: 1.015, see: .68, block: .82 }], back: [{ fast: .99, see: 1.2, block: 1.15 }, { fast: .98, see: 1.35, block: 1.3 }], blitz: [{ fast: 1, see: 1.1, block: 1.1 }, { fast: 1, see: 1.25, block: 1.2 }] },
  huge: .7, small: { held: 1.6, late: .25 },
  says: "men", note: 3.6,                                       // "men": the note before the snap names only a change of men. "all": also what they are up to. note: seconds it stays
  bite: { run: [1.06, 1.15], back: [.85, .7], short: [1, 1], blitz: [1, 1] },
};

/* eslint-disable */
function helpers() {
const __adM = 26.65;
function __adLuck(a, n, i) { return Math.abs(Math.sin((a.id || 1) * .00131 + n * 12.9898 + i * 78.233) * 43758.5453) % 1; }
// ---- the memory
function __adUsual(s) {
  const u = __ad.usual, late = s.q >= 4 && s.clk <= 180 || s.q === 2 && s.clk <= 60;
  if (late && s.sd > 0 && s.q >= 4) return [u.lead, .3]; if (late && s.sd < 0) return [u.chase, .3];
  if (s.g <= 3) return [u.goal, .4];
  if (s.down >= 3) { const i = s.togo <= 2 ? 0 : s.togo <= 4 ? 1 : s.togo <= 6 ? 2 : 3; return [u.third[i], [.4, .7, .7, .5][i]]; }
  return [s.down === 1 ? u.first : s.togo <= 3 ? u.short : s.togo <= 7 ? u.mid : u.long, 1];
}
function __adNote(v, e, P, yds) {
  if (v.poss !== "you" || !P.sit) return; const c = __ad, a = (v.ad ??= { l: 0, s: "", k: 9, n: 0, id: (P.sn.seed || 1) % 99991 }), run = e.run && !e.scr ? 1 : 0;
  const [u, w] = __adUsual({ ...P.sit, sd: v.you - v.cpu, clk: v.clk }), x = run - u, was = a.s, lv = v.level;
  a.l += (1 - .5 ** (1 / (c.half[lv] ?? 7))) * w * (a.l && Math.sign(x) !== Math.sign(a.l) ? c.back : 1) * (x - a.l);
  a.l = Math.round(Math.min(c.most[1], Math.max(c.most[0], a.l)) * 1e4) / 1e4; a.n++; a.k = Math.min(99, a.k + 1);
  // Their answer to throwing: chosen when it starts and again on a new drive, or when it keeps getting beaten.
  const quick = v.hist.slice(-8), few = quick.length ? quick.filter((q) => q.air < 8).length / Math.max(5, quick.length) : 0;
  if (!run && /^t/.test(a.s)) a.g = [...(a.g ?? []), yds].slice(-3);
  const beat = (a.g ?? []).length > 2 && a.g.reduce((p, q) => p + q, 0) >= c.beaten, was2 = a.m;
  const choose = () => { a.g = []; const r = __adLuck(a, a.n, 1), hot = c.blitz[lv] ?? .4; a.m = few >= .9 && r > hot * .35 ? "short" : __adLuck(a, a.n, 2) < hot ? "blitz" : "back"; if (beat && a.m === was2) a.m = few >= .9 ? "short" : was2 === "blitz" ? "back" : "blitz"; };
  // The step they are on. One step at a time, and it stays a few plays.
  let s = a.s; const on = (p, i, d) => d * a.l >= d * p[i][0], off = (p, i, d) => d * a.l < d * p[i][1];
  if (a.k >= (c.keep[lv] ?? 2)) {
    if (s === "") s = on(c.run, 0, 1) ? "r1" : on(c.pass, 0, -1) ? "t1" : "";
    else { const d = s[0] === "r" ? 1 : -1, p = d > 0 ? c.run : c.pass; s = off(p, 0, d) ? "" : s[1] === "1" ? (on(p, 1, d) ? s[0] + "2" : s) : off(p, 1, d) ? s[0] + "1" : s; }
  }
  if (s[0] === "t" && (was[0] !== "t" || v.drv.n === 0 && a.k > 2 || beat || a.m === "back" && few >= .95)) choose();
  if (s !== was) a.k = 0;
  if (s !== was || s[0] === "t" && a.m !== was2) a.say = 1; a.s = s;
}
// ---- one snap
// What they do now, settled by the memory and the spot alone, so the odds you are shown and the snap you get always agree.
function __adNow(v, sit, fm) {
  const c = __ad, a = v?.ad; if (!a?.s || v.poss !== "you" || fm === "empty" && a.s[0] === "r") return null;
  let s = +a.s[1]; const m = a.s[0] === "r" ? "run" : a.m ?? "back", lv = v.level;
  if (!a.say && __adLuck(a, a.n, 3) > (c.often[lv] ?? .8)) s--;
  // The down comes first: nobody loads up on third and long, or sits back on third and 1 or at the goal line.
  const late = sit.q === 4 && sit.clk <= 180;
  if (m === "run" && (sit.down >= 3 && sit.togo >= 7 || late && sit.sd < 0)) s -= sit.togo >= 10 || late ? 2 : 1;
  if ((m === "back" || m === "short") && (sit.g <= 5 || sit.down >= 3 && sit.togo <= 2)) s = 0;
  return s > 0 ? { m, s, k: c.power[lv] ?? 1, ...(__adLuck(a, a.n, 4) < (c.lie[lv] ?? 0) ? { lie: 1 } : {}) } : null;
}
function __adMix(p, w, k) { const x = p.map((q, i) => q * Math.pow(w[i], Math.min(1, k))), n = x.reduce((a, b) => a + b, 0); return n ? x.map((q) => q / n) : p; }
function __adCov(v, sit, fm, p) { const a = __adNow(v, sit, fm); return a ? __adMix(p, __ad.cov[a.m][a.s - 1], a.k) : p; }
function __adHeat(v, sit, fm, cov, p) { const a = __adNow(v, sit, fm); return a ? __adMix(p, __ad.heat[a.m][a.s - 1], a.k) : p; }
// Macdonald's own calls, leaned the same way.
function __adCalls(v, sit, w, calls) {
  const a = __adNow(v, sit); if (!a) return w; const o = __ad.cov[a.m][a.s - 1], f = __ad.heat[a.m][a.s - 1], at = ["c0", "c1", "c2", "c2m", "c3", "c4"];
  for (const k in w) { const c = calls[k]; w[k] *= o[at.indexOf(c.cov)] * (c.fam === "blitz" ? (f[1] + f[2]) / 2 : c.fam === "sim" ? f[3] : 1); }
  return w;
}
// The finished snap gets its marks here. Who comes on depends on the call: nobody is taken off who has a job in the blitz.
function __adOn(v, sn, call) {
  const a = __adNow(v, sn.sit, sn.fm); if (!a) return sn;
  const plain = !call || (call.fam ?? "base") === "base" && !call.look && !call.front && call.cv !== "t2n", none = sn.pz === "none" && !sn.bz, two = /^c(1|2|3|4)$/.test(sn.cov);
  const cb = sn.st?.d?.k === "corner" && typeof __stCorner === "function" && __stCorner(sn) === "H", lb = sn.st?.d?.k === "lb";
  const three = typeof __scgSetOf === "function" && __scgSetOf(__pbT.book[sn.ck]?.f) === "big";   // three tight ends: groups.mjs decides who comes on
  if (a.m === "run") {
    if (a.s === 2 && !three && plain && none && two && !cb && sn.fm !== "empty") { a.big = 1; delete sn.lk; delete sn.stu; }
    if (!a.lie) { if (sn.rt && plain) delete sn.dc; delete sn.rt; delete sn.lr; sn.disg = false; if (sn.lk === "corner") delete sn.lk; }
  } else if (a.m === "back") {
    if (a.s === 2 && !three && plain && none && two && !lb) a.db = 1;
    if (/^(edge|bear|creep|corner)$/.test(sn.lk ?? "")) delete sn.lk;
  }
  if (a.m === "blitz" || a.m === "back") sn.cb = 1;   // corners off the ball
  if (a.m === "run" || a.m === "short") delete sn.cb;
  sn.ad = a; return sn;
}
// ---- the men. z is the game's own way of placing them; everything here is drawn up before the play is mirrored.
function __adMen(z, e, cov, shell, press, R, g, pack, max, cv, rt, hv) {
  const a = e.ad; if (!a) return z(cov, shell, press, R, g, pack, max, cv, rt, hv);
  const run = a.m === "run", L = z(cov, shell, press, R, g, pack, max, cv, rt, hv), D = Object.fromEntries(L.map((d) => [d.id, d])), M = __adM, u = g + 8.6, k = Math.min(1, a.k), V = Math.sign(R.H.x - M) || -1, S = Math.sign(R.Y.x - M) || 1;
  const put = (d, x, y) => { d.pre = [Math.min(51.3, Math.max(2, x)), Math.min(u, y)]; }, job = (d, x, y, zl) => { d.role = { z: [M + x, Math.min(u, y)], zl }; }, far = (d) => (d.role.z?.[1] ?? 0) > 14, up = (d) => d.pre[1] < 2.7, step = (d, y) => { if (!d.role.r || !up(d)) if (!up(d)) put(d, d.pre[0], d.pre[1] + (y - d.pre[1]) * k); };
  const { CL, CR, NB, SS, FS, W } = D, B = D.M;
  if (a.big) {
    // The extra lineman takes the nickel back's place on the field, at the end of the line. The others split up the nickel back's man or area.
    const rob = () => job(B, 0, 9.5, "Robber");
    if (cov === "c1") { SS.role = { m: "H" }; job(FS, 0, 22, "Deep middle"); if (max) rob(); else B.role = { m: "Y" }; job(W, -3 * V, 7, "Hook"); put(SS, R.H.x - V * .9, 5); }
    if (cov === "c3") { job(FS, 0, 22, "Deep third"); job(SS, S * 14.65, 7, "Curl-flat"); job(B, S * 1.5, 9, "Hook"); job(W, -S * 13, 7, "Curl-flat"); if (far(CL) === false) job(CL, -18.65, 20, "Deep third"); if (far(CR) === false) job(CR, 18.65, 20, "Deep third"); }
    if (cov === "c2") { job(B, V * 6, 9, "Hook"); job(W, -V * 6, 9, "Hook"); }
    if (cov === "c4") { job(B, V * 9, 7, "Curl-flat"); job(W, -V * 9, 7, "Curl-flat"); }
    NB.lab = "DL"; NB.xl = 1; NB.role = { r: 1 }; delete NB.eyes;
    // He stands at the end, on the tight end's side, where you can see him.
    const y = Math.abs(R.Y.x - M); put(NB, M + S * (y < 8 ? Math.max(7.2, y + 1.9) : 7.2), .9); [-6.5, -3.1, 0, 3.1].forEach((x, i) => { const d = D["D" + (S > 0 ? i : 3 - i)]; d.pre = [M + x * S, .9]; d.role = { r: 1 }; });
  }
  if (run) {
    const s = a.s === 2 ? 3.7 : 4.2; for (const d of [B, W]) step(d, s);
    if (!up(W) && Math.abs(W.pre[0] - M) > 4 && !W.role.m) put(W, M + Math.sign(W.pre[0] - M) * 4, W.pre[1]);
    if (!a.lie) {
      // One safety comes down beside the line, the other stands alone in the middle. With two deep both only creep up.
      const low = [SS, FS].filter((d) => !d.role.r && !far(d)), deep = [SS, FS].filter((d) => far(d));
      if (deep.length === 2) { put(SS, SS.pre[0], SS.pre[1] + (9.5 - SS.pre[1]) * k); put(FS, FS.pre[0], FS.pre[1] + (12 - FS.pre[1]) * k); }
      else {
        for (const d of deep) put(d, M, 15 - 2.2 * k);
        const near = Math.abs(R.Y.x - M) < 8 ? Math.abs(R.Y.x - M) + .9 : 7.4;
        low.forEach((d, i) => { const him = d.role.m && R[d.role.m]; if (him && Math.abs(him.x - M) > 9) put(d, him.x + Math.sign(M - him.x) * .9, 5.4 - .4 * k); else put(d, M + (him ? Math.sign(him.x - M) : i || low[0].role.z && low[0].role.z[0] < M - 6 ? -S : S) * near, 8 - 2.8 * k); });
      }
    }
    for (const d of [CL, CR]) if (!d.role.r) put(d, d.pre[0], d.role.m ? 1.4 : Math.min(d.pre[1], 6.5 - 1.6 * k));
  }
  if (a.m === "back") {
    if (!a.lie) { for (const d of [SS, FS]) if (d.pre[1] > 9) put(d, d.pre[0], d.pre[1] + (.6 + .8 * a.s) * k); for (const d of [B, W]) step(d, 5.9); }
    else { for (const d of [B, W]) step(d, 4.2); if (!SS.role.r) put(SS, SS.pre[0] + (M + S * 9 - SS.pre[0]) * .7, 8.5); }
    if (!NB.role.r) step(NB, 5.3);
    if (a.db && !W.role.r && !W.role.m) { W.lab = "S"; W.db = 1; const s = W.role.z && Math.abs(W.role.z[0] - M) > 4 ? Math.sign(W.role.z[0] - M) : V; put(W, M + s * 9.4, 6.3); }
    for (const d of [CL, CR]) if (!d.role.r && !d.role.m) put(d, d.pre[0], Math.max(d.pre[1], 7));
  }
  if (a.m === "short") {
    for (const d of [CL, CR]) if (!d.role.r) put(d, d.pre[0], d.role.m ? 1.4 : 4); if (!NB.role.r) step(NB, 3.6); for (const d of [B, W]) step(d, 4.4);
  }
  if (a.m === "blitz") {
    for (const d of [B, W]) step(d, d.role.r ? 3.4 : 5.4); for (const d of [CL, CR]) if (!d.role.r && !up(d)) put(d, d.pre[0], d.role.m ? 6.2 : 7.4);
  }
  // Nobody stands on top of anybody.
  const men = L.filter((d) => d.lab !== "DL"); for (let n = 0; n < 6; n++) for (const d of [SS, W, FS, B, NB]) if (d.lab !== "DL") for (const o of men) if (o !== d) { const x = d.pre[0] - o.pre[0], y = d.pre[1] - o.pre[1], l = Math.hypot(x, y); if (l < 2) put(d, d.pre[0] + (Math.sign(x) || Math.sign(d.pre[0] - M) || 1) * .5, d.pre[1] + (Math.abs(x) < .6 ? .5 : 0)); }
  for (const d of [SS, FS, B, W]) if (d) d.adOn = 1;
  return L;
}
// A man who has come up, or dropped back, does not lean the other way before the snap.
function __adHold(e, defs) { if (e.ad && !e.ad.lie) for (const d of defs) if (d.adOn && d.hold) d.hold = null; }
// ---- the man who comes on
// The one who was not on the field last time runs in from the nearer sideline. A snap pressed meanwhile waits for him, and he hurries.
let __adLast = null, __adBeat = 0;
if (typeof requestAnimationFrame === "function") { const f = () => { if (++__adBeat < 3) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function __adWalk() {
  const G = $game, P = G.P, a = P?.sn?.ad, now = { NB: a?.big ? 1 : 0, W: a?.db ? 1 : 0 }, was = __adLast; __adLast = now;
  if (!was || __adBeat < 3) return;
  const men = P.defs.filter((d) => d.id in now && now[d.id] !== was[d.id]); if (!men.length) return;
  const set = men.map((d) => { const to = [d.pre[0], d.pre[1]], s = Math.sign(to[0] - __adM) || (P.sn.mir ? 1 : -1), from = [__adM + s * 26.4, Math.min(13, to[1] + 9)]; d.p = from.slice(); d.adIn = 1; return [d, from, to, 0]; }), me = { P, set, then: null };
  __ruSet = me; let last = performance.now();
  const go = () => {
    if (__ruSet !== me || G.P !== P || !["pre", "intro", "motion"].includes(G.phase)) { if (__ruSet === me) __ruSet = null; for (const [d] of set) d.adIn = 0; return; }
    const t = performance.now(), dt = Math.min(.05, Math.max(0, t - last) / 1000); last = t; let left = 0;
    for (const m of set) {
      const [d, , to] = m, x = to[0] - d.p[0], y = to[1] - d.p[1], l = Math.hypot(x, y); if (l < .02) { d.p = [to[0], to[1]]; continue; }
      left = 1; m[3] = Math.min(me.then ? 14 : 8.6, m[3] + (me.then ? 34 : 16) * dt, 1.2 + l * (me.then ? 6 : 3.2)); const g = Math.min(l, m[3] * dt); d.p = [d.p[0] + x / l * g, d.p[1] + y / l * g];
    }
    if (left) return void requestAnimationFrame(go);
    for (const [d] of set) d.adIn = 0; __ruSet = null; me.then && me.then();
  };
  requestAnimationFrame(go);
}
// ---- throwing against it
function __adOpen(e, r, g) {
  const a = e.ad; if (!a || r.blk || g.hot === r.id) return; const o = __ad.open[a.m][a.s - 1], i = r.depth < 9 ? 0 : r.depth < 15 ? 1 : 2, late = r.a <= .25 && o[i] > 0;
  if (!late) r.a = Math.max(.05, Math.min(1, r.a + o[i] * a.k));
}
function __adSkill(base, r) {
  const P = $game.P, a = P?.sn?.ad; if (!a) return base; const far = a.m === "blitz" && r && r.depth >= 12 ? 1 : a.m === "back" && r && r.depth < 9 ? 2 : 0; if (P.adSk?.[far]) return P.adSk[far].k;
  const y = __ad.tight[far === 1 ? "long" : far ? "near" : a.m][a.s - 1], x = far === 2 ? [y, y, y, 0] : y;
  let k = base; const m = __mv.man;
  if (Array.isArray(x)) { const b = base ?? { close: 0, zone: 0, a: m.a, pull: m.pull, top: m.top, lay: 0, reach: 1.7, two: 0 }, add = (n, i, most) => Math.min(most, b[n] + x[i] * a.k); k = { ...b, close: add("close", 0, .92), zone: add("zone", 1, .9), lay: add("lay", 2, .86), two: add("two", 3, .9) }; }
  else if (base) k = { ...base, close: base.close * x, zone: base.zone * x, lay: base.lay * x, two: base.two * x };
  (P.adSk ??= [])[far] = { k }; return k;
}
function __adReact(P, to) { const a = P.sn?.ad; return a ? 1 + (__ad.react[a.m][to[1] < 11 ? 0 : 1][a.s - 1] - 1) * Math.min(1, a.k) : 1; }
function __adDone(P) { const a = P.sn?.ad; if (a && P.clockT && (a.m !== "blitz" || P.defs.filter((d) => d.role.r).length > 4)) P.clockT = Math.max(1.5, P.clockT + __ad.rush[a.m][a.s - 1] * Math.min(1, a.k)); }
function __adBite(sn) { const a = sn.ad; return a ? 1 + (__ad.bite[a.m][a.s - 1] - 1) * Math.min(1, a.k) : 1; }
// ---- running against it
// Men who expect a run come up sooner and get off their blocks sooner. Men who sit back for the pass need longer to see it.
function __adRun(P, k) {
  const a = P.sn.ad, c = a && __ad.ground[a.m]?.[a.s - 1]; if (!c) return; const p = (x) => 1 + (x - 1) * a.k;
  k.lv = [k.lv[0] * p(c.fast), k.lv[1] * p(c.block)];
  for (const [d, m] of k.st) { m.sp *= p(c.fast); if (m.lab !== "DL") { m.wait *= p(c.see); if (m.base) m.base *= p(c.see); if (d.db) m.wait += __ad.small.late; } }
}
// The extra big man is hard to hold. A small man in a linebacker's place is easy to hold.
function __adShed(P, d) { return d.xl ? __ad.huge : d.db ? __ad.small.held : 1; }
// ---- words
// A small quiet note before the snap, only for a change you could see with your own eyes: who is on the field (__ad.says "men").
// It takes the place of the coverage note for a few seconds, then gives it back. "all" also names what they are up to, once per change.
let __adMsg = null;
function __adSays(v, sn) {
  __adMsg = null; const a = v?.ad; if (!a || v.poss !== "you") return; const n = sn?.ad, men = n?.big ? "big" : n?.db ? "db" : ""; let t = "";
  if (men !== (a.men ?? "")) t = { big: "Extra lineman in", db: "Extra defensive back in", "": "Back to their usual men" }[men];
  a.men = men;
  if (a.say && (n || !a.s)) { a.say = 0; if (__ad.says === "all") t ||= !a.s ? "" : { run: "They are loading up for the run", back: "They are dropping back for the pass", short: "They are sitting on short throws", blitz: "They are sending more men" }[n.m]; }
  if (!t) return; const me = __adMsg = { t, base: $game.chip, till: performance.now() + __ad.note * 1000 };
  setTimeout(() => { if (__adMsg === me) { __adMsg = null; $draw(); } }, __ad.note * 1000); $draw();
}
function __adShow(c) { const G = $game, m = __adMsg; return m && G.mode === "vs" && c === m.base && performance.now() < m.till && ["pre", "intro", "motion"].includes(G.phase) ? m.t : ""; }
// The labels leave room for the longer of the two, so they do not move when the note goes.
function __adWide(c) { const t = __adShow(c); return t.length > c.length ? t : c; }
// One short line after the play, only when it mattered.
function __adLine(P, e, yds) {
  const a = P.sn?.ad; if (!a) return ""; const got = e.kind === "comp" || e.kind === "check";
  if (e.run && !e.scr) return a.m === "run" && yds <= 3 ? (a.big ? " The extra big lineman was there for the run." : " They were loaded up for the run.") : a.m === "back" && yds >= 6 ? (a.db ? " They had taken a linebacker off." : " They were back, playing the pass.") : a.m === "blitz" && yds >= 10 ? " You ran right past the blitz." : "";
  if (a.m === "run" && got && yds >= 12) return " They were up close for the run, so there was room behind them.";
  if (a.m === "blitz" && got && yds >= 6 && P.pk.fam === "blitz") return " You got it out before the blitz was there.";
  if (a.m === "back" && !got && P.recs[e.ri]?.depth >= 12) return " They were sitting back on it.";
  if (a.m === "short" && !got && P.recs[e.ri]?.depth < 9) return " They were waiting for the short throw.";
  return "";
}
}
export const adaptCss = "#root .screen .chip.adn{opacity:.82;font-weight:400;animation:adn 3.6s linear}@keyframes adn{0%{opacity:0}8%,82%{opacity:.82}100%{opacity:0}}";
export const adaptCode = (H, draw) => `var __ad=${JSON.stringify(adapt)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$game\b/g, () => H).replace(/\$draw\b/g, () => draw)}\n`;
