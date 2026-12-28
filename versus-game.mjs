// The Player vs Computer game itself. versus() is copied whole into the page, so it must not use anything outside itself
// except G, which holds the parts of QB Dimes it needs (see versus.mjs).

export function versus(G) {
  const KEY = "qbd-vs:v1", { h } = G;
  // diff: the game's own difficulty row. xt: extra seconds in the pocket. hk: share of the wind-up a receiver stays open for.
  // hr: how fast zone defenders react to a wind-up. disg: how often the defense lies. read: how often the computer passer finds the best man.
  const levels = {
    rookie: { n: "Rookie", t: "Simple looks and lots of time.", diff: 2, xt: .9, hk: 1, hr: .25, disg: .1, read: .34, mix: [.45, .33, .22] },
    pro: { n: "Pro", t: "The daily game’s difficulty.", diff: 4, xt: .5, hk: 1, hr: .15, disg: .5, read: .41, mix: [.5, .32, .18] },
    allpro: { n: "All-Pro", t: "Tighter windows, more disguise.", diff: 5, xt: .45, hk: 1, hr: .12, disg: .7, read: .47, mix: [.53, .32, .15] },
    mac: { n: "Mike Macdonald", t: "Every play looks the same until the snap, then it changes.", diff: 6, xt: .4, hk: 1, hr: .1, disg: 1, read: .53, mix: [.57, .33, .1] },
  };
  // What you can call when the computer has the ball.
  const myCalls = {
    two: { n: "Two deep", t: "Takes away long throws, gives up short ones", ids: { cloud2: 3, tampa: 2, six: 3, quarters: 2 }, mix: [.66, .28, .06] },
    one: { n: "One deep", t: "Balanced", ids: { spin: 3, spinWeak: 2, mugSim: 1 }, mix: [.5, .34, .16] },
    man: { n: "Man", t: "Tight on everyone, weak to crossing routes", ids: { robber: 3, man2: 2 }, mix: [.48, .36, .16] },
    blitz: { n: "Blitz", t: "Less time to throw, fewer men in coverage", ids: { nick3: 3, dogm: 3, fire: 2, dbl: 1 }, mix: [.5, .3, .2] },
  };
  const D = G.defense, rnd = Math.random;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const pick = (w) => { const e = Object.entries(w); let x = rnd() * e.reduce((a, b) => a + b[1], 0); for (const [k, v] of e) if (v > 0 && (x -= v) <= 0) return k; return e.find((q) => q[1] > 0)[0]; };
  const pickOf = (list, w) => list[+pick(Object.fromEntries(w.map((v, i) => [i, v])))];
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const spotOf = (g) => (g === 50 ? "midfield" : g > 50 ? `own ${100 - g}` : `opp ${g}`);
  const nth = (n) => ["", "1st", "2nd", "3rd", "4th"][n];
  const other = (p) => (p === "you" ? "cpu" : "you");
  const who = (p) => (p === "you" ? "You" : "Computer");

  let set = { level: "pro", len: 240, weather: true, def: true, star: { on: 1, o: "deep", d: "corner" } }, v = null, made = null, timer = 0;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (s.set) { set = { ...set, ...s.set }; if (!Object.hasOwn(levels, set.level)) set.level = "pro"; if (![120, 240].includes(set.len)) set.len = 240; const x = set.star; if (!x || typeof x.o !== "string" || typeof x.d !== "string") set.star = { on: 1, o: "deep", d: "corner" }; }
    const q = s.game;
    if (q && Object.hasOwn(levels, q.level) && q.stage !== "over" && [q.q, q.clk, q.len, q.you, q.cpu, q.d?.g, q.d?.down, q.d?.togo].every(Number.isFinite) && ["you", "cpu"].includes(q.poss)
      && [q.used, q.calls, q.hist, q.log].every(Array.isArray) && q.st?.you && q.st?.cpu && q.drv && (q.q <= 4 || q.ot)) v = q;
  } catch {}
  // Stars (stars.mjs). Read late: that part of the page is loaded after this one.
  const hasStars = () => typeof __stSnap === "function";
  function starsReady() {
    const x = set.star; if (!Object.hasOwn(__stT.off, x.o)) x.o = "deep"; if (!Object.hasOwn(__stT.def, x.d)) x.d = "corner";
    if (!__stGood({ you: __stMine(x.o, x.d), cpu: set.them })) set.them = __stDraw();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ set, game: v })); } catch {} };

  // ---- weather: snow by date, snow and rain by field style, and the wind and rain that slow the ball
  const snow = G.today.snow;
  function weather(on, quiet) {
    set.weather = !!on;
    G.setWeather(!on);
    G.today.snow = on ? snow : false;
    for (const s of G.skies) { if (!("wx0" in s)) s.wx0 = s.wx; s.wx = on ? s.wx0 : undefined; }
    if (!quiet) { save(); G.render(); }
  }

  // ---- drawing up a play
  const COV = ["c0", "c1", "c2", "c2m", "c3", "c4"], PZ = ["none", "show", "late", "sim"];
  const defSit = () => { const d = v.d; return { q: Math.min(v.q, 4), clk: Math.max(1, Math.round(v.clk)), down: d.down, togo: Math.min(d.togo, d.g), g: d.g, sd: v[v.poss] - v[other(v.poss)], hs: 0 }; };
  function situation() { const s = defSit(); s.hs = s.q === 2 || s.q === 4 ? s.clk : s.clk + 4 * v.len; return s; }
  // Macdonald's own odds, so the "their coverage here" card tells the truth about him.
  function macOdds(w) {
    const pr = COV.map(() => 0), pm = [0, 0, 0, 0]; let all = 0;
    for (const [k, x] of Object.entries(w)) { const c = D.calls[k]; all += x; pr[COV.indexOf(c.cov)] += x; pm[c.fam === "blitz" ? 1 : c.fam === "sim" ? 3 : 0] += x; }
    return [pr.map((x) => x / all), pm.map((x) => x / all)];
  }
  // Plays from passbook.mjs. Kept out of the site's own lists, so the daily five never sees them.
  const extra = { plays: [], red: [], heavy: [], big: [], empty: [], fix: {} };
  // Which plays go with the men on the field. Two tight ends use only our own list.
  const swap = (list) => list.map((k) => (k in extra.fix ? extra.fix[k] : k)).filter(Boolean), slow = (k) => !G.book[k].r.some((r) => /^(hitch|slant|stick|hook|flat|out|in5|shallow6?|drag|whip|snagsit)$/.test(r));
  const pool = (sit, fm, set) => {
    const red = sit.g <= 20, mine = extra.red, ok = (k) => !(G.book[k].only < sit.g);
    let l = fm === "heavy" ? (set === "big" ? extra.big : extra.heavy).filter((k) => !red || mine.includes(k)) : fm === "empty" ? [...swap(red ? G.redPlays.filter((k) => "DS".includes(G.book[k].f)) : G.fits.empty), ...extra.empty.filter((k) => !red || mine.includes(k))].filter((k) => !slow(k) && !G.book[k].pa && G.book[k].r[2] !== "flat") : [...swap(red ? G.redPlays : G.plays), ...extra.plays.filter((k) => !red || mine.includes(k))];
    if (set === "back" || set === "eleven") l = l.filter((k) => (__scgSetOf(G.book[k].f) === "back") === (set === "back"));
    const seen = new Set(); return l.filter((k) => { const s = G.book[k].r.join() + (fm === "eleven" || set === "big" ? G.book[k].f : ""); return ok(k) && !seen.has(s) && seen.add(s); });
  };
  extra.pool = pool; extra.plan = __pbPlan;
  const again = (k) => (v?.poss === "you" ? (v.pl ?? []).filter((x) => x === k).length : 0);
  const defOdds = (sit, fm) => { const w = __adCov(v, sit, fm, G.covOdds(sit, fm)); return v.stars && hasStars() ? __stCalls(w, { o: v.stars[v.poss]?.o }) : w; };
  const pzOf = (sit, cov, fm) => __adHeat(v, sit, fm, cov, G.pzOdds(sit, cov, fm));   // what your last calls bring on: adapt.mjs
  const pmOf = (sit, npr, fm) => { const s = [0, 0, 0, 0]; COV.forEach((c, i) => pzOf(sit, c, fm).forEach((x, j) => (s[j] += x * npr[i]))); return s; };
  // One attempt at a snap. o: { sit, call (a Macdonald call), pr, pm, ck, fm, mir }
  function sketch(o) {
    const { sit } = o, L = levels[v.level], set = o.ck || o.fm ? null : o.plan?.set ?? __pbSet(sit, !!o.call), fm = o.fm ?? (set === "back" ? "eleven" : set === "big" ? "heavy" : set);
    const npr = defOdds(sit, fm), c = o.call && D.calls[o.call], held = !c && fm !== "empty" && o.roll?.d, cov = c ? c.cov : o.cov ?? (held ? held[0] : COV[+pick(npr)]);
    const pz = c ? (c.fam === "sim" ? "sim" : c.fam === "blitz" ? "show" : "none") : o.pz ?? (held ? held[1] : PZ[+pick(pzOf(sit, cov, fm))]);
    if (o.roll && !c && fm !== "empty") o.roll.d ??= [cov, pz];   // so is what they play. Otherwise quick plays would draw the blitzes, and a fake would tell you nobody is coming.
    let list = o.ck ? [o.ck] : pool(sit, fm, set);
    if (!o.ck) {
      if (o.plan) { const l = list.filter((k) => !!G.book[k].scr === o.plan.scr); if (l.length) list = l; }
      list = __pbNew(list, v).filter((k) => !(sit.g < 14 && G.book[k].deep) && !(k === "verts" && (cov !== "c2" || sit.down === 4)));
      if (sit.g > 20) { const ok = list.filter((k) => __pbFam(k) === "quick" || (G.works[k]?.[cov] ?? .3) >= .05); if (ok.length) list = ok; }
    }
    const ck = pickOf(list, __pbOdds(list, sit, v, set)), pr = o.pr ?? npr, seed = Math.floor(rnd() * 1e9), st = o.st ?? (v.stars && hasStars() ? __stSnap(v, { seed, fm, cov, two: __scgSetOf(G.book[ck].f) }, G.book[ck].r) : undefined);
    const bf = o.bf !== undefined ? o.bf : typeof __bfRoll === "function" ? __bfFit(G.book[ck], __bfRoll(sit, fm, G.book[ck].f, o.roll?.[0] ?? rnd())) : null;   // where the passer and the back line up (runbook.mjs)
    const flags = (l, n) => G.flags(l.map((x) => __adOn(v, x, c)), n);   // adapt.mjs: what they do about your last calls
    return flags([{
      i: 0, fm, ...(bf ? { bf } : {}), sit: { ...sit }, cov, pr, pz: cov === "c0" && pz === "sim" && !c ? "show" : pz, force: pz !== "none" ? 1 : 0, pm: o.pm ?? pmOf(sit, npr, fm), ck,
      diff: L.diff, disg: c && (c.rot || !c.g || v.level === "mac") ? !!c.rot : rnd() < L.disg, mir: o.mir ?? rnd() < .5, seed, ...(st ? { st } : {}), v: 8, xt: L.xt, fc: 1, sq: 1, sh: 1, vy: 1, cr: 1, rz: 1, bt: 1,
      hz: 1, hk: L.hk, hr: L.hr, ...(typeof __wrSnap === "function" ? { wr: __wrSnap(v) } : {}), ...(G.book[ck].scr ? { relax: 1 } : {}), sk: again(ck), ...(o.ex ?? D.fronts.extras(sit, v.level, rnd, pz, cov)),
      ...(c ? { dc: o.call, ...(c.cv ? { cv: c.cv } : {}), ...(c.press ? { bz: o.call } : {}), ...(c.rot ? { rt: o.call, lr: .45 + rnd() * .2 } : {}) } : {}),
      ...(["c0", "c1", "c2m"].includes(cov) && rnd() < (c && !c.g ? .7 : .4) ? { cb: 1 } : {}),
    }], 1e3)[0];
  }
  // How far downfield the open man should be: short, medium or long, in the share real games throw them.
  const BANDS = [[0, 8], [9, 17], [18, 99]];
  function band(sit, mix) { const w = BANDS.map((b, i) => (b[1] < Math.min(sit.togo, 20) * .7 && sit.down >= 3 ? 0 : b[0] > sit.g + 4 ? 0 : mix[i])); return BANDS[w.some((x) => x > 0) ? +pick({ ...w }) : 2]; }
  // 0 is a clean play, 1 has small flaws, 2 is only playable, null is no good.
  function grade(sn, want) {
    const P = G.build(sn);
    if (!P.ok) return null; if (G.book[sn.ck].ro) return __scoRun(P) && __scoMan(P) ? 1 : null;
    const b = P.recs.find((r) => r.g === "B");
    if (want && !G.book[sn.ck].scr && (b.depth < want[0] || b.depth > want[1])) return null;
    if (G.sackAt(P) - b.ideal - b.hw < .19 || b.ideal - b.hw < .45) return null;   // the wind-up has to fit
    if (sn.bf && __bfDrop(P)?.[2] > b.ideal - b.hw + .02) return null;   // so does the drop
    if (G.book[sn.ck].scr) return 1;   // a screen is short on purpose
    const bad = G.check(sn);
    // A star can be the right throw with a man on him, so for him the site's "he must be wide open" checks do not count.
    if (b.star && b.a < .6 && P.st) { const x = bad.filter((q) => !/^(best|crowded|gap)/.test(q)); return !x.length ? 0 : x.some((q) => /^(lands|waits|gain|trap)/.test(q)) ? 2 : 1; }
    return !bad.length ? 0 : bad.some((x) => /^(best|crowded|lands|waits|gain|trap)/.test(x)) ? 2 : 1;
  }
  // Tries for `ms`, in one go. `best` carries over so it can be called again to keep looking.
  function draw(o, ms, best = { q: 9 }) {
    const start = performance.now(), end = start + ms;
    best.roll ??= [rnd(), rnd()];   // where they line up is settled first, then a play is found that fits. Otherwise the quick plays would push most snaps back into the shotgun.
    do {
      if (best.n && best.n % 30 === 0) best.roll.d = undefined;   // nothing fits what they play: let them play something else
      const sn = sketch((best.n || 0) < 60 && (ms < 50 || performance.now() < start + ms * .7) ? { ...o, roll: best.roll } : o); let q = null;
      try { q = grade(sn, o.want); } catch { continue; }
      best.n = (best.n || 0) + 1; best.any = sn;
      if (q != null && q < best.q) { best.q = q; best.sn = sn; }
    } while (best.q > 1 && performance.now() < end);
    return best;
  }
  // ---- changing the play at the line. The defense keeps its call; only your play changes.
  let aud = null;
  const fits = (k) => { const w = G.works[k] ?? {}, n = { c0: "Cover 0", c1: "Cover 1", c2: "Cover 2", c2m: "2-Man", c3: "Cover 3", c4: "Quarters" }; return Object.keys(n).filter((c) => w[c] >= .2).sort((a, b) => w[b] - w[a]).slice(0, 2).map((c) => n[c]); };
  const kind = (k) => (G.book[k].ro ? "run3" : typeof __pbKind === "function" ? __pbKind(k) : "quick"), GROUPS = { quick: "Quick", deep: "Deep", screen: "Screen", run: "Run", run2: "Wide", run3: "Option", run4: "Big" };
  // The Run tab shows what runs.mjs offers: __vs.runList() gives { id, s, n, t, art }, best first, and __vs.runPick(id, s) chooses the one you hand off on.
  const runBook = (g = "run") => { try { return __vs.runList && h.P && (h.P.look !== "empty" || g === "run4") ? g === "run4" ? __scgBigList(h.snaps[h.i], G).slice(0, 5) : g === "run3" ? __scoList(h.snaps[h.i], G).slice(0, 5) : __vs.runList(g === "run2").slice(0, 5) : []; } catch { return []; } };
  const groups = () => Object.entries(GROUPS).filter(([k]) => !/^run/.test(k) || runBook(k).length).map(([k, n]) => ({ k, n }));
  // One group of the menu, up to five plays that suit the down. The play you have comes first in its own group.
  function audibles(group) {
    const sn = h.snaps[h.i];
    if (!aud || !Object.values(aud.by).flat().includes(sn) && aud.sn !== sn) aud = { sn, by: {}, all: [], g: null };
    if (aud.sn !== sn) aud.runs = null; aud.sn = sn; const g = (aud.g = group ?? aud.g ?? kind(sn.ck)); if (/^run/.test(g)) { const now = __vs.runNow?.(); return ((aud.runs ??= {})[g] ??= runBook(g)).map((x) => ({ ck: x.ck ?? "run" + x.id + x.s, n: x.n, t: x.t, art: x.art, run: !x.sn || !!x.run, on: x.sn && !x.run ? x.sn.ck === sn.ck && !sn.rc : !!sn.rc && now?.id === (x.run ?? x).id && now.s === (x.run ?? x).s && (!x.big || G.book[x.sn.ck].f === G.book[sn.ck].f), have: x.sn && !x.run && x.sn.ck === sn.ck })); }
    if (!aud.by[g]) {
      const fm = sn.fm ?? "eleven", at = sn.sit.g, form = G.book[sn.ck].f, list = kind(sn.ck) === g ? [sn] : [], names = new Set([G.book[sn.ck].n]), end = performance.now() + 200, recent = v.used.slice(-8);
      const all = pool(sn.sit, fm, __scgSetOf(form) ?? fm).filter((k) => k !== sn.ck && kind(k) === g && !(at < 14 && G.book[k].deep)).map((k) => [k, rnd() ** (1 / (typeof __pbFit === "function" ? __pbFit(k, sn.sit) : 1)) + (G.book[k].f === form ? .2 : 0) - (recent.includes(k) ? .8 : 0)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      const spare = [];
      // Usually once through; a group must never open empty, so then again with other luck.
      for (let n = 0; n < 15 && (!n || !list.length && !spare.length); n++) for (const k of all) {
        if (list.length >= 5 || (list.length || spare.length) && performance.now() > end) break;
        if (names.has(G.book[k].n)) continue;
        try { const c = G.flags([{ ...sn, ck: k, ...(n ? { seed: Math.floor(rnd() * 1e9) } : {}) }], 1e3)[0]; c.relax = G.book[k].scr ? 1 : undefined; c.sk = again(k); const q = grade(c); if (q == null) { if (G.book[k].scr || G.build(c).ok) spare.push([k, c]); continue; } names.add(G.book[k].n); list.push(c); } catch {}
      }
      // Plays with nobody well open are still real choices; use them only to fill the list.
      for (const [k, c] of spare) { if (list.length >= 4) break; if (names.has(G.book[k].n)) continue; names.add(G.book[k].n); list.push(c); }
      aud.by[g] = list;
    }
    return aud.by[g].map((x) => ({ ck: x.ck, n: G.book[x.ck].n, on: x === sn && !sn.rc, have: x === sn, art: (aud.art ??= new Map()).get(x) ?? aud.art.set(x, routes(x)).get(x), t: G.book[x.ck].t ?? (fits(x.ck).length ? `Best against ${fits(x.ck).join(", ")}` : "No clear favorite") }));
  }
  // The routes, for a small drawing: every man's path as he will run it, in yards from the left sideline and the ball.
  function routes(sn) {
    try {
      const P = G.build(sn), cut = (p) => { const o = []; for (const q of p) { if (q[1] > 24) { const a = o[o.length - 1]; if (a && a[1] < 24) { const u = (24 - a[1]) / (q[1] - a[1]); o.push([a[0] + (q[0] - a[0]) * u, 24]); } break; } o.push([q[0], q[1]]); } return o; };
      const scr = P.con.scr, wide = scr && ((r) => { const e = r.path.at(-1), d = Math.sign(e[0] - r.path[0][0]) || 1; return [r.path[0], [(r.path[0][0] + e[0]) / 2, -4], [e[0], -3.4], [e[0] + d * 1.4, 8]]; });   // a screen is drawn a little bigger than it is
      return { bl: P.recs.filter((r) => r.blk).map((r) => [r.path[0], [r.path[0][0], r.path[0][1] + 5]]), recs: P.recs.map((r) => ({ at: [r.path[0][0], r.path[0][1]], path: r.blk ? null : r.id === scr ? wide(r) : cut(r.path) })), rb: P.rb ? { at: [P.rb.p[0], P.rb.p[1]], path: P.ck?.path ? cut(P.ck.path) : null } : null };
    } catch { return null; }
  }
  function audible(i) {
    if (/^run/.test(aud?.g)) { const r = aud.runs?.[aud.g]?.[i]; if (!r || h.phase !== "pre") return false; if (r.sn && r.sn !== h.snaps[h.i]) { const sn = r.run ? { ...r.sn, rk: { id: r.run.id, s: r.run.s } } : r.sn; put(sn); aud.sn = sn; aud.runs = null; return true; } const q = r.run ?? r; __vs.runPick(q.id, q.s); return true; }
    const x = { sn: aud?.by[aud.g]?.[i] }, old = h.snaps[h.i]; if (!x.sn || x.sn === old || h.phase !== "pre") return false;
    put(x.sn); return true;
  }
  // Another play on the same snap.
  function put(to) {
    const x = { sn: to }, old = h.snaps[h.i], prot = h.prot, chip = h.chip, seen = h.mo === old;
    h.snaps[h.i] = x.sn; h.prot = ""; G.prot(prot || "base"); if (!h.prot) { h.prot = " "; G.prot("base"); }
    if (seen) h.mo = x.sn; h.chip = chip; G.render(); return true;
  }
  // After a motion: the same play from the new spots (sn.mo, see motion.mjs), if it still works from there and throws about as far. sure: do not ask, just do it. more: anything else to change, for a flip.
  function across(mo, sure, more) {
    const old = h.snaps[h.i]; let sn;
    try { sn = G.flags([{ ...old, mo, ...more }], 1e3)[0]; const far = (h.prot === "max" ? G.build(old) : h.P).recs.find((r) => r.g === "B")?.depth, q = sure ? 0 : grade(sn, far == null ? null : [far - 7, far + 7]); if (q == null || q > 1) return false; } catch { return false; }
    const prot = h.prot, chip = h.chip; h.snaps[h.i] = sn; h.prot = ""; G.prot(prot || "base"); if (!h.prot) { h.prot = " "; G.prot("base"); }
    h.chip = chip; return true;
  }
  // Against a blitz with one quick answer, or too fast for a long route, any depth will do: do not hunt for a play that cannot exist.
  const deepOk = (want, k) => { const c = D.calls[k]; return c && (c.hot || (c.fam === "blitz" && want[0] > (v.level === "mac" ? 8 : 17))) ? null : want; };
  function yourPlan() {
    const sit = situation(), want = band(sit, levels[v.level].mix);
    const plan = __pbPlan(sit, v.level === "mac");
    if (v.level !== "mac") {   // coverage and pressure once per snap, at the odds the card shows
      const fm = plan.set === "back" ? "eleven" : plan.set === "big" ? "heavy" : plan.set, cov = COV[+pick(defOdds(sit, fm))], pz = PZ[+pick(pzOf(sit, cov, fm))], call = D.fronts.fit(cov, pz, sit, v.level, rnd, v.calls);
      return { sit, want: deepOk(want, call), plan, cov, pz, ...(call ? { call } : {}) };
    }
    const w = __adCalls(v, sit, D.weights(sit, { hist: v.hist, calls: v.calls, mood: v.mood }), D.calls), [pr, pm] = macOdds(w);
    const call = pick(w); return { sit, want: deepOk(want, call), call, pr, pm, plan };
  }
  // The next play is drawn in small pieces while you read the result, so there is no wait.
  const answer = (sn, ms) => (typeof __rrOffer === "function" ? __rrOffer(sn, ms) : 1);
  const rightRoute = (sn) => (typeof __rrRight === "function" ? __rrRight(sn) : "");
  function prepare() {
    clearTimeout(timer); made = null;
    if (v.stage !== "play" || v.poss !== "you") return;
    const o = yourPlan(), m = (made = { o, best: { q: 9 }, t: 0 });
    const work = () => {
      if (made !== m || m.t++ > 260) return;
      if (m.best.q <= 1) { const k = answer(m.best.sn, 9);
        if (k === 1) { const r = rightRoute(m.best.sn), l = v.rrR ?? []; if (m.spare || !r || !l.slice(-3).includes(r) && l.filter((x) => x === r).length < 2) return; m.spare = m.best; m.best = { q: 9, any: m.best.any }; }   // the same route was right a moment ago: one other play is tried, this one waits as the spare
        if (k === 0) m.best = { q: 9, any: m.best.any, no: (m.best.no || 0) + 1 }; }   // the best man is looked for on the field; a play without one is thrown away
      else if ((m.n = (m.n || 0) + 1) < 60) draw(m.o, 12, m.best); else return;
      timer = setTimeout(work, 25);
    };
    timer = setTimeout(work, 60);
  }
  function show(sn, side) {
    v.shown = side;
    v.used.push(sn.ck); if (v.used.length > 16) v.used.shift(); if (G.book[sn.ck].max) (v.pbN ??= {})[sn.ck] = (v.pbN[sn.ck] || 0) + 1;
    Object.assign(h, { mode: "vs", tut: null, coach: null, summary: null, i: 0, res: [], picks: [], snaps: [sn], diff: sn.diff, screen: "game" });
    G.setup(); G.render();
  }

  // ---- the game
  function start() {
    clearTimeout(timer); made = null; ai = null;
    v = { level: set.level, len: set.len, you: 0, cpu: 0, q: 1, clk: set.len, poss: "you", stage: "play", d: { g: 70, down: 1, togo: 10 }, used: [], calls: [], hist: [], log: [], mood: rnd() < .15, msg: "", drv: { n: 0, y: 0 },
      st: { you: { c: 0, a: 0, y: 0, td: 0, i: 0, s: 0 }, cpu: { c: 0, a: 0, y: 0, td: 0, i: 0, s: 0 } } };
    if (hasStars()) { starsReady(); if (set.star.on) { v.stars = { you: __stMine(set.star.o, set.star.d), cpu: set.them }; set.them = __stDraw(); } }
    go();
  }
  function open() { document.activeElement?.blur?.(); start(); }
  function resume() {
    if (v.stars && !(hasStars() && __stGood(v.stars))) delete v.stars;
    document.activeElement?.blur?.(); clearTimeout(timer); made = null;
    // Left after the ball was gone: the play still counts, so a bad throw cannot be undone.
    if (v.gone) {
      const k = v.gone, d = v.d, mine = v.poss === "you"; let over = false; v.gone = ""; v.stage = "play"; v.msg = "";
      if (k === "int") { turnover(100 - d.g, "Intercepted."); over = true; }
      else if (mine || k === "pbu" || k === "sack") {
        if (k === "sack") { d.g = Math.min(99, d.g + 7); d.togo += 7; }
        if (d.down === 4) { turnover(100 - d.g, "Stopped on fourth down."); over = true; } else d.down++;
      } else { d.g -= Math.min(10, d.g - 1); d.down = 1; d.togo = Math.min(10, d.g); }
      settle(6, over);
      if (v.stage === "over") { show(draw({ sit: { ...situation(), clk: 1 } }, 60).any, "cpu"); h.phase = "dead"; return pause(); }
    }
    go();
  }
  function leave() { clearTimeout(timer); made = null; ai = null; save(); G.home(); mark(); }

  function go() {
    ai = null; v.wait = 0; save();
    if (v.d.down === 4 && v.stage !== "go4") {
      if (h.mode !== "vs" || h.screen !== "game") show(draw({ sit: situation() }, 60).any, v.poss);   // something to look at after a reload
      if (v.poss === "you") { v.stage = "fourth"; at = performance.now(); save(); mark(); G.render(); return; }
      if (cpuFourth()) return pause();
    }
    if (v.poss === "you") {
      v.stage = "play";
      if (!made) { made = { o: yourPlan(), best: { q: 9 } }; }
      const o = made.o; let best = made.best.q > 1 && made.spare ? made.spare : made.best;
      if (best.q > 1) best = draw(o, 350, best);
      if (best.q > 1 && o.call) {                                                // same kind of call, so his mix stays true
        const kind = D.kind(D.calls[o.call]), mac = v.level === "mac", same = Object.keys(D.calls).filter((k) => k !== o.call && (mac ? D.calls[k].w > 0 : D.calls[k].g && D.calls[k].cls === D.calls[o.call].cls && D.calls[k].cov === o.cov) && D.kind(D.calls[k]) === kind && !v.calls.slice(-2).includes(k));
        best = draw({ ...o, call: same[Math.floor(rnd() * same.length)] ?? o.call }, 250, best);
      }
      if (best.q > 1) best = draw({ ...o, want: null }, 250, best);
      if (!best.sn) best = draw({ ...o, want: null, plan: null }, 300, best);
      if (!best.sn) best = draw({ sit: o.sit }, 600, best);
      if (best.sn && answer(best.sn, typeof __rrC === "object" ? __rrC.go : 0) === 0) { const b = draw(o, 200); if (b.sn) best = b; }
      made = null; clearTimeout(timer);
      const sn = best.sn ?? best.any;
      if (sn.dc) { v.calls.push(sn.dc); if (v.calls.length > 8) v.calls.shift(); }
      v.quality = best.q; { const r = rightRoute(sn); if (r) v.rrR = [...(v.rrR ?? []), r].slice(-8); } show(sn, "you");
      if (v.stars && !v.told) { v.told = 1; const s = v.stars.cpu.d; h.chip = v.level === __stT.all.level ? `Eleven stars, led by ${s.n}` : `Their star: ${s.n}, ${{ corner: "corner", safety: "safety", rusher: "pass rusher", lb: "linebacker" }[s.k]}`; }
      __adSays(v, sn); __adWalk();
      mark(); save();
      return;
    }
    // computer ball: it picks its play first, then you pick your defense
    if (!set.def) {                                                              // offense only: his drive is settled with dice
      if (h.mode !== "vs" || h.screen !== "game") show(draw({ sit: situation() }, 60).any, "cpu");
      v.stage = "call"; return skip();
    }
    v.stage = "call"; at = performance.now(); const sit = situation();
    const sn = draw({ sit, plan: __pbPlan(sit, false) }, 120); v.cpuSn = typeof __scoCpu === "function" ? __scoCpu(sn.sn ?? sn.any, G) : sn.sn ?? sn.any;
    show(v.cpuSn, "cpu"); mark(); G.render();
  }

  // ---- the computer on offense
  let ai = null, at = 0;
  const early = () => performance.now() - at < 400;   // ignores the second half of a double click when a new set of buttons appears
  function call(id) {
    if (!v || v.stage !== "call") return;
    document.activeElement?.blur?.();
    const base = v.cpuSn, sit = base.sit, dc = id === "blitz" ? D.fronts.blitz(sit, v.level, rnd) : pick(myCalls[id].ids);
    const want = band(sit, myCalls[id].mix);
    // Keep the play that is on screen. Give up the depth first, then the exact call.
    const keep = { sit, ck: base.ck, fm: base.fm, mir: base.mir, bf: base.bf ?? null, st: base.st };
    let b = draw({ ...keep, call: dc, want }, 120);
    if (!b.sn) b = draw({ ...keep, call: dc }, 150, b);
    for (const c of Object.keys(myCalls[id].ids)) if (!b.sn && c !== dc) b = draw({ ...keep, call: c }, 100, b);
    if (!b.sn) b = draw({ sit, call: dc, fm: base.fm }, 250, b);
    const sn = b.sn ?? b.any;
    v.stage = "cpu"; show(sn, "cpu"); mark();
    const moves = typeof __moCpu === "function" && __moCpu(rnd());   // motion first: what follows is worked out from the new line-up
    // Now and then it turns the play around instead. That says nothing about the call: it is not made yet.
    if (!moves && typeof __rcTurn === "function" && __moLuck(h.P, 77) < .07) __rcTurn();
    if (G.book[sn.ck].ro) { ai = { to: null, press: 1e9, hike: performance.now() + (moves ? 1500 : 1100), moves }; return waitSnap(ai); }   // it decides after the snap (options.mjs)
    const run = typeof __rkCpu === "function" ? __rkCpu(h.P, rnd) : null;
    if (run) { const r = (v.crn ?? []).slice(-6); h.P.ruCall = { ...run, share: r.reduce((a, b) => a + b, 0) / Math.max(4, r.length), past: v.crl ?? [] }; ai = { to: null, press: 1e9, hike: performance.now() + (moves ? 1500 : 1100), moves }; return waitSnap(ai); }
    const P = h.P, L = levels[v.level], cov = sn.cov, fit = G.works[sn.ck]?.[cov] ?? .3;
    // The better your call suits the play, the harder his read. A blitz hurries him.
    const heat = P.pk.fam === "blitz", n = P.defs.filter((d) => d.role.r).length, mac = v.level === "mac", star = v.stars?.cpu.o.k, read = clamp(L.read + (star === "qb" ? .04 : 0) + .25 * (fit - .2) - (heat ? [0, .04, .08][clamp(n - 5, 0, 2)] - (mac ? .06 : 0) : 0) + (v.last === id ? .06 : 0), .25, .8);
    v.last = id;
    const list = P.recs.map((r, i) => ({ r, i })).filter((x) => !x.r.blk), best = list.find((x) => x.r.g === "B"), rest = list.filter((x) => x !== best);
    const cover = () => pickOf(rest, rest.map((x) => (({ A: 3, C: 1.6, T: .5 })[x.r.g] ?? 1) * (x.r.star && !x.r.dbl ? 1.2 : 1))), roll = rnd();
    let to, late = 0;
    if (rnd() < (heat ? [.09, .14, .18][clamp(n - 5, 0, 2)] - (mac ? .04 : 0) : P.fr?.free ? .09 : .05) + (P.beat ? .14 : 0)) to = rnd() < .5 && typeof __ruGap === "function" ? "run" : null;                                   // holds it and gets sacked
    else if (rnd() < .04) { to = cover(); late = .6; }                            // forces it late, often picked off
    else if (roll < read) to = best;
    else if (roll < read + (1 - read) * (star === "rb" ? .42 : .28) && P.ck) to = "dump";
    else if (roll < read + (1 - read) * .55) { to = best; late = .75 + rnd() * .5; }
    else to = cover();
    const press = !to ? 1e9 : to === "run" ? 1 + rnd() * .9 : to === "dump" ? 1.7 + rnd() * .9 : to.r.ideal - to.r.hw + late + (rnd() - .4) * .16;
    ai = { to, press: Math.max(.5, press), hike: performance.now() + (moves ? 1500 : 1100), moves };
    waitSnap(ai);
  }
  function waitSnap(a) {
    if (ai !== a || h.mode !== "vs" || h.screen !== "game") return;
    if (h.modal || document.hidden) a.hike = Math.max(a.hike, performance.now() + 600);
    if (a.moves && h.phase === "pre" && performance.now() >= a.hike - 700) { a.moves = 0; __moCpuGo(); }
    if (h.phase === "motion" || typeof __ruSet !== "undefined" && __ruSet?.P === h.P && performance.now() - (a.from ??= performance.now()) < 5000) a.hike = Math.max(a.hike, performance.now() + 350);
    if (performance.now() >= a.hike && h.phase === "pre") { h.P.ruCall ? __ruHike() : G.hike(); G.render(); return; }
    if (["pre", "intro", "motion"].includes(h.phase)) setTimeout(() => waitSnap(a), 80);
  }
  G.ticks.tick = () => {
    if (h.mode === "vs" && v && h.ev && !v.gone && h.phase !== "dead" && (v.stage === "play" || v.stage === "cpu")) { v.gone = h.ev.kind; save(); }
    if (h.mode !== "vs" || !ai || !v || v.stage !== "cpu" || h.phase !== "live" || h.P.hitch || h.t < ai.press) return;
    const a = ai.to; ai.press = 1e9;
    if (a === "run") h.P.goRun = 1; else if (a === "dump") G.dump(); else G.pass(a.i, a.r.tch, true);
  };

  // ---- after the whistle
  function record(e, P, yds) {
    if (typeof __scoNote === "function") __scoNote(v, P, e);
    const s = v.st[v.poss], a = P.recs[e.ri];
    if (v.poss === "you") { v.runs = [...(v.runs ?? []), e.run && !e.scr ? 1 : 0].slice(-6); v.qr = [...(v.qr ?? []), e.scr ? 1 : 0].slice(-6); v.chk = [...(v.chk ?? []), e.kind === "check" || e.rbk ? 1 : 0].slice(-5); v.pl = [...(v.pl ?? []), e.run ? "run" : P.sn.ck].slice(-5); if (e.id) v.rl = [...(v.rl ?? []), e.id].slice(-8); }
    else { v.crn = [...(v.crn ?? []), e.run && !e.scr ? 1 : 0].slice(-6); if (e.id) v.crl = [...(v.crl ?? []), e.id].slice(-8); }
    if (v.stars && hasStars()) __stCount(v, e, P, yds);
    if (typeof __wrCount === "function" && !e.run) __wrCount(v, P);
    if (e.run) { s.r = (s.r || 0) + 1; s.ry = (s.ry || 0) + yds; if (e.td) s.rtd = (s.rtd || 0) + 1; if (P.rg?.out) { s.rp = (s.rp || 0) + P.rg.out.pts; s.rn = (s.rn || 0) + 1; } h.reveal = 0; return; }
    if (typeof __grValue === "function") { s.q = (s.q ?? 0) + __grValue(P, e); s.qn = (s.qn ?? 0) + 1; }
    if (e.kind === "sack") s.s++;
    else { s.a++; if (e.kind === "comp" || e.kind === "check") { s.c++; s.y += yds; if (e.td) s.td++; } if (e.kind === "int") s.i++; }
    if (v.poss === "you") {
      const good = (e.kind === "comp" || e.kind === "check") && (yds >= v.d.togo || yds >= 5);
      v.hist.push({ good, t: (e.tRel ?? G.sackAt(P)) - (e.hw || 0), air: e.kind === "check" || e.rbk ? 0 : a ? a.depth : 0, ...(e.kind !== "check" && !e.rbk && a?.star ? { st: 1 } : {}) }); if (v.hist.length > 8) v.hist.shift();
    }
  }
  function tickClock(used) {
    if (v.q > 4) return "";
    v.clk -= used;
    if (v.clk > 0) return "";
    v.q++; v.clk = v.len;
    if (v.q === 3) return "half";
    if (v.q === 5) return "end";
    return "";
  }
  function turnover(g, msg) { v.poss = other(v.poss); v.d = { g: clamp(Math.round(g), 1, 99), down: 1, togo: 10 }; v.d.togo = Math.min(10, v.d.g); v.drv = { n: 0, y: 0 }; v.msg = msg; }
  function score(p, pts, what) { v[p] += pts; v.log.push({ p, pts, what, q: v.q, clk: Math.max(0, Math.round(v.clk)), s: [v.you, v.cpu] }); }
  // over: the drive ended. Runs the clock, the half, the end of the game and overtime.
  function settle(used, over) {
    const ot = v.q > 4, when = tickClock(used);
    if (ot) {
      if (over) { v.ot.n++; if (v.ot.n % 2 === 0 && v.you !== v.cpu) return finish(); v.d = { g: 25, down: 1, togo: 10 }; }
    } else if (when === "half") {
      v.poss = "cpu"; v.d = { g: 70, down: 1, togo: 10 }; v.drv = { n: 0, y: 0 }; v.msg += " Halftime. The computer gets the ball.";
    } else if (when === "end") {
      if (v.you !== v.cpu) return finish();
      v.ot = { n: 0 }; v.poss = "you"; v.d = { g: 25, down: 1, togo: 10 }; v.drv = { n: 0, y: 0 }; v.msg += " Tied, so it’s overtime: each side gets the ball at the 25.";
    }
    v.stage = "play";
  }
  function finish() { v.stage = "over"; }

  function dead() {
    if (!v || (v.stage !== "play" && v.stage !== "cpu") || h.phase !== "dead" || !h.ev) return;
    ai = null; v.gone = "";
    const e = h.ev, P = typeof __rrView === "function" ? __rrView(h.P) : h.P, d = v.d, p = v.poss, sack = e.kind === "sack", inc = e.kind === "pbu";
    let yds = sack ? -(e.loss ?? 7) : e.kind === "comp" || e.kind === "check" ? Math.round(e.yds ?? 0) : 0;
    if (e.td) yds = d.g;
    record(e, P, yds); __adNote(v, e, P, yds);
    if (p === "you" && typeof __grTrue === "function") __grTrue(P, v.level);
    v.drv.n++; v.drv.y += yds;
    const name = `${P.con.n} against ${P.pk.name || coverName(P)}`;
    v.lastPlay = e.run ? `${p === "you" ? "You" : "They"} ${e.scr ? "ran with the quarterback" : P.ru?.keep ? "faked the hand off and ran with the quarterback" : P.ru?.ro ? "handed off on " + e.play : "ran " + (e.play ?? "it")} against ${P.pk.name || coverName(P)}.` : `${p === "you" ? "You ran" : "They ran"} ${name}.${__blLine(P, e, p === "you")}${p === "you" && P.scoP ? " " + __scoSay(P, e).trim() : ""}`;
    if (p === "you") v.lastPlay += __adLine(P, e, yds); if (v.stars && hasStars()) v.lastPlay += __stMade(P, e);
    let used = 6, over = false; v.msg = "";
    const hurry = (v.q === 2 || v.q === 4) && v.clk <= 120, sent = `${v.drv.n} play${v.drv.n === 1 ? "" : "s"}, ${v.drv.y} yards`;
    if (e.td || (!sack && !inc && e.kind !== "int" && yds >= d.g)) { score(p, 7, `Touchdown, ${sent}`); turnover(70, p === "you" ? "Touchdown!" : "Touchdown, computer."); over = true; }
    else if (e.kind === "int") {
      const at = d.g - (e.to?.[1] ?? 0), back = clamp(Math.abs((e.pm?.run?.b?.[1] ?? e.to?.[1] ?? 0) - (e.to?.[1] ?? 0)), 0, 99);
      if (e.six) { score(other(p), 7, `Pick six, ${e.back} yards back`); turnover(70, p === "you" ? "Pick six, computer." : "Pick six!"); v.poss = p; if (v.q > 4) { finish(); prepare(); save(); mark(); return G.render(); } }   // the team that threw it gets the ball back
      else turnover(at <= 0 ? 80 : 100 - at - back, "Intercepted."); over = true;
    } else {
      const g = d.g - yds;
      if (g >= 100) { score(other(p), 2, "Safety"); turnover(65, "Safety. Two points."); over = true; }
      else {
        const left = d.togo - yds;
        used += inc ? 0 : hurry ? 12 : 26;
        if (left <= 0) v.d = { g, down: 1, togo: Math.min(10, g) };
        else if (d.down === 4) { turnover(100 - g, "Stopped on fourth down."); over = true; }
        else v.d = { g, down: d.down + 1, togo: Math.max(1, left) };
      }
    }
    if (p === "cpu" && h.banner) h.banner = { ...h.banner, sub: "" };   // his throw is not graded
    settle(used, over); prepare(); save(); mark(); G.render();
  }
  const coverName = (P) => ({ c0: "Cover 0", c1: "Cover 1", c2: "Cover 2", c2m: "2-Man", c3: "Cover 3", c4: "Quarters" })[P.cov];

  // ---- fourth down
  const kickOdds = (g) => { const yd = g + 17; return yd <= 30 ? .98 : yd <= 40 ? .92 : yd <= 50 ? .8 : yd <= 55 ? .65 : yd <= 60 ? .45 : 0; };
  function kick() {
    const p = v.poss, g = v.d.g, good = rnd() < kickOdds(g), yd = g + 17;
    if (good) { score(p, 3, `${yd}-yard field goal`); turnover(70, `${who(p)} made a ${yd}-yard field goal.`); }
    else turnover(Math.min(80, 93 - g), `${who(p)} missed a ${yd}-yard field goal.`);
    settle(6, true);
  }
  function punt() {
    const p = v.poss, net = 38 + Math.round(rnd() * 10), at = v.d.g - net;
    turnover(at <= 0 ? 80 : 100 - at, `${who(p)} punted.`); settle(12, true);
  }
  function fourth(how) {
    if (!v || v.stage !== "fourth") return;
    document.activeElement?.blur?.();
    if (how === "go") { v.stage = "go4"; return go(); }
    if ((how === "kick" && !kickOdds(v.d.g)) || (how === "punt" && v.q > 4)) return;
    how === "kick" ? kick() : punt();
    pause();
  }
  // Shows what just happened (a kick, a punt, a skipped drive) with a button to go on.
  function pause() { h.banner = null; at = performance.now(); v.wait = v.stage === "over" ? 0 : 1; prepare(); save(); mark(); G.render(); }
  function cpuFourth() {
    const { g, togo } = v.d, diff = v.cpu - v.you, late = v.q >= 4 && v.clk < 120;
    const need = late && diff < 0;
    if (v.q > 4) { if (kickOdds(g) && !(v.ot.n % 2 && diff < -3)) return kick(), true; return false; }
    if (need && !(diff >= -3 && kickOdds(g) >= .45)) return false;
    if (togo <= 2 && g <= 55 && g > 3 && rnd() < .45) return false;
    if (kickOdds(g) >= (need || (v.q >= 4 && v.clk <= 30 && diff === 0) ? .45 : .6)) return kick(), true;
    if (need) return false;
    if (g <= 45 && togo <= 5) return false;
    return punt(), true;
  }

  function next() {
    if (!v || (h.phase !== "dead" && !v.wait) || v.stage !== "play") return;
    go();
  }
  function nextLabel() {
    if (!v) return "Next";
    return v.stage === "over" ? "Game over" : v.poss === "cpu" ? (v.d.down === 4 ? "Their fourth down" : set.def ? "Their ball" : "Their drive") : v.d.down === 4 ? "Fourth down" : "Next snap";
  }
  // Plays out the rest of the computer's drive with dice instead of showing it.
  function skip() {
    if (!v || v.stage !== "call") return;
    document.activeElement?.blur?.();
    const L = levels[v.level], mine = v.stars && hasStars() ? v.stars.you.d : null, is = (k) => (mine?.k === k ? 1 : 0), did = (k) => { if (mine) { mine.s = mine.s || {}; mine.s[k] = (mine.s[k] || 0) + 1; } }; let n = 0;
    while (v.poss === "cpu" && v.stage !== "over" && n++ < 40) {
      const d = v.d, q0 = v.q;
      if (d.down === 4 && cpuFourth()) break;
      const r = rnd(), sk = .065 + .05 * is("rusher"), pk = .024 + .014 * is("safety"), hit = .52 + L.read * .22 + (mine ? .03 : 0) - .05 * is("corner") - .05 * is("lb"), s = v.st.cpu, was = { ...d }, rate = (kind, y) => { if (typeof __grAdd === "function") { s.q = (s.q ?? 0) + __grAdd(was.g, Math.min(4, was.down), was.togo, kind, y, y * .6, kind === "comp" && y >= was.g); s.qn = (s.qn ?? 0) + 1; } }; let used = 32, over = false; v.drv.n++; v.msg = "";
      if (r < sk) { s.s++; if (is("rusher")) did("sk"); rate("sack", -7); d.g += 7; d.togo += 7; v.drv.y -= 7; d.down++; }
      else if (r < sk + pk) { s.a++; s.i++; if (is("safety") && rnd() < .5) did("i"); rate("int", 12); if (rnd() < .1) { score("you", 7, "Pick six"); turnover(70, "Pick six!"); v.poss = "cpu"; if (v.q > 4) { finish(); break; } } else turnover(clamp(100 - d.g + 12, 20, 99), "Intercepted."); over = true; used = 6; }
      else if (r < sk + pk + (1 - sk - pk) * (1 - hit)) { s.a++; if (is("corner") && rnd() < .3) did("pb"); rate("pbu", 0); d.down++; used = 6; }
      else {
        const y = Math.min(d.g, Math.round(2 + 4 * -Math.log(1 - rnd()) * 2.1)); s.a++; s.c++; s.y += y; if (is("lb") && y < d.g && rnd() < .35) did("t"); rate("comp", y); v.drv.y += y; d.g -= y;
        if (d.g <= 0) { s.td++; score("cpu", 7, `Touchdown, ${v.drv.n} plays, ${v.drv.y} yards`); turnover(70, "Touchdown, computer."); over = true; }
        else if (y >= d.togo) { d.down = 1; d.togo = Math.min(10, d.g); } else { d.togo -= y; d.down++; }
      }
      if (!over && v.d.g >= 100) { score("you", 2, "Safety"); turnover(65, "Safety. Two points."); over = true; }
      if (!over && v.d.down > 4) { turnover(100 - v.d.g, "Stopped on fourth down."); over = true; }
      settle(used, over);
      if (over || (q0 === 2 && v.q === 3)) break;
    }
    v.lastPlay = ""; h.phase = "dead"; h.chip = ""; pause();
  }

  // ---- the page
  const css = document.createElement("style"); css.textContent = G.css; document.head.append(css);
  // True whenever you are not the one playing the snap on screen.
  const watching = () => !!v && (v.shown === "cpu" || !!v.wait || v.stage === "fourth" || v.stage === "over");
  function mark() {
    const on = h.mode === "vs" && h.screen === "game", c = document.documentElement.classList;
    c.toggle("vs", on); c.toggle("vs-cpu", on && watching());
  }
  G.watch(() => mark());
  addEventListener("keydown", (e) => {
    if (h.mode !== "vs" || h.screen !== "game" || !v || e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".modal") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
    if (!watching() || e.key === "Tab") return;
    const btn = e.target?.closest?.("button"), n = +e.key;
    if (btn && (e.key === "Enter" || e.key === " ")) { e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation();
    if (v.stage === "call" && n >= 1 && n <= 4) call(Object.keys(myCalls)[n - 1]);
    else if (v.stage === "call" && e.key.toLowerCase() === "s") skip();
    else if (v.stage === "fourth" && n >= 1 && n <= 3) fourth(["go", "kick", "punt"][n - 1]);
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); next(); }
  }, true);

  // Normal is 10% slower than Pro, the speed the game used to have. It counts for the daily games too.
  let speed = ""; try { speed = localStorage.getItem("qbd-speed") === "pro" ? "pro" : ""; } catch {}
  const setSpeed = (k) => { speed = k; try { localStorage.setItem("qbd-speed", k); } catch {} };
  function seg(J, label, opts, cur, fn, more = "") {
    return J.jsxs("div", { className: "vs-seg" + more, role: "group", "aria-label": label, children: [J.jsx("span", { children: label }),
      J.jsx("div", { children: opts.map(([k, n]) => J.jsx("button", { type: "button", "aria-pressed": k === cur, className: k === "mac" ? "mac" : "", onClick: () => { fn(k); save(); G.render(); }, children: n }, String(k))) })] });
  }
  const wxButton = (J) => J.jsx("button", { type: "button", className: "vs-wx", "aria-pressed": set.weather, onClick: (e) => { if (e.detail) e.currentTarget.blur(); weather(!set.weather); }, children: `Weather: ${set.weather ? "on" : "off"}` });
  // Two short lists, with one line about the man you picked.
  function starPick(J) {
    if (!hasStars()) return null;
    starsReady(); const x = set.star, t = __stT, list = (o) => Object.entries(o).map(([k, s]) => [k, s.n]);
    const row = (label, key, from) => { const s = from[x[key]], num = ["accuracy", "release", "speed", "hands", "skill", "power"].filter((q) => s[q]).map((q) => `${q === "skill" ? (key === "o" ? "routes" : "cover") : q} ${s[q]}`).join(", ");
      return J.jsxs(J.Fragment, { children: [seg(J, label, list(from), x[key], (k) => { set.star = { ...set.star, [key]: k }; }, " vs-star"), J.jsxs("div", { className: "vs-line", children: [`${s.names[0]}. ${s.w}`, J.jsx("small", { children: num[0].toUpperCase() + num.slice(1) })] })] }, key); };
    return J.jsxs(J.Fragment, { children: [
      seg(J, "Stars", [[1, "On"], [0, "No stars"]], x.on ? 1 : 0, (k) => { set.star = { ...set.star, on: k }; }),
      !!x.on && row("Your star on offense", "o", t.off), !!x.on && row("Your star on defense", "d", t.def),
      !!x.on && J.jsx("div", { className: "vs-line", children: set.level === __stT.all.level ? `They have ${set.them.o.n}, ${__stWhat(set.them.o)}. All eleven on defense are stars, led by ${set.them.d.n}, ${__stWhat(set.them.d)}.` : `They have ${set.them.o.n}, ${__stWhat(set.them.o)}, and ${set.them.d.n}, ${__stWhat(set.them.d)}.` }),
    ] }, "stars");
  }
  function card(J) {
    const live = v && v.stage !== "over";
    return J.jsxs("article", { className: "gm vs", children: [
      J.jsxs("div", { className: "vs-top", children: [J.jsx("h3", { children: "Player vs Computer" }), wxButton(J)] }),
      J.jsx("p", { children: "A full game. You throw against the computer’s defense, then call the defense when it has the ball. Offense only plays the computer’s drives out for you." }),
      seg(J, "Defense", Object.entries(levels).map(([k, l]) => [k, l.n]), set.level, (k) => (set.level = k)),
      hasStars() && set.level === __stT.all.level ? J.jsx("div", { className: "vs-line", children: set.star.on ? "His defense, and every man on it is a star." : "His defense, but without its stars." }) : J.jsx("p", { className: "vs-note", children: levels[set.level].t }),
      seg(J, "You play", [[true, "Offense and defense"], [false, "Offense only"]], set.def, (k) => (set.def = k)),
      seg(J, "Length", [[120, "Short"], [240, "Normal"]], set.len, (k) => (set.len = k)),
      starPick(J),
      seg(J, "Speed", [["", "Normal"], ["pro", "Pro"]], speed, setSpeed),
      J.jsx("p", { className: "vs-note", children: speed ? "Full speed." : "10% slower than Pro. More time to read the field." }),
      typeof __slSet === "function" && seg(J, "Throwing", [[0, "Tap a receiver"], [1, "Drag n drop"], [2, "Tap a spot"]], +__slOn, __slSet),
      typeof __slSet === "function" && !!__slOn && __slHelp(J),
      J.jsxs("div", { className: "vs-go", children: [
        J.jsx("button", { type: "button", className: "btn hot", id: "vs-new", onClick: open, children: live ? "New game" : "Play" }),
        live && J.jsx("button", { type: "button", className: "btn ghost", id: "vs-resume", onClick: resume, children: `Continue: ${v.you}–${v.cpu}, ${v.q > 4 ? "overtime" : `Q${v.q}`}` }),
      ] }),
    ] }, "vs");
  }
  function bar(J) {
    if (!v) return null;
    const d = v.d;
    const rate = (k) => { const q = qbr(k); return q != null && J.jsx("small", { title: "QBR: 0 to 100, 50 is average", children: `QBR ${q.toFixed(1)}` }); };
    return J.jsxs("div", { className: "vs-bar", children: [
      J.jsxs("div", { className: v.stage !== "over" && v.poss === "you" ? "tm on" : "tm", children: [J.jsx("span", { children: "You" }), J.jsx("b", { children: v.you }), rate("you")] }),
      J.jsxs("div", { className: v.stage !== "over" && v.poss === "cpu" ? "tm on" : "tm", children: [J.jsx("span", { children: "CPU" }), J.jsx("b", { children: v.cpu }), rate("cpu")] }),
      J.jsxs("div", { className: "st", children: [J.jsx("b", { children: v.stage === "over" ? "Final" : v.q > 4 ? "Overtime" : `Q${v.q} ${mmss(Math.max(0, v.clk))}` }),
        v.stage !== "over" && J.jsx("span", { children: `${nth(d.down)} & ${d.togo >= d.g ? "goal" : d.togo}, ${spotOf(d.g)}` })] }),
      J.jsxs("div", { className: "ac", children: [J.jsx("span", { className: v.level === "mac" ? "lv mac" : "lv", children: levels[v.level].n }), wxButton(J), J.jsx("button", { type: "button", onClick: leave, children: "Leave" })] }),
    ] }, "vsbar");
  }
  const qbr = (k) => { const x = v.st[k]; return typeof __grQbr === "function" ? __grQbr(x.q ?? 0, x.qn ?? 0) : null; };
  function panel(J) {
    if (!v) return null;
    const box = (...c) => J.jsx("div", { className: "vs-panel", "aria-live": "polite", children: J.jsx("div", { children: c.map((x, i) => J.jsx(J.Fragment, { children: x }, i)) }) }, "vspanel");
    const nextBtn = J.jsxs("button", { type: "button", className: "btn hot", onClick: (e) => { e.currentTarget.blur(); early() || next(); }, children: [nextLabel(), " ", J.jsx("kbd", { children: "Space" })] });
    if (v.stage === "over") {
      const s = (k) => { const x = v.st[k], q = qbr(k), r = typeof __grRate === "function" ? __grRate(x) : null; return `${q != null ? `QBR ${q.toFixed(1)}. ` : ""}${r != null ? `Passer rating ${r.toFixed(1)}. ` : ""}${x.c}/${x.a}, ${x.y} yards, ${x.td} TD, ${x.i} INT, sacked ${x.s}${x.r ? `. ${x.r} run${x.r === 1 ? "" : "s"}, ${x.ry} yards${x.rtd ? `, ${x.rtd} TD` : ""}${x.rn ? `, ${Math.round(x.rp / x.rn)} of 200 points a run` : ""}` : ""}`; };
      return box(J.jsx("h3", { children: v.you > v.cpu ? `You win, ${v.you}–${v.cpu}` : `The computer wins, ${v.cpu}–${v.you}` }),
        J.jsxs("div", { className: "vs-go", children: [J.jsx("button", { type: "button", className: "btn hot", onClick: () => { set.level = v.level; set.len = v.len; open(); }, children: "Play again" }), J.jsx("button", { type: "button", className: "btn ghost", onClick: leave, children: "Home" })] }),
        J.jsxs("dl", { children: [J.jsx("dt", { children: "You" }), J.jsx("dd", { children: s("you") }), J.jsx("dt", { children: "Computer" }), J.jsx("dd", { children: s("cpu") }),
          ...(v.stars && hasStars() ? [v.stars.you.o, v.stars.you.d].flatMap((x) => [J.jsx("dt", { className: "vs-st", children: x.n }, x.n), J.jsx("dd", { children: `${__stLine(x)} (${__stWhat(x)})` }, x.n + "d")]) : [])] }),
        J.jsx("ol", { children: v.log.map((l, i) => J.jsx("li", { children: `${l.q > 4 ? "OT" : `Q${l.q}`} ${who(l.p)}: ${l.what} (${l.s[0]}–${l.s[1]})` }, i)) }));
    }
    if (v.wait) return box(J.jsx("p", { className: "vs-msg", children: v.msg }), nextBtn,
      !set.def && J.jsx("button", { type: "button", className: "vs-skip", onClick: () => { set.def = true; save(); G.render(); }, children: "Play defense again" }));
    if (v.stage === "fourth") {
      const g = v.d.g, k = kickOdds(g), opt = (how, n, key, sub, off) => J.jsxs("button", { type: "button", disabled: !!off, onClick: () => early() || fourth(how), children: [J.jsxs("b", { children: [n, " ", J.jsx("kbd", { children: key })] }), J.jsx("small", { children: sub })] }, how);
      return box(J.jsx("p", { className: "vs-msg", children: `Fourth and ${v.d.togo >= g ? "goal" : v.d.togo} at ${g === 50 ? "midfield" : g > 50 ? `your own ${100 - g}` : `their ${g}`}.` }),
        J.jsx("div", { className: "vs-opts vs-4th", children: [opt("go", "Go for it", 1, `Needs ${v.d.togo} yard${v.d.togo === 1 ? "" : "s"}`), opt("kick", "Field goal", 2, k ? `${g + 17} yards, ${Math.round(k * 100)}%` : "Too far", !k), opt("punt", "Punt", 3, v.q > 4 ? "Not in overtime" : "Give it back", v.q > 4)] }));
    }
    if (v.stage === "call") return box(J.jsx("p", { className: "vs-msg", children: [`${v.msg ? v.msg + " " : ""}${/gets the ball/.test(v.msg) ? "" : "Computer’s ball. "}`, !!(v.stars && !v.drv.n && hasStars()) && J.jsx("span", { className: "vs-watch", children: `Watch ${v.stars.cpu.o.n}, their ${__stWhat(v.stars.cpu.o)}. ` }), "Call your defense."] }),
      J.jsx("div", { className: "vs-opts", children: Object.entries(myCalls).map(([k, c], i) => J.jsxs("button", { type: "button", onClick: () => early() || call(k), children: [J.jsxs("b", { children: [c.n, " ", J.jsx("kbd", { children: i + 1 })] }), J.jsx("small", { children: c.t })] }, k)) }),
      J.jsxs("div", { className: "vs-skips", children: [
        J.jsxs("button", { type: "button", className: "vs-skip", onClick: () => early() || skip(), children: ["Skip this drive", J.jsx("kbd", { children: "S" })] }),
        J.jsx("button", { type: "button", className: "vs-skip", onClick: () => { if (early()) return; set.def = false; skip(); }, children: "Always skip defense" })] }));
    if (v.stage === "cpu") return box(J.jsx("p", { className: "vs-msg", children: `Your call: ${h.P.pk.name}.` }));
    if (h.phase === "dead" && (v.lastPlay || v.msg)) {
      return box(J.jsxs("p", { className: "vs-msg", children: [v.msg && J.jsxs("b", { children: [v.msg, " "] }), v.lastPlay] }), watching() && nextBtn);
    }
    return null;
  }

  weather(set.weather, 1);
  try { if (new URLSearchParams(location.search).get("play") === "vs") setTimeout(() => (v && v.stage !== "over" ? resume() : open()), 300); } catch {}
  return { audibles, audible, groups, extra, get group() { return aud?.g; }, probe: { sketch, grade, routes, kind, build: G.build, check: G.check }, across, card, bar, panel, next, nextLabel, dead, open, call, fourth, skip, leave, weather, draw, get v() { return v; }, set v(x) { v = x; }, get ai() { return ai; }, levels, situation, pace: () => speed ? 1 : .9 };
}

