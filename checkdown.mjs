// The checkdown in Player vs Computer: pick bullet or lob for the running back, as for any receiver. Called by fake.mjs, which goes on last. Written up in MOVEMENT.md.
// The daily five and the tutorial keep the site's one soft throw.
export const checkdown = {
  lob: { free: .26, speed: 17, arc: [2.2, .15] },          // seconds in the air: free + yards / speed; how high it goes over the straight line: so much, plus this per yard
  bullet: { free: .14, speed: 29 },
  // A bullet goes by at head height. A man this close to its path (yards) can get a hand on it, this often when he is right in it; not in the first and last yards.
  lane: { wide: 1, DL: .3, LB: .45, S: .4, CB: .4, from: 1.1, to: 1.3 },
  hard: { near: 5.5, full: 2.5, drop: .16 },                 // a bullet from closer than this is hard to catch, down to this distance; share dropped then
  look: { after: .75, over: .5, drop: .3 },                // he sees the ball well this long after he turns his head; caught sooner than that, up to this share is dropped
  soft: .08,                                                // how much a man near the catch counts next to a throw downfield, while they are not sitting on it
  after: { bullet: .16, lob: .03, drag: 0, from: .6, full: 2 },  // he catches it on the move and they still have to find him: men this far off (yards) need so many seconds more to break on him. Dragged throws: times drag, which keeps them worth what they were
  run: { off: .5, hard: [.15, .4] },                                                  // on the move: a tapped ball to him lands this share as far off as one downfield would, since he is close and in plain sight. hard: how much less a bullet is worth there in the suggestion, always and across his body
  worth: { base: 3.4, room: .75, most: 5 },                  // the suggestion: yards he gets when caught, plus this per yard of room up to this much room
  cpu: { rookie: .6, pro: .75, allpro: .85, mac: .93 },     // the computer picks the better ball this often
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addCheckdown(js) {
  if (!js.includes("function __mvPass(") || !js.includes("function __paHold(")) throw new Error("checkdown: add movement and play fakes first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`checkdown: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m; };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);

  // ---- the four ways to throw: the site's own names
  const [, tap, hold, look] = find("tap", `function (${N})\\(e\\)\\{if\\(__slActive\\(\\)\\)return;if\\(!(${N})\\(\\)\\)return (${N})\\(e\\);if\\(`);
  const up = find("let go", `function (${N})\\(\\)\\{if\\(!\\(!(${N})\\|\\|\\2\\.up\\)\\)\\{`)[1];
  const pick = find("pick", `function (${N})\\(e\\)\\{if\\(${N}\\(\\),${h}\\.phase!=="live"\\|\\|${h}\\.aim==null\\)return;`)[1];
  const dump = edit("easy throw", `function (${N})\\(\\)\\{(?=if\\(__paHold\\(\\{dump:1\\}\\)\\)return;)`, (m) => `${m[0]}if(__cdTap())return;`)[1];
  edit("key", `(${N})==="5"\\|\\|\\1==="c"\\?${esc(dump)}\\(\\):`, (m) => m[0].replace("?", "?__cdKey(s)||"));
  edit("key let go", `(${N}=(${N})=>void\\()(${N}\\(\\2\\))&&${esc(up)}\\(\\)\\)`, (m) => `${m[1]}(${m[3]}||__cdLet(${m[2]}))&&${up}())`);

  // ---- buttons
  edit("his button", `(className:)(${N})\\.ck\\?"ck":"ck off",("data-i":"R",disabled:!${N},"aria-disabled":!\\2\\.ck\\|\\|void 0,)onClick:\\(\\)=>(\\2\\.ck\\?)${esc(dump)}\\(\\):`,
    (m) => `${m[1]}${m[2]}.ck?${H}.aim==="R"?"ck held":"ck":"ck off",${m[3]}...__cdPress(),onClick:(k)=>${m[4]}__cdClick(k)||${dump}():`);
  edit("three wide", `(${N}\\.ck&&!${N})(\\?"touch wck")`, (m) => `${m[1]}&&${H}.aim!=="R"${m[2]}`);
  edit("his quick button", `(${N}\\.ck&&!${N})(&&${N}\\.jsxs\\("button",\\{className:"ckq")`, (m) => `${m[1]}&&${H}.aim!=="R"${m[2]}`);
  for (const type of ["bullet", "lob"]) edit(`${type} label`, `children:(?=__hitchLabel\\("${type}"\\)\\?\\?)`, (m) => `style:__cdLabel("${type}")?{display:"block",whiteSpace:"nowrap",fontSize:"11px",textAlign:"center"}:void 0,${m[0]}__cdLabel("${type}")??`);
  edit("his line on the card", `(className:"rt",children:)"Checkdown"(\\}\\),(${N})\\.jsx\\("span",\\{className:"bd",children:(?:(?:${N})&&|\\[e\\.rr\\?))`, (m) => `${m[1]}__cdCard(${m[3]})${m[2]}`);
  // A ball for him that nobody caught: the card and the tape say it was for him, not for the receiver next to him.
  edit("card, whose throw", `(${N}=(?:${N}\\.P|__rrView\\(${N}\\.P\\)),${N}=)(${N}\\.ev)(,${N}=${N}\\.useMemo\\(\\(\\)=>\\(\\{P:)`, (m) => `${m[1]}__cdEv(${m[2]})${m[3]}`);
  edit("card, his row", `(mine:(${N})\\.kind==="check")(,share:)`, (m) => `${m[1]}||!!${m[2]}.rbk${m[3]}`);
  edit("card, one line", `(${N})\\.kind==="check"(\\?"You checked it down to the RB\\.")`, (m) => `(${m[1]}.kind==="check"||${m[1]}.rbk)${m[2]}`);
  edit("tape", `(else if\\()((${N})\\.kind==="check")(\\)${N}\\.push\\(\\{t:[^{}]{0,40},title:"Your throw",text:\`You checked it down to the RB)\\. Safe, and `, (m) => `${m[1]}${m[2]}||${m[3]}.rbk${m[4]}\${__cdFate(${m[3]})}`);
  let bodies = 0; js = js.replace(/P\.recs\[((?:G\.)?ev)\??\.ri\] === (e|m)\b/g, (m, ev, who) => (bodies++, `__cdTo(P, ${ev}) === ${who}`)).replace(/const r = P\.recs\[G\.ev\?\.ri\]/g, () => (bodies++, "const r = __cdTo(P, G.ev)"));
  if (bodies < 8) throw new Error("checkdown: the players' poses not found");

  // ---- words
  edit("keys, tap or hold", `"Lob to that receiver; hold or press twice for a bullet"\\],\\[\\["C"\\],"Check it down to the RB"\\]`, (m) => `${m[0].slice(0, -26)}__cdOn()?"Lob to the RB; hold or press twice for a bullet":"Check it down to the RB"]`);
  edit("keys, pause", `(\\["L"\\],"Lob"\\],\\[\\["C"\\],)("Check it down to the RB")\\]`, (m) => `${m[1]}__cdOn()?"Running back: then B or L, or C again":${m[2]}]`);
  edit("keys, pro", `(\\[\\["C"\\],)("Check it down")\\]`, (m) => `${m[1]}__cdOn()?"Running back: then B or L, or C again":${m[2]}]`);

  const lists = js.split('["C or 5","Check it down to the RB"]'); if (lists.length !== 4) throw new Error("checkdown: how to play not found");
  const how = (more) => `["C or 5","Check it down to the RB. Player vs Computer: ${more}"]`;
  js = lists[0] + how("then B or L as for any receiver, or C again for the suggested ball") + lists[1] + how("press for a lob, hold or press twice for a bullet") + lists[2] + how("then B or L as for any receiver, or C again for the suggested ball") + lists[3];
  edit("how to play", `( He’s never the best read\\.)"\\]`, (m) => `${m[1]}"," In Player vs Computer you pick bullet or lob for him too. A bullet gets there sooner, so he has more room. A lob goes over a man in the way and is easier to catch."]`);

  const code = `\nconst __cg={get tap(){return ${tap}},get hold(){return ${hold}},get look(){return ${look}},get up(){return ${up}},get pick(){return ${pick}}};\nconst __cd=${JSON.stringify(checkdown)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(tap|hold|look|up|pick)\b/g, "__cg.$1").replace(/\$(game|safety|duel|draw|say|pass|route|engine|who)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
function __cdOn() { const G = $game; return G.mode === "vs" && !$safety && !$duel && G.screen === "game" && typeof __vs !== "undefined"; }
// The back as somebody you can throw to: the same shape as a receiver. He sits next to the list of receivers, not in it, so nothing else counts him.
function __cdMan(P) {
  if (!P?.ck) return null;
  if (P.recs.R?.ck !== P.ck) {
    const n = Math.max(0, Math.round((P.ck.t0 ?? 0) * 120)), s = []; for (let i = 0; i < n; i++) s.push(P.ck.s[0], P.ck.s[1]);
    const R = { id: "R", ck: P.ck, key: "CHECK", route: "check", rn: "Checkdown", rn0: "Checkdown", path: P.ck.path, depth: 0, ord: 9, stop: 1, g: "C", s: s.concat(P.ck.s) };
    Object.defineProperties(R, { p: { get: () => P.rb.p }, tch: { get: () => __cdBest(P) } }); P.recs.R = R;
  }
  return P.recs.R;
}

// ---- picking the ball, the way each throwing style does it for a receiver
function __cdTap(key) {
  const G = $game, P = G.P; if (!__cdOn()) return false;
  if (G.phase !== "live" || !__cdMan(P) || P.hitch || P.paWait || P.ru || P.tk) return true;
  if (__mvCpu() || __slActive()) { P.spHold = null; __cdThrow(P); return true; }
  if ($hold()) $tap("R");
  else if (G.aim === "R") { if (key || performance.now() - (G.frozeAt ?? 0) > 300) $pick(P.recs.R.tch); }
  else { G.frozeAt = performance.now(); $look("R"); }
  return true;
}
function __cdKey(e) { return __cdOn() ? e.repeat || __cdTap(1) : false; }
function __cdLet(e) { return __cdOn() && /^[c5]$/i.test(e.key); }
// His button: pressed and let go in "tap or hold", a plain click in the other styles.
function __cdPress() { return __cdOn() && $hold() ? { onPointerDown: (e) => { e.button || __cdTap(); }, onPointerUp: () => $up(), onPointerCancel: () => $up() } : {}; }
function __cdClick(e) { if (!__cdOn() || !$hold()) return false; if (e.detail === 0) { __cdTap(); $up(); } return true; }
// Right away, with the better ball. The computer sometimes picks the other one.
function __cdThrow(P) { let type = P.recs.R.tch; if (__mvCpu() && __mvLuck(P, 31) > (__cd.cpu[__mvLevel()] ?? .75)) type = type === "lob" ? "bullet" : "lob"; $pass("R", type, true); }
function __cdLabel(type) { const G = $game; return G.aim === "R" && G.P?.recs.R?.tch === type ? "Suggested" : null; }
function __cdTo(P, e) { return e?.rbk ? P.rb : P.recs[e?.ri]; }
function __cdEv(e) { return e?.rbk ? { ...e, ri: null, off: undefined, right: true } : e; }
function __cdFate(e) { return !e.rbk ? ". Safe, and " : `. ${e.kind === "int" ? "It was picked off" : e.off === "Dropped" ? "He dropped it" : e.off === "Covered" ? "It was broken up" : "The ball missed him"}, and `; }
function __cdCard(J) { const b = $game.ev?.cd?.best; return b && __cdOn() ? ["Checkdown", " ", J.jsx("u", { children: b !== "lob" ? "Bullet" : __slOn ? "Normal" : "Lob" }, "u")] : "Checkdown"; }

// ---- what each ball is worth right now
const __cdRamp = (x, a, z) => Math.min(1, Math.max(0, (x - a) / (z - a)));
function __cdAir(q, to, type, wx) {
  const c = __cd[type], far = Math.hypot(to[0] - q[0], to[1] - q[1]);
  if (__slActive()) { let lo = __sl.dead, hi = __sl.max; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; __slFly(m, type !== "lob").far < far ? lo = m : hi = m; } return __slFly(hi, type !== "lob").f; }   // dragged: that style's own ball
  return (c.free + far / c.speed) * (type === "lob" ? (wx === 1 ? 1.12 : 1) : wx === 2 ? 1.1 : 1);
}
// Who stands in the ball's way: how likely he is to get a hand on it, and when and where.
function __cdLane(P, q, to, t0, f, type) {
  if (type === "lob") return { p: 0 };
  const c = __cd.lane, x = to[0] - q[0], y = to[1] - q[1], l = Math.hypot(x, y) || 1; let miss = 1, top = null;
  for (const d of P.defs) {
    const v = d.lp ? [(d.p[0] - d.lp[0]) / __mvK, (d.p[1] - d.lp[1]) / __mvK] : [0, 0], at = (t) => [d.p[0] + v[0] * Math.min(t, .25), d.p[1] + v[1] * Math.min(t, .25)];
    let p = at(0), a = 0; for (let i = 0; i < 3; i++) { a = ((p[0] - q[0]) * x + (p[1] - q[1]) * y) / l; p = at(Math.min(1, Math.max(0, a / l)) * f); }
    const off = Math.abs((p[0] - q[0]) * y - (p[1] - q[1]) * x) / l; if (a < c.from || a > l - c.to || off >= c.wide) continue;
    const k = (c[d.lab] ?? c.S) * (1 - (off / c.wide) ** 2); miss *= 1 - k; if (!top || k > top.k) top = { k, d, u: a / l };
  }
  return { p: 1 - miss, ...(top ? { d: top.d, u: top.u } : {}) };
}
// How sure his hands are: a hard ball from close up, or one that is there before he has turned to look.
function __cdHands(P, far, t0, f, type) {
  const c = __cd, seen = P.pa ? __paTm(P).out - .05 : .5, near = type === "lob" ? 0 : c.hard.drop * __cdRamp(c.hard.near - far, 0, c.hard.near - c.hard.full), late = c.look.drop * __cdRamp(seen + c.look.after - (t0 + f), 0, c.look.over);
  return { near, late, p: (1 - near) * (1 - late) };
}
function __cdSpot(P, type) {
  const q = P.qb.p, R = __cdMan(P); let f = .6, to = R.p; for (let i = 0; i < 4; i++) { to = $route(R, $game.t + f); f = __cdAir(q, to, type, P.sn.wx); }
  return { to: [Math.min(52.3, Math.max(1, to[0])), Math.min(P.g + 9, to[1])], f };
}
// Plays both balls ahead. Everything the outcome depends on is in here, so the suggestion is right as often as it can be.
function __cdLook(P, type, to, f) {
  const t0 = $game.t, q = P.qb.p; if (!to) ({ to, f } = __cdSpot(P, type));
  const T = t0 + f, rec = __mvCatch(P, P.rb, to, t0, T), fl = __mvFlight(P, to, t0, T, rec), lane = __cdLane(P, q, to, t0, f, type), hands = __cdHands(P, Math.hypot(to[0] - q[0], to[1] - q[1]), t0, f, type), d = fl.defs[0];
  const room = Math.min(__cd.worth.most, ...fl.defs.map((k) => Math.hypot(k.p[0] - rec.p[0], k.p[1] - rec.p[1]))), tight = d ? Math.max(0, __mv.touch - d.gap) / __mv.touch : 0, w = __cd.worth;
  let p = (1 - lane.p) * hands.p * (1 - (__slActive() ? .8 : __cd.soft) * tight);
  const run = __orPart(P); if (run && type !== "lob" && !__slActive()) p *= 1 - run * (__cd.run.hard[0] + __cd.run.hard[1] * __pkAcross(P, [(to[0] - q[0]) / (Math.hypot(to[0] - q[0], to[1] - q[1]) || 1), 0]));
  return { type, to, lane, hands, room, tight, p, v: p * (w.base + w.room * room + Math.min(3, to[1]) * .5) };
}
function __cdBest(P) {
  const G = $game, m = P.cdM; if (m && (G.phase !== "live" || Math.abs(G.t - m.t) < .1)) return m.best; if (G.phase !== "live") return "lob";
  const lob = __cdLook(P, "lob"), bullet = __cdLook(P, "bullet"); P.cdM = { t: G.t, lob, bullet, best: bullet.v > lob.v ? "bullet" : "lob" }; return P.cdM.best;
}

// ---- the throw itself (called from __mvThrow for every ball meant for the back)
function __cdPlan(P, o, r) {
  if (!__cdOn() || !__cdMan(P)) return null;
  const q = P.qb.p, best = __cdBest(P), other = P.cdM[o.type === "lob" ? "bullet" : "lob"], me = __cdLook(P, o.type, o.to, o.f), lane = me.lane;
  const tip = !o.out && lane.d && __mvLuck(P, 32) < lane.p ? { d: lane.d, u: lane.u } : null;
  return { tip, lane: !o.out && lane.d ? lane.p : 0, hands: me.hands.p, soft: o.jump || o.drag && !o.back ? 1 : __cd.soft, e: { type: o.type, best, tip: tip ? tip.d.lab : "", lane: P.cdM.bullet.lane.p, who: P.cdM.bullet.lane.d?.lab, near: me.hands.near, late: me.hands.late, room: me.room, more: other.room - me.room } };
}
// A tipped ball: everybody was still running to where it was going, so the play is cut short at the hand that hit it.
function __cdCut(P, f, rec, o, tip) {
  const len = Math.hypot(o.to[0] - P.qb.p[0], o.to[1] - P.qb.p[1]) || 1, q = P.qb.p, frac = o.fly ? Math.log(1 - tip.u * (1 - __sl.drag ** o.fly.n)) / Math.log(__sl.drag) / o.fly.n : tip.u, n = Math.max(6, Math.min(f.n, Math.round(f.n * frac)));
  f.n = n; f.T = f.t0 + n * __mvK;
  for (const [e, a] of f.paths) { const i = Math.min(a.length, n) - 1, j = Math.max(0, i - 3); a.length = i + 1; f.end.set(e, { p: a[i], v: i > j ? [(a[i][0] - a[j][0]) / ((i - j) * __mvK), (a[i][1] - a[j][1]) / ((i - j) * __mvK)] : [0, 0] }); }
  for (const k of f.defs) Object.assign(k, f.end.get(k.d)); Object.assign(rec, f.end.get(P.rb));
  const at = f.end.get(tip.d), res = { kind: "pbu", off: "Covered", two: 1, dive: false, contest: false, d: { d: tip.d, lab: tip.d.lab, gap: .4, mine: false, p: at.p, v: at.v } };
  return { res, at: o.to, f: n * __mvK, to: [q[0] + (o.to[0] - q[0]) * tip.u, q[1] + (o.to[1] - q[1]) * tip.u], fly: o.fly ? { ...o.fly, n: Math.max(3, Math.round(n * __mvK * 60)), f: n * __mvK } : undefined };
}

// ---- what the card says, only when bullet or lob made the difference
function __cdSay(P, e) {
  const c = e.cd; if (!c) return ""; const lob = __grWord("lob"), A = `A ${lob}`, man = (l) => ({ DL: "rusher", LB: "linebacker", CB: "corner" })[l] ?? "safety", done = e.kind === "check", d = man(e.pm?.lab);
  if (c.tip) return `The ${man(c.tip)} got a hand on it. ${A} goes over him.`;
  if (!done && e.off === "Dropped") return c.near > .08 ? `Too hard from that close, and he dropped it. ${A} is easier to catch.` : c.late > .08 ? (c.type === "lob" ? "He had not turned around yet. Give him a moment." : `He had not turned around yet. ${A} gives him time.`) : "The ball was there and he dropped it.";
  if (!done && c.type === "lob" && e.pm && c.more > .6) return `The ${lob} hung, and the ${d} got there with it.${c.best === "lob" ? "" : " A bullet beats him."}`;
  if (!done) return "";
  const after = (e.yds ?? 0) - (e.to?.[1] ?? 0);
  if (c.type === "lob") return c.lane > .2 && c.best === "lob" ? `The ${lob} went over the ${man(c.who)} in the way.` : c.best !== "lob" && c.more > .8 && after < 2.5 && !e.td ? `The ${lob} hung, so they were on him at once. A bullet gives him more room.` : "";
  return c.best !== "lob" && c.more < -.8 && after >= 3 && e.yds >= 5 ? "The bullet got there early, so he had room to run." : "";
}
}
