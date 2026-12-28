// Star players in Player vs Computer: two on each team, better than the rest at what they do. Goes on after grades.mjs. Written up in STARS.md.
// Their numbers feed the rules that already decide a play: speed, reaction, reach, contested catches, tackles, blocks, the pocket and the wind-up.
// A game without stars (or saved before they existed) plays exactly as before.
import { bags, moves } from "./routes.mjs";
export const stars = {
  // 0 to 99. skill: running routes, or covering. The quarterback has accuracy and release instead.
  base: { speed: 82, hands: 80, skill: 80, power: 72 },
  // names: yours first, the computer gets one of the other two. All made up.
  off: {
    deep: { n: "Deep threat", full: "fast receiver", w: "Receiver. Runs past people on long routes.", names: ["Fenwick", "Dashwell", "Tolland"], speed: 98, hands: 82, skill: 85, power: 68 },
    hands: { n: "Sure hands", full: "sure-handed receiver", w: "Receiver. Catches it with a man on him.", names: ["Oakden", "Pellam", "Wexley"], speed: 85, hands: 98, skill: 96, power: 82 },
    te: { n: "Tight end", w: "Big target. Wins the ball in a crowd.", names: ["Hulbert", "Bramhall", "Cragwell"], speed: 84, hands: 90, skill: 86, power: 96 },
    rb: { n: "Running back", w: "Breaks tackles on handoffs and short passes.", names: ["Rudwick", "Coldren", "Barlock"], speed: 93, hands: 88, skill: 80, power: 90 },
    qb: { n: "Quarterback", w: "Quicker and more accurate, and harder to catch when he runs.", names: ["Ellwood", "Whitcroft", "Tarrow"], accuracy: 96, release: 95, speed: 94, power: 80 },
  },
  def: {
    corner: { n: "Corner", full: "shutdown corner", w: "Hard to get open on. Often follows their star.", names: ["Quillam", "Shadwell", "Hasker"], speed: 94, hands: 84, skill: 97, power: 74 },
    safety: { n: "Safety", full: "ball hawk safety", w: "Reads the passer's eyes and picks off long throws.", names: ["Hawksby", "Renfold", "Corrick"], speed: 93, hands: 97, skill: 90, power: 80 },
    rusher: { n: "Pass rusher", full: "pass rusher", w: "Gets to the passer sooner.", names: ["Stormont", "Brandle", "Krell"], speed: 90, hands: 70, skill: 60, power: 97 },
    lb: { n: "Linebacker", full: "linebacker", w: "Tackles, and covers the middle.", names: ["Garrick", "Hollern", "Thornby"], speed: 93, hands: 78, skill: 90, power: 95 },
  },
  // Mike Macdonald's defense when you have the ball: every man is a star at his own job. The one shown on the card (def) leads them.
  all: {
    level: "mac",
    more: { nickel: { n: "Nickel back", full: "nickel", speed: 94, hands: 86, skill: 94, power: 82 }, inside: { n: "Inside lineman", full: "inside lineman", speed: 86, hands: 70, skill: 60, power: 98 } },
    share: { corner: .34, nickel: .34, safety: .34, lb: .34, rusher: .36, inside: .36 }, lead: .65,   // eleven of them together: each gets this much of what a lone star would, the leader more
    names: { back: ["Averley", "Brockhurst", "Caddick", "Dellaway", "Eastham", "Fallowby"], safety: ["Gadsby", "Harcastle", "Inchley", "Jarrold"], lb: ["Kettleby", "Lindrick", "Marrick", "Netherby"], edge: ["Ormsby", "Pickerill", "Quenby", "Ravensby"], inside: ["Stainmore", "Tunstead", "Ulverby", "Vexford"] },
    open: { man: .05, zone: .03, deep: .02 },    // how much less open everybody is
    rush: { clock: .23, beat: .55, most: .35, sooner: .28 },   // for every point of power of the men who rush: seconds less for you, and how often one of them gets there even sooner
  },
  spots: {   // how much each route suits him, to decide where he lines up
    deep: { go: 1, post: 1, corner: .9, seam: .95, sluggo: 1, outup: 1, wheel: .8, fade: .9, deepover: .9, sail: .6, xcross: .5, dig: .45, comeback: .4 },
    hands: { dig: 1, curl: .95, xcross: 1, out: .9, comeback: .9, slant: .85, stick: .8, sail: .8, shallow: .7, hitch: .7, deepover: .7, corner: .6, post: .5, seam: .4 },
  },
  follow: { rookie: .4, pro: .6, allpro: .8, mac: 1, yours: .8 },          // how often the computer's corner lines up over your star receiver
  double: { rookie: .12, pro: .2, allpro: .25, mac: .3, yours: .35 }, doubleMore: 1.5,   // how often he gets a second man, and how much that grows when you keep throwing to him
  man: 1, zone: .6,                                              // how much a star corner counts in man and in zone
};

const N = "[\\w$]+";

