// Pass or run: what is drawn before the snap is what the snap gives you. And flipping a play left for right.
// Pasted into the game by runs.mjs, after runbook.mjs. Written up in PLAYS.md.
// On the snap: sn.rc is 1 when a run is called, sn.rk is that run. sn.rcId remembers who is who after a flip, so nobody changes his looks.

/* eslint-disable */
// $names are the game's own.
export function calls() {
// ---- which one it is
function __rcMine() { const G = $game; return G.mode === "vs" && G.screen === "game" && __vs.v?.poss === "you" && ["play", "go4"].includes(__vs.v.stage) && !!G.P; }
function __rcPre() { return ["pre", "intro", "motion"].includes($game.phase); }
// The run on the field: called and not snapped yet, or being played. null on a pass. The computer's run stays hidden until its snap.
function __rcCall(P = $game.P) {
  const G = $game; if (!P || G.mode !== "vs") return null;
  if (P.ru) return P.ru.qbr || P.ru.pass ? null : { id: P.ru.id, s: P.ru.s0 ?? P.ru.s };
  if (!__rcMine()) return null; if (P.ruCall) return P.ruCall;
  return __rcPre() && G.snaps?.[G.i]?.rc ? __rkNow(P) : null;
}
function __rcOn() { return __rcMine() && !!__rcCall(); }
function __rcPut(o) { const G = $game; Object.assign(G.snaps[G.i], o); if (G.P.sn !== G.snaps[G.i]) Object.assign(G.P.sn, o); }
function __rcSet(on) {
  const G = $game, c = on ? __rkNow(G.P) : null; if (on && !c) return;
  __rcPut(on ? { rc: 1, rk: { id: c.id, s: c.s } } : { rc: 0 }); __ruOpen = null; G.drawT0 = performance.now(); $draw();
}
// Works while men are still moving too: only the call changes, nobody has to stop.
function __rcCan() { const P = $game.P; return __rcMine() && ["pre", "motion"].includes($game.phase) && !P.ruCall && !P.ru && !!__rkNow(P); }
function __rcToggle() { if (__rcCan()) __rcSet(!__rcOn()); }
// Whatever snaps the ball asks here first: with a run called it is that run.
function __rcSnap() { const P = $game.P; if (!P || P.ruCall || !__ruMine() || !__rcOn()) return false; __ruGo(); return !!P.ruCall; }

// ---- his path. Made by the same plan that moves him, from where everybody will stand, so the drawing cannot disagree with the run.
const __rcMemo = new WeakMap();
function __rcPlan(P, c) {
  let m = __rcMemo.get(P); if (!m) __rcMemo.set(P, m = {}); const key = c.id + c.s; if (m[key]) return m[key];
  const all = [...P.recs, ...P.defs, P.rb, P.qb], was = all.map((e) => e.p), jet = P.jet;
  try {
    P.jet = undefined; for (const e of all) e.p = e.k === "rec" ? [...e.path[0]] : e.pre ? [...e.pre] : e.p0 ? [...e.p0] : [26.65, __bfQ(P.sn)];
    const pts = [], add = (x, y) => { const z = pts.at(-1); if (!z || Math.hypot(x - z[0], y - z[1]) > .25) pts.push([x, y]); };
    if (__rk[c.id].who === "jet") { const o = __rkRunner(P, c.s), z = { v: [0, 0] }; if (o) { add(...o.p); for (let n = 1; n < 900 && (o.p[0] - 26.65) * c.s <= -3.6; n++) { __ruJetGo(P, c.s, o, z, 1 / 120); if (n % 16 === 0) add(...o.p); } } }
    const k = __ruPlan(P, __vs.v?.level, 0, c, []), a = k.play.aim, end = (y) => k.X(a + (a > 5 ? 1 : .2) * Math.min(1, y / 4)), open = (y) => !P.defs.some((d) => Math.abs(d.p[0] - end(y)) < 1.5 && d.p[1] < y + 1.9 && d.p[1] + 4 > y), far = k.id === "sneak" ? 3 : [7, 6, 5, 4, 3.2].find((y) => y <= P.g + 4 && open(y)) ?? 3.2;   // the tip of the arrow stays clear of men standing there
    for (const q of k.play.who === "qb" ? k.qb.map((q) => [q[1], q[2]]) : k.way) add(k.X(q[0]), q[1]);
    for (const v of k.via) add(k.X(v[0]), v[1]);
    pts.push([k.X(a), 0], [end(far), far]);
    const pull = k.blk.filter((x) => (x.pull || x.lead) && !x.fake).map((x) => { const z = x.via?.at(-1)?.[0] ?? a; return { e: x.e, path: [[x.e.p[0], x.e.p[1]], ...(x.via ?? []).map((v) => [k.X(v[0]), v[1]]), x.out && x.d ? [x.d.p[0] - k.s * x.out * .5, .1] : [k.X(a > 6 ? z + 1.2 : a), a > 6 ? 2.6 : 3.2]] }; });   // the man left alone for him stands there for everybody to see
    const crack = k.blk.find((x) => x.crack)?.e, f = k.fake, fake = f && { e: f, path: [f.p, [f.p[0] + (26.65 - f.p[0]) * .4, -3.4], [k.X(-6), -3.4], [k.X(-10), -1.6]] };
    const keep = k.read ? [[P.qb.p[0], P.qb.p[1]], [k.X(-3.4), -4.6], [k.X(-6.4), -1.8], [k.X(-7), 3.4]] : null; return (m[key] = { who: k.who, path: pts, pull, crack, fake, play: k.play, s: k.s, read: k.read?.d ?? null, keep });
  } finally { all.forEach((e, i) => (e.p = was[i])); P.jet = jet; }
}
function __rcCurve(p, n = 2) { for (; n > 0; n--) p = p.flatMap((q, i) => (i === p.length - 1 ? [q] : i === 0 ? [q, [(q[0] + p[1][0]) / 2, (q[1] + p[1][1]) / 2]] : [[q[0] * .75 + p[i + 1][0] * .25, q[1] * .75 + p[i + 1][1] * .25], ...(i === p.length - 2 ? [] : [[q[0] * .25 + p[i + 1][0] * .75, q[1] * .25 + p[i + 1][1] * .75]])])); return p; }
function __rcPart(p, u) {   // the first part of a line, for drawing it in
  if (u >= 1) return p; const l = p.map((q, i) => (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)); let d = l.reduce((a, b) => a + b, 0) * Math.max(0, u); const out = [p[0]];
  for (let i = 1; i < p.length; i++) { if (d >= l[i]) { out.push(p[i]); d -= l[i]; continue; } const k = d / (l[i] || 1); out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]); break; } return out;
}

