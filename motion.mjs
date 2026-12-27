// Makes motion worth using: a longer run across, defenders who react the way they really would, and an answer that stays up.
// Goes on after retro.mjs (it draws at that size). It only ever shows what the defense is really doing. Written up in MOTION.md.
export const timing = { out: 1.7, hold: .5, back: 1.7, lag: .13, min: 8, max: 12, across: .5, speed: 7.6 };   // seconds; the defender's delay; yards the slot runs; how often he goes all the way across and stays there, and how fast (yards a second)

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addMotion(js) {
  if (!js.includes("function __rbPose(")) throw new Error("motion: add the pixel graphics first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`motion: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => {
    const m = find(what, src);
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const [, proj, , , ctx, dpr] = find("ground transform", `function ${N}\\(e,t\\)\\{const n=(${N})\\(e,t\\),s=\\1\\(e\\+1,t\\),(${N})=\\1\\(e,t\\+1\\);(return )(${N})\\.setTransform\\((${N})\\*`);
  const render = find("render", `function (${N})\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\)\\}`)[1];

  edit("motion", `(if\\(${h}\\.phase==="motion"\\)\\{${h}\\.mt\\+=${N};)const s=${N}\\(${h}\\.mt/1\\.5,0,1\\),r=e\\.rec\\.H,.{0,420}?${h}\\.phase="pre",${esc(render)}\\(\\)\\);return\\}`,
    (m) => `${m[1]}__moStep(e);return}`);
  // The same play with the slot starting on the other side. A man defender goes with him; zones and a blitzer stay where they were.
  edit("slot spot", `(c=n==="eleven"\\?a\\.f:${N}\\[n\\],d=)(${N}\\[c\\])`, (m) => `${m[1]}__moForm(e,${m[2]})`);
  js = js.replace(new RegExp(`(Object\\.fromEntries\\(${N}\\.map\\((${N})=>\\[\\2,\\{x:)(d\\[\\2\\]\\[0\\])`, "g"), (_, a, b, c) => `${a}__moDef(e,d,${b},g)`);
  if (js.split("__moDef(e,d,").length !== 3) throw new Error("motion: could not place the defenders");
  edit("behind the players", `(${h}\\.hint&&\\["pre","motion","live","flight","after"\\]\\.includes\\(${h}\\.phase\\)&&)`, (m) => `__moGround(e),${m[1]}`);
  edit("in front of the players", `(function ${N}\\(e\\)\\{)((?:__slAir\\(\\);)?if\\(${h}\\.phase==="live"&&${h}\\.P\\)\\{if\\()`, (m) => `${m[1]}__moTags();${m[2]}`);
  edit("card", `e\\.mode!=="tutorial"&&!${N}&&!${N}&&(${N})\\.jsx\\("p",\\{id:"hint-what"`, (m) => `__moCard(${m[1]}),${m[0]}`);
  edit("line under the buttons", `Motion shows man or zone\\. Hint names their coverage`, () => "Motion shows man or zone, and a blitz from the slot. Hint names their coverage");
  edit("odds", `(${N}=)t\\.pr\\.map\\(\\(o,a\\)=>\\[${N}\\[(${N})\\[a\\]\\],o\\]\\)`, (m) => m[0].replace("t.pr.map", `__moOdds(e,${m[2]}).map`));
  edit("odds label", `"Their coverage here"`, (m) => `__moLabel(e)||${m[0]}`);
  edit("how to play", `" shows man or zone: if a defender follows your slot across, it’s man\\. Reading it is up to you\\."`,
    () => `" sends your slot across. Sometimes he comes back, sometimes he stays on the other side and runs his route from there. If a defender follows him, it’s man. If they slide over and hold their spots, it’s zone. If the man over him creeps up instead, that defender is blitzing. It’s free. Press it again to send the next man; the answer stays up until you snap."`);

  // As many as you like: each press sends the next man.
  edit("more than one", `(${h}\\.phase!=="pre"\\|\\|)${h}\\.motionUsed(\\|\\|${h}\\.mode==="hard"\\|\\|\\()(${h}\\.motionUsed=1)`, (m) => `${m[1]}${H}.motionUsed&&${H}.mode==="tutorial"${m[2]}__moNext(),${m[3]}`);
  edit("motion button", `disabled:!!e\\.motionUsed\\|\\|(e\\.phase==="motion")`, (m) => `disabled:${m[1]}`);
  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("motion: no end of file found");
  const alias = `const __mg={get game(){return ${H}},get ctx(){return ${ctx}},get dpr(){return ${dpr}},proj:(...a)=>${proj}(...a),draw:()=>${render}()};`;
  const code = RUNTIME.replace(/\$(game|ctx|dpr|proj|draw)\b/g, "__mg.$1");
  return `${js.slice(0, at)}\n${alias}\nconst __mo=${JSON.stringify(timing)};\n${code}\n${js.slice(at)}`;
}

const RUNTIME = String.raw`
// What the defense is really in. Man: somebody (or a hole left by a blitz) for each receiver. Zone: spots.
// Whose turn it is: the slot first, then the men outside him, then the slot again.
function __moNext() {
  const G = $game, P = G.P, key = P.sn.seed + "|" + G.i; if (G.moKey !== key) { G.moKey = key; G.moN = -1; G.moR = null; }
  // The next man after the last one, so an audible or a protection change in between never skips or repeats anybody.
  const ids = ["H", "Z", "X", "Y"], at = ids.indexOf(G.moR); G.moN++;
  G.moR = [1, 2, 3, 4].map((k) => ids[(at + k) % 4]).find((id) => P.rec[id] && !P.rec[id].blk) ?? "H";
}
function __moWho(P) { return P === $game.P && $game.moR && P.rec[$game.moR] ? $game.moR : "H"; }
function __moRead(P) {
  const id = __moWho(P), me = P.rec[id].path[0], on = P.defs.find((d) => d.role.m === id) ?? null, man = P.defs.some((d) => /^[XHYZ]$/.test(d.role.m ?? ""));
  const nb = (id === "H" && P.defs.find((d) => d.id === "NB")) || P.defs.filter((d) => d.lab !== "DL").sort((a, b) => Math.hypot(a.pre[0] - me[0], a.pre[1] - me[1]) - Math.hypot(b.pre[0] - me[0], b.pre[1] - me[1]))[0] || null;
  return { man, on, nb: on ?? nb, blitz: !on && !!nb?.role.r, slot: id !== "H" ? (/^TE/.test(P.lab?.[id] ?? "") ? "tight end" : "outside receiver") : !P.lab?.H || /slot/i.test(P.lab.H) ? "slot" : P.lab.H === "TE2" ? "second tight end" : P.lab.H };
}
// The answer, once this snap's motion has been run.
function __moKnown(P) { const G = $game; return P && G.mo && G.mo === G.snaps?.[G.i] && G.motionUsed && G.phase !== "motion" ? __moRead(P) : null; }
function __moIn(x) { return Math.sign(26.65 - x) || 1; }
function __moShare(t) {
  const e = (k) => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
  return e(t / __mo.out) - e((t - __mo.out - __mo.hold) / __mo.back);
}
// Where the slot ends up: opposite his old spot, or the nearest free place there. Null if that side is full.
function __moSpot(d) {
  const mid = 26.65, s = Math.sign(mid - d.H[0]) || 1, want = Math.abs(d.H[0] - mid), busy = [d.X[0], d.Y[0], d.Z[0], ...(d.rbAt ? [d.rbAt[0]] : [])];
  let best = null; for (let w = 7.5; w <= 22; w += .25) { const x = mid + s * w; if (busy.every((b) => Math.abs(b - x) >= 3) && (best == null || Math.abs(w - want) < Math.abs(Math.abs(best - mid) - want))) best = x; }
  return best;
}
function __moForm(e, d) { const x = e.mo ? __moSpot(d) : null; return x == null ? d : { ...d, H: [x, -1, -d.H[2]], h0: d.H[0] }; }
function __moDef(e, d, id, g) { return id !== "H" || d.h0 == null || (["c0", "c1", "c2m"].includes(e.cov) && !g.rush.includes("NB")) ? d[id][0] : d.h0; }
// Some snaps he keeps going. Decided when you press Motion, and only if the play still works from the other side.
function __moAcross() {
  const G = $game, sn = G.snaps?.[G.i]; G.moA = null;
  const home = !!sn.mo, turn = (G.moN || 0) * 7.7;   // already on the far side: he comes back
  if (G.mode !== "vs" || __moWho(G.P) !== "H" || typeof __vs === "undefined" || !__vs.across || !home && (Math.abs(Math.sin((sn.seed || 1) * 12.9898 + turn) * 43758.5453) % 1) >= __mo.across) return;
  const from = new Map(G.P.ents.map((e, i) => [i, [e.p[0], e.p[1]]]));
  G.phase = "pre"; const ok = __vs.across(); G.phase = "motion"; if (!ok) return;
  const P = G.P, at = new Map(P.ents.map((e, i) => [e, from.get(i)])), r = P.rec.H, len = Math.abs(r.path[0][0] - at.get(r)[0]);
  if (len < 3) return;   // no room on that side
  G.moA = { fresh: 1, sn: G.snaps[G.i], at, T: Math.max(1.4, len / __mo.speed) };
  for (const [e, p] of at) e.p = [p[0], p[1]];
}
function __moAll(P) { const A = $game.moA; return A && P === $game.P && A.sn === $game.snaps?.[$game.i] ? A : null; }
function __moChip(t) { return (t || "").replace(/^(?:Man|Zone)(?:,(?: nickel)? blitz)?(?:\. |$)/, ""); }   // without the last answer
function __moDone(P, k) {
  const G = $game; if (G.moA) G.moA.fresh = 0; G.mo = G.snaps[G.i]; G.phase = "pre";
  const key = P.sn.seed + "|" + G.i; if (k.blitz && __moWho(P) === "H") G.moHot = key;   // once seen it stays in the note
  G.chip = (k.man ? "Man" : "Zone") + (G.moHot === key ? ", nickel blitz" : k.blitz ? ", blitz" : "") + (__moChip(G.chip) ? ". " + __moChip(G.chip) : ""); $draw();
}
// All the way across: he runs to his new spot at an even speed and sets there.
function __moRun(P, A, t) {
  const ease = (u) => { u = Math.min(1, Math.max(0, u)); const a = .18, v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) ** 2 / (2 * a) : v * (u - a / 2); };
  const r = P.rec.H, u = ease(t / A.T), late = ease((t - __mo.lag) / A.T), k = __moRead(P), a = A.at.get(r), b = r.path[0], dir = Math.sign(b[0] - a[0]) || 1, bump = Math.min(1, late * 2.2) * Math.min(1, (1 - late) * 5);
  r.p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.6 * Math.min(1, u * 5, (1 - u) * 5)];
  for (const d of P.defs) {
    if (d.lab === "DL") continue;
    const s = A.at.get(d), n = d.pre, w = [s[0] + (n[0] - s[0]) * late, s[1] + (n[1] - s[1]) * late];
    if (d === k.nb && k.blitz) d.p = [w[0], w[1] - Math.min(1.8, Math.max(0, w[1] - 1.6)) * bump];
    else if (!k.man && !d.role.r) d.p = [w[0] + dir * (d.lab === "LB" ? 1.8 : d.lab === "CB" ? 0 : 1.2) * bump, w[1]];
    else d.p = w;
  }
  if (t < A.T + .3) return;
  for (const e of [r, ...P.defs]) { const p = e.path ? e.path[0] : e.pre; e.p = [p[0], p[1]]; }
  __moDone(P, k);
}
function __moStep(P) {
  if (P.ruCall && typeof __ruJet === "function") return __ruJet(P);   // a jet sweep (runbook.mjs)
  if (typeof __ruSettle === "function") __ruSettle();   // players still walking to their spots after an audible
  if ($game.mt < .0125) { __moAcross(); P = $game.P; }   // the first step
  const all = __moWho(P) === "H" ? __moAll(P) : null; if (all && all.fresh) return __moRun(P, all, $game.mt);
  const G = $game, t = G.mt, r = P.rec[__moWho(P)], x0 = r.path[0][0], y0 = r.path[0][1], dir = __moIn(x0), far = Math.min(__mo.max, Math.max(__mo.min, Math.abs(x0 - 26.65) + 3.5));
  const o = __moShare(t), late = __moShare(t - __mo.lag), k = __moRead(P);
  r.p = [x0 + dir * far * o, y0 - 1.6 * Math.min(1, o * 3)];
  for (const d of P.defs) {
    if (d.lab === "DL") continue;
    const [x, y] = d.pre;
    if (d === k.on) d.p = [x + (x0 + dir * far - x) * late, y];                       // his man: goes with him
    else if (d === k.nb && k.blitz) d.p = [x + dir * .6 * late, y - Math.min(1.8, Math.max(0, y - 1.6)) * late];   // blitzing: creeps up
    else if (!k.man && !d.role.r) d.p = [x + dir * (d.lab === "LB" ? 1.8 : d.lab === "CB" ? 0 : 1.2) * late, y];   // zone: slides over, holds his spot
  }
  if (t >= __mo.out + __mo.hold + __mo.back + __mo.lag) {
    P.defs.forEach((d) => (d.p = [d.pre[0], d.pre[1]])); r.p = [x0, y0];
    __moDone(P, k);
  }
}

// ---- on the field
const __moCol = { man: "#ffd400", zone: "#7fe3ff", hot: "#ff5a4e" };
function __moShow(P) {
  const G = $game;
  if (!P || P.ruCall || !["motion", "pre"].includes(G.phase)) return null;
  if (G.phase === "motion") return G.mt > .45 ? __moRead(P) : null;   // give your eyes a moment first
  return __moKnown(P);
}
function __moSpots(P) { return P.defs.filter((d) => d.lab !== "DL" && !d.role.r && d.lab !== "CB" && d.pre[1] < 9.5); }
function __moGround(P) {
  const k = __moShow(P), C = $ctx; if (!k) return;
  const line = (a, b, col, w, dash) => { const p = $proj(a[0], a[1]), q = $proj(b[0], b[1]); if (p[3] < 1 || q[3] < 1) return; C.setLineDash(dash || []); C.strokeStyle = col; C.lineWidth = w; C.beginPath(); C.moveTo(p[0], p[1]); C.lineTo(q[0], q[1]); C.stroke(); };
  const ring = (d, yd, col, fill) => { const p = $proj(d[0], d[1]), e = $proj(d[0] + yd, d[1]), f = $proj(d[0], d[1] + yd); if (p[3] < 1) return; C.setLineDash([]); C.beginPath(); C.ellipse(p[0], p[1], Math.abs(e[0] - p[0]), Math.abs(f[1] - p[1]), 0, 0, 7); if (fill) { C.fillStyle = fill; C.fill(); } C.strokeStyle = col; C.lineWidth = 2; C.stroke(); };
  C.save();
  const r = P.rec[__moWho(P)], A = __moWho(P) === "H" ? __moAll(P) : null;
  if ($game.phase === "motion") line(A ? A.at.get(r) : r.path[0], r.p, "rgba(255,255,255,.75)", 2, [3, 6]);
  if (k.on) {
    if ($game.phase === "motion") line(A ? A.at.get(k.on) : k.on.pre, k.on.p, "rgba(255,212,0,.6)", 2, [3, 6]);
    line(k.on.p, r.p, __moCol.man, 3); ring(k.on.p, 1.1, __moCol.man); ring(r.p, 1.1, __moCol.man);
  } else {
    if (!k.man) __moSpots(P).forEach((d) => ring(d.p, 2.1, "rgba(127,227,255,.85)", "rgba(127,227,255,.2)"));
    if (k.blitz) { ring(k.nb.p, 1.1, __moCol.hot); line(k.nb.p, [k.nb.p[0] + (P.qb.p[0] - k.nb.p[0]) * .3, k.nb.p[1] + (P.qb.p[1] - k.nb.p[1]) * .3], __moCol.hot, 3); ring(r.p, 1.1, __moCol.man); }
  }
  C.restore();
}
function __moTags() {
  const P = $game.P, k = __moShow(P), C = $ctx; if (!k) return;
  const tag = (d, text, col) => {
    const p = $proj(d.p[0], d.p[1]); if (p[3] < 1) return;
    const u = __rbPx(p[2]) / $dpr, y = p[1] - 27 * u - 9;
    C.save(); C.setLineDash([]); C.font = '800 12px "Rethink Sans",sans-serif'; C.textAlign = "center"; C.textBaseline = "middle";
    const w = C.measureText(text).width + 12, W = C.canvas.width / $dpr, x = Math.min(W - w / 2 - 3, Math.max(w / 2 + 3, p[0]));
    C.fillStyle = "rgba(10,20,15,.88)"; C.fillRect(x - w / 2, y - 9, w, 18); C.fillStyle = col; C.fillRect(x - w / 2, y + 7, w, 2); C.fillStyle = "#fff"; C.fillText(text, x, y - .5); C.restore();
  };
  if (k.on) tag(k.on, "Follows him", __moCol.man);
  else if (k.blitz) tag(k.nb, "Blitzing", __moCol.hot);
  else if (k.nb) tag(k.nb, "Stays put", __moCol.zone);
}

// ---- beside the field
function __moWords(k) {
  if (k.man && k.blitz) return ["hot", "Man coverage, and a blitz", "Nobody went with your " + k.slot + ". The man over him is rushing you instead.", "Your " + k.slot + " has nobody on him. Look there first and throw it early."];
  if (k.man) return ["man", "Man coverage", "Their " + ({ CB: "corner", S: "safety", LB: "linebacker" }[k.on?.lab] ?? "nickel back") + " ran the whole way with your " + k.slot + ".", "Each receiver has his own defender. Find the one who shakes his man: sharp cuts and crossing routes do it best."];
  if (k.blitz) return ["hot", "Zone coverage, and a blitz", "Nobody went with your " + k.slot + ", and the man over him is rushing you.", "You have less time. Look for whoever comes open early."];
  return ["zone", "Zone coverage", "Nobody went with your " + k.slot + ". They slid over and held their spots.", "Defenders guard areas, not men. Throw into the gaps between them."];
}
function __moCard(J) {
  const k = $game.phase === "pre" ? __moKnown($game.P) : null; if (!k) return null;
  const [c, a, b, d] = __moWords(k), P = $game.P, all = P.sn.mo && $game.moA && __moWho(P) === "H";
  return J.jsxs("div", { className: "mo-card mo-" + c, role: "status", children: [J.jsx("b", { children: a }), J.jsx("p", { children: all ? b + " Your " + k.slot + " stays on that side now and runs his route from there." : b }), J.jsx("p", { className: "do", children: d })] });
}
// Their tendencies, minus everything motion has ruled out.
function __moOdds(P, order) {
  const k = P === $game.P ? __moKnown(P) : null, pr = P.sn.pr; if (!k) return pr;
  const left = pr.map((o, i) => (/^c(0|1|2m)$/.test(order[i]) === k.man ? o : 0)), sum = left.reduce((a, b) => a + b, 0);
  return sum > 0 ? left.map((o) => o / sum) : pr;
}
function __moLabel(P) { const k = P === $game.P ? __moKnown(P) : null; return k ? "Their coverage here, now you know it’s " + (k.man ? "man" : "zone") : ""; }
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style");
  css.textContent = ".mo-card{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--card);border:1.5px solid var(--line);border-left:5px solid #1aa3c9}.mo-card.mo-man{border-left-color:#d9ae00}.mo-card.mo-hot{border-left-color:#d8392c}.mo-card b{font:800 16px var(--sans)}.mo-card p{margin:3px 0 0;font:500 14px/1.35 var(--sans)}.mo-card .do{font-weight:700}";
  document.head.append(css);
}
`;
