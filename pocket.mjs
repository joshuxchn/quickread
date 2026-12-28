// Moving in the pocket with W, A, S and D (or the arrow keys). Goes on after dragthrow.mjs. Written up in POCKET.md.
// Stand still and the play is exactly as it was. Once you move, the rush has to chase you: they must touch you for a sack.
export const pocket = {
  speed: 6.4, start: 34, stop: 38,   // quarterback: yards a second, and how fast he gets there and stops
  set: .16,                          // seconds his feet need to gather when he throws at a full run
  settle: .45, settleLeft: .2, settleBack: .16,  // seconds from letting go of the key at a full run until his feet are set again (the first .17 he is still braking), and how much longer after going left or back. Player vs Computer
  weak: .24, weakAcross: .12, weakBack: .15,  // share of the pull lost at a full run, and how much more when it goes across his body, or when he is fading back (Player vs Computer)
  miss: 1, missFar: .13, across: 1.2, missBack: .6, // how far a throw on the run can land off, in yards: always, per yard thrown, and extra across his body or fading back
  left: .5,                          // he is right-handed: running left, every throw is at least this much across his body
  back: -10.2, front: -4, edge: 4.6, // how deep he can drop, how close to his line he can step, and how wide the line is
  line: 5.4, rush: 6.6, mad: 1.4, most: [7.4, 8.8],  // most: but never faster than this; rushers: linemen, everyone else, and how much faster they get each second after the pocket is gone
  touch: 1.05,                       // yards between them for a sack
  // Player vs Computer: his line keeps blocking. Usually one lineman wins his block, sometimes two; when somebody blitzes, often none. The others get loose later, one by one.
  // Scramble drill (Player vs Computer): this far from the middle, or this long after the pocket is gone, his receivers leave their routes and come open on his side. wait: until each man sees it.
  drill: 4.2, drillLate: .1, wait: [.15, .3], run: 8.2,
  won: [.62, .3, .08], wonBlitz: [.55, .4, .05],   // chance that 1, 2 or 3 of them win; and 0, 1 or 2 when there is a blitzer
  // The two ends go around the outside. arc: how wide and how deep the corner is they turn (yards from the middle, behind the line). ride: where a blocked end is pushed to, wide of him and behind him, so there is room to step up.
  arc: [6.6, 3.6], ride: [3.9, 5.6], turn: 11,   // turn: how fast a loose end can change direction, so he runs past when you step up
  // Nobody jumps: top speed and how fast it can change, whatever the rules above ask for (__pkCalm). stop: seconds in which the line comes to rest once the ball is gone.
  calm: { ol: [5.6, 20], dl: [7.4, 24], blitz: [9.6, 30], qb: [6.8, 42], qbRun: [7.8, 42], rb: [6.6, 24], out: [6.6, 20], stop: .22 },
  more: [.9, 1.9], push: 1.5, slide: 4.6,          // seconds after the first one until the next gets loose (from, plus up to); how fast a blocked man pushes toward him; how fast his blocker keeps up
};

const N = "[\\w$]+", esc = (s) => s.replace(/\$/g, "\\$");

