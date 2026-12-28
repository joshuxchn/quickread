// "Drag n drop" throwing for QB Dimes: pull back, let go to throw, right click for a bullet.
// Goes on last, after hitch.mjs, retro.mjs and versus.mjs. The rules it copies are written up in CONTROLS.md.
import { spot, spotHelpers } from "./spotthrow.mjs";
export const rules = {
  // Retro Bowl's own numbers. Its screen is 480 wide and it moves in 60 steps a second.
  dead: 20,          // a pull shorter than this is not a throw
  max: 100,          // pulling farther adds nothing
  cocked: 85,        // the arm only goes back past this
  strength: 10,      // quarterback's arm, 1 to 10
  skill: 10,         // quarterback's accuracy, 1 to 10: how much of the aim line you see
  // Ours: the normal ball gets a little more air and a little less speed (Retro Bowl: .08, .004, .35, 1.2, .5). Distances and the bullet are the same.
  power: .0748, perStrength: .00374,
  loft: .4,          // upward speed, as a share of forward speed
  bulletSpeed: 1.283, bulletLoft: .4375,
  drag: .986, gravity: .08,
  height: 14,        // height the ball leaves the hand
  land: 12,          // height at which it counts as arriving
  sense: .68,        // ours: how far you have to pull for a full throw, 1 is the old distance
  gap: 3,            // steps between dots
  hopFrom: 14, hopFull: 46, hop: [.2, .36], load: [.1, .45, .3],   // ours: throws this long (yards) end with a hitch step of this many seconds. He gathers for it while you pull: from this long, to this long, and what is left of it then
  dots: 10,          // dots, plus one for each point of skill
  pxPerYard: 20,
  // Ours. Retro Bowl's field is squashed: its longest throw is 33 of its yards. QB Dimes routes go deeper.
  yards: 1.65,
  catch: 1.65, run: 4, most: 6,   // how far a receiver can come off his route for the ball, in yards
};

const N = "[\\w$]+";
const esc = (s) => s.replace(/\$/g, "\\$");