// ---- on the field, in place of the routes
function __rcStroke(p, w, col, dash) { const C = $ctx; let on = 0; C.beginPath(); for (const q of p) { const z = $proj(q[0], q[1], 0); if (z[3] < 1) continue; on++ ? C.lineTo(z[0], z[1]) : C.moveTo(z[0], z[1]); } C.setLineDash(dash || []); C.lineWidth = w; C.lineJoin = C.lineCap = "round"; C.strokeStyle = col; C.stroke(); C.setLineDash([]); }
function __rcHead(p, size, col) {
  const b = p.at(-1), a = p.slice(0, -1).reverse().find((q) => Math.hypot(q[0] - b[0], q[1] - b[1]) > .4) ?? p[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, C = $ctx;
  const t = [[b[0] + x * size, b[1] + y * size], [b[0] - y * size * .8, b[1] + x * size * .8], [b[0] + y * size * .8, b[1] - x * size * .8]].map((q) => $proj(q[0], q[1], 0)); if (t.some((q) => q[3] < 1)) return;
  C.beginPath(); C.moveTo(t[0][0], t[0][1]); C.lineTo(t[1][0], t[1][1]); C.lineTo(t[2][0], t[2][1]); C.closePath(); C.fillStyle = col; C.fill();
}
const __rcGold = "#ffd53d", __rcDark = "rgba(12,28,18,.75)";
// True when a run is on the field: then the pass routes are not drawn at all.
function __rcField() {
  const G = $game, P = G.P, c = __rcCall(P); __scoField(); if (!c) return false; const pre = __rcPre(); if (!__rcMine() || !pre && !(P.ru && !P.ru.keep && G.t < P.ru.mesh + .5)) return true;
  const q = __rcPlan(P, c), C = $ctx, s = $proj(26.65, 8, 0)[2], u = pre ? Math.min(1, (performance.now() - G.drawT0) / 700) : 1, block = "rgba(255,255,255,.9)", w = Math.max(2, .2 * s); C.save(); C.globalAlpha = pre ? 1 : .4;
  const mark = (x, y, dx, dy) => { const e = [x + dx, y + dy], l = Math.hypot(dx, dy), n = [-dy / l * .75, dx / l * .75], bar = [[e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]]]; for (const [k, col] of [[w + 2, __rcDark], [w, block]]) { __rcStroke([[x, y], e], k, col); __rcStroke(bar, k, col); } };
  // Everybody else blocks: a short line with a bar. Pulling men get their way drawn. Neither says whom, so it never gives a blitz away.
  const gone = new Set(q.pull.map((x) => x.e)), lean = { zone: .7, reach: 1.1, away: -.5, gap: -.7 }[q.play.block] ?? 0;
  for (const e of P.ol) if (!gone.has(e)) mark(e.x0 ?? e.p[0], .3, q.s * lean, 1.7);
  const H = __rcHelper(P), way = { over: [q.s * .4, 2.6], wing: [q.s * .4, 2.6], crack: [-q.s * 2.4, 1.9], cut: [q.s * 1.9, 1.7], lead: [q.s * .2, 2.6], keep: [0, 2] };
  if (q.fake) { gone.add(q.fake.e); const p = __rcPart(__rcCurve(q.fake.path), u); __rcStroke(p, w + 2, __rcDark, [w * 2, w * 2.6]); __rcStroke(p, w, block, [w * 2, w * 2.6]); }   // only pretends to get it
  for (const o of P.recs) if (o !== q.who && !gone.has(o)) mark(o.path[0][0], o.path[0][1] + 1.2, ...(H?.e === o ? way[H.how] : q.crack === o ? way.crack : [0, 1.9]));
  for (const x of q.pull) { const p = __rcCurve(x.path), z = p.at(-1), y = p.at(-3) ?? p[0], l = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1, n = [-(z[1] - y[1]) / l * .9, (z[0] - y[0]) / l * .9]; for (const [k, col] of [[w + 2, __rcDark], [w, block]]) { __rcStroke(__rcPart(p, u), k, col); if (u >= 1) __rcStroke([[z[0] + n[0], z[1] + n[1]], [z[0] - n[0], z[1] - n[1]]], k, col); } }
  const p = __rcPart(__rcCurve(q.path), u), b = Math.max(4, .42 * s); __rcStroke(p, b + 4, __rcDark); __rcHead(p, 1.75, __rcDark); __rcStroke(p, b, __rcGold); __rcHead(p, 1.5, __rcGold);
  if (q.keep && pre) { const p = __rcPart(__rcCurve(q.keep), u); __rcStroke(p, w + 2, __rcDark, [w * 2, w * 2.6]); __rcStroke(p, w, __rcGold, [w * 2, w * 2.6]); }
  C.restore(); __scoRing(); return true;
}
// The name tags keep off the arrow, the same way they keep off routes.
function __rcSegs() {
  const c = __rcCall(); if (!c) return null; if (!__rcPre()) return []; const q = __rcPlan($game.P, c), id = __rcId(q.who); let far = 0;
  return q.path.slice(1).map((b, i) => { const a = q.path[i], x = $proj(a[0], a[1], 0), y = $proj(b[0], b[1], 0); far += Math.hypot(b[0] - a[0], b[1] - a[1]); return { s: [x[0], x[1], y[0], y[1]], id, start: far < 1.6 }; });
}
function __rcId(e) { return e.k === "rb" ? "R" : e.k === "qb" ? "Q" : e.id; }
function __rcStraight(c) { return __rk[c.id].who === "qb"; }
// Tags: no numbers, no checkdown. Only the runner says what he does.
function __rcTags(list) {
  const G = $game, P = G.P, c = __rcCall(P); if (!c) return list; const pre = __rcPre(), who = P.ru?.who ?? __rcPlan(P, c).who, id = __rcId(who), lab = (k) => (k === "Q" ? "QB" : P.lab[k] ?? k), does = __rcStraight(c) ? "Runs straight" : `Runs ${__rkDir(c.s)}`;
  const help = pre && __rcHelper(P)?.e.id;
  const out = list.map((x) => (x.id === help && x.id !== id ? { ...x, t: `${lab(x.id)}  Blocks`, short: lab(x.id), col: "#3d4a52" } : x.id === id ? { ...x, t: pre ? `${lab(id)}  ${does}` : lab(id), short: pre ? does : lab(id), col: "#a8740f" } : { ...x, t: lab(x.id), short: lab(x.id), col: "#5d666e" }));
  if (id === "Q" && (pre || P.ru?.keep)) { const p = $proj(who.p[0], who.p[1], 0), u = __rbPx(p[2]) / $dpr; if (p[3] >= 1) out.push({ id, t: pre ? `QB  ${does}` : "QB", short: "QB", ax: p[0], ay: p[1] - 17 * u, fy: p[1], col: "#a8740f" }); }
  return out;
}
// The run in big letters in the corner of the field, until the snap.
function __rcBanner() {
  __rgTop();
  const c = __rcMine() && __rcPre() ? __rcCall() : null; if (!c) return __scoWords();
  // The tip of the arrow once more, on top of the players, so nobody hides which way it goes.
  if (performance.now() - $game.drawT0 > 700) { const p = __rcCurve(__rcPlan($game.P, c).path), z = p.at(-1), y = p.slice(0, -1).reverse().find((q) => Math.hypot(q[0] - z[0], q[1] - z[1]) > .4) ?? p[0], q = [y, z]; __rcHead(q, 1.75, __rcDark); __rcHead(q, 1.5, __rcGold); }
  if (__scoWatch()) return __scoWords();   // options.mjs: his name and what to watch
  const C = $ctx, W = C.canvas.width / $dpr, small = W < 560 || C.canvas.height / $dpr < 300, one = __rcName(c), a = small ? (W < 360 && one.length > 18 ? 15 : 19) : 27, b = small ? 12 : 14.5, two = __rcWho($game.P, c); C.save(); C.setLineDash([]); C.globalAlpha = 1; C.shadowBlur = 0; C.textAlign = "left"; C.textBaseline = "alphabetic";
  C.font = `700 ${a}px "Departure Mono",sans-serif`; const w1 = C.measureText(one).width; C.font = `600 ${b}px "Departure Mono",sans-serif`; const w = Math.max(w1, C.measureText(two).width) + (small ? 18 : 26), x = small ? 6 : 10, y = small ? 6 : 10, h2 = a + b + (small ? 17 : 23);
  C.fillStyle = "rgba(20,26,24,.88)"; C.fillRect(x, y, w, h2); C.fillStyle = __rcGold; C.fillRect(c.s > 0 ? x + w - 5 : x, y, 5, h2);
  C.font = `700 ${a}px "Departure Mono",sans-serif`; C.fillText(one, x + (small ? 9 : 13), y + a + (small ? 2 : 4)); C.fillStyle = "#fff"; C.font = `600 ${b}px "Departure Mono",sans-serif`; C.fillText(two, x + (small ? 9 : 13), y + h2 - (small ? 8 : 11)); C.restore();
}

