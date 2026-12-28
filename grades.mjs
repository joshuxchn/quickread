// Finer grades: every part of a throw is measured, not all or nothing. Goes on after movement.mjs. Written up in GRADES.md.
// The five parts and their sizes are the site's: read 80, timing 40, ball 20, eyes 20, first down 40.
// Player vs Computer: how often a decent throw on time really works, counted from about 15,000 simulated throws. The site's own odds are for tapping, where a covered man is hardly ever caught;
// here the players decide it, and a short or crossing route often finds room anyway. Only the numbers shown after a play use this. The best read, the grades and the plays you get do not.
export const odds = {
  // Caught: a covered man, an open man, the trap. By kind of route: 17 yards or deeper, breaking across at 9 or more, stopping, everything shorter.
  cat: {
    rookie: { deep: [.48, .75, .35], cross: [.77, .79, .7], stop: [.51, .78, .4], short: [.75, .79, .55] },
    pro: { deep: [.33, .67, .32], cross: [.74, .74, .74], stop: [.47, .76, .36], short: [.74, .8, .62] },
    allpro: { deep: [.26, .54, .2], cross: [.6, .6, .6], stop: [.4, .74, .25], short: [.7, .74, .5] },
    mac: { deep: [.25, .55, .12], cross: [.63, .63, .47], stop: [.35, .68, .2], short: [.65, .67, .45] },
    macAll: { deep: [.18, .52, .12], cross: [.48, .63, .42], stop: [.34, .67, .2], short: [.63, .66, .45] },   // all eleven of his men are stars
  },
  pick: { deep: [.42, .8], cross: [.15, .15], stop: [.42, .85], short: [.15, .4] },      // share of the site's number: anybody, the trap
  first: { deep: 0, cross: .05, stop: .7, short: .87 },                                  // caught but short of the first down, share of the site's number
  big: { deep: [.75, .25], cross: [0, 1], stop: [0, 1.2], short: [0, 1.1] },               // 20 yards or more once he has it: a fixed share, plus this much of the site's number
};
const N = "[\\w$]+";
import { addReads } from "./reads.mjs";

