// Makes motion worth using: a longer run across, defenders who react the way they really would, and an answer that stays up.
// Goes on after retro.mjs (it draws at that size). It only ever shows what the defense is really doing. Written up in MOTION.md.
export const timing = { out: 1.7, hold: .5, back: 1.7, lag: .13, min: 8, max: 12,   // across and back: seconds; the defender's delay; yards he runs
  speed: { jet: 8.2, orbit: 7.4, walk: 7.2, rb: 6.6 }, set: 1, one: .3, cpu: .6 };   // yards a second; how long everybody stands still after two or more moved, and after one; how often the computer sends somebody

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
  edit("slot spot", `(c=n==="eleven"(?:\\|\\|__scgForm\\(a\\.f\\)\\.big)?\\?a\\.f:${N}\\[n\\],d=)(${N}\\[c\\])`, (m) => `${m[1]}__moForm(e,${m[2]})`);
  // The defense is drawn up against the first line-up, so its call never changes. After that, men with a man go with him (__moMan).
  const flipped = find("mirrored defenders", `(${N})(\\.forEach\\((${N})=>\\{\\3\\.pre\\[0\\]=)(${N})\\(\\3\\.pre\\[0\\]\\),\\3\\.role\\.z&&`), clock = find("time to throw", `\\*\\(${N}\\.fm\\.ttt\\[n\\]\\/${N}\\.fm\\.ttt\\.eleven\\)`);
  edit("defenders", esc(flipped[0]).replace(/[.*+?^{}()|[\]]/g, "\\$&"), (m) => `__scgMen(e,d,${flipped[1]},A),__moMan(e,d,${flipped[1]}),${m[0]}`);
  // With the back out wide nobody stays in to help, and the clock is the one for an empty backfield.
  edit("protection", `(=t==="max"&&)n!=="empty"`, (m) => `${m[1]}__moBack(e,n)`);
  edit("clock", clock[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), (m) => m[0].replace("ttt[n]", 'ttt[__moBack(e,n)?n==="empty"?"eleven":n:"empty"]'));
  // A man who came in to help protect (sn.mo.pb) blocks instead of running his route, and buys as much time as any blocker of the book.
  edit("stays in", `(if\\(__pbT\\.routes\\[a\\.r\\[${N}\\]\\]\\.blk)(\\|\\|${N}&&(${N})==="Y"\\)return)`, (m) => `${m[1]}||e.mo?.pb===${m[3]}${m[2]}`);
  edit("time he buys", `\\+__pbStay\\(a\\)`, () => "+__pbStay(a)+(e.mo?.pb?.2:0)");
  edit("quick answer", `__pbBusy\\(a,(${N})\\.hot\\)`, (m) => `(e.mo?.pb&&e.mo.pb===${m[1]}.hot)||${m[0]}`);
  edit("labels", `form:d\\.n,`, (m) => `${m[0]}...__moLabels(e,d,n),`);
  // Snap, hand off, change the play or the protection while they are still moving: it happens as soon as they are set.
  edit("snap", `function (${N})\\(\\)\\{(?=if\\(${h}\\.phase==="pre"\\)\\{if\\(${h}\\.mode==="tutorial")`, (m) => `${m[0]}if(__moWait(${m[1]},"Snap")||typeof __ruSoon==="function"&&__ruSoon(${m[1]}))return;`);
  edit("snap button", `(className:${N}\\(${N}\\?\\.need==="snap","btn hot"\\),onClick:${N},disabled:)(e\\.phase==="motion")`, (m) => `${m[1]}${m[2]}&&!__moMay()`);
  edit("protection buttons", `onClick:\\(\\)=>(${N})\\((${N})\\),disabled:(e\\.phase==="motion")(\\|\\|\\2==="max")`, (m) => `onClick:()=>__moWait(()=>${m[1]}(${m[2]}),"Protection")||${m[1]}(${m[2]}),disabled:${m[3]}&&!__moMay()${m[4]}`);
  const hike = find("snap call", `function (${N})\\(\\)\\{if\\(__moWait\\(`)[1], prot = find("protection call", `function (${N})\\(e\\)\\{if\\(${h}\\.phase!=="pre"\\|\\|${h}\\.prot===e\\|\\|`)[1];
  js = js.replace(new RegExp(`(Object\\.fromEntries\\(${N}\\.map\\((${N})=>\\[\\2,\\{x:)(d\\[\\2\\]\\[0\\])`, "g"), (_, a, b, c) => `${a}__moDef(d,${b})`);
  if (js.split("__moDef(d,").length !== 3) throw new Error("motion: could not place the defenders");
  edit("behind the players", `(${h}\\.hint&&\\["pre","motion","live","flight","after"\\]\\.includes\\(${h}\\.phase\\)&&)`, (m) => `__moGround(e),${m[1]}`);
  edit("in front of the players", `(function ${N}\\(e\\)\\{)((?:__slAir\\(\\);)?if\\(${h}\\.phase==="live"&&${h}\\.P\\)\\{if\\()`, (m) => `${m[1]}__moTags();${m[2]}`);
  // While a man runs across, his name tag would hop around the others.
  edit("name tags", `const e=(${N})(;if\\(${h}\\.P!==(${N})&&\\(${N}\\.clear\\(\\),\\3=${h}\\.P\\))`, (m) => `const e=__moNoTag(${m[1]})${m[2]}`);
  edit("card", `e\\.mode!=="tutorial"&&!${N}&&!${N}&&(${N})\\.jsx\\("p",\\{id:"hint-what"`, (m) => `__moCard(${m[1]}),${m[0]}`);
  edit("line under the buttons", `Motion shows man or zone\\. Hint names their coverage`, () => "Motion shows man or zone, and a blitz from the slot. Hint names their coverage");
  edit("odds", `(${N}=)t\\.pr\\.map\\(\\(o,a\\)=>\\[${N}\\[(${N})\\[a\\]\\],o\\]\\)`, (m) => m[0].replace("t.pr.map", `__moOdds(e,${m[2]}).map`));
  edit("odds label", `"Their coverage here"`, (m) => `__moLabel(e)||${m[0]}`);
  edit("how to play", `" shows man or zone: if a defender follows your slot across, it’s man\\. Reading it is up to you\\."`,
    () => `" shows man or zone. In the daily five one man runs across and back. In Player vs Computer it can also move two or three men, or send the running back out wide, and most stay where they end up and run their routes from there. If a defender goes along, it’s man. If they slide over and hold their spots, it’s zone. If the man over him creeps up instead, that defender is blitzing. It’s free. Press it again for a different one; the answer stays up until you snap. In Player vs Computer you can also snap while one man is still running sideways. If that breaks the rules, the ball goes at the first moment it is allowed."`);

  // As many as you like: each press sends the next man.
  edit("more than one", `(${h}\\.phase!=="pre"\\|\\|)${h}\\.motionUsed(\\|\\|${h}\\.mode==="hard"\\|\\|\\()(${h}\\.motionUsed=1)`, (m) => `${m[1]}${H}.motionUsed&&${H}.mode==="tutorial"${m[2]}__moNext(),${m[3]}`);
  edit("motion button", `disabled:!!e\\.motionUsed\\|\\|(e\\.phase==="motion")`, (m) => `disabled:${m[1]}`);
  const at = js.lastIndexOf("export{");
  if (at < 0) throw new Error("motion: no end of file found");
  const alias = `const __mg={get game(){return ${H}},get ctx(){return ${ctx}},get dpr(){return ${dpr}},proj:(...a)=>${proj}(...a),draw:()=>${render}(),prot:(e)=>${prot}(e),hike:()=>${hike}()};`;
  const code = helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|ctx|dpr|proj|draw|prot|hike)\b/g, "__mg.$1");
  return `${js.slice(0, at)}\n${alias}\nconst __mo=${JSON.stringify(timing)};\n${code}\n${js.slice(at)}`;
}