// ---- in words
function __rcName(c) { return __rkName(c); }
function __rcMan(P, e) { return e.k === "rb" ? (P.st?.id === "R" ? P.st.o.n : "The back") : e.k === "qb" ? "The quarterback" : P.st?.id === e.id ? P.st.o.n : `The ${__moName(P, e.id)}`; }
function __rcWho(P, c) { const m = __rcMan(P, __rcPlan(P, c).who); return /^(jet|around|hide)$/.test(c.id) ? `${m} gets the ball` : `${m} runs it`; }
function __rcSay(P, c) {
  const m = __rcMan(P, __rcPlan(P, c).who), s = __rkDir(c.s), o = __rkDir(-c.s);
  return { iz: `${m} runs just ${s} of the middle.`, oz: `${m} runs wide to the ${s} behind the whole line.`, power: `${m} runs ${s} behind a pulling lineman.`, counter: `${m} steps ${o}, then runs ${s} behind two pulling linemen.`, trap: `${m} runs up the middle past a man left open on purpose.`, toss: `A pitch to the ${s}. ${m} runs around the end.`,
    draw: `It looks like a pass. Then ${m[0].toLowerCase() === "t" ? m[0].toLowerCase() + m.slice(1) : m} runs up the middle.`, jet: `${m} runs across before the snap, takes the ball and goes around the ${s} end.`, around: `${m} runs behind the quarterback, takes the ball and goes around the ${s} end.`, hide: `${m} hides behind the tight end, runs across, takes the ball and goes around the ${s} end.`, sz: `${m} runs just ${s} of the middle. One blocker goes the other way and hits the end who chases.`, duo: `${m} runs straight ahead, just ${s} of the middle. Two men on one, twice.`, pin: `${m} runs wide to the ${s} behind two linemen who pull.`, wham: `${m} runs up the middle. The tight end hits a man left open on purpose.`, lead: `${m} runs just ${s} of the middle. Another man goes through the hole first.`,
    ctr2: `${m} steps ${o}, then runs ${s} behind a guard and the tight end.`, ctoss: `A pitch to the ${s}. A receiver blocks in and ${m[0].toLowerCase() === "t" ? "t" + m.slice(1) : m} runs around him.`, zread: `Watch the end on the ${o}, the man with the ring. If he chases ${m[0].toLowerCase() === "t" ? "t" + m.slice(1) : m}, keep the ball and run ${o}. If he waits, do nothing: it is a hand off to the ${s}.`, jetin: `A receiver runs across and only pretends. ${m} runs just ${s} of the middle.`, sneak: "The quarterback pushes straight ahead.", qdraw: "It looks like a pass. Then the quarterback runs up the middle." }[c.id] ?? "";
}
function __rcPanel(J, P) { const c = P === $game.P && __rcMine() ? __rcCall(P) : null; return c && J.jsxs("div", { className: "rc-panel", children: [J.jsx("span", { children: "Your run" }), J.jsx("b", { children: __rcName(c) }), J.jsx("p", { children: __rcSay(P, c) })] }); }
// Above the buttons: the call you have in bold, the other one small beside it.
function __rcNote(J, kbd) {
  const G = $game, P = G.P, on = __rcOn(), c = on ? __rcCall() : P.look === "empty" ? null : __rkNow(P), pa = P.pa, fake = pa ? `, fake first${pa.boot ? `, then roll ${pa.s > 0 ? "left" : "right"}` : ""}` : "";
  return J.jsxs("div", { className: "ru-now" + (on ? " rc-run" : "") + (__scoWatch() ? " rc-two" : ""), children: [
    J.jsxs("p", { children: [J.jsx("span", { children: on ? "Run: " : "Pass: " }), J.jsx("b", { children: on ? __rcName(c) : P.con.n + fake }), " ", J.jsx("small", { children: on ? `Pass: ${P.con.n}` : c ? `Run: ${__rcName(c)}` : "No back, no run" })] }),
    J.jsxs("button", { type: "button", className: "rc-flip", disabled: !__rcFlipCan(), title: "Turn the play around, left for right", "aria-keyshortcuts": "X", onClick: (e) => { e.currentTarget.blur(); __rcFlip(); }, children: ["Flip ", kbd("X")] }),
  ] }, "now");
}
function __rcButton(J, kbd) {
  const on = __rcOn(); return J.jsxs("button", { type: "button", className: "btn ghost ru-hand", disabled: !__rcCan(), "aria-pressed": on, "aria-label": on ? "Run called. Switch to the pass" : "Pass called. Switch to the run", title: $game.P?.look === "empty" ? "No running back on this play" : void 0, "aria-keyshortcuts": "H", onClick: (e) => { e.currentTarget.blur(); __rcToggle(); },
    children: [J.jsxs("span", { className: "rc-sw", "aria-hidden": "true", children: [J.jsx("i", { className: on ? "" : "on", children: "Pass" }), J.jsx("i", { className: on ? "on" : "", children: "Run" })] }), " ", kbd("H")] });
}