export function addDragThrow(js) {
  if (!js.includes("function __hitchTime(") || !js.includes("function __rbPose(") || !js.includes("const __vs=")) throw new Error("drag throw: add the other three first");
  const find = (what, src) => {
    const hits = [...js.matchAll(new RegExp(src, "g"))];
    if (hits.length !== 1) throw new Error(`drag throw: expected one match for "${what}", found ${hits.length}`);
    return hits[0];
  };
  const name = (what, src) => find(what, src)[1];
  const edit = (what, src, fn) => {
    const m = find(what, src);
    js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length);
  };

  const H = name("state", `const (${N})=\\{screen:"home",mode:"daily"`), h = esc(H);
  const [, safety, , duel] = find("step", `const t=${h}\\.t\\+=${N};(?:__hitchTick\\(t\\);)?if\\((${N})&&\\((${N})\\(\\),${h}\\.phase==="live"\\)\\)\\{[^}]*\\}if\\((${N})\\)\\{`);
  const [, proj, , , ctx, dpr] = find("ground transform", `function ${N}\\(e,t\\)\\{const n=(${N})\\(e,t\\),s=\\1\\(e\\+1,t\\),(${N})=\\1\\(e,t\\+1\\);(return )(${N})\\.setTransform\\((${N})\\*`);
  const $ = {
    game: H, safety, duel, proj, ctx, dpr,
    draw: name("render", `function (${N})\\(\\)\\{${N}\\+\\+,${N}\\.forEach\\(e=>e\\(\\)\\)\\}`),
    say: name("chip", `(${N})\\("Checkdown"\\)`),
    hike: name("hike", `function (${N})\\(\\)\\{if\\(${h}\\.phase==="pre"\\)\\{if\\(${h}\\.mode==="tutorial"`),
    pass: name("throw", `function (${N})\\(e,t,n=!1\\)\\{if\\(${h}\\.phase!=="live"\\)return;`),
    dump: name("checkdown", `(?:${N})==="5"\\|\\|(?:${N})==="c"\\?(${N})\\(\\)`),
    route: name("route position", `e\\.recs\\.forEach\\(s=>s\\.p=${N}\\(e,s,t,(${N})\\(s,t\\)\\)\\)`),
    engine: name("landing", `=(${N})\\(${N},${N},${N},${N},s\\.g,!!s\\.sn\\.fc,s\\.sn\\.wx,!!s\\.sn\\.rz\\)`),
    who: name("receiver name", `You threw to \\$\\{(${N})\\(e\\.recs\\[t\\.ri\\]`),
  };
  const [, cam, fit] = find("picture of a new play", `(${N})\\.far=Math\\.min\\(30,${N}\\.g\\+11\\),(${N})\\(\\),(?=${h}\\.mode==="tutorial")`);
  Object.assign($, { cam, fit });
  const [, saver, inGame] = find("throw setting", `function (${N})\\(e\\)\\{if\\(!(${N})\\(\\)\\)\\{`);
  const mode = name("throw mode", `(${N})=\\(\\)=>${N}\\.pro\\?"pro":`);

  // ---- the setting
  edit("throw setting", `function ${esc(saver)}\\(e\\)\\{if\\(!${esc(inGame)}\\(\\)\\)\\{`, (m) => `${m[0]}__slSet(e==="retro"?1:e==="spot"?2:0);if(__slOn)return void ${$.draw}();`);
  edit("throw mode", `${esc(mode)}=\\(\\)=>`, (m) => `${m[0]}__slOn?(__slOn===2?"spot":"retro"):`);
  edit("throw choices", `\\["pro","Pro"\\]\\]\\.filter`, () => `["pro","Pro"],["retro","Drag n drop"],["spot","Tap a spot"]].filter`);
  edit("pause", `=\\(\\)=>!${N}\\.pro&&\\(${h}\\.mode`, (m) => m[0].replace("=>", "=>!__slActive()&&"));
  edit("keys", `(${N})==="b"\\?${N}\\("bullet"\\):\\1==="l"\\?`, (m) => `${m[1]}==="b"&&__slActive()?__slFlip():__slActive()&&(__spOn()?/^(l|escape)$/:/^(l|c|5|escape)$/).test(${m[1]})?0:${m[0]}`);
  edit("tap", `function ${N}\\(e\\)\\{if\\(!${N}\\(\\)\\)return ${N}\\(e\\);if\\(${N}\\)\\{`, (m) => m[0].replace("{", "{if(__slActive())return;"));
  edit("live buttons", `return (${N})\\.jsxs\\("div",\\{className:"ctrl",children:\\[\\1\\.jsx\\((${N}),\\{\\}\\),${N},${N}\\]\\}\\)\\}`,
    (m) => `if(__slActive()||__sg.game.P?.ru)return ${m[1]}.jsxs("div",{className:"ctrl",children:[${m[1]}.jsx(${m[2]},{}),__slHelp(${m[1]}),__spBar(${m[1]}),typeof __ruTake==="function"&&__ruTake(${m[1]})]});${m[0].slice(0, -4)},typeof __ruTake==="function"&&__ruTake(${m[1]})]})}`);

  // ---- the throw
  edit("landing", `(\\[${N},${N},${N},${N}\\]=)(${esc($.engine)}\\(${N},${N},${N},${N},s\\.g,!!s\\.sn\\.fc,s\\.sn\\.wx,!!s\\.sn\\.rz\\))(,${N}=)(${N}&&s\\.sn\\.wx===1)`,
    (m) => `${m[1]}__slShot?__slShot.at:${m[2]}${m[3]}__slShot?0:${m[4]}`);
  edit("window", `(${N}=)(${N})\\.o,(${N}=)\\2\\.w,(${N}=)(${N}\\(\\2\\)),(${N}=[^;]*?)(${N}===\\2\\.tch\\|\\|)([^;]*?,${N}=)(!!s\\.sn\\.vy&&!\\2\\.stop)`,
    (m) => `${m[1]}${m[2]}.o+(__slShot?.lag||0),${m[3]}${m[2]}.w,${m[4]}${m[5]}+(__slShot?.lag||0),${m[6]}!!__slShot||${m[7]}${m[8]}!__slShot&&${m[9]}`);
  // The defender sitting in the lane of a trap still gets there, and a bullet can fit into a tight window.
  edit("defenders in reach", `(${N})=s\\.sn\\.ph\\?(${N})\\.filter\\((${N})=>${N}\\(s,\\3,o,(${N}),f\\)\\):\\2;`, (m) => `${m[0]}__slLurk(o,${m[1]},${m[4]});`);
  edit("tight window", `;(${N})&&\\((${N})=\\{\\.\\.\\.\\1\\}\\)(?=,Object\\.assign\\(\\2,\\{ri:e,)`, (m) => `;__slShot&&(${m[2]}=__slTight(${m[2]},o,s)),${m[0].slice(1)}`);
  edit("clock", `__hitchTick\\(t\\);`, (m) => `${m[0]}__slTick(t);`);
  edit("ball", `(;if\\(${h}\\.car\\)${h}\\.bp=\\[${h}\\.car\\.p\\[0\\]\\+\\.35,[^;]*?\\];else if\\()(${N})\\)\\{`, (m) => `${m[1]}${m[2]}&&${m[2]}.sl)${H}.bp=__slBall(${m[2]},t);else if(${m[2]}){`);
  edit("drop", `txt:(${N})\\.hosp\\?"Big hit":"Broken up"`, (m) => `txt:${m[1]}.hosp?"Big hit":${m[1]}.off||"Broken up"`);
  edit("bounce", `(rgba\\(86,96,106,A\\)"\\}\\),)(${h}\\.whistle=e\\+1\\.15)`, (m) => `${m[1]}__slBounce(e),${m[2]}`);

  // ---- drawing
  edit("aim line", `__hitchDraw\\(e\\);`, (m) => `${m[0]}__slGround(e);`);
  edit("dots", `(function ${N}\\(e\\)\\{)(if\\(${h}\\.phase==="live"&&${h}\\.P\\)\\{if\\()`, (m) => `${m[1]}__slAir();${m[2]}`);
  edit("trail", `const (${N})=${h}\\.sty\\|\\|(${N})\\[0\\];if\\((${N})\\.save\\(\\),\\1\\.glow\\)`, (m) => `if(__slStreak())return;${m[0]}`);

  // ---- what the game says about a miss
  edit("miss text", `(${N}=)(${N}\\(e,s\\)\\?\`Incomplete\\.)`, (m) => `${m[1]}t.off?__slWhy(e,t):${m[2]}`);
  edit("pick text", `(${N}=)(${N}\\(t,s\\)==="trap"\\?\`Picked\\.)`, (m) => `${m[1]}t.off?__slWhy(e,t):${m[2]}`);
  edit("miss points", `(${N}=${N}\\(e,s\\)\\|\\|!!t\\.one,${N}=)(s\\.g==="B"\\|\\|${N}\\(t,s\\)\\|\\|${N})`, (m) => `${m[1]}!(t.off&&t.off!=="Covered"&&t.off!=="Dropped")&&(${m[2]})`);
  edit("coach text", `if\\((${N})\\.hosp\\)return (?=${N}&&\\1\\.tRel>)`, (m) => `if(${m[1]}.off)return __slWhy(t,${m[1]});${m[0]}`);
  edit("card text", `(?<=;)if\\((${N})===(${N})&&${N}\\(e,t\\)\\)(${N})=\`Right read, but`, (m) => `if(t.off)${m[3]}=__slWhy(e,t)+(${m[1]}===${m[2]}?" Right man, though.":"");else ${m[0]}`);
  edit("card ball", `(?<==)(${N}\\|\\|\\()(t\\.tc\\?t\\.right\\?)`, (m) => `${m[1]}t.off?__slName(t).toLowerCase():t.wide?"he had to reach":${m[2]}`);
  edit("row ball", `(?<=t\\.kind!=="int"&&\\()t\\.right\\?(?=\\([^;]{0,60}&&(${N})\\("\\+","Ball")`, (m) => `t.off?${m[1]}("−","Ball",__slWhy(e,t)):t.wide?${m[1]}("−","Ball","He had to go and get it. Land it on him for the full marks."):${m[0]}`);
  edit("title", `t\\.kind==="pbu"&&(${N})===${N}\\?\\{stare:"Right read, stared"`, (m) => `t.off?__slName(t):${m[0]}`);
  edit("title open", `return (${N})===(${N})\\?t\\.kind!=="comp"\\?`, (m) => `return t.off?${m[1]}===${m[2]}?"Right read, "+__slName(t).toLowerCase():__slName(t):t.wide&&${m[1]}===${m[2]}?"Right read, he had to reach":${m[0].slice(7)}`);
  edit("deep grade", `(?<=\\[80,40,20,20\\]\\),)(${N})=(?=${N}&&!)`, (m) => `t.wide&&(c=0),${m[1]}=t.wide?"G":`);
  edit("ball seen", `(?<=function ${N}\\(\\)\\{)const e=${h}\\.bp;(?=if\\(!e\\|\\|!e\\[3\\]\\)return;)`, () => `const e=__slSeen();`);
  edit("trap tape", `\\$\\{(${N})\\?(?=\` He looked open, but the \\$\\{(${N})\\((${N})\\)\\})`, (m) => '${' + `${m[1]}&&t.drag&&t.kind==="comp"?\` The \${${m[2]}(${m[3]})} was sitting in his lane, but the ball got past him.\`:${m[1]}?`);
  edit("compare text", `(?<=\\?)"picked":"broken up"`, () => `"picked":__slOn?"incomplete":"broken up"`);
  edit("tape text", `(${N})===(${N})\\?\`Right man, \\$\\{\\{early:`, (m) => `t.off?__slWhy(e,t):${m[0]}`);
  const tape = /t:([\w$]+)\(t\.tRel\),title:"Your throw"/g;
  if ([...js.matchAll(tape)].length !== 2) throw new Error("drag throw: tape not found");
  js = js.replace(tape, (_, c) => `t:${c}(t.at??t.tRel),title:"Your throw"`);
  edit("tip", `=${N}&&!${N}\\(e\\)\\?(${N})\\.jsxs\\("p",\\{className:"howthrow"`, (m) => `=__slActive()?__slHelp(${m[1]}):${m[0].slice(1)}`);
  edit("how to play list", `(\\["pro","Pro controls","[^"]*"\\])\\]`, (m) => `${m[1]},["retro","Drag n drop","Pull back anywhere on the field and let go to throw. Right click while pulling for a bullet, or tap a second finger. The play never stops, and your QB handles his eyes."],["spot","Tap a spot","Tap or click the field where you want the ball to land, and he throws it there. You lead the receiver yourself: nobody is picked for you. Right click for a bullet, or press Bullet first. C or Checkdown gives it to the running back. The play never stops."]]`);
  edit("how to play cut", `" Tap him right as he makes his cut: the white ring on his route lights up when he gets there\\."`, (m) => `__slOn===2?" Tap the grass where he will be when the ball gets there, not where he is now.":__slOn?" Pull back and let go as he makes his cut. Aim where he is going: the white dots show the way.":${m[0]}`);
  edit("how to play throw", `(${N})==="tap"\\?(?="Tap him for a lob to drop it over a defender)`, (m) => `${m[1]}==="spot"?"Right click throws a bullet: flatter and faster. On a phone, press Bullet first. Too far away, and he throws as far as he can on that line.":${m[1]}==="retro"?"A longer pull goes farther. Right click while pulling for a bullet: flatter and faster. On a phone, tap a second finger.":${m[0]}`);
  edit("first snap", `"Snap, tap a receiver, then Bullet to throw\\."`, (m) => `__spOn()&&__slActive()?"Tap the field to snap. Then tap where the ball should land.":__slActive()?"Pull back anywhere on the field to snap, then let go to throw.":${m[0]}`);
  edit("first throw", `"Tap a receiver, then Bullet\\. Throw before the ring around your QB runs out\\."`, (m) => `__spOn()&&__slActive()?"Tap where the ball should land, ahead of a man who is running. Do it before the ring around your QB runs out.":__slActive()?"Pull back, let go to throw. Do it before the ring around your QB runs out.":${m[0]}`);
  edit("key list", `keys:(?=${N}\\(\\)\\?\\[\\[\\["1","2","3","4"\\],"Lob to that receiver;)`, () => `keys:__spOn()&&__slActive()?[[["Click"],"Throw it to that spot"],[["Right click"],"Bullet to that spot"],[["B"],"Bullet on or off"],[["C"],"Checkdown"],[["W","A","S","D"],"Move in the pocket"],...${H}.mode==="vs"?[[["E"],"Tuck it and run"]]:[]]:__slActive()?[[["Drag"],"Pull back, let go to throw"],[["Right click"],"While pulling: bullet on or off"],[["B"],"Same as right click"],[["W","A","S","D"],"Move in the pocket"],...${H}.mode==="vs"?[[["E"],"Tuck it and run"]]:[]]:`);

  const code = `
var __slOn=0,__slShot=null,__slAim=null;
const __sl=${JSON.stringify(rules)},__sp=${JSON.stringify(spot)};
const __sg={${Object.entries($).map(([k, v]) => `get ${k}(){return ${v}}`).join(",")}};
${(helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "") + "\n" + spotHelpers.toString().replace(/^function spotHelpers\(\) \{\n|\n\}$/g, "")).replace(/\$(game|safety|duel|proj|ctx|dpr|draw|say|hike|pass|dump|route|engine|who|cam|fit)\b/g, "__sg.$1")}
`;
  const end = js.lastIndexOf("export{");
  if (end < 0) throw new Error("drag throw: end of script not found");
  return js.slice(0, end) + code + js.slice(end);
}

