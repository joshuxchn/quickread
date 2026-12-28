// Who really was the right man. Pasted in by grades.mjs. Written up in GRADES.md under "The right read".
// Player vs Computer only. The play on the field is played ahead on a copy, with the game's own steps, throws, catches and runs after the catch:
// every man, every moment before the rush gets home, a normal ball and a bullet. The best expected result wins. Nothing here changes how the play itself goes.
export const reads = {
  from: .35, step: .15,          // seconds: the first moment looked at, and the time between two looks
  far: [3, 62], fit: 1.5,        // yards: throws that are possible, and how far off the route a ball may land
  miss: [1.2, .72],              // a usual player's small misses, in yards: too long or short, to the side
  luck: 10,                      // how many different lucks a throw is asked with in the first look
  tops: 3,                       // moments per man that are looked at closely
  more: 6,                       // moments that only looked good from afar and get a closer look before the rounds start
  rounds: [[6, 4, 3], [6, 4, 4], [8, 3, 4], [8, 3, 5], [10, 2, 5]],   // then the best few men again: throws, men, runs after the catch
  near: .2,                      // two men this close in points are both right
  safe: [.75, .5, .2, .2],       // the best man is caught less often than `open`, or this much (the last number) less often than somebody else: a man caught this often, at most so many points behind him and worth at least so much, is right too
  tight: [1.15, .75, .75, .2, .9],   // the best man has a defender this close when the ball comes down: somebody caught this often with nobody that close, at most so many points behind and worth at least so much, is right too and is named first
  clear: 4, seen: .15,           // yards of room that look wide open, and what that is worth between two men who are as good
  most: 3,                       // never more right men than this
  sure: .6,                      // a man named besides the best one is caught at least this often
  open: .6,                      // caught this often at his best moment: open
  slice: [6, 10], wait: 20,       // milliseconds of work at a time: before the snap, after the throw; and the pause in between
  slow: [.35, 14, 24],            // on a slow phone the pauses in between get longer by themselves: then this share of the pause is worked, up to so many milliseconds before the snap and after the throw
  hold: 1500,                    // milliseconds the whistle waits for the answer when it is not ready, so nothing freezes
  go: 40,                        // milliseconds the check of a play may still take when it is needed right now
  last: 120,                     // milliseconds it may still take in one go when the play is over and it is not done; after that only the likely men are looked at
  stop: 250,                     // and never much longer than this on a very slow phone
  late: 150,                     // seconds left in the game from which the score counts
  weak: [.4, -.1],                // a play is only offered when its best man is caught this often and is worth this many points
};
const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