/* eslint-disable */
function helpers() {
// ---- line-ups. All in the play's own yards: 26.65 is the ball, before a play is mirrored.
// sn.mo = { f: the formation it was made for, at: { H: [x, y, which way is outside] }, rb: [x, y] when the back is out wide, 0 when he came in, bunch: side }
const __moIds = ["X", "H", "Y", "Z"], __moMid = 26.65;
function __moSide(x) { return Math.sign(x - __moMid) || 1; }
function __moCopy(d) { return { X: [...d.X], H: [...d.H], Y: [...d.Y], Z: [...d.Z], rb: d.rbAt ? [...d.rbAt] : null, bunch: d.bunch ?? 0 }; }
// The rule: seven men on the line and only the end man on each side may go out for a pass. So each side has one man on the line and the rest a step back.
function __moLegal(L, was) {
  for (const s of [-1, 1]) {
    const men = __moIds.filter((k) => __moSide(L[k][0]) === s && L[k][1] > -3.5).sort((a, b) => Math.abs(L[a][0] - __moMid) - Math.abs(L[b][0] - __moMid)); if (!men.length) return false;
    if (was && L.bunch === (was.bunch ?? 0) && __moIds.every((k) => (__moSide(was[k][0]) === s && was[k][1] > -3.5) === men.includes(k) && (!men.includes(k) || was[k][0] === L[k][0]))) continue;
    if (L.bunch === s && men.length === 3) { men.forEach((k, i) => (L[k] = [L[k][0], i === 1 ? -.4 : -1.6, s])); continue; }
    const hid = (k) => L[k][1] < -2.2, tight = men.filter((k) => Math.abs(L[k][0] - __moMid) < 7.4 && !hid(k)), end = tight.length ? tight[tight.length - 1] : men[men.length - 1];
    for (const k of men) if (!hid(k)) L[k] = [L[k][0], k === end ? (tight.length ? -.4 : 0) : -1, s];
  }
  const ok = (i) => i < 4 && was[__moIds[i]][0] === L[__moIds[i]][0];   // two who did not move stay as they were drawn
  const all = [...__moIds.map((k) => L[k]), ...(L.rb ? [L.rb] : [])];
  return all.every((a, i) => a[0] > 2.4 && a[0] < 50.9 && all.every((b, j) => j <= i || (was && ok(i) && ok(j)) || (a[1] < -2.2 || b[1] < -2.2) && Math.hypot(a[0] - b[0], a[1] - b[1]) >= 1.9 || Math.abs(a[0] - b[0]) >= (L.bunch === __moSide(a[0]) && L.bunch === __moSide(b[0]) ? 1.7 : 2.8)));
}
function __moForm(e, d) {
  const m = e.mo; if (!m?.at) return d;
  const L = { ...__moCopy(d), ...Object.fromEntries(Object.entries(m.at).map(([k, v]) => [k, [...v]])), bunch: m.bunch ?? 0 }; if (m.rb !== undefined) L.rb = m.rb ? [...m.rb] : null;
  if (m.f !== d.n && !__moLegal(L, d)) { e.mo = undefined; return d; }   // changed to a play where this does not fit: everybody, the back too, lines up the normal way
  return { ...d, X: L.X, H: L.H, Y: L.Y, Z: L.Z, rbAt: L.rb ?? undefined, bunch: L.bunch, base: d };
}
function __moDef(d, id) { return (d.base ?? d)[id][0]; }
function __moBack(e, n) { return e.mo && e.mo.rb !== undefined ? !e.mo.rb : n !== "empty"; }
function __moLabels(e, d, n) {
  if (!e.mo || !d.base) return { moD: d };
  const right = __moIds.filter((k) => __moSide(d[k][0]) > 0).length, back = __moBack(e, n), three = right === 3 || right === 1, w = !back ? ["Empty", "E"] : d.bunch ? ["Bunch", "B"] : three ? ["Trips", "T"] : /Trips|Bunch|Empty/.test(d.n) ? ["Doubles", "D"] : null;
  return { moD: d, look: back ? n === "empty" ? "eleven" : n : "empty", ...(w && (n !== "heavy" || !back) ? { form: w[0], fk: w[1] } : {}) };
}
// Man coverage: a defender goes where his man goes and keeps the same distance. Zones and blitzers stay where they were.
function __moMan(e, d, defs) {
  const b = d.base; if (!e.mo || !b) return;
  for (const c of defs) {
    const id = c.role.m; if (!id || !d[id] || Math.abs(d[id][0] - b[id][0]) < .3) continue;
    const off = c.pre[0] - b[id][0], x = d[id][0] + (Math.abs(off) > 6 ? 0 : __moSide(d[id][0]) === __moSide(b[id][0]) ? off : -off);
    const over = __moSide(d[id][0]) !== __moSide(b[id][0]);
    c.pre = [Math.min(51.5, Math.max(1.8, x)), over && c.pre[1] > 9 ? 6.5 : c.pre[1]]; c.moved = 1;   // a deep safety who has to cross comes down over his man
    if (id === "X" && e.cv === "dbl") for (const f of defs) if (f.id === "FS" && f.role.z) f.role.z = [d.X[0] - 2.5 * __moSide(d.X[0]), f.role.z[1]];
  }
  // Nobody stands on top of anybody.
  if (typeof __rcLean === "function") __rcLean(e, defs);
  __moApart(defs);
}
function __moApart(defs) {
  for (let n = 0; n < 4; n++) for (const a of defs) if (a.moved) for (const c of defs) if (c !== a && c.lab !== "DL" && Math.hypot(a.pre[0] - c.pre[0], a.pre[1] - c.pre[1]) < 1.6) a.pre = [a.pre[0] + (Math.sign(a.pre[0] - c.pre[0]) || __moSide(a.pre[0])) * .5, a.pre[1] + (a.pre[1] < 7.5 ? .4 : 0)];
}
// Called before the game gives a back out wide his own man (movement.mjs). In zone nobody goes with him, out or back in.
function __moZoneBack(P) {
  const m = P.sn.mo; if (!m || m.rb === undefined || P.defs.some((d) => /^[XHYZ]$/.test(d.role.m ?? ""))) return false;
  const at = P.moD?.base?.rbAt; if (m.rb || !at) return true;
  const x = P.sn.mir ? 53.3 - at[0] : at[0], d = P.defs.filter((c) => c.lab !== "DL" && c.lurk == null && !c.role.r && (c.role.z?.[1] ?? 99) <= 12.5).sort((a, b) => Math.abs(a.pre[0] - x) - Math.abs(b.pre[0] - x))[0];
  if (d && Math.abs(d.pre[0] - x) > 3) { d.pre = [x + Math.sign(__moMid - x) * .8, 4.5]; d.moved = 1; __moApart(P.defs); d.p = [...d.pre]; }
  return true;
}

// ---- which motion
function __moLuck(P, n) { return Math.abs(Math.sin((P.sn.seed || 1) * 12.9898 + n * 7.7) * 43758.5453) % 1; }
// The free place on side s nearest to `want` yards from the ball.
function __moSpot(L, s, want, skip, gap = 3) {
  const busy = [...__moIds.filter((k) => !skip.includes(k)).map((k) => L[k][0]), ...(L.rb && !skip.includes("R") ? [L.rb[0]] : [])];
  let best = null; for (let w = 7.5; w <= 22.2; w += .25) if (busy.every((b) => Math.abs(b - __moMid - s * w) >= gap) && (best == null || Math.abs(w - want) < Math.abs(best - want))) best = w;
  return best == null ? null : __moMid + s * best;
}
// Everything that makes sense from this line-up, with how well it suits the play. Each: name, weight, new line-up, how they run.
function __moList(P, cpu) {
  const D = P.moD, L0 = __moCopy(D), out = [], max = P.prot === "max", W = (k) => Math.abs(L0[k][0] - __moMid), S = (k) => __moSide(L0[k][0]), has = (re) => P.recs.filter((r) => re.test(r.route)).length;
  const cross = has(/shallow|xcross|in5|slant|dig|deepover/), deep = has(/go|post|seam|corner|sluggo|outup|wheel/), quick = has(/out$|stick|hitch|sail|slant|hot/), on = (s) => __moIds.filter((k) => S(k) === s);
  const add = (name, w, set, how) => { const L = __moCopy(D); L.bunch = 0; if (set(L) === false || __moIds.some((k) => !L[k]) || max && (L.Y[0] !== L0.Y[0]) || !__moLegal(L, L0)) return; out.push({ name, w, L, how }); };
  const go = (L, k, s, want, skip = [k]) => { const x = __moSpot(L, s, want, skip); if (x == null || Math.abs(x - L0[k][0]) < 1.5) return false; L[k] = [x, -1, s]; };
  if (typeof __rcMen === "function" && __rcMen(P, { L0, W, S, on, add, go, out }, cpu)) return out;   // a run is called: men who come to block (runcall.mjs)
  for (const k of ["H", "Z", "X"]) if (on(S(k)).length > 1 && W(k) > 7.4) {
    const w = k === "H" ? 1 : .35, to = P.moD.te?.includes(k) ? 8.6 : k === "H" ? Math.min(W(k), 17) : 11;
    add("jet", w * (1 + .4 * cross), (L) => go(L, k, -S(k), to), "jet");
    add("orbit", w * (.3 + .3 * deep), (L) => go(L, k, -S(k), to + 2), "orbit");
  }
  const tight = W("Y") < 7.4, y = S("Y"), other = on(-y);
  if (tight && !D.te && W("H") > 7.4 && L0.H[1] > -3.5 && P.look !== "empty") for (const s of [y]) add("hide", .7 + .2 * cross, (L) => { L.H = [__moMid + s * 6.95, -2.6, s]; });   // he goes and hides behind the tight end
  if (tight && on(y).length > 1) add("trade", .7, (L) => { L.Y = [__moMid - y * 6.2, -.4, -y]; });
  if (tight && S("H") !== y && W("H") > 7.4) add("swap", .8 + .25 * cross, (L) => { L.Y = [__moMid - y * 6.2, -.4, -y]; return go(L, "H", y, W("H")); });
  if (!tight && S("H") !== y) add("swap", .8 + .25 * cross, (L) => { if (go(L, "Y", -y, W("Y"), ["Y", "H"]) === false) return false; return go(L, "H", y, W("H"), ["H"]); });
  for (const s of [-1, 1]) {
    const men = on(s).sort((a, b) => W(b) - W(a)), [a, b] = men, wide = a && W(a) > 14, slot = b && W(b) > 7.4 && W(b) < 18;
    if (men.length === 3 && wide && W(b) > 7.4) add("two over", 1 + .3 * quick, (L) => { if (go(L, a, -s, 15, [a, b]) === false) return false; return go(L, b, -s, 9.5, [b]); });
    if (wide) add("in tight", (.45 + .25 * cross + .15 * deep), (L) => go(L, a, s, 9.4));
    if (wide && slot) add("trade places", .8 + .2 * quick, (L) => { const x = L[a][0]; L[a] = [L[b][0] + s * .8, -1, s]; L[b] = [x, -1, s]; });
    if (men.length === 3 && !D.bunch && W(men[2]) > 5) add("bunch", .7 + .35 * quick, (L) => { L.bunch = s; [15.8, 13.8, 11.9].forEach((w, i) => (L[men[i]] = [__moMid + s * w, -1, s])); });
    if (S("H") === s && men.length > 1 && wide && a !== "H" && W("H") > 7.4 && men.length === 2) add("over and tight", .7, (L) => go(L, a, s, 9.4, [a, "H"]) !== false && go(L, "H", -s, W("H")));
    if (!L0.rb && !max && P.ck && D.H[1] > -3.5) {
      const out2 = (L, want) => { const x = __moSpot(L, s, want, []); if (x == null) return false; L.rb = [x, -1]; };
      add("back out", (.6 + .2 * quick) * ((D.rb || 1) * s > 0 ? 1.3 : .5), (L) => out2(L, wide ? 14 : 20));
      if (S("H") === s && men.length > 1 && W("H") > 7.4) add("back out, slot over", .5, (L) => { const x = L.H[0]; if (go(L, "H", -s, W("H")) === false) return false; L.rb = [x, -1]; });
    }
  }
  if (L0.rb) add("back in", D.base?.rbAt ? .8 : D.base ? 2.6 : 1.8, (L) => { L.rb = null; });
  if (D.base) add("home", .6, (L) => { Object.assign(L, __moCopy(D.base)); });
  out.push({ name: "return", w: .6, how: "return" });
  if (W("H") > 7.4 && !max && __moSwing(P).near > 1.05) out.push({ name: "orbit return", w: .3 + .1 * deep, how: "swing" });
  return out;
}
function __moNote(P, L) {
  const b = P.moD.base ?? P.moD, at = {}; for (const k of __moIds) if (L[k][0] !== b[k][0] || L[k][1] !== b[k][1]) at[k] = L[k];
  const rb = !L.rb === !b.rbAt && (!L.rb || L.rb[0] === b.rbAt[0]) ? undefined : L.rb ?? 0;
  return Object.keys(at).length || rb !== undefined ? { f: b.n, at, rb, bunch: L.bunch } : undefined;
}
// Picks one, sets the play up from there and works out how everybody gets there. Decided by the snap itself, so it is always the same.
function __moPick(cpu) {
  const G = $game, key = G.P.sn.seed + "|" + G.i; if (G.moKey !== key) { G.moKey = key; G.moN = -1; G.moR = null; } if (cpu) G.moN = (G.moN ?? -1) + 1;
  if (G.moUsedKey !== key) { G.moUsedKey = key; G.moUsed = []; }
  const run = typeof __rcOn === "function" && __rcOn() && __rcCall(), list = __moList(G.P, cpu).filter((x) => !cpu || x.name !== "home").map((x, i) => [Math.max(1e-6, __moLuck(G.P, G.moN + i * 3.1 + 1)) ** (1 / (x.w * (G.moUsed.includes(x.name) ? .15 : 1))), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  let tries = 0; if (G.moOnly) list.sort((a, b) => (b.name === G.moOnly) - (a.name === G.moOnly));
  for (const x of list) {
    if (!x.L) { const ids = ["H", "Z", "X", "Y"], again = G.moUsed.includes(x.name); G.moUsed.push(x.name); G.moK = x.name; if (x.how !== "swing") G.moR = __moClear(G.P, again ? ids[(ids.indexOf(G.moR) + 1) % 4] : G.moR ?? "H"); else G.moR = "H"; G.moM = [G.moR]; G.moA = x.how === "swing" ? __moSwing(G.P) : null; return x; }
    if (tries++ > 6) continue;
    const was = G.P, old = G.snaps[G.i], from = [...was.recs, was.rb, ...was.defs].map((e) => [e.p[0], e.p[1]]), phase = G.phase;
    G.phase = "pre"; const note = __moNote(was, x.L); let ok = __vs.across(note && typeof __rcKeep === "function" ? { ...note, ...__rcKeep(was, x) } : note, !!run), A = null; if (ok) { __moSame(was, G.P); A = __moPlan(G.P, from, x); const c = run && __rcCall(); if (A.near < 1.05 || run && (c?.id !== run.id || c.s !== run.s)) { __vs.across(old.mo, 1); ok = false; } } G.phase = phase; if (!ok) continue;
    for (const [e, p] of A.at) e.p = [p[0], p[1]];
    G.moA = A; G.moUsed.push(x.name); G.moK = x.name; G.moM = A.men.filter((m) => m.main).map((m) => m.id); G.moR = G.moM.find((k) => k !== "R") ?? null; return x;
  }
  G.moA = null; G.moM = ["H"]; return null;
}

// The man who was over the back out wide comes in with him.
function __moSame(was, P) {
  if (P.rbw && P.rbc && !P.rbc.moved) { P.rbc.moved = 1; __moApart(P.defs); P.rbc.p = [...P.rbc.pre]; }
  if (P.sn.mo?.rb || !was.rbw || !was.rbc || P.rbw || !P.defs.some((d) => /^[XHYZ]$/.test(d.role.m ?? ""))) return;
  const c = P.defs.find((d) => d.id === was.rbc.id); if (c && !c.role.m && c.lab !== "DL") P.rbc = c;
}

// ---- the way they run
function __moWay(pts) {   // rounded corners, and how far along each point is
  let p = pts; for (let n = 0; n < 3; n++) p = p.flatMap((q, i) => i === p.length - 1 ? [q] : i === 0 ? [q, [q[0] * .3 + p[1][0] * .7, q[1] * .3 + p[1][1] * .7]] : [[q[0] * .75 + p[i + 1][0] * .25, q[1] * .75 + p[i + 1][1] * .25], [q[0] * .25 + p[i + 1][0] * .75, q[1] * .25 + p[i + 1][1] * .75]]);
  let s = 0; return p.map((q, i) => [q[0], q[1], (s += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)]);
}
function __moAt(m, t) {   // builds up to speed, and slows down before his spot
  const L = m.way[m.way.length - 1][2], a = .34, u = Math.min(m.T, Math.max(0, t - m.t0)), v = L / (m.T - a), s = u < a ? v * u * u / (2 * a) : u > m.T - a ? L - v * (m.T - u) ** 2 / (2 * a) : v * (u - a / 2);
  let i = 1; while (i < m.way.length - 1 && m.way[i][2] < s) i++; const p = m.way[i - 1], q = m.way[i], k = q[2] > p[2] ? Math.min(1, (s - p[2]) / (q[2] - p[2])) : 1;
  m.s = s; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
}
// Depths behind the line that are clear of the quarterback and the back. The first ones are in front of him, the last one goes around.
function __moLanes(P, back) {
  const q = P.qb.p[1], stay = [q, ...(back ? [P.rb.p[1]] : [])], out = []; for (let y = -2.45, last = Math.min(...stay) - 1.6; y > -10.5 && !(out.length && out[out.length - 1] < last); y -= .15) if (stay.every((b) => Math.abs(b - y) >= 1.45) && (!out.length || out[out.length - 1] - y >= 1)) out.push(y);
  return out;
}
function __moRun(a, b, lane, how, P) {
  const dx = b[0] - a[0], s = Math.sign(dx) || 1, l = Math.abs(dx), mid = __moMid;
  if (how === "orbit" && (a[0] - mid) * (b[0] - mid) < 0) { const y = Math.min(P.qb.p[1], Math.abs(P.rb.p[0] - mid) < 9 ? P.rb.p[1] : 0) - 2; return __moWay([a, [a[0] + s * Math.min(3, l * .15), a[1] - 1.4], [mid - s * 5.5, y * .72], [mid - s * 2.2, y], [mid + s * 2.2, y], [mid + s * 5.5, y * .72], [b[0] - s * Math.min(3, l * .15), b[1] - 1.4], b]); }
  if (l < 2.2 && Math.abs(b[1] - a[1]) < 2) return __moWay([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - .3], b]);
  const k = Math.min(1.8, l * .3); return __moWay([a, [a[0] + s * k * .5, Math.max(lane, a[1] + (lane - a[1]) * .8)], [a[0] + s * k * 1.4, lane], [b[0] - s * k * 1.4, lane], [b[0] - s * k * .5, Math.max(lane, b[1] + (lane - b[1]) * .8)], b]);
}
// Same play, new spots: finds paths where nobody bumps into anybody.
function __moPlan(P, from, x) {
  const off = [...P.recs, P.rb], ids = [...P.recs.map((r) => r.id), "R"], at = new Map([...off, ...P.defs].map((e, i) => [e, from[i]])), men = [], stay = [P.qb, ...P.ol];
  off.forEach((e, i) => { const a = from[i], b = [e.p[0], e.p[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > .15) men.push({ e, id: ids[i], a, b, l, main: l > 1.6 }); else stay.push(e); });
  if (!men.some((m) => m.main)) men.forEach((m) => (m.main = true));
  const rb = !men.some((m) => m.e === P.rb), lanes = __moLanes(P, rb && Math.abs(P.rb.p[0] - __moMid) < 9), sp = __mo.speed, main = men.filter((m) => m.main).sort((a, b) => b.l - a.l);
  let best = null;
  for (let n = 0; n < 27; n++) {
    const dl = [0, .45, .9][Math.floor(n / 9)], o = n % 9;
    men.forEach((m) => {
      const i = main.indexOf(m), over = (m.a[0] - __moMid) * (m.b[0] - __moMid) < 0 || m.e === P.rb, j = i < 0 ? 0 : [o % 3, Math.floor(o / 3), (o + 1) % 3][Math.min(2, i)], how = x.how === "orbit" && over && i === 0 ? "orbit" : "";
      const lane = over ? lanes[Math.min(lanes.length - 1, j)] : [-2.5, -3.6, -4.6][j];
      m.way = __moRun(m.a, m.b, Math.min(lane, m.id === "R" && !over ? -4.4 : 0), how, P); m.t0 = i > 0 ? dl * i : 0;
      const L = m.way[m.way.length - 1][2]; m.T = L / (m.e === P.rb ? sp.rb : how ? sp.orbit : x.how === "jet" && i === 0 ? sp.jet : sp.walk) + .34; if (L < 3) m.T = Math.max(m.T, .8);
    });
    const T = Math.max(...men.map((m) => m.t0 + m.T)); let near = 9;
    for (let t = 0; t <= T; t += .06) { const p = men.map((m) => __moAt(m, t)); p.forEach((q, i) => { for (const e of stay) near = Math.min(near, Math.hypot(q[0] - e.p[0], q[1] - e.p[1])); for (let j = i + 1; j < p.length; j++) near = Math.min(near, Math.hypot(q[0] - p[j][0], q[1] - p[j][1])); }); }
    const cost = Math.max(0, 1.25 - near) * 10 + T * .25 + (o % 4 ? .1 : 0) + Math.max(0, ...men.map((m) => -4 - Math.min(...m.way.map((q) => q[1])))) * (x.how === "orbit" ? 0 : .25); if (!best || cost < best.cost) best = { cost, near, T, men: men.map((m) => ({ ...m })) };
    if (near >= 1.25 && n >= 9) break;
  }
  const late = __moTurns(best, stay, x.name);
  return { fresh: 1, sn: $game.snaps[$game.i], at, men: best.men, T: best.T, near: best.near, late, set: best.men.length > 1 && !late ? __mo.set : __mo.one, defs: __moDefs(P, at, best.men, best.T) };
}
// One after the other instead of together, where that costs little: small steps first, then the man who runs. Nobody else is moving then, so the ball may be snapped while he runs (msnap.mjs).
function __moTurns(best, stay, name) {
  const by = [...best.men].sort((a, b) => a.l - b.l), big = by.filter((m) => m.main).length, was = by.map((m) => [m.t0, m.T]); if (by.length < 2 || big > 1 && !/^(over and tight|back out, slot over)$/.test(name)) return 0;
  for (const men of big > 1 ? [by, [...by.slice(0, -2), by[by.length - 1], by[by.length - 2]]] : [by]) {
    const last = men[men.length - 1]; if (last.a[1] > -.55) continue; let t = 0; for (const m of men) { if (m.l < 1.6) m.T = Math.min(m.T, .75); m.t0 = t; t += m.T; }
    let near = 9; for (let u = 0; u <= t; u += .06) { const p = men.map((m) => __moAt(m, u)); p.forEach((q, i) => { for (const e of stay) near = Math.min(near, Math.hypot(q[0] - e.p[0], q[1] - e.p[1])); for (let j = i + 1; j < p.length; j++) near = Math.min(near, Math.hypot(q[0] - p[j][0], q[1] - p[j][1])); }); }
    if (near >= Math.min(1.2, best.near) && t <= 6.9) { best.T = t; best.near = near; return big > 1 ? .01 : last.t0; }
    by.forEach((m, i) => ([m.t0, m.T] = was[i]));
  }
  return 0;
}
// Behind the quarterback and back again.
function __moSwing(P) {
  const e = P.rec.H, a = [e.path[0][0], e.path[0][1]], s = __moIn(a[0]), q = P.qb.p, y = Math.min(q[1], Math.abs(P.rb.p[0] - q[0]) < 9 ? P.rb.p[1] : 0) - 2, x = q[0];
  const m = { e, id: "H", a, b: a, main: true, t0: 0, way: __moWay([a, [a[0] + s * 1.5, a[1] - 1.6], [x - s * 5, y * .8], [x - s * .5, y], [x + s * 1.4, y - .5], [x - s * .5, y - 1.3], [x - s * 5.5, y * .85 - .6], [a[0] + s * .6, a[1] - 2.6], a]) }; m.T = m.way[m.way.length - 1][2] / __mo.speed.orbit + .5;
  let near = 9; for (let t = 0; t <= m.T; t += .06) { const p = __moAt(m, t); for (const d of [...P.recs, P.rb, P.qb, ...P.ol]) if (d !== e) near = Math.min(near, Math.hypot(p[0] - d.p[0], p[1] - d.p[1])); }
  const at = new Map([...P.recs, P.rb, ...P.defs].map((d) => [d, [d.p[0], d.p[1]]])); return { fresh: 1, near, sn: $game.snaps[$game.i], at, men: [m], T: m.T, set: __mo.one, defs: __moDefs(P, at, [m], m.T), swing: 1 };
}
// Defenders: a man goes with his man, a step late. Linemen shift over when the front changes sides. Crossing the middle he runs behind the linebackers.
function __moDefs(P, at, men, T) {
  let deep = 0; const zone = !P.defs.some((d) => /^[XHYZ]$/.test(d.role.m ?? ""));
  return P.defs.filter((d) => d.lab !== "DL" || Math.hypot(at.get(d)[0] - d.pre[0], at.get(d)[1] - d.pre[1]) > .1).map((d) => {
    const a = at.get(d), b = [d.pre[0], d.pre[1]], m = men.find((m) => m.id === d.role.m || m.id === "R" && !zone && P.rbc === d && (P.rbw || Math.hypot(b[0] - a[0], b[1] - a[1]) > 2)), l = Math.abs(b[0] - a[0]), far = l > 7 || m && m.a === m.b;
    return { d, a, b, m, deep: far && m && a[1] < 9 ? (deep++ ? 1.9 : 0) + 7.4 : 0 };
  });
}
// How far he swings out behind the linebackers: all the way over the middle, not at all near where he starts and stops.
function __moBend(x, from, to) { const w = Math.min(1, Math.max(0, (11 - Math.abs(x - __moMid)) / 5), Math.abs(x - from) / 4, from === to ? 1 : Math.abs(x - to) / 4); return w * w * (3 - 2 * w); }
// Defenders have legs too: a top speed, and they go around each other. Whether in front or behind is decided once for each pair, so nobody dithers.
function __moDefGo(P, want) {
  const G = $game, sides = G.mt < .02 || !G.moSides ? (G.moSides = new Map()) : G.moSides;
  for (const [d, w, from] of want) {
    let y = w[1]; const ends = Math.min(1, Math.abs(w[0] - from[0]) / 1.6, Math.abs(w[0] - d.pre[0]) / 1.6 + (from === d.pre ? 1 : 0));
    if (ends > 0 && d.lab !== "DL") for (const c of P.defs) if (c !== d && c.lab !== "DL") {
      const dx = Math.abs(d.p[0] - c.p[0]), k = Math.min(1, Math.max(0, (4 - dx) / 2.2)); if (!k) continue;
      const key = d.id + c.id; if (!sides.has(key)) { const back = sides.get(c.id + d.id); sides.set(key, back ? -back : w[1] >= c.p[1] - .8 ? 1 : -1); }
      const s = sides.get(key), gap = s > 0 ? c.p[1] + 1.9 - y : y - (c.p[1] - 1.9); if (gap > 0) y += s * gap * k * ends;
    }
    y = Math.max(Math.min(1.9, w[1]), y); const l = Math.hypot(w[0] - d.p[0], y - d.p[1]), k = Math.min(1, 9.2 / 120 / (l || 1)); d.p = [d.p[0] + (w[0] - d.p[0]) * k, d.p[1] + (y - d.p[1]) * k];
  }
}
function __moDefAt(q, t, T, P) {
  const m = q.m, [a, b] = [q.a, q.b]; let u, x;
  if (m && m.a === m.b) { const p = __moAt(m, t - __mo.lag); x = a[0] + (p[0] - a[0] - (m.a[0] - a[0])) * .9; u = 0; }
  else { u = m ? (() => { const p = __moAt(m, t - __mo.lag); return Math.min(1, m.s / (m.way[m.way.length - 1][2] || 1)); })() : (() => { const w = Math.min(1, Math.max(0, (t - __mo.lag) / Math.max(.9, T - .2))); return w * w * (3 - 2 * w); })(); x = a[0] + (b[0] - a[0]) * u; }
  const y = a[1] + (b[1] - a[1]) * u; return [x, q.deep > y ? y + (q.deep - y) * __moBend(x, a[0], b[0]) : y];
}
// How far a man in zone slides over. Not into a blitzer, who stays where he is.
function __moSlide(P, d, dir) {
  const vs = $game.mode === "vs", s = d.lab === "LB" || vs && d.lab === "NB" ? 1.8 : d.lab === "CB" ? 0 : 1.2, x = (c) => (c.pre[0] - d.pre[0]) * dir;
  return vs && P.defs.some((c) => c.role.r && c.lab !== "DL" && x(c) > 0 && x(c) < s + 1.5 && Math.abs(c.pre[1] - d.pre[1]) < 1.6) ? 0 : s;
}
function __moStride(P, A, t) {
  for (const m of A.men) m.e.p = __moAt(m, t);
  const k = __moRead(P), big = A.men.find((m) => m.main && Math.abs(m.b[0] - m.a[0]) > 7), dir = A.swing ? __moIn(A.men[0].a[0]) : big ? Math.sign(big.b[0] - big.a[0]) : 0, bump = Math.min(1, Math.max(0, t - __mo.lag) * 1.4) * Math.min(1, Math.max(0, A.T - t) * 1.6);
  const want = [];
  for (const q of A.defs) {
    const d = q.d, w = __moDefAt(q, t, A.T, P);
    if (d === k.nb && k.blitz) w[1] -= Math.min(1.8, Math.max(0, w[1] - 1.6)) * bump;                                  // blitzing: creeps up
    else if (!k.man && !d.role.r) w[0] += dir * __moSlide(P, d, dir) * bump;   // zone: slides over, holds his spot
    want.push([d, w, q.a]);
  }
  __moDefGo(P, want);
  if (t < A.T + ($game.moQ?.key === __moKey() && A.set < 1 ? .05 : A.set) || t < A.T + 1.5 && A.defs.some((q) => Math.hypot(q.d.p[0] - q.b[0], q.d.p[1] - q.b[1]) > .05)) return;
  for (const m of A.men) m.e.p = [m.b[0], m.b[1]]; for (const q of A.defs) q.d.p = [q.b[0], q.b[1]];
  __moDone(P, k);
}

// ---- what it tells you
// Whose turn it is when one man goes across and back: the slot first, then the men outside him, then the slot again.
function __moNext() {
  const G = $game, P = G.P, key = P.sn.seed + "|" + G.i; if (G.moKey !== key) { G.moKey = key; G.moN = -1; G.moR = null; }
  // The next man after the last one, so an audible or a protection change in between never skips or repeats anybody.
  const ids = ["H", "Z", "X", "Y"], at = ids.indexOf(G.moR); G.moN++; G.moM = null; G.moA = null;
  G.moR = [1, 2, 3, 4].map((k) => ids[(at + k) % 4]).find((id) => P.rec[id] && !P.rec[id].blk) ?? "H";
}
function __moWho(P) { return P === $game.P && $game.moR && P.rec[$game.moR] ? $game.moR : "H"; }
function __moName(P, id) { const l = P.lab?.[id]; return id === "R" ? "running back" : id !== "H" ? (/^TE/.test(l ?? "") ? "tight end" : "outside receiver") : !l || /slot/i.test(l) ? "slot" : l === "TE2" ? "second tight end" : l; }
// What the defense is really in. Man: somebody (or a hole left by a blitz) for each receiver. Zone: spots.
function __moRead(P) {
  const ids = P === $game.P && $game.moM?.length ? $game.moM : [__moWho(P)], man = P.defs.some((d) => /^[XHYZ]$/.test(d.role.m ?? "")), one = (id) => id === "R" ? P.rb : P.rec[id];
  const ons = ids.map((id) => [id === "R" ? (man && typeof __mvBack === "function" && __mvBack(P) && (P.rbw || !P.sn.mo?.rb) ? P.rbc : null) : P.defs.find((d) => d.role.m === id) ?? null, one(id), id]).filter((x) => x[0]);
  const id = ids.includes("H") ? "H" : ids[0], from = (P === $game.P && $game.phase === "motion" && $game.moA?.at.get(one(id))) || (id === "H" && P.moD?.base ? [P.sn.mir ? 53.3 - P.moD.base.H[0] : P.moD.base.H[0], -1] : id === "R" ? P.rb.p : one(id).path[0]);
  const nb = (id === "H" && P.defs.find((d) => d.id === "NB" && d.lab !== "DL")) || P.defs.filter((d) => d.lab !== "DL").sort((a, b) => Math.hypot(a.pre[0] - from[0], a.pre[1] - from[1]) - Math.hypot(b.pre[0] - from[0], b.pre[1] - from[1]))[0] || null;
  const open = !ons.some((x) => x[2] === id) && id !== "R", on = ons[0]?.[0] ?? null;
  return { man, on, ons: ons.map((x) => [x[0], x[1]]), nb: open || !on ? nb : on, blitz: open && !!nb?.role.r && (id === "H" || Math.abs(nb.pre[0] - from[0]) < 4.5), free: open && man ? one(id) : null, ids, men: ids.map(one), slot: __moName(P, id) };
}
// The answer, once this snap's motion has been run.
function __moKnown(P) { const G = $game; return P && G.mo && G.mo === G.snaps?.[G.i] && G.motionUsed && G.phase !== "motion" ? __moRead(P) : null; }
function __moIn(x) { return Math.sign(26.65 - x) || 1; }
function __moNoTag(list) { if (typeof __rcTags === "function") list = __rcTags(list); const A = $game.phase === "motion" ? __moAll($game.P) : null; return A?.fresh && $game.mt < A.T ? list.filter((x) => !A.men.some((m) => m.main && m.id === x.id)) : list; }
function __moCpuBall() { return $game.mode === "vs" && typeof __vs !== "undefined" && __vs.v?.poss === "cpu"; }
function __moAll(P) { const A = $game.moA; return A && P === $game.P && A.sn === $game.snaps?.[$game.i] ? A : null; }
function __moChip(t) { return (t || "").replace(/^(?:Man|Zone)(?:,(?: nickel)? blitz)?(?:\. |$)/, ""); }   // without the last answer
function __moKey() { return $game.P.sn.seed + "|" + $game.i; }   // which snap this is
function __moDone(P, k) {
  const G = $game, q = G.moQ?.key === __moKey() ? G.moQ : null; G.moQ = null; if (G.moA) G.moA.fresh = 0; G.phase = "pre"; if (__moCpuBall()) return void $draw();
  G.mo = G.snaps[G.i]; if (q) G.chip = q.chip;
  const key = P.sn.seed + "|" + G.i; if (k.blitz && k.nb?.id === "NB") G.moHot = key;   // once seen it stays in the note
  G.chip = (k.man ? "Man" : "Zone") + (G.moHot === key ? ", nickel blitz" : k.blitz ? ", blitz" : "") + (__moChip(G.chip) ? ". " + __moChip(G.chip) : ""); if (q) q.fn(); $draw();
}
// Pressed while they are moving: it waits until everybody is set. A second press takes the place of the first.
function __moMay() { const G = $game, v = typeof __vs === "undefined" ? null : __vs.v; return G.mode === "vs" && G.screen === "game" && G.phase === "motion" && v?.poss === "you" && ["play", "go4"].includes(v.stage); }
function __moWait(fn, what) {
  const G = $game; if (!__moMay() || G.P.ruCall) return false; const q = G.moQ?.key === __moKey() ? G.moQ : null, turn = q?.turn && what !== "Flip" ? q.turn : null;   // a flip comes first, then whatever was pressed after it
  const snap = what === "Snap" && !turn && typeof __msTry === "function", now = snap ? __msTry(fn, __msKind()) : ""; if (now === 1) return true;   // snapped while he runs (msnap.mjs)
  G.moQ = { fn: turn ? () => { turn(); fn(); } : fn, turn: turn ?? (what === "Flip" ? fn : null), key: __moKey(), chip: q ? q.chip : G.chip, snap }; G.chip = snap ? __msWhy("Snap", now) : what + " when set"; $draw(); return true;
}
// The computer's own motion: chosen right after its play, so its passer reads the line-up he ends up with. It runs just before the snap.
function __moCpu(luck) { const G = $game; if (luck > __mo.cpu || G.phase !== "pre") return 0; G.moQ = null; G.moOnly = null; const x = __moPick(1); if (!x || !G.moA) { G.moA = null; G.moM = null; return 0; } $draw(); return 1; }
function __moCpuGo() { const G = $game; if (G.phase === "pre" && __moAll(G.P)?.fresh) { G.phase = "motion"; G.mt = 0; $draw(); } }
// Across and back: how far he goes, and somebody whose way is clear.
function __moFar(P, x0) { const w = Math.abs(x0 - 26.65), vs = $game.mode === "vs"; return Math.min(vs ? 10 : __mo.max, P.qb.p[1] > -4.3 ? Math.max(3, w - 2.4) : 99, Math.max(__mo.min, w + 3.5)); }
function __moClear(P, id) {
  const near = (k) => { const r = P.rec[k]; if (!r || r.blk) return -1; const [x, y] = r.path[0], far = __moFar(P, x); let n = 9; for (let o = 0; o <= 1; o += .04) for (const e of [...P.recs, P.rb, P.qb, ...P.ol]) if (e !== r) n = Math.min(n, Math.hypot(x + __moIn(x) * far * o - e.p[0], y - (y + 3) * Math.min(1, o * 3) - e.p[1])); return n; };
  const all = [id, ...["H", "Z", "X", "Y"].filter((k) => k !== id)]; return all.find((k) => near(k) > 1.15) ?? all.sort((a, b) => near(b) - near(a))[0];
}
function __moShare(t) {
  const e = (k) => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
  return e(t / __mo.out) - e((t - __mo.out - __mo.hold) / __mo.back);
}
function __moStep(P) {
  if (P.ruCall && !__moAll(P)?.fresh && typeof __ruJet === "function") return __ruJet(P);   // a jet sweep (runbook.mjs)
  if (typeof __ruSoon === "function" && __ruSet?.P === P) { $game.mt = 0; return; }   // players still walking to their spots after an audible
  if ($game.mt < .0125 && $game.mode === "vs" && typeof __vs !== "undefined" && __vs.across && !__moAll(P)?.fresh) { __moPick(); P = $game.P; }   // the first step
  const all = __moAll(P); if (all && all.fresh) return __moStride(P, all, $game.mt);
  const G = $game, t = G.mt, r = P.rec[__moWho(P)], x0 = r.path[0][0], y0 = r.path[0][1], dir = __moIn(x0), far = __moFar(P, x0);
  const z = G.mode === "vs" ? 1.2 : 1, o = __moShare(t / z), late = __moShare((t - __mo.lag) / z), k = __moRead(P);   // nobody runs faster than about 9 yards a second
  r.p = [x0 + dir * far * o, y0 - (G.mode === "vs" ? y0 + 3 : 1.6) * Math.min(1, o * 3)];
  const want = [];
  for (const d of P.defs) {
    if (d.lab === "DL") continue;
    const [x, y] = d.pre, w = x + (x0 + dir * far - x) * late;
    if (d === k.on) want.push([d, [w, y < 7 && G.mode === "vs" ? y + (7.4 - y) * __moBend(w, x, x) : y], d.pre]);          // his man: goes with him, behind the linebackers
    else if (d === k.nb && k.blitz) d.p = [x + dir * .6 * late, y - Math.min(1.8, Math.max(0, y - 1.6)) * late];   // blitzing: creeps up
    else if (!k.man && !d.role.r) d.p = [x + dir * __moSlide(P, d, dir) * late, y];   // zone: slides over, holds his spot
  }
  if (G.mode === "vs") __moDefGo(P, want); else for (const [d, w] of want) d.p = w;
  const end = (__mo.out + __mo.hold + __mo.back) * z + __mo.lag;
  if (t >= end && (G.mode !== "vs" || t > end + 1 || !want.some(([d]) => Math.hypot(d.p[0] - d.pre[0], d.p[1] - d.pre[1]) > .1))) {   // everybody is back first
    P.defs.forEach((d) => (d.p = [d.pre[0], d.pre[1]])); r.p = [x0, y0];
    __moDone(P, k);
  }
}
if (typeof window !== "undefined") window.addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !__moMay() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
  const k = e.key.toLowerCase(), G = $game, eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if ((k === " " || k === "enter") && !e.target?.closest?.("button,summary,a")) { eat(); $hike(); }
  else if (k === "h" && typeof __rcToggle === "function") { eat(); __rcToggle(); }
  else if (k === "q" && typeof __ruAudible === "function") { eat(); __moWait(__ruAudible, "Audible"); }
  else if (k === "p") { eat(); if (typeof __ruProt === "function") __ruProt(); else if (G.prot === "max" || G.P.look !== "empty") __moWait(() => $prot(G.prot === "max" ? "base" : "max"), "Protection"); }
}, true);

// ---- on the field
const __moCol = { man: "#ffd400", zone: "#7fe3ff", hot: "#ff5a4e" };
function __moShow(P) {
  const G = $game;
  if (!P || !["motion", "pre"].includes(G.phase) || P.ruCall || __moCpuBall()) return null;
  if (G.phase === "motion") return G.mt > .45 + (__moAll(P)?.late ?? 0) ? __moRead(P) : null;   // give your eyes a moment first
  return __moKnown(P);
}
function __moSpots(P) { return P.defs.filter((d) => d.lab !== "DL" && !d.role.r && d.lab !== "CB" && d.pre[1] < 9.5); }
function __moGround(P) {
  const k = __moShow(P), C = $ctx; if (!k) return;
  const line = (a, b, col, w, dash) => { const p = $proj(a[0], a[1]), q = $proj(b[0], b[1]); if (p[3] < 1 || q[3] < 1) return; C.setLineDash(dash || []); C.strokeStyle = col; C.lineWidth = w; C.beginPath(); C.moveTo(p[0], p[1]); C.lineTo(q[0], q[1]); C.stroke(); };
  const ring = (d, yd, col, fill) => { const p = $proj(d[0], d[1]), e = $proj(d[0] + yd, d[1]), f = $proj(d[0], d[1] + yd); if (p[3] < 1) return; C.setLineDash([]); C.beginPath(); C.ellipse(p[0], p[1], Math.abs(e[0] - p[0]), Math.abs(f[1] - p[1]), 0, 0, 7); if (fill) { C.fillStyle = fill; C.fill(); } C.strokeStyle = col; C.lineWidth = 2; C.stroke(); };
  C.save();
  const A = $game.phase === "motion" ? __moAll(P) : null, dots = "rgba(255,255,255,.75)";
  for (const e of k.men) {   // the way he ran
    const way = A?.men.find((m) => m.e === e)?.way; if (way) for (let i = 2; i < way.length && Math.hypot(way[i][0] - way[0][0], way[i][1] - way[0][1]) < 60; i += 2) { if (way[i][2] > A.men.find((m) => m.e === e).s) break; line(way[i - 2], way[i], dots, 2, [3, 6]); }
    else if ($game.phase === "motion") line(e.path[0], e.p, dots, 2, [3, 6]);
  }
  for (const [d, e] of k.ons) { line(d.p, e.p, __moCol.man, 3); ring(d.p, 1.1, __moCol.man); ring(e.p, 1.1, __moCol.man); }
  if (!k.man) __moSpots(P).forEach((d) => ring(d.p, 2.1, "rgba(127,227,255,.85)", "rgba(127,227,255,.2)"));
  if (k.blitz) { ring(k.nb.p, 1.1, __moCol.hot); line(k.nb.p, [k.nb.p[0] + (P.qb.p[0] - k.nb.p[0]) * .3, k.nb.p[1] + (P.qb.p[1] - k.nb.p[1]) * .3], __moCol.hot, 3); if (k.free) ring(k.free.p, 1.1, __moCol.man); }
  C.restore();
}
function __moTags() {
  if (typeof __rcBanner === "function") __rcBanner();
  const P = $game.P, k = __moShow(P), C = $ctx; if (!k) return;
  const tag = (d, text, col) => {
    const p = $proj(d.p[0], d.p[1]); if (p[3] < 1) return;
    const u = __rbPx(p[2]) / $dpr, y = p[1] - 27 * u - 9;
    C.save(); C.setLineDash([]); C.font = '800 12px "Rethink Sans",sans-serif'; C.textAlign = "center"; C.textBaseline = "middle";
    const w = C.measureText(text).width + 12, W = C.canvas.width / $dpr, x = Math.min(W - w / 2 - 3, Math.max(w / 2 + 3, p[0]));
    C.fillStyle = "rgba(10,20,15,.88)"; C.fillRect(x - w / 2, y - 9, w, 18); C.fillStyle = col; C.fillRect(x - w / 2, y + 7, w, 2); C.fillStyle = "#fff"; C.fillText(text, x, y - .5); C.restore();
  };
  for (const [d] of k.ons) tag(d, "Follows him", __moCol.man);
  if (k.blitz) tag(k.nb, "Blitzing", __moCol.hot);
  else if (!k.man && k.nb) tag(k.nb, "Stays put", __moCol.zone);
}

// ---- beside the field
function __moWords(k) {
  const inside = $game.moK === "back in";
  const who = (d) => ({ CB: "corner", S: "safety", LB: "linebacker" }[d?.lab] ?? "nickel back"), n = k.ids.length, men = n > 1 ? `${n === 2 ? "two" : "three"} men` : k.slot;
  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]), names = k.ons.map((x) => who(x[0])), back = k.ids.length === 1 && k.ids[0] === "R", part = n > 1 && k.ons.length === 1;
  if (k.man && k.blitz) return ["hot", "Man coverage, and a blitz", n > 1 && names.length ? `Their ${list(names)} went along, but nobody went with your ${k.slot}. The man over him is rushing you instead.` : `Nobody went with your ${k.slot}. The man over him is rushing you instead.`, "Your " + k.slot + " has nobody on him. Look there first and throw it early."];
  if (k.man) return ["man", "Man coverage", !names.length ? `Nobody went with your ${men}, but each of the others has his own man.` : `Their ${list(names)} ${inside ? "came back in " : names.length === 1 ? ($game.mode === "vs" ? "went" : "ran") + " the whole way " : "went "}with your ${part ? "men" : men}.`, back && !inside && k.on?.lab === "LB" ? "Each receiver has his own defender, and a linebacker is out wide now. That leaves more room in the middle." : "Each receiver has his own defender. Find the one who shakes his man: sharp cuts and crossing routes do it best." + ($game.mode === "vs" ? " Or run: their backs are turned." : "")];
  if (k.blitz) return ["hot", "Zone coverage, and a blitz", `Nobody went with your ${men}, and the man over your ${k.slot} is rushing you.`, "You have less time. Look for whoever comes open early."];
  return ["zone", "Zone coverage", `Nobody went with your ${men}. ${n > 1 || back ? "They" : "They slid over and"} held their spots.`, "Defenders guard areas, not men. Throw into the gaps between them."];
}
function __moStays(P, k) {
  const m = P.sn.mo, n = $game.moK; if (!$game.moA || $game.moA.swing) return "";
  const block = typeof __rcStay === "function" && __rcStay(P, k.slot); if (block) return block; if (typeof __rcOn === "function" && __rcOn()) return "";
  if (n === "back in") return " He is next to you again, so you can hand off."; if (n === "home") return " They are back where they started.";
  if ((n === "jet" || n === "orbit") && !(typeof __rcOn === "function" && __rcOn())) return ` This is still a pass: he does not get the ball.`;
  if (!m) return ""; const R = k.ids.includes("R") && m.rb;
  return (k.ids.length === 1 ? R ? " He is a receiver now." : ` Your ${k.slot} runs his route from there now.` : " They run their routes from there now.") + (R ? " Only the five linemen block." : "");
}
function __moCard(J) {
  const k = $game.phase === "pre" && !__moCpuBall() ? __moKnown($game.P) : null; if (!k) return null;
  const [c, a, b, d] = __moWords(k);
  return J.jsxs("div", { className: "mo-card mo-" + c, role: "status", children: [J.jsx("b", { children: a }), J.jsx("p", { children: b + __moStays($game.P, k) }), typeof __rcOn === "function" && __rcOn() ? null : J.jsx("p", { className: "do", children: d })] });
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
}