export function addStars(js) {
  if (!js.includes("function __mvResult(") || !js.includes("function __grFine(")) throw new Error("stars: add movement and grades first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`stars: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); };
  // Our own add-ons: plain text, exactly once.
  const put = (what, from, to) => { const n = js.split(from).length - 1; if (n !== 1) throw new Error(`stars: expected one "${what}", found ${n}`); js = js.replace(from, () => to); };

  // ---- drawing up the play: his pace, how open everybody is, and what a throw to each man is worth. The best read, the trap and the odds all come from this.
  edit("pace", `(Object\\.assign\\((${N}),(?:__pbRun\\()?${N}\\(${N},(?:\\(?${N}\\.v\\?\\?)?8\\.4\\)?)(\\)(?:,${N}\\))?\\),${N}\\.od\\)?)`, (m) => `${m[1]}*__stPace(e,${m[2]})${m[3]}`);
  edit("back's pace", `(\\.\\.\\.${N}\\(a,7\\.6)(\\),yac)`, (m) => `${m[1]}*__stPace(e,null)${m[2]}`);
  if (js.includes("function __pbBack(")) put("back's pace, own play book", "...__pbT.walk(path, 7.6)", "...__pbT.walk(path, 7.6 * __stPace(e, null))");
  const g = find("defense call", `return\\{ok:[\\s\\S]{0,700}?,pk:(${N}),sn:e,`)[1];
  edit("openness", `((${N})\\.g="C",)(${N}\\(\\2\\),e\\.hz)`, (m) => `${m[1]}__stOpen(e,${m[2]},${g}),${m[3]}`);
  edit("value", `(e\\.pick=${N}\\(n\\.ip\\*\\(1\\+5\\*\\(1-${N}\\(e\\.a\\)\\)\\),\\.004,\\.2\\)\\)),(e\\.conv=)`, (m) => `${m[1]},__stCat(e,t),${m[2]}`);
  edit("covered", `(${N})\\.a=Math\\.min\\(\\1\\.a,\\.45\\)`, (m) => `${m[1]}.a=Math.min(${m[1]}.a,.45+__stEdge(${m[1]}))`);
  edit("play", `(return)(\\{ok:${N},prot:${N}\\?"max":"base",look:[\\s\\S]{0,700}?ents:\\[[^\\]]*\\]\\})(\\}function)`, (m) => `${m[1]} __stDone(${m[2]})${m[3]}`);
  edit("his name", `(=\\(e,t=${N}\\)=>)(e==="X"\\|\\|e==="Z"\\?e:)`, (m) => `${m[1]}t._?.[e]?t._[e]:${m[2]}`);
  edit("back's tag", `t:(P\\?t\\.ck\\?t\\.look==="empty"\\?"RB  Quick out":"RB  Checkdown":"RB  Block":"RB"),short:"RB"`, (m) => `t:(${m[1]}).replace("Block",t.con?.ro?__scoTag(t):"Block").replace("RB",t.lab.R),short:t.lab.R`);
  edit("stars on tags", `(\\.fillText\\(${N}\\.t,${N}\\.x,${N}\\.y\\+\\.5\\)\\}\\)),(${N}=e\\.filter\\(${N}=>${N}\\.id\\))`, (m) => `${m[1]},__stBadges(e,n),${m[2]}`);
  put("stars at their feet", "__moTags();__slAir();", "__moTags();__stFeet();__slAir();");
  edit("help", `(${N})\\.jsxs\\("details",\\{className:"fold",children:\\[\\1\\.jsxs\\("summary",\\{children:\\["Reading the defense "`, (m) => `__wrHelp(${m[1]}),__stHelp(${m[1]}),${m[0]}`);

  // ---- how receivers run their routes (routes.mjs)
  const hands = find("press or off", `,\\[(${N}),(${N})\\]=(e\\.hv\\?[\\s\\S]{0,160}?),(${N})=e\\.cb\\?0:\\2,`)[3];
  edit("route moves", `(,${N}=Math\\.min\\(r\\.togo,20\\);)((${N})\\.forEach\\()`, (m) => `${m[1]}__wrPlan(e,${m[3]},${g},(()=>{const q=${hands};return e.cb?0:q[1]})()),${m[2]}`);
  edit("route moves, openness", `__stOpen\\(e,(${N}),${N}\\)`, (m) => `${m[0]},__wrOpen(e,${m[1]})`);
  edit("route moves, one open man", `\\.45\\+__stEdge\\((${N})\\)`, (m) => `${m[0]}+__wrEdge(${m[1]})`);
  edit("route as it is run", `(&&(${N})\\.art\\|\\|)\\2\\.path(?=,${N}\\(n\\)\\))`, (m) => `${m[1]}__wrLine(${m[2]})`);
  // ---- movement.mjs
  put("receiver", "function __mvRec(P, o) {", "function __mvRec(P, o) { return __stRec(o, __mvRec0(P, o)); }\nfunction __mvRec0(P, o) {");
  put("man coverage, off, after a move", "if (P.sn.sh && e.pre[1]", "if (P.sn.sh && !e.wr?.ran && e.pre[1]");
  put("man coverage, after a move", "lag = __mg2.follow(r, t, P), u", "lag = __wrGap(e, r, t, __mg2.follow(r, t, P)), u");
  put("man coverage", "to = [lag[0] + (r.p[0] - lag[0]) * u, lag[1] + (r.p[1] - lag[1]) * u], was = e.mt", "to = __stClose(e, r, [lag[0] + (r.p[0] - lag[0]) * u, lag[1] + (r.p[1] - lag[1]) * u]), was = e.mt");
  put("second man", "if(__mvLive(e,t,n))", "if(__wrDef(e,t,n)||__stDouble(e,t,n)||__mvLive(e,t,n))");
  put("man coverage speed", "/ c.pull, c.top, c.a);", "/ c.pull, c.top * __stTop(e), c.a * __stTurn(e));");
  put("on the back", "/ .35, 7.8, __mv.def.a", "/ .35, 7.8 * __stTop(e), __mv.def.a");
  put("reaction", "return { d, lab, mine, wait,", "return { d, lab, mine, wait: wait * __stQuick(d) * (d === P.two && P.rec[P.st.id] === goal.o ? .45 : 1),");
  put("defender's speed", "top = c.top[k.lab] * __pbSlow(P, k.d), a = c.a[k.lab]", "top = c.top[k.lab] * __pbSlow(P, k.d) * __stTop(k.d), a = c.a[k.lab]");
  put("eyes", "Math.max(-most, Math.min(most, (k.x - z[0]) * c.share))", "Math.max(-most * __stEyes(e), Math.min(most * __stEyes(e), (k.x - z[0]) * c.share * __stEyes(e)))");
  put("reach", "lim = sp >= 4.5 ? c.dive : c.diveSlow,", "lim = (sp >= 4.5 ? c.dive : c.diveSlow) + __stReach(rec.o),");
  put("pick, nobody home", "luck(1) < .42 + hard", "luck(1) < .42 + hard + __stPick(d.d)");
  put("contested", ".15 * first + hard)", ".15 * first + hard - __stWin(P, rec.o, d.d) * (lurk ? .5 : 1) + (rec.o.dbl && near.some((k) => k.d === P.two) ? .35 : 0))");
  put("easy catch", "if (luck(2) < p) return", "p = __stSafe(rec.o, p); if (luck(2) < p) return");
  put("pick", "+ (lob ? .03 : 0) + hard ?", "+ (lob ? .03 : 0) + hard + __stPick(d.d) - (P.st?.o?.k === \"qb\" ? .03 : 0) ?");
  put("diving swat", "sk.lay * (1 - .6 * late) * (lob ? 1 : .8))", "sk.lay * (1 - .6 * late) * (lob ? 1 : .8)) - __stWin(P, rec.o, hand.d) * .5");
  put("run back", "const v = c.top * (T < slow ? .5 : 1); __mvGo(me, dir[0] * v, dir[1] * v, c.top, 13);", "const v = c.top * __stTop(d) * (T < slow ? .5 : 1); __mvGo(me, dir[0] * v, dir[1] * v, c.top * __stTop(d), 13);");
  put("after the catch", "sp: __mv.chase[lab] *", "sp: __stTop(d) * __mv.chase[lab] *");
  put("computer's aim", "* __mvLuck(P, 11))) * .75", "* __mvLuck(P, 11))) * .75 * __stMiss(P)");
  // ---- runs.mjs
  put("runner's speed", ": pace || (b.p[1] < 0 ? c.start : Math.min(c.speed + (b.k === \"rec\" ? .5 : 0), c.start + b.p[1] * .55)))", ": (pace || (b.p[1] < 0 ? c.start : Math.min(c.speed + (b.k === \"rec\" ? .5 : 0), c.start + b.p[1] * .55))) * __stRun(b))");
  put("tackle", "(c.tackle[m.lab] + c.second * k.tries", "(c.tackle[m.lab] + __stHit(d, b) + c.second * k.tries");
  put("blocks", "x.until = t + (h[0] + h[1] * k.rnd())", "x.until = t + __stShed(d) * (h[0] + h[1] * k.rnd())");
  put("block, pushed back", "* x.might * u, x.push[1] * x.might * u]", "* x.might * __stShed(d) * u, x.push[1] * x.might * __stShed(d) * u]");
  put("run read", "sp: c.def[lab] * lv[0] *", "sp: __stTop(d) * c.def[lab] * lv[0] *");
  put("run keyed", "P.ruCall.share ?? 0, P.ruCall,", "__stKeyed(P, P.ruCall), P.ruCall,");
  put("run chosen", "out.push({ id, s, w: w / (", "out.push({ id, s, w: w * __stLike(P, k, s) / (");
  put("passer's speed", "top: c.qb.top,", "top: c.qb.top * __stRun(P.qb),");
  put("chasing the passer", "sp: (c.def[lab] + .1 +", "sp: __stTop(d) * (c.def[lab] + .1 +");
  put("block on a scramble", "until: d ? t + .35 + .7 * k.rnd() : 0", "until: d ? t + __stShed(d) * (.35 + .7 * k.rnd()) : 0");
  put("tackler", "e.by = by.lab;", "e.by = by.lab; e.tk = by;");
  // ---- hitch.mjs, dragthrow.mjs, pocket.mjs
  put("wind-up", "  }\n  return w;\n}\nfunction __hitchStart", "  }\n  return w*__stArm(P.sn);\n}\nfunction __hitchStart");
  put("designed wind-up", "if(w<.02)return;\n  r.hw=w;", "w*=__stArm(sn);if(w<.02)return;\n  r.hw=w;");
  edit("drag wind-up", `const set = (Math\\.max\\(\\.3, run < \\.3[^\\n]*\\));`, (m) => `const set = G.t + (${m[1]} - G.t) * __stArm(P.sn);`);
  put("drag aim", "// Close to the sideline, a receiver can still keep his feet in.", "__stAim(P, to, T, wild);\n  // Close to the sideline, a receiver can still keep his feet in.");
  put("chasing him", "Math.max(0, late) * __pk.mad); }", "Math.max(0, late) * __pk.mad) + __stAfter(d); }");
  put("who gets free", "r.star === \"rusher\" ? luck(5 + i) * (P.beat ? 0 : .5) : luck(5 + i), r]", "r.sk ? luck(5 + i) * __stPush(r) : r.star === \"rusher\" ? luck(5 + i) * (P.beat ? 0 : .5) : luck(5 + i), r]");
  put("scramble drill", "const deep = g[1] > 40;", "const deep = g[1] > 40, run = c.run * __stFast(r);");
  put("scramble drill speed", ": c.run, w = l > .1 ? [x / l * Math.min(pace, c.run), y / l * Math.min(pace, c.run)]", ": run, w = l > .1 ? [x / l * Math.min(pace, run), y / l * Math.min(pace, run)]");
  // ---- words
  edit("who broke it up", `(__dvSay\\((${N}),)(${N}\\(${N}\\[\\2\\.pm\\.lab\\]\\?\\?"defender"\\))\\)`, (m) => `${m[1]}__stBy(${m[2]}.pm)||${m[3]})`);
  put("motion words", "function __moName(P, id) { const l = P.lab?.[id];", "function __moName(P, id) { const l = (P.lab0 ?? P.lab)?.[id];");
  put("coach", `coach = coach.filter(Boolean).join(" ");`, `coach = [coach[0], __wrNote(P, t, done), ...coach.slice(1), __stNote(P, t, done)].filter(Boolean).join(" ");`);

  const code = `\nvar __stT=${JSON.stringify(stars)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|proj|ctx|dpr|route)\b/g, "__sg.$1")}\nconst __wr=${JSON.stringify(bags)};\n${moves.toString().replace(/^function moves\(\) \{\n|\n\}$/g, "")}\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
function __stOf(k) { return k ? __stT.off[k] ?? __stT.def[k] ?? __stT.all.more[k] : null; }
function __stLuck(sn, n) { return Math.abs(Math.sin((sn.seed || 1) * 3.917 + n * 57.31) * 43758.5453) % 1; }
// How far a number is above an ordinary player's, in points out of 100.
function __stUp(e, what) { const s = e?.nums ?? (e?.star && __stT.off[e.star] || __stT.def[e?.star]); const u = s?.[what] ? (s[what] - __stT.base[what]) / 100 : 0; return e?.sk != null ? Math.max(0, u) * e.sk : u; }

// ---- who they are
// The computer's two, drawn anew for every game. Yours keep their names.
function __stDraw() { const one = (t) => { const k = Object.keys(t), a = k[Math.floor(Math.random() * k.length)]; return { k: a, n: t[a].names[1 + Math.floor(Math.random() * 2)] }; }; return { o: one(__stT.off), d: one(__stT.def) }; }
function __stMine(o, d) { return { o: { k: o, n: __stT.off[o].names[0] }, d: { k: d, n: __stT.def[d].names[0] } }; }
function __stGood(x) { const ok = (s, t) => s && Object.hasOwn(t, s.k) && typeof s.n === "string"; return !!x && ["you", "cpu"].every((p) => ok(x[p]?.o, __stT.off) && ok(x[p]?.d, __stT.def)); }
function __stWhat(s) { const t = __stOf(s.k); return (t.full ?? t.n).toLowerCase(); }
// For one snap: where your star receiver lines up, whether their corner goes with him, and whether he gets a second man.
function __stSnap(v, sn, routes) {
  if (!__stGood(v.stars)) return undefined;
  const them = v.poss === "you" ? "cpu" : "you", o = v.stars[v.poss].o, d = v.stars[them].d, fit = __stT.spots[o.k], lv = v.poss === "you" ? v.level : "yours";
  let id = o.k === "te" ? "Y" : o.k === "rb" ? "R" : null, best = -1;
  if (fit) ["X", "H", "Y", "Z"].forEach((k, i) => { if (k === "Y" || k === "H" && (sn.fm === "heavy" || sn.two) || k === "Z" && sn.two === "big") return; const s = (fit[routes[i]] ?? .2) + .25 * __stLuck(sn, i + 1); if (s > best) { best = s; id = k; } });
  const last = (v.poss === "you" ? v.hist : []).slice(-6), often = last.length ? last.filter((x) => x.st).length / Math.max(4, last.length) : 0;
  const all = v.poss === "you" && v.level === __stT.all.level ? (v.stars.all ??= 1 + Math.floor(Math.random() * 1e6)) : 0;   // which names they have, for the whole game
  return { o, d, ...(all ? { all } : {}), id, trav: __stLuck(sn, 6) < (__stT.follow[lv] ?? .6) ? 1 : 0, dbl: o.k !== "qb" && __stLuck(sn, 7) < (__stT.double[lv] ?? .2) + __stT.doubleMore * Math.max(0, often - .25) ? 1 : 0 };
}
// ---- all eleven (Mike Macdonald). His job on this snap decides his numbers, so a man who came on for somebody else has them too.
function __asJob(P, d) {
  if (d.lab !== "DL") return d.lab === "LB" ? "lb" : /^C[LR]$/.test(d.id) ? "corner" : /^[FS]S$/.test(d.id) ? "safety" : "nickel";
  const x = (e) => e.pre[0] - 26.65, s = Math.sign(x(d)); return Math.abs(x(d)) > 2.6 && !P.defs.some((e) => e !== d && e.lab === "DL" && x(e) * s > Math.abs(x(d))) ? "rusher" : "inside";
}
function __asHash(s) { let n = 7; for (const c of s) n = (n * 31 + c.charCodeAt(0)) % 99991; return n; }
function __asAll(P, seed) {
  const T = __stT.all, spot = { CL: ["back", 0], CR: ["back", 1], NB: ["back", 2], FS: ["safety", 0], SS: ["safety", 1], M: ["lb", 0], W: ["lb", 1], D0: ["edge", 0], D3: ["edge", 1], D1: ["inside", 0], D2: ["inside", 1] }, count = {}, lists = {};
  const mix = (g) => lists[g] ??= [...T.names[g]].map((n) => [__asHash(n + seed), n]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const at = (d) => { if (spot[d.id]) return spot[d.id]; const g = { DL: "inside", LB: "lb" }[d.lab] ?? "back", n = count[g] ??= g === "back" ? 3 : 2; count[g]++; return [g, n]; };
  // The leader has a place of his own. When he lines up in somebody else's, they trade.
  const L = P.std, [lg, li] = L ? at(L) : [], home = { corner: 1, rusher: L?.id === "D3" ? 1 : 0 }[P.st.d.k] ?? 0; for (const g in count) delete count[g];
  for (const d of P.defs) {
    const k = __asJob(P, d), [g, i] = at(d); if (d === L) { d.sk = T.lead; continue; }
    const l = mix(g); d.star = k; d.sk = T.share[k]; d.who = l[(g === lg && i === home ? li : i) % l.length];
    // Everybody a little different: up to two points either way.
    const n = __asHash(d.who); d.nums = Object.fromEntries(["speed", "hands", "skill", "power"].map((q, j) => [q, Math.min(99, __stOf(k)[q] + Math.floor(n / 5 ** j) % 5 - 2)]));
  }
}
// Part of something a lone star has in full.
function __asPart(d, full, none = 1) { return none + (full - none) * (d.sk ?? 1); }
// His name, for the words after a play. Only when all of them are stars.
function __stBy(d) { return d?.sk ? d.who : ""; }
function __stMade(P, e) {
  if (!P.st?.all) return "";
  if (e.kind === "sack") { const near = (x) => Math.hypot(x.p[0] - P.qb.p[0], x.p[1] - P.qb.p[1]), d = P.defs.find((x) => x.pl) ?? P.defs.filter((x) => x.role.r).sort((a, b) => near(a) - near(b))[0]; return d?.who ? ` ${d.who} got the sack.` : ""; }
  if (e.kind === "int" && e.pm?.who) return ` ${e.pm.who} picked it off.`;
  return e.kind === "pbu" && e.pm?.who ? ` ${e.pm.who} broke it up.` : e.run && e.yds <= 2 && !e.td && e.tk?.who ? ` ${e.tk.who} made the tackle.` : "";
}
// What the defense likes to play against him. It goes into the odds you are shown, too.
function __stCalls(pr, st) {
  const w = { deep: [.7, .85, 1.25, 1.2, 1, 1.2], hands: [1, .95, 1.1, 1.1, 1, 1], te: [1, .9, 1, .9, 1.1, 1.05], rb: [1, 1.1, .85, .85, 1.15, .95] }[st?.o?.k]; if (!w) return pr;
  const x = pr.map((p, i) => p * w[i]), sum = x.reduce((a, b) => a + b, 0); return x.map((p) => p / sum);
}

// ---- drawing up the play
function __stIsMan(sn) { return sn.cov === "c0" || sn.cov === "c1" || sn.cov === "c2m"; }
// The receiver their star corner plays over.
function __stCorner(sn) { const s = sn.st; return s?.d?.k !== "corner" ? null : s.trav && /^[XHZ]$/.test(s.id ?? "") ? s.id : __stLuck(sn, 8) < .5 ? "X" : "Z"; }
function __stPace(sn, x) {
  const s = sn.st; if (!s) return 1;
  if (!x) return s.o?.k === "rb" ? 1.06 : 1;
  if (s.o && x.id === s.id) x.star = s.o.k;
  if (__stCorner(sn) === x.id) x.cb = 1;
  return x.star ? 1 + .45 * __stUp(x, "speed") : 1;
}
function __stEdge(r) { return r.star && !r.dbl ? .04 : 0; }
function __stOpen(sn, r, call) {
  if (typeof __adOpen === "function") __adOpen(sn, r, call);   // what your last calls opened up (adapt.mjs)
  const s = sn.st; if (!s || r.blk || call.hot === r.id) return;
  const out = { X: "CL", Z: "CR", H: "NB" }[r.id], long = r.depth >= 14, late = r.a <= .25; let a = r.a;
  if (r.star && !late) a += long ? .9 * __stUp(r, "speed") + .3 * __stUp(r, "skill") : .25 * __stUp(r, "speed") + .8 * __stUp(r, "skill");
  const all = s.all ? __stT.all : null; if (all) a -= (__stIsMan(sn) ? all.open.man : all.open.zone) + (long && sn.cov !== "c0" ? all.open.deep : 0);
  if (r.cb && !call.rush.includes(out)) a -= .16 * (__stIsMan(sn) ? __stT.man : __stT.zone) * (all ? all.lead - all.share.corner : 1);
  if (all) r.hawk = 1;
  else if (s.d?.k === "safety" && long && sn.cov !== "c0") { a -= .06; r.hawk = 1; }
  if (!all && s.d?.k === "lb" && !long && /^(SLANT|CROSS|DIG|HITCH)$/.test(r.key) && /^[HY]$/.test(r.id)) a -= .14;
  r.dbl = 0; if (s.dbl && sn.cov !== "c0") { if (r.star) { r.dbl = 1; a = Math.min(a, .3); } else if (!late) a += .05; }
  r.a = Math.max(.05, Math.min(1, a));
}
// What a throw to him is worth: a star catches some of the covered ones, and a star defender takes some away.
function __stCat(r, trap) {
  if (trap) return;
  const shut = 1 / (1 + Math.exp(10 * (r.a - .6)));   // 1 when covered
  if (r.star && !r.dbl) { const w = Math.max(0, __stBall(r)); r.cat = Math.min(.95, r.cat + shut * (.8 * w + (r.depth >= 14 ? .5 * Math.max(0, __stUp(r, "speed")) : 0))); r.pick *= 1 - w; }
  if (r.cb || r.hawk) { r.cat *= 1 - .1 * shut; r.pick = Math.min(.25, r.pick * 1.3); }
}
// The second man stays with him: over the top on a long route, in front of him on a short one.
function __stDouble(e, t, P) {
  if (P.two !== e || t < Math.max(.5, (e.hold ? P.hold : 0) + .3) || e.shad || e.pl || !__mvOn()) return 0;
  const r = P.rec[P.st.id], at = $route(r, t + .3), long = e.role.z[1] > 14, q = P.qb.p, l = Math.hypot(q[0] - at[0], q[1] - at[1]) || 1;
  const to = long ? [at[0] + (Math.sign(26.65 - at[0]) || 1) * .7, at[1] + 1.3] : [at[0] + (q[0] - at[0]) / l * 1.1, at[1] + (q[1] - at[1]) / l * 1.1];
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) * 120, (e.p[1] - e.lp[1]) * 120] : [0, 0] };
  __mvTo(s, to, .3, 9.1 * __stTop(e), 16); e.p = s.p; return 1;
}
// Everybody is on the field: say who is who.
function __stDone(P) { return __wrDone(__stDone0(P)); }
function __stDone0(P) {
  if (typeof __adDone === "function") __adDone(P);
  const s = P.sn.st; if (!s) return P;
  P.st = s; const by = (id) => P.defs.find((d) => d.id === id), rush = (id) => !!by(id)?.role.r, me = P.rec[s.id];
  P.lab0 = P.lab; if (s.id) P.lab = { ...P.lab, [s.id]: s.o.n, _: { ...P.lab._, [s.id]: s.o.n } };
  if (me) me.star = s.o.k; if (s.o.k === "rb") P.rb.star = "rb"; if (s.o.k === "qb") P.qb.star = "qb";
  const k = s.d.k, id = k === "corner" ? { X: "CL", Z: "CR", H: "NB" }[__stCorner(P.sn)] : k === "safety" ? (rush("FS") ? "SS" : "FS") : k === "lb" ? (rush("M") && !rush("W") ? "W" : "M") : ((__stLuck(P.sn, 9) < .5) === rush("D0") || !rush("D3") ? "D0" : "D3");
  const d = P.std = by(id); if (d) { d.star = k; d.who = s.d.n; }
  if (s.all) __asAll(P, s.all);
  // The second man: whoever plays an area near his route leaves it for him. Before the snap he already leans that way.
  if (me?.dbl && !me.blk) {
    const at = $route(me, me.o + .15), list = P.defs.filter((x) => x.role.z && !x.role.r && x.lurk == null).map((x) => [x, Math.hypot(x.role.z[0] - at[0], x.role.z[1] - at[1]) + (x.close == null || P.recs[x.close] === me ? 0 : 3)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]), h = list[0];
    if (h) { const two = list[1]; if (!__stIsMan(P.sn) && two && two.close == null) two.close = P.recs.indexOf(me); h.close = P.recs.indexOf(me); me.closer = P.two = h; const x = me.path[0][0] - h.pre[0]; h.pre = [h.pre[0] + Math.sign(x) * Math.min(2.2, Math.abs(x) * .2), h.pre[1]]; h.p = [h.pre[0], h.pre[1]]; }
    else me.dbl = 0;
  }
  // The rush gets home sooner. Seven blockers can handle him.
  if (s.all) { if (P.prot !== "max") { const c = __stT.all.rush, u = P.defs.reduce((a, x) => a + (x.role.r ? Math.max(0, __stUp(x, "power")) : 0), 0); P.beat = __stLuck(P.sn, 10) < Math.min(c.most, c.beat * u) ? 1 : 0; P.clockT = Math.max(1.7, P.clockT - Math.min(.2, c.clock * u) - (P.beat ? c.sooner : 0)); } }   // every man who rushes adds his part
  else if (k === "rusher" && P.prot !== "max") { P.beat = __stLuck(P.sn, 10) < .4 ? 1 : 0; P.clockT = Math.max(1.7, P.clockT - (P.beat ? .5 : .15)); }
  if (s.o.k === "qb") P.clockT += .15;
  return P;
}

// ---- how they play
function __stFast(o) { return o.star ? 1 + .55 * __stUp(o, "speed") : 1; }
function __stRec(o, r) { return o.star ? { ...r, top: r.top * __stFast(o), a: r.a * (1 + .8 * Math.max(0, __stUp(o, "skill"))) } : r; }
function __stTop(d) { return d.star ? 1 + ({ rusher: .8, inside: .8, lb: 1 }[d.star] ?? .5) * __stUp(d, "speed") : 1; }
function __stQuick(d) { return d.star ? __asPart(d, { corner: .7, nickel: .7, safety: .65, lb: .5 }[d.star] ?? 1) : 1; }
function __stTurn(d) { return d.star === "corner" || d.star === "nickel" ? __asPart(d, 1.25) : 1; }
function __stAfter(d) { return d.star === "rusher" ? .8 * (d.sk ?? 1) : d.star === "inside" ? .6 * d.sk : 0; }
// All stars up front: the better one gets free first, and the next one is not far behind.
function __stPush(d) { return 1 - (d.star === "rusher" ? 2 : 1.7) * Math.max(0, __stUp(d, "power")); }
function __stEyes(e) { return e.star === "safety" ? __asPart(e, 1.3) : 1; }
function __stClose(e, r, to) { if (e.star !== "corner" && !e.sk) return to; const k = __asPart(e, e.star === "corner" || e.star === "nickel" ? .75 : .85); return [r.p[0] + (to[0] - r.p[0]) * k, r.p[1] + (to[1] - r.p[1]) * k]; }
function __stBall(o) { return o.star ? .7 * __stUp(o, "hands") + .6 * __stUp(o, "power") : 0; }
function __stReach(o) { return o.star && !o.dbl ? Math.max(0, .9 * __stUp(o, "hands")) : 0; }
// Above 0: he takes that much of the defender's part away in a contested catch.
function __stWin(P, o, d) { return 1.3 * __stBall(o) * (o.dbl ? 0 : 1) - (d.star ? (d.star === "lb" ? 2.4 : 1.1) * __stUp(d, "skill") + .4 * __stUp(d, "hands") : 0) + (P.st?.o?.k === "qb" ? .1 : 0); }
function __stSafe(o, p) { return o.star ? 1 - (1 - p) * (1 - 2.2 * Math.max(0, __stUp(o, "hands"))) : p; }
function __stPick(d) { return d.star ? .8 * Math.max(0, __stUp(d, "hands")) : 0; }
function __stMiss(P) { return P.st?.o?.k === "qb" ? .6 : 1; }
// Whoever carries it: the back, a receiver on a jet sweep or end around, or the quarterback.
function __stRun(b) { return b.star ? 1 + .6 * Math.max(0, __stUp(b, "speed")) : 1; }
function __stRunner(P, c) { const w = __rk[c.id]?.who; return w === "qb" ? P.qb : w ? __rkMan(P, __rk[c.id], c.s) : P.rb; }
// A star they key on is read sooner.
function __stKeyed(P, c) { const n = c.share ?? 0; return P.st?.dbl && __stRunner(P, c)?.star ? Math.min(1, n + .3) : n; }
// Runs that give it to the star come up more often.
function __stLike(P, k, s) { const o = P.st?.o?.k; return k.who && k.who !== "qb" ? (__rkMan(P, k, s)?.star === "deep" ? 1.8 : 1) : k.who === "qb" ? (o === "qb" ? 1.5 : 1) : 1; }
function __stHit(d, b) { return .5 * Math.max(0, __stUp(d, "power")) - (b.star ? .75 * Math.max(0, __stUp(b, "power")) : 0); }
function __stShed(d) { return d.star ? 1 - 1.4 * Math.max(0, __stUp(d, "power")) : 1; }
function __stArm(sn) { return sn.st?.o?.k === "qb" ? .62 : 1; }
// A star quarterback: less off target on the run, and up to a yard better than you aimed.
function __stAim(P, to, T, wild) {
  if (P.st?.o?.k !== "qb") return;
  to[0] -= wild[0] * .5; to[1] -= wild[1] * .5;
  let best = null, gap = 3; for (const o of P.recs) { if (o.blk) continue; const p = $route(o, T), g = Math.hypot(p[0] - to[0], p[1] - to[1]); if (g < gap) { gap = g; best = p; } }
  if (best && gap > .2) { const k = Math.min(1, gap * .6) / gap; to[0] += (best[0] - to[0]) * k; to[1] += (best[1] - to[1]) * k; }
}

// ---- what they did
function __stCount(v, e, P, yds) {
  if (!__stGood(v.stars) || !P.st) return;
  const them = v.poss === "you" ? "cpu" : "you", o = v.stars[v.poss].o, d = v.stars[them].d, add = (s, k, n = 1) => { s.s = s.s || {}; s.s[k] = (s.s[k] || 0) + n; }, got = e.kind === "comp" || e.kind === "check", k = o.k, me = P.rec[P.st.id];
  if (e.run) { if (P.ru?.who?.star === k) { add(o, "r"); add(o, "ry", yds); if (e.td) add(o, "td"); } }
  else if (k === "qb") { if (e.kind !== "sack") { add(o, "a"); if (got) { add(o, "c"); add(o, "y", yds); if (e.td) add(o, "td"); } } }
  else if (got && (k === "rb" ? e.kind === "check" : e.kind === "comp" && P.recs[e.ri] === me)) { add(o, "c"); add(o, "y", yds); if (e.td) add(o, "td"); }
  const D = P.std; if (!D) return;
  if (e.kind === "sack") { const near = (x) => Math.hypot(x.p[0] - P.qb.p[0], x.p[1] - P.qb.p[1]); if (D.role.r && (P.beat || near(D) <= Math.min(...P.defs.filter((x) => x.role.r).map(near)) + .1)) add(d, "sk"); }
  else if (e.kind === "int" ? e.pm === D : false) add(d, "i"); else if (e.kind === "pbu" && e.pm === D) add(d, "pb");
  else if ((got || e.run) && e.tk === D) add(d, "t");
}
function __stLine(s) {
  const x = s.s ?? {}, n = (k, one, many = one + "s") => (x[k] ? `${x[k]} ${x[k] === 1 ? one : many}` : ""), t = [];
  if (s.k === "qb") t.push(`${x.c ?? 0}/${x.a ?? 0}`, `${x.y ?? 0} yards`, x.r ? `${n("r", "run")}, ${x.ry} yards` : "");
  else if (__stT.def[s.k]) t.push(n("t", "tackle"), n("sk", "sack"), n("i", "pick"), n("pb", "pass broken up", "passes broken up"));
  else { if (x.r) t.push(`${n("r", "run")}, ${x.ry} yards`); if (x.c || !x.r) t.push(`${n("c", "catch", "catches") || "0 catches"}, ${x.y ?? 0} yards`); }
  if (x.td) t.push(`${x.td} TD`);
  return t.filter(Boolean).join(", ") || "No plays made";
}
function __stNote(P, t, done) {
  if (!P.st || !t) return "";
  if (t.star && t.dbl) return done ? `They had two men on ${P.st.o.n} and you still hit him.` : `They had two men on ${P.st.o.n}.`;
  return !done && t.cb && t.a < .55 && P.std?.star === "corner" ? `${P.st.d.n}, their star corner, was on him.` : "";
}

// ---- how you spot them
const __stArt = ["...#...", "..###..", "#######", ".#####.", ".#####.", ".##.##.", ".#...#."];
let __stPic = null;
function __stMark(x, y, u) {
  if (!__stPic) {
    __stPic = document.createElement("canvas"); __stPic.width = __stPic.height = 9; const c = __stPic.getContext("2d"), at = (j, i) => __stArt[j]?.[i] === "#";
    for (let j = -1; j < 8; j++) for (let i = -1; i < 8; i++) if (at(j, i) || at(j - 1, i) || at(j + 1, i) || at(j, i - 1) || at(j, i + 1)) { c.fillStyle = at(j, i) ? "#f2c230" : "#3a2c08"; c.fillRect(i + 1, j + 1, 1, 1); }
  }
  const C = $ctx; C.save(); C.globalAlpha = 1; C.shadowBlur = 0; C.imageSmoothingEnabled = false;
  C.drawImage(__stPic, Math.round(x * $dpr) / $dpr - 4.5 * u, Math.round(y * $dpr) / $dpr - 4.5 * u, 9 * u, 9 * u); C.restore();
}
function __stShow() { const G = $game, P = G.P; return P?.st && G.mode === "vs" && G.screen === "game" ? P : null; }
function __stBadges(list, high) {
  const P = __stShow(); if (!P) return; const u = Math.max(1, Math.round(1.4 * $dpr) / $dpr);
  P.stOn = new Set(); P.stTags = list.map((s) => [s.x, s.y, s.w / 2 + 4 * u, high / 2 + 4 * u]);
  for (const s of list) if (s.id === P.st.id) { P.stOn.add(s.id === "R" ? P.rb : P.rec[s.id]); __stMark(s.x - s.w / 2 + 1, s.y - high / 2 + 1, u); }
  // Before the snap the defensive star has his name over his head. In a crowd it moves to a free spot, and a line leads down to him.
  const d = P.std, G = $game; if (!d || !["pre", "intro"].includes(G.phase)) return;
  const p = $proj(d.p[0], d.p[1], 0); if (p[3] < 1) return;
  const C = $ctx, k = __rbPx(p[2]) / $dpr, n = high - 4; C.save(); C.font = '700 13px "Departure Mono",sans-serif'; C.textAlign = "center"; C.textBaseline = "middle"; C.shadowBlur = 0; C.globalAlpha = 1;
  const w = C.measureText(d.who).width + 12, edge = C.canvas.width / $dpr, head = p[1] - (d.star === "rusher" ? 10.5 : 17) * k;
  const men = [...P.defs, ...P.recs].filter((x) => x !== d).map((x) => { const q = $proj(x.p[0], x.p[1], 0), z = __rbPx(q[2]) / $dpr; return [q[0], q[1] - 8 * z, 5 * z, 9 * z, x.role ? 1 : .4]; });
  const cost = ([dx, up]) => {
    const x = p[0] + dx, y = head - n / 2 - 2 - up;
    if (x - w / 2 < 4 || x + w / 2 > edge - 4 || y - n / 2 < 40 || list.some((s) => Math.abs(s.x - x) < (s.w + w) / 2 + 3 && Math.abs(s.y - y) < (high + n) / 2 + 2)) return 1e9;
    let c = Math.abs(dx) / 2 + up; const lx = Math.max(x - w / 2 + 6, Math.min(x + w / 2 - 6, p[0])), to = y + n / 2;
    for (const [mx, my, mw, mh, m] of men) {
      if (Math.abs(mx - x) < w / 2 + mw && Math.abs(my - y) < n / 2 + mh) c += 90 * m;
      if (up && my > to && my < head) { const at = p[0] + (lx - p[0]) * (head - my) / Math.max(1, head - to); if (Math.abs(mx - at) < mw) c += 40 * m; }
    }
    return c;
  };
  let at = P.stAt, was = at ? cost(at) : 1e9, best = 1e9, spot = null;
  for (let i = 0; i < 9; i++) for (let j = -4; j <= 4; j++) { const q = [j * w * .22, i * n * .7], c = cost(q); if (c < best) { best = c; spot = q; } }
  if (!(was < best + 14)) at = spot;   // stays where it is unless another place is clearly better
  P.stAt = at;
  if (at && best < 1e9) {
    const x = Math.round(p[0] + at[0] - w / 2), y = Math.round(head - n - 2 - at[1]), lx = Math.max(x + 6, Math.min(x + w - 6, p[0]));
    if (at[1] > 2) { C.strokeStyle = "#24345a"; C.lineWidth = 2; C.beginPath(); C.moveTo(lx, y + n); C.lineTo(p[0], head); C.stroke(); }
    C.fillStyle = "#24345a"; C.fillRect(x, y, Math.round(w), n); C.fillStyle = "#fff"; C.fillText(d.who, x + w / 2, y + n / 2 + .5); __stMark(x + 1, y + 1, u); P.stOn.add(d);
  }
  C.restore();
}
// The men themselves wear the star on their helmets (retro.mjs, bodies.mjs): it stays with them and never lies on somebody else.
function __stFeet() { const P = __stShow(); if (P) P.stOn = P.stTags = null;
}
function __stHelp(J) {
  return J.jsxs("details", { className: "fold", children: [J.jsx("summary", { children: "Stars" }), J.jsx("p", { children: "In Player vs Computer each team has two star players, one on offense and one on defense. You pick yours. The computer gets two new ones every game. A small gold star marks them. Against Mike Macdonald all eleven on his defense are stars." }), J.jsx("p", { children: "They are faster, stronger or surer than the rest. The defense knows it: it can put its best corner or a second man on your star. When it does, somebody else has more room." })] }, "stars");
}
}
