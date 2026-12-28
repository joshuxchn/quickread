// Handing the ball off and changing the play at the line, in Player vs Computer. Goes on after dives.mjs. Written up in PLAYS.md.
import { backfield, runBook, engine } from "./runbook.mjs";
import { eyes, sight } from "./eyes.mjs";
import { carry, moves } from "./carry.mjs";
import { tuck, tuckRun } from "./tuck.mjs";
import { schemes, moreRuns, blocking } from "./schemes.mjs";
import { calls } from "./runcall.mjs";
import { grading, runGrades } from "./rungrade.mjs";
import { options, optionRuns, optionPasses, optionCode } from "./options.mjs";
export const run = {
  speed: 8.2, start: 7, turn: 22,             // running back: top speed and speed behind the line, yards a second; how sharply he changes direction
  steer: 2.6,                                 // how much your steering counts against his own choice of lane
  def: { DL: 4.5, LB: 6.8, S: 8.25, CB: 8.4 }, // defenders' speed
  wait: { DL: .1, LB: .5, S: .78, CB: .9 },   // seconds before each sees it is a run; a man chasing a receiver may need longer (eyes.mjs)
  hold: [1.5, 1.7], holdDown: [.8, 1],       // how long a lineman holds his block, and a block farther downfield: at least, plus up to
  tackle: { DL: .8, LB: .82, S: .7, CB: .66 }, second: .1, last: .12, juke: .28,   // chance the tackle sticks, more for each man after the first, less right after a sharp cut, more for a deep safety on a run: he waits for him
  reach: .95,
  angle: 1.7,                                 // a deep safety runs to where the runner will be this many seconds from now, so he cuts him off
  levels: { rookie: [.985, 1.03], pro: [1, 1], allpro: [1.01, .99], mac: [1.015, .98] },   // defenders' speed, length of the blocks
  levelsCpu: { rookie: [1, 1.02], pro: [1.01, 1], allpro: [1.02, .97], mac: [.98, 1.05] },      // the same when the computer has the ball and these are your men
  qb: { top: 7, near: 1.7, see: { spy: 0, zone: 0, deep: .15 }, eyes: .75 },   // the quarterback past the line: top speed, how close a man is when he slides, seconds before each kind of zone defender comes for him (man: eyes.mjs); eyes: how much faster those who watched him come
  walkTop: 21,                                // before the snap: the fastest anybody goes to his new spot, yards a second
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
  const prot = find("protection", `function (${N})\\(e\\)\\{if\\(${h}\\.phase!=="pre"\\|\\|${h}\\.prot===e\\|\\|`)[1];
  const cheer = find("crowd", `(${N})\\("them",\\.35\\),`)[1];
  edit("step", `__hitchTick\\(t\\);`, (m) => `if(__ruStep(t))return;${m[0]}`);
  // Words and points for a run: your own ones by rungrade.mjs, the computer's get only the yards.
  edit("grade", `function ${N}\\(e,t,n=0\\)\\{(?=const s=t\\.ri!=null\\?e\\.recs)`, (m) => `${m[0]}if(t.run)return __ruGrade(e,t);`);
  edit("title", `function ${N}\\(\\{P:e,e:t,R:n\\}\\)\\{(?=const s=${N}\\(e\\),r=${N}\\(\\{P:e,e:t\\}\\);if\\(t\\.hosp)`, (m) => `${m[0]}if(t.run)return t.play??"Handoff";`);
  edit("coach", `function ${N}\\(e\\)\\{(?=const\\{P:t,e:n,R:s\\}=e,r=n\\.ri!=null\\?t\\.recs\\[n\\.ri\\]:null,o=t\\.recs\\.find)`, (m) => `${m[0]}if(e.e.run)return __ruSay(e.P,e.e);`);
  const J = find("page parts", `children:\\["Motion ",(${N})\\.jsx\\("kbd",\\{"aria-hidden":"true",children:"M"\\}\\)`)[1];
  const row = find("buttons under the card", `${N}\\.jsxs\\("div",\\{className:"row",children:\\[${N}\\.jsx\\("button",\\{className:"btn ghost","aria-pressed":e\\.phase==="replay".{0,260}?,children:${N}\\(e\\)\\}\\)\\]\\}\\)`)[0];
  edit("card", `if\\(!r\\|\\|!a\\)return null;(?=const f=${N}\\(o\\),u=${N}\\(c\\))`, (m) => `${m[0]}if(a.run)return __ruCard(__ruJ??=${J},o,a,r,${row});`);
  edit("marks on the field", `\\.marks\\.forEach\\((${N})=>\\{(?=const ${N}=${N}\\(${N},\\1\\.at\\);if\\(${N}\\)\\{if\\(\\1\\.kind==="ring"\\))`, (m) => `${m[0]}if(${m[1]}.kind==="path")return;`);
  edit("tape", `function ${N}\\(e,t,n\\)\\{(?=const s=e\\.lab,r=e\\.recs\\.find)`, (m) => `${m[0]}if(t.run)return __ruTape(e,t,n);`);
  // Once he runs with the ball his name tag goes: it lay over his legs, and over the man he knocked down.
  edit("runner's tag", `${h}\\.phase==="done"(?:\\|\\|__hiHush\\(e\\))?\\)return;(?=const ${N}=\\["pre","motion","intro"\\]\\.includes\\(${h}\\.phase\\);)`, () => `${H}.phase==="done"||__hiHush(e)||__caBare(e))return;`);
  // P switches between the two, so its hint sits on the one you are not using.
  edit("protection key", `,(${N})==="max"&&(${N}\\.jsx\\("kbd",\\{"aria-hidden":"true",children:"P"\\}\\))`, (m) => `," ",e.prot!==${m[1]}&&e.mode!=="tutorial"&&${m[2]}`);
  edit("buttons", `(children:\\["Motion ",(${N})\\.jsx\\("kbd",\\{"aria-hidden":"true",children:"M"\\}\\)\\]\\}\\),)`, (m) => `${m[1]}e.mode==="vs"&&__ruButtons(__ruJ=${m[2]}),`);
  edit("key list", `\\[\\[\\["M"\\],"Motion"\\],\\.\\.\\.${h}\\.mode==="vs"\\?\\[\\]`, (m) => m[0].slice(0, -2) + `[[["H"],"Switch between pass and run"],[["X"],"Flip the play left for right"],[["Q"],"Audible"],[["E"],"After the snap: tuck it and run"]]`);

  edit("help", `(${N})\\.jsxs\\("details",\\{className:"fold",children:\\[\\1\\.jsxs\\("summary",\\{children:\\["New to football\\? "`, (m) => `__ruHelp(${m[1]}),${m[0]}`);
  edit("help, first line", `className:"h-lede",children:("You’re the quarterback for five plays a day\\. Same five for everyone\\.")`, (m) => `className:"h-lede",children:${H}.mode==="vs"&&${H}.screen==="game"?"You’re the quarterback for a full game.":${m[1]}`);

  // Where the quarterback and the back stand, and the drop (runbook.mjs).
  edit("back's spot", `(=${N}\\?\\?)(\\[(${N})\\+(${N})\\*2\\.9,-5\\])(?=,${N}=\\{k:"rb",side:"off")`, (m) => `${m[1]}__bfAt(e,${m[3]}+${m[4]}*2.9,-5)`);
  edit("passer's spot", `(\\{k:"qb",side:"off",p:\\[${N},)-5\\]`, (m) => `${m[1]}__bfQ(e)]`);
  edit("back's route", `(function ${N}\\(e,t,n\\)\\{const s=${N}\\(e\\.seed\\+151\\).{0,260}?:)(\\[\\[${N}\\+t\\*2\\.9,-5\\],\\[[^\\]]*\\],\\[[^\\]]*\\],\\[[^\\]]*\\]\\])`, (m) => `${m[1]}__bfRoute(e,t,${m[2]})`);
  edit("back stays in", `(\\[${N}\\+e\\.rbS\\*2\\.1,-4\\.4\\],${N}\\(t/)\\.4\\)`, (m) => `${m[1]}(__bfS(e.sn)==="g"?.4:.8))`);
  edit("drop", `(e\\.qb\\.p=\\[${N},)-5-1\\.6\\*${N}\\(t/\\.45\\)\\]`, (m) => `${m[1]}__bfY(e,t)]`);
  edit("rushers' target", `(e\\.lab==="DL"\\?)-5\\.3:-5\\.4\\]`, (m) => `(${m[1]}-5.3:-5.4)+__bfRush(n)]`);
  edit("hitch depth", `-5-1\\.6\\*\\(1-\\(1-Math\\.min\\(1,${h}\\.t/\\.45\\)\\)\\*\\*3\\)\\+P\\.hitchY`, () => `__bfY(P,${H}.t)+P.hitchY`);
  edit("wind-up depth", `q=\\[26\\.65,-5-1\\.6\\*\\(1-\\(1-Math\\.min\\(1,t/\\.45\\)\\)\\*\\*3\\)\\]`, () => `q=[26.65,__bfCurve(sn,__bfFor(sn,r.ideal),t)]`);
  edit("wind-up under center", `const w=__hitchTime\\(P,i,type\\);\\s*if\\(w<\\.02\\)return false;`, () => `const w=Math.max(__hitchTime(P,i,type),__bfPlant(P,${H}.t));if(w<.02)return false;`);

  // Pass or run (runcall.mjs): the field, the name tags, the panel and the snap all go by the same call.
  edit("routes on the field", `function ${N}\\(e\\)\\{(?=const t=${h}\\.P,n=${N}\\(\\(performance\\.now\\(\\)-${h}\\.drawT0\\)/900)`, (m) => `${m[0]}if(__rcField())return;`);
  edit("routes and tags", `(function ${N}\\(\\)\\{const e=${h}\\.P,t=\\[\\];)(?=if\\(!e\\|\\|!\\["pre","motion","intro"\\])`, (m) => `${m[1]}const rc=__rcSegs();if(rc)return rc;`);
  edit("snap a run", `(${h}\\.mode==="tutorial"&&${h}\\.coach\\?\\.need==="next"\\)return ${N}\\(\\);)(?=${h}\\.phase="live")`, (m) => `${m[1]}if(__rcSnap())return;`);
  edit("snap button", `(disabled:e\\.phase==="motion","aria-keyshortcuts":"Space",children:\\[)"Snap ",`, (m) => `${m[1]}e.mode==="vs"&&__rcOn()?${J}.jsxs(${J}.Fragment,{children:["Snap ",${J}.jsx("span",{className:"rc-snr",children:"run "})]}):"Snap ",`);
  edit("side panel", `(${N})\\.jsxs\\("p",\\{className:"call",children:\\[\\1\\.jsx\\("span",\\{children:"Your play"\\}\\)`, (m) => `__rcPanel(${m[1]},e)||${m[0]}`);

  const code = `\nvar __ruJ;const __rr={get rec(){return ${keep}},get end(){return ${whistle}},get cheer(){return ${cheer}},get protect(){return ${prot}}};\nconst __ru=${JSON.stringify(run)},__bf=${JSON.stringify(backfield)},__rk=${JSON.stringify({ ...runBook, ...moreRuns, ...optionRuns })},__ey=${JSON.stringify(eyes)},__ca=${JSON.stringify(carry)},__tk=${JSON.stringify(tuck)},__rg=${JSON.stringify(grading)},__sc=${JSON.stringify(schemes)},__so=${JSON.stringify(options)},__sop=${JSON.stringify(optionPasses)};\n${[helpers, engine, sight, moves, tuckRun, calls, runGrades, blocking, optionCode].map((f) => f.toString().replace(/^function \w+\(\) \{\n|\n\}$/g, "")).join("\n").replace(/\$(rec|end|cheer|protect)\b/g, "__rr.$1").replace(/\$(game|hike|draw|route|proj|ctx|dpr)\b/g, "__sg.$1")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
// The list belongs to one snap, so it never opens by itself on the next.
let __ruOpen = null;
function __ruShown() { return !!__ruOpen && $game.phase === "pre" && __ruOpen === $game.snaps?.[$game.i]; }
function __ruTheirs() { return $game.mode === "vs" && __vs.v?.poss === "cpu"; }   // the computer has the ball: nobody steers him
function __ruMine() { const G = $game; return G.mode === "vs" && G.screen === "game" && G.phase === "pre" && __vs.v?.poss === "you" && ["play", "go4"].includes(__vs.v.stage) && !!G.P; }
function __ruCan() { return __ruMine() && $game.P.look !== "empty" && !$game.P.ru && !$game.P.ruCall; }
function __ruGo() {
  if (!__ruCan() || __ruSoon(__ruGo)) return;
  __ruOpen = null; const G = $game, v = __vs.v, last = (v.runs ?? []).slice(-6), c = __rkNow(G.P); if (!c) return;
  G.P.ruCall = { ...c, share: last.reduce((a, b) => a + b, 0) / Math.max(4, last.length), past: v.rl ?? [] }; __ruHike();
}
// Defenders he has to mind: everybody not on the ground. Blocked ones only count up close.
function __ruCarry(P, k, t, dt) {
  const c = __ru, b = k.who || P.rb, G = $game, keys = typeof __pkKeys !== "undefined" && !__ruTheirs() && !G.sim ? __pkKeys : new Set(); if (__ruTheirs()) k.steer = 0;
  const want = Math.max(-1, Math.min(1, (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0) + k.steer));
  if (Math.abs(want) > .3 && Math.sign(want) !== k.last) { if (k.last) k.cut = t; k.last = Math.sign(want); }
  let pace = 0; const own = (k.qbr || k.keep) && __ruKeep(P, k, t); if (own === true) return;
  if (want && !k.qbr) k.free = t + .35;
  if (own) ; else if (k.play && !k.qbr && !want && t >= (k.free ?? 0) && b.p[1] < 1.2) pace = __ruAim(P, k, t);
  else if (t >= (k.think ?? 0)) {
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
      if (k.dir && !want) s -= .4 * Math.hypot(x - k.dir[0], y - k.dir[1]);
      if (s > best) { best = s; k.next = [x, y]; }
    }
    k.dir = k.next;
  }
  const top = (k.top ? Math.min(k.top, Math.max(5.5, Math.hypot(k.v[0], k.v[1]) + 1)) : pace || (b.p[1] < 0 ? c.start : Math.min(c.speed + (b.k === "rec" ? .5 : 0), c.start + b.p[1] * .55))) * (t < (k.slow ?? 0) ? .55 : 1), dx = k.dir[0] * top - k.v[0], dy = k.dir[1] * top - k.v[1], l = Math.hypot(dx, dy), a = Math.min(1, c.turn * dt / (l || 1));
  if (!__caStep(P, k, t, dt)) { k.v[0] += dx * a; k.v[1] += dy * a; }   // a jump cut sets his speed itself (carry.mjs)
  b.p = [b.p[0] + k.v[0] * dt, b.p[1] + k.v[1] * dt];
  if (k.cross == null && k.U && b.p[1] > .2) k.cross = k.U(b.p);
  if (b.p[1] >= P.g) return __ruStop(P, k, t, null, "td");
  if (b.p[0] < .4 || b.p[0] > 52.9) return __ruStop(P, k, t, null, "out");
  // Anybody close enough gets one try.
  for (const [d, m] of k.st) {
    if (t < m.miss || t < m.tried || Math.hypot(d.p[0] - b.p[0], d.p[1] - b.p[1]) > (m.held ? .95 : c.reach)) continue;
    const p = (c.tackle[m.lab] + c.second * k.tries - (t - k.cut < .35 ? c.juke : 0) + (m.lab === "S" && b.p[1] > 4 && !k.pass && !k.qbr ? c.last : 0)) * (m.held ? .25 : 1); k.tries += m.held ? 0 : 1; m.tried = t + .5;
    if (k.rnd() < p) return __ruStop(P, k, t, d);
    if (m.held) { __caGrab(P, k, t); continue; }
    m.miss = t + 1.1; k.slow = t + .3; d.whiff = { a: [d.p[0], d.p[1]], b: [d.p[0], d.p[1]], t0: t, t1: t + .12, up: t + 1.1 };
    G.call = { e: b, txt: __caBeat(P, k, t, b.p, k.v, d, m, t - k.cut < .35), c: "#2f7d5b", t0: t }; $game.ev.broke = 1;
  }
  if (t > 14) __ruStop(P, k, t, null);
}
function __ruStop(P, k, t, by, how) {
  __scNote(P, k, by);
  const G = $game, b = k.who || P.rb, e = G.ev, td = how === "td", l = Math.hypot(k.v[0], k.v[1]) || 1, on = td ? 2.2 : how === "out" ? .8 : how === "down" ? l * .11 : how === "slide" ? 1.7 : .35 + k.rnd() * .8, fwd = by && k.v[1] < 0 ? -.4 : on;
  k.done = { t, ...(how === "slide" ? { slow: .55, soft: 1 } : {}), a: [b.p[0], b.p[1]], b: [b.p[0] + k.v[0] / l * on * (td || how ? 1 : .5), Math.max(P.g - 109, b.p[1] + (td || how ? Math.abs(k.v[1]) / l * on : fwd))] };
  if (!td && k.done.b[1] >= P.g) k.done.b[1] = P.g - .4;
  // Yards are rounded, so a first down also has to look like one.
  if (!td && how !== "out" && how !== "slide" && k.done.b[1] >= P.need - .5 && k.done.b[1] < P.need + .3) k.done.b[1] = Math.min(P.g - .4, P.need + .3);
  __caEnd(P, k, t, by, how, !td && b.p[1] < P.need && k.done.b[1] >= P.need - .05);
  const y = how === "out" || how === "slide" ? b.p[1] : k.done.b[1];
  e.td = td; e.yds = td ? P.g : Math.min(P.g - 1, Math.round(y)); e.out = how === "out" ? 1 : 0; if (!k.pass) e.to = [k.done.b[0], k.done.b[1]];   // on a pass this stays the spot of the catch
  b.run = { a: [b.p[0], b.p[1]], b: k.done.b, t0: k.t0 ?? k.mesh, t1: t + (how === "slide" ? 0 : .16) };
  if (by) { by.pl = { a: [by.p[0], by.p[1]], b: [k.done.b[0], k.done.b[1] - .3], t0: t, t1: t + .16, lin: 1 }; e.by = by.lab; }
  const first = td || e.yds >= P.need;
  if (!(how === "down" && e.dv?.say)) G.call = { e: b, txt: td ? "Touchdown!" : how === "out" ? "Out of bounds" : how === "slide" && !first ? `Slid, ${e.yds} yard${e.yds === 1 ? "" : "s"}` : e.yds <= 0 ? (k.pass ? "No gain" : "Stuffed") : first ? "First down" : `${e.yds} yard${e.yds === 1 ? "" : "s"}`, c: td ? "#b8892e" : e.yds <= 0 ? "#c8322e" : "#2f7d5b", t0: t + .12 };
  if (G.sim) return;
  $cheer(e.yds <= 0 ? "them" : "us", td ? 1 : first ? .6 : .25); G.whistle = t + (td ? 1.3 : .8);
}
function __ruTo(p, to, sp, dt) { const x = to[0] - p[0], y = to[1] - p[1], l = Math.hypot(x, y), g = Math.min(l, sp * dt); return l < 1e-6 ? p : [p[0] + x / l * g, p[1] + y / l * g]; }
function __ruSpan(k, x, t) { for (const e of [x.d, x.e]) { const l = k.spans.get(e)?.at(-1); if (l && l[1] > 1e8) l[1] = t; } }
function __ruChase(P, k, t, dt) {
  const b0 = (k.who || P.rb).p;
  for (const [d, m] of k.st) {
    if (k.read && __scoEnd(P, k, d, m, t, dt)) continue; const b = t < (m.fool ?? 0) ? P.rb.p : b0;   // options.mjs: he follows the man without the ball
    __eyStep(P, k, d, m, t, dt); __caShove(d, m, t, dt);
    if (m.held || t < m.miss) continue;
    if (d.pl && k.done) { d.p = __ruTo(d.p, d.pl.b, 6, dt); continue; }
    if (k.done) { const l = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]), v = Math.hypot(m.v[0], m.v[1]); if (v > 2.6) { const s = Math.max(0, v - 15 * dt) / v; m.v = [m.v[0] * s, m.v[1] * s]; d.p = [Math.min(52.8, Math.max(.5, d.p[0] + m.v[0] * dt)), d.p[1] + m.v[1] * dt]; } else if (l > 2.2) d.p = __ruTo(d.p, b, 2.6, dt); continue; }
    if (t < m.wait && k.play && !k.qbr) { __ruKey(P, k, d, m, t, dt); continue; }
    if (t < m.wait) {   // still playing the pass
      if (m.eye) __eyStay(P, k, d, m, t, dt);
      else { const f = Math.exp(-dt / .22); m.v = [m.v[0] * f, m.v[1] * f]; d.p = [d.p[0] + m.v[0] * dt, d.p[1] + (m.v[1] + (m.lab === "DL" ? 0 : .7)) * dt]; }   // he pulls up, he does not stop dead
      continue;
    }
    const gap = Math.hypot(b[0] - d.p[0], b[1] - d.p[1]), lead = Math.min(k.pass ? 1.5 : m.lab === "S" && gap > 6 && !k.qbr ? __ru.angle : .9, gap / (m.sp + 3)), v = !k.pass && t < k.mesh || b !== b0 ? [0, 1.5] : k.v;
    // The front men hold their ground until he picks a lane. The others fill the gap he is heading for, and only go behind the line for him from close by.
    const fit = k.play && !k.qbr && m.lab !== "DL" && !d.role.r && b[1] < -.5 && gap > 2.4, sp = fit ? m.sp * .72 : m.sp, to = [b[0] + v[0] * lead * (fit ? 1.3 : 1), Math.max(b[1] + v[1] * lead, m.lab === "DL" && b[1] < -1 ? -1.6 : fit ? 1.3 : -9)], l = Math.hypot(to[0] - d.p[0], to[1] - d.p[1]) || 1;
    const ax = (to[0] - d.p[0]) / l * sp - m.v[0], ay = (to[1] - d.p[1]) / l * sp - m.v[1], al = Math.hypot(ax, ay), g = Math.min(1, 21 * dt / (al || 1));
    m.v[0] += ax * g; m.v[1] += ay * g; d.p = [Math.min(52.8, Math.max(.5, d.p[0] + m.v[0] * dt)), d.p[1] + m.v[1] * dt];
  }
}

// ---- how they look
function __ruPose(e, P, s, T, wall, since, at, loop, run) {
  const k = P.ru, m = k.mesh; if (!$game.ev?.run) return null;
  if (k.keep && e.k === "qb" && T < m) return ["give", T < m - .04 ? 0 : 1];
  if (e === k.who && e.k === "qb") { const end = e.run && k.done ? e.run.t1 : 1e9; return T < m ? ["ready", 0] : T < end ? run() : $game.ev.td ? ["td", Math.floor(wall * 2) % 2] : since > .9 ? ["stand", 0] : ["fall", at("fall", T - end + since)]; }
  if (e.k === "qb") return T < m - .04 ? ["give", 0] : T < m + .35 ? ["give", 1] : ["stand", 0];
  if (e === k.who) return T < m ? (T > m - .14 ? ["take", 0] : run()) : null;
  for (const [a, b] of k.spans.get(e) ?? []) if (T >= a && T < b) return loop("block");
  if (e.side === "off") return s.v > .7 && !s.rest ? run() : ["stand", 0];
  return null;
}

// ---- what the game says
function __ruYards(e) { return e.td ? "Touchdown" : e.yds < 0 ? `Loss of ${-e.yds}` : e.yds === 0 ? "No gain" : `${e.yds} yard${e.yds === 1 ? "" : "s"}`; }
function __ruGrade(P, e) {
  if (P.rg?.log.length) return __rgGrade(P, e);
  const first = e.td || e.yds >= P.need;
  return { tag: first ? "G" : e.yds >= 4 || e.tuck && !P.tk.open && e.yds >= 0 ? "G" : "M", dime: false, read: 0, timing: 0, touch: 0, eyes: 0, conv: 0, mot: 0, hit: 0, prot: 0, pts: e.yds, head: `${e.play ?? "Handoff"}. ${__ruYards(e)}.`, ban: e.td ? "Touchdown" : first ? "First down" : __ruYards(e), sub: "" };
}
function __ruSay(P, e) {
  if (P.rg?.out) return P.rg.out.coach;
  const saw = __eySay(P, e); if (e.scr) return `${__ruYards(e)}. ${e.tuck ? __tkSay(P, e) : saw || "You ran it yourself. Man coverage is the time for it: their backs are turned."}${matchMedia("(pointer:coarse)").matches || e.tuck && !e.by ? "" : " Slide with S before somebody hits you."}`;
  const n = e.box ?? 6, b = e.have ?? 5;
  if (P.ru?.ro) return `${__scoSay(P, e).trim()}${P.ru.ro.go ? "" : n <= b ? ` They had ${n} men up close and you had ${b} to block them.` : ` But they had ${n} men up close and you could only block ${b}.`}`;
  return `${__scoSay(P, e)}${saw}${P.ru?.cutSay ?? ""}${n <= b ? `They had ${n} men up close and you had ${b} to block them, so a run made sense.` : `They had ${n} men up close and you could only block ${b}.`}${typeof __blRunSay === "function" ? __blRunSay(P) : ""}`;
}
function __ruCard(J, P, e, R, row) {
  if (P.rg?.out) return __rgCard(J, P, e, P.rg.out, row);
  return J.jsxs("div", { className: "card res", children: [
    J.jsx("span", { className: "tag", children: e.play ?? "Handoff" }),
    J.jsxs("div", { className: "big", children: [e.yds < 0 ? "−" : e.yds ? "+" : "", Math.abs(e.yds), J.jsx("small", { children: Math.abs(e.yds) === 1 ? " yard" : " yards" })] }),
    J.jsx("p", { className: "coach", children: __ruSay(P, e) }),
  ] });
}
function __ruTape(P, e, end) {
  if (P.rg?.out) return __rgTape(P, e, end);
  if (e.scr) return [{ t: Math.max(0, ((e.tuck ? P.tk.t : e.at) ?? 1) - .05), title: e.tuck ? "You tucked it" : "You took off", text: e.tuck ? "The ball goes into one arm and he runs. The defense sees it too." : "Past the line you are a runner. You cannot throw any more.", marks: [{ kind: "ring", at: { k: "qb" }, color: "#ffd84d" }] }, { t: Math.max(.2, end - .4), title: __ruYards(e), text: __ruSay(P, e), marks: [] }];
  const m = P.ru?.mesh ?? .5, ring = (d, col, label) => ({ kind: "ring", at: { k: "def", id: d.id }, color: col, ...(label ? { label } : {}) });
  const box = P.defs.filter((d) => d.pre[1] < 7.5 && Math.abs(d.pre[0] - 26.65) < 8.5);
  // The ring goes on the man who really has the ball. On an option there is one look more: the man you watched.
  const w = P.ru?.who, me = [{ kind: "ring", at: w?.k === "qb" ? { k: "qb" } : w?.k === "rec" ? { k: "rec", id: w.id } : { k: "rb" }, color: "#ffd84d" }], rd = P.ru?.read, ro = P.ru?.ro, man = rd?.d ?? ro?.man, went = rd ? rd.chase : ro?.go;
  const beats = [{ t: 0, title: "Count the men up close", text: `${box.length} defenders are near the line. You have ${e.have ?? 5} blockers there. Run when you have at least as many blockers as they have men up close.`, marks: box.map((d) => ring(d, "#ffd400")) },
    ...(man ? [{ t: Math.min(end - .06, m - .04), title: "The man you watched", text: rd ? (went ? "He chases your back, so nobody is left outside. That is the time to keep the ball." : "He waits for your quarterback, so he cannot stop the back. That is the time to hand off.") : went ? "He goes to the run, so the man behind him is open. That is the time to throw." : "He stays with the pass, so there is one man fewer against the run. That is the time to hand off.", marks: [ring(man, "#ffffff")] }] : []),
    { t: Math.min(end - .05, m + .1), title: e.play ?? "The handoff", text: P.ru?.keep ? "The back only pretends to have the ball. Your quarterback runs outside, where the end came from." : "Everybody has a job: some block, some pull. He follows the play to its spot and takes the best gap there, unless you steer him.", marks: me },
    { t: Math.max(.2, end - .5), title: __ruYards(e), text: __ruSay(P, e), marks: me }];
  return beats;
}

// ---- buttons, and changing the play
function __ruAudible() { if (!__ruMine() || $game.P.ru) return; __ruOpen = __ruShown() ? null : $game.snaps[$game.i]; if (__ruOpen) __vs.audibles(__rcOn() ? (__rk[__rkNow().id].opt ? "run3" : __rkWide(__rkNow().id) ? "run2" : "run") : void 0); $draw(); }
// The open group of the list. A run you pick is called at once.
function __ruList() { return __vs.audibles(); }
let __ruSlide = 0, __ruSet = null;
// A snap or a run pressed while they still walk (mostly half a second) happens when everybody is on his spot. Motion waits too, in motion.mjs.
function __ruSoon(fn) { if (!__ruSet || __ruSet.P !== $game.P || !__ruMine()) return false; __ruSet.then = fn; return true; }
function __ruPick(i) {
  if (!__ruMine()) return; const at = __ruAt(), busy = __ruBusy();
  const it = __ruList()[i]; if (/^run[2]?$/.test(__vs.group) || it?.run) { if (it) { __ruOpen = null; if (__vs.audible(i)) { __rcSet(1); __ruWalk(at, __ruOn(at, busy)); } $draw(); } return; }
  if (it?.have) { __ruOpen = null; __rcSet(0); return; }   // the pass you already have: just close the list
  if (!__vs.audible(i)) return; __rcPut({ rc: 0 });
  __ruOpen = null;   // the list covers the players
  __ruWalk(at, __ruOn(at, busy)); $draw();
}
// Everybody walks from where he stood (at) to his new spot.
function __ruAt() { const P = $game.P; return [...P.recs, ...P.defs, P.rb, P.qb].map((e) => e && [e.p[0], e.p[1]]); }
// Changed again while they still walk, after a flip most of all: they need the time for it and go around each other, as in runcall.mjs.
function __ruBusy() { return !!__ruSet && __ruSet.P === $game.P; }
function __ruOn(at, busy) { const P = $game.P; return busy ? { pace: 105, max: 3600, bend: __rcWays(P, [...P.recs, ...P.defs, P.rb, P.qb].map((e, i) => ({ e, a: at[i], b: [e.p[0], e.p[1]] }))) } : {}; }
// o: max milliseconds, and bend(man, from, to), which gives his way around the others.
function __ruWalk(at, o = {}) {
  const P = $game.P, set = [...P.recs, ...P.defs, P.rb, P.qb].map((e, n) => [e, at[n], e && [e.p[0], e.p[1]]]).filter(([e, a]) => e && a), id = ++__ruSlide; let seen = performance.now(), gone = 0;
  if (!set.some(([, a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > .03)) { const f = __ruSet?.then; __ruSet = null; f && f(); return; } __ruSet = { P, set, then: __ruSet?.then };
  let ms = Math.min(o.max ?? 2000, Math.max(500, (o.pace ?? 70) * Math.max(...set.map(([, a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1])))));   // a long way takes longer
  if (o.bend) for (const x of set) x[3] = o.bend(x[0], x[1], x[2]);
  // Nobody ever goes faster than walkTop on his way, bends included: then everybody takes a little longer.
  const spot = ([, a, b, f], u) => { const w = u * u * (3 - 2 * u), x = a[0] + (b[0] - a[0]) * w, y = a[1] + (b[1] - a[1]) * w, k = f ? f(w, x, y) : [0, 0]; return [x + k[0], y + k[1]]; }; let far = 0;
  for (const x of set) for (let i = 0, p = spot(x, 0); i < 40; i++) { const q = spot(x, (i + 1) / 40); far = Math.max(far, Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } ms = Math.min(4300, Math.max(ms, far * 40 / __ru.walkTop * 1e3));
  const go = () => {
    if (id !== __ruSlide) return; if ($game.P !== P || !["pre", "motion"].includes($game.phase)) { __ruSet = null; return; }
    const n = performance.now(); gone += Math.min(34, n - seen); seen = n; const u = Math.min(1, gone / ms), w = u * u * (3 - 2 * u);   // a slow picture never makes anybody jump
    for (const [e, a, b, f] of set) { const x = a[0] + (b[0] - a[0]) * w, y = a[1] + (b[1] - a[1]) * w, k = f ? f(w, x, y) : [0, 0]; e.p = [x + k[0], y + k[1]]; }
    if (u < 1) return void requestAnimationFrame(go); $game.msShift = performance.now(); const then = __ruSet?.then; __ruSet = null; then && then();
  };
  go();
}
// Groups in the menu: Quick, Deep, Screen, Run (through the middle), Wide and Option.
function __ruTab(x) { const l = __vs.groups(), i = l.findIndex((g) => g.k === __vs.group); __vs.audibles(typeof x === "string" ? x : l[(i + x + l.length) % l.length].k); $draw(); }
function __ruArt(J, art) {
  if (!art) return null;
  const pt = (q) => `${q[0].toFixed(1)},${(25 - q[1]).toFixed(1)}`, men = [...art.recs, ...(art.rb ? [art.rb] : []), ...(art.qb ? [{ at: art.qb[0], path: art.qb }] : [])], out = [];
  for (const [i, p] of (art.pull ?? []).entries()) out.push(J.jsx("polyline", { points: p.map(pt).join(" "), strokeDasharray: "1 .6" }, "p" + i));
  if (art.eye) out.push(J.jsx("circle", { cx: art.eye[0], cy: 25 - art.eye[1], r: 1.5, strokeWidth: .7 }, "ey"));   // the man to watch
  if (art.keep) out.push(J.jsx("polyline", { points: art.keep.map(pt).join(" "), strokeDasharray: ".5 1" }, "kp"));
  if (art.gold) { const p = art.gold, z = p.at(-1), y = p.at(-2), l = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1, a = (z[0] - y[0]) / l, b = (z[1] - y[1]) / l; out.push(J.jsx("polyline", { points: p.map(pt).join(" "), strokeWidth: 1.7 }, "gd"), J.jsx("path", { d: `M${pt([z[0] + a * 2.2, z[1] + b * 2.2])}L${pt([z[0] - b * 1.9, z[1] + a * 1.9])}L${pt([z[0] + b * 1.9, z[1] - a * 1.9])}Z`, fill: "currentColor", stroke: "none" }, "gh")); }
  if (art.fake) out.push(J.jsx("polyline", { points: art.fake.map(pt).join(" "), strokeDasharray: ".5 1", opacity: .8 }, "fk"));
  for (const [i, [a, b]] of (art.blocks ?? []).entries()) out.push(J.jsx("path", { d: `M${pt(a)}L${pt(b)}M${pt([b[0] - .8, b[1]])}L${pt([b[0] + .8, b[1]])}`, opacity: .6 }, "b" + i));
  // A curl or comeback turns back only a little. Drawn that small it is a blot, so open the hook up.
  const hook = (p) => {
    let k = 0; p.forEach((q, i) => { if (q[1] > p[k][1]) k = i; });
    const t = p[k], z = p[p.length - 1], dx = z[0] - t[0], dy = t[1] - z[1];
    if (dy < .4 || k === 0 || Math.hypot(dx, dy) > 7) return p;
    return [...p.slice(0, k + 1), [t[0] + (Math.sign(dx) || Math.sign(26.65 - t[0])) * Math.max(3.6, Math.abs(dx)), t[1] - Math.max(3.2, dy)]];
  };
  (art.bl ?? []).forEach(([a, b], i) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, n = [-y / l * 1.5, x / l * 1.5]; out.push(J.jsx("polyline", { points: [a, b, [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]]].map(pt).join(" ") }, "k" + i)); });   // a block: a line with a bar across the end
  men.forEach((m, i) => {
    if (m.path?.length > 1) {
      const p = art.blocks ? m.path : hook(m.path), z = p[p.length - 1], y = p.slice(0, -1).reverse().find((q) => Math.hypot(q[0] - z[0], q[1] - z[1]) > 1) ?? p[0], a = Math.atan2(z[1] - y[1], z[0] - y[0]), n = art.blocks ? 1.5 : 2.2, w = (d) => pt([z[0] - n * Math.cos(a + d), z[1] - n * Math.sin(a + d)]);
      out.push(J.jsx("polyline", { points: p.map(pt).join(" ") }, "r" + i), J.jsx("polyline", { points: `${w(.6)} ${pt(z)} ${w(-.6)}` }, "a" + i));
    }
    out.push(J.jsx("circle", { cx: m.at[0], cy: 25 - m.at[1], r: art.blocks ? .7 : 1.1, fill: "currentColor" }, "m" + i));
  });
  return J.jsxs("svg", { viewBox: art.blocks ? "10.65 14.4 32 19.8" : "0 0 53.3 33", className: "ru-art", fill: "none", stroke: "currentColor", strokeWidth: art.blocks ? .6 : 1, "aria-hidden": "true", children: [J.jsx("path", { d: "M0 25H53.3", strokeWidth: .4, opacity: .5 }, "los"), ...[-2, -1, 0, 1, 2].map((k) => J.jsx("rect", { x: 26.65 + k * 2.2 - .6, y: 25.4, width: 1.2, height: 1.2, fill: "currentColor", stroke: "none", opacity: .5 }, "l" + k)), ...out] });
}
// The button for E (tuck.mjs), also on a phone: there you drag to steer him.
function __ruTake(J) {
  const G = $game, P = G.P; if (P?.ru?.read) return __scoButton(J); if (G.mode !== "vs" || G.phase !== "live" || !P || P.ru || P.ruCall || !__pkCan()) return null;
  return J.jsxs("button", { type: "button", className: "btn ghost ru-go", disabled: !!P.tk, "aria-keyshortcuts": "E", onPointerDown: (e) => { e.stopPropagation(); if (G.P === P) __tkGo(); }, onClick: (e) => { if (!e.detail && G.P === P) __tkGo(); }, children: ["Tuck and run ", J.jsx("kbd", { "aria-hidden": "true", children: "E" })] }, "rugo");
}
// One button instead of the site's Base and Max protect pair: dark when they stay in.
function __ruProtCan() { const G = $game, wait = typeof __moMay === "function" && __moMay(); return (G.phase === "pre" || wait) && !__rcOn() && (G.prot === "max" || G.P.look !== "empty" && !G.P.con?.ro); }
function __ruProt() { const G = $game, go = () => { const at = __ruAt(), busy = __ruBusy(); $protect(G.prot === "max" ? "base" : "max"); __ruWalk(at, __ruOn(at, busy)); $draw(); }; if (!__ruProtCan()) return; typeof __moWait === "function" && __moWait(go, "Protection") || go(); }
function __ruButtons(J) {
  if (!__ruMine() && $game.phase !== "motion") return null;
  const wait = typeof __moMay === "function" && __moMay(), kbd = (k) => J.jsx("kbd", { "aria-hidden": "true", children: k }), list = __ruShown() ? __ruList() : null;
  return J.jsxs(J.Fragment, { children: [
    __rcButton(J, kbd),
    J.jsxs("button", { type: "button", className: "btn ghost ru-aud", disabled: $game.phase !== "pre" && !wait, "aria-expanded": __ruShown(), "aria-keyshortcuts": "Q", onClick: (e) => { e.currentTarget.blur(); wait && __moWait(__ruAudible, "Audible") || __ruAudible(); }, children: ["Audible ", kbd("Q")] }),
    J.jsxs("button", { type: "button", className: "btn ghost pr-b", disabled: !__ruProtCan(), "aria-pressed": $game.prot === "max" && !__rcOn(), title: __rcOn() ? "For passes only" : "The tight end and the back stay in to block", "aria-keyshortcuts": "P", onClick: (e) => { e.currentTarget.blur(); __ruProt(); }, children: ["Max protect ", kbd("P")] }),
    !list && $game.P && __rcNote(J, kbd),
    list && J.jsx("div", { className: "ru-menu", role: "group", "aria-label": "Change the play", children: [J.jsxs("div", { className: "ru-tabs", role: "tablist", "aria-label": "Kind of play", children: [...__vs.groups().map((g) => J.jsx("button", { type: "button", role: "tab", "aria-selected": g.k === __vs.group, onClick: (e) => { if (e.detail) e.currentTarget.blur(); __ruTab(g.k); }, children: g.n }, g.k)), kbd("E"), J.jsx("button", { type: "button", className: "ru-shut", onClick: (e) => { e.currentTarget.blur(); __ruAudible(); }, children: "Close" }, "shut")] }, "tabs"), ...list.map((x, i) => J.jsxs("button", { type: "button", "aria-pressed": x.on, className: x.on ? "on" : "", onClick: (e) => { if (e.detail) e.currentTarget.blur(); __ruPick(i); }, children: [__ruArt(J, x.art), J.jsxs("b", { children: [J.jsx("span", { children: x.n }), kbd(i + 1)] }), J.jsx("small", { children: x.t })] }, x.ck))] }),
  ] });
}
function __ruHelp(J) {
  const li = (b, t) => J.jsxs("li", { children: [J.jsx("b", { children: b }), " " + t] }, b);
  return J.jsxs("details", { className: "fold", open: $game.mode === "vs" && $game.screen === "game", children: [J.jsxs("summary", { children: ["Player vs Computer ", J.jsx("span", { children: "the buttons" })] }), J.jsx("ul", { className: "h-list", children: [
    li("Motion.", "Some of your men move. If defenders go along it’s man, if they stay it’s zone. Press again for another. You may snap while one man still runs across: his man has to chase him, but you see less. On a run they come to block."),
    li("Pass or Run.", "Switches the field between your pass and your run. The dark half is the one you snap. A run is drawn as one gold arrow. Drag, or A and D, to steer."),
    li("Flip.", "Turns the play around, left for right."),
    li("Play fake.", "Fakes the run, then passes. It pulls the linebackers up, but you throw later."),
    li("Tuck and run.", "During a pass play, press E or the button. He puts the ball under his arm and runs, and cannot throw any more. Steer with W, A, S and D, or drag."),
    li("Audible.", "Other plays for the men on the field: quick, deep, screens and runs."),
    li("Big.", "Three tight ends come in. Good for short yards. If big men come to stop them (LB), throw. If small men stay, run."),
    li("Option.", "You decide after the snap. Watch the man with the white ring. On a read option, press E or Keep it if he chases your back. On a run or pass play, throw if he goes to the run. Do nothing and it is a hand off."),
    li("Max protect.", "The tight end and the back stay in to block. More time, fewer men to throw to."),
    li("Their ball.", "Pick a defense and watch, or skip the drive."),
  ] })] }, "vshelp");
}
// The list sits between the field and the buttons and the field makes room, so it never covers a player. On a phone held upright it opens under the buttons.
const __ruCss = "#root .ctrl .pre{flex-wrap:wrap}html.qfs #root .ctrl .pre>.btn{white-space:nowrap;padding-left:8px;padding-right:8px}.ru-now{flex:1 1 100%;order:-1;margin:0;text-align:center}.ru-go{display:block;margin:4px auto 0;min-width:120px;align-self:center;touch-action:none;white-space:nowrap}@media (max-height:480px){#root .ctrl .pre .ru-now{flex:0 0 auto;order:0}.ru-now p{display:none}}.ru-menu{flex:1 1 100%;order:-1;box-sizing:border-box;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0 6px}.ru-menu>button{display:grid;grid-row:span 3;grid-template-rows:auto auto 1fr;grid-template-rows:subgrid;gap:4px;align-items:start;text-align:left;font:inherit;border:0;border-radius:0;padding:8px 10px;cursor:pointer;background:var(--soft);color:var(--ink)}.ru-menu b{display:flex;justify-content:space-between;gap:4px;font-size:13px;line-height:1.25}.ru-menu kbd{flex:none;align-self:start;margin:0!important}.ru-menu small{font-size:12px;line-height:1.2}.ru-art{width:100%;height:auto;max-height:92px;display:block}.ru-menu>button.on{background:var(--ink);color:var(--bg)}.ru-tabs{grid-column:1/-1;display:flex;align-items:center;gap:4px;padding-bottom:6px}.ru-tabs button{font:inherit;font-size:13px;line-height:1;border:0;border-radius:0;padding:8px 12px;min-height:32px;cursor:pointer;background:none;color:var(--ink);opacity:.65}.ru-tabs button[aria-selected=true]{background:var(--soft);opacity:1;box-shadow:inset 0 -2px var(--ink)}.ru-tabs kbd{align-self:center}"
  + "@media (hover:hover){.ru-menu>button:not(.on):hover{outline:2px solid var(--ink);outline-offset:-2px}}"
  + "@media (min-width:641px) and (min-height:521px){html:not(.qfs) #root .game .stage:has(.ru-menu) .screen{max-height:calc(100vh - 476px);min-height:160px}}"
  + "@media (min-width:761px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:292px}html.qfs #root .stage>.ctrl .pre:has(.ru-menu){flex:1 1 100%;max-width:900px}html.qfs #root .stage>.ctrl:has(.ru-menu){align-items:flex-end}}"
  + "@media (min-width:761px) and (max-width:1100px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:336px}}"
  + "@media (max-width:640px){#root .ctrl .pre{gap:6px}#root .ctrl .pre>.btn{padding-left:4px;padding-right:4px;font-size:clamp(12px,3.6vw,15px)!important;white-space:nowrap;flex:1 1 auto!important}.ru-menu{order:9;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 6px}.ru-menu>button{padding:6px 6px 8px;gap:3px}.ru-menu b,.ru-menu small{font-size:12px}.ru-menu kbd{display:none}html:not(.qfs) #root .stage:has(.ru-menu) .screen{width:calc(100% + 28px);max-height:max(166px,calc(100vh - 582px))}#root .stage:has(.ru-menu) .prot{display:none}}"
  + "@media (max-width:480px){.ru-tabs{gap:1px;justify-content:space-between}.ru-tabs button{padding:8px 5px}}@media (max-width:640px) and (min-height:701px){.ru-menu:has(>button:nth-of-type(4):last-of-type){grid-template-columns:repeat(2,minmax(0,1fr))}}"
  + "@media (max-width:640px) and (max-height:700px){.ru-menu small,#root .vs-opts small{display:none}.ru-menu .ru-art{height:42px}.ru-menu>button{padding:4px 6px}#root .stage .whistle .wcoach{line-height:1.25}.ru-tabs{padding-bottom:0}html.qfs #root .game .stage:has(.ru-menu){--strip:304px}}"
  + "@media (max-width:400px) and (max-height:600px){.ru-menu .ru-art{height:30px}.ru-menu b{line-height:1.12}.ru-tabs{gap:0;justify-content:space-between}.ru-tabs button{min-height:28px;padding:6px 3px;font-size:12px}html:not(.qfs) #root .stage:has(.vs-opts) .screen{width:calc(100% + 28px);max-height:calc(100vh - 384px)}#root .ctrl:has(.whistle){margin-top:4px;padding-top:0}#root .whistle{gap:8px 10px!important;margin-top:0;padding-top:0}#root .whistle .wcoach{margin:0!important;font-size:14px}}"
  + "@media (max-width:760px) and (min-height:481px){html.qfs #root .stage:has(.ru-menu){--strip:424px}html.qfs #root .stage>.ctrl:has(.ru-menu){max-height:none}html.qfs .ru-menu{order:9}}"
  + "@media (max-height:480px) and (min-width:641px){html:not(.qfs) #root .game .stage.stage:has(.ru-go) .screen{max-height:calc(100vh - 209px)!important;min-height:140px!important}}"   // a phone on its side: the button to tuck the ball stays in sight
  + ".ru-tabs .ru-shut{display:none}@media (max-height:480px){.ru-tabs .ru-shut{display:block}#root .ctrl .ru-go{min-height:38px!important;height:38px;padding-top:4px;padding-bottom:4px}#root .ctrl .pre>.btn{padding-left:4px;padding-right:4px;font-size:14px;white-space:nowrap;min-width:max-content}.ru-menu{order:9;grid-template-columns:auto repeat(5,minmax(0,1fr))}.ru-tabs{grid-column:1;grid-row:1/span 3;display:grid;grid-template-columns:auto auto;grid-auto-rows:1fr;align-items:stretch;gap:0;padding:0}.ru-tabs button{min-height:0;padding:0 7px;text-align:left}.ru-tabs kbd{display:none}.ru-menu>button{padding:4px 8px}.ru-menu small{display:none}.ru-menu b{font-size:12px}.ru-menu .ru-art{height:54px}html.qfs #root .stage:has(.ru-menu){--strip:122px}html.qfs #root .stage>.ctrl:has(.ru-menu){flex-wrap:wrap;max-height:none}html.qfs #root .stage>.ctrl .pre:has(.ru-menu){flex:1 1 100%;max-width:none;order:-2}#root .stage>.ctrl:has(.ru-menu) .prot,#root .ctrl .pre:has(.ru-menu)>.btn{display:none}}"
  // On a phone "Next snap" comes first and the words below it, so a long text never pushes it off the screen.
  + "@media (max-width:640px) and (min-height:481px){html.vs #root .whistle{display:flex;flex-direction:column;align-items:stretch}html.vs #root .whistle .wbtn{order:-1}html.vs #root .whistle .wsum{flex-wrap:nowrap;gap:8px}html.vs #root .whistle .wtag{flex:1 1 0;min-width:0}html.vs #root .whistle .wsum .lnk{white-space:nowrap;padding-inline:0}}"
  + "@media (max-width:374px){html.vs #root .whistle .wtag{display:none}}@media (max-width:480px){#root .ctrl .pre:has(.ru-menu) .rc-snr{display:none}}"
  + "@media (max-width:640px){html.vs #root .throws b{font-size:clamp(11px,3.5vw,17px)!important;letter-spacing:-.3px}html.vs #root .throws small{font-size:11px;line-height:1.1;white-space:normal;overflow:visible}html.vs #root .throws button{padding-left:2px;padding-right:2px}}"
  // Six buttons: one row where there is room, else three over three.
  + "html.vs #root .ctrl .prot{display:none!important}#root .ctrl .pre>.pr-b[aria-pressed=true]{background:var(--ink)!important;color:var(--bg)!important;border-color:var(--ink)!important}#root .ctrl .pre>.pr-b[aria-pressed=true] kbd{color:inherit;border-color:currentColor}"
  + "@media (max-width:1100px) and (min-height:481px){html.vs #root .ctrl .pre:has(.pr-b):not(:has(.ru-menu)){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}html.vs #root .ctrl .pre:has(.pr-b):not(:has(.ru-menu))>.btn{min-height:46px;font-size:clamp(12px,3.7vw,14px)!important}html.vs #root .ctrl .pre>.ru-now{grid-column:1/-1}#root .ctrl .pre:has(.ru-menu)>:is(.pr-b,.pa-b){display:none}}";
if (typeof document !== "undefined" && document.head) {
  const css = document.createElement("style");
  css.textContent = __ruCss;
  document.head.append(css);
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !__ruMine() || e.target?.closest?.("input,textarea,select") || document.querySelector("[role=dialog],.modal")) return;
    const k = e.key.toLowerCase(), eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === "h") { eat(); __rcToggle(); } else if (k === "q") { eat(); __ruAudible(); } else if (k === "p") { eat(); __ruProt(); }
    else if (k === "e" && __ruShown()) { eat(); __ruTab(1); }
    else if (__ruShown() && /^[1-5]$/.test(k)) { eat(); __ruPick(+k - 1); } else if (__ruShown() && k === "escape") { eat(); __ruOpen = null; $draw(); }
  }, true);
  // Phone or mouse: drag left or right to steer the runner.
  let id = null, x0 = 0; const runs = () => !!$game.P?.ru && $game.phase === "after" || $game.phase === "live" && !!$game.P?.tk, him = () => $game.P?.ru ?? $game.P?.tk;
  window.addEventListener("pointerdown", (e) => { if (runs() && e.target.closest?.(".game") && !e.target.closest("button,a")) { id = e.pointerId; x0 = e.clientX; } }, true);
  window.addEventListener("pointermove", (e) => { if (e.pointerId === id && runs()) { const d = (e.clientX - x0) / 36; him().steer = Math.max(-1, Math.min(1, d)); if (Math.abs(d) > 1.6) x0 = e.clientX - Math.sign(d) * 58; } }, true);
  // Without this a phone takes the drag for scrolling.
  window.addEventListener("touchmove", (e) => { if (id !== null && runs() && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, (e) => { if (e.pointerId === id) { id = null; if (him()) him().steer = 0; } }, true);
}
}
