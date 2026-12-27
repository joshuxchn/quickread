// Moving in the pocket with W, A, S and D (or the arrow keys). Goes on after dragthrow.mjs. Written up in POCKET.md.
// Stand still and the play is exactly as it was. Once you move, the rush has to chase you: they must touch you for a sack.
export const pocket = {
  speed: 6.4, start: 34, stop: 38,   // quarterback: yards a second, and how fast he gets there and stops
  settle: .45,                       // seconds after stopping until his feet are set again
  weak: .24, weakAcross: .12,        // share of the pull lost at a full run, and how much more when it goes across his body
  miss: 1, missFar: .13, across: 1.2, // how far a throw on the run can land off, in yards: always, per yard thrown, and extra across his body
  left: .5,                          // he is right-handed: running left, every throw is at least this much across his body
  back: -10.2, front: -4, edge: 4.6, // how deep he can drop, how close to his line he can step, and how wide the line is
  line: 5.4, rush: 6.6, mad: 2,    // rushers: linemen, everyone else, and how much faster they get each second after the pocket is gone
  touch: 1.05,                       // yards between them for a sack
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
  edit("sack", `${h}\\.phase==="live"&&t>=${m0}\\(e\\)&&`, () => `${H}.phase==="live"&&__pkDown(e,t,${mo}(e))&&`);
  edit("sack event", `\\{kind:"sack",\\.\\.\\.\\(${h}\\.P\\.hitch`, (m) => m[0].replace(`{kind:"sack",`, `{kind:"sack",...__pkSack(),`));
  edit("ring", `(=${N}\\(1-e/)${m0}\\(t\\)(,0,1\\))`, (m) => `${m[1]}__pkClock(t,e,${mo}(t))${m[2]}`);
  edit("sack text", `\\(t\\.hitch\\?"Sacked mid-throw`, (m) => `(t.ran&&!t.hitch?"Sacked. They ran you down.":t.hitch?"Sacked mid-throw`);
  edit("sack coach", `if\\(n\\.kind==="sack"&&n\\.hitch\\)return`, (m) => `if(n.kind==="sack"&&n.ran&&!n.hitch)return"Moving buys you a moment, not the whole play. Throw it sooner.";${m[0]}`);
  edit("sacked tape", `t:(${N})\\(${m0}\\((${N})\\)-\\.02\\),title:"Sacked"`, (m) => `t:${m[1]}((${m[2]}.pkT??${mo}(${m[2]}))-.02),title:"Sacked"`);
  edit("help", `( and a blitz gets there quicker\\.)`, (m) => `${m[1]} Move with W, A, S and D to buy time. On the run your throws are weaker and less accurate, worst of all going left or back across your body. Stop and set your feet first.`);
  // The wind-up labels and the white tick use the time you really have.
  const cut = js.indexOf("const __hitchCfg=");
  js = js.slice(0, cut) + js.slice(cut).replaceAll(`${mo}(P)`, `__pkClock(P,${H}.t,${mo}(P))`);

  const code = `\nconst __pg={get clock(){return ${mo}}};\nconst __pk=${JSON.stringify(pocket)};\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$clock\b/g, "__pg.clock").replace(/\$(game|safety|duel|route)\b/g, "__sg.$1")}\n`;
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
function __pkPace(d, late) { return (d.lab === "DL" ? __pk.line : __pk.rush) + Math.max(0, late) * __pk.mad; }

// One step (a 120th of a second): move him, then the men rushing him.
function __pkStep(P, t) {
  const G = $game, c = __pk, dt = 1 / 120, live = G.phase === "live", has = (k) => __pkKeys.has(k) ? 1 : 0;
  let wx = 0, wy = 0, k = P.pkMove;
  if (live && !P.hitch && t > (P.sn.bf ? .3 : .1) && (P.goRun || __pkCan())) { if (P.goRun && !has("d")) { wx = has("r") - has("l") || __ruGap(P, t); wy = 1; } else { wx = has("r") - has("l"); wy = has("u") - has("d"); } const l = Math.hypot(wx, wy) || 1; wx *= c.speed / l; wy *= c.speed / l; }
  if (!k) { if (!live || !wx && !wy) return; k = P.pkMove = { x: 0, y: 0, vx: 0, vy: 0, u: 0, at: new Map() }; P.bfStop ??= t; }
  const dx = wx - k.vx, dy = wy - k.vy, d = Math.hypot(dx, dy), a = (wx || wy ? c.start : c.stop) * dt, s = d > a ? a / d : 1;
  k.vx += dx * s; k.vy += dy * s;
  const base = __pkBase(P, t), clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), was = [base[0] + k.x, base[1] + k.y];
  let x = clamp(was[0] + k.vx * dt, 1.6, 51.7);
  // Forward (W) takes him over the line in Player vs Computer: from there he is a runner (runbook.mjs). He has to find a gap between his blockers.
  const over = wy > 0 && G.mode === "vs" && typeof __ruCross === "function", top = over ? 1 : Math.max(G.mode === "vs" ? Math.min(was[1], 0) : -99, c.front + (-.6 - c.front) * clamp((Math.abs(x - 26.65) - c.edge) / 1.9, 0, 1)), low = Math.min(base[1], Math.max(c.back, P.g - 99));
  let y = clamp(was[1] + k.vy * dt, low, Math.max(low, top));
  if (x !== was[0] + k.vx * dt) k.vx = 0; if (y !== was[1] + k.vy * dt) k.vy = 0;
  if (over && y > -4) for (const o of P.ol) { const gx = x - o.p[0], gy = y - o.p[1], g = Math.hypot(gx, gy); if (g < .85) { const s = (Math.sign(gx) || 1) * Math.min(.85 - g, 4.5 * dt); x += s; if (gy < 0 && g < .6) { y -= Math.max(0, k.vy) * dt * .8; } } }
  k.x = x - base[0]; k.y = y - base[1]; P.qb.p = [x, y];
  G.camT = live ? Math.min(typeof __slView === "function" ? __slView() : 0, y + 8.2) : Math.max(0, G.camT || 0);   // the view backs up with him
  k.u = Math.max(Math.min(1, Math.hypot(k.vx, k.vy) / c.speed), k.u - dt / c.settle);
  // Rushers start on their usual path and bend toward him. When their time is up they go straight at him.
  const clock = $clock(P), w = clamp((t / clock - .3) / .5, 0, 1), bend = w * w * (3 - 2 * w);
  k.near = 99; k.rem = 99;
  for (const r of P.defs) {
    if (!r.role.r || (r === P.rbc && typeof __mvOn === "function" && __mvOn() && (P.rbw || t > .3))) continue;   // the man who picked up the running back has let the rush go
    let p = k.at.get(r);
    if (!p) k.at.set(r, p = [r.p[0], r.p[1]]);
    else {
      const to = t < clock ? [r.p[0] + bend * k.x, r.p[1] + bend * k.y] : [x, y], gx = to[0] - p[0], gy = to[1] - p[1], g = Math.hypot(gx, gy);
      const go = Math.min(__pkPace(r, t - clock) * dt * (live ? 1 : .6), live ? g : Math.max(0, Math.min(g, Math.hypot(x - p[0], y - p[1]) - 1.3)));
      if (g > 1e-6 && go > 0) p = [p[0] + gx / g * go, p[1] + gy / g * go];
      k.at.set(r, p);
    }
    r.p = [p[0], p[1]];
    const gap = Math.hypot(x - p[0], y - p[1]);
    k.near = Math.min(k.near, gap); k.rem = Math.min(k.rem, Math.max(0, gap - c.touch) / __pkPace(r, t - clock));
  }
}
function __pkDown(P, t, clock) { return P.pkMove ? t > .6 && P.pkMove.near <= __pk.touch : t >= clock; }
// When the rush will get there if he stops now.
function __pkClock(P, t, clock) {
  const k = P.pkMove; if (!k || k.rem == null || $game.phase !== "live") return clock;
  return Math.max(t < clock && k.near > 2.2 ? clock : 0, t + k.rem);
}
function __pkSack() {
  const P = $game.P; if (!P.pkMove) return {};
  P.pkT = $game.t; return { ran: 1, loss: Math.max(1, Math.round(-P.qb.p[1])) };
}