export function addPocket(js) {
  if (!js.includes("function __slGo(") || !js.includes("function __hitchStep(")) throw new Error("pocket: add the hitch and drag throw first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`pocket: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);
  const mo = find("sack time", `(${N})=e=>\\{const t=!!e\\.sn\\.sq&&`)[1], m0 = esc(mo);

  edit("place", `n\\|\\|\\(e\\.qb\\.p=\\[${N},-5-1\\.6\\*${N}\\(t/\\.45\\)\\]\\),`, (m) => `${m[0]}__pkPlace(e),`);
  edit("move", `,__hitchStep\\(e\\),`, (m) => `${m[0]}__pkStep(e,t),`);
  edit("line afterwards", `else (${N})\\.ol\\.forEach\\((${N})=>\\2\\.p=\\[\\2\\.x0(?:\\+__blOl\\([^)]*\\))?,-1-1\\.2\\*[^;]*?,0,1\\.1\\)\\]\\)`, (m) => `${m[0]},__pkAfter(${m[1]})`);
  edit("sack", `${h}\\.phase==="live"&&t>=${m0}\\(e\\)&&`, () => `${H}.phase==="live"&&__pkDown(e,t,${mo}(e))&&`);
  edit("sack event", `\\{kind:"sack",\\.\\.\\.\\(${h}\\.P\\.hitch`, (m) => m[0].replace(`{kind:"sack",`, `{kind:"sack",...__pkSack(),`));
  edit("sacked word", `txt:"Sacked"(,c:"#c8322e",t0:e\\+\\.22)`, (m) => `txt:${H}.ev.tuck?"Loss of "+${H}.ev.loss:"Sacked"${m[1]}`);
  edit("who sacks him", `(${N})\\.defs\\.forEach\\((${N})=>\\{if\\(!\\2\\.role\\.r\\)return;(?=const ${N}=${N}\\(\\2\\.p,\\1\\.qb\\.p\\);${N}<${N}&&)`, (m) => `${m[1]}.defs.forEach(${m[2]}=>{if(${m[1]}.tk?.by?${m[2]}!==${m[1]}.tk.by:!${m[2]}.role.r)return;`);
  edit("ring", `(=${N}\\(1-e/)${m0}\\(t\\)(,0,1\\))`, (m) => `${m[1].replace("(1-", "((t.tk?.t!=null?0:1)-")}__pkClock(t,e,${mo}(t))${m[2]}`);
  edit("sack text", `\\(t\\.hitch\\?"Sacked mid-throw`, (m) => `(t.ran&&!t.hitch?"Sacked. They ran you down.":t.hitch?"Sacked mid-throw`);
  edit("sack coach", `if\\(n\\.kind==="sack"&&n\\.hitch\\)return`, (m) => `if(n.kind==="sack"&&n.ran&&!n.hitch)return"Moving buys you a moment, not the whole play. Throw it sooner.";if(n.kind==="sack"&&n.how&&!n.hitch)return n.how==="edge"?"He came around the edge. When that happens, step up into the pocket.":"He came through the middle. When that happens, get out to the side.";${m[0]}`);
  edit("sacked tape", `t:(${N})\\(${m0}\\((${N})\\)-\\.02\\),title:"Sacked"`, (m) => `t:${m[1]}((${m[2]}.pkT??${mo}(${m[2]}))-.02),title:"Sacked"`);
  edit("help", `( and a blitz gets there quicker\\.)`, (m) => `${m[1]} Move with W, A, S and D to buy time. On the run your throws are weaker and less accurate, worst of all going left or back across your body. When you stop, give his feet a beat: until he stands still, side-on, it still counts as on the run.`);
  edit("written down", `function ${N}\\(\\)\\{(?=const e=${h}\\.P,t=new Float32Array)`, (m) => `${m[0]}__pkCalm(${H}.P,${H}.t);`);
  // The wind-up labels and the white tick use the time you really have.
  const cut = js.indexOf("const __hitchCfg=");
  js = js.slice(0, cut) + js.slice(cut).replaceAll(`${mo}(P)`, `__pkClock(P,${H}.t,${mo}(P))`);

  const code = `\nconst __pg={get clock(){return ${mo}}};\nconst __pk=${JSON.stringify(pocket)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$clock\b/g, "__pg.clock").replace(/\$(game|safety|duel|route|say|draw)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
const __pkKeys = new Set(), __pkMap = { KeyW: "u", ArrowUp: "u", KeyS: "d", ArrowDown: "d", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r" };
function __pkCan() {
  const G = $game;
  return !$safety && !$duel && G.screen === "game" && G.mode !== "tutorial" && G.mode !== "mesh" && !(G.mode === "vs" && __vs.v?.poss === "cpu");
}
function __pkBase(P, t) { return [26.65, (typeof __bfY === "function" ? __bfY(P, t) : -5 - 1.6 * (1 - (1 - Math.min(1, t / .45)) ** 3)) + (P.hitchY || 0)]; }
function __pkPlace(P) { if (P.pkMove) P.qb.p = [P.qb.p[0] + P.pkMove.x, P.qb.p[1] + P.pkMove.y]; }
function __pkPace(d, late) { const l = d.lab === "DL"; return Math.min(__pk.most[l ? 0 : 1], (l ? __pk.line : __pk.rush) + Math.max(0, late) * __pk.mad); }

// The scramble drill. One man goes deep down his side, one comes back at about 14 yards, one works short near the sideline, one trails over the middle.
// Routes are lists of spots, one every 120th of a second, so the rest of the list is written anew. Before that nothing changes, also in the replay.
function __pkDrill(P, t) {
  if (P.tk) return;   // he runs with it: nobody comes back for a throw (tuck.mjs)
  const G = $game, c = __pk, k = P.pkMove, q = P.qb.p, off = q[0] - 26.65; if (P.scr || G.mode !== "vs" || !k || P.ru || t < 1 || P.hitch) return;
  if (Math.abs(off) < c.drill && !(t > $clock(P) + c.drillLate && Math.abs(off) > 1.5)) return;
  const s = Math.sign(off), top = P.g + 7.5, luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 2.17 + n * 9.7) * 43758.5453) % 1, line = s > 0 ? 50.6 : 2.7;
  const men = P.recs.filter((r) => !r.blk && r.s && !(r.route === "back")), tight = P.g < 16;
  const goal = tight ? [[line - s * 1.5, P.g + 6], [line - s * 9, P.g + 7.4], [line - s * 3, Math.max(2.5, P.g - 1)], [26.65 + s * 2, P.g + 5]] : [[line - s * 3, 60], [line, 14], [line - s * 5, 6], [26.65 + s * 5, 19]];
  const free = goal.map((_, i) => i), pick = new Map(), cost = (r, g) => Math.hypot(r.p[0] - g[0], (r.p[1] - Math.min(g[1], 30)) * 1.2);
  // The man already deepest on that side keeps going; the others take what is closest to them.
  for (const r of [...men].sort((a, b) => (b.p[1] + s * (b.p[0] - 26.65) * .4) - (a.p[1] + s * (a.p[0] - 26.65) * .4))) { if (!free.length) break; const i = pick.size ? free.sort((a, b) => cost(r, goal[a]) - cost(r, goal[b]))[0] : 0; free.splice(free.indexOf(i), 1); pick.set(r, goal[i]); }
  P.scr = { t, s }; const dt = 1 / 120, n0 = Math.max(1, Math.round(t / dt));
  for (const [r, g] of pick) {
    const wait = Math.round((c.wait[0] + c.wait[1] * luck(r.x0 ?? pick.size)) / dt), a = Array.from(r.s), at = (i) => { const j = Math.min(i, a.length / 2 - 1); return [a[2 * j], a[2 * j + 1]]; }, out = a.slice(0, 2 * Math.min(n0 + wait + 1, a.length / 2));
    while (out.length < 2 * (n0 + wait + 1)) out.push(out.at(-2), out.at(-2));
    let p = at(n0 + wait), b = at(n0 + wait - 6), v = [(p[0] - b[0]) / (6 * dt), (p[1] - b[1]) / (6 * dt)], z = [Math.min(52, Math.max(1.3, g[0])), Math.min(top, g[1])];
    const deep = g[1] > 40;
    for (let i = 0; i < 840; i++) {
      const x = z[0] - p[0], y = z[1] - p[1], l = Math.hypot(x, y), pace = l < 2.5 ? Math.max(.4, l * 3.2) : c.run, w = l > .1 ? [x / l * Math.min(pace, c.run), y / l * Math.min(pace, c.run)] : [0, 0], ax = w[0] - v[0], ay = w[1] - v[1], m = Math.hypot(ax, ay), f = m > 15 * dt ? 15 * dt / m : 1;
      v = [v[0] + ax * f, v[1] + ay * f]; p = [p[0] + v[0] * dt, Math.min(Math.max(top, p[1]), p[1] + v[1] * dt)]; out.push(p[0], p[1]);
    }
    r.s = out; r.scr = t + wait * dt; r.scrTo = deep ? "deep" : "";
  }
  $say("Scramble drill"); $draw();
}
// Who beats his block, and when. Fixed for the play. null: not in Player vs Computer, or a run.
// One system with the line stunts and blitzes in fronts.mjs (P.fr): a stunt decides who gets free, otherwise it is luck. Until lock (seconds) a lineman follows his path from there; then he has hold of his blocker and this file moves both.
function __pkLine(P) {
  const G = $game, c = __pk; if (G.mode !== "vs" || P.ru) return null;
  if (P.pkL?.of === P.defs) return P.pkL;
  const F = P.fr, luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 3.91 + n * 17.7) * 43758.5453) % 1, all = P.defs.filter((r) => r.role.r), dl = all.filter((r) => r.lab === "DL"), blitz = all.filter((r) => r.lab !== "DL"), clock = $clock(P), rel = (r) => r.pre[0] - 26.65;
  let x = luck(1), wins = 0; const odds = blitz.length ? c.wonBlitz : c.won; while (wins < 2 && (x -= odds[wins]) > 0) wins++; if (!blitz.length) wins++; if (P.beat && !wins) wins = 1;
  const L = P.pkL = { of: P.defs, free: new Map(), ol: new Map(), spot: new Map(), from: new Map(), edge: new Map(), man: new Map(), lock: new Map(), loose: new Map(), off: new Map(), t: -1 }; let late = clock;
  const wide = [...dl].sort((a, b) => a.pre[0] - b.pre[0]); for (const [r, s] of [[wide[0], -1], [wide.at(-1), 1]]) if (r && rel(r) * s > 2.6 && r !== F?.in && r !== F?.in2 && (!F?.k || (r.gap ?? 0) * s > 3.9 && r !== F.a && r !== F.b)) L.edge.set(r, s);
  dl.map((r, i) => [r === F?.b ? -1 : r.star === "rusher" ? luck(5 + i) * (P.beat ? 0 : .5) : luck(5 + i), r]).sort((a, b) => a[0] - b[0]).forEach(([k, r], i) => { const won = F?.b ? r === F.b : i < wins; L.free.set(r, won ? 0 : (late += c.more[0] + c.more[1] * k)); if (won) L.how ??= F?.b ? (F.k === "ET" ? "edge" : "inside") : L.edge.get(r) ? "edge" : "inside"; });
  // Who has whom: each blocked man the lineman in front of him, never two crossing over.
  const at = (r) => { const t = L.lock.get(r); return typeof __blAt === "function" && __blAt(r, t, P) || r.pre; };
  for (const r of dl) L.lock.set(r, !F || L.edge.has(r) && !L.free.get(r) ? .3 : r === F.a ? .75 : r === F.c ? .7 : F.k === "SLANT" ? .75 : r === F.in || r === F.in2 ? .6 : .42);
  const men = dl.filter((r) => L.free.get(r) || L.edge.has(r)).map((r) => [at(r)[0], r]).sort((a, b) => a[0] - b[0]), ol = [...P.ol ?? []].sort((a, b) => a.x0 - b.x0);
  const best = (i, j) => { if (i === men.length) return [0, []]; if (ol.length - j < men.length - i) return [1e9, []]; const [x, r] = men[i], o = ol[j], px = o.x0 + (typeof __blOl === "function" ? __blOl(o, L.lock.get(r), P) : 0), a = best(i + 1, j + 1), b = best(i, j + 1), g = (px - x) ** 2 + a[0]; return g <= b[0] ? [g, [[r, o], ...a[1]]] : b; };
  for (const [r, o] of best(0, 0)[1]) L.man.set(r, o);
  // On a screen his blocker leaves on purpose, so the man he had comes loose right after.
  if (P.con?.scr && typeof __pbCrew === "function") { const C = P.pbC ?? __pbCrew(P); for (const [r, o] of L.man) { const m = C.men.find((x) => x.e === o); if (m && L.free.get(r)) { L.free.set(r, Math.min(L.free.get(r), m.rel + .35 + .15 * luck(12 + rel(r)))); L.loose.set(r, null); } } }
  // The back stays in: he takes a blitzer, the one through the middle if there is one.
  if (F && blitz.length && P.rb && !P.ck && !P.pa && P.look !== "empty") { const d = [...blitz].sort((a, b) => Math.abs(rel(a)) - Math.abs(rel(b)))[0]; L.pick = d; L.free.set(d, Math.max(1, clock - .4)); }
  return L;
}
// Is this lineman still blocked?
function __pkStuck(P, r, t) { const L = __pkLine(P); return !!L && t < (L.free.get(r) ?? 0); }
function __pkAfter(P) { const L = P.pkL; if (L && !P.ru && $game.mode === "vs") for (const [o, p] of L.ol) o.p = p; }   // after the play his line stays where it was
// The last word on every step of a pass play: the line, the rushers and the passer cannot start, stop or turn faster than a big man can, wherever the rules above want them.
function __pkFollow(s, to, top, a) {
  const dt = 1 / 120, x = to[0] - s.p[0], y = to[1] - s.p[1], l = Math.hypot(x, y), c = Math.min(9 * l, Math.sqrt(1.1 * a * l)), f = l > 1e-6 ? c / l : 0;
  let vx = (s.to ? (to[0] - s.to[0]) / dt : 0), vy = (s.to ? (to[1] - s.to[1]) / dt : 0), m = Math.hypot(vx, vy); if (m > top) { vx *= top / m; vy *= top / m; } s.to = [to[0], to[1]];
  vx += x * f; vy += y * f; m = Math.hypot(vx, vy); if (m > top) { vx *= top / m; vy *= top / m; }
  const dx = vx - s.v[0], dy = vy - s.v[1], d = Math.hypot(dx, dy), g = d > a * dt ? a * dt / d : 1; s.v = [s.v[0] + dx * g, s.v[1] + dy * g]; s.p = [s.p[0] + s.v[0] * dt, s.p[1] + s.v[1] * dt];
}
function __pkCalm(P, t) {
  const G = $game; if (G.mode !== "vs" || !P) return;
  if (P.mv?.ret && P.calm) for (const o of P.ol) { const s = P.calm.m.get(o); if (s) o.p = [s.p[0], s.p[1]]; }
  if (P.ru || P.scro || P.mv?.ret || !["live", "flight", "after"].includes(G.phase)) { P.calm = null; return; }
  const c = __pk.calm, dt = 1 / 120, live = G.phase === "live", L = P.pkL, S = P.calm && t > P.calm.t ? P.calm : (P.calm = { m: new Map() }); S.t = t;
  const of = (e) => { let s = S.m.get(e); if (!s) S.m.set(e, s = { p: [e.p[0], e.p[1]], v: [0, 0] }); return s; };
  const rush = P.defs.filter((d) => d.role.r || d.lab === "DL");
  // Two linemen never want the same spot.
  if (live) for (let n = 0; n < 2; n++) for (let i = 0; i < P.ol.length; i++) for (let j = i + 1; j < P.ol.length; j++) {
    const a = P.ol[i], b = P.ol[j], y = b.p[1] - a.p[1]; if (Math.abs(y) >= .8 || P.pbC?.men.some((m) => (m.e === a || m.e === b) && t >= m.rel)) continue;
    const S = Math.sign(of(b).p[0] - of(a).p[0]) || 1, g = (Math.sqrt(.64 - y * y) - S * (b.p[0] - a.p[0])) / 2; if (g > 0 && Math.abs(b.p[0] - a.p[0]) < 1.2) { a.p = [a.p[0] - S * g, a.p[1]]; b.p = [b.p[0] + S * g, b.p[1]]; }
  }
  for (const o of P.ol) {
    const s = of(o), out = P.pbC?.men.some((m) => m.e === o && t >= m.rel); if (live || out) __pkFollow(s, o.p, ...(out ? c.out : c.ol));
    else {   // the ball is gone: he finishes his step and stands, and makes room for a man who jogs by
      const k = Math.exp(-dt / c.stop); s.v = [s.v[0] * k, s.v[1] * k]; s.p = [s.p[0] + s.v[0] * dt, s.p[1] + s.v[1] * dt]; s.to = null;
    }
    o.p = [s.p[0], s.p[1]];
  }
  // A blocked man never gets behind the man who blocks him, also when the line fires out for a run fake.
  if (live && L) for (const [d, o] of L.man) { const q = S.m.get(o)?.p, s = S.m.get(d)?.p ?? d.p; if (!q || t >= L.free.get(d) || L.edge.has(d) || L.loose.has(d) || Math.abs(s[0] - q[0]) > 1.1 || d.p[1] >= q[1] + .75) continue; d.p = [d.p[0], Math.min(q[1] + .75, s[1] + .02)]; if (L.spot.has(d)) L.spot.set(d, [L.spot.get(d)[0], d.p[1]]); }
  if (live) for (const d of rush) { const s = of(d); d.lp = [s.p[0], s.p[1]]; __pkFollow(s, __pkRound(P, s, d), ...(d.lab === "DL" ? c.dl : c.blitz)); s.p[0] = Math.min(52.8, Math.max(.5, s.p[0])); d.p = [s.p[0], s.p[1]]; }
  if (live && P.rb && !P.ck) { const s = of(P.rb); __pkFollow(s, P.rb.p, ...c.rb); P.rb.p = [s.p[0], s.p[1]]; }
  // Sacked: nobody freezes in full stride. The passer goes down over half a step, the men in coverage pull up.
  if (G.phase === "after" && G.ev?.kind === "sack") {
    for (const e of [...P.defs, P.rb, P.qb]) {
      const s = S.m.get(e), w = S.was?.get(e); if (e.pl) { if (s && !e.pl.set) { e.pl.set = 1; const q = P.qb.p, x = s.p[0] - q[0], y = s.p[1] - q[1], l = Math.hypot(x, y) || 1; e.pl.a = [s.p[0], s.p[1]]; e.pl.b = [q[0] + x / l * .55, q[1] + y / l * .55]; e.pl.t1 = e.pl.t0 + Math.max(.22, l / 7.5); e.p = [s.p[0], s.p[1]]; } continue; }   // the man who gets him runs the last step, from his own side
      const q = S.go ??= new Map(); let g = q.get(e); if (!g) q.set(e, g = { p: s ? [s.p[0], s.p[1]] : w ? [w[0][0], w[0][1]] : [e.p[0], e.p[1]], v: w ? w[1] : [0, 0] });
      const k = Math.exp(-dt / (e === P.qb ? .07 : .28)); g.v = [g.v[0] * k, g.v[1] * k]; g.p = [Math.min(52.8, Math.max(.5, g.p[0] + g.v[0] * dt)), g.p[1] + g.v[1] * dt]; e.p = [g.p[0], g.p[1]]; if (s) s.p = [g.p[0], g.p[1]];
    }
  } else if (P.qb && !G.qbDown) { const s = of(P.qb); __pkFollow(s, P.qb.p, ...(P.tk ? c.qbRun : c.qb)); P.qb.p = [s.p[0], s.p[1]]; }
  __pkApart(P, S, rush, live);
  if (live) { const o = S.was, n = S.was = new Map(); for (const e of P.ents) { const w = o?.get(e); n.set(e, [[e.p[0], e.p[1]], w ? [w[1][0] + ((e.p[0] - w[0][0]) / dt - w[1][0]) * .3, w[1][1] + ((e.p[1] - w[0][1]) / dt - w[1][1]) * .3] : [0, 0]]); } }   // how fast everybody is going
}
// A receiver or the back crosses his way: he goes around him, on the side he is headed for anyway.
function __pkRound(P, s, d) {
  let to = d.p; for (const o of [...P.recs, P.rb]) {
    if (!o || P.pkL?.pick === d && o === P.rb) continue; const y = Math.abs(o.p[1] - s.p[1]), x = s.p[0] - o.p[0]; if (y > 1.5 || Math.abs(x) > 1.4 || Math.abs(to[0] - o.p[0]) > .9 && (to[0] - o.p[0]) * x > 0) continue;
    const w = (S) => o.p[0] + S * .9, k = P.calm.side ??= new Map(), q = k.get(d) ?? k.set(d, new Map()).get(d); let S = q.get(o); if (!S) q.set(o, S = Math.abs(x) > .45 ? Math.sign(x) : Math.sign(to[0] - o.p[0]) || Math.sign(x) || 1);
    to = [w(S), to[1]];
  }
  return to;
}
// Nobody stands inside anybody: men who are too close slide apart, at walking pace. A receiver on his route is never moved, the man next to him is.
function __pkApart(P, S, rush, live) {
  const M = P.mv, put = (e, x, y) => { e.p = [e.p[0] + x, e.p[1] + y]; const s = S.m.get(e), q = M?.st?.get(e); if (s) s.p = [e.p[0], e.p[1]]; if (q) q.p = [e.p[0], e.p[1]]; const g = S.go?.get(e); if (g) g.p = [e.p[0], e.p[1]]; if (live && e.lp) e.lp = [e.lp[0] + x, e.lp[1] + y]; };
  const pair = (a, b, room, wa, wb, v = 3) => {   // wa, wb: how much of it each of them gives
    let x = b.p[0] - a.p[0], y = b.p[1] - a.p[1]; const l = Math.hypot(x, y); if (l >= room || a.pl || b.pl || a.whiff || b.whiff) return; if (l < .05) { x = 1; y = 0; } else { x /= l; y /= l; }
    if (Math.abs(x) < .5) { x = .5 * (Math.sign(x) || 1); y = Math.sign(y) * .87; }   // past each other, not head on
    const g = Math.min(room - l, v / 120 * Math.min(1, (room - l) / room * 2.5)); if (wa) put(a, -x * g * wa, -y * g * wa); if (wb) put(b, x * g * wb, y * g * wb);
  };
  const ol = P.ol, fly = $game.phase === "flight", car = $game.car;
  for (let i = 0; i < ol.length; i++) { for (let j = i + 1; j < ol.length; j++) pair(ol[i], ol[j], .8, .5, .5); if (P.rb && P.rb !== car) pair(P.rb, ol[i], .7, 0, .6); if (P.pkMove && !$game.qbDown) pair(P.qb, ol[i], P.pkMove.hold && fly ? 1.9 : .75, 0, 1, P.pkMove.hold && fly ? 8 : 4); }   // his line gets out of his way when he throws on the move
  if ($game.phase === "after" && $game.ev?.kind === "sack") for (const d of rush) pair(P.qb, d, .9, 0, 1, 4);   // he is down: nobody walks over him
  for (let i = 0; i < rush.length; i++) {
    for (const o of ol) pair(o, rush[i], .82, fly ? 1 : .5, fly ? 0 : .5);
    if (fly) continue;   // where they go while the ball is in the air is laid out beforehand (movement.mjs)
    for (let j = i + 1; j < rush.length; j++) pair(rush[i], rush[j], .75, .5, .5);
    for (const o of [...P.recs, P.rb]) if (o !== car) pair(o, rush[i], .8, 0, 1, o === P.rb ? 3.5 : 1.5);
  }
  if (live) for (const d of P.defs) if (!d.role.r) for (const o of [...P.recs, P.rb]) pair(o, d, .7, 0, 1, 4);
}
// How much deeper than from the shotgun he sets up: the ends turn the corner that much deeper.
function __pkDeep(P) { const d = typeof __bfDrop === "function" ? __bfDrop(P)?.[1] : 0; return d ? Math.min(1.5, Math.max(-1.2, d - 6.6)) : 0; }
// Keeps the blocked men blocked, and their blockers between them and him.
function __pkBlock(P, t, live) {
  const L = __pkLine(P); if (!L || !P.ol || P.ru || P.ruCall) return; const c = __pk, q = P.qb.p, dt = 1 / 120;
  if (t < L.t) { L.ol.clear(); L.spot.clear(); L.from.clear(); L.off.clear(); } L.t = t;
  const step = (p, to, v) => { const x = to[0] - p[0], y = to[1] - p[1], l = Math.hypot(x, y), g = v * dt; return l <= g ? [to[0], to[1]] : [p[0] + x / l * g, p[1] + y / l * g]; };
  const clock = $clock(P), deep = __pkDeep(P), now = (r) => P.pkMove?.at.get(r) ?? r.p;
  const left = (o) => !!P.pbC?.men.some((m) => m.e === o && t >= m.rel);   // on his way out in front of a screen: passbook.mjs moves him
  for (const [r, o] of L.man) {
    if (t < L.lock.get(r)) continue;
    const edge = L.edge.get(r);
    if (edge && !L.free.get(r)) {   // he wins around the corner: out, past the tackle, then flat to the quarterback, there when the pocket is gone
      const u = Math.min(1, Math.max(0, (t - .3) / (clock - .3))) ** 1.15, a = L.from.get(r) ?? [r.p[0], r.p[1]], m = [26.65 + edge * c.arc[0], -c.arc[1]], z = [26.65 + edge * .8, -6.7 - deep], w = 1 - u; L.from.set(r, a);
      r.p = [w * w * a[0] + 2 * w * u * m[0] + u * u * z[0], w * w * a[1] + 2 * w * u * m[1] + u * u * z[1]]; if (left(o)) continue;
      const at = L.ol.get(o) ?? [o.p[0], o.p[1]], v = Math.min(1, Math.max(0, (u - .4) / .3)), e = now(r), to = u < .85 ? [e[0] - edge * .95 * (1 - v), e[1] - .25 + 1.35 * v] : at; to[1] = Math.min(to[1], at[1] + .02); L.ol.set(o, live ? step(at, to, u < .55 ? 4 : 2.2) : at); o.p = L.ol.get(o); continue;   // the tackle chases him and comes up short
    }
    const gone = left(o), at = gone ? null : L.ol.get(o) ?? [o.p[0], o.p[1]], side = Math.sign(r.pre[0] - o.x0) || 1;
    if (t < L.free.get(r)) {
      // He leans on his blocker and gives a little ground toward the quarterback, more when the quarterback moves.
      let s = L.spot.get(r) ?? [r.p[0], r.p[1]];
      if (live && edge) { const z = [q[0] + edge * c.ride[0], -c.ride[1] - deep], w = s[1] < -3 ? z : [26.65 + edge * 5.4, -3.6]; s = step(s, w, 2.7); }
      else if (live) { const x = q[0] - s[0], y = q[1] - s[1], l = Math.hypot(x, y) || 1, v = at && Math.hypot(s[0] - at[0], s[1] - at[1]) > 1.15 ? 3 : P.pkMove ? c.push : .75; if (l > 2.6) s = [s[0] + x / l * v * dt, s[1] + y / l * v * .7 * dt]; }
      L.spot.set(r, s); r.p = [s[0] + .06 * Math.sin((t - L.lock.get(r)) * 7), s[1]];
      const x = q[0] - s[0], y = q[1] - s[1], l = Math.hypot(x, y) || 1; if (at) L.ol.set(o, live ? step(at, [s[0] + x / l * .95 - side * .25, Math.min(at[1] + .02, s[1] + y / l * .95 + (edge ? .2 : 0))], c.slide) : at);   // he waits for him, never walks out to meet him
    } else {
      if (L.loose.has(r)) {   // nobody left in front of him: straight at the quarterback, there when the time is up
        let s = L.loose.get(r) ?? L.spot.get(r) ?? [r.p[0], r.p[1]]; const l = Math.hypot(q[0] - s[0], q[1] - s[1]), v = Math.min(5.4, Math.max(2.4, l / Math.max(.2, clock - t)), (t - L.free.get(r)) * 14 + .8); if (live && l > 1.1) s = step(s, q, Math.min(v, (l - 1.1) / dt)); L.loose.set(r, s); r.p = [s[0], s[1]];
      }
      if (at) L.ol.set(o, live ? step(at, [at[0] - side * .6, at[1] + .2], 2) : at);   // beaten
    }
    if (at) { o.p = L.ol.get(o); const m = L.loose.has(r) && P.pbC?.men.find((x) => x.e === o); if (m) m.p = [o.p[0], o.p[1]]; }
  }
  // A man on his way past a blocker brushes him aside instead of running through him.
  if (t > .35) for (const o of P.ol) {
    const m = P.pbC?.men.find((x) => x.e === o); if (left(o)) continue;
    let f = L.off.get(o) ?? 0; if (!L.ol.has(o)) o.p = [o.p[0] + f, o.p[1]];
    if (live) for (const r of P.defs) if (r.role.r && L.man.get(r) !== o || L.free.get(r) === 0) { const e = now(r), x = o.p[0] - e[0], y = o.p[1] - e[1], l = Math.hypot(x, y); if (l < .95) { const g = Math.min(4.5 * dt, .95 - l) * (Math.sign(x) || 1); f += g; o.p = [o.p[0] + g, o.p[1]]; if (L.ol.has(o)) L.ol.set(o, o.p); } }
    L.off.set(o, f); if (m) m.p = [o.p[0], o.p[1]];
  }
  // The back who stays in steps up to a blitzer and holds him for a while.
  const d = L.pick, b = P.rb; if (!d || t < .35) return;
  let at = L.ol.get(b) ?? [b.p[0], b.p[1]], s = L.spot.get(d), x = d.p[0] - q[0], y = d.p[1] - q[1], l = Math.hypot(x, y) || 1;
  if (t < L.free.get(d)) {
    if (!s && (Math.hypot(d.p[0] - at[0], d.p[1] - at[1]) < 1.05 || l < 2.3)) L.spot.set(d, s = [d.p[0], d.p[1]]);
    if (s) { x = s[0] - q[0]; y = s[1] - q[1]; l = Math.hypot(x, y) || 1; if (live && l > 2.1) { s = [s[0] - x / l * .8 * dt, s[1] - y / l * .8 * dt]; L.spot.set(d, s); } d.p = [s[0], s[1]]; }
    const g = s ? l - .95 : Math.min(2.6, Math.max(1.1, l - 1)), to = [q[0] + x / l * g, Math.min(-3.1, q[1] + y / l * g)]; if (live) at = step(at, to, 5);
  } else if (s && !P.pkMove) { const v = Math.min(6.4, Math.max(2.4, l0(s) / Math.max(.1, clock - t))); if (live && l0(s) > .9) s = step(s, q, v); L.spot.set(d, s); d.p = [s[0], s[1]]; if (live) at = step(at, [at[0] - Math.sign(x || 1) * .5, at[1]], 1.5); }
  L.ol.set(b, at); b.p = at;
  function l0(p) { return Math.hypot(q[0] - p[0], q[1] - p[1]); }
}
// One step (a 120th of a second): move him, then the men rushing him.
function __pkStep(P, t) {
  const G = $game, c = __pk, dt = 1 / 120, live = G.phase === "live", has = (k) => __pkKeys.has(k) ? 1 : 0;
  if (live && P.tk) __tkTick(P, t);
  let wx = 0, wy = 0, k = P.pkMove; if (typeof __scoStep === "function" && __scoStep(P, t)) return;   // still deciding between run and pass (options.mjs)
  if (live && !P.hitch && t > (P.sn.bf ? .3 : .1) && (P.goRun || __pkCan())) { if (P.goRun && !has("d")) { wx = has("r") - has("l") || __ruGap(P, t); wy = 1; } else { wx = has("r") - has("l"); wy = has("u") - has("d"); } const l = Math.hypot(wx, wy) || 1; wx *= c.speed / l; wy *= c.speed / l; }
  if (live && P.tk?.t != null) [wx, wy] = __tkWay(P, t);
  if (!k) { if (t < .3 || !["live", "flight", "after"].includes(G.phase)) return; if (!wx && !wy || !live) return __pkBlock(P, t, live); } if (!k) { k = P.pkMove = { x: 0, y: 0, vx: 0, vy: 0, tv: [0, 1], u: 0, at: new Map() }; P.bfStop ??= t; }
  __pkBlock(P, t, live);
  const dx = wx - k.vx, dy = wy - k.vy, d = Math.hypot(dx, dy), a = (wx || wy ? c.start : !k.hold ? c.stop : G.mode === "vs" ? (live ? 9 : { F: 8, A: 12, J: 12, O: 8, B: 6 }[P.pkS?.k] ?? 5) : !live && /[RULKF]/.test(P.pkS?.k) ? 8 : 15) * dt, s = d > a ? a / d : 1;
  k.vx += dx * s; k.vy += dy * s; if (!k.hold && Math.hypot(k.vx, k.vy) > 1) k.tv = [k.vx, k.vy];   // the way he was going when he let go
  const base = __pkBase(P, t), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), was = [base[0] + k.x, base[1] + k.y];
  let x = clamp(was[0] + k.vx * dt, 1.6, 51.7);
  // Forward (W) takes him over the line in Player vs Computer: from there he is a runner (runbook.mjs). He has to find a gap between his blockers.
  const over = wy > 0 && G.mode === "vs" && typeof __ruCross === "function", top = over ? 1 : Math.max(G.mode === "vs" ? Math.min(was[1], 0) : -99, c.front + (-.6 - c.front) * clamp((Math.abs(x - 26.65) - c.edge) / 1.9, 0, 1)), low = Math.min(base[1], Math.max(c.back, P.g - 99));
  if (G.mode === "vs" && k.vy < 0) k.vy = Math.max(k.vy, -Math.sqrt(44 * Math.max(0, was[1] - low) + .1));   // he slows down before the deepest spot, so he does not bounce back from it
  let y = clamp(was[1] + k.vy * dt, low, Math.max(low, k.hold && G.mode === "vs" ? Math.max(top, live ? -1.4 : -.7) : top));   // climbing, he runs on after the ball, up to the line
  if (x !== was[0] + k.vx * dt) k.vx = 0; if (y !== was[1] + k.vy * dt) k.vy = 0;
  if (over && y > -4) for (const o of P.ol) { const gx = x - o.p[0], gy = y - o.p[1], g = Math.hypot(gx, gy); if (g < .85) { const s = (Math.sign(gx) || 1) * Math.min(.85 - g, (P.tk ? 6 : 4.5) * dt); x += s; if (gy < 0 && g < .6) { y -= Math.max(0, k.vy) * dt * (P.tk ? .5 : .8); } } }
  k.x = x - base[0]; k.y = y - base[1]; P.qb.p = [x, y];
  G.camT = live ? Math.min(typeof __slView === "function" ? __slView() : 0, y + (G.mode === "vs" ? 7 : 8.2)) : G.mode === "vs" && G.phase === "flight" && P.pkS && P.sl && t < P.sl.t0 + .4 ? G.camT : Math.max(0, G.camT || 0);   // the view backs up with him
  k.u = k.hold && live ? k.hold : Math.max(Math.min(1, Math.hypot(k.vx, k.vy) / c.speed), k.u - dt / (c.settle * __orSlow(k)));
  // Rushers start on their usual path and bend toward him. When their time is up they go straight at him.
  const clock = P.tk?.t != null && t > P.tk.t + __tk.turn ? Math.min($clock(P), t) : $clock(P), w = clamp(   /* once they see him tuck it they come straight at him */(t / clock - .3) / .5, 0, 1), bend = w * w * (3 - 2 * w);
  k.near = 99; k.rem = 99; if (live) __pkDrill(P, t);
  for (const r of P.defs) {
    if (!r.role.r || (r === P.rbc && typeof __mvOn === "function" && __mvOn() && (P.rbw || t > .3))) continue;   // the man who picked up the running back has let the rush go
    if (__pkStuck(P, r, t)) { k.at.set(r, [r.p[0], r.p[1]]); const gap = Math.hypot(x - r.p[0], y - r.p[1]), left = P.pkL.free.get(r) - t; if (gap < .55) k.near = 0; k.rem = Math.min(k.rem, left + Math.max(0, gap - c.touch) / __pkPace(r, t + left - clock)); continue; }
    let p = k.at.get(r);
    const edge = P.pkL?.edge.has(r), up = edge && k.y > .3;   // an end is already around the corner when he steps up
    if (!p) k.at.set(r, p = [r.p[0], r.p[1]]);
    else {
      const to = t < clock ? [r.p[0] + bend * k.x, r.p[1] + bend * k.y * (up ? .35 : 1)] : [x, y], gx = to[0] - p[0], gy = to[1] - p[1], g = Math.hypot(gx, gy);
      const go = Math.min(__pkPace(r, t - clock) * dt * (live ? 1 : .6), live ? g : Math.max(0, Math.min(g, Math.hypot(x - p[0], y - p[1]) - 1.3)));
      if ((edge || P.tk?.t != null) && live) {   // he cannot turn on the spot
        const v = (k.ve ??= new Map()).get(r) ?? (r.lp ? [(r.p[0] - r.lp[0]) / dt, (r.p[1] - r.lp[1]) / dt] : [0, 0]), l0 = Math.hypot(...v), m = l0 > 7 ? 7 / l0 : 1, wv = [g > 1e-6 ? gx / g * Math.min(__pkPace(r, t - clock), g / dt) : 0, g > 1e-6 ? gy / g * Math.min(__pkPace(r, t - clock), g / dt) : 0], ax = wv[0] - v[0] * m, ay = wv[1] - v[1] * m, al = Math.hypot(ax, ay) || 1, f = Math.min(1, c.turn * dt / al);
        const n = [v[0] * m + ax * f, v[1] * m + ay * f]; k.ve.set(r, n); p = [p[0] + n[0] * dt, p[1] + n[1] * dt];
      } else if (g > 1e-6 && go > 0) p = [p[0] + gx / g * go, p[1] + gy / g * go];
      k.at.set(r, p);
    }
    if (live && t > .5) for (const [o, z] of k.at) if (o !== r) { const ax = p[0] - z[0], ay = p[1] - z[1], l = Math.hypot(ax, ay) || .01; if (l < .85) { const g = Math.min(.85 - l, 3.5 * dt) / l; p = [p[0] + ax * g, p[1] + ay * g]; k.at.set(r, p); } }   // two chasing him do not share a spot
    r.p = [p[0], p[1]];
    const gap = Math.hypot(x - p[0], y - p[1]);
    k.near = Math.min(k.near, gap); k.rem = Math.min(k.rem, Math.max(0, gap - c.touch) / __pkPace(r, t - clock));
  }
  if (live && P.tk?.t != null) __tkMen(P, t);
}
function __pkDown(P, t, clock) { return P.pkMove ? t > .6 && P.pkMove.near <= __pk.touch : t >= clock; }
// When the rush will get there if he stops now.
function __pkClock(P, t, clock) {
  const k = P.pkMove; if (!k || k.rem == null || $game.phase !== "live") return clock;
  return Math.max(t < clock && k.near > 2.2 ? clock : 0, t + k.rem);
}
function __pkSack() {
  const P = $game.P; if (!P.pkMove) return $game.mode === "vs" && P.pkL?.how && P.pk.fam !== "blitz" && !P.fr?.free ? { how: P.pkL.how } : {};
  P.pkT = $game.t; const loss = Math.max(1, Math.round(-P.qb.p[1])); return { ran: 1, loss, ...(P.tk?.t != null ? __tkLost(P, loss) : {}) };
}

// ---- throwing on the run
function __pkRun(P) { return P.pkMove ? P.pkMove.u : 0; }
// How far across his body the throw goes, 0 to 1. Running left counts by itself, throwing back the other way counts in full.
function __pkAcross(P, dir) {
  const k = P.pkMove; if (!k) return 0;
  const side = k.tv[0] / (Math.hypot(...k.tv) || 1), back = dir ? Math.min(1, 1.4 * Math.max(0, -side * dir[0])) : 0, left = __pk.left * Math.max(0, -side);
  return Math.min(1, left + back);
}
// How much of his way goes backward, 0 to 1, and how much longer his feet take after going left or back. Not in the daily: its numbers stay as they were.
function __orBack(P, k = P.pkMove) { return $game.mode === "vs" && k ? Math.max(0, -k.tv[1] / (Math.hypot(...k.tv) || 1)) : 0; }
function __orSlow(k) { return $game.mode === "vs" ? 1 + __pk.settleLeft * Math.max(0, -k.tv[0] / (Math.hypot(...k.tv) || 1)) + __pk.settleBack * __orBack(0, k) : 1; }
// How much of a throw let go now counts as on the run, 0 to 1. This one number drives the motion, the wait before the ball, the distance, the miss and the words.
function __orPart(P) { const k = P.pkMove; return $game.mode === "vs" && k && k.u > .04 ? k.u : 0; }
// Seconds before the ball goes: his quick gather on the run, his usual wind-up with his feet set, in between when they are half set.
function __orWait(P, set) { const u = __orPart(P); return (1 - u) * Math.max(0, set) + __pk.set * u; }
// The farthest he could have thrown it from there.
function __orReach(P, to) { const q = P.qb.p, x = to[0] - q[0], y = to[1] - q[1], l = Math.hypot(x, y) || 1; return __slFly(__sl.max * __pkWeak(P, [x / l, y / l]), 0).far; }
// The best man, as long as he could reach him: a deep man is no choice for a passer on the run whose arm does not get there.
function __orBest(P, e, best) { if (!e?.reach || !best || !e.reach[P.recs.indexOf(best)]) return best; const l = P.recs.filter((r, i) => !r.blk && !e.reach[i] && r.g !== "T").sort((a, b) => b.V - a.V)[0]; return l ?? best; }
// The computer's passer on a boot throws on the move as well: the same look and the same miss.
function __orCpu(P, i, type, w) {
  const G = $game, k = P.pkMove; if (G.mode !== "vs" || __vs.v?.poss !== "cpu" || !k || P.pkS || !__orPart(P)) return;
  const q = P.qb.p, p = $route(P.recs[i], G.t + .9), x = p[0] - q[0], y = p[1] - q[1], l = Math.hypot(x, y) || 1; P.pkS = __slWay(P, [x / l, y / l], w, type === "bullet" ? 1 : type === "lob" ? 2 : 0, l); k.hold = k.u;
}
function __pkWeak(P, dir) { const u = __pkRun(P); return u ? 1 - u * (__pk.weak + __pk.weakAcross * __pkAcross(P, dir) + __pk.weakBack * __orBack(P)) : 1; }
function __pkOff(P, dir, far) {
  const u = __pkRun(P), c = __pk, vs = $game.mode === "vs"; if (u < (vs ? .02 : .15)) return [0, 0];
  const across = __pkAcross(P, dir), luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 7.13 + Math.round($game.t * 60) * n) * 43758.5453) % 1;
  const r = u * (c.miss + c.missFar * far) * (1 + c.across * across + c.missBack * __orBack(P)) * (.35 + .65 * luck(31.7)), a = luck(57.3) * Math.PI * 2;
  if (!vs) return [r * Math.cos(a), r * Math.sin(a)];
  // The ball keeps some of the way he runs: it drifts to that side more often, and fading back it comes up short more often.
  const v = P.pkMove.tv, m = Math.hypot(...v) || 1; let x = r * Math.cos(a), y = r * Math.sin(a); if (x * v[0] < 0 && luck(13.1) < .5 * Math.abs(v[0]) / m) x = -x; if (y > 0 && luck(91.7) < .7 * __orBack(P)) y = -y;
  return [x, y];
}
// Tapping a receiver while running: same rules, aimed for you.
function __pkTap(P, i, type) {
  const o = P.recs[i], u = __pkRun(P), G = $game, part = __orPart(P); if ((G.mode === "vs" ? !part : u < .3) || !o || !__pkCan()) return false;
  const full = part ? __hitchTime(P, i, type) : 0, wait = part ? __orWait(P, full) : null, late = part ? wait - __pk.set * part : 0;   // with his feet half set he winds up longer, and aims that much farther ahead
  const q = P.qb.p, fast = type === "bullet", aim = $route(o, G.t + .8), al = Math.hypot(aim[0] - q[0], aim[1] - q[1]) || 1, most = __sl.max * __pkWeak(P, [(aim[0] - q[0]) / al, (aim[1] - q[1]) / al]);
  const pull = (far) => {
    let lo = 8, hi = most; for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2; __slFly(m, fast).far < far ? lo = m : hi = m; } const fly = __slFly(hi, fast);
    if (part && typeof __mvAir === "function") { fly.slow = Math.max(1, (i === "R" ? __cdAir : __mvAir)([0, 0], [far, 0], type, P.sn.wx) / fly.f); fly.f *= fly.slow; }   // never there sooner than the same throw with his feet set
    return fly;
  };
  let to, fly;
  if (i === "R") { let f = .8 + late; for (let n = 0; n < 6; n++) { to = $route(o, G.t + f + __pk.set * u); fly = pull(Math.hypot(to[0] - q[0], to[1] - q[1])); f = fly.f + late; } }
  else { ({ to } = __ldAim(P, o, type, (far) => pull(far).f + late, G.t + __pk.set * u)); fly = pull(Math.hypot(to[0] - q[0], to[1] - q[1])); }   // the one place that aims for you (lead.mjs)
  const l = Math.hypot(to[0] - q[0], to[1] - q[1]) || 1;
  G.aim = null; __slSettle(P, [(to[0] - q[0]) / l, (to[1] - q[1]) / l], fly, type, 0, wait, Math.min(1, full / __hitchCfg[type === "lob" ? "lob" : "bullet"])); if (i === "R") P.slWait.back = i; return true;
}

// ---- keys
{
  const off = () => __pkKeys.clear();
  window.addEventListener("keydown", (e) => {
    const k = __pkMap[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
    __pkKeys.add(k); if (__pkCan() && ($game.phase === "live" || ($game.phase === "after" && $game.P?.ru))) e.preventDefault();
  }, true);
  window.addEventListener("keyup", (e) => { const k = __pkMap[e.code]; if (k) __pkKeys.delete(k); }, true);
  window.addEventListener("blur", off); document.addEventListener("visibilitychange", off);
}
}
