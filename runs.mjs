// Handing the ball off and changing the play at the line, in Player vs Computer. Goes on after dives.mjs. Written up in PLAYS.md.
export const run = {
  mesh: .42,                                  // seconds until the running back has the ball
  speed: 8.2, start: 7, turn: 22,             // running back: top speed and speed behind the line, yards a second; how sharply he changes direction
  steer: 2.6,                                 // how much your steering counts against his own choice of lane
  def: { DL: 4.5, LB: 6.8, S: 8.25, CB: 8.4 }, // defenders' speed
  wait: { DL: .1, LB: .42, S: .7, CB: .9 }, man: .4,   // seconds before each sees it is a run; longer for a man chasing a receiver
  hold: [1.3, 1.6], holdDown: [.55, .95],       // how long a lineman holds his block, and a block farther downfield: at least, plus up to
  tackle: { DL: .8, LB: .82, S: .7, CB: .66 }, second: .1, juke: .28,   // chance the tackle sticks, more for each man after the first, less right after a sharp cut
  reach: .95,
  levels: { rookie: [.95, 1.12], pro: [1, 1], allpro: [1.02, .93], mac: [1.03, .9] },   // defenders' speed, length of the blocks
  keyed: .5,                                  // how much sooner they react if you run nearly every play
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addRuns(js) {
  if (!js.includes("const __vs=") || !js.includes("function __pkStep(")) throw new Error("runs: add Player vs Computer and the pocket first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`runs: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const [, keep, whistle] = find("step end", `(${N})\\(\\),${h}\\.phase==="after"&&${N}>=${h}\\.whistle&&(${N})\\.whistle\\(\\)\\}`);
  const cheer = find("crowd", `(${N})\\("them",\\.35\\),`)[1];
  edit("step", `__hitchTick\\(t\\);`, (m) => `if(__ruStep(t))return;${m[0]}`);
  // Words and points: a run is not graded like a throw.
  edit("grade", `function ${N}\\(e,t,n=0\\)\\{(?=const s=t\\.ri!=null\\?e\\.recs)`, (m) => `${m[0]}if(t.run)return __ruGrade(e,t);`);
  edit("title", `function ${N}\\(\\{P:e,e:t,R:n\\}\\)\\{(?=const s=${N}\\(e\\),r=${N}\\(\\{P:e,e:t\\}\\);if\\(t\\.hosp)`, (m) => `${m[0]}if(t.run)return"Handoff";`);
  edit("coach", `function ${N}\\(e\\)\\{(?=const\\{P:t,e:n,R:s\\}=e,r=n\\.ri!=null\\?t\\.recs\\[n\\.ri\\]:null,o=t\\.recs\\.find)`, (m) => `${m[0]}if(e.e.run)return __ruSay(e.P,e.e);`);
  edit("card", `if\\(!r\\|\\|!a\\)return null;(?=const f=${N}\\(o\\),u=${N}\\(c\\))`, (m) => `${m[0]}if(a.run)return __ruCard(__ruJ,o,a);`);
  edit("tape", `function ${N}\\(e,t,n\\)\\{(?=const s=e\\.lab,r=e\\.recs\\.find)`, (m) => `${m[0]}if(t.run)return __ruTape(e,t,n);`);
  // P switches between the two, so its hint sits on the one you are not using.
  edit("protection key", `,(${N})==="max"&&(${N}\\.jsx\\("kbd",\\{"aria-hidden":"true",children:"P"\\}\\))`, (m) => `," ",e.prot!==${m[1]}&&e.mode!=="tutorial"&&${m[2]}`);
  edit("buttons", `(children:\\["Motion ",(${N})\\.jsx\\("kbd",\\{"aria-hidden":"true",children:"M"\\}\\)\\]\\}\\),)`, (m) => `${m[1]}e.mode==="vs"&&__ruButtons(__ruJ=${m[2]}),`);
  edit("key list", `\\[\\[\\["M"\\],"Motion"\\],\\.\\.\\.${h}\\.mode==="vs"\\?\\[\\]`, (m) => m[0].slice(0, -2) + `[[["H"],"Hand off"],[["Q"],"Audible"]]`);

  const code = `\nvar __ruJ;const __rr={get rec(){return ${keep}},get end(){return ${whistle}},get cheer(){return ${cheer}}};\nconst __ru=${JSON.stringify(run)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(rec|end|cheer)\b/g, "__rr.$1").replace(/\$(game|hike|draw|route)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
// The list belongs to one snap, so it never opens by itself on the next.
let __ruOpen = null;
function __ruShown() { return !!__ruOpen && $game.phase === "pre" && __ruOpen === $game.snaps?.[$game.i]; }
function __ruMine() { const G = $game; return G.mode === "vs" && G.screen === "game" && G.phase === "pre" && __vs.v?.poss === "you" && ["play", "go4"].includes(__vs.v.stage) && !!G.P; }
function __ruCan() { return __ruMine() && $game.P.look !== "empty" && !$game.P.ru; }
function __ruGo() {
  if (!__ruCan()) return;
  __ruOpen = null; __ruSettle(); const G = $game, v = __vs.v, last = (v.runs ?? []).slice(-6), share = last.reduce((a, b) => a + b, 0) / Math.max(4, last.length);
  G.P.ru = __ruPlan(G.P, v.level, share); $hike();
}
// Who blocks whom, and which way it goes.
function __ruPlan(P, level, share) {
  const c = __ru, lv = c.levels[level] ?? [1, 1]; let r = (P.sn.seed || 1) % 2147483646 + 1; for (let i = 0; i < 5; i++) r = (r * 16807) % 2147483647;
  const k = { rnd: () => (r = (r * 16807) % 2147483647) / 2147483647, lv, on: 0, st: new Map(), blk: [], tries: 0, spans: new Map(), steer: 0, cut: -9, share };
  const mid = 26.65, box = P.defs.filter((d) => d.pre[1] < 7.5 && Math.abs(d.pre[0] - mid) < 8.5);
  // He starts toward the side with more blockers than defenders.
  const Y = P.recs.find((o) => o.id === "Y"), side = (s) => box.filter((d) => (d.pre[0] - mid) * s > .5).length - (Y && Math.abs(Y.path[0][0] - mid) < 8 && (Y.path[0][0] - mid) * s > 0 ? 1 : 0);
  const l = side(-1), rr = side(1), s = l === rr ? (k.rnd() < .5 ? 1 : -1) : l < rr ? -1 : 1;
  k.aim = mid + s * (1.2 + 3 * k.rnd()); k.box = box.length; k.have = 5 + P.recs.filter((o) => Math.abs(o.path[0][0] - mid) < 7.5).length;
  for (const d of P.defs) {
    const lab = c.def[d.lab] ? d.lab : "S", man = /^[XHYZ]$/.test(d.role.m ?? "");
    const wait = d.role.r ? .05 : (c.wait[lab] + (man ? c.man : 0)) * (1 - c.keyed * Math.max(0, share - .35) / .65) * (.85 + .3 * k.rnd());
    k.st.set(d, { lab, wait, man: man ? P.recs.find((o) => o.id === d.role.m) : null, v: [0, 0], sp: c.def[lab] * lv[0] * (.96 + .08 * k.rnd()), miss: -9, tried: -9 });
  }
  const free = new Set(P.defs), take = (b, from, sp, deep) => {
    const list = [...free].filter(from).sort((a, z) => Math.hypot(a.pre[0] - b[0], a.pre[1] - b[1]) - Math.hypot(z.pre[0] - b[0], z.pre[1] - b[1]));
    const d = list[0]; if (d) free.delete(d); return d ? { d, sp, deep } : null;
  };
  const add = (e, x, m) => m && k.blk.push({ e, ...m, t: 0, until: 0, off: 0 });
  // The five linemen: front men first, each to the nearest, then whoever is left goes after a linebacker.
  const line = new Set(P.ol);
  for (const d of P.defs.filter((q) => q.lab === "DL")) { const e = [...line].sort((a, b) => Math.abs(a.x0 - d.pre[0]) - Math.abs(b.x0 - d.pre[0]))[0]; if (e) { line.delete(e); free.delete(d); add(e, 0, { d, sp: 5 }); } }
  const near = (d) => d.pre[1] < 8 && Math.abs(d.pre[0] - mid) < 8;
  for (const e of line) add(e, 0, take([e.x0, 0], near, 5.2, 1));
  for (const o of P.recs) add(o, 0, take(o.path[0], Math.abs(o.path[0][0] - mid) < 7.5 ? near : (d) => Math.abs(d.pre[0] - o.path[0][0]) < 9, 5.8, 1));
  return k;
}
function __ruStep(t) {
  const G = $game, P = G.P, k = P?.ru; if (!k || !["live", "after"].includes(G.phase)) return false;
  const c = __ru, dt = 1 / 120, b = P.rb, mid = 26.65, S = P.rbS < 0 ? -1 : 1, near = (a, z) => Math.hypot(a[0] - z[0], a[1] - z[1]), lim = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  if (!k.on) {
    k.on = 1; k.from = [b.p[0], b.p[1]]; k.v = [0, 0]; G.aim = null; G.call = null; G.ball = null; G.bp = null; G.thr = null; G.slo = null; G.brk = null; G.hint = null;
    G.ev = { kind: "check", run: 1, tRel: 0, at: 0, to: [k.aim, 0], yds: 0, td: false, box: k.box, have: k.have }; G.phase = "after"; G.tA = c.mesh; G.whistle = 1e9; G.car = null; G.chip = "Handoff"; $draw();
  }
  // The exchange: he takes a step back and turns, the runner crosses in front of him.
  const q = Math.min(1, t / .35); P.qb.p = [mid - S * .3 * q, -5 - .5 * q];
  if (t > c.mesh + .16) { const u = Math.min(1, (t - c.mesh - .16) / .9), w = 1 - (1 - u) * (1 - u); P.qb.p = [P.qb.p[0] - (Math.sign(k.aim - mid) || S) * 2.4 * w, P.qb.p[1] - .5 * w]; }   // two hard steps the other way, as if he still had it
  const spot = [mid + S * .9, -5.1];
  if (t < c.mesh) {
    const u = Math.min(1, t / c.mesh), w = u * u * (3 - 2 * u), was = b.p; b.p = [k.from[0] + (spot[0] - k.from[0]) * w, k.from[1] + (spot[1] - k.from[1]) * w];
    k.v = [(k.aim - b.p[0]) * .5, 2.5];
  } else if (!k.done) { if (!G.car) { G.car = b; b.run = { a: [b.p[0], b.p[1]], b: [k.aim, 0], t0: t, t1: 1e9 }; } __ruCarry(P, k, t, dt); }
  else {
    const u = lim((t - k.done.t) / .22, 0, 1), d = k.done; b.p = [d.a[0] + (d.b[0] - d.a[0]) * u, d.a[1] + (d.b[1] - d.a[1]) * u];
  }
  __ruBlocks(P, k, t, dt); __ruChase(P, k, t, dt);
  if (t >= c.mesh) G.bp = [b.p[0] + .35, b.p[1], 1.15, 1, 0];
  G.camT = Math.max(0, Math.min(b.p[1] - 11, Math.max(0, P.g - 12))); G.k = (G.k || 0) + 1;
  $rec(); if (t >= G.whistle) $end.whistle();
  return true;
}
// Defenders he has to mind: everybody not on the ground. Blocked ones only count up close.
function __ruCarry(P, k, t, dt) {
  const c = __ru, b = k.who || P.rb, G = $game, keys = typeof __pkKeys !== "undefined" ? __pkKeys : new Set();
  const want = Math.max(-1, Math.min(1, (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0) + k.steer));
  if (Math.abs(want) > .3 && Math.sign(want) !== k.last) { if (k.last) k.cut = t; k.last = Math.sign(want); }
  if (t >= (k.think ?? 0)) {
    k.think = t + .07; let best = -1e9;
    const past = b.p[1] > .5;
    for (let a = -80; a <= 80; a += 10) {
      const x = Math.sin(a * Math.PI / 180), y = Math.cos(a * Math.PI / 180); let s = 1.5 * y + (want ? c.steer * want * x : 0);
      if (!past && !want) s -= .16 * Math.abs(k.aim - (b.p[0] + x * 2.4));
      const e = b.p[0] + x * 3; if (e < 1.5 || e > 51.8) s -= 1.6;
      for (const [d, m] of k.st) {
        if (t < m.miss) continue;
        const held = m.held, w = held ? .75 : 1.5;
        for (const f of [.18, .42, .75]) {
          const g = Math.hypot(b.p[0] + x * 6 * f - d.p[0] - (held ? 0 : m.v[0] * f * .7), b.p[1] + y * 6 * f - d.p[1] - (held ? 0 : m.v[1] * f * .7));
          s -= w * Math.exp(-((g / (held ? .95 : 1.5)) ** 2)) * (1.1 - f);
        }
      }
      if (!past) for (const o of P.ol) { const g = Math.hypot(b.p[0] + x * 1.6 - o.p[0], b.p[1] + y * 1.6 - o.p[1]); s -= .5 * Math.exp(-((g / .7) ** 2)); }
      if (k.dir && !want) s -= .25 * Math.hypot(x - k.dir[0], y - k.dir[1]);
      if (s > best) { best = s; k.next = [x, y]; }
    }
    k.dir = k.next;
  }
  const top = (k.top ? Math.min(k.top, Math.max(5.5, Math.hypot(k.v[0], k.v[1]) + 1)) : b.p[1] < 0 ? c.start : Math.min(c.speed, c.start + b.p[1] * .55)) * (t < (k.slow ?? 0) ? .55 : 1), dx = k.dir[0] * top - k.v[0], dy = k.dir[1] * top - k.v[1], l = Math.hypot(dx, dy), a = Math.min(1, c.turn * dt / (l || 1));
  k.v[0] += dx * a; k.v[1] += dy * a; b.p = [b.p[0] + k.v[0] * dt, b.p[1] + k.v[1] * dt];
  if (b.p[1] >= P.g) return __ruStop(P, k, t, null, "td");
  if (b.p[0] < .4 || b.p[0] > 52.9) return __ruStop(P, k, t, null, "out");
  // Anybody close enough gets one try.
  for (const [d, m] of k.st) {
    if (t < m.miss || t < m.tried || Math.hypot(d.p[0] - b.p[0], d.p[1] - b.p[1]) > (m.held ? .72 : c.reach)) continue;
    const p = (c.tackle[m.lab] + c.second * k.tries - (t - k.cut < .35 ? c.juke : 0)) * (m.held ? .45 : 1); k.tries += m.held ? 0 : 1; m.tried = t + .5;
    if (k.rnd() < p) return __ruStop(P, k, t, d);
    if (m.held) continue;
    m.miss = t + 1.1; k.slow = t + .3; d.whiff = { a: [d.p[0], d.p[1]], b: [d.p[0], d.p[1]], t0: t, t1: t + .12, up: t + 1.1 };
    G.call = { e: b, txt: t - k.cut < .35 ? "Made him miss!" : "Broke a tackle!", c: "#2f7d5b", t0: t }; $game.ev.broke = 1;
  }
  if (t > 14) __ruStop(P, k, t, null);
}
function __ruStop(P, k, t, by, how) {
  const G = $game, b = k.who || P.rb, e = G.ev, td = how === "td", l = Math.hypot(k.v[0], k.v[1]) || 1, on = td ? 2.2 : how === "out" ? .8 : how === "down" ? l * .11 : .35 + k.rnd() * .8, fwd = by && k.v[1] < 0 ? -.4 : on;
  k.done = { t, a: [b.p[0], b.p[1]], b: [b.p[0] + k.v[0] / l * on * (td || how ? 1 : .5), Math.max(P.g - 109, b.p[1] + (td || how ? Math.abs(k.v[1]) / l * on : fwd))] };
  if (!td && k.done.b[1] >= P.g) k.done.b[1] = P.g - .4;
  // Yards are rounded, so a first down also has to look like one.
  if (!td && how !== "out" && k.done.b[1] >= P.need - .5 && k.done.b[1] < P.need + .3) k.done.b[1] = Math.min(P.g - .4, P.need + .3);
  const y = how === "out" ? b.p[1] : k.done.b[1];
  e.td = td; e.yds = td ? P.g : Math.min(P.g - 1, Math.round(y)); e.out = how === "out" ? 1 : 0; if (!k.pass) e.to = [k.done.b[0], k.done.b[1]];   // on a pass this stays the spot of the catch
  b.run = { a: [b.p[0], b.p[1]], b: k.done.b, t0: k.t0 ?? __ru.mesh, t1: t + .16 };
  if (by) { by.pl = { a: [by.p[0], by.p[1]], b: [k.done.b[0], k.done.b[1] - .3], t0: t, t1: t + .16, lin: 1 }; e.by = by.lab; }
  const first = td || e.yds >= P.need;
  if (!(how === "down" && e.dv?.say)) G.call = { e: b, txt: td ? "Touchdown!" : how === "out" ? "Out of bounds" : e.yds <= 0 ? (k.pass ? "No gain" : "Stuffed") : first ? "First down" : `${e.yds} yard${e.yds === 1 ? "" : "s"}`, c: td ? "#b8892e" : e.yds <= 0 ? "#c8322e" : "#2f7d5b", t0: t + .12 };
  $cheer(e.yds <= 0 ? "them" : "us", td ? 1 : first ? .6 : .25); G.whistle = t + (td ? 1.3 : .8);
}
function __ruTo(p, to, sp, dt) { const x = to[0] - p[0], y = to[1] - p[1], l = Math.hypot(x, y), g = Math.min(l, sp * dt); return l < 1e-6 ? p : [p[0] + x / l * g, p[1] + y / l * g]; }
function __ruBlocks(P, k, t, dt) {
  const c = __ru, b = P.rb.p, slow = k.done ? .35 : 1;
  for (const x of k.blk) {
    const d = x.d, m = k.st.get(d), p = x.e.p;
    if (x.off || k.done) { if (m.held === x) { m.held = null; __ruSpan(k, x, t); } x.e.p = __ruTo(p, [p[0] + (b[0] - p[0]) * .3, Math.max(p[1], b[1] - 2)], 2.4 * slow, dt); continue; }
    if (m.held && m.held !== x) { x.off = 1; continue; }
    if (!m.held) {
      // Get between him and the runner.
      const l = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]) || 1, to = [d.p[0] + (b[0] - d.p[0]) / l * .6, d.p[1] + (b[1] - d.p[1]) / l * .6];
      x.e.p = __ruTo(p, to, x.sp, dt);
      if (Math.hypot(d.p[0] - x.e.p[0], d.p[1] - x.e.p[1]) < 1.05) { const h = x.deep ? c.holdDown : c.hold; m.held = x; x.t = t; x.until = t + (h[0] + h[1] * k.rnd()) * k.lv[1]; const s = k.spans; s.get(d) ?? s.set(d, []); s.get(x.e) ?? s.set(x.e, []); s.get(d).push([t, 1e9]); s.get(x.e).push([t, 1e9]); }
      else if (t > 3.2 || d.p[1] < p[1] - 2.5) x.off = 1;
      continue;
    }
    if (t >= x.until) { x.off = 1; m.held = null; __ruSpan(k, x, t); continue; }
    // Locked up: he is driven back and away from the lane.
    const s = Math.sign(d.p[0] - k.aim) || 1, w = x.deep ? .5 : .8; d.p = [d.p[0] + s * w * dt, d.p[1] + (x.deep ? .3 : .45) * dt]; m.v = [0, 0];
    x.e.p = __ruTo(p, [d.p[0] - s * .25, d.p[1] - .8], 3, dt);
  }
}
function __ruSpan(k, x, t) { for (const e of [x.d, x.e]) { const l = k.spans.get(e)?.at(-1); if (l && l[1] > 1e8) l[1] = t; } }
function __ruChase(P, k, t, dt) {
  const b = (k.who || P.rb).p;
  for (const [d, m] of k.st) {
    if (m.held || t < m.miss) continue;
    if (d.pl && k.done) { d.p = __ruTo(d.p, d.pl.b, 6, dt); continue; }
    if (k.done) { const l = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]), v = Math.hypot(m.v[0], m.v[1]); if (v > 2.6) { const s = Math.max(0, v - 15 * dt) / v; m.v = [m.v[0] * s, m.v[1] * s]; d.p = [Math.min(52.8, Math.max(.5, d.p[0] + m.v[0] * dt)), d.p[1] + m.v[1] * dt]; } else if (l > 2.2) d.p = __ruTo(d.p, b, 2.6, dt); continue; }
    if (t < m.wait) {   // still playing the pass
      if (m.man && m.man.p[1] > d.p[1] - 4) d.p = __ruTo(d.p, [m.man.p[0], Math.max(d.p[1], m.man.p[1] + 2)], 2.5, dt);
      else if (m.lab !== "DL") d.p = [d.p[0], d.p[1] + .7 * dt];
      continue;
    }
    const gap = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]), lead = Math.min(k.pass ? 1.5 : .9, gap / (m.sp + 3)), v = !k.pass && t < __ru.mesh ? [0, 1.5] : k.v;
    // The front men hold their ground until he picks a lane; the deep men keep him in front of them.
    const to = [b[0] + v[0] * lead, Math.max(b[1] + v[1] * lead, m.lab === "DL" && b[1] < -1 ? -1.6 : -9)], l = Math.hypot(to[0] - d.p[0], to[1] - d.p[1]) || 1;
    const ax = (to[0] - d.p[0]) / l * m.sp - m.v[0], ay = (to[1] - d.p[1]) / l * m.sp - m.v[1], al = Math.hypot(ax, ay), g = Math.min(1, 21 * dt / (al || 1));
    m.v[0] += ax * g; m.v[1] += ay * g; d.p = [Math.min(52.8, Math.max(.5, d.p[0] + m.v[0] * dt)), d.p[1] + m.v[1] * dt];
  }
}

// ---- how they look
function __ruPose(e, P, s, T, wall, since, at, loop, run) {
  const k = P.ru, c = __ru; if (!$game.ev?.run) return null;
  if (e.k === "qb") return T < c.mesh - .04 ? ["give", 0] : T < c.mesh + .35 ? ["give", 1] : ["stand", 0];
  if (e.k === "rb") return T < c.mesh ? (T > c.mesh - .14 ? ["take", 0] : run()) : null;
  for (const [a, b] of k.spans.get(e) ?? []) if (T >= a && T < b) return loop("block");
  if (e.k === "ol" || e.k === "rec") return s.v > .7 && !s.rest ? run() : ["stand", 0];
  return null;
}

// ---- what the game says
function __ruYards(e) { return e.td ? "Touchdown" : e.yds < 0 ? `Loss of ${-e.yds}` : e.yds === 0 ? "No gain" : `${e.yds} yard${e.yds === 1 ? "" : "s"}`; }
function __ruGrade(P, e) {
  const first = e.td || e.yds >= P.need;
  return { tag: first ? "G" : e.yds >= 4 ? "G" : "M", dime: false, read: 0, timing: 0, touch: 0, eyes: 0, conv: 0, mot: 0, hit: 0, prot: 0, pts: e.yds, head: `Handoff. ${__ruYards(e)}.`, ban: e.td ? "Touchdown" : first ? "First down" : __ruYards(e), sub: "" };
}
function __ruSay(P, e) {
  const n = e.box ?? 6, b = e.have ?? 5, many = `They had ${n} men up close and you had ${b} to block them: ` + (n <= b ? "enough, so a run made sense." : "more than you could block.");
  return `${e.td ? "He took it all the way." : e.yds >= P.need ? `${__ruYards(e)}, and a first down.` : `${__ruYards(e)}.`} ${many}`;
}
function __ruCard(J, P, e) {
  return J.jsxs("div", { className: "card res", children: [
    J.jsx("span", { className: "tag", children: "Handoff" }),
    J.jsxs("div", { className: "big", children: [e.yds < 0 ? "−" : e.yds ? "+" : "", Math.abs(e.yds), J.jsx("small", { children: Math.abs(e.yds) === 1 ? " yard" : " yards" })] }),
    J.jsx("p", { className: "coach", children: __ruSay(P, e) }),
    J.jsx("p", { className: "wxnote", children: "Runs are not graded. Steer him left or right after the handoff. The more often you run, the sooner they see it coming." }),
  ] });
}
function __ruTape(P, e, end) {
  const c = __ru, ring = (d, col, label) => ({ kind: "ring", at: { k: "def", id: d.id }, color: col, ...(label ? { label } : {}) });
  const box = P.defs.filter((d) => d.pre[1] < 7.5 && Math.abs(d.pre[0] - 26.65) < 8.5);
  const beats = [{ t: 0, title: "Count the men up close", text: `${box.length} defenders are near the line. You have ${e.have ?? 5} blockers there. Run when you have at least as many blockers as they have men up close.`, marks: box.map((d) => ring(d, "#ffd400")) },
    { t: Math.min(end - .05, c.mesh + .1), title: "The handoff", text: "The linemen lock up the men in front of them. He looks for the gap, or goes where you steer him.", marks: [{ kind: "ring", at: { k: "rb" }, color: "#ffd84d" }] },
    { t: Math.max(.2, end - .5), title: __ruYards(e), text: __ruSay(P, e), marks: [{ kind: "ring", at: { k: "rb" }, color: "#ffd84d" }] }];
  return beats;
}

// ---- buttons, and changing the play
function __ruAudible() { if (!__ruMine() || $game.P.ru) return; __ruOpen = __ruShown() ? null : $game.snaps[$game.i]; if (__ruOpen) __vs.audibles(); $draw(); }
let __ruSlide = 0, __ruSet = null;
// A snap, a handoff or motion does not wait for them: everybody is on his spot at once.
function __ruSettle() { if (!__ruSet) return; ++__ruSlide; if ($game.P === __ruSet.P) for (const [e, , b] of __ruSet.set) e.p = [b[0], b[1]]; __ruSet = null; }
function __ruPick(i) {
  const G = $game, was = G.P; if (!__ruMine()) return;
  if (__vs.audibles()[i]?.on) { __ruOpen = null; $draw(); return; }   // the play you already have: just close the list
  if (!__vs.audible(i)) return;
  // Everybody walks to his new spot.
  const P = G.P, set = [...P.recs, ...P.defs, P.rb].map((e, n) => { const o = [...was.recs, ...was.defs, was.rb][n]; return [e, [o.p[0], o.p[1]], [e.p[0], e.p[1]]]; }), t0 = performance.now(), id = ++__ruSlide; __ruSet = { P, set };
  const go = () => {
    if (id !== __ruSlide || $game.P !== P || $game.phase !== "pre") return;
    const u = Math.min(1, (performance.now() - t0) / 550), w = u * u * (3 - 2 * u);
    for (const [e, a, b] of set) e.p = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
    if (u < 1) requestAnimationFrame(go); else __ruSet = null;
  };
  __ruOpen = null;   // the list covers the players
  go(); $draw();
}
// Groups in the menu: Quick, Deep, Screen and, once there is a run book, Run.
function __ruTab(x) { const l = __vs.groups(), i = l.findIndex((g) => g.k === __vs.group); __vs.audibles(typeof x === "string" ? x : l[(i + x + l.length) % l.length].k); $draw(); }
function __ruArt(J, art) {
  if (!art) return null;
  const pt = (q) => `${q[0].toFixed(1)},${(25 - q[1]).toFixed(1)}`, men = [...art.recs, ...(art.rb ? [art.rb] : []), ...[art.qb, ...(art.pull ?? [])].filter(Boolean).map((path) => ({ path }))], out = [];
  // A curl or comeback turns back only a little. Drawn that small it is a blot, so open the hook up.
  const hook = (p) => {
    let k = 0; p.forEach((q, i) => { if (q[1] > p[k][1]) k = i; });
    const t = p[k], z = p[p.length - 1], dx = z[0] - t[0], dy = t[1] - z[1];
    if (dy < .4 || k === 0 || Math.hypot(dx, dy) > 7) return p;
    return [...p.slice(0, k + 1), [t[0] + (Math.sign(dx) || Math.sign(26.65 - t[0])) * Math.max(3.6, Math.abs(dx)), t[1] - Math.max(3.2, dy)]];
  };
  men.forEach((m, i) => {
    if (m.path?.length > 1) {
      const p = hook(m.path), z = p[p.length - 1], y = p.slice(0, -1).reverse().find((q) => Math.hypot(q[0] - z[0], q[1] - z[1]) > 1) ?? p[0], a = Math.atan2(z[1] - y[1], z[0] - y[0]), w = (d) => pt([z[0] - 2.2 * Math.cos(a + d), z[1] - 2.2 * Math.sin(a + d)]);
      out.push(J.jsx("polyline", { points: p.map(pt).join(" ") }, "r" + i), J.jsx("polyline", { points: `${w(.6)} ${pt(z)} ${w(-.6)}` }, "a" + i));
    }
    if (m.at) out.push(J.jsx("circle", { cx: m.at[0], cy: 25 - m.at[1], r: 1.1, fill: "currentColor" }, "m" + i));
  });
  (art.blocks ?? []).forEach(([a, b], i) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, n = [-y / l * 1.5, x / l * 1.5]; out.push(J.jsx("polyline", { points: [a, b, [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]]].map(pt).join(" ") }, "b" + i)); });   // a block: a line with a bar across the end
  return J.jsxs("svg", { viewBox: "0 0 53.3 33", className: "ru-art", fill: "none", stroke: "currentColor", strokeWidth: 1, "aria-hidden": "true", children: [J.jsx("path", { d: "M0 25H53.3", strokeWidth: .4, opacity: .5 }, "los"), ...[-2, -1, 0, 1, 2].map((k) => J.jsx("rect", { x: 26.65 + k * 1.9 - .6, y: 25.4, width: 1.2, height: 1.2, fill: "currentColor", stroke: "none", opacity: .5 }, "l" + k)), ...out] });
}
function __ruButtons(J) {
  if (!__ruMine() && $game.phase !== "motion") return null;
  const off = !__ruCan(), kbd = (k) => J.jsx("kbd", { "aria-hidden": "true", children: k }), list = __ruShown() ? __vs.audibles() : null;
  return J.jsxs(J.Fragment, { children: [
    J.jsxs("button", { type: "button", className: "btn ghost ru-hand", disabled: off, title: $game.P?.look === "empty" ? "No running back next to you on this play" : void 0, "aria-keyshortcuts": "H", onClick: (e) => { e.currentTarget.blur(); __ruGo(); }, children: ["Hand off ", kbd("H")] }),
    J.jsxs("button", { type: "button", className: "btn ghost ru-aud", disabled: $game.phase !== "pre", "aria-expanded": __ruShown(), "aria-keyshortcuts": "Q", onClick: (e) => { e.currentTarget.blur(); __ruAudible(); }, children: ["Audible ", kbd("Q")] }),
    list && J.jsx("div", { className: "ru-menu", role: "group", "aria-label": "Change the play", children: [J.jsxs("div", { className: "ru-tabs", role: "tablist", "aria-label": "Kind of play", children: [...__vs.groups().map((g) => J.jsx("button", { type: "button", role: "tab", "aria-selected": g.k === __vs.group, onClick: (e) => { if (e.detail) e.currentTarget.blur(); __ruTab(g.k); }, children: g.n }, g.k)), kbd("E")] }, "tabs"), ...list.map((x, i) => J.jsxs("button", { type: "button", "aria-pressed": x.on, className: x.on ? "on" : "", onClick: (e) => { if (e.detail) e.currentTarget.blur(); __ruPick(i); }, children: [__ruArt(J, x.art), J.jsxs("b", { children: [J.jsx("span", { children: x.n }), kbd(i + 1)] }), J.jsx("small", { children: x.t })] }, x.ck))] }),
  ] });
}
// The list sits between the field and the buttons and the field makes room, so it never covers a player. On a phone held upright it opens under the buttons.
const __ruCss = "#root .ctrl .pre{flex-wrap:wrap}.ru-menu{flex:1 1 100%;order:-1;box-sizing:border-box;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0 6px}.ru-menu>button{display:grid;grid-row:span 3;grid-template-rows:auto auto 1fr;grid-template-rows:subgrid;gap:4px;align-items:start;text-align:left;font:inherit;border:0;border-radius:0;padding:8px 10px;cursor:pointer;background:var(--soft);color:var(--ink)}.ru-menu b{display:flex;justify-content:space-between;gap:4px;font-size:13px;line-height:1.25}.ru-menu kbd{flex:none;align-self:start;margin:0!important}.ru-menu small{font-size:12px;line-height:1.2}.ru-art{width:100%;height:auto;max-height:92px;display:block}.ru-menu>button.on{background:var(--ink);color:var(--bg)}.ru-tabs{grid-column:1/-1;display:flex;align-items:center;gap:4px;padding-bottom:6px}.ru-tabs button{font:inherit;font-size:13px;line-height:1;border:0;border-radius:0;padding:8px 12px;min-height:32px;cursor:pointer;background:none;color:var(--ink);opacity:.65}.ru-tabs button[aria-selected=true]{background:var(--soft);opacity:1;box-shadow:inset 0 -2px var(--ink)}.ru-tabs kbd{align-self:center}"
  + "@media (hover:hover){.ru-menu>button:not(.on):hover{outline:2px solid var(--ink);outline-offset:-2px}}"
  + "@media (min-width:641px) and (min-height:521px){html:not(.qfs) #root .game .stage:has(.ru-menu) .screen{max-height:calc(100vh - 476px);min-height:160px}}"
  + "@media (min-width:761px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:292px}html.qfs #root .stage>.ctrl .pre:has(.ru-menu){flex:1 1 100%;max-width:900px}html.qfs #root .stage>.ctrl:has(.ru-menu){align-items:flex-end}}"
  + "@media (min-width:761px) and (max-width:1100px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:336px}}"
  + "@media (max-width:640px){#root .ctrl .pre{gap:6px}#root .ctrl .pre>.btn{padding-left:4px;padding-right:4px;font-size:clamp(12px,3.6vw,15px)!important;white-space:nowrap;flex:1 1 auto!important}.ru-menu{order:9;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 6px}.ru-menu>button{padding:6px 6px 8px;gap:3px}.ru-menu b,.ru-menu small{font-size:12px}.ru-menu kbd{display:none}html:not(.qfs) #root .stage:has(.ru-menu) .screen{width:calc(100% + 28px);max-height:max(166px,calc(100vh - 560px))}#root .stage:has(.ru-menu) .prot{display:none}}"
  + "@media (max-width:640px) and (max-height:700px){.ru-menu small,#root .vs-opts small{display:none}.ru-menu .ru-art{height:42px}.ru-menu>button{padding:4px 6px}.ru-tabs{padding-bottom:0}html.qfs #root .game .stage:has(.ru-menu){--strip:304px}}"
  + "@media (max-width:760px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:408px}html.qfs #root .stage>.ctrl:has(.ru-menu){max-height:none}html.qfs .ru-menu{order:9}}"
  + "@media (max-height:480px){#root .ctrl .pre>.btn{padding-left:4px;padding-right:4px;font-size:14px;white-space:nowrap;min-width:max-content}.ru-menu{order:9;grid-template-columns:auto repeat(5,minmax(0,1fr))}.ru-tabs{grid-column:1;grid-row:1/span 3;flex-direction:column;align-items:stretch;gap:0;padding:0}.ru-tabs button{min-height:0;flex:1 1 0;padding:0 10px;text-align:left}.ru-tabs kbd{display:none}.ru-menu>button{padding:4px 8px}.ru-menu small{display:none}.ru-menu b{font-size:12px}.ru-menu .ru-art{height:62px}html.qfs #root .stage:has(.ru-menu){--strip:122px}html.qfs #root .stage>.ctrl:has(.ru-menu){flex-wrap:wrap;max-height:none}html.qfs #root .stage>.ctrl .pre:has(.ru-menu){flex:1 1 100%;max-width:none;order:-2}#root .stage>.ctrl:has(.ru-menu) .prot,#root .ctrl .pre:has(.ru-menu)>.btn{display:none}}"
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style");
  css.textContent = __ruCss;
  document.head.append(css);
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !__ruMine() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
    const k = e.key.toLowerCase(), eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === "h") { eat(); __ruGo(); } else if (k === "q") { eat(); __ruAudible(); }
    else if (k === "e" && __ruShown()) { eat(); __ruTab(1); }
    else if (__ruShown() && /^[1-5]$/.test(k)) { eat(); __ruPick(+k - 1); } else if (__ruShown() && k === "escape") { eat(); __ruOpen = null; $draw(); }
  }, true);
  // Phone or mouse: drag left or right to steer the runner.
  let id = null, x0 = 0; const runs = () => !!$game.P?.ru && $game.phase === "after";
  window.addEventListener("pointerdown", (e) => { if (runs() && e.target.closest?.(".game") && !e.target.closest("button,a")) { id = e.pointerId; x0 = e.clientX; } }, true);
  window.addEventListener("pointermove", (e) => { if (e.pointerId === id && runs()) { const d = (e.clientX - x0) / 36; $game.P.ru.steer = Math.max(-1, Math.min(1, d)); if (Math.abs(d) > 1.6) x0 = e.clientX - Math.sign(d) * 58; } }, true);
  // Without this a phone takes the drag for scrolling.
  window.addEventListener("touchmove", (e) => { if (id !== null && runs() && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, (e) => { if (e.pointerId === id) { id = null; if ($game.P?.ru) $game.P.ru.steer = 0; } }, true);
}
}