// ---- throwing on the run
function __pkRun(P) { return P.pkMove ? P.pkMove.u : 0; }
// How far across his body the throw goes, 0 to 1. Running left counts by itself, throwing back the other way counts in full.
function __pkAcross(P, dir) {
  const k = P.pkMove; if (!k) return 0;
  const side = k.vx / (Math.hypot(k.vx, k.vy) || 1), back = dir ? Math.min(1, 1.4 * Math.max(0, -side * dir[0])) : 0, left = __pk.left * Math.max(0, -side);
  return Math.min(1, left + back);
}
function __pkWeak(P, dir) { const u = __pkRun(P); return u ? 1 - u * (__pk.weak + __pk.weakAcross * __pkAcross(P, dir)) : 1; }
function __pkOff(P, dir, far) {
  const u = __pkRun(P), c = __pk; if (u < .15) return [0, 0];
  const across = __pkAcross(P, dir), luck = (n) => Math.abs(Math.sin((P.sn.seed || 1) * 7.13 + Math.round($game.t * 60) * n) * 43758.5453) % 1;
  const r = u * (c.miss + c.missFar * far) * (1 + c.across * across) * (.35 + .65 * luck(31.7)), a = luck(57.3) * Math.PI * 2;
  return [r * Math.cos(a), r * Math.sin(a)];
}
// Tapping a receiver while running: same rules, aimed for you.
function __pkTap(P, i, type) {
  const o = P.recs[i], u = __pkRun(P), G = $game; if (u < .3 || !o || !__pkCan()) return false;
  const q = P.qb.p, fast = type === "bullet", aim = $route(o, G.t + .8), al = Math.hypot(aim[0] - q[0], aim[1] - q[1]) || 1, most = __sl.max * __pkWeak(P, [(aim[0] - q[0]) / al, (aim[1] - q[1]) / al]);
  let f = .8, fly, to;
  for (let n = 0; n < 6; n++) {
    to = $route(o, G.t + f); const far = Math.hypot(to[0] - q[0], to[1] - q[1]);
    let lo = 8, hi = most; for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2; __slFly(m, fast).far < far ? lo = m : hi = m; }
    fly = __slFly(hi, fast); f = fly.f;
  }
  const l = Math.hypot(to[0] - q[0], to[1] - q[1]) || 1;
  G.aim = null; __slGo(P, [(to[0] - q[0]) / l, (to[1] - q[1]) / l], fly); return true;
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
