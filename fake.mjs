// Play action in Player vs Computer: fake the handoff, then throw. Goes on after grades.mjs, and after stars.mjs if that is on. Written up in PLAYS.md.
// The play is built twice, with and without the fake, and played ahead both times. What the fake really opened goes into the odds, the best read and the grade.
import { addMotionSnap } from "./msnap.mjs";
import { addCheckdown } from "./checkdown.mjs";
export const fake = {
  // By backfield (runbook.mjs), seconds after the snap: ball in the back's belly, pulled out, feet set again and free to throw, back through the line and ready to catch a short throw.
  // deep: yards behind the line where he sets. slow: receivers start easier, as on a run, so every route opens this much later and the line holds that much longer. sell: how much better it looks than from the shotgun.
  time: {
    g: { mesh: .4, pull: .7, ready: 1.04, out: 1.5, deep: 6.6, slow: 0, sell: 1 },
    p: { mesh: .6, pull: .86, ready: 1.42, out: 1.75, deep: 7, slow: .12, sell: 1.06 },
    u: { mesh: .68, pull: .96, ready: 1.66, out: 1.95, deep: 7.7, slow: .22, sell: 1.12 },
    i: { mesh: .78, pull: 1.06, ready: 1.76, out: 2.1, deep: 7.7, slow: .28, sell: 1.15 },
  },
  match: .07,                                 // for each of your last five runs that looked like this fake, up to three: they step up this much more
  boot: { speed: 5.6, wide: 7.6, end: .6, miss: .55, line: .3, chance: .45 },   // rolling out the other way after the fake: yards a second, how far from the middle, seconds the end on that side is held after the ball is out, how much of the usual loss there is for throwing on the run (he planned it), extra time, how often on plays that suit it but are not marked for it
  auto: { marked: .95, u: .78, i: .78, p: .65, g: .32 },   // your fake is on from the start this often: on plays made for it, and on others that suit it, by backfield
  line: [.2, .9], blitz: { rookie: .2, other: .12 },                 // more time in the pocket when their front four buy the run, less when they do not; and this share less against a blitz: the line went forward and the back is not there to block him
  bite: 4, side: .45, back: .7,                 // yards a middle linebacker steps up on a normal first down; how much of it he also goes sideways, with the back; and his speed running back while he looks for the ball
  job: { back: 1.1, hook: 1, edge: .8, corner: .4, manLB: .6, manS: .5, slot: .15, tampa: .8, box: .5, deep: .4 },   // share of that, by what a man has to do
  read: { LB: .2, S: .26, CB: .3 }, turn: .5, // seconds before he sees "run", and before he believes the ball came out
  down: { short: 1.2, normal: 1, long: .75, third: [1.1, .7, .4, .1] },   // first and second down with 3 or less, up to 10, more; third and fourth with up to 2, 4, 6, more
  star: { back: 1.15, lb: .65, two: 0 },     // with star players: your star back sells it better, a star linebacker bites less, and the second man on your star receiver never does
  often: [.25, .6],                           // faking this much more often than you run is free; past that they bite less and less
  late: .2, runs: [.92, .3],                  // far behind late; no runs lately, and how much more they step up if you have run a lot
  deepLook: { two: .9, one: 1.05, blitz: 1.1 }, level: { rookie: 1.1, pro: 1, allpro: .9, mac: .65 }, yours: { rookie: .7, pro: .75, allpro: .9, mac: 1 },
  cpu: { g: { early: .3, long: .08, short: .15 }, p: { early: .5, long: .2, short: .3 }, u: { early: .75, long: .4, short: .5 }, i: { early: .8, long: .4, short: .5 } },  // how often the computer fakes, by backfield: early downs, second and long, third and short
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
  edit("quarterback", `(n\\|\\|\\(e\\.qb\\.p=)(\\[${N},__bfY\\(e,t\\)\\])`, (m) => `${m[1]}e.pa?__paQ(e,t):${m[2]}`);
  edit("line", `(e\\.ol\\.forEach\\((${N})=>\\2\\.p=)\\[(\\2\\.x0(?:\\+__blOl\\([^)]*\\))?),(-1-[^\\]]*)\\]\\)(?=,e\\.rb\\.p)`, (m) => `${m[1]}e.pa?__paLine(e,${m[2]},${m[4]},t):[${m[3]},${m[4]}])`);
  edit("back", `e\\.rb\\.p=e\\.ck\\?`, () => `e.rb.p=e.pa&&!e.ck?__paBack(e,t):e.ck?`);
  edit("defenders", `e\\.claim=\\{\\},(e\\.defs\\.forEach\\((${N})=>(${N})\\(\\2,t,e\\)\\))`, (m) => `e.claim={},e.pa&&__paSwap(e,1),${m[1]},e.pa&&__paSwap(e,0)`);
  const move = edit("defender", `function (${N})\\(e,t,n\\)\\{const s=e\\.p,r=e\\.lp;(?=if\\((?:__wrDef\\(e,t,n\\)\\|\\|)?(?:__stDouble\\(e,t,n\\)\\|\\|)?__mvLive)`, (m) => `${m[0]}if((n.pa||n.scro)&&__paDef(e,t,n))return void(e.lp=s);`)[1];
  edit("back's label", `(${N})\\.ck&&${h}\\.t>=\\1\\.ck\\.t0(?=\\))`, (m) => `${m[1]}.ck&&${H}.t>=(${m[1]}.pa?__paTm(${m[1]}).out-.15:${m[1]}.ck.t0)`);
  // ---- nothing leaves his hand before the fake is over; it waits instead
  // Bullet or Lob is picked and the fake is still going: another touch on a name does not stop the play again.
  edit("one pick", `(\\.blk\\|\\|${h}\\.P\\.hitch\\|\\|${h}\\.P\\.tk)(\\)return;const ${N}=${h}\\.P;\\(!${N}\\.eye\\|\\|)`, (m) => `${m[1]}||${h}.P.paWait${m[2]}`);
  edit("easy throw", `function ${N}\\(\\)\\{(?=if\\(!${N}\\(\\)\\)return;const e=${h}\\.P,t=e\\.ck,n=${h}\\.t)`, (m) => `${m[0]}if(__paHold({dump:1}))return;`);
  swap("wind-up", "if(P.hitch)return true;", "if(P.hitch)return true;if(__paHold({i,type,auto}))return true;");
  edit("clock", `__hitchTick\\(t\\);`, (m) => `__paTick(t);${m[0]}`);
  // With stars on, the same line carries the star quarterback's quicker arm.
  edit("release", `const set = (G\\.t \\+ \\()?Math\\.max\\(\\.3, run < \\.3 \\? a\\.t \\+ w : 0, k \\? G\\.t \\+([^\\n]*;)`, (m) => `const now = P.pa ? Math.max(G.t, __paTm(P).ready) : G.t, set = ${m[1] ? "now + (" : ""}Math.max(P.pa ? now : .3, run < .3 ? (P.pa ? Math.max(a.t, __paTm(P).ready - .2) : a.t) + w : 0, k ? now +${m[1] ? m[2].replace("- G.t) * __stArm", "- now) * __stArm") : m[2]}`);
  swap("hop", "if (k) P.hop = [G.t, at];", "if (k) P.hop = [now, at];");
  swap("wait", "P.hitch = { sl: 1, i: 0, k, type, t0: G.t, t1: 1e9, w: at - G.t,", "P.hitch = { sl: 1, i: 0, k, type, t0: now, t1: 1e9, w: Math.max(.01, at - now),");
  swap("feet", "if (live && !P.hitch && t > (P.sn.bf ? .3 : .1) &&", "if (live && !P.hitch && t > (P.pa ? __paFree(P) : P.sn.bf ? .3 : .1) &&");
  swap("boot", "if (!k) { if (t < .3 ||", "if (live && P.pa?.boot) { if (wx || wy) P.pa.mine = 1; else if (!P.hitch && !P.pa.mine) [wx, wy] = __paRoll(P, t); }\n  if (!k) { if (t < .3 ||");
  swap("end on a boot", "  // Who has whom: each blocked man", "  if (P.pa?.boot) __paEnd(P, L);\n  // Who has whom: each blocked man");
  swap("throwing on a boot", "function __pkRun(P) { return P.pkMove ? P.pkMove.u : 0; }", "function __pkRun(P) { return P.pkMove ? P.pkMove.u * (P.pa?.boot && !P.pa.mine ? __pa.boot.miss : 1) : 0; }");
  swap("no drill on a boot", "if (P.scr || G.mode !== \"vs\" || !k", "if (P.pa?.boot && !P.pa.mine && t < $clock(P) + c.drillLate || P.scr || G.mode !== \"vs\" || !k".replace("$clock", "__pg.clock"));
  swap("pocket", "function __pkBase(P, t) { return", "function __pkBase(P, t) { if (P.pa) { const q = __paQ(P, t); return [q[0], q[1] + (P.hitchY || 0)]; } return");
  swap("depth", "function __bfY(P, t) {", "function __bfY(P, t) { if (P.pa) return __paQ(P, t)[1];");
  swap("eyes", "const k = P.lk ??= { q: [], x: 26.65, w: 0 };", "if (P.pa && t < __paTm(P).pull) to = null; const k = P.lk ??= { q: [], x: 26.65, w: 0 };");
  // ---- buttons, audibles, motion, words, the computer
  swap("button", "__rcButton(J, kbd),", "__rcButton(J, kbd), __paButton(J, kbd),");
  swap("handoff", "P.ru = __ruPlan(P,", "G.snaps[G.i].pa = undefined, P.pa = null, P.drop = undefined, P.ru = __ruPlan(P,");
  edit("key list", `\\[\\["H"\\],"Switch between pass and run"\\],`, (m) => `${m[0]}[["G"],"Play fake on or off"],`);
  swap("other plays", "G.flags([{ ...sn, ck: k, ...(n ?", "G.flags([{ ...sn, pa: undefined, ck: k, ...(n ?");
  swap("audible", "h.snaps[h.i] = x.sn; h.prot", "__paKeep(old, x.sn, G.book); h.snaps[h.i] = x.sn; h.prot");
  swap("across", "sn = G.flags([{ ...old, mo, ...more }], 1e3)[0];", "sn = G.flags([{ ...old, pa: undefined, mo, ...more }], 1e3)[0];");
  swap("across play", "h.chip; h.snaps[h.i] = sn; h.prot", "h.chip; __paKeep(old, sn); h.snaps[h.i] = sn; h.prot");
  // On from the start: decided with the play, before the defense is known, and only plays where the fake has time are kept.
  swap("on from the start", "}], 1e3)[0];\n  }\n  // How far downfield", "}], 1e3).map((sn) => __paAuto(sn, G.book, v.poss === \"you\", rnd, o.roll?.[1]))[0];\n  }\n  // How far downfield");
  swap("plays that suit it", "const ck = pickOf(list, __pbOdds(", "if (!o.ck && v.poss === \"you\") list = __paPlays(list, sit, fm, G.book, o.roll); const ck = pickOf(list, __pbOdds(");
  swap("does it fit", "function grade(sn, want) {", "function grade(sn, want) { if (sn.pa) return __paGrade(sn, want, grade, G);");
  swap("computer", "const sn = b.sn ?? b.any;\n", "const sn = b.sn ?? b.any; __paCpu(sn, G.book);\n");
  swap("last play", "let used = 6, over = false; v.msg = \"\";", "if (p === \"you\") v.fakes = [...(v.fakes ?? []), P.pa ? 1 : 0].slice(-6); if (P.pa) v.lastPlay += ` ${__paSay(P, e, p === \"cpu\")}`; let used = 6, over = false; v.msg = \"\";");

  const code = `\nlet __paBusy=0;const __pn={get build(){return ${build}},get step(){return ${step}},get move(){return ${move}},get prot(){return ${prot}}};\nconst __pa=${JSON.stringify(fake)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(build|step|move|prot)\b/g, "__pn.$1").replace(/\$clock\b/g, "__pg.clock").replace(/\$(game|draw|say|pass|dump|who|route)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return addCheckdown(addMotionSnap(js.slice(0, end) + code + js.slice(end)));
}

/* eslint-disable */
function helpers() {
const __paLim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), __paEase = (u) => { u = __paLim(u); return u * u * (3 - 2 * u); };

// ---- how much they believe it: 1 is a normal first down
// The run it looks like: the last one they saw that you can fake, or an ordinary one.
function __paTm(P) { return __pa.time[__bfS(P.sn)] ?? __pa.time.g; }
function __paLike(sn, cpu) {
  const l = ((cpu ? __vs.v?.crl : __vs.v?.rl) ?? []).slice(-5).filter((x) => __rk[x] && !__rk[x].who && !__rk[x].mo && __rk[x].block !== "pass" && __rk[x].from.includes(__bfS(sn))), id = l.at(-1);
  return { id: id ?? ((sn.seed || 1) % 5 < 3 ? "iz" : "oz"), n: Math.min(3, l.filter((x) => x === id).length) };
}
function __paNew(sn, cpu, boot) {
  const c = __pa, like = __paLike(sn, cpu), s = sn.sit, v = __vs.v, d = c.down, level = v?.level ?? "pro", three = s.down >= 3;
  let k = three ? d.third[s.togo <= 2 ? 0 : s.togo <= 4 ? 1 : s.togo <= 6 ? 2 : 3] : s.togo <= 3 ? d.short : s.togo <= 10 ? d.normal : d.long, why = three && s.togo > 4 ? "long" : "";
  if (s.q >= 4 && s.sd < 0 && (s.hs <= 75 || s.sd <= -9 && s.hs <= 180)) { k *= c.late; why = "late"; }
  const runs = cpu ? [] : (v?.runs ?? []).slice(-6), share = runs.reduce((a, b) => a + b, 0) / Math.max(4, runs.length);
  k *= cpu ? 1 : c.runs[0] + c.runs[1] * Math.min(1, share / .5);
  const fk = cpu ? [] : (v?.fakes ?? []).slice(-6); if (fk.length) k *= 1 - c.often[1] * Math.max(0, (fk.reduce((a, b) => a + b, 0) - runs.reduce((a, b) => a + b, 0)) / Math.max(4, fk.length) - c.often[0]);
  k *= sn.cov === "c0" || sn.pz === "show" || sn.pz === "late" ? c.deepLook.blitz : ["c2", "c2m", "c4"].includes(sn.cov) ? c.deepLook.two : c.deepLook.one;
  if (sn.st?.o?.k === "rb") k *= c.star.back;
  if (!cpu && typeof __adBite === "function") k *= __adBite(sn);
  k *= __paTm({ sn }).sell * (1 + c.match * like.n);
  return { like: like.id, same: like.n, boot: boot ? 1 : 0, k: k * ((cpu ? c.yours : c.level)[level] ?? 1), why, mac: !cpu && level === "mac" ? 1 : 0, memo: {} };
}
// Does this play go with a fake? Plays marked pa do. Without any marks in the book: two men going 10 yards or more, and no quick game.
let __paBk = null, __paMarks = null;
function __paSuits(ck, book) {
  __paBk = book;
  const b = book[ck]; if (!b || b.scr) return 0; if (b.pa) return 2; if (b.pa === 0 || (__paMarks ??= Object.values(book).some((x) => x?.pa) ? 1 : 0)) return 0;
  return b.r.filter((x) => /^(post|corner|dig|deepover|xcross|sail|comeback|seam|go|cornerpost)$/.test(x)).length >= 2 && b.r.some((x) => /^(post|dig|deepover|xcross|sail|comeback|corner)$/.test(x)) && !b.r.some((x) => /^(slant|hitch|sluggo|outup|hitchgo)$/.test(x)) ? 1 : 0;
}
// A play switched at the line keeps the fake if it goes with it, or if you turned it on yourself. One made for the fake brings it along, unless you turned it off.
function __paKeep(was, sn, book) { const on = was.pa ? !book || was.pa.me || __paSuits(sn.ck, book) : !!book && !was.paNo && sn.fm !== "empty" && __bfS(sn) !== "g" && __paTry(sn) === "early" && __paSuits(sn.ck, book) > 1; if (was.paNo) sn.paNo = 1; sn.pa = on ? { ...__paNew(sn, 0, book ? book[sn.ck]?.boot : was.pa?.boot), me: was.pa?.me } : undefined; }
function __paTry(sn) { const s = sn.sit; return s.q >= 4 && s.sd < 0 && s.hs <= 120 ? "" : s.down <= 2 ? (s.togo <= 10 ? "early" : "long") : s.togo <= 2 ? "short" : ""; }
function __paBoot(sn, book, rnd) { const b = book[sn.ck]; return b.boot || b.pa === undefined && "ui".includes(__bfS(sn)) && b.r.some((x) => /^(xcross|deepover|sail|shallow)$/.test(x)) && rnd() < __pa.boot.chance ? 1 : 0; }
// The fake is settled before the play: when it is on, only plays that go with it are looked at.
function __paPlays(list, sit, fm, book, roll) {
  const early = roll && fm !== "empty" && __paTry({ sit }) === "early", bf = early && (__bfRoll(sit, fm, "D", roll[0]) ?? "g"), on = early && !__paMuch() && roll[1] < __pa.auto[bf];
  const good = list.filter((k) => on ? __paSuits(k, book) && (/[pg]/.test(bf) || book[k].f !== "S") : !book[k].pa); return good.length > (on ? 0 : 3) ? good : list;   // a play made for the fake is not called without it
}
function __paMuch() { return (__vs.v?.fakes ?? []).slice(-6).reduce((a, b) => a + b, 0) >= 5; }
function __paAuto(sn, book, mine, rnd, roll = rnd()) {
  __paBk = book;
  const c = __pa.auto, bf = __bfS(sn), fit = mine && sn.fm !== "empty" && __paTry(sn) === "early" ? __paSuits(sn.ck, book) : 0;
  if (fit && !__paMuch() && roll < (fit > 1 && bf !== "g" ? c.marked : c[bf] ?? 0)) sn.pa = __paNew(sn, 0, __paBoot(sn, book, rnd));
  return sn;
}
function __paCpu(sn, book) {
  const c = __pa.cpu[__bfS(sn)], when = __paTry(sn);
  if (sn.fm !== "empty" && when && Math.random() < c[when] * [.4, 1, 1.5][__paSuits(sn.ck, book)]) sn.pa = __paNew(sn, 1, __paBoot(sn, book, Math.random));
}
// The play has to be sound without the fake, and leave time for it. The slow part, playing it ahead, comes last.
function __paGrade(sn, want, grade, G) {
  const pa = sn.pa, T = __paTm({ sn }); sn.pa = undefined; const bf = sn.bf; let q = null;
  try { sn.bf = undefined; q = grade(sn, want); } finally { sn.bf = bf; }
  if (q == null) { sn.pa = pa; return null; }
  const P0 = G.build(sn); sn.pa = pa; const b = P0.recs.find((r) => r.g === "B"), room = b.ideal + T.slow + b.w * .5 - b.hw - T.ready, hot = P0.pk.fam === "blitz";
  if (hot && pa.boot && ((sn.seed || 1) * 7.31) % 1 > .3) pa.boot = 0;   // a free blitzer meets him on the way out: mostly he stays in the pocket
  const boot = pa.boot;
  if (hot ? G.sackAt(P0) * (1 - __pa.blitz.other) < T.ready + .45 : room < 0) return null;   // blitzes stay in, or a fake would tell you nobody is coming; there just has to be somebody left to throw to
  const P = G.build(sn), x = P.recs.find((r) => r.g === "B"); if (!P.pa || !x) return null;
  return x.a < (hot ? .35 : .5) || (hot ? x.ideal + x.hw * .6 < T.ready + .06 : x.ideal - x.hw < T.ready - .02) || G.sackAt(P) - x.ideal - x.hw < (hot ? .06 : .15) ? null : boot && Math.sign($route(x, x.ideal)[0] - 26.65) === P.pa.s && Math.abs($route(x, x.ideal)[0] - 26.65) > 6 ? null : q;
}

// ---- where the quarterback, the back and the line are
// Spots by time: [seconds, across the field, yards]. The first part is the same as on a real run (runbook.mjs), so nothing gives it away.
function __paWay(P) {
  const c = __paTm(P), bf = __bfS(P.sn), m = 26.65, s = P.pa.s, X = (u) => m + s * u, wide = __rk[P.pa.like]?.aim > 5 ? 1 : 0, b = P.rb.p0, q0 = __bfQ(P.sn), slip = !!P.ck;
  if (bf === "g") {   // the back comes across in front of him
    const k = [[0, b[0], b[1]], [.07, b[0], b[1]], [c.mesh, X(-.95), -4.5], [c.pull, X(.2), -3.75], [1.02, X(.95), -2.1]];
    if (slip) k.push([1.3, X(1.35), -.2], [1.65, X(2.6), 1.3], [2.2, X(5.6), 2.3], [2.8, X(9), 2.9], [3.3, X(11.4), 3.1], [3.8, X(12.4), 3.2], [9, X(12.4), 3.2]); else k.push([1.3, X(1.15), -1.8], [1.6, X(1.1), -2.1], [9, X(1.1), -2.3]);
    return { q: [[0, m, -5], [.3, m, -5.15], [c.pull + .02, m, -5.15], [c.ready, m, -c.deep], [9, m, -c.deep]], b: k };
  }
  // From behind him: the passer opens to the back and meets him at five yards, reaches the ball out, rides him, then gets his depth.
  const to = [.8 + 1.1 * wide, bf === "p" ? -5.1 : -5], hole = 1.1 + 2.2 * wide, t = c.pull;
  const k = [[0, b[0], b[1]], [.08, b[0], b[1]], [c.mesh, X(to[0]), to[1]], [t, X(to[0] + .15 + .4 * wide), to[1] + 1.35], [t + .34, X(hole), -1.95]];
  if (slip) k.push([t + .66, X(hole + .5), 0], [t + 1, X(hole + 1.9), 1.5], [t + 1.55, X(hole + 5), 2.4], [t + 2.1, X(Math.min(11, hole + 8.4)), 2.9], [t + 2.7, X(12), 3.1], [9, X(12), 3.2]); else k.push([t + .6, X(hole), -1.8], [t + .9, X(hole), -2.1], [9, X(hole), -2.3]);
  const u = to[0] - .95, y = to[1] + .35;
  if (P.pa.boot) return { q: [[0, m, q0], [.05, m, q0], [c.mesh, X(u), y], [t, X(u), y - .1], [c.ready + .35, X(u), -c.deep + .9], [9, X(u), -c.deep + .9]], b: k };   // his roll is added to this (__paRoll)
  return { q: [[0, m, q0], [.05, m, q0], [c.mesh, X(u), y], [t, X(u + .12), y - .2], [c.ready, m, -c.deep], [9, m, -c.deep]], b: k };
}
function __paQ(P, t) { return __paAt(P.pa.q, t); }
// Seconds until you can move him yourself: a boot starts as soon as the ball is out, otherwise his feet have to be set.
function __paFree(P) { return P.pa.boot ? __paTm(P).pull + .1 : __paTm(P).ready; }
// The boot: he runs the other way from the back, slows down and gets his feet under him.
function __paRoll(P, t) {
  const c = __pa.boot, x = -P.pa.s * (P.qb.p[0] - 26.65); if (t < __paTm(P).pull + .1 || x > c.wide - .1) return [0, 0];
  return [-P.pa.s * Math.min(c.speed, 1.2 + (c.wide - x) * 2.6), 0];
}
// The end on that side goes down the line after the run, so he is late getting out to the passer.
function __paEnd(P, L) { for (const [r, e] of L.edge) if (e === -P.pa.s) { L.edge.delete(r); L.free.set(r, Math.max(L.free.get(r), __paTm(P).pull + __pa.boot.end)); } }
// They fire out low for a beat, a little toward the run, then drop back and pass block.
function __paLine(P, o, y, t) { const T = __paTm(P), far = T.mesh - .4, out = -1 + .6 * __paEase(t / .3), w = __paEase((t - .6 - far) / .6), x = /g/.test(__bfS(P.sn)) ? 0 : .45 * __paEase(t / .5) * (1 - w); return [o.x0 + (typeof __blOl === "function" ? __blOl(o, t, P) : 0) + P.pa.s * x, out + (y - out) * w]; }
function __paAt(k, t) {
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], u = __paLim((t - a[0]) / h), v = (j, n) => j <= 0 || j >= k.length - 1 ? 0 : (k[j + 1][n] - k[j - 1][n]) / (k[j + 1][0] - k[j - 1][0]);
  return [1, 2].map((n) => { const p = v(i, n) * h, q = v(i + 1, n) * h, d = b[n] - a[n], e = (w) => Math.sign(w) === Math.sign(d) ? Math.sign(d) * Math.min(Math.abs(w), 2.6 * Math.abs(d)) : 0; const x = u * u, y = x * u; return a[n] * (2 * y - 3 * x + 1) + e(p) * (y - 2 * x + u) + b[n] * (3 * x - 2 * y) + e(q) * (y - x); });
}
function __paBack(P, t) { return __paAt(P.pa.path, t); }

// ---- the defense
// Who steps up, how far and until when. It depends on his job: nobody in a hook zone can ignore a run.
function __paJobs(P) {
  const c = __pa, T = __paTm(P), S = -P.pa.s, back = __mvBack(P), lv = __mvLevel(), slow = __mvCpu() ? __mv.yours.react[lv] ?? 1.2 : __mv.level[lv] ?? 1;
  let r = (P.sn.seed || 1) % 2147483646 + 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd();
  for (const d of P.defs) {
    d.bite = null; const f = .85 + .3 * rnd(); if (d.lab === "DL" || d.role.r) continue;
    const z = d.role.z, lb = d.lab === "LB", cb = d.lab === "CB", low = d.pre[1] < 9, j = c.job;
    const w = d === back ? j.back : d.role.m ? (lb ? j.manLB : cb ? 0 : d.id === "NB" ? j.slot : low ? j.manS : 0) : !z ? 0 : z[1] > 14 ? (cb ? 0 : lb ? j.tampa : low ? j.box : j.deep) : lb ? j.hook : cb ? j.corner : j.edge;
    const q = P.pa.k * w * (d.star === "lb" ? 1 - (1 - c.star.lb) * (d.sk ?? 1) : d === P.two ? c.star.two : 1); if (q < .15) continue;   // he does not believe it at all and just plays the pass
    // A man already up at the line cannot step up. He stays there instead of dropping, so he is late getting back all the same.
    const y = c.bite * q * f, up = Math.max(0, Math.min(y, d.pre[1] - 1.3)), t0 = c.read[d.lab] ?? c.read.S;
    d.bite = { y, t0, t1: t0 + (T.pull + c.turn * slow - t0) * Math.min(1, .1 + 1.1 * q), to: [d.pre[0] - S * Math.min(1.4, y * c.side), d.pre[1] - up] };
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
  // The back ends up on the side he did not start on (from behind the passer: the side away from his route).
  const c = { ...__pa, slow: __paTm(P).slow }, K = __mvK, T = __paTm(P); P.pa = { ...sn.pa, memo: null, s: -(Math.sign(P.rbS) || Math.sign(P.rb.p0[0] - 26.65) || 1) };
  { const w = __paWay(P); P.pa.path = w.b; P.pa.q = w.q; P.drop = __bfS(sn) === "g" ? null : [5, T.deep, T.ready]; P.pa.d = Math.sign(__paBack(P, T.mesh)[0] - __paQ(P, T.mesh)[0]) || 1; }
  for (const r of P.recs) {
    if (r.blk || r.msLead) continue; const n = r.s.length / 2, s = [];
    for (let i = 0; i < n; i++) { const w = i - c.slow / K * __paEase((i * K - .05) / 1.05), j = Math.min(n - 2, Math.max(0, Math.floor(w))), u = Math.min(1, Math.max(0, w - j)); s.push(r.s[2 * j] + (r.s[2 * j + 2] - r.s[2 * j]) * u, r.s[2 * j + 1] + (r.s[2 * j + 3] - r.s[2 * j + 1]) * u); }
    r.s = s; r.tv = r.tv.map((t) => t && t + c.slow); r.o += c.slow; r.ideal += c.slow; if (typeof __wrLater === "function") __wrLater(r, c.slow);
  }
  if (P.ck) { const s = []; for (let i = 0; i <= 8 / K; i++) s.push(...__paBack(P, i * K)); P.ck = { ...P.ck, t0: 0, s, path: P.pa.path.slice(2, -1).map((q) => [q[1], q[2]]) }; }
  P.clockT += c.slow + (P.pa.boot ? c.boot.line : 0);
  if (P.pk.fam !== "blitz") { const k = Math.min(1, P.pa.k); P.clockT += c.line[0] * k - c.line[1] * (1 - k); }
  P.rbc = undefined; __paJobs(P);
}
function __paBuild(sn, prot) {
  const raw = () => { __paBusy++; try { return $build(sn, prot); } finally { __paBusy--; } }, P = raw();
  if (P.look === "empty" || !P.rb || Math.abs(P.rb.p0[0] - 26.65) > 6) return P;
  __paSetUp(P, sn);
  const key = [prot, sn.ck, sn.mo ? 1 : 0, sn.mir ? 1 : 0, sn.cov, sn.seed].join(), m = sn.pa.memo[key] ??= __paMeasure(P, raw, sn);
  P.clockT = m.clock; P.pa.gain = m.gain; P.pa.sep = m.sep; P.pa.was = m.was;
  P.recs.forEach((r, i) => { if (!m.recs[i]) return; r.pa0 = [r.a, r.g]; Object.assign(r, m.recs[i]); });
  return P;
}
// Plays it ahead with and without the fake, and compares how much room every man has.
function __paMeasure(P, raw, sn) {
  const K = __mvK, T = __paTm(P), A = raw(), B = raw(); __paSetUp(A, sn);
  const look = [0, .2, .4], room = (Q) => {
    const at = Q.recs.map((r) => r.blk ? [] : look.map((x) => Math.round((r.ideal + x) / K))), end = Math.max(...at.flat()), sep = Q.recs.map(() => []), lurk = Q.recs.map(() => 0);
    for (let i = 1; i <= end; i++) { $step(Q, i * K); Q.recs.forEach((r, n) => { if (!at[n].includes(i)) return; sep[n].push(Math.min(...Q.defs.filter((d) => !d.role.r).map((d) => Math.hypot(d.p[0] - r.p[0], d.p[1] - r.p[1])))); if (r.lurker && i === at[n][1]) lurk[n] = Math.hypot(r.lurker.p[0] - r.p[0], r.lurker.p[1] - r.p[1]); }); }
    return { sep: sep.map((l) => l.reduce((a, b) => a + b, 0) / (l.length || 1)), lurk };
  };
  const f = room(A), g = room(B), rush = P.pk.fam === "blitz" ? Math.min(P.clockT, $clock(B) + (P.pa.boot ? __pa.boot.line : 0)) * (1 - (!__mvCpu() && __pa.blitz[__mvLevel()] || __pa.blitz.other)) : P.clockT;   // a man coming free does not care about the fake
  const gain = f.sep.map((x, i) => x - g.sep[i]), was = P.recs.findIndex((r) => r.g === "B"), out = P.recs.map((r, i) => {
    if (r.blk) return null; const keep = { a: r.a, g: r.g };
    if (r.g !== "T") r.a = Math.min(1, Math.max(.05, r.a + Math.min(.6, Math.max(-.4, gain[i] / 3.3))));
    else if (f.lurk[i] - g.lurk[i] > 1.5 && f.sep[i] > 3) { r.g = "C"; r.a = Math.min(1, (f.sep[i] - .5) / 3.3); }   // even the man waiting in his lane took the fake
    const late = r.ideal > rush - .05 || r.ideal + r.w * .6 < T.ready + r.hw; if (late) r.a = Math.min(r.a, .25);
    P.paX(r, r.g === "T" ? 1 : 0); r.V -= __hitchCfg.cost * r.hw; if (late) r.V -= .1;
    const o = { a: r.a, g: r.g, cat: r.cat, pick: r.pick, conv: r.conv, big: r.big, V: r.V, ideal: Math.max(r.ideal, Math.min(T.ready + .04 + r.hw, r.o + r.w * .7)) }; Object.assign(r, keep); return o;
  });
  const old = out[was], list = out.filter((o) => o && o.g !== "T"), top = list.reduce((a, b) => b.V > a.V ? b : a, list[0]), best = old && old.g !== "T" && old.V >= top.V * .92 && top.V > 0 ? old : top;
  for (const o of list) o.g = o === best ? "B" : o.V >= .62 * best.V && best.V > 0 ? "A" : "C";
  return { recs: out, clock: rush, gain, sep: f.sep, was };
}

// ---- playing it
function __paHold(w) {
  const G = $game, P = G.P; if (w.i === "R") w.dump = 1; if (!P?.pa || P.ru || P.tk || w.dump && !P.ck || G.phase !== "live" || G.t >= (w.dump ? __paTm(P).out : __paTm(P).ready)) return false;
  P.paWait = w; G.aim = null; $say(w.dump ? "The back is coming out" : "Faking, then the throw"); return true;
}
function __paTick(t) {
  const G = $game, P = G.P; if (!P?.pa || G.phase !== "live") return;
  if (P.eye && t <= __paTm(P).pull) P.eye.t0 = t;   // his eyes are on the back until then
  const w = P.paWait; if (!w || t < (w.dump ? __paTm(P).out : __paTm(P).ready)) return;
  P.paWait = null; w.dump && w.i == null ? $dump() : $pass(w.i, w.type, w.auto);
}

// ---- the button and the words
function __paCan() { return __ruMine() && !$game.P.con?.ro && !$game.P.ru && __paReady($game.snaps[$game.i]) && !!$game.P.rb && Math.abs($game.P.rb.p0[0] - 26.65) <= 6; }
function __paFlip() {
  const G = $game; if (!__paCan()) return; if (__rcOn()) { __rcSet(0); if (G.P.pa) return; }   // a fake is a pass: with a run called you get the pass, with the fake on
  const at = __ruAt(), sn = G.snaps[G.i], prot = G.prot, chip = G.chip; sn.paNo = sn.pa ? 1 : undefined; sn.pa = sn.pa ? undefined : { ...__paNew(sn, 0, __paBk?.[sn.ck]?.boot), me: 1 };
  G.prot = " "; $prot(prot || "base"); G.chip = chip; __ruWalk(at); $draw();
}
function __paButton(J, kbd) {
  const on = !!$game.P?.pa && !__rcOn();
  return J.jsxs("button", { type: "button", className: "btn ghost pa-b", disabled: !__paCan(), "aria-pressed": on, title: $game.P?.look === "empty" ? "No running back next to you on this play" : void 0, "aria-keyshortcuts": "G", onClick: (e) => { e.currentTarget.blur(); __paFlip(); }, children: [on ? "Fake on " : "Play fake ", kbd("G")] });
}
// One plain line after the play, from what really happened.
function __paSay(P, e, cpu) {
  const k = P.pa, G = P.pa.gain ?? [], lbs = P.defs.filter((d) => d.bite && d.lab === "LB"), step = lbs.length ? lbs.reduce((a, d) => a + d.bite.y, 0) / lbs.length : 0, blitz = P.pk.fam === "blitz";
  const them = cpu ? "Your" : "The", start = cpu ? "They faked the run. " : k.same > 1 && step >= .9 ? `It looked like the ${__rk[k.like].n.toLowerCase()} you ran before. ` : "", i = e.rbk ? -1 : e.ri, t = P.recs[i], open = (n) => G[n] >= .8 && P.pa.sep[n] >= 2.2;
  const place = (r) => { const x = r.path[r.path.length - 1][0], y = r.depth; return y >= 18 ? "deep" : Math.abs(x - 26.65) < 13 ? "the middle" : "the outside"; };
  if (step < .9) {
    if (e.kind === "sack" && blitz) return `${start}${them === "Your" ? "Your blitz" : "They blitzed and"} did not care about the fake.`;
    return start + (k.why === "long" ? `Nobody fell for it on ${["", "", "", "third", "fourth"][P.sit.down] || "a"} and ${P.sit.togo > 6 ? "long" : P.sit.togo}.` : k.why === "late" ? `Nobody fell for it. ${cpu ? "They" : "You"} had to throw.` : !lbs.length ? (blitz ? `${cpu ? "Your" : "Their"} linebackers were blitzing, so nobody was left to fool.` : P.defs.some((d) => d.lab === "LB" && d.role.m) ? `${cpu ? "You were" : "They were"} in man coverage, so ${cpu ? "your" : "their"} linebackers watched their men, not the fake.` : `${them} linebackers never moved.`) : `${them} linebackers barely moved.`);
  }
  if (e.kind === "sack") return `${start}${them} linebackers bit, but ${blitz ? "the blitz got there first" : "it took too long"}.`;
  if (e.run) return `${start}${them} linebackers bit, but ${cpu ? "he kept it and ran" : "you kept it and ran"}.`;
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
    + "@media (max-width:640px){#root .ctrl .pre:has(.ru-menu)>.pa-b{display:none}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu)){gap:4px}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu))>.btn{padding-left:2px;padding-right:2px;font-size:clamp(12px,3.3vw,15px)!important;letter-spacing:0;min-width:0}#root .ctrl .pre:has(.pa-b):not(:has(.ru-menu))>.btn.hot{flex-grow:2}}"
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
