// More pass plays for Player vs Computer: double moves, screens, floods and quick throws. Called at the end of movement.mjs. Written up in PLAYS.md.
// Routes are yards from the man's own spot: x toward his sideline, y upfield. `key`: the real-game numbers the site has for that kind of route.
// hold: [corner of the path, seconds he waits there]. fake: [corner of the path, where the defender jumps to: x, y from that corner, seconds he is fooled].
export const passRoutes = {
  hitchgo: { n: "Hitch and go", key: "GO", p: [[0, 6], [-.4, 5.4], [.6, 34]], od: 14, w: .46, hold: [2, .1], fake: [1, -.5, .5, .5], open: { c0: [.5, .9], c1: [.55, .95], c2: [.3, .65], c2m: [.1, .35], c3: [.1, .4], c4: [.05, .3] },
    why: { c1: "it’s man, the corner jumps the hitch, and he runs right past him with the safety in the middle", c0: "nobody is deep and the corner jumps the hitch, so he runs right past him" } },
  postcorner: { n: "Post corner", key: "CORNER", p: [[0, 9], [-2.6, 13], [4.6, 21]], ov: 2, oe: .3, w: .42, fake: [2, -1.8, 1.6, .45], deep: 1, open: { c0: [.45, .85], c1: [.55, .92], c2: [.55, .9], c2m: [.2, .5], c3: [.15, .45], c4: [.3, .65] },
    why: { c1: "it’s man, his defender turns inside with the post, and he breaks back to the corner behind him", c2: "the safety turns with the post, and the corner sits short, so the hole behind them is his" } },
  chairgo: { n: "Chair", key: "GO", p: [[0, 5], [3.6, 5.5], [4.4, 34]], od: 14, w: .44, fake: [2, 1.8, .2, .42], open: { c0: [.5, .9], c1: [.5, .9], c2: [.3, .6], c2m: [.12, .4], c3: [.35, .7], c4: [.1, .35] },
    why: { c1: "it’s man, his defender jumps the short out, and he turns it up right past him", c3: "the short man jumps the out and the corner is held outside, so he runs up between them" } },
  cornerpost: { n: "Corner post", key: "POST", p: [[0, 9], [2.6, 12.6], [-4.5, 26]], ov: 2, oe: .35, w: .42, fake: [2, 1.8, 1.4, .45], deep: 1, open: { c0: [.5, .9], c1: [.25, .55], c2: [.55, .9], c2m: [.2, .45], c3: [.12, .4], c4: [.4, .8] },
    why: { c2: "the safety on his side goes with the corner route, so the middle behind him is empty", c4: "the outside man goes with the corner route, and the post goes inside him" } },
  blockgo: { n: "Block and go", key: "GO", p: [[-.4, 2.2], [0, 3], [1.4, 34]], od: 14, w: .46, hold: [1, .4], fake: [1, .3, 1.7, .55], open: { c0: [.55, .95], c1: [.5, .9], c2: [.45, .8], c2m: [.1, .35], c3: [.12, .42], c4: [.05, .3] },
    why: { c1: "his corner comes up for the screen, and he runs right past him", c2: "the short corner comes up for the screen, and he is gone before the safety gets over" } },
  slotgo: { n: "Fade", key: "GO", p: [[1.2, 3], [5.4, 18], [6, 34]], od: 13, w: .44, open: { c0: [.5, .9], c1: [.45, .85], c2: [.35, .7], c2m: [.12, .4], c3: [.4, .75], c4: [.1, .35] },
    why: { c1: "the short throw outside holds the corner in, and the slot runs up the sideline one on one", c3: "the corner sits on the short throw outside, so the slot has the sideline behind him" } },
  whip: { n: "Whip", key: "CROSS", p: [[-.6, 3], [-3.4, 5], [3.6, 5.2]], ov: 2, oe: .3, w: .38, fake: [2, -2, .4, .36], open: { c0: [.5, .9], c1: [.55, .95], c2: [.08, .35], c2m: [.55, .95], c3: [.3, .65], c4: [.4, .8] },
    why: { c1: "it’s man, his defender runs inside with him, and he turns back out alone", c2m: "his defender trails him inside, and he turns back out alone", c0: "his defender runs inside with him, and he turns back out alone" } },
  leak: { n: "Leak", key: "DIG", p: [[.1, .5], [-5, 1.6], [-16, 20]], od: 10, w: .48, hold: [1, .55], fake: [1, .2, 2, .9], open: { c0: [.55, .95], c1: [.5, .9], c2: [.35, .7], c2m: [.3, .65], c3: [.4, .8], c4: [.25, .6] },
    why: { c1: "he blocked first, so his man stopped watching, and everybody else ran the other way", c3: "he blocked first, and the deep men followed the two crossers to the other side" } },
  flat: { n: "Flat", key: "QOUT", p: [[1.5, 1.2], [8.5, 3.6]], ov: 1, oe: .25, w: .4, open: { c0: [.5, .9], c1: [.45, .85], c2: [.08, .35], c2m: [.45, .85], c3: [.3, .6], c4: [.45, .85] } },
  seamin: { n: "Switch seam", key: "GO", p: [[-1, 3], [-6.5, 10], [-7.5, 32]], od: 13, w: .42, open: { c0: [.45, .85], c1: [.4, .8], c2: [.5, .88], c2m: [.12, .42], c3: [.45, .8], c4: [.08, .35] },
    why: { c3: "the two of them switched places, so nobody was sure who had the seam", c2: "the safeties split wide with the two men who switched, and he ran between them" } },
  // Screens. These are blocked for: see __pbStep.
  back: { n: "Screen", key: "QOUT", p: [[.3, 1.1], [1.6, .4], [6.6, .7]], ov: 3, oe: -.2, w: .55, v: 6.4, hold: [1, .15], stop: 1 },
  teback: { n: "Screen", key: "QOUT", p: [[.2, .5], [1.6, -1.6], [6.4, -1.2]], ov: 3, oe: -.2, w: .55, v: 6.4, hold: [1, .25], stop: 1 },   // the tight end's: he blocks, then slides out behind his linemen
  bubble: { n: "Bubble", key: "QOUT", p: [[.7, -1.2], [4.6, -1.5], [6.4, -.7]], ov: 1, oe: .32, w: .5, v: 7, open: { c0: [.5, .9], c1: [.35, .7], c2: [.05, .3], c2m: [.35, .7], c3: [.2, .5], c4: [.4, .8] } },
  tunnel: { n: "Tunnel", key: "QOUT", p: [[.5, 1.2], [-3.4, -.6], [-7, .2]], ov: 2, oe: -.05, w: .5, v: 7 },
  block: { n: "Block", key: "HITCH", p: [[0, 2]], w: .3, blk: 1 },
};
// Two more ways to line up. Same numbers as the site's: across the field, off the line, and which way is outside.
export const passForms = {
  K: { n: "Stack", X: [6.8, 0, -1], H: [7.6, -1.9, -1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: -1, t: "Two receivers stacked, one behind the other. The front man clears the way, so nobody can press the second one." },
  P: { n: "Split backs", X: [5.5, 0, -1], H: [23.75, -5, -1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: 1, t: "Two backs beside the quarterback. Either one can block or slip out for a short throw." },
};
// name, formation, routes of X, slot, tight end and Z, first look, what it beats, and: deep, red (fine near the goal line), scr (a screen), ln (how many linemen go out in front, if not the usual number), pa (made to follow a run fake), dbl (a double move), o (by coverage: which man, how open from, to, when this play gets him more open than his route alone)
export const passPlays = {
  hitchgo: ["Hitch and Go", "D", ["hitchgo", "in5", "dig", "comeback"], 0, "Beats tight man. Needs time", { deep: 1, dbl: 1 }],
  postcorner: ["Post Corner", "D", ["dig", "stick", "shallow", "postcorner"], 3, "Beats man and two deep. Needs time", { deep: 1, dbl: 1, o: { c2: [[3, .62, .92], [0, .12, .35]] } }],
  chair: ["Chair", "T", ["comeback", "chairgo", "stick", "hitch"], 1, "Beats man. Needs time", { deep: 1, dbl: 1, o: { c1: [[1, .6, .92], [0, .12, .35]] } }],
  cornerpost: ["Corner Post", "S", ["comeback", "out", "dig", "cornerpost"], 3, "Beats two deep. Needs time", { deep: 1, dbl: 1, o: { c2: [[3, .62, .92], [0, .12, .35], [2, .12, .4]], c4: [[3, .55, .88], [0, .12, .35]] } }],
  bubblego: ["Bubble and Go", "T", ["dig", "bubble", "seam", "blockgo"], 3, "Beats corners who come up", { deep: 1, dbl: 1 }],
  stacksluggo: ["Stack Sluggo", "K", ["sluggo", "out", "dig", "curl"], 0, "Beats tight man. Needs time", { deep: 1, dbl: 1, o: { c1: [[0, .62, .95]] } }],
  stackslant: ["Stack Slants", "K", ["slant", "out", "shallow", "curl"], 0, "Beats man and a blitz", { red: 1, o: { c1: [[0, .25, .6]], c2: [[0, .08, .3]], c3: [[0, .15, .4]], c4: [[0, .15, .45]] } }],
  whip: ["Bunch Whip", "B", ["slant", "whip", "corner", "hitch"], 1, "Beats man, good near the goal line", { red: 1, dbl: 1, o: { c1: [[1, .6, .92], [0, .12, .35], [2, .1, .35], [3, .1, .35]], c2m: [[1, .6, .92], [0, .12, .35], [2, .1, .35], [3, .1, .35]] } }],
  whips: ["Whip Slants", "S", ["whip", "seam", "stick", "slant"], 0, "Beats man and quarters", { red: 1, dbl: 1 }],
  slotfade: ["Slot Fade", "D", ["hitch", "slotgo", "stick", "hitch"], 1, "Beats man and three deep", {}],
  stickcross: ["Stick Cross", "S", ["hitch", "shallow", "stick", "slant"], 2, "Fast, good against a blitz", { red: 1 }],
  floodcross: ["Flood Cross", "D", ["post", "xcross", "flat", "sail"], 3, "Beats three deep. Good after runs", { pa: 1, o: { c3: [[3, .6, .9], [1, .12, .35]] } }],
  leak: ["Tight End Leak", "D", ["go", "shallow", "leak", "comeback"], 2, "Beats man. Good after runs", { deep: 1, pa: 1 }],
  switchv: ["Switch Verticals", "K", ["seamin", "wheel", "dig", "go"], 1, "Beats man and three deep", { deep: 1 }],
  dpost: ["Double Post", "D", ["post", "post", "shallow", "comeback"], 1, "Beats quarters. Good after runs", { deep: 1, pa: 1, o: { c4: [[1, .58, .9], [3, .12, .4]] } }],
  backscreen: ["Back Screen", "P", ["dig", "back", "block", "go"], 1, "Beats a blitz, not short zones", { scr: "H" }],
  tescreen: ["Tight End Screen", "D", ["dig", "seam", "teback", "go"], 2, "Beats a blitz and man", { scr: "Y", ln: 2 }],
  bubble: ["Bubble Screen", "T", ["slant", "bubble", "block", "block"], 1, "Beats loose corners and a blitz", { scr: "H" }],
  tunnel: ["Tunnel Screen", "B", ["slant", "block", "block", "tunnel"], 3, "Beats a blitz and man", { scr: "Z" }],
  slip: ["Slip Screen", "D", ["tunnel", "block", "stick", "slant"], 0, "Beats a blitz and man", { scr: "X", ln: 1 }],
};
export const passbook = {
  // How often a screen is there, by coverage, and how far it goes when it is caught (average yards).
  screen: { blitz: [.86, 1], sim: [.45, .8], back: { c0: [.8, 1], c1: [.25, .55], c2: [.1, .35], c2m: [.35, .65], c3: [.2, .5], c4: [.3, .65] }, teback: { c0: [.75, 1], c1: [.45, .8], c2: [.1, .35], c2m: [.45, .8], c3: [.2, .5], c4: [.2, .5] }, bubble: { c0: [.6, .95], c1: [.45, .8], c2: [.35, .7], c2m: [.3, .6], c3: [.12, .4], c4: [.35, .7] }, slip: { c0: [.7, 1], c1: [.5, .9], c2: [.4, .7], c2m: [.1, .3], c3: [.2, .5], c4: [.2, .5] }, tunnel: { c0: [.75, 1], c1: [.5, .9], c2: [.15, .45], c2m: [.5, .85], c3: [.2, .5], c4: [.35, .7] } },
  gain: { good: 7.5, bad: 3.5 }, wild: .008,
  line: { back: [3, .95], teback: [3, .95], bubble: [1, .5], tunnel: [3, .55] },   // how many linemen go out in front, and when they let go of the rush
  run: { ol: 6, rec: 6.8, a: 13 }, reach: 1.1, hold: [.35, .6], long: 3.2, seen: .55, look: 9, zone: [.3, .7],   // blockers: speed; how close is locked up; seconds a block lasts, at least and up to that much more, how much longer for a running back, and how much of it is lost against a defense that has just seen a screen or two; how far from the runner they look for somebody; zone: men in a zone face the throw, so a block on them lasts this much of the time, and they still move at this much of their speed
  read: [.2, 16, 6.8, .6, 1.1],   // a zone: seconds until they see the screen, from how far they come, and how fast; seconds until a deep man with nobody to cover comes down; and how much later against a running back, who blocks first
  again: .22,   // how much less open a play's first look is each time you repeat it
  often: { fresh: 2.2, dbl: 1.3, scr: 2.2, cpu: .5 },                            // how much more often the new plays come up
};
// How often each play has a clear answer, by coverage (for a screen, how often it is there). Measured, like the site's own table: see PLAYS.md.
export const passWorks = {
  hitchgo: { c0: 1, c1: 1, c2: .2, c2m: .63, c3: .23, c4: .8 },
  postcorner: { c0: .3, c1: 1, c2: 1, c2m: .97, c3: 0, c4: .47 },
  chair: { c0: .5, c1: 1, c2: 1, c2m: .2, c3: 1, c4: .33 },
  cornerpost: { c0: 1, c1: 0, c2: 1, c2m: .13, c3: 0, c4: .83 },
  bubblego: { c0: .6, c1: .97, c2: .5, c2m: .1, c3: 1, c4: .07 },
  stacksluggo: { c0: .87, c1: 1, c2: 0, c2m: .73, c3: 0, c4: .1 },
  stackslant: { c0: 0, c1: 1, c2: .13, c2m: 1, c3: .1, c4: .27 },
  whip: { c0: .5, c1: 1, c2: .6, c2m: 1, c3: .73, c4: .6 },
  whips: { c0: 1, c1: 1, c2: .77, c2m: 1, c3: 1, c4: 1 },
  slotfade: { c0: .5, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  stickcross: { c0: .5, c1: 1, c2: .4, c2m: 1, c3: 1, c4: 1 },
  floodcross: { c0: .9, c1: 0, c2: 1, c2m: .8, c3: 1, c4: .2 },
  leak: { c0: 0, c1: .5, c2: 1, c2m: .6, c3: 1, c4: 1 },
  switchv: { c0: 1, c1: .97, c2: .23, c2m: 1, c3: .93, c4: .6 },
  dpost: { c0: 1, c1: .6, c2: 0, c2m: .73, c3: 1, c4: 1 },
  backscreen: { c0: .9, c1: .4, c2: .22, c2m: .5, c3: .35, c4: .47 },
  tescreen: { c0: .88, c1: .63, c2: .22, c2m: .63, c3: .35, c4: .35 },
  bubble: { c0: .77, c1: .63, c2: .52, c2m: .45, c3: .26, c4: .52 },
  tunnel: { c0: .88, c1: .7, c2: .3, c2m: .68, c3: .35, c4: .52 },
  slip: { c0: .85, c1: .7, c2: .55, c2m: .2, c3: .35, c4: .35 },
};

const N = "[\\w$]+";

export function addPassbook(js) {
  const find = (what, src) => { const hits = [...js.matchAll(new RegExp(src, "g"))]; if (hits.length !== 1) throw new Error(`passbook: expected one match for "${what}", found ${hits.length}`); return hits[0]; };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m; };
  const swap = (what, a, b) => { if (js.split(a).length !== 2) throw new Error(`passbook: "${what}" not found`); js = js.replace(a, () => b); };   // the other add-ons' own code
  const T = {
    book: find("plays", `(${N})=\\{smash:\\{n:"Smash",f:"D"`)[1], routes: find("routes", `(${N})=\\{hitch:\\{p:\\[\\[0,7\\]`)[1], keys: find("route numbers", `(${N})=\\{hot:"SLANT",hotout:"QOUT"`)[1],
    forms: find("formations", `(${N})=\\{D:\\{n:"Doubles",X:`)[1], talk: find("formation words", `(${N})=\\{D:"Two receivers on each side`)[1], open: find("openness", `(${N})=\\{c2:\\{hitch:${N}\\(`)[1],
    first: find("reading order", `(${N})=\\{\\.\\.\\.${N},\\.\\.\\.${N}\\},${N}=e=>e\\[0\\]\\.toUpperCase\\(\\)`)[1], why: find("why it was open", `(${N})=\\{c2:\\{_:"Cover 2 has two safeties`)[1],
    works: find("play against coverage", `(${N})=\\{smash:\\{c0:\\.15,c1:\\.63`)[1], over: find("run under it", `const (${N})=\\["go","sluggo","outup"\\]`)[1], trail: find("trailed", `(${N})=\\["go","sluggo","outup","post"`)[1],
  };
  // ---- building a play: blockers, the pause in a double move, and how open a screen is
  edit("run a route", `Object\\.assign\\((${N}),(${N})\\((${N}),8\\.4\\)\\),(${N})\\.od`, (m) => `Object.assign(${m[1]},__pbRun(${m[2]}(${m[3]},${m[4]}.v??8.4),${m[4]})),${m[4]}.od`);
  edit("blocker", `if\\((${N})&&${N}==="Y"\\)return (${N})\\.blk=!0,\\2\\.path=\\[\\2\\.path\\[0\\],(\\[[^\\]]*\\])\\]`, (m) => m[0].replace(`if(${m[1]}&&`, `if(a.r[J]==="block"||${m[1]}&&`).replace(m[3], `a.r[J]==="block"?${m[2]}.path[1]:${m[3]}`));
  edit("hot man", `(M=${N}\\?null:)(g\\.hot)`, (m) => `${m[1]}a.scr?null:${m[2]}`);
  edit("openness", `(const J=e\\.v\\?)(${N}\\(e\\.ck,e\\.cov,f,(${N}),e\\.v\\))`, (m) => `${m[1]}__pbAgain(e,${m[3]},__pbOpen(e,a,g,f,${m[3]})??${m[2]})`);
  edit("only two men to look at", `(\\.7\\*(${N})\\.V&&\\2\\.V-)(${N})\\[1\\]\\.V>=\\.1`, (m) => `${m[1]}(${m[3]}[1]?.V??0)>=.1`);
  edit("one other man", `(\\.slice\\(1\\)\\)&&)(${N})\\[1\\]\\.V<=\\.7\\*`, (m) => `${m[1]}(${m[2]}[1]?.V??0)<=.7*`);
  edit("labels", `(look:n,fk:c,\\.\\.\\.${N}\\(n\\),)`, (m) => `${m[1]}...(c==="P"?__pbLab(${m[1].match(/\.\.\.([\w$]+)/)[1]}(n)):{}),`);
  edit("block tags", `(${N})\\.k==="rec"\\?(${N}\\.push\\(\\{id:\\1\\.id,t:\\1\\.blk)`, (m) => `${m[1]}.k==="rec"?__pbQuiet(${m[1]})||${m[2]}`);
  edit("step", `(e\\.claim=\\{\\},(?:e\\.pa&&__paSwap\\(e,1\\),)?e\\.defs\\.forEach\\(${N}=>${N}\\(${N},t,e\\)\\))`, (m) => `${m[1]},e.con?.scr&&__pbStep(e,t)`);
  // ---- defenders
  swap("defender", "if (!__mvOn() || e.shad || e.pl) return 0;", "if (!__mvOn() || e.shad) return 0;\n  if ((!e.pl || P.con?.scr || /^(cornerpost|postcorner)$/.test(P.con?.ck ?? P.sn.ck)) && __pbDef(e, t, P)) return 1;\n  if (e.pl) return 0;");
  swap("in the air", "out = [], top = c.top[k.lab],", "out = [], top = c.top[k.lab] * __pbSlow(P, k.d),");
  swap("after the throw", "__mvPin(t),", "__mvPin(t),__pbAfter(t),");
  swap("kind of ball", "corner|post|deepover|", "corner|post|hitchgo|postcorner|chairgo|cornerpost|blockgo|slotgo|seamin|leak|deepover|");
  // ---- how they look
  swap("eyes", "return e.blk || T < o ? null : q;", "return e.blk || T < o && !__pbSell(e, T) ? null : q;");
  swap("pose", `if (line && !over) return e.k !== "ol"`, `if (__pbBlocks(e, P, T)) return loop("block");\n  if (line && !over) return e.k !== "ol"`);
  swap("block", "const run = !!P.ru, on =", "const run = !!P.ru || __pbBlocks(e, P, T), on =");
  const code = `\nconst __pbT={${Object.entries(T).map(([k, v]) => `${k}:${v}`).join(",")}},__pb=${JSON.stringify(passbook)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|route)\b/g, "__sg.$1")}\n__pbAdd(${JSON.stringify(passRoutes)},${JSON.stringify(passForms)},${JSON.stringify(passPlays)},${JSON.stringify(passWorks)});\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
// Everything goes into the site's own tables, but not into the lists the daily five picks from.
function __pbAdd(routes, forms, plays, works) {
  const T = __pbT, x = __vs.extra;
  for (const [k, r] of Object.entries(routes)) {
    T.routes[k] = r; T.keys[k] = r.key;
    for (const [c, v] of Object.entries(r.open ?? {})) T.open[c][k] = v;
    for (const [c, v] of Object.entries(r.why ?? {})) T.why[c][k] = v;
    if (r.od && r.key === "GO") { T.over.push(k); T.trail.push(k); } else if (r.deep) T.trail.push(k);
  }
  for (const [k, f] of Object.entries(forms)) { T.forms[k] = f; T.talk[k] = f.t; }
  for (const [k, [n, f, r, first, t, more]] of Object.entries(plays)) {
    T.book[k] = { n, f, r, t, fresh: 1, ...more }; T.first[k] = [first, ...[0, 1, 2, 3].filter((i) => i !== first)]; if (works[k]) T.works[k] = works[k];
    x.plays.push(k); if (more.red || more.scr) x.red.push(k); if (f === "D" || f === "S") x.fits.push(k);
  }
}
// Quick, Deep or Screen: by the play's first look, not by what the defense is doing.
function __pbKind(ck) {
  const T = __pbT, b = T.book[ck]; if (b.scr) return "screen";
  const r = T.routes[b.r[(T.first[ck] ?? [0])[0]]]; return Math.max(...r.p.map((q) => q[1])) <= 8 && !b.deep ? "quick" : "deep";
}
// How well a play suits the down, for picking the next one.
function __pbFit(ck, sit) {
  const b = __pbT.book[ck], c = __pb.often, long = sit.togo >= 7, short = sit.togo <= 3; let w = b.fresh ? c.fresh : 1;
  if (b.scr) return c.scr * (short ? .4 : sit.down >= 3 && sit.togo > 12 ? .5 : 1) * (sit.g <= 6 ? .2 : 1);
  if (b.fresh && b.deep && __vs.v?.poss === "cpu") w *= c.cpu;   // slow plays: the computer cannot see a blitz coming and check out of them
  if (b.dbl) w *= c.dbl * (b.deep && short && sit.down >= 3 ? .4 : 1);
  if (b.pa) w *= sit.down <= 2 && !(sit.down === 2 && sit.togo > 10) ? 1.3 : .4;
  const quick = __pbKind(ck) === "quick"; return w * (short && quick || long && sit.down >= 3 && !quick ? 1.4 : 1);
}
const __pbK = 1 / 120;
// The hesitation: he slows down, stands for a beat and goes again. Later parts of the route move back by that much.
function __pbRun(r, o) {
  if (!o.hold) return r;
  const [n, sec] = o.hold, at = Math.round(r.tv[n] / __pbK), add = Math.round(sec / __pbK), s = r.s, raw = [...s.slice(0, 2 * at), ...Array.from({ length: add }, () => [s[2 * at], s[2 * at + 1]]).flat(), ...s.slice(2 * at)], out = raw.slice(), W = 9;
  for (let i = Math.max(W, at - W); i < at + add + W; i++) for (const a of [0, 1]) { let v = 0; for (let k = -W; k <= W; k++) v += raw[2 * (i + k) + a]; out[2 * i + a] = v / (2 * W + 1); }
  return { s: out, tv: r.tv.map((t, i) => i > n || i === n && !o.stop ? t + sec : t) };
}
function __pbLab(l) { return { lab: { ...l.lab, H: "HB" }, jer: { ...l.jer, H: "HB" } }; }
// How much the defense expects a screen: 0 to 1, from your last five plays.
function __pbSeen(P) { return $game.mode === "vs" && __vs.v?.poss === "you" ? Math.min(1, (__vs.v.pl ?? []).filter((k) => __pbT.book[k]?.scr).length / 3) : 0; }
function __pbType(con) { return con.r["XHYZ".indexOf(con.scr)]; }
// How open the screen is: by the coverage, and nearly always when they blitz.
function __pbOpen(e, con, pk, rnd, recs) {
  if (!con.scr) { const o = con.o?.[e.cov]; return o && pk.fam !== "blitz" ? recs.map((_, i) => o.find((x) => x[0] === i)?.slice(1) ?? null) : null; }
  const c = __pb, k = "XHYZ".indexOf(con.scr), r = recs[k], hit = pk.fam === "blitz", v = hit ? c.screen.blitz : pk.fam === "sim" ? c.screen.sim : (c.screen[e.ck] ?? c.screen[con.r[k]])[e.cov];
  const g = hit || v[0] >= .5 ? c.gain.good : c.gain.bad, need = Math.min(e.sit.togo, 20);
  r.st = { ...r.st, cp: .92, ip: c.wild, cv: Math.exp(-need / g), big: Math.exp(-20 / g) };
  return recs.map((_, i) => (i === k ? v : null));
}

// The same play again and again: they start to sit on its first look. sn.sk is how many of your last five plays were this one.
function __pbAgain(e, recs, v) {
  if (!(e.sk > 1)) return v; const i = (__pbT.first[e.ck] ?? [0])[0], x = v?.[i] ?? __pbT.open[e.cov]?.[recs[i].route]; if (!x || recs[i].blk) return v;
  const k = 1 - __pb.again * Math.min(3, e.sk - 1); return recs.map((_, j) => (j === i ? (Array.isArray(x) ? x.map((q) => q * k) : x * k) : v?.[j] ?? null));
}

// ---- double moves: the defender who is fooled goes to where the first move was heading, then has to turn and run
function __pbWhen(r) { const f = __pbT.routes[r.route]?.fake; return f && r.tv ? { at: r.tv[f[0]] - (__pbT.routes[r.route].hold?.[0] === f[0] ? __pbT.routes[r.route].hold[1] : 0), f } : null; }
function __pbSell(e, T) { const w = e.k === "rec" && /^(hitchgo|blockgo)$/.test(e.route) ? __pbWhen(e) : null; return !!w && T > w.at - .1 && T < w.at + .3; }
function __pbGo(e, to, left, top, a) {
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) / __pbK, (e.p[1] - e.lp[1]) / __pbK] : [0, 0] }; __mvTo(s, to, left, top, a); e.p = s.p; return 1;
}
function __pbDef(e, t, P) {
  if (e.role.r) return 0;
  const c = P.con, scr = c?.scr && !P.ru ? P.rec[c.scr] : null, seen = scr ? __pbSeen(P) : 0, m = e.role.m ? P.rec[e.role.m] : null;
  if (scr && m) {   // he cannot run through the line after a back, and a man who blocks him is not a route
    if (m === scr) return __pbGo(e, [m.p[0] + (Math.sign(26.65 - m.p[0]) || 1) * .8, Math.min(e.pre[1] + 1, Math.max(2 - seen, m.p[1] + 4 - 2 * seen))], 0, 7, 16);
    if (m.blk) return __pbGo(e, [e.pre[0] + (m.p[0] - e.pre[0]) * .5, Math.max(Math.min(e.pre[1], 2.6), e.pre[1] - Math.max(0, t - .4) * 1.6)], 0, 4, 12);
  }
  // Men in a zone watch the ball, so the near ones come up as soon as the blocks give the screen away.
  if (scr && e.role.z && e.role.z[1] < 14 && t > __pb.read[0] + (scr.route.endsWith("back") ? __pb.read[4] : 0)) { const x = scr.p[0] - e.p[0], y = scr.p[1] - e.p[1], l = Math.hypot(x, y); if (l < __pb.read[1]) return __pbGo(e, l < 2 ? e.p : [scr.p[0] - x / l * 1.6, scr.p[1] - y / l * 1.6], 0, __pb.read[2], 18); }
  if (scr && e.role.z && t > __pb.read[3] + (scr.route.endsWith("back") ? __pb.read[4] : 0) - .4 * seen && Math.abs(scr.p[0] - e.p[0]) < (/half/.test(e.role.zl) ? 14 : 11) && !/middle/.test(e.role.zl) && !P.recs.some((r) => r !== scr && !r.blk && r.p[1] > 4 && Math.abs(r.p[0] - e.p[0]) < 9)) return __pbGo(e, [scr.p[0] + Math.sign(e.p[0] - scr.p[0]) * 2, Math.max(4.5, scr.p[1] + 6)], 0, 5.5 + 2 * seen, 14);   // nobody to cover deep, so he squeezes down
  for (const r of P.recs) {
    if (r.blk || r.a < .55) continue; const w = __pbWhen(r); if (!w) continue;
    const [i, dx, dy, len] = w.f, q = r.path[i]; const near = Math.hypot(e.p[0] - r.p[0], e.p[1] - r.p[1]), z = e.role.z; if (t < w.at - .12 || t > w.at - .12 + len * (z?.[1] > 14 ? 2.4 : 1)) continue;
    if (m ? m !== r : !(e.role.zl === "Flat" && near < 6.5 || /^(postcorner|cornerpost)$/.test(r.route) && z[1] > 14 && near < 14)) continue;
    const deep = z && z[1] > 14, to = deep ? [r.path[0][0] + r.dir * Math.sign(dx) * 4, e.p[1] + .3] : [q[0] + r.dir * dx, q[1] + dy]; return __pbGo(e, to, 0, deep ? 6 : m ? 7.4 : 6.5, 17);
  }
  return 0;
}

// ---- screens: who is out in front, and whom they block
function __pbCrew(P) {
  const c = __pb, S = P.rec[P.con.scr], kind = __pbType(P.con), [n0, rel] = c.line[kind], n = P.con.ln ?? n0, out = Math.sign(S.path.at(-1)[0] - S.path[0][0]) || 1, side = kind === "tunnel" ? -out : out;
  const ol = [...P.ol].sort((a, b) => (b.x0 - a.x0) * side).slice(kind.endsWith("back") ? 1 : 0).slice(0, n), men = P.recs.filter((r) => r.blk && P.con.r["XHYZ".indexOf(r.id)] === "block" && !(kind.endsWith("back")));
  return (P.pbC = { kind, S, side, men: [...men.map((e) => ({ e, rel: .05, sp: c.run.rec })), ...ol.map((e, i) => ({ e, rel: rel + i * .06, sp: c.run.ol }))].map((m) => ({ ...m, p: null, v: [0, 0], d: null, held: 0, off: 0, sp0: [] })), next: 0 });
}
// Who takes whom: the defenders who can hurt the play first, each by the nearest free blocker.
function __pbPick(P, C, b, t, gone) {
  const c = __pb, free = C.men.filter((m) => !m.held && t >= Math.max(m.rel, m.off) - .1 && m.p), list = P.defs.filter((d) => !gone(d) && !C.men.some((m) => m.held && m.d === d) && Math.hypot(d.p[0] - b[0], d.p[1] - b[1]) < c.look && (d.lab !== "DL" || d.p[1] > b[1] + .5) && d.p[1] > b[1] - 1).sort((x, y) => Math.hypot(x.p[0] - b[0], x.p[1] - b[1]) - Math.hypot(y.p[0] - b[0], y.p[1] - b[1]));
  for (const m of free) m.d = null;
  for (const d of list) { const m = free.filter((x) => !x.d).sort((x, y) => Math.hypot(x.p[0] - d.p[0], x.p[1] - d.p[1]) - Math.hypot(y.p[0] - d.p[0], y.p[1] - d.p[1]))[0]; if (!m) break; if (Math.hypot(m.p[0] - d.p[0], m.p[1] - d.p[1]) < c.look) m.d = d; }
}
function __pbMove(P, C, b, t, gone) {
  const c = __pb;
  if (t >= C.next) { C.next = t + .12; __pbPick(P, C, b, t, gone); }
  for (const m of C.men) {
    if (t < m.rel) { m.p = [m.e.p[0], m.e.p[1]]; continue; }
    m.p ??= [m.e.p[0], m.e.p[1]]; const s = { p: m.p, v: m.v }, d = m.d; let to;
    if (d) { const x = b[0] - d.p[0], y = b[1] - d.p[1], l = Math.hypot(x, y) || 1, g = m.held ? .75 : Math.min(.85, l * .5); to = [d.p[0] + x / l * g, d.p[1] + y / l * g]; }
    else to = [b[0] + C.side * (1 + C.men.indexOf(m) * .9), b[1] + 4.5 + C.men.indexOf(m) * .6];
    __mvTo(s, to, 0, m.sp, c.run.a); m.p = s.p; m.v = s.v;
  }
  // Nobody stands inside a teammate.
  for (const m of C.men) for (const o of C.men) if (m !== o && m.p && o.p && t >= m.rel && t >= o.rel) { const x = m.p[0] - o.p[0], y = m.p[1] - o.p[1], l = Math.hypot(x, y) || .01; if (l < .9) { const k = (.9 - l) * .06 / l; m.p = [m.p[0] + x * k, m.p[1] + y * k]; } }
  for (const m of C.men) if (m.p) m.e.p = m.p;
}
function __pbLock(m, on, t) { if (on) { m.held = 1; m.sp0.push([t, 1e9]); (m.d.pbS ??= []).push([t, 1e9]); } else { m.held = 0; for (const l of [m.sp0, m.d?.pbS]) { const z = l?.at(-1); if (z && z[1] > 1e8) z[1] = t; } } }
// Before the throw, and while the ball is in the air.
function __pbStep(P, t) {
  if (P.ru) return; const C = P.pbC ?? __pbCrew(P), S = C.S; if (!S) return;
  __pbMove(P, C, S.p, t, (d) => d.role.r);
  if (t > __pb.read[0] + (C.kind.endsWith("back") ? __pb.read[4] : 0)) for (const d of P.defs) if (d.pl && d.role.z && Math.hypot(S.p[0] - d.p[0], S.p[1] - d.p[1]) < __pb.read[1]) d.pl = null;   // he leaves his spot in the zone
  for (const m of C.men) {
    const d = m.d, near = d && Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) < __pb.reach; if (d && near && !m.held && t >= m.rel) __pbLock(m, 1, t); else if (m.held && (!d || Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) > 1.9)) __pbLock(m, 0, t);
    if (m.held && d.lp && $game.phase !== "flight") d.p = [d.lp[0] + (d.p[0] - d.lp[0]) * .3, d.lp[1] + (d.p[1] - d.lp[1]) * .3];
  }
}
function __pbSlow(P, d) {
  const C = P.pbC; if (!C) return 1; let k = 1;
  for (const m of C.men) if (m.d === d && m.p) { const l = Math.hypot(m.p[0] - d.p[0], m.p[1] - d.p[1]); k = Math.min(k, m.held ? (d.role.z ? __pb.zone[1] : .22) : l < 2.5 ? .5 : l < 4 ? .75 : 1); }
  return k;
}
function __pbAfter(t) {
  const G = $game, P = G.P, C = P?.pbC; if (!C || P.ru) return;
  if (G.phase === "flight") return __pbStep(P, t);
  if (G.phase !== "after") return; const M = P.mv, k = M?.k;
  if (!k || G.car !== M.who || M.who.side === "def") {   // not caught: everybody out in front pulls up where he is
    for (const m of C.men) { if (m.held) __pbLock(m, 0, t); if (!m.p) continue; m.v = [m.v[0] * .97, m.v[1] * .97]; m.p = [m.p[0] + m.v[0] * __pbK, m.p[1] + m.v[1] * __pbK]; m.e.p = m.p; }
    return;
  }
  const b = M.who.p, c = __pb; if (!C.after) { C.after = 1; C.next = 0; if (M.who === C.S) k.aim = b[0] + C.side * 3; for (const m of C.men) m.until = t + c.hold[0] + c.hold[1] * k.rnd(); }
  __pbMove(P, C, b, t, (d) => !k.st.has(d) || k.st.get(d).pbDone > t);
  for (const m of C.men) {
    const d = m.d, q = d && k.st.get(d); if (!d || !q || t < m.off) continue;
    if (!m.held && Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) < c.reach && !k.done) { __pbLock(m, 1, t); m.until = t + (c.hold[0] + c.hold[1] * k.rnd()) * (C.kind.endsWith("back") ? c.long : 1) * (1 - c.seen * __pbSeen(P)) * (__ru.levels[__mvLevel()]?.[1] ?? 1) * (d.role.z ? c.zone[0] : 1); }
    if (!m.held) continue;
    if (k.done || t >= m.until || Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) > 2) { q.held = null; q.pbDone = t + .8; __pbLock(m, 0, t); m.off = t + .5; m.d = null; continue; }
    q.held = m; q.v = [0, 0]; const x = d.p[0] - b[0], y = d.p[1] - b[1], l = Math.hypot(x, y) || 1, s = [d.p[0] + x / l * .7 * __pbK, d.p[1] + y / l * .7 * __pbK]; d.p = s; const e = M.st.get(d); if (e) e.p = s;
  }
}
// Name tags of the men who block for a screen go away at the snap: they run right beside the man with the ball.
function __pbQuiet(e) { const G = $game; return e.blk && G.P?.con?.scr && ["live", "flight", "after"].includes(G.phase); }
// Drawn as blocking: linemen and receivers out in front, and the man each of them has hold of.
function __pbBlocks(e, P, T) {
  const C = P.pbC; if (!C || P.ru) return false;
  for (const [a, b] of e.pbS ?? []) if (T >= a && T < b) return true;
  const m = C.men.find((x) => x.e === e); return !!m && T >= m.rel && !($game.whistle && T >= $game.whistle && $game.phase !== "live");
}
}
