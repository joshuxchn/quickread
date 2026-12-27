// Play action in Player vs Computer: fake the handoff, then throw. Goes on after grades.mjs, and after stars.mjs if that is on. Written up in PLAYS.md.
// The play is built twice, with and without the fake, and played ahead both times. What the fake really opened goes into the odds, the best read and the grade.
export const fake = {
  mesh: .4, pull: .7, ready: 1.04,           // seconds: ball in the back's belly, pulled out, feet set again and free to throw
  out: 1.5,                                   // the back is through the line and can catch a short throw
  slow: 0,                                    // receivers start easier, as on a run, so every route opens this much later
  line: [.2, .9], blitz: { rookie: .2, other: .12 },                 // more time in the pocket when their front four buy the run, less when they do not; and this share less against a blitz: the line went forward and the back is not there to block him
  bite: 4, side: .45, back: .7,                 // yards a middle linebacker steps up on a normal first down; how much of it he also goes sideways, with the back; and his speed running back while he looks for the ball
  job: { back: 1.1, hook: 1, edge: .8, corner: .4, manLB: .6, manS: .5, slot: .15, tampa: .8, box: .5, deep: .4 },   // share of that, by what a man has to do
  read: { LB: .2, S: .26, CB: .3 }, turn: .5, // seconds before he sees "run", and before he believes the ball came out
  down: { short: 1.2, normal: 1, long: .75, third: [1.1, .7, .4, .1] },   // first and second down with 3 or less, up to 10, more; third and fourth with up to 2, 4, 6, more
  star: { back: 1.15, lb: .65, two: 0 },     // with star players: your star back sells it better, a star linebacker bites less, and the second man on your star receiver never does
  often: [.25, .6],                           // faking this much more often than you run is free; past that they bite less and less
  late: .2, runs: [.92, .3],                  // far behind late; no runs lately, and how much more they step up if you have run a lot
  deepLook: { two: .9, one: 1.05, blitz: 1.1 }, level: { rookie: 1.1, pro: 1, allpro: .9, mac: .65 }, yours: { rookie: .7, pro: .75, allpro: .9, mac: 1 },
  cpu: { early: .25, long: .1, short: .2 },  // how often the computer fakes: early downs, second and long, third and short
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addFake(js) {
  if (!js.includes("function __mvLive(") || !js.includes("function __ruButtons(") || !js.includes("function __grFine(")) throw new Error("fake: add movement, handoffs and grades first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`fake: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m; };
  // The other add-ons' own code: plain text, must be there exactly once.
  const swap = (what, a, b) => { if (js.split(a).length !== 2) throw new Error(`fake: "${what}" not found`); js = js.replace(a, () => b); };
  const H = find("state", `const (${N})=\\{screen:"home",mode:"daily"`)[1], h = esc(H);

  // ---- building the play
  const build = edit("build", `function (${N})\\(e,t="base"\\)\\{(?=if\\(e\\.wx&&)`, (m) => `${m[0]}if(e.pa&&!__paBusy)return __paBuild(e,t);`)[1];
  const x = find("worth of a throw", `(${N})=\\((${N}),(${N})\\)=>\\{${N}\\(\\2,\\3\\),${N}&&\\(\\2\\.V=\\2\\.conv\\+`)[1];
  edit("built play", `return(?: __stDone\\()?\\{(?=ok:${N},prot:${N}\\?"max":"base")`, (m) => `${m[0]}...(e.pa?{paX:${x}}:{}),`);
  const prot = find("protection", `function (${N})\\(e\\)\\{if\\(${h}\\.phase!=="pre"\\|\\|${h}\\.prot===e`)[1];
  // ---- one step of the play
  const step = find("step", `function (${N})\\(e,t,n\\)\\{n\\|\\|\\(e\\.qb\\.p=`)[1];
  edit("quarterback", `(n\\|\\|\\(e\\.qb\\.p=\\[${N},)(-5-1\\.6\\*${N}\\(t/\\.45\\))`, (m) => `${m[1]}e.pa?__paY(e,t):${m[2]}`);
  edit("line", `(e\\.ol\\.forEach\\((${N})=>\\2\\.p=\\[\\2\\.x0,)(-1-[^\\]]*)\\]\\)(?=,e\\.rb\\.p)`, (m) => `${m[1]}e.pa?__paLine(${m[3]},t):${m[3]}])`);
  edit("back", `e\\.rb\\.p=e\\.ck\\?`, () => `e.rb.p=e.pa&&!e.ck?__paBack(e,t):e.ck?`);
  edit("defenders", `e\\.claim=\\{\\},(e\\.defs\\.forEach\\((${N})=>(${N})\\(\\2,t,e\\)\\))`, (m) => `e.claim={},e.pa&&__paSwap(e,1),${m[1]},e.pa&&__paSwap(e,0)`);
  const move = edit("defender", `function (${N})\\(e,t,n\\)\\{const s=e\\.p,r=e\\.lp;(?=if\\((?:__stDouble\\(e,t,n\\)\\|\\|)?__mvLive)`, (m) => `${m[0]}if(n.pa&&__paDef(e,t,n))return void(e.lp=s);`)[1];
  edit("back's label", `(${N})\\.ck&&${h}\\.t>=\\1\\.ck\\.t0(?=\\))`, (m) => `${m[1]}.ck&&${H}.t>=(${m[1]}.pa?__pa.out-.15:${m[1]}.ck.t0)`);
  // ---- nothing leaves his hand before the fake is over; it waits instead
  edit("easy throw", `function ${N}\\(\\)\\{(?=if\\(!${N}\\(\\)\\)return;const e=${h}\\.P,t=e\\.ck,n=${h}\\.t)`, (m) => `${m[0]}if(__paHold({dump:1}))return;`);
  swap("wind-up", "if(P.hitch)return true;", "if(P.hitch)return true;if(__paHold({i,type,auto}))return true;");
  edit("clock", `__hitchTick\\(t\\);`, (m) => `__paTick(t);${m[0]}`);
  // With stars on, this line also carries the star quarterback's quicker arm.
  edit("release", `const at = (G\\.t \\+ \\()?Math\\.max\\(\\.3, run < \\.3 \\? a\\.t \\+ w : 0, k \\? G\\.t \\+([^\\n]*;)`, (m) => `const now = P.pa ? Math.max(G.t, __pa.ready) : G.t, at = ${m[1] ? "now + (" : ""}Math.max(P.pa ? __pa.ready : .3, run < .3 ? (P.pa ? Math.max(a.t, __pa.ready - .2) : a.t) + w : 0, k ? now +${m[1] ? m[2].replace("- G.t) * __stArm", "- now) * __stArm") : m[2]}`);
  swap("hop", "if (k) P.hop = [G.t, at];", "if (k) P.hop = [now, at];");
  swap("wait", "P.hitch = { sl: 1, i: 0, k, type, t0: G.t, t1: 1e9, w: at - G.t,", "P.hitch = { sl: 1, i: 0, k, type, t0: now, t1: 1e9, w: Math.max(.01, at - now),");
  swap("feet", "if (live && !P.hitch && t > (P.sn.bf ? .3 : .1) &&", "if (live && !P.hitch && t > (P.pa ? __pa.ready : P.sn.bf ? .3 : .1) &&");
  swap("pocket", "return [26.65, -5 - 1.6 * (1 - (1 - Math.min(1, t / .45)) ** 3) + (P.hitchY || 0)];", "return [26.65, __paY(P, t) + (P.hitchY || 0)];");
  swap("hitch step", `-5-1.6*(1-(1-Math.min(1,${H}.t/.45))**3)+P.hitchY`, `__paY(P,${H}.t)+P.hitchY`);
  swap("eyes", "const k = P.lk ??= { q: [], x: 26.65, w: 0 };", "if (P.pa && t < __pa.pull) to = null; const k = P.lk ??= { q: [], x: 26.65, w: 0 };");
  // ---- buttons, audibles, motion, words, the computer
  swap("button", `children: ["Run ", kbd("H")] }),`, `children: ["Run ", kbd("H")] }), __paButton(J, kbd),`);
  swap("handoff", "G.P.ru = __ruPlan(", "G.snaps[G.i].pa = undefined; G.P.pa = null; G.P.ru = __ruPlan(");
  edit("key list", `\\[\\["H"\\],"Run the ball"\\],`, (m) => `${m[0]}[["G"],"Play fake on or off"],`);
  swap("other plays", "G.flags([{ ...sn, ck: k }], 1e3)", "G.flags([{ ...sn, pa: undefined, ck: k }], 1e3)");
  swap("audible", "h.snaps[h.i] = x.sn; h.prot", "__paKeep(old, x.sn); h.snaps[h.i] = x.sn; h.prot");
  swap("across", "sn = G.flags([{ ...old, mo: old.mo ? 0 : 1 }], 1e3)[0];", "sn = G.flags([{ ...old, pa: undefined, mo: old.mo ? 0 : 1 }], 1e3)[0];");
  swap("across play", "h.chip; h.snaps[h.i] = sn; h.prot", "h.chip; __paKeep(old, sn); h.snaps[h.i] = sn; h.prot");
  swap("computer", "const sn = b.sn ?? b.any;\n", "const sn = b.sn ?? b.any; __paCpu(sn);\n");
  swap("last play", "let used = 6, over = false; v.msg = \"\";", "if (p === \"you\") v.fakes = [...(v.fakes ?? []), P.pa ? 1 : 0].slice(-6); if (P.pa) v.lastPlay += ` ${__paSay(P, e, p === \"cpu\")}`; let used = 6, over = false; v.msg = \"\";");

  const code = `\nlet __paBusy=0;const __pn={get build(){return ${build}},get step(){return ${step}},get move(){return ${move}},get prot(){return ${prot}}};\nconst __pa=${JSON.stringify(fake)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(build|step|move|prot)\b/g, "__pn.$1").replace(/\$clock\b/g, "__pg.clock").replace(/\$(game|draw|say|pass|dump|who)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
const __paLim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), __paEase = (u) => { u = __paLim(u); return u * u * (3 - 2 * u); };

// ---- how much they believe it: 1 is a normal first down
function __paNew(sn, cpu) {
  const c = __pa, s = sn.sit, v = __vs.v, d = c.down, level = v?.level ?? "pro", three = s.down >= 3;
  let k = three ? d.third[s.togo <= 2 ? 0 : s.togo <= 4 ? 1 : s.togo <= 6 ? 2 : 3] : s.togo <= 3 ? d.short : s.togo <= 10 ? d.normal : d.long, why = three && s.togo > 4 ? "long" : "";
  if (s.q >= 4 && s.sd < 0 && (s.hs <= 75 || s.sd <= -9 && s.hs <= 180)) { k *= c.late; why = "late"; }
  const runs = cpu ? [] : (v?.runs ?? []).slice(-6), share = runs.reduce((a, b) => a + b, 0) / Math.max(4, runs.length);
  k *= cpu ? 1 : c.runs[0] + c.runs[1] * Math.min(1, share / .5);
  const fk = cpu ? [] : (v?.fakes ?? []).slice(-6); if (fk.length) k *= 1 - c.often[1] * Math.max(0, (fk.reduce((a, b) => a + b, 0) - runs.reduce((a, b) => a + b, 0)) / Math.max(4, fk.length) - c.often[0]);
  k *= sn.cov === "c0" || sn.pz === "show" || sn.pz === "late" ? c.deepLook.blitz : ["c2", "c2m", "c4"].includes(sn.cov) ? c.deepLook.two : c.deepLook.one;
  if (sn.st?.o?.k === "rb") k *= c.star.back;
  return { k: k * ((cpu ? c.yours : c.level)[level] ?? 1), why, mac: !cpu && level === "mac" ? 1 : 0, memo: {} };
}
function __paKeep(was, sn) { sn.pa = was.pa ? __paNew(sn) : undefined; }
function __paCpu(sn) {
  const c = __pa.cpu, s = sn.sit, p = s.q >= 4 && s.sd < 0 && s.hs <= 120 ? 0 : s.down <= 2 ? (s.togo <= 10 ? c.early : c.long) : s.togo <= 2 ? c.short : 0;
  if (sn.fm !== "empty" && Math.random() < p) sn.pa = __paNew(sn, 1);
}

// ---- where the quarterback, the back and the line are
function __paY(P, t) {
  if (!P.pa) return -5 - 1.6 * (1 - (1 - Math.min(1, t / .45)) ** 3);
  return -5 - .15 * __paEase(t / .3) - 1.45 * __paEase((t - __pa.pull - .02) / (__pa.ready - __pa.pull));
}
// They fire out low for a beat, then drop back and pass block.
function __paLine(y, t) { const out = -1 + .6 * __paEase(t / .3), w = __paEase((t - .6) / .6); return out + (y - out) * w; }
// The back: across the quarterback, slow through the fake, hard into the line, then he blocks or slips out late.
function __paPath(P) {
  const c = __pa, m = 26.65, a = P.rb.p0, S = Math.sign(a[0] - m) || 1;
  const k = [[0, a[0], a[1]], [.07, a[0], a[1]], [c.mesh, m + S * .95, -4.5], [c.pull, m - S * .2, -3.75], [1.02, m - S * .95, -2.1]];
  if (P.ck) k.push([1.3, m - S * 1.35, -.2], [1.65, m - S * 2.6, 1.3], [2.2, m - S * 5.6, 2.3], [2.8, m - S * 9, 2.9], [3.3, m - S * 11.4, 3.1], [3.8, m - S * 12.4, 3.2], [9, m - S * 12.4, 3.2]);
  else k.push([1.3, m - S * 1.15, -1.8], [1.6, m - S * 1.1, -2.1], [9, m - S * 1.1, -2.3]);
  return k;
}
function __paAt(k, t) {
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], u = __paLim((t - a[0]) / h), v = (j, n) => j <= 0 || j >= k.length - 1 ? 0 : (k[j + 1][n] - k[j - 1][n]) / (k[j + 1][0] - k[j - 1][0]);
  return [1, 2].map((n) => { const p = v(i, n) * h, q = v(i + 1, n) * h, d = b[n] - a[n], e = (w) => Math.sign(w) === Math.sign(d) ? Math.sign(d) * Math.min(Math.abs(w), 2.6 * Math.abs(d)) : 0; const x = u * u, y = x * u; return a[n] * (2 * y - 3 * x + 1) + e(p) * (y - 2 * x + u) + b[n] * (3 * x - 2 * y) + e(q) * (y - x); });
}
function __paBack(P, t) { return __paAt(P.pa.path, t); }

// ---- the defense
// Who steps up, how far and until when. It depends on his job: nobody in a hook zone can ignore a run.
function __paJobs(P) {
  const c = __pa, S = Math.sign(P.rb.p0[0] - 26.65) || 1, back = __mvBack(P), lv = __mvLevel(), slow = __mvCpu() ? __mv.yours.react[lv] ?? 1.2 : __mv.level[lv] ?? 1;
  let r = (P.sn.seed || 1) % 2147483646 + 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd();
  for (const d of P.defs) {
    d.bite = null; const f = .85 + .3 * rnd(); if (d.lab === "DL" || d.role.r) continue;
    const z = d.role.z, lb = d.lab === "LB", cb = d.lab === "CB", low = d.pre[1] < 9, j = c.job;
    const w = d === back ? j.back : d.role.m ? (lb ? j.manLB : cb ? 0 : d.id === "NB" ? j.slot : low ? j.manS : 0) : !z ? 0 : z[1] > 14 ? (cb ? 0 : lb ? j.tampa : low ? j.box : j.deep) : lb ? j.hook : cb ? j.corner : j.edge;
    const q = P.pa.k * w * (d.star === "lb" ? c.star.lb : d === P.two ? c.star.two : 1); if (q < .15) continue;   // he does not believe it at all and just plays the pass
    // A man already up at the line cannot step up. He stays there instead of dropping, so he is late getting back all the same.
    const y = c.bite * q * f, up = Math.max(0, Math.min(y, d.pre[1] - 1.3)), t0 = c.read[d.lab] ?? c.read.S;
    d.bite = { y, t0, t1: t0 + (c.pull + c.turn * slow - t0) * Math.min(1, .1 + 1.1 * q), to: [d.pre[0] - S * Math.min(1.4, y * c.side), d.pre[1] - up] };
  }
}
// He reads run, comes up, sees the ball come out, then has to stop, turn and run back at his own pace.
function __paDef(e, t, P) {
  const b = e.bite; if (!b || e.paIn || e.shad || e.pl) return 0;
  const lab = __mvLab(e), top = __mv.def.top[lab], a = __mv.def.a[lab], p = [e.p[0], e.p[1]], lp = e.lp, v = lp ? [(p[0] - lp[0]) / __mvK, (p[1] - lp[1]) / __mvK] : [0, 0], s = { p, v };
  if (t < b.t0) __mvGo(s, 0, 0, top, a);
  else if (t < b.t1) __mvTo(s, b.to, .3, 6.2, a);
  else {
    e.paIn = 1; try { $move(e, t, P); } finally { e.paIn = 0; }
    __mvGo(s, (e.p[0] - p[0]) / __mvK, (e.p[1] - p[1]) / __mvK, top * (e.role.m ? 1 : __pa.back), a + (e.role.m || P.rbc === e ? 4 : 0));
  }
  e.p = s.p; return 1;
}
// The coverage keeps playing the call it was given. Only the odds and grades know what the fake opened.
function __paSwap(P, on) { for (const r of P.recs) if (r.pa0) { if (on) { r.pa1 = [r.a, r.g]; [r.a, r.g] = r.pa0; } else if (r.pa1) [r.a, r.g] = r.pa1; } }

// ---- building it
function __paReady(sn) { return sn.fm !== "empty"; }
function __paSetUp(P, sn) {
  const c = __pa, K = __mvK; P.pa = { ...sn.pa, memo: null }; P.pa.path = __paPath(P);
  for (const r of P.recs) {
    if (r.blk) continue; const n = r.s.length / 2, s = [];
    for (let i = 0; i < n; i++) { const w = i - c.slow / K * __paEase((i * K - .05) / 1.05), j = Math.min(n - 2, Math.max(0, Math.floor(w))), u = Math.min(1, Math.max(0, w - j)); s.push(r.s[2 * j] + (r.s[2 * j + 2] - r.s[2 * j]) * u, r.s[2 * j + 1] + (r.s[2 * j + 3] - r.s[2 * j + 1]) * u); }
    r.s = s; r.tv = r.tv.map((t) => t && t + c.slow); r.o += c.slow; r.ideal += c.slow;
  }
  if (P.ck) { const s = []; for (let i = 0; i <= 8 / K; i++) s.push(...__paBack(P, i * K)); P.ck = { ...P.ck, t0: 0, s, path: P.pa.path.slice(2, -1).map((q) => [q[1], q[2]]) }; }
  if (P.pk.fam !== "blitz") { const k = Math.min(1, P.pa.k); P.clockT += c.line[0] * k - c.line[1] * (1 - k); }
  P.rbc = undefined; __paJobs(P);
}
function __paBuild(sn, prot) {
  const c = __pa, raw = () => { __paBusy++; try { return $build(sn, prot); } finally { __paBusy--; } }, P = raw();
  if (P.look === "empty" || !P.rb || Math.abs(P.rb.p0[0] - 26.65) > 6) return P;
  const before = P.clockT; __paSetUp(P, sn);
  const key = [prot, sn.ck, sn.mo ? 1 : 0, sn.mir ? 1 : 0, sn.cov, sn.seed].join(), m = sn.pa.memo[key] ??= __paMeasure(P, raw, sn, before);
  P.clockT = m.clock; P.pa.gain = m.gain; P.pa.sep = m.sep; P.pa.was = m.was;
  P.recs.forEach((r, i) => { if (!m.recs[i]) return; r.pa0 = [r.a, r.g]; Object.assign(r, m.recs[i]); });
  return P;
}
// Plays it ahead with and without the fake, and compares how much room every man has.
function __paMeasure(P, raw, sn, clock) {
  const K = __mvK, A = raw(), B = raw(); __paSetUp(A, sn);
  const look = [0, .2, .4], room = (Q) => {
    const at = Q.recs.map((r) => r.blk ? [] : look.map((x) => Math.round((r.ideal + x) / K))), end = Math.max(...at.flat()), sep = Q.recs.map(() => []), lurk = Q.recs.map(() => 0);
    for (let i = 1; i <= end; i++) { $step(Q, i * K); Q.recs.forEach((r, n) => { if (!at[n].includes(i)) return; sep[n].push(Math.min(...Q.defs.filter((d) => !d.role.r).map((d) => Math.hypot(d.p[0] - r.p[0], d.p[1] - r.p[1])))); if (r.lurker && i === at[n][1]) lurk[n] = Math.hypot(r.lurker.p[0] - r.p[0], r.lurker.p[1] - r.p[1]); }); }
    return { sep: sep.map((l) => l.reduce((a, b) => a + b, 0) / (l.length || 1)), lurk };
  };
  const f = room(A), g = room(B), rush = P.pk.fam === "blitz" ? Math.min(P.clockT, $clock(B)) * (1 - (!__mvCpu() && __pa.blitz[__mvLevel()] || __pa.blitz.other)) : P.clockT;   // a man coming free does not care about the fake
  const gain = f.sep.map((x, i) => x - g.sep[i]), was = P.recs.findIndex((r) => r.g === "B"), out = P.recs.map((r, i) => {
    if (r.blk) return null; const keep = { a: r.a, g: r.g };
    if (r.g !== "T") r.a = Math.min(1, Math.max(.05, r.a + Math.min(.6, Math.max(-.4, gain[i] / 3.3))));
    else if (f.lurk[i] - g.lurk[i] > 1.5 && f.sep[i] > 3) { r.g = "C"; r.a = Math.min(1, (f.sep[i] - .5) / 3.3); }   // even the man waiting in his lane took the fake
    const late = r.ideal > rush - .05 || r.ideal + r.w * .6 < __pa.ready + r.hw; if (late) r.a = Math.min(r.a, .25);
    P.paX(r, r.g === "T" ? 1 : 0); r.V -= __hitchCfg.cost * r.hw; if (late) r.V -= .1;
    const o = { a: r.a, g: r.g, cat: r.cat, pick: r.pick, conv: r.conv, big: r.big, V: r.V, ideal: Math.max(r.ideal, Math.min(__pa.ready + .04 + r.hw, r.o + r.w * .7)) }; Object.assign(r, keep); return o;
  });
  const old = out[was], list = out.filter((o) => o && o.g !== "T"), top = list.reduce((a, b) => b.V > a.V ? b : a, list[0]), best = old && old.g !== "T" && old.V >= top.V * .92 && top.V > 0 ? old : top;
  for (const o of list) o.g = o === best ? "B" : o.V >= .62 * best.V && best.V > 0 ? "A" : "C";
  return { recs: out, clock: rush, gain, sep: f.sep, was };
}

// ---- playing it
function __paHold(w) {
  const G = $game, P = G.P; if (!P?.pa || P.ru || w.dump && !P.ck || G.phase !== "live" || G.t >= (w.dump ? __pa.out : __pa.ready)) return false;
  P.paWait = w; G.aim = null; $say(w.dump ? "The back is coming out" : "Faking, then the throw"); return true;
}
function __paTick(t) {
  const G = $game, P = G.P; if (!P?.pa || G.phase !== "live") return;
  if (P.eye && t <= __pa.pull) P.eye.t0 = t;   // his eyes are on the back until then
  const w = P.paWait; if (!w || t < (w.dump ? __pa.out : __pa.ready)) return;
  P.paWait = null; w.dump ? $dump() : $pass(w.i, w.type, w.auto);
}

// ---- the button and the words
function __paCan() { return __ruMine() && !$game.P.ru && __paReady($game.snaps[$game.i]) && !!$game.P.rb && Math.abs($game.P.rb.p0[0] - 26.65) <= 6; }
function __paFlip() {
  const G = $game; if (!__paCan()) return;
  __ruSettle(); const sn = G.snaps[G.i], prot = G.prot, chip = G.chip; sn.pa = sn.pa ? undefined : __paNew(sn);
  G.prot = " "; $prot(prot || "base"); G.chip = chip; $draw();
}
function __paButton(J, kbd) {
  const on = !!$game.P?.pa;
  return J.jsxs("button", { type: "button", className: "btn ghost pa-b", disabled: !__paCan(), "aria-pressed": on, title: $game.P?.look === "empty" ? "No running back next to you on this play" : void 0, "aria-keyshortcuts": "G", onClick: (e) => { e.currentTarget.blur(); __paFlip(); }, children: [on ? "Fake on " : "Play fake ", kbd("G")] });
}
// One plain line after the play, from what really happened.
function __paSay(P, e, cpu) {
  const k = P.pa, G = P.pa.gain ?? [], lbs = P.defs.filter((d) => d.bite && d.lab === "LB"), step = lbs.length ? lbs.reduce((a, d) => a + d.bite.y, 0) / lbs.length : 0, blitz = P.pk.fam === "blitz";
  const them = cpu ? "Your" : "The", start = cpu ? "They faked the run. " : "", i = e.ri, t = P.recs[i], open = (n) => G[n] >= .8 && P.pa.sep[n] >= 2.2;
  const place = (r) => { const x = r.path[r.path.length - 1][0], y = r.depth; return y >= 18 ? "deep" : Math.abs(x - 26.65) < 13 ? "the middle" : "the outside"; };
  if (step < .9) {
    if (e.kind === "sack" && blitz) return `${start}${them === "Your" ? "Your blitz" : "They blitzed and"} did not care about the fake.`;
    return start + (k.why === "long" ? `Nobody ${cpu ? "fell for" : "bought"} it on ${["", "", "", "third", "fourth"][P.sit.down] || "a"} and ${P.sit.togo > 6 ? "long" : P.sit.togo}.` : k.why === "late" ? `Nobody ${cpu ? "fell for" : "bought"} it. ${cpu ? "They" : "You"} had to throw.` : !lbs.length ? (blitz ? `${cpu ? "Your" : "Their"} linebackers were blitzing, so nobody was left to fool.` : P.defs.some((d) => d.lab === "LB" && d.role.m) ? `${cpu ? "You were" : "They were"} in man coverage, so ${cpu ? "your" : "their"} linebackers watched their men, not the fake.` : `${them} linebackers never moved.`) : `${them} linebackers barely moved.`);
  }
  if (e.kind === "sack") return `${start}${them} linebackers bit, but ${blitz ? "the blitz got there first" : "it took too long"}.`;
  const got = e.kind === "comp" || e.kind === "check", b = P.recs.findIndex((r) => r.g === "B");
  const shut = (e.sep ?? 9) < 1.5;   // somebody was on him when the ball came down, whatever the fake opened
  if (e.kind === "comp" && open(i) && !(shut && (e.sep0 ?? 9) < 1.8)) return `${start}${them} linebackers bit. That opened ${place(t)}${place(t) === "deep" ? " throws" : ""}.`;
  if (t && !got && e.kind !== "int" && open(i) && shut && (!e.off || e.off === "Covered")) return `${start}${them} linebackers bit, but a defender got back in time.`;
  if (t && !got && e.kind !== "int" && open(i)) return `${start}${them} linebackers bit and there was room, but the throw did not get there.`;
  const missed = e.kind === "int" ? "the pass was picked off" : e.off === "Dropped" ? "he dropped it" : e.off && e.off !== "Covered" ? "the throw missed" : "";
  if (missed) return `${start}${them} linebackers bit, but ${missed}.`;
  if (!cpu && b >= 0 && b !== i && open(b)) return `The linebackers bit. ${__grCap($who(P.recs[b].id, P.lab))} was open behind them.`;
  return `${start}${them} linebackers bit, but ${e.kind === "check" ? "the ball went to the back" : !got && e.sep0 >= 2.5 && shut ? "a defender got there in time" : !got ? (cpu ? "their man was covered anyway" : "your man was covered anyway") : shut ? "he still had a man close" : "this throw was there without the fake"}.`;
}
if (typeof __stT !== "undefined") { __stT.off.rb.w = "Breaks tackles. The defense bites more on his fakes."; __stT.def.lb.w = "Tackles, covers the middle, and bites less on fakes."; }
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style");
  css.textContent = "#root .ctrl .pre>.pa-b[aria-pressed=true]{background:var(--ink)!important;color:var(--bg)!important;border-color:var(--ink)!important}#root .ctrl .pre>.pa-b[aria-pressed=true] kbd{color:inherit;border-color:currentColor}#root .ctrl .pre:has(.pa-b)>.btn{flex:1 1 auto;padding-left:8px;padding-right:8px;white-space:nowrap}#root .ctrl .pre:has(.pa-b)>.btn.hot{flex-grow:3}"
    // One more button must not cost a second row, or in full screen the row climbs onto the field.
    + "@media (max-width:640px){#root .ctrl .pre:has(.ru-menu)>.pa-b{display:none}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu)){gap:4px;flex-wrap:nowrap}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu))>.btn{padding-left:2px;padding-right:2px;font-size:clamp(12px,3.3vw,15px)!important;letter-spacing:0;min-width:0}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu))>.btn.hot{flex-grow:2}}"
    + "@media (min-width:761px) and (min-height:481px){html.qfs #root .stage>.ctrl .pre:has(.pa-b){flex:2 1 660px;max-width:820px}html.qfs #root .stage>.ctrl .pre:has(.pa-b)+.prot,html.qfs #root .stage>.ctrl:has(.pa-b) .prot{flex:1 1 240px}}"
    + "@media (min-width:761px) and (max-width:1099px) and (min-height:481px){html.qfs #root .stage>.ctrl .pre:has(.pa-b){flex:1 1 520px;gap:4px}html.qfs #root .stage>.ctrl .pre:has(.pa-b)>.btn{padding-left:3px;padding-right:3px;font-size:14px}html.qfs #root .stage>.ctrl:has(.pa-b) .prot{flex:1 0 320px}}"
    + "@media (max-height:480px){html.qfs #root .stage>.ctrl .pre:has(.pa-b){flex:2 1 420px}#root .ctrl .pre:has(.pa-b)>.btn{padding-left:4px;padding-right:4px}}";
  document.head.append(css);
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== "g" || !__paCan() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
    e.preventDefault(); e.stopImmediatePropagation(); __paFlip();
  }, true);
}
}