export const versusCss = `
.gm.vs{background:linear-gradient(160deg,#0b2a4f,#0a1a30 75%);color:#fff;padding:18px;border-radius:14px;display:grid;gap:12px}
.gm.vs h3{margin:0;font-size:20px;color:#fff}.gm.vs p{margin:0;color:#c9d6e6;font-size:14px;line-height:1.45}
.gm.vs .vs-note{margin-top:-6px;color:#9fe05a}
.vs-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.vs-seg{display:grid;gap:6px;font-size:12px;color:#c9d6e6}.vs-seg div{display:flex;flex-wrap:wrap;gap:6px}
.vs-seg button,.vs-wx,.vs-bar .ac button{font-family:inherit;font-weight:600;font-size:13px;line-height:1;white-space:nowrap;padding:9px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;cursor:pointer}
.vs-seg button[aria-pressed=true]{background:#fff;color:#0a1a30;border-color:#fff}.vs-seg button.mac[aria-pressed=true]{background:#7bd13b;border-color:#7bd13b;color:#04203f}
#root .gm.vs .vs-star div{display:grid;grid-template-columns:repeat(6,1fr);gap:0}#root .gm.vs .vs-star button{grid-column:span 2}#root .gm.vs .vs-star button:nth-child(n+4){grid-column:span 3}#root .gm.vs .vs-star:has(button:nth-child(4):last-child) div{grid-template-columns:repeat(2,1fr)}#root .gm.vs .vs-star:has(button:nth-child(4):last-child) button{grid-column:auto}#root .gm.vs .vs-star button{white-space:normal;padding:4px 2px;line-height:1.15}
@media (max-width:360px),(max-height:420px){#root .vs-watch{display:none}}.vs-line{font-size:13px;line-height:1.45;margin-top:-4px}.vs-line small{display:block;font-size:12px;opacity:.75}
.vs-go{display:flex;flex-wrap:wrap;gap:8px}.vs-go .btn,.vs-panel .btn{padding-left:22px;padding-right:22px}.gm.vs .btn.hot{background:#ffd84d;color:#0a1a30}.gm.vs .btn.ghost{color:#fff;border-color:rgba(255,255,255,.4);background:none}
.vs-bar{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;background:#0a1a30;color:#fff;border-radius:12px;padding:8px 12px;margin-bottom:8px;font-size:14px}
.vs-bar .tm{display:flex;align-items:baseline;gap:7px;opacity:.7;padding-left:12px;position:relative}.vs-bar .tm.on{opacity:1}.vs-bar .tm.on:before{content:"";position:absolute;left:0;top:50%;width:7px;height:7px;margin-top:-3px;border-radius:9px;background:#ffd84d}
.vs-bar .tm small{font-size:12px;opacity:.75;white-space:nowrap}.vs-bar .tm b{font-size:21px;font-variant-numeric:tabular-nums}.vs-bar .st{display:flex;gap:9px;align-items:baseline;font-variant-numeric:tabular-nums}
.vs-bar .ac{margin-left:auto;display:flex;gap:7px;align-items:center}.vs-bar .ac button{padding:7px 9px;font-size:12px}.vs-bar .lv{font-size:12px;opacity:.8}.vs-bar .lv.mac{color:#9fe05a;opacity:1}
.vs-panel>div{background:#0a1a30;color:#fff;border-radius:12px;padding:12px 14px;margin:8px 0;display:grid;gap:10px;font-size:14px}
.vs-panel p{margin:0}.vs-panel h3{margin:0;font-size:22px;color:#fff}.vs-panel dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:0}.vs-panel dt{opacity:.7}.vs-panel dd{margin:0}.vs-panel ol{margin:0;padding-left:18px;display:grid;gap:3px;color:#c9d6e6}
.vs-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.vs-opts button{text-align:left;display:grid;align-content:start;gap:4px;padding:11px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font-family:inherit;font-size:14px;cursor:pointer}
.vs-opts button:hover:not(:disabled){background:rgba(255,255,255,.17)}.vs-opts button:disabled{opacity:.45;cursor:default}.vs-opts small{color:#c9d6e6;font-size:12px;line-height:1.35}
.vs-panel .vs-skip{justify-self:start;background:none;border:0;color:#c9d6e6;text-decoration:underline;font:inherit;font-size:13px;cursor:pointer;padding:4px 0}
.vs-skips{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px}.vs-panel .btn{justify-self:start}.vs-panel .btn.ghost{color:#fff;border-color:rgba(255,255,255,.4);background:none}
.vs-panel button:focus-visible,.vs-seg button:focus-visible,.vs-wx:focus-visible,.vs-bar button:focus-visible{outline:2px solid #ffd84d;outline-offset:2px}
html.vs .tally,html.vs .top .lvl,html.vs .screen .sit,html.vs #hint-what{display:none!important}
html.vs-cpu .ctrl,html.vs-cpu .side,html.vs-cpu .stage .hint,html.vs-cpu .howthrow{display:none!important}
html.vs-cpu .screen canvas{pointer-events:none}
@media (max-width:600px){html.vs .top .exit,html.vs .howthrow,html.vs .stage .hint,html.vs .ctlrow[aria-label="How you throw"]{display:none!important}
.vs-bar{flex-wrap:nowrap;font-size:13px;gap:8px;padding:6px 9px}.vs-bar>*{flex:none}.vs-bar .tm{gap:5px;padding-left:10px}.vs-bar .tm b{font-size:18px}.vs-bar .lv{display:none}.vs-bar .st{flex-direction:column;gap:1px}.vs-bar .st span{font-size:11px;white-space:nowrap}.vs-bar .ac{gap:5px}.vs-bar .ac button{min-height:32px;padding:6px 7px;font-size:11px}
.vs-opts{grid-template-columns:1fr 1fr}.vs-opts:has(>:nth-child(3):last-child){grid-template-columns:repeat(3,1fr)}.vs-opts button{padding:9px 10px}.vs-panel kbd{display:none}}
@media (max-width:640px){#root .vs-opts.vs-4th button{font-size:clamp(12px,3.6vw,15px);padding-left:8px;padding-right:6px}}#root .vs-opts.vs-4th small{display:block!important}
@media (max-width:374px){.vs-bar .vs-wx{display:none}#root .vs-panel .vs-skip{font-size:12px}}
`;