// ---- flipping the play. The same play and the same defense seen in a mirror, so it tells you nothing about their call, however often you do it.
function __rcFlipCan() { const P = $game.P; return __rcMine() && ["pre", "motion"].includes($game.phase) && !P.ruCall && !P.ru; }
function __rcFlip() { if (!__rcFlipCan()) return; if ($game.phase === "motion") return void __moWait(__rcFlip, "Flip"); __rcTurn(); }
// Who walks where with the least walking. A star has to go to his own spot, the rest just change jobs.
function __rcMatch(from, to, fix) {
  const n = to.length, d = to.map((b, i) => from.map((a, j) => (fix[i] || fix[j] ? (i === j ? 0 : 1e9) : Math.hypot(a[0] - b[0], a[1] - b[1]) ** 1.5))); let best = 1e18, out = to.map((_, i) => i); const cur = [], used = new Set();
  const go = (i, c) => { if (c >= best) return; if (i === n) { best = c; out = [...cur]; return; } for (let j = 0; j < n; j++) if (!used.has(j)) { used.add(j); cur[i] = j; go(i + 1, c + d[i][j]); used.delete(j); } }; go(0, 0); return out;
}
// Everybody's way to his new spot at the same moment, chosen so that nobody walks through anybody: straight, in a bow, or in a lane behind the others.
// Gives a function for __ruWalk: a man -> how far off the straight line he is at each moment.
function __rcWays(P, men) {
  const N = 26, off = (m) => m.e.side === "off" || m.e.k !== "def", low = Math.min(P.qb.p[1], Math.abs(P.rb.p[0] - 26.65) < 9 ? P.rb.p[1] : 0) - 1.9, far = (m) => Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
  const ramp = (u, l) => { const w = Math.min(1, u / l, (1 - u) / l); return w <= 0 ? 0 : w * w * (3 - 2 * w); };
  const ways = (m) => {
    const d = far(m); if (d < 1) return [null]; const nx = -(m.b[1] - m.a[1]) / d, ny = (m.b[0] - m.a[0]) / d, bow = (k) => (u) => [nx * k * Math.sin(Math.PI * u), ny * k * Math.sin(Math.PI * u)], lane = (y, l) => (u) => [0, (y - (m.a[1] + (m.b[1] - m.a[1]) * u)) * ramp(u, l)];
    const out = [null, ...[1.3, -1.3, 2.3, -2.3].map(bow)]; if (d < 7) return out;
    const l = off(m) ? [-2.6, low, low - 1.4, low - 2.8, low - 4.2] : m.e.lab === "DL" ? [2.9, 3.6] : [2.9, 8.4, 9.9, 11.4, 14, 15.6]; return [...out, ...l.flatMap((y) => [.22, .38].map((q) => lane(y, q)))];
  };
  const spots = (m, f) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, k = f ? f(u) : [0, 0]; return [m.a[0] + (m.b[0] - m.a[0]) * u + k[0], m.a[1] + (m.b[1] - m.a[1]) * u + k[1]]; });
  const still = [P.qb, ...P.ol].map((e) => Array(N + 1).fill(e.p)), all = men.map((m) => ({ ...m, f: null, at: spots(m, null) })), order = [...all].sort((x, y) => far(y) - far(x));
  for (let n = 0; n < 3; n++) for (const m of order) {
    const rest = [...still, ...all.filter((x) => x !== m).map((x) => x.at)]; let best = 1e9;
    for (const [i, f] of ways(m).entries()) { const at = spots(m, f), top = Math.max(m.a[1], m.b[1]) + .3, end = Math.min(m.a[1], m.b[1], 2.8) - .3; let c = i ? .12 + .02 * i : 0; if (i && at.some((q) => off(m) ? q[1] > top : q[1] < end)) continue;   // everybody stays on his side of the ball
      for (let t = 0; t <= N && c < best; t++) for (const r of rest) { const g = Math.hypot(at[t][0] - r[t][0], at[t][1] - r[t][1]); if (g < 1.35) c += (1.35 - g) ** 2; } if (c < best) best = c, m.f = f, m.at = at; }
  }
  return (e) => all.find((m) => m.e === e)?.f ?? null;
}
function __rcTurn() {
  const G = $game, was = G.P, old = G.snaps[G.i], c = was.look === "empty" ? old.rk && { ...old.rk } : __rkNow(was), men = (P) => [...P.recs, ...P.defs, P.rb], from = men(was).map((e) => [e.p[0], e.p[1]]);
  __ruOpen = null; if (!__vs.across(old.mo, 1, { mir: !old.mir, rk: c ? { id: c.id, s: -c.s } : undefined })) return false;
  const P = G.P, now = men(P), who = now.map((_, i) => i), sets = [[...P.recs.keys()], ...["CB", "NB", "S", "LB", "DL"].map((l) => P.defs.map((d, i) => [d, i + P.recs.length]).filter(([d]) => d.lab === l).map((x) => x[1]))];
  if (typeof __moSame === "function") __moSame(was, P);
  for (const l of sets) __rcMatch(l.map((i) => from[i]), l.map((i) => now[i].p), l.map((i) => !!(now[i].star || now[i] === P.std))).forEach((j, i) => (who[l[i]] = l[j]));
  const id = P.ents.map((_, i) => old.rcId?.[i] ?? i), rc = [...id]; who.forEach((j, i) => { if (i < now.length - 1) rc[i] = id[j]; }); __rcPut({ rcId: rc });
  if (G.mo === old) G.mo = G.snaps[G.i]; G.drawT0 = performance.now();
  __ruWalk(who.map((j) => from[j]), { pace: 105, max: 3600, bend: __rcWays(P, now.map((e, i) => ({ e, a: from[who[i]], b: [e.p[0], e.p[1]] }))) });
  $draw(); return true;
}
// ---- men who go in motion to block. sn.mo.bk = { id, how, s }: who, for what, and the side of the play (before it is mirrored). sn.mo.pb: he stays in on a pass.
// T: what __moList works with. True when only these make sense, because a run is called.
const __rcWords = { over: "blocks on that side now", lead: "leads the way for the runner", wing: "blocks at the end of the line", crack: "blocks the outside man inward", cut: "cuts off the men behind the run", keep: "stays in to block" };
function __rcMen(P, T, cpu) {
  const { L0, W, S, on, add, go, out } = T, mid = 26.65, c = __rcOn() ? __rcCall(P) : null, first = P.moD.base; if (!c && $game.mode !== "vs") return false;
  const more = (id, how, s, stay) => { if (out.length > n) out[n].more = { bk: { id, how, s }, ...(stay ? { pb: id } : {}) }; n = out.length; }; let n = out.length; const f = cpu ? .16 : 1;
  const tight = (k) => W(k) < 7.4 && L0[k][1] > -3.5, edge = (L, k, s) => { const x = ["X", "H", "Y", "Z"].some((q) => q !== k && S(q) === s && tight(q)) ? 9.2 : 6.2; if (Math.abs(L0[k][0] - mid - s * x) < 1.5) return false; L[k] = [mid + s * x, x < 7 ? -.4 : -1, s]; };
  const lead = (s, w) => { if (tight("Y") && !P.prot?.includes?.("max")) { add("lead", w, (L) => { L.Y = [mid + s * 3.2, -3.6, s]; }); more("Y", "lead", s, 1); } };
  if (!c) {   // a pass: one man comes in to help. For the computer both sides, whatever it will call.
    if (first || P.prot === "max" || P.sn.mo?.pb) return false;
    if (cpu) { const s = __moLuck(P, 41) < .5 ? 1 : -1; if (S("Y") !== s) { add("over", f, (L) => edge(L, "Y", s)); more("Y", "over", s); } lead(s, f); if (W("H") > 7.4) { add("wing", f, (L) => edge(L, "H", s)); more("H", "wing", s); } return false; }
    if (W("H") > 7.4) { add("keep", .3, (L) => edge(L, "H", S("H"))); more("H", "keep", S("H"), 1); } return false;
  }
  const s = P.sn.mir ? -c.s : c.s, k = __rk[c.id], runner = __rkMan(P, k, c.s)?.id ?? null, wide = k.aim > 5, pass = k.block === "pass";
  if ((tight("Y") && S("Y") !== s || !tight("Y")) && k.cross?.from !== -1) { add("over", 1.3, (L) => edge(L, "Y", s)); more("Y", "over", s); }
  if (!k.who && !pass && !k.step && k.block !== "gap") lead(s, 1);
  for (const q of ["H", "Z", "X"]) if (q !== runner && !tight(q)) {
    const w = q === "H" ? 1 : .35, out2 = Math.max(...on(s).map(W));
    if (!pass && !runner && !k.step) { add("wing", w * (S(q) === s && W(q) === out2 ? .5 : 1), (L) => edge(L, q, s)); more(q, "wing", s); }
    if (wide && !runner && S(q) === s && W(q) === out2 && W(q) > 11.5) { add("crack", 1.1, (L) => go(L, q, s, 9.4)); more(q, "crack", s); }
    if (!wide && !pass && c.id !== "sneak" && S(q) === -s) { add("cut", w * .5, (L) => edge(L, q, -s)); more(q, "cut", s); }
  }
  if (first && !cpu) add("home", .3, (L) => { Object.assign(L, __moCopy(first)); });
  return out.length > 0;
}
// What a new line-up keeps of the old one: a man who came in to block still does if he has not moved again.
function __rcKeep(P, x) {
  const m = P.sn.mo, l = P.moD, L = x.L, same = (id) => id && L[id] && l[id][0] === L[id][0] && l[id][1] === L[id][1]; if (x.name === "home") return {};
  return { ...(same(m?.bk?.id) ? { bk: m.bk } : {}), ...(same(m?.pb) ? { pb: m.pb } : {}), ...x.more };
}
// The defense sees him go and leans that way: every linebacker, whatever he is about to do.
function __rcLean(e, defs) { const s = e.mo?.bk?.s; if (!s || e.mo.bk.how === "cut" || e.mo.bk.how === "keep") return; for (const d of defs) if (d.lab === "LB" && !d.moved && d.pre[1] > 2) d.pre = [d.pre[0] + s * (/over|lead/.test(e.mo.bk.how) ? .5 : .4), d.pre[1]]; }
function __rcHelper(P) { const b = P.sn?.mo?.bk, e = b && P.rec?.[b.id]; return e ? { e, how: b.how } : null; }
// For the note beside the field.
function __rcStay(P, slot) { const b = P.sn.mo?.bk; return !b || $game.moK !== b.how ? null : __rcOn() ? ` Your ${slot} ${__rcWords[b.how]}.` : P.sn.mo.pb ? ` Your ${slot} stays in to block.` : null; }