// edit: the one from grades.mjs. Exactly one match, or it stops.
export function addReads(js) {
  const find = (what, src) => { const hits = [...js.matchAll(new RegExp(src, "g"))]; if (hits.length !== 1) throw new Error(`reads: expected one match for "${what}", found ${hits.length}`); return hits[0]; };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m; };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const $ = {
    step: find("step", `function (${N})\\(\\)\\{const e=${h}\\.P;if\\(${h}\\.phase==="motion"`)[1],
    setup: find("set up snap", `function (${N})\\(\\)\\{${h}\\.prev=null,${h}\\.prevB=null,${h}\\.prot="base"`)[1],
    subs: find("subscribe", `function ${N}\\(e\\)\\{return (${N})\\.add\\(e\\),\\(\\)=>\\{${N}\\.delete\\(e\\)\\}\\}`)[1],
    cam: find("camera", `(${N})\\.oy=${h}\\.camT=__slView\\(\\)`)[1],
  };
  edit("quiet copy", `(function ${N}\\(\\)\\{if\\()(?=!${N}\\|\\|!${N}\\)return null;if\\(!${N}\\)\\{const e=globalThis\\.AudioContext)`, (m) => `${m[1]}__rrOn||`);   // no sounds from the copy
  // While a throw is only being asked about, it stops at the spot where the ball would come down.
  edit("asking", `function __mvThrow\\(P, o\\) \\{`, (m) => `${m[0]} if (__rrAsk) { __rrAsk.o = o; return; }`);
  // ---- everything that names a right man reads the same answer: after the play the site's own words get a copy of the play with the measured men in it.
  edit("overlay", `(function ${N}\\(\\)\\{const e=)${h}\\.P;(?=e\\.defs\\.forEach\\(t=>\\{if\\(!t\\.role\\.z\\)return)`, (m) => `${m[1]}__rrView(${H}.P);`);
  edit("ring", `if\\(t\\.g!=="B"\\)return;(?=const n=${N}\\(t,t\\.ideal\\))`, () => `if(!(e.rr?t.rrOk:t.g==="B"))return;`);
  edit("tape", `beats:(${N})\\(${h}\\.P,${h}\\.ev,${h}\\.recEnd\\)`, (m) => `beats:__rrTape(${m[1]}(__rrView(${H}.P),${H}.ev,${H}.recEnd),${H}.ev,${H}.recEnd)`);
  edit("card", `(,o=)e\\.P(,a=e\\.ev,)(?=${N}=${N}\\.useMemo\\(\\(\\)=>\\(\\{P:o,e:a,R:)`, (m) => `${m[1]}__rrView(e.P)${m[2]}`);
  edit("grade", `(const n=${N}\\()${h}\\.P(?=,${h}\\.ev,${h}\\.hint\\?1:0\\))`, (m) => `${m[1]}__rrView(${H}.P)`);
  edit("open number", `(function ${N}\\(e,t=!1\\)\\{)(?=return t\\?100:e\\.g==="T"\\?25:)`, (m) => `${m[1]}if(e.rrn!=null)return e.rrn;`);
  edit("open number at the throw", `(${N}=\\(e,t,n=!1\\)=>)(?=Math\\.round\\(${N}\\(e,n\\)\\*)`, (m) => `${m[1]}e.rrd!=null?e.rrd:`);
  edit("yards if caught", `(${N}=\\(e,t\\)=>\\{)(?=const n=${N}\\(e,t\\);if\\(n!=null\\)return n==="TD"\\?e\\.g:n;)`, (m) => `${m[1]}if(t.rry!=null)return Math.min(e.g,t.rry);`);
  edit("on time and yours", `(function ${N}\\(\\{P:e,e:t,R:n\\}\\)\\{)(?=if\\(t\\.ri==null\\|\\|n\\.timing>=40[^}]*?you:(${N})\\(e,t\\),kind:t\\.kind)`, (m) => `${m[1]}if(e.rr)return __rrTwo(e,t,n,${m[2]});`);
  edit("the answer", `(function ${N}\\(e\\)\\{)(?=if\\(!e\\.sn\\.v\\)return"";const t=${N}\\(e\\);return )`, (m) => `${m[1]}if(e.rr)return __rrSay(e);`);
  edit("best label", `([\\w$]+)&&(${N}\\.jsx\\("em",\\{className:"eb",children:)"Best read"`, (m) => `(a.rr?t.rrOk:${m[1]})&&${m[2]}(a.rr?a.recs[a.rr.ids[0]]===t:${m[1]})?"Best read":"Also right"`);
  edit("back row", `(className:"rt",children:"Checkdown"\\}\\),(${N})\\.jsx\\("span",\\{className:"bd",children:)(${N}&&\\2\\.jsx\\("em",\\{className:"ey",children:"You"\\}\\))`, (m) => `${m[1]}[e.rr?.ids.includes("RB")&&${m[2]}.jsx("em",{className:"eb",children:e.rr.ids[0]==="RB"?"Best read":"Also right"},"r"),${m[3]}]`);
  edit("back words", `(${N})==null\\?"Safe for a few yards, more if there’s room to run\\. Never the biggest play\\.":\`\\$\\{\\1\\} yds\\$\\{\\1>=e\\.need\\?", a first down":""\\}\\. Safe, but never the biggest play\\.\``, (m) => `e.rr?.ids.includes("RB")?${m[1]}==null?__rrEasy(e):\`\${${m[1]}} yds\${${m[1]}>=e.need?", a first down":""}. The right throw this time.\`:${m[0]}`);
  edit("perfect throw", `(,[\\w$]=)(${N}\\(c\\))(?=,x=__grWhy\\()`, (m) => `${m[1]}__rrBrief(${m[2]},o,a)`);
  const code = `\nconst __rrC=${JSON.stringify(reads)};const __rrG={${Object.entries($).map(([k, v]) => `get ${k}(){return ${v}}`).join(",")}};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(step|setup|subs|cam)\b/g, "__rrG.$1").replace(/\$(game|route|who|proj|dump)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
var __rrOn = 0, __rrAsk = null;
const __rrJobs = new WeakMap(), __rrSnaps = new WeakMap(), __rrLim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- a world of its own: a copy of everything the play can change
function __rrClone(x, seen) {
  if (!x || typeof x !== "object" || ArrayBuffer.isView(x) || x.nodeType || x instanceof WeakMap) return x;
  const was = seen.get(x); if (was) return was;
  if (Array.isArray(x)) { if (x.length > 150 && typeof x[0] === "number") return x; const a = new Array(x.length); seen.set(x, a); for (let i = 0; i < x.length; i++) a[i] = __rrClone(x[i], seen); return a; }
  if (x instanceof Map) { const m = new Map(); seen.set(x, m); for (const [k, v] of x) m.set(__rrClone(k, seen), __rrClone(v, seen)); return m; }
  if (x instanceof Set) { const m = new Set(); seen.set(x, m); for (const v of x) m.add(__rrClone(v, seen)); return m; }
  const o = Object.create(Object.getPrototypeOf(x)); seen.set(x, o);
  for (const k of Object.keys(x)) o[k] = k === "trail" ? [] : k === "sep" || k === "path" ? x[k] : __rrClone(x[k], seen);
  return o;
}
function __rrCopy(W = $game) {
  const seen = new Map(), P = W.P, sn = { ...P.sn }; seen.set(P.sn, sn);
  const C = { ...W, snaps: [sn], i: 0, res: [], picks: [], eyes: [], rec: [], fx: [], prev: null, prevB: null, chip: "" };
  for (const k of ["P", "ball", "thr", "ev", "car", "sel"]) C[k] = __rrClone(W[k], seen);
  return C;
}
function __rrPut(W) { const G = $game; for (const k of Object.keys(G)) if (!(k in W)) delete G[k]; Object.assign(G, W); }
// Does some of the work: the copy steps in, the real play steps back in before anybody can look.
function __rrRun(j, ms) {
  if (!j || j.done || __rrOn) return j;
  const real = { ...$game }, aim = __slAim, last = __tcLast, keys = [...__pkKeys], subs = [...$subs], cam = { ...$cam }, t0 = performance.now(); let x;
  $subs.clear(); __pkKeys.clear(); __slAim = null; __rrOn = 1;
  try { if (j.at) __rrPut(j.at); do x = j.it.next(); while (!x.done && performance.now() - t0 < ms); if (x.done) { j.val = x.value; j.done = 1; j.at = j.it = null; } else j.at = { ...$game }; }
  catch (e) { j.done = 1; j.err = e; j.at = j.it = null; }
  finally { __rrPut(real); __rrAsk = null; __slAim = aim; __tcLast = last; __pkKeys.clear(); for (const k of keys) __pkKeys.add(k); for (const s of subs) $subs.add(s); Object.assign($cam, cam); __rrOn = 0; }
  j.ms = (j.ms ?? 0) + performance.now() - t0; return j;
}

// ---- throwing on the copy
let __rrFl = null;
function __rrFly(far, bul) {   // the pull that goes this far
  if (!__rrFl) __rrFl = [false, true].map((b) => { const all = [], out = []; for (let p = __sl.dead; p <= __sl.max; p += .5) all.push(__slFly(p, b)); for (let i = 0; i <= 140; i++) { let x = all[0]; for (const f of all) if (Math.abs(f.far - i / 2) < Math.abs(x.far - i / 2)) x = f; out.push(x); } return out; });
  return __rrFl[bul ? 1 : 0][Math.min(140, Math.max(0, Math.round(far * 2)))];
}
// Where he will be when the ball gets there: [spot, the pull, how far off]
function __rrLead(at, q, t, bul) {
  let f = __rrFly(15, bul), s = at(t + f.f); for (let i = 0; i < 6; i++) { f = __rrFly(Math.hypot(s[0] - q[0], s[1] - q[1]), bul); s = at(t + f.f); }
  const gap = (g, p) => Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - g.far); let off = gap(f, s);
  if (off > .5) for (let far = 3; far <= 62; far++) { const g = __rrFly(far, bul), p = at(t + g.f), e = gap(g, p); if (e < off) { off = e; f = g; s = p; } }   // he is turning: every distance is tried
  return [s, f, off];
}
function __rrAim(P, dir, fly, bul) {   // the finger where it has to be for this throw, or the spot it taps
  P.slB = !!bul; if (__spOn()) { P.spTo = [P.qb.p[0] + dir[0] * fly.far, P.qb.p[1] + dir[1] * fly.far]; P.spShort = 0; __slAim = { to: P.spTo, bul: !!bul, on: 1, t: $game.t }; return; }
  const weak = P.pkMove ? __pkWeak(P, dir) : 1; if (weak < 1) fly = { pull: Math.min(__sl.max, fly.pull / weak) };
  const q = P.qb.p, o = $proj(q[0], q[1], 0), i = $proj(q[0] + .01, q[1], 0), j = $proj(q[0], q[1] + .01, 0), x = (i[0] - o[0]) * dir[0] + (j[0] - o[0]) * dir[1], y = (i[1] - o[1]) * dir[0] + (j[1] - o[1]) * dir[1], l = Math.hypot(x, y) || 1;
  __slAim = { on: 1, t: $game.t - 1, x0: 0, y0: 0, s: 1, x: -x / l * fly.pull, y: -y / l * fly.pull };
}
// The back underneath stands next to the list of receivers (checkdown.mjs).
function __rrIx(P, i) { return i === "RB" && __cdMan(P) ? "R" : i; }
// How long his arm and feet need from here: the game's own start of a throw, undone again.
function __rrWind(P, i, b, dir, fly) {
  const G = $game, g = { ...G }, p = { ...P }, m = P.pkMove && { ...P.pkMove }, on = __rrAsk; let w = 0; __rrAsk = {};
  try { __rrWind.run = null; if (dir) { __rrAim(P, dir, fly, b); __slRelease(); } else __hitchStart(__rrIx(P, i), b ? "bullet" : "lob", true); w = P.hitch?.w ?? 0; __rrWind.run = !dir && P.slWait ? { to: P.slWait.to, f: P.slWait.fly.f } : null; if (P.paWait) w = Math.max(0, __paTm(P).ready - G.t); }
  finally { __rrAsk = on; __slAim = null; for (const [o, was] of [[G, g], [P, p]]) { for (const k of Object.keys(o)) if (!(k in was)) delete o[k]; Object.assign(o, was); } if (m) Object.assign(P.pkMove, m); }
  return w;
}
function __rrOdds(P, f, rec, o, n, salt) {
  const sn = P.sn, was = sn.seed, r = [0, 0, 0], L = rec.o === P.rb && !o.cd && __cdMan(P) ? __cdLook(P, o.type, o.to, o.f) : null, cd = o.cd ?? (L ? { hands: L.hands.p, soft: o.jump || o.drag && !o.back ? 1 : __cd.soft, lane: !o.out && L.lane.d ? L.lane.p : 0 } : undefined); let lucky = null;   // cd: a short one to the back: hands in the lane, and how hard it comes (checkdown.mjs)
  for (let i = 0; i < n; i++) { sn.seed = 1 + (was * 31 + (salt * 64 + i) * 7368787) % 900000000; let k = cd?.lane && __mvLuck(P, 32) < cd.lane ? "pbu" : __mvResult(P, f, rec, o.to, o.type, o.out, cd).kind; if (k === "int" && (o.say || o.back) && __mvLuck(P, 22) > (o.say || o.jump ? .35 : .15)) k = "pbu"; if (k === "comp") { r[0]++; lucky ??= sn.seed; } else r[k === "int" ? 1 : 2]++; }
  sn.seed = was; return { p: r.map((x) => x / n), lucky };
}

// ---- what a result is worth
// The game's own points for a spot, down and distance (grades.mjs). Late in a close game the score and the clock come on top.
function __rrWorth(P, kind, y, td) {
  const s = P.sit, g = P.g ?? s.g, v = __grAdd(g, s.down, s.togo, kind, kind === "int" ? 0 : td ? g : y, kind === "int" ? y : td ? g : y, !!td), clk = s.q >= 4 ? s.clk : 999;
  if (clk <= 7 && (s.sd < 0 || s.q === 2)) return td ? 7 : -.01 * (g - Math.max(0, y));   // the last play: only a touchdown helps
  if (clk > __rrC.late) return v; const u = 1 - clk / __rrC.late, on = td || kind !== "int" && y >= s.togo;
  if (s.sd < 0) return v + u * (td ? 1.5 : on ? .05 * y : s.down === 4 || kind === "int" ? -2.5 : .03 * Math.max(0, y) - .3);   // behind: yards count more, losing the ball is the end
  return s.sd > 0 ? v + u * (on ? .5 : kind === "int" ? -1.5 : kind === "pbu" ? -.4 : 0) : v;   // ahead: keep the ball and the clock running
}

// ---- the work, in small pieces
function __rrMen(P) { const l = P.recs.map((o, i) => ({ o, i })).filter((x) => !x.o.blk); if (P.ck && P.rb) l.push({ o: P.rb, i: "RB" }); return l; }
function __rrMan(P, i) { return i === "RB" ? P.rb : P.recs[i]; }
function* __rrWork(W0, opt = {}) {
  const G = $game, c = __rrC, drag = __slActive(), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  __rrPut(__rrCopy(W0)); let P = G.P, k = 0, m = 0; const seed0 = P.sn.seed || 1, moves = opt.moves ?? [], cells = [], free = P.pa ? __paFree(P) : 0;
  let r = seed0 % 2147483646 + 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  G.phase = "live"; G.t = 0;
  // Once through the play with nobody thrown to.
  while (G.phase === "live" && k++ < 1500) {
    if (G.t >= Math.max(c.from, free) - 1e-6 && G.t - (cells.at(-1)?.t ?? -9) >= c.step - 1e-6 && !P.hitch && !P.paWait) cells.push({ t: G.t, W: __rrCopy() });
    while (m < moves.length && moves[m][0] <= G.t + 1e-6) { __pkKeys.clear(); for (const x of moves[m++][1]) __pkKeys.add(x); }
    if (cells.length) cells.at(-1).K ??= [...__pkKeys];
    $step(); if (k % 30 === 0) yield;
  }
  __pkKeys.clear();
  const end = G.t, sackV = __rrWorth(P, "sack", -(G.ev?.kind === "sack" ? G.ev.loss ?? 7 : 7), 0), men = __rrMen(cells[0]?.W.P ?? P).map((x) => x.i), out = { men: [], end, sackV, t0: cells[0]?.t, best: null, also: [] };
  if (!cells.length) return out; const P0 = cells[0].W.P, many = c.work ?? 1;
  const cat = (P, x, o, f, rec) => { const e = f.defs[0]; return Math.min(6, Math.max(0, ((e?.gap ?? 9) - 1) * .8)) + (rec.v[1] > 4 ? 2 : 0); };   // a first guess at the run after the catch; the real one comes later
  // First look: every man, every moment, both balls, thrown right on the spot.
  const E = new Map(), odds = new Map(), wind = new Map(), key = (i, b, n) => i + "|" + b + "|" + n, state = new Map();
  for (let n = 0; n < cells.length; n++) {
    __rrPut(cells[n].W); P = G.P; const t = G.t, q = P.qb.p;
    for (const i of men) {
      const o = __rrMan(P, i), at = __mvRec(P, o).at;
      for (const b of [0, 1]) {
        let to, T, W1, far = null, type = b ? "bullet" : "lob", x;
        if (drag) { const [s, f, off] = __rrLead(at, q, t, b); if (off > c.fit || s[1] < q[1] - .5) continue; const w = P.pkMove ? __slFly(__sl.max * __pkWeak(P, [(s[0] - q[0]) / f.far, (s[1] - q[1]) / f.far]), !!b).far : 99; if (f.far > w + 1) continue; to = s; T = f.f; far = f; x = { to, type, f: f.f, drag: 1, out: to[0] < .3 || to[0] > 53 || to[1] > P.g + 9.7 }; }
        else { { const y = __rrAsk = {}; __mvPass(__rrIx(P, i), type, true); __rrAsk = null; if (!y.o) continue; x = y.o; W1 = __rrWind(P, i, b, null, null); const R = __rrWind.run; if (R) x = { ...x, to: R.to, f: R.f, out: R.to[0] < .3 || R.to[0] > 53 || R.to[1] > P.g + 9.7 }; to = x.to; T = x.f; } }   // on the run he aims for himself, with a weaker arm
        const rec = __mvCatch(P, o, to, t, t + T), f = __mvFlight(P, to, t, t + T, rec), p = __rrOdds(P, f, rec, x, c.luck, n * 7 + b).p, y = to[1] + cat(P, i, x, f, rec);
        E.set(key(i, b, n), p[0] * __rrWorth(P, "comp", Math.min(y, P.g), y >= P.g) + p[1] * __rrWorth(P, "int", to[1]) + p[2] * __rrWorth(P, "pbu", 0)); odds.set(key(i, b, n), [...p, Math.round(y)]);
        wind.set(key(i, b, n), W1 ?? __rrWind(P, i, b, drag ? [(to[0] - q[0]) / D(to, q), (to[1] - q[1]) / D(to, q)] : null, far)); yield;
      }
    }
  }
  // The arm needs a moment. Whoever starts now lets go a little later, so every start gets the picture of the moment the ball really leaves.
  { const left = new Map(E); for (const [k, w] of wind) { const [i, b, n] = k.split("|"), x = +n + w / c.step, a = Math.floor(x), v0 = left.get(key(i, b, a)), v1 = left.get(key(i, b, a + 1)) ?? v0; if (cells[+n].t + w >= end) E.set(k, sackV); else if (v0 != null || v1 != null) E.set(k, (v0 ?? v1) + ((v1 ?? v0) - (v0 ?? v1)) * (x - a)); } }
  // A closer look: the throw is made for real, wind-up, small misses and run after the catch included.
  const look = function* (i, b, n, K, runs) {
    if (n < 0 || n >= cells.length) return null; const id = key(i, b, n); let S = state.get(id); if (S === null) return null;
    if (!S) {
      S = { p: [0, 0, 0], n: 0, vi: 0, vp: 0, go: [], ok: 0, see: [] }; let w = state.get("w" + i + b) ?? 0;
      for (let z = 0; z < 2; z++) {
        __rrPut(__rrCopy(cells[n].W)); P = G.P; const o = __rrMan(P, i), a = __rrAsk = {}, t0 = G.t; let L = null; yield; for (const x of cells[n].K ?? []) __pkKeys.add(x);   // he keeps running while the arm comes round
        if (drag) { L = __rrLead(__mvRec(P, o).at, P.qb.p, t0 + w, b); const q = P.qb.p, l = D(L[0], q); if (L[2] > c.fit) { state.set(id, null); __rrAsk = null; __pkKeys.clear(); return null; } S.q = [q[0], q[1]]; S.dir = [(L[0][0] - q[0]) / l, (L[0][1] - q[1]) / l]; S.fly = L[1]; __rrAim(P, S.dir, S.fly, b); __slRelease(); }
        else if (!__hitchStart(__rrIx(P, i), b ? "bullet" : "lob", true)) { P.hitchGo = 1; __mvPass(__rrIx(P, i), b ? "bullet" : "lob", true); P.hitchGo = 0; }
        const x = P.slWait ? P.slWait.at - G.t : 0; for (let s = 0; !a.o && G.phase === "live" && s < 150; s++) { if (!drag && P.slWait) S.run ??= { ...P.slWait }; $step(); } __pkKeys.clear();   // S.run: a key pressed on the run. The ball is weaker and flies less straight, like a pulled one
        if (a.o && G.phase !== "live") { G.phase = "live"; G.ev = null; }   // the ball left in the very moment they got to him
        if (!a.o) { state.set(id, G.phase === "live" ? null : (S.sack = 1, S)); __rrAsk = null; return S.sack ? S : null; }
        S.o = a.o; if (!drag || Math.abs(x - w) < .02) break; w = x; state.set("w" + i + b, w);
      }
      S.at = G.t; S.t = cells[n].t; __rrAsk = null; __slAim = null; S.W = __rrCopy(); state.set(id, S);
    }
    if (S.sack) return S;
    for (let s = 0; s < K; s++) {
      __rrPut(S.W); P = G.P; let o = S.o; P.sn.seed = 1 + (seed0 * 13 + (S.n + 1) * 104729) % 900000000;
      const a = __rrAsk = {};
      if (drag) { const e = gauss() * c.miss[1] / Math.max(6, S.fly.far), u = Math.cos(e), v = Math.sin(e); const d = [S.dir[0] * u - S.dir[1] * v, S.dir[0] * v + S.dir[1] * u], fl = __rrFly(Math.max(c.far[0], S.fly.far + gauss() * c.miss[0]), b); __slGo(P, d, fl, S.at - S.t > .02 ? [S.q[0] + d[0] * fl.far, S.q[1] + d[1] * fl.far] : undefined); }   // the spot is set when he starts, not when the ball leaves
      else if (S.run) __slGo(P, S.run.dir, S.run.fly, S.run.to, S.run.back);
      else { P.hitchGo = 1; __mvPass(__rrIx(P, i), b ? "bullet" : "lob", true); P.hitchGo = 0; } __rrAsk = null; o = a.o ?? o;
      const rec = __mvCatch(P, __rrMan(P, i), o.to, G.t, G.t + o.f), f = __mvFlight(P, o.to, G.t, G.t + o.f, rec), y = __rrOdds(P, f, rec, o, 20, S.n); P.sn.seed = seed0;
      S.n++; for (let z = 0; z < 3; z++) S.p[z] += y.p[z]; S.vi += y.p[1] * __rrWorth(P, "int", o.to[1]); S.vp += y.p[2] * __rrWorth(P, "pbu", 0);
      if (y.lucky != null) (S.ran ??= []).push([o, y.lucky]);
      if (S.see.length < 7) S.see.push(__rrSee(P, i, f, rec, o));
      yield;
    }
    while (runs-- > 0 && S.ran?.length) {
      const [o, luck] = S.ran.shift(); __rrPut(__rrCopy(S.W)); P = G.P; P.sn.seed = luck || 1 + (seed0 + S.go.length * 7919) % 900000000; __slAim = null; __mvThrow(P, o);
      const e = G.ev; if (!e || !/^(comp|check)$/.test(e.kind)) continue; const full = !!P.con?.scr; if (full) for (let s = 0; G.phase === "flight" && G.t < G.thr.t1 - .012 && s < 600; s++) { $step(); if (s % 40 === 39) yield; }   // a screen: the blockers get out in front while the ball is in the air
      if (G.phase !== "flight") continue; G.t = G.thr.t1; __mvPin(G.t);
      if (!__mvArrive(G.t)) continue; for (let s = 0; s < 1400 && !P.mv.k.done && G.phase === "after"; s++) { if (full) $step(); else { G.t += __mvK; __mvPin(G.t); } if (s % 40 === 39) yield; }
      S.go.push({ more: (e.td ? P.g : e.yds ?? 0) - o.to[1], v: __rrWorth(P, "comp", e.td ? P.g : e.yds ?? 0, e.td), y: e.td ? P.g : Math.round(e.yds ?? 0), td: e.td ? 1 : 0 }); yield;
    }
    return S;
  };
  // One moment's worth: his catches, picks and misses, with the runs after the catch from this moment or the ones next to it.
  // What he does after the catch is put together with the moments next to it: he runs through the same men there.
  const runsAt = (i, b, n) => { const l = []; for (const d of [0, -1, 1, -2, 2]) { if (Math.abs(d) > 1 && l.length) break; for (const g of state.get(key(i, b, n + d))?.go ?? []) l.push([d ? .6 : 1, g]); } return l; };
  const full = (i, b, n) => {
    const S = state.get(key(i, b, n)); if (S?.sack) return sackV; if (!S?.n) return null; const l = runsAt(i, b, n); if (!l.length) return S.p[0] ? null : (S.vi + S.vp) / S.n;
    let a = 0, w = 0; const y0 = S.o.to[1]; for (const [u, g] of l) { const y = Math.min(P0.g, y0 + g.more); a += u * __rrWorth(P0, "comp", y, g.td || y >= P0.g); w += u; } return (S.p[0] * a / w + S.vi + S.vp) / S.n;
  };
  // Moments only seen in the first look are moved by what the closer looks at the same man showed.
  const off = new Map(), shift = (i, b) => { const l = []; for (let n = 0; n < cells.length; n++) { const v = full(i, b, n), e = E.get(key(i, b, n)); if (v != null && e != null) l.push([n, v - e]); } off.set(i + "|" + b, l); };
  const moved = (i, b, n) => { let a = 0, w = .5; for (const [m, d] of off.get(i + "|" + b) ?? []) { const u = 1 / (1 + Math.abs(n - m) / 2); a += u * d; w += u; } return a / w; };   // the nearer in time, the more it says
  const one = (i, b, n) => { if (n >= cells.length) return sackV; if (state.get(key(i, b, n)) === null) return null; const v = full(i, b, n), e = E.get(key(i, b, n)); return v ?? (e == null ? null : e + moved(i, b, n)); };
  // Nobody lets go at the perfect instant: a step early and a step late count too.
  const val = (i, b, n) => { let a = 0, w = 0; for (const d of [-1, 0, 1]) { const v = n + d < 0 ? null : one(i, b, n + d); if (v != null) { a += v * (d ? 1 : 2); w += d ? 1 : 2; } } return w && one(i, b, n) != null ? a / w : -99; };
  const tops = (i, k, seen) => { const l = []; for (const b of [0, 1]) for (let n = 0; n < cells.length; n++) { if (seen && !state.get(key(i, b, n))?.n) continue; const v = val(i, b, n); if (v > -99) l.push({ i, b, n, v }); } l.sort((a, z) => z.v - a.v); const o = []; for (const x of l) if (o.length < k && !o.some((y) => y.b === x.b && Math.abs(y.n - x.n) < 2)) o.push(x); return o; };
  const late = () => opt.j?.stop && performance.now() > opt.j.stop && [...state.values()].some((S) => S?.n && S.go?.length);   // a very slow phone: what has been seen so far has to do
  const near = function* (x, K, runs) { if (late()) return; if (opt.j?.hurry) { K = 3; runs = 1; } else if (P0.g <= 12) runs *= 2; yield* look(x.i, x.b, x.n, K, runs); if (late()) return shift(x.i, x.b); yield* look(x.i, x.b, x.n - 1, K >> 1, runs >> 1); yield* look(x.i, x.b, x.n + 1, K >> 1, runs >> 1); shift(x.i, x.b); };
  // The likely men first. Somebody who is far behind after one look does not need two more. In a hurry (the play is over and nobody should wait) the looks so far have to do.
  // A screen lives from the blockers in front of him, which the first look does not see: he is looked at all the way through.
  // The back is caught behind the line with grass in front of him: how far he gets cannot be guessed either.
  for (const i of men) if ((i === "RB" ? "RB" : P0.recs[i].id) === P0.con?.scr || i === "RB" && !opt.j?.hurry) { for (let n = i === "RB" ? 0 : 1; n < cells.length && !late(); n += 3) { const b = (E.get(key(i, 1, n)) ?? -9) > (E.get(key(i, 0, n)) ?? -9) ? 1 : 0; yield* look(i, b, n, 3, 2); shift(i, b); } }
  let lead = -9; men.sort((a, z) => (tops(z, 1)[0]?.v ?? -99) - (tops(a, 1)[0]?.v ?? -99));
  for (const [z, i] of men.entries()) {
    if (z > 2 && opt.j?.hurry) break;
    let q = 0; for (const x of tops(i, c.tops)) { if (q++ && (opt.j?.hurry || (tops(i, 1)[0]?.v ?? -99) < lead - 1.2)) break; yield* near(x, 5, 2); }
    for (let z = 0; z < 3; z++) { const x = tops(i, 1)[0]; if (!x || state.get(key(i, x.b, x.n))?.n) break; yield* near(x, 5, 2); }
    lead = Math.max(lead, tops(i, 1, 1)[0]?.v ?? -9);
  }
  // A moment nobody has looked at closely yet, but that may be about as good as the best one: it gets its look too.
  for (let z = 0; z < c.more && !opt.j?.hurry; z++) {
    const x = men.flatMap((i) => tops(i, 4)).filter((x) => !state.get(key(x.i, x.b, x.n))?.n && x.v > lead - .6).sort((a, z) => z.v - a.v)[0]; if (!x) break;
    yield* near(x, 5, 2); lead = Math.max(lead, tops(x.i, 1, 1)[0]?.v ?? -9);
  }
  // hope: whoever has been looked at the least gets the benefit of the doubt when the next looks are handed out.
  const rank = (hope = 0) => men.map((i) => tops(i, 1, 1)[0]).filter(Boolean).map((x) => ({ ...x, u: x.v + hope / Math.sqrt(1 + runsAt(x.i, x.b, x.n).length) })).sort((a, z) => z.u - a.u);
  for (const [K, k, z] of c.rounds) for (const x of rank(.8).slice(0, k)) if (!opt.j?.hurry) yield* near(x, K * many | 0, z * many | 0);
  // Written down for every man. Near the goal line one yard is everything, so more runs after the catch were played there.
  if (c.dbg) out.dbg = [...state].filter((x) => x[1]?.n).map(([k, S]) => [k, cells[+k.split('|')[2]].t.toFixed(2), +(S.p[0] / S.n).toFixed(2), S.n, S.at?.toFixed(2), full(...k.split('|').map((z) => (z === 'RB' ? z : +z)))?.toFixed(2), S.go.map((g) => [+g.more.toFixed(1), g.td]).join(' ')].join(' '));
  P = cells[0].W.P;
  for (const x of rank()) {
    const by = [-1, 0, 1].map((d) => [d ? 1 : 2, state.get(key(x.i, x.b, x.n + d))]).filter((z) => z[1]?.n), S = state.get(key(x.i, x.b, x.n)), sum = (f) => { let a = 0, w = 0; for (const [u, z] of by) { a += u * f(z); w += u; } return w ? a / w : 0; }, go = by.flatMap((z) => z[1].go), avg = (f) => go.length ? go.reduce((a, z) => a + f(z), 0) / go.length : 0;
    let a = x.n, z = x.n; while (a > 0 && val(x.i, x.b, a - 1) > x.v - .5) a--; while (z < cells.length - 1 && val(x.i, x.b, z + 1) > x.v - .5) z++;
    const w = (S?.at ?? cells[x.n].t) - cells[x.n].t, pc = sum((q) => q.p[0] / q.n);
    out.men.push({ i: x.i, id: x.i === "RB" ? "RB" : P.recs[x.i].id, r: x.i === "RB" ? "back" : P.recs[x.i].route, v: x.v, type: x.b ? "bullet" : "lob", t: cells[x.n].t + w, start: cells[x.n].t, w, from: cells[a].t + w, to: cells[z].t + w, p: pc, pick: sum((q) => q.p[1] / q.n), y: avg((q) => q.y), yd: go.length ? go.map((q) => q.y).sort((a, z) => a - z)[go.length >> 1] : Math.max(0, Math.round(S?.o?.to[1] ?? 0)), first: pc * avg((q) => q.td || q.y >= P.need ? 1 : 0), big: pc * avg((q) => q.y >= 20 ? 1 : 0), td: pc * avg((q) => q.td), go: avg((q) => q.v), see: __rrMid(S?.see), all: [0, 1].map((b) => cells.map((_, n) => { const v = val(x.i, b, n); return v > -99 ? +v.toFixed(2) : null; })) });
  }
  // Between men who are as good, the one who is caught more often is named first.
  // And the one who looks open on the field, at the throw and when the ball comes down, before one with a defender next to him.
  const V = out.men[0]?.v, room = (q, k) => Math.min(c.clear, ...(q.see?.near ?? []).map((d) => Math.hypot(d[k][0], d[k][1]))) / c.clear;
  const by = (q) => Math.min(99, ...(q.see?.near ?? []).map((d) => Math.hypot(d.b[0], d.b[1]))) < c.tight[0], top = out.men[0], gets = (q) => by(top) && !by(q) && q.p >= Math.max(c.tight[1], top.p - .05) && q.v >= Math.max(V - c.tight[2], c.tight[3]);
  const ok = (q) => q.v >= V - c.near || gets(q) || (top.p < c.open || q.p >= top.p + c.safe[3]) && q.p >= c.safe[0] && q.v >= Math.max(V - c.safe[1], c.safe[2]);   // the best chance is a gamble: somebody clearly open for nearly as much is right too, and comes first when the best one is not open
  const fine = (q) => (!ok(q) ? q.v - 9 : q.v + .3 * q.p + (q.p >= c.open ? .3 : 0) + c.seen * (room(q, "a") + room(q, "b")) - (by(q) ? c.tight[4] : 0)); out.men.sort((a, z) => fine(z) - fine(a));
  const T = out.men[0]; if (T) { out.best = T.i; out.also = out.men.slice(1).filter((q) => ok(q) && (q.p >= c.sure || q === top && q.p >= c.sure - .1)).slice(0, c.most - 1).map((q) => q.i); }
  // Somebody nobody had time to look at closely (the play was over): the first look has to do. He can be called open, never the right man.
  if (T) for (const i of men) if (!out.men.some((q) => q.i === i)) {
    let x = null; for (const b of [0, 1]) for (let n = 0; n < cells.length; n++) { const v = E.get(key(i, b, n)), o = odds.get(key(i, b, n)); if (o && v > -99 && (!x || v > x.v)) x = { b, n, v, o }; }
    if (!x) continue; const p = x.o[0] * .88, w = wind.get(key(i, x.b, x.n)) ?? 0, t = cells[x.n].t, y = Math.min(P.g, x.o[3]);
    out.men.push({ i, id: i === "RB" ? "RB" : P.recs[i].id, rough: 1, v: Math.min(x.v, T.v) - .3, type: x.b ? "bullet" : "lob", t: t + w, start: t, w, from: t + w - c.step, to: t + w + c.step, p, pick: x.o[1], y, yd: y, first: y >= P.need ? p : 0, big: y >= 20 ? p : 0, td: y >= P.g ? p : 0, go: x.v, see: null, all: null });
  }
  return out;
}
// Who stands where, seen from him, when the ball is let go and when it comes down.
function __rrSee(P, i, f, rec, o) {
  const m = __rrMan(P, i), to = o.to, near = (f.defs ?? []).map((k) => ({ id: k.d.id, lab: k.d.lab, star: k.d.star ? 1 : 0, mine: k.d.role.m === m.id ? 1 : 0, a: [k.d.p[0] - m.p[0], k.d.p[1] - m.p[1]], b: [k.p[0] - rec.p[0], k.p[1] - rec.p[1]], g: k.gap })), G = $game;
  return { to: [to[0], to[1]], p: [m.p[0], m.p[1]], t: G.t, T: G.t + (o.f ?? 0), near };
}
// The usual picture out of a few throws: the one with the nearest man at the middle distance.
function __rrMid(l) { const d = (s) => Math.min(99, ...s.near.map((k) => Math.hypot(k.b[0], k.b[1]))); return l?.length ? [...l].sort((a, b) => d(a) - d(b))[l.length >> 1] : null; }
// ---- starting it
function __rrMine() { const G = $game; return !__sg.safety && !__sg.duel && G.mode === "vs" && G.screen === "game" && !!G.P?.recs && !G.P.ru && !G.P.ruCall && !G.P.con?.ro; }   // con.ro: run or pass, there one man decides what is right (options.mjs)
function __rrJob(P = $game.P) {
  let j = __rrJobs.get(P); if (j || !__rrMine() || $game.P !== P) return j;
  if (!["pre", "intro", "motion", "live"].includes($game.phase) || $game.t > .05) return null;
  const sig = __rrSig(P), was = P.prot === "base" && __rrSnaps.get(P.sn), W = __rrCopy(); W.phase = "pre"; W.t = 0;
  j = was && was.sig === sig ? was : { sig }; j.it ??= j.done ? null : __rrWork(W, { j }); j.W = W; __rrJobs.set(P, j); return j;   // worked out before it was offered: nothing left to do
}
function __rrGet(P = $game.P) { const j = __rrRun(__rrJob(P), 1e9); return j?.done && !j.err && j.val?.best != null ? j.val : null; }
// Before a play is offered: 1 it has a real answer, 0 it has none, undefined still looking.
function __rrOffer(sn, ms) {
  let j = __rrSnaps.get(sn);
  if (!j) { if (!sn || $game.mode !== "vs" || !$game.P) return 1; __rrSnaps.set(sn, j = {}); j.it = (function* () { const G = $game; Object.assign(G, { snaps: [sn], i: 0, res: [], picks: [], mo: null }); $setup(); G.phase = "pre"; if (G.P.ruCall || G.P.con?.ro) return null; j.sig = __rrSig(G.P); const W = __rrCopy(); return yield* __rrWork(W, { j }); })(); }
  __rrRun(j, ms); if (!j.done) return undefined; if (j.err || !j.val?.men.length) return j.err || !j.val ? 1 : 0;
  const T = j.val.men[0]; return T.p >= __rrC.weak[0] && T.v >= __rrC.weak[1] ? 1 : 0;
}
// The route that is right on a play that was looked at before it was offered.
function __rrRight(sn) { const m = __rrSnaps.get(sn)?.val?.men?.[0]; return m ? m.r : ""; }
// Two plays with the same mark start the same way.
function __rrSig(P) { return [P.prot, P.pa ? 1 : 0, P.pa?.boot ? 1 : 0, P.sn.ck, P.sn.seed, P.sn.mo ? 1 : 0, __slActive() ? 1 : 0, __spOn() ? 1 : 0, (P.clockT ?? 0).toFixed(2), ...P.ents.filter((e) => e.k !== "ol").map((e) => Math.round(e.p[0] * 5) + "." + Math.round(e.p[1] * 5)), ...P.defs.map((d) => (d.role.r ? "r" : d.role.m ?? "z") + (d === P.rbc ? "b" : ""))].join(); }
// Every step of the real play: what the player did with his feet. It is needed when he moved.
function __rrLive(t) {
  const G = $game, P = G.P; if (__rrOn || G.phase !== "live" || !__rrMine()) return;
  if (!P.rrGo) { P.rrGo = 1; const j = __rrJobs.get(P); if (j && j.sig !== __rrSig(P)) __rrJobs.delete(P); __rrJob(P); }
  const k = [...__pkKeys].sort(), s = k.join(); if (s !== (P.rrKs ?? "")) { P.rrKs = s; (P.rrK ??= []).push([t - __mvK, k]); }
}
// The answer for the play as it really went: when he left the pocket, the men uncover differently and the rush comes later, so it is worked out again with his steps.
function __rrWant(P) {
  const j = __rrJobs.get(P); if (!j || !P.pkMove || !P.rrK || ["pre", "intro", "motion", "live"].includes($game.phase)) return j;
  if (!j.two) { j.two = {}; j.two.it = __rrWork(j.W, { moves: P.rrK, j: j.two }); if (!j.done) j.done = 1; } return j.two;
}
let __rrLast = 0;
// The play is over and the answer is not ready yet: the whistle waits a moment while the men stand there and the likely men are looked at. True: wait.
function __rrHold() {
  const G = $game, P = G.P, j = !__rrOn && P && G.ev && !G.ev.run && __rrMine() ? __rrWant(P) : null; if (!j || j.done || document.hidden) return false;
  const now = performance.now(), o = (P.rrH ??= { t: now, n: 0, at: 0 }); if (o.n++ > 600 || now - o.t > __rrC.hold) return false;
  j.hurry = 1; if (now - o.at >= 14) { __rrRun(j, Math.min(45, Math.max(__rrC.slice[1], (now - o.at) * .5))); o.at = performance.now(); } return !j.done;
}
try { setInterval(() => {
  const now = performance.now(), gap = now - __rrLast; __rrLast = now; const G = $game, P = G.P; if (__rrOn || document.hidden || !__rrMine()) return;
  const ms = (k) => Math.max(__rrC.slice[k], Math.min(__rrC.slow[1 + k], gap * __rrC.slow[0]));
  if (["pre", "intro"].includes(G.phase)) { P.rrAt ??= now; if (now - P.rrAt > 200 && !__ruSet) __rrRun(__rrJob(P), ms(0)); }
  else if (["flight", "after", "dead"].includes(G.phase)) __rrRun(__rrWant(P), ms(1));
}, __rrC.wait); } catch {}

// ---- what everybody is told
// What his throw was really worth when he let it go, whoever it was for: asked with many lucks, so a good throw that was dropped stays a good throw.
function __rrDid(P, e, a) {
  const m = P.mv, G = $game; if (!m?.rec || !e || !e.mv && e.kind !== "check") return null;
  const i = m.rec.o === P.rb ? "RB" : P.recs.indexOf(m.rec.o), M = a.men.find((x) => x.i === i), to = e.spot ?? e.to, was = G.t; /* a tipped ball never got to him: what it is usually worth */ let p = [M?.p ?? .6, M?.pick ?? .02, 1 - (M?.p ?? .6) - (M?.pick ?? .02)];
  if ((e.spot || e.mv) && !(i === "RB" && (!m.cd || e.cd?.tip))) { G.t = m.t0; try { p = __rrOdds(P, m, m.rec, { to, type: m.type, out: e.off === "Out of bounds", cd: m.cd, back: m.back }, 48, 3).p; } finally { G.t = was; } }
  const y = to[1] + (M?.see ? Math.max(0, M.y - M.see.to[1]) : 2), v = p[0] * __rrWorth(P, "comp", Math.min(P.g, y), y >= P.g) + p[1] * __rrWorth(P, "int", to[1]) + p[2] * __rrWorth(P, "pbu", 0);
  return { i, p: p[0], pick: p[1], v, t: m.t0, type: m.type, see: __rrSee({ ...P, recs: P.recs, rb: P.rb }, i, m, m.rec, { to, f: m.T - m.t0 }) };
}
function __rrView(P = $game.P) {
  if (!P || P.rr0 || P.rrv) return P?.rrv ?? P; const G = $game;
  if (!["after", "dead", "replay"].includes(G.phase) || !G.ev || G.ev.run || !__rrMine()) return P;
  const w = __rrWant(P); if (w && !w.done) { __rrRun(w, __rrC.last); if (!w.done) { w.hurry = 1; w.stop = performance.now() + __rrC.stop; } } const j = __rrRun(w, 1e9), a = j?.done && !j.err && j.val; if (!a?.men?.length) return P;
  const did = __rrDid(P, G.ev, a), right = [a.best, ...a.also], T = a.men[0];
  // He looked a defender off, or moved, and made a throw as good as the best one: that was right too.
  if (did && did.p >= __rrC.open && !right.includes(did.i) && did.v >= T.v - __rrC.near) right.push(did.i);
  // He was open at that moment, but this ball came down in the wrong place: that is the ball's fault, not the choice's.
  if (did) { const m = a.men.find((x) => x.i === did.i), gap = P.mv.rec.gap ?? 0; did.away = G.ev.off === "Out of bounds" && gap > 6 ? 1 : 0; did.miss = did.i !== "RB" && !did.away && did.p < __rrC.open && m && m.p >= __rrC.open && did.t >= m.from - .1 && did.t <= m.to + .1 ? 1 : 0; }
  const top = a.men.find((m) => m.i !== "RB" && right.includes(m.i)) ?? a.men.find((m) => m.i !== "RB"), ok = __rrC.open;
  const recs = P.recs.map((r, i) => {
    const m = a.men.find((x) => x.i === i), c = Object.assign(Object.create(Object.getPrototypeOf(r)), r, { r0: r }); if (r.blk) return c; const p = m?.p ?? 0, good = right.includes(i);
    Object.assign(c, { rr: m ?? null, rrOk: good, g: m && m === top ? "B" : good || p >= ok ? "A" : r.g === "T" ? "T" : "C", a: p >= ok ? .55 + .45 * (p - ok) / (1 - ok) : .54 * p / ok, V: m?.v ?? -9, cat: p, pick: m?.pick ?? .1, conv: m?.first ?? 0, big: m?.big ?? 0, rrn: Math.round(100 * p) });
    if (m) Object.assign(c, { rry: Math.max(0, m.yd), tch: m.type, ideal: m.t, hw: m.w, hl: 0, w: Math.max(.15, m.to - r.o) });
    if (did && did.i === i) c.rrd = Math.round(100 * did.p); return c;
  });
  const Q = Object.assign(Object.create(Object.getPrototypeOf(P)), P, { recs, rec: Object.fromEntries(recs.map((r) => [r.id, r])), rr0: P, rr: { ...a, ids: right, did, back: right[0] === "RB" ? 1 : 0, top: T } });
  P.rr = Q.rr; return (P.rrv = Q);
}
const __rrNth = ["", "1st", "2nd", "3rd", "4th", "5th"], __rrIn = (p) => p >= .97 ? "nearly every time" : p < .05 ? "almost never" : `about ${Math.min(9, Math.max(1, Math.round(p * 10)))} time${Math.round(p * 10) <= 1 ? "" : "s"} in 10`;
function __rrWho(Q, i) { return i === "RB" ? "the back" : $who(Q.recs[i].id, Q.lab); }
// The right man, or men: "X or the slot".
function __rrName(Q, w = "or") { return __rrList(Q.rr.ids.map((i) => __rrWho(Q, i)), w); }
function __rrList(l, w = "and") { return l.length > 2 ? `${l.slice(0, -1).join(", ")} ${w} ${l.at(-1)}` : l.join(` ${w} `); }
// After a sack: the man who was there early, if there was one.
function __rrHot(Q) { const m = Q.rr.men.find((x) => x.i === Q.rr.ids[0]); return m && Q.rr.ids.length === 1 && m.start < 1.3 && m.p >= __rrC.open ? __grCap(__rrWho(Q, m.i)) : ""; }
function __rrMore(Q, m, more) {
  const how = (x) => x.p >= m.p + .15 && x.v < m.v - __rrC.near ? "the safer throw, and right too" : x.v > m.v + __rrC.near || x.p <= m.p - .15 && x.p < __rrC.open ? "the bolder throw, and right too" : "just as good", l = [...new Set(more.map(how))], ball = (x) => more.length === 1 ? `: ${__rrBall(Q, x)} about ${x.t.toFixed(1)} seconds in` : "";
  return l.map((k) => { const a = more.filter((x) => how(x) === k); return ` ${__grCap(__rrList(a.map((x) => __rrWho(Q, x.i))))} ${a.length > 1 ? "were" : "was"} ${k}${ball(a[0])}.`; }).join("");
}
function __rrAny(Q) { return Q.rr.men.some((m) => m.p >= __rrC.open); }
const __rrLab = (k) => (k.id === "NB" ? "slot corner" : { CB: "corner", S: "safety", LB: "linebacker", DL: "lineman" }[k.lab] ?? "defender");
// Where the nearest men really are when the ball comes down, in plain words.
function __rrPlace(Q, see, p = 0) {
  if (!see) return ""; const l = see.near.map((k) => ({ ...k, d: Math.hypot(k.b[0], k.b[1]) })).sort((a, b) => a.d - b.d), k = l[0], n = (v) => { const x = Math.max(1, Math.round(v)); return `${x} yard${x === 1 ? "" : "s"}`; }; if (!k) return "";
  const said = [], put = (k, first) => {
    const w = `the ${__rrLab(k)}`, [x, y] = k.b; said.push(k);
    if (k.d < 1.15) return `${w} is right on him`;
    if (Math.abs(y) >= Math.abs(x) * .7) return y < 0 ? `${w} is ${n(k.d)} underneath him` : `${w} is ${n(k.d)} over the top`;
    return `${w} is ${n(k.d)} to his ${Math.sign(x) === (Math.sign(26.65 - see.to[0]) || 1) ? "inside" : "outside"}`;
  };
  const beat = k.d < 1.15 && p >= __rrC.open;
  if (k.d >= 5) return `Nobody is within ${Math.min(20, Math.floor(k.d))} yards of him.`;
  let t = put(k, 1); const deep = l.find((q) => q !== k && q.b[1] >= 1 && q.d < 12 && Math.abs(q.b[1]) >= Math.abs(q.b[0]) * .5), end = see.to[1] >= Q.g - 1;
  if (k.b[1] < 1 || k.d < 1.15) t += deep ? ` and the ${deep.lab === k.lab && deep.id !== "NB" && k.id !== "NB" ? "other " : ""}${__rrLab(deep)} is ${n(deep.d)} behind him` : end || l.some((q) => q.b[1] >= 1 && q.d < 20) ? "" : ", with nobody behind him";
  return `${t[0].toUpperCase()}${t.slice(1)}${beat ? ", but the throw still beats him" : ""}.`;
}
// The picture stops at the throw. When somebody is still next to him there and he gets free while the ball is in the air, that is said.
function __rrTight(see, p) {
  if (!see || p < __rrC.open) return ""; const d = (k, f) => Math.hypot(k[f][0], k[f][1]), k = [...see.near].sort((x, y) => d(x, "a") - d(y, "a"))[0]; if (!k || d(k, "a") >= 1.6 || see.near.some((x) => d(x, "b") < 2)) return "";
  return `The ${__rrLab(k)} is still next to him when you let go, but he gets free.`;
}
function __rrBall(Q, m) { return m.type === "bullet" ? "a bullet" : `a ${__grWord("lob")}`; }
function __rrRoute(Q, i) { return i === "RB" ? "" : Q.recs[i].rn.toLowerCase(); }
// One plain passage about the right man: who, when, which ball, where the defenders are.
function __rrSay(Q) {
  const a = Q.rr, m = a.men.find((x) => x.i === a.ids[0]) ?? a.men[0], w = __grCap(__rrWho(Q, m.i)), r = m.i === "RB" ? null : Q.recs[m.i], more = a.ids.slice(1).map((i) => a.men.find((x) => x.i === i)).filter(Boolean);
  const when = `about ${m.t.toFixed(1)} seconds in`, else1 = a.men.filter((x) => x !== m && x.p >= __rrC.open).slice(0, 2).map((x) => __rrWho(Q, x.i)), one = m.p < __rrC.open ? `${else1.length ? `${w}${r ? ` on the ${__rrRoute(Q, m.i)}` : ""} was the best chance, ${when}: caught only ${__rrIn(m.p)}, but for about ${Math.max(1, m.yd)} yard${m.yd > 1 ? "s" : ""}. ${__grCap(else1.join(" and "))} ${else1.length > 1 ? "were" : "was"} open, for less.` : `Nobody was really open here. ${w}${r ? ` on the ${__rrRoute(Q, m.i)}` : ""} was the best chance, ${when}: caught ${__rrIn(m.p)}.`}` : `${r ? `${w}’s ${__rrRoute(Q, m.i)}, your ${__rrNth[r.ord] ?? "next"} read,` : `${w}, the easy throw,`} is open ${when}: caught ${__rrIn(m.p)} (open ${Math.round(100 * m.p)}).`;
  const place = __rrPlace(Q, m.see, m.p), spots = !place ? "" : place.startsWith("Nobody") ? place.replace(/\.$/, " when the ball comes down.") : `When the ball comes down, ${place[0].toLowerCase()}${place.slice(1)}`;
  return `${one} ${__rrTight(m.see, m.p)} ${spots}${__rrMore(Q, m, more)}`.replace(/ +/g, " ");
}
// What happened with the throw he made.
function __rrYours(Q, e) {
  const d = Q.rr.did; if (!d) return ""; if (d.away) return `You threw it away at ${d.t.toFixed(1)} seconds.`; const good = Q.rr.ids.includes(d.i), end = d.p >= __rrC.open ? "" : ` ${__rrPlace(Q, d.see)}${d.miss ? " He was open, but the ball came down in the wrong place." : ""}`;
  return `You threw to ${__rrWho(Q, d.i)} at ${d.t.toFixed(1)} seconds. That ball is caught ${__rrIn(d.p)}${d.pick >= .08 ? ` and picked off ${__rrIn(d.pick)}` : ""}.${end}${good ? "" : d.p >= __rrC.open ? ` He was open, but ${__rrName(Q)} was worth more.` : ""}`;
}
function __rrEasy(Q) { const m = Q.rr.men.find((x) => x.i === "RB"); return `About ${Math.max(1, m.yd)} yard${m.yd <= 1 ? "" : "s"}. The right throw this time.`; }
function __rrTape(l, e, end) {
  const Q = $game.P?.rrv; if (!Q) return l; const a = Q.rr, m = a.men.find((x) => x.i === a.ids[0]) ?? a.men[0], stop = Math.max(.1, end - .05), lim = (t) => Math.min(Math.max(0, t), stop), at = (i) => i === "RB" ? { k: "rb" } : { k: "rec", id: Q.recs[i].id };
  for (const b of l) {
    if (b.t < 1.2 && b.marks?.some((k) => k.kind === "ring")) {   // the blitz: the hot man is only shown when he really is right
      const hot = (k) => k.label === "Hot", ok = b.marks.some((k) => hot(k) && Q.recs.some((r, i) => r.id === k.at?.id && a.ids.includes(i) && a.men.find((x) => x.i === i)?.start < 1.8));
      if (!ok) { b.marks = b.marks.filter((k) => !hot(k)); b.text = b.text.replace(/: throw it there right away/, ""); } b.text = __rrFits(Q, b.text);
    }
    if (b.title === "The read") {
      const [line, ring] = b.marks, on = m.p >= __rrC.open; b.t = lim(m.t); b.title = a.ids.length > 1 ? "The right reads" : "The read";
      b.text = `${__rrSay(Q)}${on ? ` Throw ${__rrBall(Q, m)}.${m.w > .05 ? ` Start it a moment sooner, the wind-up takes ${m.w.toFixed(2)}s.` : ""}` : ""}`; if (m.t > stop + .05) b.text = b.text.replace(" is open about ", " would have been open about ");
      b.marks = [{ ...line, at: at(m.i) }, { ...ring, at: at(m.i) }, ...a.ids.slice(1).map((i) => ({ ...ring, at: at(i), label: "Also right" }))];
    } else if (b.title === "Your throw") { const t = __rrYours(Q, e); if (a.did?.away) { b.text = `${t}${m.p >= __rrC.open && m.start < a.did.t ? ` ${__grCap(__rrWho(Q, m.i))} came open before that.` : ""}`; b.marks = b.marks.filter((k) => k.kind !== "ring"); continue; }
      if (t) b.text = e.off && a.did?.i === "RB" && !/^(Covered|Dropped)$/.test(e.off) ? `Incomplete. The ball missed the back. ${__rrPlace(Q, a.did.see)}` : e.off && !/^(Covered|Dropped)$/.test(e.off) ? `${__slWhy(Q, e)} ${__rrPlace(Q, a.did.see)}` : e.off === "Dropped" ? `${t} He dropped it.` : t; if (a.did) b.marks = b.marks.map((k) => (k.at?.k === "def" ? k : { ...k, at: at(a.did.i) })); }
    else if (b.title === "Sacked") b.text = `${b.text.split(". ")[0]}. ${m.p >= __rrC.open ? `${__grCap(__rrName(Q, "and"))} ${a.ids.length > 1 ? "were" : "was"} open before that.` : __rrAny(Q) ? "Somebody was open for a short gain. Take it." : "Nobody was really open, so throw it away or run sooner."}`;
  }
  // The computer's play: it was not you who threw.
  if (typeof __vs !== "undefined" && __vs.v?.shown === "cpu") for (const b of l) { if (b.title === "Your throw") b.title = "Their throw"; b.text = b.text?.replace(/\bYou (threw|held|overthrew|missed|came)\b/g, "They $1").replace(/\byour (\w+) read\b/g, "their $1 read").replace("during your wind-up", "during the wind-up").replace("when you let go", "when the ball leaves").replace(" Take it.", "").replace(/, so throw it away or run sooner/, ""); }
  return l.sort((x, y) => x.t - y.t);
}
// "On time" next to "yours", both measured.
function __rrTwo(Q, e, R, you) {
  const d = Q.rr.did, m = d && Q.rr.men.find((x) => x.i === d.i); if (!m || d.away || e.ri == null || R.timing >= 32 || m.p < __rrC.open || R.tag === "X" || R.tag === "S") return null;
  const y = m.yd, air = Math.max(0, Math.min(y, Math.round(m.see?.to[1] ?? 0)));
  const me = you(Q, e); if (me && me.yds > y && !(me.td && y >= Q.g)) return null;   // his throw did better than usual: nothing was lost
  return { on: { air, yac: Math.max(0, y - air), yds: Math.min(Q.g, y), td: y >= Q.g }, you: me, kind: e.kind, odds: { on: { cat: m.p, pick: m.pick }, you: { cat: d.p, pick: d.pick } } };
}
// The other ball would have done as well at that moment.
function __rrSame(a, t, e) { const m = t.rr, l = m?.all; if (!l) return false; const n = Math.max(0, Math.min(l[0].length - 1, Math.round(((e.at ?? e.tRel) - (a.t0 ?? 0)) / __rrC.step))), v = l[e.tc === "bullet" ? 1 : 0][n], w = l[e.tc === "bullet" ? 0 : 1][n]; return v != null && (w == null || v >= w - __rrC.near); }
function __rrBrief(v, Q, e) {
  if (!Q?.rr0) return v; const a = Q.rr, m = a.men.find((x) => x.i === a.ids[0]) ?? a.men[0], who = __grCap(__rrWho(Q, m.i)), r = __rrRoute(Q, m.i), and = a.ids.length > 1 ? `, or ${a.ids.slice(1).map((i) => __rrWho(Q, i)).join(" or ")}` : "", when = `${m.t.toFixed(1)}s in`;
  return { ...v, brief: `${r ? `${who}’s ${r}` : who}, ${__grWord(m.type)}, ${when}${and}`, you: a.did ? __rrYours(Q, e) : v.you, title: `${r ? `${who}’s ${r}` : who}, ${__grWord(m.type)}, ${when}`, detail: `${__rrSay(Q)} ${m.w > .05 ? `The wind-up takes ${m.w.toFixed(2)}s, so start it a moment sooner.` : "Let it go right then."}` };
}
// The words about the blitz and the formation were written ahead of time. Where they promise an open man who was not there, that part goes.
function __rrFits(Q, t) {
  const m = Q.rr.men.find((x) => x.i === Q.rr.ids[0]); if (!(m.start < 1.8 && m.p >= __rrC.open)) t = t.replace(/: throw it right behind them/, "");
  const open = (f) => Q.recs.some((r) => !r.blk && r.rr?.p >= __rrC.open && f(r)), slot = open((r) => r.id === "H"), short = open((r) => r.rr.see?.to[1] <= 9 || r.depth <= 8) || Q.rr.men.some((m) => m.i === "RB" && m.p >= __rrC.open);
  if (!slot) t = t.replace(/, so the (quick throw there was open|slot had room underneath|slot was open short)|: throw it where he came from/, "");
  if (!short) t = t.replace(/, so the (short|quick) throws were open/, "");
  return t.replace("Outside or over the top was open.", "Look outside or over the top.").replace("so the bunch didn’t free anyone", "so the bunch itself freed nobody");
}
// The "Reads" line of the "Why?" list.
function __rrReads(Q) { const g = ["", "①", "②", "③", "④", "⑤"], l = Q.recs.filter((r) => !r.blk).sort((a, b) => a.ord - b.ord).map((r) => `${g[r.ord] ?? ""} ${Q.lab[r.id]} ${r.rrOk ? (r.rr?.p >= __rrC.open ? "open, the throw" : Q.recs.indexOf(r) === Q.rr.ids[0] ? "the best chance" : "the bolder throw") : Q.recs.indexOf(r) === Q.rr.did?.i && Q.rr.did.p < .5 && !Q.rr.did.miss && !Q.rr.did.away && Q.rr.did.see.near.some((k) => Math.hypot(k.b[0], k.b[1]) < 1.6) ? `covered when you threw${r.rr?.p >= __rrC.open ? `, open at ${r.rr.t.toFixed(1)} seconds` : ""}` : r.g === "A" ? "open" : r.g === "T" ? "trap" : "covered"}`.trim()); if (Q.ck && Q.rr.ids.includes("RB")) l.push(Q.rr.men.find((m) => m.i === "RB").p >= __rrC.open ? "the back open, the throw" : "the back the best chance"); return `${l.join(", ")}.`; }
}