// Pasted into the game. $names reach the game's own names through one object, so they cannot clash with the names used here.
/* eslint-disable */
function helpers() {
// 0: off. 1: Drag n drop. 2: Tap a spot (spotthrow.mjs). Not 0 means "the ball is thrown to a place"; only 1 means "you pull".
try { __slOn = { retro: 1, spot: 2 }[localStorage.getItem("qbd-throw")] ?? 0; } catch {}
function __slSet(on) { const was = __slOn; __slOn = on === 2 ? 2 : on ? 1 : 0; __slAim = null; if (was !== __slOn && (was === 2 || __slOn === 2)) __spFit(); try { localStorage.setItem("qbd-throw", ["", "retro", "spot"][__slOn]); } catch {} }
function __slActive() {
  const G = $game;
  return !!__slOn && !$safety && !$duel && G.screen === "game" && G.mode !== "tutorial" && G.mode !== "mesh" && !(G.mode === "vs" && __vs.v?.poss === "cpu");
}

// ---- the flight, step by step as Retro Bowl does it
function __slFly(pull, bullet) {
  const c = __sl, power = c.power + c.perStrength * c.strength;
  const v = pull * power * (bullet ? c.bulletSpeed : 1), up = pull * power * c.loft * (bullet ? c.bulletSpeed * c.bulletLoft : 1);
  let n = 0, s = v, u = up, z = c.height, x = 0;
  while (n < 600 && !(u < 0 && z < c.land)) { s *= c.drag; u -= c.gravity; x += s; z += u; n++; }
  return { v, up, n, f: n / 60, far: x / c.pxPerYard * c.yards, pull, bullet };
}
// After n steps: how much of the way it has gone, and its height in yards above the grass.
function __slAt(fly, n) {
  const c = __sl;
  return [(1 - c.drag ** n) / (1 - c.drag ** fly.n), 2.2 + (fly.up * n - c.gravity * n * (n + 1) / 2) / c.pxPerYard * c.yards];
}
function __slBall(b, t) {
  const [s, z] = __slAt(b.sl, Math.min(b.sl.n, Math.max(0, (t - b.t0) * 60 / (b.sl.slow ?? 1))));
  return [b.from[0] + (b.to[0] - b.from[0]) * s, b.from[1] + (b.to[1] - b.from[1]) * s, z, 1, 0];
}

// The teach tape stops right at the release, where its recording has no ball yet.
function __slSeen() {
  const G = $game, b = G.P?.sl;
  return G.phase === "replay" && b && !G.bp?.[3] && G.rt >= b.t0 && G.rt <= b.t1 ? __slBall(b, G.rt) : G.bp;
}

// ---- aiming
// How much he is running, 0 to 1, and how much of the pull is left (pocket.mjs).
function __slRun(P) { return typeof __pkRun === "function" ? __pkRun(P) : 0; }
function __slFeet(P, a = __slAim) { return typeof __pkWeak === "function" ? __pkWeak(P, a && __slDir(P, a)) : 1; }
function __slPull(a) { if (a.to) return __spPull($game.P, a); return Math.min(__sl.max, Math.hypot(a.x - a.x0, a.y - a.y0) / a.s); }
// The throw goes exactly opposite the pull, as seen on the screen.
function __slDir(P, a) {
  if (a.to) return __spDir(P, a);   // a tapped spot
  const q = P.qb.p, o = $proj(q[0], q[1], 0), e = .01, i = $proj(q[0] + e, q[1], 0), j = $proj(q[0], q[1] + e, 0);
  const ax = i[0] - o[0], ay = i[1] - o[1], bx = j[0] - o[0], by = j[1] - o[1], dx = a.x0 - a.x, dy = a.y0 - a.y, det = ax * by - ay * bx;
  const x = (dx * by - dy * bx) / det, y = (ax * dy - ay * dx) / det, l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
}
function __slGood(P) {
  const a = __slAim;
  if (!a || !a.on || !a.to && __slPull(a) < __sl.dead) return null;
  const d = __slDir(P, a);
  return d[1] < -.17 ? null : d;     // aimed backwards: not a throw
}
function __slMove(x, y) {
  const a = __slAim, G = $game;
  if (!a) return;
  a.x = x; a.y = y;
  if (!a.on && __slPull(a) > __sl.dead) {
    if (G.phase === "pre") $hike();
    if (G.phase === "live") { a.on = 1; a.t = G.t; }
  }
}
function __slFlip() {
  const G = $game, P = G.P;
  if (!P || P.hitch || G.phase !== "live") return;
  if (P.spHold) P.spHold.bul = !P.slB;
  P.slB = !P.slB; $say(P.slB ? "Bullet" : "Normal throw"); $draw();
}
function __slRelease() {
  const a = __slAim, G = $game, P = G.P, dir = P && G.phase === "live" && !P.hitch ? __slGood(P) : null;
  if (dir) {
    const part = typeof __orPart === "function" ? __orPart(P) : 0, run = G.mode === "vs" ? 0 : __slRun(P), fly = __slFly(__slPull(a) * __slFeet(P, a), a.bul ?? !!P.slB), c = __hitchCfg, type = fly.bullet ? "bullet" : "lob";
    // The wind-up already ran while you were pulling back. Whatever is left plays out first.
    const w = c[type] * Math.min(1, Math.max(0, (fly.far - c.free) / (c.full - c.free)));
    // A long throw always ends with a hitch step, so you see him step into it. On the run there is no time for one.
    const k = run < .3 ? Math.min(1, Math.max(0, (fly.far - __sl.hopFrom) / (__sl.hopFull - __sl.hopFrom))) : 0;
    const set = Math.max(.3, run < .3 ? a.t + w : 0, k ? G.t + __slStep(fly.far, G.t - a.t) : 0);
    const at = Math.max(set, a.to ? G.t + __sp.wind : 0, run < .3 && typeof __bfPlant === "function" ? G.t + __bfPlant(P, G.t) : 0);   // from under center he has to get away from the line first (runbook.mjs)
    if (part) { __slSettle(P, dir, fly, type, 1, __orWait(P, at - G.t), k); P.hitch.s = __slLoad(G.t - a.t); }
    else if (run >= .3) __slSettle(P, dir, fly, type, 1);
    else if (G.t >= at) __slGo(P, dir, fly);
    else {
      const q = P.qb.p;
      if (k) P.hop = [G.t, at];
      P.hitch = { sl: 1, i: 0, k, type, t0: G.t, t1: 1e9, w: at - G.t, to: [q[0] + dir[0] * fly.far, q[1] + dir[1] * fly.far] };
      P.hitch.s = __slLoad(G.t - a.t); P.slWait = { at, dir, fly, to: P.hitch.to }; P.slCock ??= G.t;
    }
  }
  __slAim = null; $draw();
}
// Seconds of hitch step left after let-go, for a throw this long after pulling for this long.
function __slLoad(held) { const c = __sl.load; return 1 - (1 - c[2]) * Math.min(1, Math.max(0, (held - c[0]) / (c[1] - c[0]))); }
function __slStep(far, held) { const c = __sl, k = Math.min(1, (far - c.hopFrom) / (c.hopFull - c.hopFrom)); return k > 0 ? (c.hop[0] + (c.hop[1] - c.hop[0]) * k) * __slLoad(held) : 0; }
// Seconds until the ball would leave his hand if you let go now: the rest of the wind-up or the hitch step, whichever is longer.
function __slLeft(P, fly) {
  const c = __hitchCfg, t = $game.t, from = __slAim.t, w = c[fly.bullet ? "bullet" : "lob"] * Math.min(1, Math.max(0, (fly.far - c.free) / (c.full - c.free))), ready = P.pa ? __paTm(P).ready : 0, now = Math.max(t, ready);
  const set = Math.max(P.pa ? now : .3, (P.pa ? Math.max(from, ready - .2) : from) + w, now + __slStep(fly.far, t - from));
  return Math.max(now + (set - now) * (typeof __stArm === "function" ? __stArm(P.sn) : 1), t + (typeof __bfPlant === "function" ? __bfPlant(P, t) : 0)) - t;
}
// On the move his feet gather for a moment before the ball goes (pocket.mjs: set). He drifts on, and the throw is as weak as when he let go.
// wait, step (Player vs Computer): seconds before the ball goes and how far he steps up, both between a throw on the run and one with his feet set.
function __slSettle(P, dir, fly, type, drag, wait, step = 0) {
  const G = $game, q = P.qb.p, k = P.pkMove, w = wait ?? __pk.set * k.u, to = [q[0] + dir[0] * fly.far, q[1] + dir[1] * fly.far];
  P.pkS = __slWay(P, dir, w, type === "bullet" ? 1 : drag ? (fly.far > 32 ? 2 : 0) : type === "lob" ? 2 : 0, fly.far); k.hold = k.u;
  P.hitch = { sl: 1, i: 0, k: step * (1 - k.u), less: 1 - k.u, ran: 1, type, t0: G.t, t1: 1e9, w, to }; P.slWait = { at: G.t + w, dir, fly, to };
}
// How that throw looks (drawing only, bodies.mjs). Written down once, so the replay shows the same.
// k: R rolling right, sidearm. U rolling right, high ball. L rolling left, the split leap. K rolling left, low across his body. B fading back. F climbing. A men in front of him, straight up. O off one foot, drifting back and right. J a man is in his face.
// q: how much of it is on the run, 1 to 8 (bodies.mjs mixes the rest with the throw on set feet). stop: he had already pulled up. d: the way he bends away from the man. sd: the side he throws to. a: 1 bullet, 2 high. w: seconds he gathers. f: the angle he throws at, so he does not turn again halfway.
function __slWay(P, dir, w, a, far = 20) {
  const k = P.pkMove, q = P.qb.p, t = $game.t, l = Math.hypot(...k.tv) || 1, x = k.tv[0] / l, y = k.tv[1] / l, stop = Math.hypot(k.vx, k.vy) < 2.8 ? 1 : 0; let man = null, near = 99, wall = 0;
  for (const r of P.defs) { if (!r.role.r || __pkStuck(P, r, t)) continue; const g = Math.hypot(r.p[0] - q[0], r.p[1] - q[1]); if (g < near) { near = g; man = r; } }
  for (const r of [...P.ol, ...P.defs]) { const X = r.p[0] - q[0], Y = r.p[1] - q[1], u = X * dir[0] + Y * dir[1]; if (u > .3 && u < 2.6 && Math.abs(X * dir[1] - Y * dir[0]) < .8) wall = 1; }   // somebody stands in the way of his step and of the ball
  let n = Math.abs(x) > .55 ? (x < 0 ? (a === 1 || !a && far < 15 ? "K" : "L") : y < -.5 && a !== 1 ? "O" : a === 2 || !a && far > 27 ? "U" : "R") : y > 0 ? (wall ? "A" : "F") : "B";
  const at = man && ((man.p[0] - q[0]) * x + (man.p[1] - q[1]) * y) / (near || 1); if (near < (/[RULK]/.test(n) ? 1.8 : 2.2) && (stop || at > (n === "B" ? -.5 : .4))) n = "J";
  return { k: n, q: Math.max(1, Math.round(8 * Math.pow(Math.min(1, k.u), .8))), stop, d: n === "J" && man.p[0] > q[0] ? -1 : 1, sd: dir[0] > .12 ? 1 : -1, a, w, f: Math.max(-78, Math.min(78, Math.atan2(dir[0], Math.max(.02, dir[1])) * 180 / Math.PI)) };
}
function __slTick(t) {
  const G = $game, P = G.P, a = __slAim;
  if (G.phase !== "live" || !P) { if (!["intro", "motion", "pre"].includes(G.phase)) __slAim = null; return; }
  __spTick(t);
  if (P.slWait) { if (t >= P.slWait.at) { const w = P.slWait; P.slWait = P.hitch = null; __slGo(P, w.dir, w.fly, w.to, w.back); } }
  else if (a && !a.on) __slMove(a.x, a.y);
  else if (a && __slGood(P) && __slPull(a) > __sl.cocked) P.slCock ??= t;
  else P.slCock = null;
}

// ---- letting it go
function __slGo(P, dir, fly, spot, toBack) {
  const G = $game, c = __sl, r = G.t, T = r + fly.f, q = [P.qb.p[0], P.qb.p[1]], part = typeof __orPart === "function" ? __orPart(P) : 0, ran = part || __slRun(P) >= .3 ? 1 : 0, wild = typeof __pkOff === "function" ? __pkOff(P, dir, fly.far).map((x) => x * (toBack ? __cd.run.off : 1)) : [0, 0];
  if (P.spTo && !toBack) { const x = __spOff(P, fly.far); wild[0] += x[0]; wild[1] += x[1]; }
  const to = [(spot ? spot[0] : q[0] + dir[0] * fly.far) + wild[0], (spot ? spot[1] : q[1] + dir[1] * fly.far) + wild[1]];
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), type = fly.bullet ? "bullet" : "lob";
  // Half stopped, he still falls a step the way he was going.
  if (part && P.pkS?.stop) { const k = P.pkMove, l = Math.hypot(...k.tv) || 1, v = 2.6 * part; k.vx += k.tv[0] / l * v; k.vy += k.tv[1] / l * v; }
  // Close to the sideline, a receiver can still keep his feet in.
  if (to[0] < .5 && to[0] > -.8) to[0] = .5; if (to[0] > 52.8 && to[0] < 54.1) to[0] = 52.8;
  const out = to[0] < .3 || to[0] > 53 || to[1] > P.g + 9.7;
  if (typeof __mvThrow === "function") { __mvThrow(P, { to, f: fly.f, fly, type, drag: 1, ran, out, back: toBack, ...(part ? { part, feet: P.pkS?.stop, reach: P.recs.map((o) => { const p = $route(o, r + .9); return !o.blk && gap(p, q) > __orReach(P, p) ? 1 : 0; }) } : {}) }); if (P.spTo && !toBack) __spAfter(P, to); return; }   // decided by who gets there (movement.mjs)
  const list = P.recs.map((o, i) => ({ o, i, p: $route(o, T) })).filter((x) => !x.o.blk).map((x) => ({ ...x, d: gap(x.p, to) })).sort((a, b) => a.d - b.d);
  const best = list[0], reach = Math.min(c.most, c.catch + c.run * Math.max(0, fly.f - .15));
  const back = P.ck ? $route(P.ck, T - P.ck.t0) : null, bd = back ? gap(back, to) : 99;
  const done = (end) => {
    Object.assign(G.ball, { from: q, to: end, t0: r, t1: T, sl: fly, up: null });
    G.thr = { t0: r, t1: T }; G.slo = null; P.sl = { ...G.ball };
    $say(fly.bullet ? "Bullet" : "Ball’s out"); $draw();
  };
  if (back && !out && bd <= Math.min(reach, 3) && (!best || bd < best.d)) {
    $dump(); if (!G.ball || G.phase !== "flight") return;
    G.ev.to = back; return done(back);
  }
  if (!best) return;
  // His window is counted from a normal QB Dimes ball. This one can be faster, so it is on time if either the release or the arrival is.
  const o = best.o, was = T - $engine(q, o, r, o.tch === "lob", P.g, !!P.sn.fc, 0, !!P.sn.rz)[1];
  const judged = Math.min(Math.max(r, was), Math.max(Math.min(r, was), o.ideal)), off = [to[0] - best.p[0], to[1] - best.p[1]];
  if (!out && best.d <= reach) {
    P.hitchGo = 1; __slShot = { at: [to, fly.f, off, r], lag: r - judged, bullet: fly.bullet };
    try { $pass(best.i, type, true); } finally { P.hitchGo = 0; __slShot = null; }
    if (G.phase !== "flight") return;
    Object.assign(G.ev, { tRel: judged, at: r, drag: 1, ran });
    if (G.ev.kind === "comp" && best.d > reach * .6) { G.ev.wide = 1; G.ev.right = false; }   // caught, but he had to stretch: no ball points
    return done(G.ev.to);
  }
  // Nobody can get there. A defender who can may pick it off.
  const near = out ? null : P.defs.filter((d) => !d.role.r).map((d) => ({ d, w: gap(d.p, to) - 6.5 * Math.max(0, fly.f - .25) })).sort((a, b) => a.w - b.w)[0];
  const got = near && near.w <= .5 && fly.far >= 100 / c.pxPerYard * c.yards ? near.d : null;
  const along = off[0] * dir[0] + off[1] * dir[1], side = Math.sqrt(Math.max(0, best.d ** 2 - along ** 2));
  G.ev = {
    ran, kind: got && __slLuck(P) < .5 ? "int" : "pbu", ri: best.i, tRel: judged, at: r, to, tc: type, right: false, clean: false, eyeT: 0, lock: 0, lookoff: false, readers: false, needLO: false, auto: 1, hw: 0,
    sep: Math.round(Math.min(...P.defs.filter((d) => !d.role.r).map((d) => gap(d.p, o.p)), 99) * 10) / 10, by: Math.max(1, Math.round(best.d)),
    off: out ? "Out of bounds" : side > Math.abs(along) ? "Off target" : along > 0 ? "Overthrown" : "Underthrown",
  };
  if (got) { G.ev.pm = got; G.ev.pmh = "under"; got.pl = { a: [got.p[0], got.p[1]], b: to, t0: r + .2, t1: T, lin: 1 }; }
  // The nearest receiver still chases it.
  const run = Math.min(1, reach / best.d);
  P.lead = best.d < 14 && !out ? { id: o.id, t0: r, t1: T, off: [off[0] * run, off[1] * run], beat: false } : undefined;
  Object.assign(G, { sel: null, aim: null, call: null, brk: null, ball: { z0: 2.2, z1: 2, h: 0 }, phase: "flight" });
  done(to);
}
function __slLuck(P) { return Math.abs(Math.sin((P.sn.seed || 1) * 12.9898 + Math.round($game.t * 60) * 78.233) * 43758.5453) % 1; }
function __slLurk(o, list, at) {
  const d = o.lurker, f = __slShot?.at[1];
  if (__slShot && o.g === "T" && d && !list.includes(d) && Math.hypot(d.p[0] - at[0], d.p[1] - at[1]) < 2.5 + 9 * f) list.push(d);
}
function __slTight(k, o, P) {
  if (!__slShot.bullet || o.g !== "C" || k.kind !== "pbu" || k.early || !(k.sep >= 1)) return k;
  return __slLuck(P) < Math.min(.25, .1 * k.sep) ? { kind: "comp", clean: false, contest: 1, sep: k.sep } : k;
}
function __slBounce(t) {
  const G = $game, e = G.ev, b = G.P.sl;
  if (!e.off || !b || e.pm) return;
  const l = Math.hypot(b.to[0] - b.from[0], b.to[1] - b.from[1]) || 1, k = b.sl.bullet ? 4 : 2.5;
  G.ball = { from: b.to, to: [b.to[0] + (b.to[0] - b.from[0]) / l * k, b.to[1] + (b.to[1] - b.from[1]) / l * k], z0: 1.4, z1: 0, h: .5, t0: t, t1: t + .5 };
}
function __slName(e) { return e.off === "Covered" ? (e.kind === "int" ? "Picked" : "Broken up") : e.off === "Dropped" ? "Dropped" : "Off target"; }
function __slWhy(P, e) {
  const who = $who(P.recs[e.ri].id, P.lab), by = `${e.by} yard${e.by === 1 ? "" : "s"}`;
  const on = e.feet ? ", feet not set yet" : e.across ? " throwing across your body" : e.falling ? " falling away" : e.ran ? " on the run" : "";
  if (e.off === "Covered") { const d = $game.ev?.pm?.lab, by = { CB: "corner", S: "safety", LB: "linebacker", NB: "nickel back" }[d] ?? "defender"; const late = typeof __ldSay === "function" ? __ldSay(e, who, by) : ""; return late ? `${e.kind === "int" ? "Picked" : "Broken up"}. ${late}` : e.kind === "int" ? `Picked. The ${by} got to the ball before ${who}.` : `Broken up. The ${by} was there with ${who} when the ball came down.`; }
  if (e.off === "Dropped") return `Incomplete. It was there, and ${who} dropped it.`;
  const miss = e.sp && e.off !== "Out of bounds" ? __spMiss(e, who, by) : e.off === "Out of bounds" ? "You threw it out of bounds" : e.off === "Overthrown" ? `You overthrew ${who} by ${by}${on}` : e.off === "Underthrown" ? `You came up ${by} short of ${who}${on}` : `You missed ${who} by ${by}${on}`;
  if (e.kind === "int" && e.sp) return `Picked by a defender in the way. ${miss}.`;
  return e.kind === "int" ? `Picked. ${miss}, right to a defender.` : `Incomplete. ${miss}.`;
}