export function addGrades(js) {
  if (!js.includes("const __sg=")) throw new Error("grades: add the throwing first");
  const edit = (what, src, fn) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`grades: expected one match for "${what}", found ${hits.length}`);
    const m = hits[0]; js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m;
  };
  edit("grade", `function (${N})\\(e,t,n=0\\)\\{(?=(?:if\\(t\\.run\\)return __ruGrade\\(e,t\\);)?const s=t\\.ri!=null\\?e\\.recs)`,
    (m) => `${m[0]}if(!__grBusy&&!t.run){__grBusy=1;let g;try{g=${m[1]}(e,t,n)}finally{__grBusy=0}return {...__grFine(e,t,n,g),qv:__grValue(e,t)};}`);
  // The card: its title, the coach's line, the notes beside each part and the "Why?" list all come from the same numbers.
  edit("title", `(function ${N}\\(\\{P:e,e:t,R:n\\}\\)\\{)(?=(?:if\\(t\\.run\\)return[^;]*;)?const s=${N}\\(e\\),r=${N}\\(\\{P:e,e:t\\}\\);if\\(t\\.hosp)`, (m) => `${m[1]}if(n.title)return n.title;`);
  edit("coach", `(function ${N}\\(e\\)\\{)(?=(?:if\\(e\\.e\\.run\\)return[^;]*;)?const\\{P:t,e:n,R:s\\}=e,r=n\\.ri!=null)`, (m) => `${m[1]}if(e.R.coach)return e.R.coach;`);
  edit("card", `(\\{P:o,e:a,R:)r(,snapIndex:e\\.i,day:${N}\\}\\),\\[o,a,r,e\\.i\\]\\))`, (m) => `${m[1]}r?.base??r${m[2]}`);
  edit("notes", `(?<=[,;])(${N})=(${N}\\(c\\))(,${N}=${N}\\(c\\),${N}=)(${N}\\(c\\))(?=,${N}=${N}\\(c\\),${N}=e\\.mode==="tutorial",)`, (m) => `${m[1]}={...${m[2]},...r.say}${m[3]}__grWhy(${m[4]},c,r)`);
  edit("best label", `(${N})\\.tag==="P"\\?"That’s the perfect 200"`, () => `r.pts>=200?"That’s the perfect 200"`);
  edit("your throw", `r\\.tag!=="P"&&(${N}\\.you)&&`, (m) => `!r.say&&${m[0]}`);
  edit("lost points", `${N}\\.tag==="X"\\?"A pick is −40, and nothing else counts\\."`, (m) => `r.lost?r.lost:${m[0]}`);
  edit("qbr line", `,(${N})&&(${N})\\.jsx\\(${N},\\{on:\\1\\.on,you:\\1\\.you,kind:\\1\\.kind`, (m) => `,__grLine(${m[2]},r)${m[0]}`);
  // Pulling back: the button says "Normal throw", so the words do too.
  js = js.replace(/\$\{([\w$]+)\.(tch|tc)\}/g, (_, a, b) => "${" + `__grWord(${a}.${b})}`);
  edit("ball word", `(?<=\\$\\{)(?!__grWord)(${N})\\(t\\.tc\\)(?=\\}\\. \\$\\{)`, (m) => `${m[1]}(__grWord(t.tc))`);
  edit("why this ball", `=>n==="lob"\\?(?=e==="POST"\\?)`, (m) => `${m[0]}e==="HITCH"?"easy ball to an open man":`);
  edit("brief word", `n\\.tch==="lob"\\?"lob":"bullet"(?=\\}, )`, () => `__grWord(n.tch)`);
  edit("odds word", `(jsx\\("u",\\{children:)t\\.tch==="lob"\\?"Lob":"Bullet"`, (m) => `${m[1]}t.tch!=="lob"?"Bullet":__slOn?"Normal":"Lob"`);
  edit("saved ball word", `(\\$\\{)(${N}\\.b==="l"\\?"lob":"bullet")(?=\\}\`)`, (m) => `${m[1]}__grWord(${m[2]})`);
  for (const [name, was] of [["Picked off", 40], ["Sacked", 20]]) edit(`day's ${name}`, `(?<=\`${name}: )−${was}(?=, and nothing else counts)`, () => `−${"${"}Math.abs(e.k[0])}`);
  edit("how to: dime", `"A perfect 200 thrown 12 or more yards downfield is a "`, () => `"A great throw (185 or more) 12 or more yards downfield is a "`);
  edit("how to: costs", `Picks cost 40, sacks 20, the hint 50`, () => `Picks cost 20 to 58, sacks 12 or more, the hint 50`);
  edit("how to: rating", `Five plays make your day, shown as an NFL passer rating where 158\\.3 is perfect\\.`, () => `Five plays make your day, shown as a QBR from 0 to 100, where 50 is average.`);
  edit("perfect 200 words", `(he’s open \\$\\{${N}\\(n\\)\\}): (?=\\$\\{r\\?"a look-off)`, (m) => `${m[1]}, `);
  edit("great throws", `"Perfect 200s"`, () => `"Great throws"`);
  // The daily five: remembers what each throw was worth, for the QBR at the end.
  edit("saved throw", `(${N}\\.picks\\[${N}\\.i\\]=\\{r:)(?=t\\.ri!=null)`, (m) => m[1].replace(/r:$/, `qv:__grPack(e,t),r:`));
  edit("loaded throw", `tag:e\\.g,dime:!!e\\.d,`, (m) => `...(e.qv?{qv:e.qv[0]}:{}),${m[0]}`);
  edit("day's throws", `kd:(${N}\\.picks\\[d\\])\\?\\.kd,`, (m) => `${m[0]}...(${m[1]}?.qv?{qv:${m[1]}.qv}:{}),`);
  edit("day's rating", `(${N})\\.jsxs\\("p",\\{className:"fin-rating"`, (m) => `__grDay(${m[1]},e)??${m[0]}`);
  const code = `\nlet __grBusy=0;const __grOdds=${JSON.stringify(odds)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|route|who)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return addReads(js.slice(0, end) + code + js.slice(end));
}

/* eslint-disable */
function helpers() {
function __grWord(k) { return k === "lob" && __slOn ? "normal ball" : k; }
function __grCap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

// The odds on the card, after a play in Player vs Computer (see `odds` at the top). A man who was not the read is never shown with a better chance of the first down than the read.
function __grTrue(P, level) {
  const T = __grOdds.cat[P?.st?.all ? "macAll" : level]; if (!T || !P?.recs || P.odds2 || P.rrv || P.rr0) return; P.odds2 = 1;
  for (const r of P.recs) {
    if (r.blk || !(r.cat > 0)) continue;
    const k = r.depth >= 17 ? "deep" : /^(curl|hitch|comeback|hook|stick|snagsit|sit|teback)$/.test(r.route) ? "stop" : r.depth >= 9 ? "cross" : "short", c = T[k], trap = r.g === "T" && !r.free ? 1 : 0, u = Math.min(1, Math.max(0, (r.cat - .13) / .76)), o = __grOdds;
    const first = Math.min(1, r.conv / r.cat), big = Math.min(1, r.big / r.cat); r.cat = trap ? c[2] : c[0] + (c[1] - c[0]) * u; r.pick *= o.pick[k][trap];
    r.conv = r.cat * (1 - (1 - first) * o.first[k]); r.big = Math.min(r.conv, r.cat * Math.min(1, o.big[k][0] * (big > 0 ? 1 : 0) + big * o.big[k][1]));
  }
  const b = P.recs.find((r) => r.g === "B"); if (b) for (const r of P.recs) if (r.g === "C" || r.g === "T") r.conv = Math.min(r.conv, b.conv);
}

// ---- QBR, 0 to 100 with 50 as average, in the spirit of ESPN's (its exact formula is not public).
// Worth of a spot: the points a team can expect from here, by yards to go, down and distance.
function __grWorth(g, down, togo) { return 5.6 - .062 * Math.min(99, Math.max(1, g)) - [0, 0, .55, 1.3, 2.3][down] - [0, .05, .06, .08, .08][down] * (Math.min(20, togo) - (down === 1 ? Math.min(10, g) : 6)); }
// What one throw or sack added, in points. The passer gets full credit for air yards and half for yards after the catch.
function __grAdd(g, down, togo, kind, y, air, td) {
  const was = __grWorth(g, down, togo);
  if (kind === "int") return -__grWorth(Math.min(99, Math.max(20, 100 - (g - air))), 1, 10) - was;
  const left = g - y, now = td || left <= 0 ? 7 : y >= togo ? __grWorth(left, 1, Math.min(10, left)) : down === 4 ? -__grWorth(100 - left, 1, 10) : __grWorth(left, down + 1, togo - y);
  const add = now - was; if (add <= 0 || y <= 0) return add;
  return add * (.5 + .5 * Math.min(y, Math.max(0, air)) / y);
}
function __grValue(P, e) {
  if (e.run) return null;
  const s = P.sit, y = e.kind === "sack" ? -(e.loss ?? 7) : e.kind === "pbu" ? 0 : Math.round(e.yds ?? 0), g = P.g ?? s.g;
  return __grAdd(g, s.down, s.togo, e.kind, e.td ? g : y, e.kind === "check" ? 0 : e.to?.[1] ?? y, !!e.td);
}
// Early on, two average plays are mixed in so one ball does not decide it.
function __grQbr(sum, n) { return n ? Math.round(1000 / (1 + Math.exp(-4 * ((sum - .24) / (n + 2) + .12)))) / 10 : null; }
// The NFL's official passer rating, 0 to 158.3.
function __grRate(x) { if (!x.a) return null; const c = (v) => Math.min(2.375, Math.max(0, v)); return Math.round((c((x.c / x.a - .3) * 5) + c((x.y / x.a - 3) * .25) + c(x.td / x.a * 20) + c(2.375 - x.i / x.a * 25)) / 6 * 1000) / 10; }
function __grLine(J, r) {
  if (r.qv == null) return null;
  const G = $game, me = G.mode === "vs" && typeof __vs !== "undefined" ? __vs.v?.st?.you : null, list = me ? null : (G.res ?? []).filter((x) => x && x.qv != null), q = me ? __grQbr(me.q ?? 0, me.qn ?? 0) : __grQbr(list.reduce((a, x) => a + x.qv, 0), list.length);
  return J.jsx("p", { className: "gr-q", children: `QBR ${q == null ? "–" : q.toFixed(1)} so far. This play: ${r.qv <= -.05 ? "−" : "+"}${Math.abs(r.qv).toFixed(1)} points.` });
}
// The daily five: value, attempt, catch, yards, touchdown, interception.
function __grPack(R, e) { const got = e.kind === "comp" || e.kind === "check"; return R.qv == null ? undefined : [Math.round(R.qv * 100) / 100, e.kind === "sack" ? 0 : 1, got ? 1 : 0, got ? Math.round(e.yds ?? 0) : 0, got && e.td ? 1 : 0, e.kind === "int" ? 1 : 0]; }
function __grDay(J, d) {
  const list = (d?.recap ?? []).map((x) => x?.qv); if (!list.length || list.some((x) => !Array.isArray(x) || x.length !== 6 || !x.every(Number.isFinite))) return null;
  const s = list.reduce((a, x) => a.map((v, i) => v + x[i]), [0, 0, 0, 0, 0, 0]), rate = __grRate({ a: s[1], c: s[2], y: s[3], td: s[4], i: s[5] });
  return J.jsxs("p", { className: "fin-rating", children: [J.jsx("b", { children: __grQbr(s[0], list.length).toFixed(1) }), J.jsx("span", { children: `QBR${rate == null ? "" : `, passer rating ${rate.toFixed(1)}`}` })] });
}

// ---- the grade
function __grFine(P, e, hint, g) {
  const G = $game, t = P.recs[e.ri], lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), cap = __grCap;
  if (G.mode === "tutorial") return g;
  const extra = g.pts - g.read;   // a pick or a sack: what the hint or the motion took on top
  const sign = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n)}`, opt = P.scoP && P.con?.ro ? P.scoP : null, stay = opt && !opt.go, best = (e.drill || opt && t?.id === __sop[P.con.ro].to) && t && !P.rr ? t : !P.rr && typeof __orBest === "function" ? __orBest(P, e, P.recs.find((r) => r.g === "B")) : P.recs.find((r) => r.g === "B"), who = (r) => (P.rr && r === best ? __rrName(P) : $who(r.id, P.lab)), sec = (v) => `${v.toFixed(2)}s`;
  // Player vs Computer: the men, their best moments and what this throw was worth are measured on the field (reads.mjs).
  const Z = P.rr, T = Z?.top, M = t?.rr, did = Z?.did && Z.did.i === e.ri ? Z.did : null, right = (r) => !!r && (Z ? !!r.rrOk : r === best), T0 = Z?.men.find((m) => m.i === Z.ids[0]), since = Z ? Z.men.find((m) => m.i === Z.ids[0])?.from ?? 99 : best?.o, first1 = Z ? cap(__rrWho(P, Z.ids[0])) : "", clear = !!did && (did.p >= __rrC.open || !!did.miss);
  if (g.tag === "S") {   // A sack costs more the longer the best man had been open, and the more yards it lost.
    const at = e.ran && P.pkT ? P.pkT : P.clockT, had = Math.max(0, at - (Z && Z.men[0].p < __rrC.open ? at : since ?? at)), pts = -Math.round(12 + 13 * lim(had / 3) + .8 * Math.max(0, (e.loss ?? 7) - 7));
    return { ...g, read: pts, pts: pts + extra, sub: sign(pts + extra), lost: `A sack is ${sign(pts)}, and nothing else counts. ${had > .15 && best ? (Z ? `${first1} came open ${had.toFixed(1)}s before that.` : `${cap(who(best))} had been open for ${had.toFixed(1)}s.`) : Z && Z.men[0].p < __rrC.open ? (__rrAny(P) ? "Only a short throw was open." : "Nobody was really open.") : "Nobody had come open yet."}` };
  }
  if (!["comp", "pbu", "check", "int"].includes(e.kind) || (e.kind !== "check" && !t)) return g;
  const done = e.kind === "comp" || e.kind === "check", first = done && (e.td || e.yds >= P.need), say = {};
  // First down: part of the points for part of the way. Just past the line is worth a little less than well past it.
  const conv = !done ? 0 : e.td ? 40 : first ? 34 + Math.round(6 * lim((e.yds - P.need) / 8)) : Math.round(28 * lim(e.yds / P.need));
  if (done) say.chains = e.td ? "touchdown" : first ? `+${e.yds}, ${e.yds > P.need ? `${e.yds - P.need} more than needed` : "just enough"}` : `${sign(e.yds)}, needed ${P.need}`;
  let rank, poor, read, timing, ball, eyes, title, coach, base = { ...g };
  if (e.kind === "check") {
    // The easy throw: safe, so it never scores like a good throw downfield.
    const had = Math.max(0, (e.tRel ?? 0) - (since ?? 9)), left = P.clockT - (e.tRel ?? 0);
    read = Math.max(first && P.sit.down >= 3 ? g.read : 0, Math.round(20 + 20 * lim(e.yds / 10))); timing = Math.round(24 * lim(1 - had / 1.5, .2)); ball = 14; eyes = 12;
    Object.assign(say, { read: "running back, the safe throw", timing: had > .2 && best && !(Z && Z.ids.includes("RB")) ? Z ? `${first1} came open ${had.toFixed(1)}s before` : `${P.lab[best.id]} had been open for ${had.toFixed(1)}s` : left < .3 ? "just before the rush" : "quick and safe", ball: "short and easy", eyes: "short throw, matters less" });
    if (e.cd) { const wrong = e.cd.type !== e.cd.best; ball = wrong ? 9 : 15; say.ball = `${__grWord(e.cd.type)}${wrong ? `, better as a ${__grWord(e.cd.best)}` : ", the right ball"}`; coach = __cdSay(P, e); }
    base = { ...g, timing: 40, ...(coach ? { coach } : {}) };
    if (Z?.ids.includes("RB")) {   // this time the easy throw really was the best one
      read = Math.max(read, 72); timing = Math.max(timing, 30); say.read = Z.ids.length > 1 ? "running back, one of the right men" : "running back, the right man here"; title = first ? "Right read, first down" : "Right read"; coach = `Right read. ${__rrSay(P)}`;
    } else if (Z) coach = `Safe, but ${__rrName(P)} was the better throw. ${__rrSay(P)}`, title = e.td ? "Checkdown TD" : first ? "Checkdown, first down" : "Checkdown";
  } else {
    const m = P.mv, away = m?.rec?.gap ?? 0, out = e.off === "Out of bounds", low = (v) => v.replace(/^the /, "");
    // Read: how good he was next to the best choice, and how much room he had, at the throw and at the catch.
    const g1 = e.sep ?? 2, g0 = e.sep0 ?? g1, room = lim(((g0 + g1) / 2 - .5) / 5), worth = right(t) ? 1 : Z ? lim(1 - (T.v - Math.max(M?.v ?? -9, did?.v ?? -9)) / 2.4, .05, .92) : t.g === "T" && !e.free ? .05 : lim((t.V + .2) / (best.V + .2), .03, .95);
    // A man who was not the plan but really was open, at the throw and at the catch, still counts for something.
    const open = did && did.p < __rrC.open || t.g === "T" && !e.free ? 0 : lim(((g0 + g1 + 3 * Math.min(g0, g1)) / 5 - .8) / 4.5);
    let q = e.drill && !Z ? .3 + .7 * room : right(t) ? .7 + .3 * room : Math.min(.95, worth * (.62 + .23 * room) + open * (.12 * worth + .5 * (1 - worth))); const shot = done && !right(t) && (g.read >= 80 || (e.td && worth > .5));
    if (stay) q = Math.min(q, .4); if (shot && !stay) q = Math.max(q, .5 + .35 * room);                                             // a deep shot that hit
    if (clear && !stay) q = Math.max(q, .36);                                                        // really open: never a bad read, only not the best one
    const never = !!Z && !right(t) && !((M?.p ?? 0) >= __rrC.open); if (never && did && did.p < .35) q = Math.min(q, .42);   // he never came open, and this ball had no chance either
    // Ball: how far from his hands it came down, or how far off his run it took him. Ahead of him is fine: he runs onto it.
    let ahead = 0, side = 0, miss = away;
    if (m && (e.drag || e.ran)) {
      const nat = (t.r0 ?? t) === m.rec.o ? $route(t, m.T) : null, to = e.spot ?? e.to, v = nat ? $route(t, m.T - .1) : null, l = v ? Math.hypot(nat[0] - v[0], nat[1] - v[1]) : 0;
      if (nat) { const x = to[0] - nat[0], y = to[1] - nat[1]; if (l > .3) { ahead = (x * (nat[0] - v[0]) + y * (nat[1] - v[1])) / l; side = Math.sqrt(Math.max(0, x * x + y * y - ahead * ahead)); } else side = Math.hypot(x, y); }
      miss = Math.max(away, Math.hypot(ahead > 0 ? .5 * Math.max(0, ahead - 1.5) : ahead * .8, side * .7));
    }
    if (!done && /thrown$|^Off target$/.test(e.off ?? "")) miss = away + .8;
    const near = Math.hypot((e.spot ?? e.to)[0] - (m?.q?.[0] ?? 26.65), (e.spot ?? e.to)[1] - (m?.q?.[1] ?? -6)), wrong = !!e.tc && !!t.tch && e.tc !== t.tch && !never && !(Z && (__rrSame(Z, t, e) || did && M && (did.p >= M.p - .1 || did.v >= M.v - __rrC.near))), kind = wrong ? (near < 14 ? .88 : .72) : 1;
    const fit = Math.exp(-((Math.max(0, miss - .25) / 2.3) ** 2)), lost = !done && (miss > 6 || out);   // lost: nowhere near anybody
    // Timing: how far from his best moment the ball came out. Nothing is lost from a beat before his break until he has been open for a moment.
    const rel = Z ? e.at ?? e.tRel : e.tRel, a = Z ? (M?.from ?? .35) - .08 : Math.max(.35, t.o - .12), z = Z ? (M?.to ?? 9) + .08 : t.ideal + .04 + (t.hl || 0), d = e.drill && !Z || opt && !Z && right(t) && rel < a || clear && right(t) && did.v >= (M?.v ?? 9) - __rrC.near ? 0 : rel < a ? rel - a : rel > z ? rel - z : 0, time = Math.exp(-((Math.max(0, Math.abs(d) - .03) / .36) ** 1.3)), spoton = Math.abs(d) <= .03;
    // Eyes: how long he looked at the man before throwing. A normal pull costs next to nothing.
    const stare = e.gz ?? e.eyeT ?? 0; let look = e.lock || e.stared ? .2 : lim(1 - (stare - .3) / 1.4, .1); if (e.needLO && !e.auto && !e.lookoff) look *= .6;
    // Good footwork counts for less when he was covered, or when the ball missed him. The notes say so.
    const sq = lim(q / .7), kd = done ? .52 + .48 * sq : .3 + .7 * sq, km = done ? 1 : lost ? .25 : .35 + .65 * fit, k = kd * km;
    read = Math.round(80 * q * (done ? 1 : (e.off === "Dropped" ? .85 : .72) * (lost ? .2 : .4 + .6 * fit))); timing = Math.round(40 * time * k); ball = Math.round(20 * fit * kind * kd * (lost ? .1 : 1)); eyes = Math.round(20 * look * k);
    const tight = did ? !did.miss && did.p < .5 && (done || !e.off || e.off === "Covered") : Math.min(g0, g1) < 1.6 && room < .6, why = lost ? ", but nobody could catch it" : km < .8 ? ", but it missed him" : kd < .85 ? (tight ? ", but he was covered" : ", but he was the wrong man") : "", yd = (v) => `${v.toFixed(1)} yard${v.toFixed(1) === "1.0" ? "" : "s"}`;
    const off = !done && !lost && { Overthrown: " too far", Underthrown: " too short", "Off target": " wide of him" }[e.off];
    const spot = off ? `${e.by} yard${e.by === 1 ? "" : "s"}${off}` : lost ? (out ? "out of bounds" : "nowhere near him") : miss <= .3 ? (ahead > .7 ? "led him just right" : "right on his hands") : ahead < 0 && -ahead >= side ? `${yd(-ahead)} behind him` : ahead > side && ahead > 1.5 ? `${yd(ahead)} ahead of him` : `${yd(Math.max(side, away, miss))} ${side > away ? "to the side of him" : "off"}`;
    rank = e.drill && !Z ? "after he left his route" : stay ? "a hand off was better" : right(t) ? (Z?.ids.length > 1 ? "one of the right choices" : "the best choice") : t.g === "T" && !e.free ? "the trap" : shot ? "a deep shot that hit" : q >= .68 ? "nearly the best choice" : q >= .48 ? "a fair choice" : clear ? "open, but not the best choice" : q >= .28 ? "a weak choice" : "a poor choice"; const gap = (v) => (v >= 20 ? "nobody near him" : `${v.toFixed(1)} yards of room`);
    say.read = `${P.lab[t.id]}, ${rank}, ${Math.abs(g0 - g1) > 1.2 && g0 < 20 && g1 < 20 ? `${gap(g0)} at the throw, ${g1.toFixed(1)} at the catch` : gap(g1)}`;
    say.timing = `${spoton ? (rel < t.o ? "a beat before his break" : "on time") : `${sec(Math.abs(d))} ${d < 0 ? "early" : "late"}`}${why}`;
    say.ball = `${__grWord(e.tc)}, ${spot}${wrong ? `, better as a ${__grWord(t.tch)}` : ""}${lost || km < .8 ? "" : why}${(e.part ?? 0) > .15 ? `, ${e.feet ? "feet not set yet" : e.across ? "across your body" : e.falling ? "falling away" : "on the run"}` : ""}`;
    say.eyes = `${stare < .05 ? "never gave it away" : look > .97 ? `short look, ${sec(stare)}` : `looked at him for ${sec(stare)}`}${why}`;
    // Title and coach's line: the choice first, then what happened, then the biggest thing to fix.
    const parts = [["time", time], ["kind", kind], ["aim", fit], ["eyes", look + .2]].filter((x) => !never || x[0] === "aim").sort((x, y) => x[1] - y[1])[0], bad = parts && parts[1] < .8 ? parts[0] : "", word = { time: d < 0 ? "early" : "late", kind: "wrong ball", aim: done ? "he had to reach" : "off target", eyes: "stared at him" }[bad];
    const choice = e.drill && !Z ? (q >= .5 ? "Scramble drill" : "Forced on the run") : stay ? "Not the time to throw" : right(t) ? "Right read" : q >= .68 ? "Good read" : q >= .28 ? "Not the best read" : "Bad read"; poor = q < .48 && !clear;
    title = done ? (poor ? `${choice}, but it worked` : bad ? `${choice}, ${word}` : first ? `${choice}, good throw` : `${choice}, short`) : `${choice}, ${e.kind === "int" ? "picked off" : e.off === "Dropped" ? "dropped" : e.off && e.off !== "Covered" ? "off target" : "broken up"}`;
    const other = stay ? "The man you watched stayed for the pass. That was the time to hand off." : best && !right(t) && !(e.drill && !Z) ? (t.g === "T" && !e.free ? `That was the trap: a defender sat in his lane. ${cap(who(best))} was the throw.` : poor ? `${cap(who(t))} was ${Z && !__rrAny(P) && tight ? "covered, and nobody else was really open" : tight ? "covered" : Z && !done && e.off && e.off !== "Covered" ? "not the best choice" : q < .28 ? "a poor choice" : "a weak choice"}. ${cap(who(best))} was ${Z && T0.p < __rrC.open ? "the best chance" : "the throw"}.` : `${shot ? "You took the deep shot and hit it." : q >= .68 ? "Good choice." : clear && q < .55 ? `${cap(who(t))} was open.` : "Fair choice."} ${cap(who(best))} was ${q >= .68 ? "a little better" : "the better throw"}.`) : e.drill && !Z ? (q >= .5 ? "The play broke down and he worked open for you." : "The play broke down, but he was not open.") : "Right read.";
    const fix = { time: `You threw it ${sec(Math.abs(d))} too ${d < 0 ? "early" : "late"}.`, kind: t.tch === "lob" ? `A ${__grWord("lob")} was better here: more air, and he runs onto it.` : "A bullet was better here: it gets there before the defender does.", aim: `The ball was ${lost ? "too far away" : spot}.${(e.part ?? 0) > .15 ? (e.feet ? " Your feet were not set yet." : " That is the price of throwing on the run.") : ""}`, eyes: "You looked at him too long, and the defense saw it." }[bad];
    coach = done ? [other, poor ? "It worked this time." : "", fix ?? (first ? "" : "Short of the first down.")] : [other, e.off === "Covered" && typeof __ldSay === "function" && __ldSay(e, P.lab[t.id], e.kind) ? __slWhy(P, e).replace(/^\S.*?\. /, "") : e.kind === "int" ? "The defender got to the ball first." : e.off === "Dropped" ? "The ball was there and he dropped it." : e.off && e.off !== "Covered" ? (typeof __slWhy === "function" ? __slWhy(P, e).replace(/^Incomplete\. /, "") : "The ball missed him.") : "The defender got there with the ball.", e.kind !== "int" && e.off && !/^(Covered|Dropped)$/.test(e.off) ? "" : fix ?? ""];
    coach = coach.filter(Boolean).join(" ");
    if (e.rbk && !done && G.mode === "vs") {   // it was for the running back, not for the receiver next to him
      const wide = e.off && !/^(Covered|Dropped)$/.test(e.off), what = e.kind === "int" ? "picked off" : e.off === "Dropped" ? "dropped" : wide ? "off target" : "broken up"; poor = false; rank = "the safe throw"; title = `Checkdown, ${what}`;
      say.read = "running back, the safe throw"; say.timing = "quick"; say.ball = what; say.eyes = "short throw, matters less"; read = Math.min(read, 14); timing = Math.min(timing, 10); ball = Math.min(ball, 6); eyes = Math.min(eyes, 6);
      const ok = Z?.ids.includes("RB"); q = ok ? .85 : .25; if (ok) { title = `Right read, ${what}`; read = e.off === "Dropped" ? 50 : 34; timing = 24; say.read = "running back, the right man here"; }
      coach = (ok ? "Right read. " : "") + (e.cd && e.rbk < 2 && __cdSay(P, e) ? __cdSay(P, e) : e.rbk > 1 && !ok ? "You keep throwing it to the back, and they were waiting for it. Look downfield first." : e.kind === "int" ? "The defender got there first." : e.off === "Dropped" ? "The ball was there and he dropped it." : wide ? "The ball missed the back." : "The man on the back got there with the ball.");
    }
    if (did?.away) {   // nobody was meant to catch it
      const had = T0.p >= __rrC.open && since < did.t; title = "Thrown away"; read = had ? 6 : 24; timing = ball = eyes = 0; poor = had; rank = "thrown away";
      say.read = "nobody, you threw it away"; say.timing = had ? `${first1} came open ${(did.t - since).toFixed(1)}s before` : "before anybody was open"; say.ball = "out of bounds"; say.eyes = "no throw to hide";
      coach = !__rrAny(P) ? "You threw it away. Nobody was really open, so that was the right thing to do." : had ? `You threw it away, but ${__rrWho(P, Z.ids[0])} was open.` : T0.p >= __rrC.open ? `You threw it away. ${first1} was about to come open.` : "You threw it away. Only a short throw was open.";
    }
    base = { ...g, timing: Math.abs(d) < .12 ? 40 : Math.round(40 * time) };
    if (e.kind === "int") {   // A pick always hurts. Throwing it to a covered man hurts the most.
      if (e.rbk && !Z) q = .5; const pts = -Math.round(20 + 38 * (1 - q));
      return { ...g, read: pts, pts: pts + extra, sub: sign(pts + extra), title, coach, say, rank, poor, base: { ...base, title, coach, pts: pts + extra }, lost: `A pick is ${sign(pts)}, and nothing else counts.${e.rbk && !Z?.ids.includes("RB") ? "" : ` ${q < .48 ? "It costs more when he was the wrong man." : right(t) && !e.rbk || e.rbk && Z?.ids.includes("RB") ? "It costs less when he was the right man." : "It costs less when he was nearly the right man."}`}` };
    }
  }
  let sum = read + timing + ball + eyes + conv + g.mot + (g.hint ?? 0) + (g.hit ?? 0); const most = g.hint ? 200 + g.hint : 200;
  const prot = g.prot < 0 ? g.prot : P.prot === "max" && P.pk.fam === "blitz" ? lim(most - sum, 0, 10) : 0; sum += prot;
  const tag = e.kind === "check" ? g.tag : done && sum >= 185 && !g.hint ? "P" : sum >= 120 && done ? "G" : "M", dime = tag === "P" && (e.to?.[1] ?? 0) >= 12;
  if (tag === "P") { title = dime ? "Dime" : "Great throw"; coach = sum >= 200 ? "Perfect. Nothing to fix." : `${dime ? "That’s a dime" : "Great throw"}. Right man${timing >= 36 ? ", right time" : ""}${ball >= 17 ? ", right ball" : ""}.`; if (!right(t)) coach = Z && !e.td && !(e.yds >= 20) ? `Great throw. ${cap(who(best))} was worth a little more.` : `Great throw. ${Z ? cap(__rrName(P, "and")) : cap(who(best))} ${Z?.ids.length > 1 ? "were" : "was"} open too, but you hit the big one.`; }
  else if (g.hit) coach = undefined, title = undefined;   // a big hit on the receiver keeps the site's own words
  const more = title ? { title, coach } : coach && e.kind === "check" ? { coach } : {};
  Object.assign(base, { tag, dime, pts: sum }, more);
  return { ...g, read, timing, touch: ball, eyes, conv, prot, pts: sum, tag, dime, sub: `${tag === "P" ? (dime ? "Dime! " : "Great throw! ") : ""}${sign(sum)}`, say, rank, poor, base, ...more };
}
// The "Why?" list, from the same measurements as the points.
function __grWhy(x, c, r) {
  if (c.P.rr) {   // the men and the words come from the field
    const reads = __rrReads(c.P), you = __rrYours(c.P, c.e), rows = x.rows.filter((o) => o.k !== "Most open" && o.k !== "The answer").map((o) => (o.k === "Reads" ? { ...o, m: c.P.rr.did?.away ? "" : c.P.rr.ids.includes(c.P.rr.did?.i) ? "+" : c.P.rr.did ? "−" : "", t: `${reads}${you ? ` ${you}` : ""}` } : o.k === "Pressure" ? { ...o, t: __rrFits(c.P, o.t.replace(/: throw it there right away/, "")) } : typeof o.t === "string" ? { ...o, t: __rrFits(c.P, o.t) } : o));
    if (r?.say?.eyes && c.e.kind !== "check") rows.splice(1, rows.filter((o) => ["Timing", "Eyes", "Ball"].includes(o.k)).length, ...[["Timing", r.timing, 40, r.say.timing], ["Ball", r.touch, 20, r.say.ball], ["Eyes", r.eyes, 20, r.say.eyes]].map(([k, v, most, t]) => ({ m: r.tag === "X" ? "" : v >= most * .8 ? "+" : v < most * .55 ? "−" : "", k, t: `${__grCap(t)}.` })));
    return { lead: `${r?.coach && !r.coach.includes(__rrSay(c.P)) ? `${r.coach} ` : ""}${__rrSay(c.P)}`, rows: rows.filter((o, i) => rows.findIndex((q) => q.k === o.k) === i) };
  }
  if (!r?.say?.eyes || c.e.kind === "check") return x;
  const P = c.P, t = P.recs[c.e.ri], b0 = P.recs.find((o) => o.g === "B"), b = typeof __orBest === "function" ? __orBest(P, c.e, b0) : b0, pc = (v) => `${Math.max(1, Math.round(v * 100))}%`, end = (s) => `${__grCap(s)}.`, int = r.tag === "X";
  const mark = (v, most) => (v >= most * .8 ? "+" : v < most * .55 ? "−" : ""), rows = x.rows.filter((o) => !["Timing", "Eyes", "Ball"].includes(o.k)).map((o) => o.k !== "Reads" ? o : { ...o, m: t === b ? "+" : r.poor ? "−" : "", t: o.t.replace(/ You .*$/, "") + (!t ? " You threw to the running back, the safe throw." : t === b ? "" : ` You threw to ${$who(t.id, P.lab)}, ${r.rank}.`) }), at = Math.max(0, rows.findIndex((o) => o.k === "Reads") + 1);
  rows.splice(at, 0, { m: int ? "" : mark(r.timing, 40), k: "Timing", t: end(r.say.timing) }, { m: int ? "" : mark(r.touch, 20), k: "Ball", t: end(r.say.ball) }, { m: int ? "" : mark(r.eyes, 20), k: "Eyes", t: end(r.say.eyes) });
  const odds = b ? `${t === b ? "On time, his" : `The best throw was ${$who(b.id, P.lab)}, whose`} ${b.rn.toLowerCase()} gets the first down ${pc(b.conv)} of the time, 20 yards or more ${pc(b.big)}, and is picked off ${pc(b.pick)}.` : "";
  return { lead: `${r.coach ?? x.lead} ${odds}`.trim(), rows };
}
// Eyes, for throws you aim yourself: seconds spent looking at the side you threw to, up to the release.
function __grLook(t) {
  __rrLive(t); const G = $game, P = G.P; if (!P || P.gzOff) return;
  if (G.phase === "live") { const k = P.lk?.q; const x = k?.length ? k[k.length - 1] : null; (P.gz ??= []).push(x && x[2] ? [t, x[1]] : [t, null]); return; }
  if (G.phase !== "flight" || !G.ev || !P.gz) return;
  P.gzOff = 1; const x = (P.sl?.to ?? G.ev.to ?? [])[0]; if (x == null) return;
  let i = P.gz.length - 1, from = P.gz[i]?.[0] ?? 0; const end = from; while (i >= 0 && P.gz[i][1] != null && Math.abs(P.gz[i][1] - x) < 5) from = P.gz[i--][0];
  G.ev.gz = Math.max(0, end - from);
}
}