if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style");
  css.textContent = ".rc-sw{display:inline-flex;gap:2px;vertical-align:middle}.rc-sw i{font-style:normal;padding:3px 7px;opacity:.6}.rc-sw i.on{background:var(--ink);color:var(--bg);opacity:1}#root .ctrl .pre .ru-now{display:flex;align-items:center;justify-content:center;gap:12px;opacity:1}.ru-now p{margin:0;font-size:15px;line-height:1.25;min-width:0}.ru-now b{font-weight:700;font-size:17px}.ru-now small{font-size:12.5px;opacity:.7;margin-left:8px;white-space:nowrap}.ru-now.rc-run b{background:#ffd53d;color:#1b2320;padding:1px 7px}.rc-flip{font:inherit;font-size:13px;line-height:1;flex:none;border:0;border-radius:0;padding:7px 10px;min-height:32px;cursor:pointer;background:var(--soft);color:var(--ink);white-space:nowrap}.rc-flip:disabled{opacity:.45;cursor:default}"
    + ".rc-panel{margin:14px 0}.rc-panel span{font-size:14px;opacity:.8}.rc-panel b{display:block;width:fit-content;font-size:22px;line-height:1.2;background:#ffd53d;color:#1b2320;padding:3px 9px;margin:4px 0 6px}.rc-panel p{margin:0;font-size:14px;line-height:1.35}"
    + "@media (max-width:640px){#root:has(.rc-run) .screen .chip{top:58px;bottom:auto;right:8px}#root:has(.rc-two) .screen .chip.chip{top:84px;bottom:auto;right:8px!important}#root .ctrl .pre .ru-now{gap:8px;justify-content:space-between}.ru-now p{font-size:13px}.ru-now b{font-size:15px}.ru-now small{display:block;margin:2px 0 0;font-size:12px}.rc-sw i{padding:3px 4px}.rc-sw{gap:0}}";
  document.head.append(css);
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== "x" || !__rcFlipCan() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
    e.preventDefault(); e.stopImmediatePropagation(); __rcFlip();
  }, true);
}
}