// ---- what you see
// The quarterback: holds the ball, arm back on a long pull, one throwing pose for about a second.
function __slPose(P, T) {
  const rel = P.sl?.t0 ?? 1e9;
  if (!P.sl && !__slActive()) return null;
  if (T >= rel) return T < rel + 1 ? ["throw", 1] : ["stand", 0];
  if (T < .22) return null;
  if (P.slCock != null && T >= P.slCock) return ["cock", 0];
  return T < .5 ? null : ["stand", 0, 1];
}
function __slDots(P, each) {
  const c = __sl, dir = $game.phase === "live" && !P.hitch && __slActive() ? __slGood(P) : null;
  if (!dir) return;
  const fly = __slFly(__slPull(__slAim) * __slFeet(P), !!P.slB), q = P.qb.p, skill = c.skill - 6 * __slRun(P);   // on the run he sees less of the line
  for (let n = c.gap, p = 0; p < c.dots + skill && fly.up - c.gravity * n > -.15 * skill && c.height + fly.up * n - c.gravity * n * (n + 1) / 2 > 0; n += c.gap, p++) {
    const [s, z] = __slAt(fly, n);
    each(q[0] + dir[0] * fly.far * s, q[1] + dir[1] * fly.far * s, z);
  }
}
// On the grass, under the players: the dots' shadows, and after the throw a yellow mark where it comes down.
function __slGround(P) {
  const G = $game, C = $ctx;
  __spDraw(P);
  document.body.classList.toggle("sl-on", __slActive() && ["intro", "motion", "pre", "live"].includes(G.phase));
  document.body.classList.toggle("sl-live", __slActive() && G.phase === "live");
  if (G.phase === "pre" && __slAim) __slMove(__slAim.x, __slAim.y);   // pulled while the motion man was still moving
  __slDots(P, (x, y) => {
    const p = $proj(x, y, 0); if (p[3] < 1) return;
    const s = Math.max(2, __rbPx(p[2]) / $dpr);
    C.fillStyle = "rgba(0,0,0,.5)"; C.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
  });
  if (G.phase === "pre" || G.phase === "intro") G.camT = __slView();
  // Where this pull would land.
  const dir = G.phase === "live" && !P.hitch && __slActive() ? __slGood(P) : null;
  if (dir) { const far = __slFly(__slPull(__slAim) * __slFeet(P), !!P.slB).far, q = P.qb.p; __slRing(q[0] + dir[0] * far, q[1] + dir[1] * far, 1.1, "#ffffff", .8); }
  const T = __rbNow(), any = G.phase === "flight" ? G.ball : P.sl;
  // The ring closes on the landing spot as the ball comes down, and shuts when it arrives.
  if (any?.to && !$duel && T >= any.t0 && T < any.t1) { const left = 1 - (T - any.t0) / (any.t1 - any.t0); const at = any.at ?? any.to; __slRing(at[0], at[1], .9 + 2.6 * left, "#ffff00", .95); }
  const b = P.sl; if (!b || T < b.t0 || T >= b.t1) return;
  const p = $proj(b.to[0], b.to[1], 0); if (p[3] < 1) return;
  const mark = __rbPic("slmark", 7, 5, () => [..."..#.#..###.###.......###.###..#.#.."].map((k) => k === "#" ? "Y" : ""), { Y: "#ffff00" });
  C.save(); C.globalAlpha = 1;
  __rbBlit(mark, p[0], p[1], __rbPx(p[2]), 3, 2); C.restore();
}
// How far the camera stands back, so there is room under the quarterback to pull.
function __slView() { if (!__slActive() || __spOn() || typeof __mv === "undefined") return 0;   /* no room to pull needed for a tap */ if (!$ctx) return __mv.view.normal; const c = $ctx.canvas, a = c.height / c.width; return a > 1 ? __mv.view.tall : a > .45 ? __mv.view.normal : __mv.view.wide; }
// How far downfield it would land and how long until it gets there (the hitch step counted), next to the ring. Stays on the screen when the spot is off the top.
function __slYards(x, y, f, more = "") {
  const C = $ctx, p = $proj(x, y, 0); if (p[3] < 1) return;
  const w = C.canvas.width / $dpr, s = w < 500 ? 12 : 14, t = `${Math.max(0, Math.round(y))} yd${f == null ? "" : `  ${f.toFixed(1)} s`}${more}`; C.save(); C.font = `600 ${s}px ui-monospace,Menlo,Consolas,monospace`; C.textBaseline = "middle"; C.textAlign = "left";
  const m = C.measureText(t).width, up = p[1] + 1.1 * p[2] < 0, left = Math.max(6, Math.min(w - m - 6, p[0] - m / 2 + (up ? m : 0))), top = Math.max(s + 4, p[1] + 1.1 * p[2] + s * .9);
  C.fillStyle = "rgba(20,24,24,.72)"; C.fillRect(left - 4, top - s * .75, m + 8, s * 1.5); C.fillStyle = "#fff"; C.fillText(t, left, top + 1); C.restore();
}
// A blocky ring lying on the grass.
function __slRing(x, y, r, color, alpha) {
  const C = $ctx, m = $proj(x, y, 0); if (m[3] < 1) return;
  const s = Math.max(2, __rbPx(m[2]) / $dpr), n = Math.max(40, Math.round(r * 60)), seen = new Set(); C.save(); C.globalAlpha = alpha;
  const at = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, p = $proj(x + Math.cos(a) * r, y + Math.sin(a) * r, 0); if (p[3] < 1) continue; const u = Math.round(p[0] / s), v = Math.round(p[1] / s), k = u + "," + v; if (!seen.has(k)) { seen.add(k); at.push([u * s, v * s]); } }
  C.fillStyle = "rgba(0,0,0,.45)"; for (const [u, v] of at) C.fillRect(u - s / 2, v + s / 2, s, s);
  C.fillStyle = color; for (const [u, v] of at) C.fillRect(u - s / 2, v - s / 2, s, s); C.restore();
}
// In front of the players: the aim line itself, white dots along the ball's path.
function __slAir() {
  const P = $game.P; if (!P) return;
  __spAir(P);
  const dir = $game.phase === "live" && !P.hitch && __slActive() ? __slGood(P) : null;
  __slDots(P, (x, y, z) => {
    const p = $proj(x, y, z + __rbLift); if (p[3] < 1) return;
    __rbBlit(__rbPic("sldot", 4, 4, () => [...".oo.oWWooWWo.oo."].map((k) => k === "." ? "" : k), { o: "#000000", W: "#ffffff" }), p[0], p[1], __rbPx(p[2]), 2, 2);
  });
  if (dir) { const fly = __slFly(__slPull(__slAim) * __slFeet(P), !!P.slB), far = fly.far; __slYards(P.qb.p[0] + dir[0] * far, P.qb.p[1] + dir[1] * far, fly.f + (typeof __orPart === "function" && __orPart(P) ? __orWait(P, __slLeft(P, fly)) : __slRun(P) >= .3 ? __pk.set * __slRun(P) : __slLeft(P, fly))); }
}
// The streak: the ball's last 20 positions, fading. A bullet covers more ground each step, so its streak is longer.
function __slStreak() {
  const G = $game, b = G.P?.sl; if (!b) return false;
  const T = __rbNow(), n = (T - b.t0) * 60;
  if (T < b.t0 || T > b.t1) return true;
  const h = __sl.height + b.sl.up * n - __sl.gravity * n * (n + 1) / 2;
  let a = Math.min(Math.max(0, h) * .005, .09), was = $proj(...((q) => [q[0], q[1], q[2] + __rbLift])(__slBall(b, T))); { const o = __slHand(T); was[0] += o[0]; was[1] += o[1]; }
  const C = $ctx; C.save(); C.fillStyle = "#fff";
  for (let i = 1; i <= 20 && n - i >= 0; i++, a *= .9) {
    const [x, y, z] = __slBall(b, T - i / 60), p = $proj(x, y, z + __rbLift); if (p[3] < 1) continue;
    const s = __rbPx(p[2]) / $dpr, o = __slHand(T - i / 60); p[0] += o[0]; p[1] += o[1]; C.globalAlpha = a * .745;
    C.save(); C.translate(p[0], p[1]); if (was) C.rotate(Math.atan2(was[1] - p[1], was[0] - p[0]));
    C.fillRect(-3 * s, -1.5 * s, 6 * s, 3 * s); C.fillRect(-4 * s, -.5 * s, s, s); C.fillRect(3 * s, -.5 * s, s, s); C.restore(); was = p;
  }
  C.restore(); return true;
}
// The ball leaves from his hand and joins its path over the first few steps. Drawing only.
function __slHand(T) { return $game.P?.sl ? __bdHand(T) : [0, 0]; }
function __slHelp(J) {
  if (typeof __ruTheirs === "function" && __ruTheirs()) return null;
  const touch = matchMedia("(pointer:coarse)").matches;
  return J.jsx("p", { className: "sl-help", children: $game.P?.tk && $game.phase === "live" ? (touch ? "Drag left or right to steer him." : "Steer with WASD, or let him find the lane.") : $game.P?.ru ? (touch ? "Drag left or right to steer him." : $game.P.ru.qbr ? "Steer with WASD. S slides." : "Steer him with A and D.") : __spOn() ? __spHelp(touch) : `Pull back anywhere, let go to throw. ${touch ? "Tap a second finger" : "Right click"} while pulling for a bullet.${!touch && typeof __pkRun === "function" ? ` Move with WASD.${$game.mode === "vs" && typeof __ruTake === "function" ? " W runs past the line, E tucks the ball and runs." : ""}` : ""}` }, "slhelp");
}

