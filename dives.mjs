// Diving catches and different ways to break up a pass. Goes on after pocket.mjs. Written up in PLAYS.md.
// Which one you see follows from the throw: how far off he was, how high it was, and where the defender came from.
const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addDives(js) {
  if (!js.includes("function __rbPose(") || !js.includes("const __sg=")) throw new Error("dives: add the graphics and the throwing first");
  const edit = (what, src, fn) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`dives: expected one match for "${what}", found ${hits.length}`);
    const m = hits[0];
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };
  // A man who dives, slides or drags his toes for it goes down where he caught it.
  edit("run after a dive", `(${N})\\.hosp(\\?\\{end:\\[\\1\\.to\\[0\\],\\1\\.to\\[1\\]\\+\\.6\\],td:[\\s\\S]{100,900}?)(?=,\\1\\.td=)`,
    (m) => `(${m[1]}.hosp||__dvDown(${m[1]}))` + m[2].replaceAll(`!${m[1]}.hosp`, `!(${m[1]}.hosp||${m[1]}.dv?.down)`));
  edit("catch text", `(${N})\\.won\\?"Big catch!":`, (m) => `${m[1]}.dv?.say&&!${m[1]}.td?${m[1]}.dv.say:${m[0]}`);
  edit("break-up text", `(txt:)(\`\\$\\{(${N}\\(${N}\\[(${N})\\.pm\\.lab\\]\\?\\?"defender"\\))\\} broke it up\`)`, (m) => `${m[1]}__dvSay(${m[4]},${m[3]})`);
  edit("loose ball", `__slBounce\\(e\\),`, (m) => `${m[0]}__dvBall(e),`);
  const code = `\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|route)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
function __dvLuck(P, n) { const e = $game.ev; return Math.abs(Math.sin((P.sn.seed || 1) * 3.17 + Math.round((e.at ?? e.tRel ?? 0) * 60) * 1.93 + n * 17.7) * 43758.5453) % 1; }
// Picks the styles for this throw, once. rec: the receiver's, def: the defender's.
function __dvPlan(P) {
  const G = $game, e = G.ev; if (!e || e.dv !== undefined) return e?.dv;
  if (!["comp", "pbu", "int"].includes(e.kind) || e.ri == null || !G.thr) return (e.dv = null);
  const r = P.recs[e.ri], t1 = G.thr.t1, a = $route(r, t1 - .15), b = $route(r, t1), v = [(b[0] - a[0]) / .15, (b[1] - a[1]) / .15], sp = Math.hypot(v[0], v[1]);
  const off = P.lead?.id === r.id ? P.lead.off : [0, 0], along = sp > 1 ? (off[0] * v[0] + off[1] * v[1]) / sp : -Math.hypot(off[0], off[1]);
  const dv = (e.dv = { t: t1, rec: null, def: null, down: 0, say: "" }), L = (n) => __dvLuck(P, n);
  if (e.kind === "comp") {
    // Going down with it costs him the run after the catch, so the daily's own way of throwing keeps its results.
    const free = !!e.drag || G.mode === "vs", inside = Math.min(e.to[0], 53.3 - e.to[0]), hard = e.contest || !e.clean, edge = inside < .9 || (inside < 2.2 && (e.wide || hard));
    if (e.hosp) return dv;
    if (free && edge) Object.assign(dv, { rec: "toe", down: 1, say: "Toe tap!" });
    else if (free && (e.wide || (Math.hypot(off[0], off[1]) > .6 && hard && L(1) < .45))) Object.assign(dv, along < -.4 || sp < 3 ? { rec: "scoop", down: 1, say: "Scooped it!" } : { rec: "layout", down: 1, say: "Diving catch!" });
    else if (e.tc === "lob" && L(2) < .35) Object.assign(dv, { rec: "onehand", say: "One hand!" });
    return dv;
  }
  if (e.kind === "int") { dv.def = L(3) < .5 ? "cut" : null; return dv; }
  if (e.off || !e.pm) {
    if (e.off !== "Out of bounds" && (e.by ?? 2) <= 7) dv.rec = along < -.4 || e.off === "Underthrown" ? "scoop" : "layout";
    return dv;
  }
  if (e.led) dv.rec = "layout";
  const h = e.hosp ? "top" : e.pmh, x = L(4);
  dv.def = e.hosp ? "hit" : h === "top" ? (x < .55 ? "hit" : "swat") : h === "with" ? (x < .5 ? "rip" : x < .85 ? "swat" : "tip") : h === "trail" ? (x < .55 ? "rip" : "tip") : x < .6 ? "tip" : "swat";
  return dv;
}
function __dvDown(e) { const d = $game.P && __dvPlan($game.P); return !!d?.down && $game.ev === e; }
const __dvCut = { layout: [-.3, -.19, .03, .24], tip: [-.3, -.19, .03, .24], lay: [-.34, -.2, -.02, .06, .26], scoop: [-.26, -.1, .04, .34], toe: [-.26, -.1, .06, .3], swat: [-.32, -.17, -.02, .15], rip: [-.22, -.05, .1], hit: [-.26, -.04, .12], onehand: [-.32, -.2, -.07, .08, .2] };
const __dvQuick = { layout: [-.18, -.11, .03, .2], tip: [-.18, -.11, .03, .2], lay: [-.24, -.14, -.02, .06, .24], scoop: [-.18, -.08, .04, .3] };   // where players keep their real speed they leave their feet later, so a dive stays short
function __dvFrame(k, x) { const c = $game.P?.mv && __dvQuick[k] || __dvCut[k]; if (x < c[0]) return -1; let n = 0; while (n < c.length - 1 && x >= c[n + 1]) n++; return n; }
function __dvPose(e, P, s, T, wall, since) {
  const G = $game, ev = G.ev; if (!ev || !G.thr || e.k !== "rec" && e.side !== "def") return null;
  const d = __dvPlan(P); if (!d) return null;
  const x = T - d.t, caught = ev.kind === "comp" && x >= 0, up = since > .9;
  if (P.recs[ev.ri] === e) {
    if (d.rec) {
      const n = __dvFrame(d.rec, x), lasts = d.down || ev.kind === "pbu" ? 1e9 : .3;
      if (n >= 0 && x < lasts) return up ? null : [d.rec, n, caught && (n > 0 || d.rec !== "scoop")];
    }
    if (d.def === "hit" && x >= .02) return up ? ["stand", 0] : ["fall", x < .2 ? 0 : 1];
    return null;
  }
  if (ev.pm !== e || !d.def) return null;
  if (d.def === "cut") return x > -.3 && x < .12 ? ["reach", Math.floor(s.ph) % 6] : null;
  const n = __dvFrame(d.def, x); if (n < 0) return null;
  if (d.def === "tip" || d.def === "lay") return up || x > 1.05 ? ["stand", 0] : [d.def, n];
  if (x < .42) return [d.def, n];
  return since > .5 ? ["stand", 0] : ["wave", Math.floor(wall * 5) % 2];
}
// The man making the play is drawn over the others, so you can see it. So is a runner.
function __dvTop(e) {
  const G = $game, P = G.P, d = G.ev?.dv, T = __rbNow(); if (P && typeof __caTop === "function" && __caTop(e, P, T)) return true; if (P?.ru && typeof __ru !== "undefined") return e === P.ru.who && T >= P.ru.mesh;
  return !!d && Math.abs(T - d.t) < .6 && (G.ev.kind !== "comp" && (d.def || G.ev.kind === "int") ? G.ev.pm === e : (!!d.rec || G.ev.kind === "comp") && P.recs[G.ev.ri] === e);
}
// Where the ball goes after a break-up.
function __dvBall(t) {
  const G = $game, e = G.ev, d = G.P && __dvPlan(G.P), b = G.ball; if (!d?.def || !b) return;
  const q = G.P.qb.p, l = Math.hypot(e.to[0] - q[0], e.to[1] - q[1]) || 1, f = [(e.to[0] - q[0]) / l, (e.to[1] - q[1]) / l], s = __dvLuck(G.P, 5) < .5 ? 1 : -1;
  const [ahead, side, h, dur, z] = { swat: [-.6, 1.3, .1, .3, 1.7], tip: [3.6, 1.6, 3, .95, 1.2], lay: [1.2, 3.4, .25, .4, 1.4], rip: [.4, 2, .7, .55, 1.2], hit: [2.6, .8, 1.5, .65, 1.3] }[d.def];
  G.ball = { from: e.to, to: [e.to[0] + f[0] * ahead - f[1] * side * s, e.to[1] + f[1] * ahead + f[0] * side * s], z0: z, z1: 0, h, t0: t, t1: t + dur };
}
function __dvSay(e, who) { const d = __dvPlan($game.P); return who + " " + ({ swat: "swatted it down", tip: "dove and tipped it", lay: "dove and swatted it away", rip: "ripped it out", hit: "knocked it loose" }[d?.def] ?? "broke it up"); }
}
