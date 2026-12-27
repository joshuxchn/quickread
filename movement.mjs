// How players move: speed they have to build up, reaction times, and a catch that is decided by who really gets to the ball.
// Goes on after runs.mjs. Written up in MOVEMENT.md. Used in Player vs Computer and with Retro Bowl style throws;
// tapping a receiver in the daily keeps the site's own rules, so its scores stay comparable.
export const movement = {
  rec: { top: 9.5, te: 8.9, rb: 8.6, a: 15, react: .12 },                    // yards a second, yards a second squared, seconds
  def: { top: { DL: 6, LB: 8.4, S: 9.4, CB: 9.4 }, a: { DL: 11, LB: 13.5, S: 15, CB: 15.5 }, react: { DL: .4, LB: .27, S: .3, CB: .24 } },
  level: { rookie: 1.4, pro: 1, allpro: .92, mac: .86 },                     // reaction times are multiplied by this
  hard: { rookie: -.08, pro: -.03, allpro: 0, mac: .02 },                    // added to a defender's part in a contested catch
  yours: { react: { rookie: 1.1, pro: 1.25, allpro: 1.45, mac: 1.65 }, chase: { rookie: .98, pro: .96, allpro: .94, mac: .92 }, hard: { rookie: .06, pro: 0, allpro: -.06, mac: -.1 } },   // your defense, when the computer has the ball
  body: .6,                                                                  // two men cannot stand on the same spot: a defender plays the ball from this far off
  deep: .28,                                                                 // deep men read a high, long ball this much later
  man: { top: 9.4, a: 21, pull: .2 },                                        // running with his man before the throw
  stand: 1.05, dive: 2.05, diveSlow: 1.5,                                    // how far from his body he can catch it: on his feet, diving at speed, diving from a slow run
  touch: 1.3,                                                                // a defender this close to the ball can do something about it
  // The kind of ball. A normal one has air: it comes down over a man underneath and is easy to catch on the run.
  // A bullet beats everybody to the spot, but it is hard to catch up close or running away from it, and he has to gather it in.
  air: { over: .65, from: 9, full: 20, late: [2, 6.5] },                        // how much less a man underneath, still running to catch up, can do about a normal ball; the throws (yards) where that starts and is full; his speed
  hot: { away: .38, from: 14, full: 28, near: .07, close: 15, gather: .55 },   // bullet: missed catches running away on a long one, missed catches up close, and the share of his speed he keeps
  look: { wait: .25, ease: .45, share: .36, middle: 5.5, half: 3.4, hook: 2.5 },   // deep men lean toward the quarterback's eyes: delay, smoothing, how much, and at most how far (yards)
  back: { wait: .5, off: 3.2, waitShort: .08, offShort: 1.3 },               // the man on the running back: when he picks him up and how close he plays, normally and in short yardage
  view: { tall: -6, normal: -5, wide: -2 },                                  // the camera stands this many yards farther back, by the shape of the picture, with Retro Bowl style throwing, so there is room to pull
  yac: 8.7, chase: { DL: 5.8, LB: 8.2, S: 9.1, CB: 9.2 },                    // after the catch: top speed with the ball, and of the men after him
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addMovement(js) {
  if (!js.includes("function __ruCarry(") || !js.includes("function __dvPlan(")) throw new Error("movement: add dives and handoffs first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`movement: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const follow = find("man coverage", `${N}\\(e\\.p,(${N})\\(n\\.rec\\[s\\.m\\],t,n\\),\\(t<\\.3\\?6:9\\.2\\)`)[1];
  edit("arrival", `(${h}\\.phase==="flight"&&t>=${h}\\.ball\\.t1&&!\\(${N}\\.on&&!${N}\\.done\\)&&)(${N}\\(t\\))(?=;const n=${h}\\.ball)`, (m) => `__mvPin(t),${m[1]}(__mvArrive(t)||(${m[2]},__mvPick()))`);
  edit("defender", `function ${N}\\(e,t,n\\)\\{const s=e\\.p,r=e\\.lp;`, (m) => `${m[0]}if(__mvLive(e,t,n))return void(e.lp=s);`);
  edit("lean", `function ${N}\\(e,t,n,s\\)\\{(?=if\\(!s\\.sn\\.fc\\|\\|!e\\.lp&&!s\\.sn\\.sh\\))`, (m) => `${m[0]}t=__mvLean(e,t,s);`);
  edit("camera", `(camT=${N}\\()(${h}\\.bp\\[1\\])(?=-15,0,)`, (m) => `${m[1]}__mvFar(${m[2]})`);
  edit("clock", `__slTick\\(t\\);`, (m) => `${m[0]}__mvLook(t);`);
  edit("throw", `(function ${N}\\(e,t,n=!1\\)\\{if\\(${h}\\.phase!=="live"\\)return;if\\([^)]*__hitchStart\\(e,t,n\\)\\)return;)`, (m) => `${m[1]}if(__mvPass(e,t,n))return;`);
  edit("new play", `(${N}\\.oy=)0(,${N}\\.far=Math\\.min\\(30,${N}\\.g\\+11\\),${N}\\(\\),)(?=${h}\\.mode==="tutorial")`, (m) => `${m[1]}${H}.camT=__slView()${m[2]}__mvWide(),`);
  edit("rebuilt play", `(${h}\\.phase!=="pre"\\|\\|${h}\\.prot===e.{0,160}?${h}\\.P\\.sep=${N}\\(t,e\\),)`, (m) => `${m[0]}__mvWide(),`);
  edit("camera speed", `(${N}\\.oy\\+=\\(${h}\\.camT-${N}\\.oy\\)\\*Math\\.min\\(1,${N}\\*)3\\.2(?=\\))`, (m) => `${m[1]}__mvEase()`);
  edit("right ball", `((${N})\\.tch=)(${N}\\(\\2\\.route\\)\\?"bullet":${N}\\(\\2\\.key,(${N})\\.cov,!!\\4\\.fc\\))`, (m) => `${m[1]}__mvKind(${m[2]},${m[4]})??(${m[3]})`);
  const code = `\nconst __mg2={get follow(){return ${follow}}};\nconst __mv=${JSON.stringify(movement)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$follow\b/g, "__mg2.follow").replace(/\$cheer\b/g, "__rr.cheer").replace(/\$(game|safety|duel|proj|ctx|draw|say|route|engine|who)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
const __mvK = 1 / 120;
function __mvOn() { const G = $game; return !$safety && !$duel && G.screen === "game" && (G.mode === "vs" || __slActive()); }
function __mvLuck(P, n) { return Math.abs(Math.sin((P.sn.seed || 1) * 5.71 + Math.round($game.t * 120) * 3.37 + n * 41.3) * 43758.5453) % 1; }
function __mvLevel() { return $game.mode === "vs" ? __vs.v?.level ?? "pro" : "pro"; }
function __mvCpu() { return $game.mode === "vs" && __vs.v?.poss === "cpu"; }
function __mvLab(d) { return __mv.def.top[d.lab] ? d.lab : "S"; }
// One step: his speed changes toward `want` no faster than `a`, and never passes `top`.
function __mvGo(s, wx, wy, top, a) {
  const l = Math.hypot(wx, wy); if (l > top) { wx *= top / l; wy *= top / l; }
  const dx = wx - s.v[0], dy = wy - s.v[1], d = Math.hypot(dx, dy), g = a * __mvK, k = d > g ? g / d : 1;
  s.v = [s.v[0] + dx * k, s.v[1] + dy * k]; s.p = [s.p[0] + s.v[0] * __mvK, s.p[1] + s.v[1] * __mvK];
}
// Runs to a spot: as fast as he can and still stop there, or faster if he would be late.
function __mvTo(s, to, left, top, a) {
  const x = to[0] - s.p[0], y = to[1] - s.p[1], l = Math.hypot(x, y); if (l < 1e-4) return __mvGo(s, 0, 0, top, a);
  const v = Math.min(top, Math.max(Math.sqrt(1.5 * a * l) * Math.min(1, l / .25), left > .02 ? l / left : 0)); __mvGo(s, x / l * v, y / l * v, top, a);
}

// ---- before the throw
// A man defender chases the spot he wants to be in. He has to turn and speed up, so he loses ground on cuts instead of floating off.
function __mvLive(e, t, P) {
  if (!__mvOn() || e.shad || e.pl) return 0;
  if (__mvBack(P) === e && t > (P.rbw || e.rbFar ? 0 : P.rbn ? __mv.back.waitShort : __mv.back.wait) && P.rb) return __mvBackRun(e, t, P);
  if (!e.role.m || e.role.r || (e.hold && t < P.hold)) return 0;
  const r = P.rec[e.role.m]; if (!r || r.blk) return 0;
  if (P.sn.sh && e.pre[1] - r.path[0][1] >= 3.5 && (t - Math.max(.25, r.o - .9)) / .33 < 1) { e.mt = null; return 0; }
  const to = $follow(r, t, P), was = e.mt, v = was && t - was.t < .02 && t > was.t ? [(to[0] - was.p[0]) / (t - was.t), (to[1] - was.p[1]) / (t - was.t)] : [0, 0], l = Math.hypot(...v), k = l > 9 ? 9 / l : 1, c = __mv.man;
  e.mt = { t, p: to };
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) / __mvK, (e.p[1] - e.lp[1]) / __mvK] : [0, 0] };
  __mvGo(s, v[0] * k + (to[0] - e.p[0]) / c.pull, v[1] * k + (to[1] - e.p[1]) / c.pull, c.top, c.a);
  e.p = s.p; return 1;
}
// Who has the running back: a linebacker if one is free, else the nearest man in a short zone, else a blitzer who lets the rush go.
function __mvBack(P) {
  if (P.rbc !== undefined) return P.rbc;
  if (!P.ck || !P.defs || !P.rb) return (P.rbc = null);
  P.rbn = P.sit && (P.sit.togo <= 4 || P.g <= 6) ? 1 : 0;
  const end = P.ck.path[P.ck.path.length - 1], at = (d) => d.role.z ?? d.pre, gap = (d) => Math.hypot((at(d)[0] - end[0]) * .7, d.pre[1] - end[1]) + (d.lab === "LB" ? 0 : 3.5);
  const free = P.defs.filter((d) => d.lab !== "DL" && !d.role.r && !d.role.m && d.lurk == null && (d.role.z?.[1] ?? 99) <= 12.5 && d.pre[1] < 10).sort((a, b) => gap(a) - gap(b));
  const peel = P.defs.filter((d) => d.lab !== "DL" && d.role.r && (d.pre[0] - 26.65) * (end[0] - 26.65) > -4).sort((a, b) => Math.abs(a.pre[0] - end[0]) - Math.abs(b.pre[0] - end[0]));
  if (free[0] && gap(free[0]) < 17) return (P.rbc = free[0]);
  if (P.defs.filter((d) => d.role.r).length >= 5) {
    if (P.sn.bv && P.defs.filter((d) => d.lab !== "DL" && d.role.r).length === 1) return (P.rbc = null);   // the only blitzer keeps going: the back is the open man
    if (peel[0]) return (P.rbc = peel[0]);
    // Only a blitzer from the far side is left: he goes to the back right away.
    const far = P.defs.filter((d) => d.lab !== "DL" && d.role.r).sort((a, b) => Math.abs(a.pre[0] - end[0]) - Math.abs(b.pre[0] - end[0]))[0];
    if (far) { far.rbFar = 1; return (P.rbc = far); }
  }
  return (P.rbc = P.defs.find((d) => d.lurk != null && d.lab === "LB") ?? null);
}
// A back lined up out wide gets a man over him before the snap.
function __mvWide() {
  const G = $game, P = G.P; if (!P?.ck || !P.rb || !P.defs || P.rbw || !(G.mode === "vs" || __slActive()) || $safety || $duel) return;
  const x = P.rb.p[0], s = Math.sign(26.65 - x) || 1; if (Math.abs(x - 26.65) <= 10) return;
  P.rbn = P.sit && (P.sit.togo <= 4 || P.g <= 6) ? 1 : 0;
  const man = P.defs.filter((d) => /^[XHYZ]$/.test(d.role.m ?? "")).length >= 3, by = (a, b) => Math.abs(a.pre[0] - x) - Math.abs(b.pre[0] - x);
  const near = P.defs.filter((d) => d.lab !== "DL" && !d.role.m && d.lurk == null && !d.role.r && (d.role.z?.[1] ?? 99) <= 12.5).sort(by)[0];
  const e = !man && near ? near : __mvBack(P); if (!e) return;
  P.rbc = e; P.rbw = 1; const deep = P.rbn ? 2.6 : 4.5;
  if (Math.abs(e.pre[0] - x) > 3 || e.pre[1] > deep + 2) { e.pre = [x + s * .8, deep]; e.p = [e.pre[0], e.pre[1]]; }
}
function __mvBackRun(e, t, P) {
  const c = __mv.back, b = P.rb, tight = P.rbn || P.rbw || e.role.r, off = tight ? c.offShort : c.off, z = e.role.z, mix = tight || !z ? 1 : .72;
  const x = b.p[0] + (Math.sign(26.65 - b.p[0]) || 1) * .5, to = [z ? z[0] + (x - z[0]) * mix : x, Math.max(b.p[1] + off, tight ? .6 : 2.6)];
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) / __mvK, (e.p[1] - e.lp[1]) / __mvK] : [0, 0] };
  const vx = b.lp2 ? (b.p[0] - b.lp2[0]) / __mvK : 0; b.lp2 = [b.p[0], b.p[1]];
  __mvGo(s, (Math.abs(vx) < 10 ? vx * mix : 0) + (to[0] - e.p[0]) / .35, (to[1] - e.p[1]) / .35, 7.8, __mv.def.a[__mvLab(e)] + 3);
  e.p = s.p; return 1;
}
// Where the quarterback is looking: the spot he aims at, or the receiver he has picked. Smoothed, so a quick flick does nothing.
function __mvEyesLater(t) { __grLook(t); }
function __mvLook(t) {
  if (typeof __grLook === "function") __mvEyesLater(t);
  const G = $game, P = G.P, c = __mv.look; if (G.phase !== "live" || !P || !__mvOn()) return;
  if (!P.pkMove && !P.ru) G.camT = __slView();
  let to = null; const a = typeof __slAim !== "undefined" && __slAim && __slActive() ? __slGood(P) : null;
  if (P.slWait) to = P.slWait.to;
  else if (a) { const far = __slFly(__slPull(__slAim) * __slFeet(P), !!P.slB).far; to = [P.qb.p[0] + a[0] * far, P.qb.p[1] + a[1] * far]; if (far < 12) to = [P.qb.p[0] + a[0] * 12, to[1]]; }
  else if (!__slActive() && P.eye && P.recs[P.eye.i]) to = P.recs[P.eye.i].p;
  const k = P.lk ??= { q: [], x: 26.65, w: 0 }; k.q.push(to ? [t, Math.min(52, Math.max(1, to[0])), 1] : [t, 26.65, 0]);
  const wait = c.wait * (__mv.level[__mvLevel()] ?? 1); while (k.q.length > 1 && k.q[1][0] <= t - wait) k.q.shift();
  if (k.q[0][0] <= t - wait) { const s = 1 - Math.exp(-__mvK / c.ease); k.x += (k.q[0][1] - k.x) * s; k.w += (k.q[0][2] - k.w) * s; }
}
function __mvLean(e, to, P) {
  const k = P.lk, z = e.role?.z, c = __mv.look; if (!k || !z || e.role.r || k.w < .02 || P.rbc === e) return to;
  const deep = z[1] > 13, most = deep ? (Math.abs(z[0] - 26.65) < 5 ? c.middle : Math.abs(z[0] - 26.65) < 16 ? c.half : 1.2) : /Hook|Robber|Curl/.test(e.role.zl ?? "") ? c.hook : 0;
  return most ? [to[0] + Math.max(-most, Math.min(most, (k.x - z[0]) * c.share)) * k.w, to[1]] : to;
}

// ---- the throw
// The right ball for a route: normal when he runs away from you or into space, a bullet when he stops or breaks across your face. Measured route by route.
function __mvKind(r, sn) {
  if (!__hwOn || !(sn.hz || (__slOn && !/^(tutorial|mesh)$/.test($game.mode)))) return null;
  return /^(go|seam|fade|sluggo|outup|wheel|corner|post|deepover|shallow|shallow6|hotseam|hothitch|sail)$/.test(r.route) ? "lob" : "bullet";
}
function __mvRec(P, o) { const c = __mv.rec; return { top: o === P.rb ? c.rb : o.id === "Y" ? c.te : c.top, a: c.a, at: o === P.rb ? (t) => $route(P.ck, t - P.ck.t0) : (t) => $route(o, t) }; }
// Plays the flight ahead for one receiver: his path to the spot, and how far from it he ends up.
function __mvCatch(P, o, to, t0, T) {
  const c = __mvRec(P, o), n = Math.max(1, Math.round((T - t0) / __mvK)), wait = Math.min(Math.round(__mv.rec.react / __mvK), n), out = []; let s = null;
  for (let i = 1; i <= n; i++) {
    const t = t0 + i * __mvK;
    if (i <= wait) { const p = c.at(t), q = c.at(t - .05); s = { p: [p[0], p[1]], v: [(p[0] - q[0]) / .05, (p[1] - q[1]) / .05] }; const l = Math.hypot(...s.v); if (l > c.top) s.v = s.v.map((x) => x * c.top / l); }
    else { const left = Math.max(.05, T - t), x = (to[0] - s.p[0]) / left, y = (to[1] - s.p[1]) / left; __mvGo(s, x, y, c.top, c.a); }
    out.push(s.p);
  }
  return { o, path: out, p: s.p, v: s.v, gap: Math.hypot(s.p[0] - to[0], s.p[1] - to[1]) };
}
// Everybody for the length of the flight. goal: the receiver the ball is for.
function __mvFlight(P, to, t0, T, goal) {
  const c = __mv.def, n = Math.max(1, Math.round((T - t0) / __mvK)), lv = __mvCpu() ? __mv.yours.react[__mvLevel()] ?? 1.2 : __mv.level[__mvLevel()] ?? 1, q = P.qb.p, l = Math.hypot(to[0] - q[0], to[1] - q[1]) || 1, fwd = [(to[0] - q[0]) / l, (to[1] - q[1]) / l];
  const paths = new Map([[goal.o, goal.path]]), end = new Map([[goal.o, { p: goal.p, v: goal.v }]]);
  for (const o of [...P.recs, P.rb]) {
    if (paths.has(o) || o.blk || (o === P.rb && !P.ck)) continue;
    const at = __mvRec(P, o).at, a = []; for (let i = 1; i <= n; i++) a.push(at(t0 + i * __mvK));
    const p = a[a.length - 1], w = at(T - .05); paths.set(o, a); end.set(o, { p, v: [(p[0] - w[0]) / .05, (p[1] - w[1]) / .05] });
  }
  const list = P.defs.filter((d) => !d.role.r || d === P.rbc).map((d) => {
    const lab = __mvLab(d), v = d.lp ? [(d.p[0] - d.lp[0]) / __mvK, (d.p[1] - d.lp[1]) / __mvK] : [0, 0], sp = Math.hypot(...v), mine = d.role.m === goal.o.id || (d === P.rbc && goal.o === P.rb);
    const far = Math.hypot(d.p[0] - to[0], d.p[1] - to[1]), high = (d.role.z?.[1] ?? 0) > 13 ? __mv.deep * Math.min(1, Math.max(0, (T - t0 - .8) / .4)) : 0;
    const wait = d.lurk != null && P.recs[d.lurk] === goal.o ? .05 : Math.max(.12, (high + c.react[lab] + .05 * __mvLuck(P, d.pre[0])) * lv * (far < 5 ? .75 : 1) - (P.lk && P.lk.w > .4 && Math.abs(P.lk.x - to[0]) < 7 ? .06 : 0) - (P.hitch || P.hw0 != null ? .03 : 0));
    return { d, lab, mine, wait, v: sp > 9.4 ? v.map((x) => x * 9.4 / sp) : v, man: d.role.m ? P.rec[d.role.m] : d === P.rbc ? P.rb : null, far, sep: Math.hypot(d.p[0] - goal.o.p[0], d.p[1] - goal.o.p[1]) };
  });
  const run = (k, spot, keep) => {
    const s = { p: [k.d.p[0], k.d.p[1]], v: k.v }, out = [], top = c.top[k.lab], a = c.a[k.lab], mate = k.man && paths.get(k.man), off = k.man ? [k.d.p[0] - k.man.p[0], k.d.p[1] - k.man.p[1]] : null;
    const ol = off ? Math.hypot(...off) : 0; if (ol > 2.6) { off[0] *= 2.6 / ol; off[1] *= 2.6 / ol; }
    for (let i = 1; i <= n; i++) {
      const t = i * __mvK;
      if (mate && (t < k.wait || spot === "stay")) { const m = mate[i - 1], b = mate[Math.max(0, i - 7)], dt = Math.max(1, Math.min(6, i - 1)) * __mvK; __mvGo(s, (i > 1 ? (m[0] - b[0]) / dt : k.v[0]) + (m[0] + off[0] - s.p[0]) / .3, (i > 1 ? (m[1] - b[1]) / dt : k.v[1]) + (m[1] + off[1] - s.p[1]) / .3, top, a + 4); }
      else if (t < k.wait) __mvGo(s, k.v[0] * .6, k.v[1] * .6, top, a);
      else __mvTo(s, spot, (T - t0) - t, top, k.far < 5 && s.v[0] * (spot[0] - s.p[0]) + s.v[1] * (spot[1] - s.p[1]) < 0 ? 23 : a);   // stops harder when the ball is behind him
      if (keep) out.push(s.p);
    }
    return { p: s.p, v: s.v, path: out, gap: Math.hypot(s.p[0] - to[0], s.p[1] - to[1]) };
  };
  for (const k of list) k.gap = run(k, to).gap;
  list.sort((a, b) => a.gap - b.gap); let rank = 0; const taken = [], room = __mv.body;
  for (const k of list) {
    let spot;
    if (k.man && !k.mine && k.far > 8 && k.gap > 1.3) spot = "stay";       // his own man still needs covering
    else if (rank < 2 || k.mine) {
      // Cannot get there in time: stay between the catch and the end zone, ready to tackle.
      spot = k.gap > 1.6 && k.d.p[1] > to[1] + 1 ? [to[0], to[1] + Math.min(1.6, k.d.p[1] - to[1])] : null; rank++;
      if (!spot) {   // he comes at the ball from his own side; the next man has to find another way in
        let a = Math.atan2(k.d.p[1] - to[1], k.d.p[0] - to[0]); for (const b of taken) { const x = Math.atan2(Math.sin(a - b), Math.cos(a - b)); if (Math.abs(x) < 1.2) a = b + 1.2 * (Math.sign(x) || 1); }
        taken.push(a); spot = [to[0] + room * Math.cos(a), to[1] + room * Math.sin(a)];
      }
    } else { const g = Math.min(k.far, 2.2 + rank * .7), x = k.d.p[0] - to[0], y = k.d.p[1] - to[1], m = Math.hypot(x, y) || 1; spot = [to[0] + x / m * g, to[1] + y / m * g]; rank++; }
    Object.assign(k, run(k, spot, 1)); k.gap = k.gap <= room ? 0 : k.gap < __mv.touch ? (k.gap - room) * __mv.touch / (__mv.touch - room) : k.gap; paths.set(k.d, k.path); end.set(k.d, { p: k.p, v: k.v });
  }
  // The rush lets up and jogs toward the passer.
  for (const d of P.defs) {
    if (paths.has(d)) continue;
    const v = d.lp ? [(d.p[0] - d.lp[0]) / __mvK, (d.p[1] - d.lp[1]) / __mvK] : [0, 0], l = Math.hypot(...v), s = { p: [d.p[0], d.p[1]], v: l > 6.5 ? v.map((x) => x * 6.5 / l) : v }, a = [];
    for (let i = 1; i <= n; i++) { const x = q[0] - s.p[0], y = q[1] - s.p[1], m = Math.hypot(x, y) || 1, w = m > 1.4 ? 2.4 : 0; __mvGo(s, x / m * w, y / m * w, 6.5, 16); a.push(s.p); }
    paths.set(d, a); end.set(d, { p: s.p, v: s.v });
  }
  return { from: P.defs.map((d) => [d, [d.p[0], d.p[1]]]), t0, T, n, paths, end, defs: list.sort((a, b) => a.gap - b.gap), fwd, far: l };
}
// Who gets it. Everything here is measured from where they are when the ball comes down.
function __mvResult(P, f, rec, to, type, out) {
  const c = __mv, luck = (n) => __mvLuck(P, n), sp = Math.hypot(...rec.v), lim = sp >= 4.5 ? c.dive : c.diveSlow, near = f.defs.filter((k) => k.gap <= c.touch), d = near[0], lv = __mvLevel(), lurk = !!d && d.d.lurk != null && P.recs[d.d.lurk] === rec.o;
  const can = !out && rec.gap <= lim && !(d && d.gap <= .3 && rec.gap - d.gap > .7 && rec.gap > c.stand), dive = rec.gap > c.stand, res = { d, dive: can && dive, off: "", contest: !!d && can };
  const front = d ? (to[0] - d.p[0]) * f.fwd[0] + (to[1] - d.p[1]) * f.fwd[1] > .15 : false, hard = (__mvCpu() ? c.yours.hard : c.hard)[lv] ?? 0;
  if (!can) { res.kind = !out && d && d.gap <= .8 && luck(1) < .42 + hard ? "int" : "pbu"; if (res.kind === "pbu" && !(d && d.gap <= .8)) res.d = null; return res; }
  let p = dive ? .82 - .45 * (rec.gap - c.stand) / (lim - c.stand) : rec.gap < .6 ? .975 : .93;
  if (P.sn.wx) p -= .03;
  const lob = type === "lob", b = c.hot, away = Math.max(0, rec.v[0] * f.fwd[0] + rec.v[1] * f.fwd[1]), ramp = (x, a, z) => Math.min(1, Math.max(0, (x - a) / (z - a)));
  if (!lob) p *= 1 - b.away * ramp(away, 2, 7) * ramp(f.far, b.from, b.full) - b.near * ramp(b.close - f.far, 0, 6);
  const under = lob && d ? (front ? 1 : .5) * c.air.over * ramp(f.far, c.air.from, c.air.full) * ramp(d.sep, 1.2, 3) * ramp(Math.hypot(d.v[0], d.v[1]), ...c.air.late) : 0;   // he was beaten at the throw and is still running when it comes down
  if (d) {
    const tight = (c.touch - d.gap) / c.touch, first = Math.max(-1, Math.min(1, rec.gap - d.gap));   // above 0: the defender is closer to it
    p *= Math.max(.03, 1 - Math.min(1, tight * 1.1) * ((lurk ? .95 : front ? .82 : .7) * (1 - under) + .15 * first + hard) - (near[1] ? .12 : 0));
  }
  if (luck(2) < p) return Object.assign(res, { kind: "comp" });
  if (!d) return Object.assign(res, { kind: "pbu", off: dive ? "" : "Dropped" });
  return Object.assign(res, { kind: d.gap <= .8 && luck(3) < (lurk ? .7 : (front ? .16 : .07) * (1 - under)) + (lob ? .03 : 0) + hard ? "int" : "pbu", off: "Covered" });
}
function __mvThrow(P, o) {
  const G = $game, r = G.t, T = r + o.f, q = [P.qb.p[0], P.qb.p[1]], c = __mv, gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const list = (o.ri != null ? [P.recs[o.ri]] : [...P.recs.filter((x) => !x.blk), ...(P.ck ? [P.rb] : [])]).map((x) => __mvCatch(P, x, o.to, r, T)).sort((a, b) => a.gap - b.gap);
  if (!list.length) return;
  // Two men who can both get there: the one whose route goes there.
  let rec = list[0]; for (const x of list) if (x.gap <= rec.gap + .4 && x.gap <= c.stand && gap(__mvRec(P, x.o).at(T), o.to) < gap(__mvRec(P, rec.o).at(T), o.to)) rec = x;
  if (rec.o === P.rb && rec.gap > c.diveSlow && list[1]) rec = list.find((x) => x.o !== P.rb);
  const f = __mvFlight(P, o.to, r, T, rec), back = rec.o === P.rb, res = __mvResult(P, f, rec, o.to, o.type, o.out), d = res.d;
  if (back && res.kind === "pbu") { const x = P.recs.map((e, i) => ({ e, i })).filter((x) => !x.e.blk).sort((a, b) => gap(a.e.p, o.to) - gap(b.e.p, o.to))[0]; res.ri = x.i; }
  const ri = back ? res.ri ?? 0 : P.recs.indexOf(rec.o), R = P.recs[ri], nat = __mvRec(P, rec.o).at(T), off = [o.to[0] - nat[0], o.to[1] - nat[1]];
  const along = off[0] * f.fwd[0] + off[1] * f.fwd[1], side = Math.sqrt(Math.max(0, off[0] ** 2 + off[1] ** 2 - along ** 2));
  const was = o.drag ? T - $engine(q, R, r, R.tch === "lob", P.g, !!P.sn.fc, 0, !!P.sn.rz)[1] : r, judged = o.drag ? (r + was) / 2 : r;   // a faster ball than usual gives him a little more time: halfway between when it left and when a usual ball would have left to arrive then
  const miss = o.out ? "Out of bounds" : side > Math.abs(along) ? "Off target" : along > 0 ? "Overthrown" : "Underthrown";
  // On his feet the ball ends in his hands. A diver reaches out to it.
  const to = res.kind === "comp" && !res.dive ? [rec.p[0] + (o.to[0] - rec.p[0]) * .3, rec.p[1] + (o.to[1] - rec.p[1]) * .3]
    : res.kind === "comp" ? [rec.p[0] + (o.to[0] - rec.p[0]) * Math.min(1, .55 / rec.gap), rec.p[1] + (o.to[1] - rec.p[1]) * Math.min(1, .55 / rec.gap)] : o.to;
  const e = G.ev = {
    kind: res.kind, ri, tRel: judged, at: r, to, tc: o.type, right: !!o.drag || o.type === R.tch, clean: res.kind === "comp" && !res.contest && !res.dive, eyeT: 0, lock: 0, lookoff: false, readers: false, needLO: false, auto: 1,
    hw: !o.drag && P.hw0 != null ? r - P.hw0 : 0, sep: Math.round((f.defs.length ? Math.min(...f.defs.map((k) => gap(k.p, rec.p))) : 99) * 10) / 10, sep0: Math.min(99, ...f.defs.map((k) => k.sep)), spot: o.to, mv: 1, by: Math.max(1, Math.round(rec.gap)),
    ...(o.drag ? { drag: 1, ran: o.ran, ...(o.ran && typeof __pkAcross === "function" && __pkAcross(P, [(o.to[0] - q[0]) / (gap(o.to, q) || 1), 0]) > .45 ? { across: 1 } : {}) } : {}), ...(judged < R.o - .25 ? { early: 1 } : judged > R.o + R.w ? { late: 1 } : {}),
  };
  if (res.kind === "comp" && res.contest) { e.contest = 1; if (d.gap < .8) e.won = 1; }
  if (res.kind === "comp" && res.dive) { e.wide = 1; e.right = false; }
  if (res.kind !== "comp") e.off = res.off || miss;
  if (d && res.kind !== "comp") { e.pm = d.d; const k = (d.p[0] - rec.p[0]) * f.fwd[0] + (d.p[1] - rec.p[1]) * f.fwd[1]; e.pmh = k > .55 ? "top" : k < -.55 ? "under" : d.mine && d.v[1] * rec.v[1] > 0 ? "trail" : "with"; }
  // Which animation fits what really happened.
  const sp = Math.hypot(...rec.v), dir = sp > 1 ? ((o.to[0] - rec.p[0]) * rec.v[0] + (o.to[1] - rec.p[1]) * rec.v[1]) / sp : -1, dv = e.dv = { t: T, rec: null, def: null, down: 0, say: "" }, x = __mvLuck(P, 7), edge = Math.min(to[0], 53.3 - to[0]);
  const lunge = sp < 3.5 || dir < -.3 ? "scoop" : "layout";
  if (res.kind === "comp") {
    if (res.dive) Object.assign(dv, { rec: lunge, down: 1, say: lunge === "scoop" ? "Scooped it!" : "Diving catch!" });
    else if (edge < .9) Object.assign(dv, { rec: "toe", down: 1, say: "Toe tap!" });
    else if (o.type === "lob" && !e.contest && x < .25) Object.assign(dv, { rec: "onehand", say: "One hand!" });
  } else {
    if (!o.out && rec.gap > c.stand && rec.gap <= c.dive + .25 && !back) dv.rec = lunge;
    if (res.kind === "int") dv.def = x < .5 ? "cut" : null;
    else if (d) dv.def = d.gap > .95 ? "tip" : e.pmh === "top" ? (x < .55 && !dv.rec ? "hit" : "swat") : e.pmh === "under" ? (x < .5 ? "tip" : "swat") : x < .55 ? "rip" : "swat";
  }
  if (back && res.kind !== "pbu" && res.kind !== "int") Object.assign(e, { kind: "check", ri: undefined, tRel: r, dv: null, off: undefined, pm: undefined });
  P.lead = undefined; for (const k of P.defs) if (!k.role.r) { k.pl = k.shad = k.brk = null; }
  P.mv = { ...f, rec, q, type: o.type, who: rec.o, i: 0, st: null, dive: res.dive || dv.rec === "layout" || dv.rec === "scoop" };
  Object.assign(G, { sel: ri, aim: null, call: null, brk: null, slo: null, thr: { t0: r, t1: T }, phase: "flight" });
  const far = gap(q, to); G.ball = { from: q, to, z0: 2.2, z1: 1.2, h: o.type === "lob" ? .9 + Math.max(0, to[1] - q[1]) * .22 : .35 + far * .05, t0: r, t1: T };
  if (o.fly) { Object.assign(G.ball, { sl: o.fly, up: null, z1: 2, h: 0 }); P.sl = { ...G.ball }; }
  $say(o.fly ? (o.fly.bullet ? "Bullet" : "Ball’s out") : o.type === "lob" ? "Lob’s up" : "Ball’s out"); $draw();
}
// Seconds in the air for a tapped throw: between the site's own ball and the one you pull back for.
function __mvAir(q, to, type, wx) {
  const far = Math.hypot(to[0] - q[0], to[1] - q[1]); return type === "lob" ? (.24 + far / 20.5) * (wx === 1 ? 1.12 : 1) : (.14 + far / 29) * (wx === 2 ? 1.1 : 1);
}
// The game's own throw (tapping a receiver, or the computer), in Player vs Computer.
function __mvPass(i, type, auto) {
  const G = $game, P = G.P, o = P?.recs[i]; if (G.mode !== "vs" || !__mvOn() || !o || o.blk) return false;
  type = type || o.tch; const q = P.qb.p, [at, f0] = $engine(q, o, G.t, type === "lob", P.g, !!P.sn.fc, P.sn.wx, !!P.sn.rz), to = [at[0], at[1]], was = $route(o, G.t + f0); let f = f0;
  for (let n = 0; n < 3; n++) { f = __mvAir(q, to, type, P.sn.wx); const now = $route(o, G.t + f); to[0] = Math.min(52.3, Math.max(1, at[0] + now[0] - was[0])); to[1] = Math.min(P.g + 9, at[1] + now[1] - was[1]); }
  if (__vs.v?.poss === "cpu") { const far = Math.hypot(to[0] - q[0], to[1] - q[1]), m = ({ rookie: 2.1, pro: 1.5, allpro: 1.2, mac: 1 }[__mvLevel()] ?? 1) * (.35 + .045 * far) * Math.sqrt(-2 * Math.log(1 - .98 * __mvLuck(P, 11))) * .75, a = __mvLuck(P, 13) * 6.283; to[0] += m * Math.cos(a); to[1] += m * Math.sin(a); }
  __mvThrow(P, { to, f, type, ri: i, out: to[0] < .3 || to[0] > 53 || to[1] > P.g + 9.7 }); return true;
}

// ---- keeping everybody where the model puts them
function __mvPin(t) {
  const G = $game, P = G.P; if (!P || !__mvOn()) return;
  if (G.phase === "flight" && !P.mv && G.ev?.kind === "check" && P.ck && G.thr) {   // the checkdown button
    const c = __mvCatch(P, P.rb, G.ev.to, t, G.thr.t1); P.mv = { ...__mvFlight(P, G.ev.to, t, G.thr.t1, c), rec: c, who: P.rb, i: 0, st: null };
  }
  const m = P.mv; if (!m) return;
  if (G.phase === "flight") { __mvHigh(G, P, m); if (G.ball?.to[1] > 16) G.camT = Math.max(G.camT, Math.min(__mvFar(G.bp?.[1] ?? 0) - 15, Math.max(0, P.g - 12))); const i = Math.min(m.n, Math.round((t - m.t0) / __mvK)) - 1; if (i < 0) { for (const [e, p] of m.from) e.p = p; return; } for (const [e, a] of m.paths) { e.lp = i ? a[i - 1] : e.p; e.p = a[i]; } return; }
  if (G.phase !== "after") return;
  if (!m.st) return;
  const dt = __mvK, k = m.k;
  for (const [e, s] of m.st) if (k || e !== G.car) e.p = s.p; else s.p = e.p;   // a man running back an interception is moved by the game
  if (k) {
    const b = m.who;
    if (!k.done) __ruCarry(P, k, t, dt); else if (k.coast) { const s = m.st.get(b); __mvGo(s, 0, 0, 9.5, 14); b.p = [Math.min(52.8, Math.max(.5, s.p[0])), Math.min(P.g + 9.5, s.p[1])]; } else { const u = Math.min(1, Math.max(0, (t - k.done.t) / .22)), d = k.done; b.p = [d.a[0] + (d.b[0] - d.a[0]) * u, d.a[1] + (d.b[1] - d.a[1]) * u]; }
    __ruChase(P, k, t, dt); m.st.get(b).p = b.p;
    for (const [e] of k.st) m.st.get(e).p = e.p;
  }
  const car = G.car;
  for (const [e, s] of m.st) {
    if (k && (e === m.who || k.st.has(e))) continue;
    if (e === car) continue;
    if (m.down?.has(e)) __mvGo(s, 0, 0, 9.5, 55);   // sliding on the grass
    else if (car && e.side === "off" && !k) { const x = car.p[0] - s.p[0], y = car.p[1] - s.p[1], l = Math.hypot(x, y) || 1, v = l > 1.3 ? 7.5 : 0; __mvGo(s, x / l * v, y / l * v, 8, 13); }
    else __mvGo(s, 0, 0, 9.5, 9);
    e.p = s.p;
  }
}
// A long ball must not leave the top of a wide, short picture: the camera hurries after it.
function __mvHigh(G, P, m) {
  const b = G.bp; if (!b || !G.ball) return;
  const p = $proj(b[0], b[1], b[2] + __rbLift); if (p[3] >= 1 && p[1] < 60) m.high = 1;
}
function __mvEase() { return $game.phase === "flight" && $game.P?.mv?.high ? 6 : 3.2; }
// An interception: he bends his run into the return instead of turning on the spot.
function __mvPick() {
  const G = $game, d = G.ev?.pm, r = G.ev?.kind === "int" && d?.run, m = G.P?.mv; if (!r || !m || r.c || r.m) return;
  const v = m.end.get(d)?.v ?? [0, 0], k = Math.min((r.t1 - r.t0) / 2.5, 1.2 / (Math.hypot(v[0], v[1]) || 1)); r.t1 = Math.max(r.t1, r.t0 + (Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]) + 1.2) * 1.25 / 9.5); r.c = [Math.min(52.8, Math.max(.5, r.a[0] + v[0] * k)), r.a[1] + v[1] * k];
}
// The camera looks ahead to where the ball comes down.
function __mvFar(y) { const b = $game.ball; return __mvOn() && b?.to ? Math.max(y, $game.P.mv?.high ? Math.min(b.to[1] + 12, y + 22) : Math.min(b.to[1], y + 16)) : y; }
// The ball is there.
function __mvArrive(t) {
  const G = $game, P = G.P, m = P?.mv, e = G.ev; if (!m || !e) return false;
  m.down = new Set(); if (m.dive) m.down.add(m.who); if (e.dv?.def === "tip" && e.pm) m.down.add(e.pm); if (e.dv?.def === "hit") m.down.add(m.who);
  m.st = new Map([...m.end].map(([o, s]) => [o, { p: [s.p[0], s.p[1]], v: [s.v[0], s.v[1]] }]));
  if (e.kind === "int") {
    // He takes it back the other way until somebody gets him. The game plays that run.
    return false;
  }
  if (e.kind !== "comp" && e.kind !== "check") return false;
  const b = m.who, s = m.st.get(b), g = P.g, c = __ru; G.phase = "after"; G.tA = t; G.whistle = 1e9; G.car = b;
  let r = (P.sn.seed || 1) % 2147483646 + Math.round(t * 120) + 1; for (let i = 0; i < 5; i++) r = (r * 16807) % 2147483647;
  const k = m.k = { rnd: () => (r = (r * 16807) % 2147483647) / 2147483647, who: b, t0: t, top: __mvRec(P, b).top / __mv.rec.top * __mv.yac, st: new Map(), tries: 0, steer: 0, cut: -9, aim: s.p[0], v: m.type === "bullet" ? s.v.map((x) => x * __mv.hot.gather) : s.v, dir: null, pass: 1, slow: t + .12 };
  const lv = (c.levels[__mvLevel()] ?? [1])[0];
  for (const d of P.defs) { const q = m.st.get(d); if (!q) continue; const lab = c.def[d.lab] ? d.lab : "S"; k.st.set(d, { lab, wait: 0, man: null, v: q.v, sp: __mv.chase[lab] * (__mvCpu() ? __mv.yours.chase[__mvLevel()] ?? .97 : lv), miss: -9, tried: t + .1 }); }
  b.run = { a: [b.p[0], b.p[1]], b: [b.p[0], b.p[1] + 2], t0: t, t1: 1e9 };
  G.fx?.push({ x: e.to[0], y: e.to[1], t0: t, c: "rgba(22,163,74,A)" });
  G.call = { e: b, txt: e.dv?.say || (e.won ? "Big catch!" : "Caught"), c: e.won ? "#b8892e" : "#2f7d5b", t0: t }; $cheer("us", e.won ? .9 : .3);
  if (e.to[1] >= g) {
    const w = k.v; __ruStop(P, k, t, null, "td");
    if (e.dv?.down) { k.done.b = [b.p[0] + w[0] * .08, Math.min(g + 9.5, Math.max(g + .3, b.p[1] + w[1] * .08))]; } else k.coast = 1;   // already in the end zone: he slows down the way he was going
  }
  else if (e.dv?.down) { k.v = s.v.map((x) => x * .7); __ruStop(P, k, t, null, "down"); }
  return true;
}
}