// ---- mouse and touch
{
  const css = document.createElement("style");
  css.textContent = ".sl-on .screen canvas{touch-action:none;cursor:crosshair}.sl-live,.sl-live *,.qfs .sl-on .ctrl,.qfs .sl-on .ctrl *{touch-action:none}.sl-on .ctrl .pre button:disabled{pointer-events:none}.sl-live{user-select:none;-webkit-user-select:none}.sl-help{margin:6px 0;text-align:center;font-size:13px;line-height:1.35;color:inherit;opacity:.85}.sl-on .screen .sit{pointer-events:none}@media (max-width:600px){.ctrl:has(.btn.hot) .sl-help{display:none}.ctlrow[aria-label=\"How you throw\"] button{flex:1 1 auto;min-width:0;padding:4px;font-size:11.5px;line-height:1.1;white-space:normal}.ctlrow[aria-label=\"How you throw\"] span{display:none}}";
  document.head.append(css);
  const over = (e) => __slActive() && e.target instanceof Element && !!e.target.closest(".screen");
  // A pull may also start beside or below the field, anywhere that is not a button or a link. On touch only once the ball is live, so the page still scrolls before that.
  const around = (e) => (e.pointerType ?? "mouse") !== "touch" || $game.phase === "live" || document.documentElement.classList.contains("qfs") ? !!document.querySelector(".game .screen") && !document.querySelector("[role=dialog]") && !e.target.closest("button,a,input,select,textarea,label,summary,details,.vs-panel,.side") && $game.screen === "game" : false;
  const field = (e) => __slActive() && __slOn === 1 && !$game.P?.tk && ["intro", "motion", "pre", "live"].includes($game.phase) && e.target instanceof Element && (e.target.matches(".screen canvas") || around(e));
  const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const start = (e, id) => {
    if ($game.P?.hitch) return;
    // Near the bottom of the window there is less room to pull, so the pull counts for more there.
    const wide = document.querySelector(".screen canvas").getBoundingClientRect().width / 480, room = (innerHeight - e.clientY - 6) / __sl.max;
    __slAim = { id, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, s: Math.max(.25, Math.min(__sl.sense * Math.max(1.4, wide), room * .92)) };
    document.activeElement?.blur?.();
  };
  // A pull may even start on Snap, Motion or the other buttons under the field: a press that moves is a pull, one that stays is a click.
  let second = null, menu = 0, press = null, still = 0;
  const pressed = (e, id) => __slActive() && __slOn === 1 && ["intro", "pre"].includes($game.phase) && (id === "mouse" || document.documentElement.classList.contains("qfs")) && e.target instanceof Element && e.target.closest(".game .ctrl button") ? { id, clientX: e.clientX, clientY: e.clientY } : null;   // touch: only in full screen, the page has to scroll otherwise
  const on = (type, fn) => window.addEventListener(type, fn, { capture: true, passive: false });
  // Mouse: left button pulls, right button let go while pulling switches the bullet on or off.
  on("mousedown", (e) => { if (__slAim?.id === "mouse" || field(e)) { eat(e); if (e.button === 0 && !__slAim) start(e, "mouse"); if (e.button === 2) menu = performance.now(); return; } press = e.button === 0 ? pressed(e, "mouse") : null; });
  on("mousemove", (e) => { if (press && !(e.buttons & 1)) press = null; if (press && !__slAim && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 10) { start(press, "mouse"); press = null; still = 1; } if (__slAim?.id === "mouse") { if (!(e.buttons & 1)) __slRelease(); /* let go outside the window */ else __slMove(e.clientX, e.clientY); } });
  on("click", (e) => { if (still) { still = 0; if (e.detail) eat(e); } });
  on("mouseup", (e) => {
    press = null; if (still) setTimeout(() => { still = 0; });
    if (__slAim?.id !== "mouse") return;
    eat(e);
    if (e.button === 2) { menu = performance.now(); if (__slAim.on) __slFlip(); }
    if (e.button === 0) { __slMove(e.clientX, e.clientY); __slRelease(); }
  });
  on("contextmenu", (e) => { if (__slAim || over(e) || performance.now() - menu < 600) e.preventDefault(); });
  // Touch: one finger pulls, tapping a second finger does the same as a right click.
  on("pointerdown", (e) => {
    if (e.pointerType === "mouse") { if (field(e)) { e.stopImmediatePropagation(); if (e.button === 0) try { e.target.setPointerCapture(e.pointerId); } catch {} } return; }   // keeps the mouse even past the window's edge
    if (__slAim && e.pointerId !== __slAim.id && !e.target.closest?.(".ru-go")) { eat(e); second = e.pointerId; } else if (field(e)) { eat(e); start(e, e.pointerId); } else if (!__slAim) press = pressed(e, e.pointerId);
  });
  on("pointermove", (e) => {
    if (e.pointerType !== "mouse" && press?.id === e.pointerId && !__slAim && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 10) { start(press, press.id); press = null; still = 1; setTimeout(() => { still = 0; }, 2500); }
    if (e.pointerType !== "mouse" && __slAim?.id === e.pointerId) __slMove(e.clientX, e.clientY);
  });
  on("pointerup", (e) => {
    if (e.pointerType === "mouse") return;
    press = null; if (still) setTimeout(() => { still = 0; }, 60);
    if (e.pointerId === second) { second = null; if (__slAim) { eat(e); if (__slAim.on) __slFlip(); } } else if (__slAim?.id === e.pointerId) { eat(e); __slMove(e.clientX, e.clientY); __slRelease(); }
  });
  on("pointercancel", (e) => { press = null; if (__slAim?.id === e.pointerId) { __slAim = null; $draw(); } if (e.pointerId === second) second = null; });
  window.addEventListener("blur", () => { if (__slAim && __slAim.id !== "mouse") { __slAim = null; $draw(); } });
}
}
