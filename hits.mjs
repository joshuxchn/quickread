// Everybody else's animations: who is in a tackle (the pictures are in tackles.mjs), blocks that finish, receivers' hands on a deep ball, and life after the play.
// Pasted into the game by retro.mjs, next to bodies.mjs. Written up in BODIES.md under "Tackles, blocks and after the play".
//
// Drawing only. What happens is decided elsewhere (runs.mjs, movement.mjs, pocket.mjs); this looks at who brought him down, from where and how fast, and picks the pictures.
// All of it runs on the game clock, so a replay shows the same. After the whistle the wall clock takes over, and the next snap cuts it off at any time.
export const hits = {
  join: 2.7, joins: .4,                       // a second man this close joins in (yards), and how often. Which tackle it is: the table in tackles.mjs
  pancake: .2, finish: .2, each: .5, room: 1.9,   // share of runs where a blocker may put his man on his back (never more than one): in the middle of it, or as the runner goes down. Then the odds for each block, and the seconds of block it takes
  clear: { x: 1.9, back: 2.6, over: .5, pace: 3 },  // men this close in front of somebody who celebrates walk out of the way (yards, yards a second)
  up: { second: .95, tackler: 1.2, runner: 1.5, slow: .6 },   // seconds after the hit until each starts to get up; the runner takes longer after a short gain
  help: { odds: .35, far: 6.5, walk: 3.4 },    // a teammate pulls him up: how often, from how far, how fast he walks over
};

// ---- the poses. Goes into the table in bodies.mjs. kit: that file's own tools.
export function hitPoses(kit) {
  const { lerp, mix, stride } = kit;
  // A row of pictures to go through: n counts in halves, so there is one in between each pair. Everything is written with the ball in the right arm; m.c < 0 turns it around.
  const flip = (b) => { const y = ([a, c, d]) => [a, -c, d], l = b.L, a = b.la; b.L = y(b.R); b.R = y(l); b.la = y(b.ra); b.ra = y(a); for (const k of ["sh", "hip", "tilt", "roll"]) if (b[k]) b[k] *= -1; if (b.ball === "tr") b.ball = "tl"; };
  const play = (rows) => (b, n, m) => {
    const i = Math.min(rows.length - 1, n >> 1), a = rows[i], c = rows[Math.min(rows.length - 1, i + 1)], u = n % 2 / 2;
    for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) { const x = a[k] ?? b[k], y = c[k] ?? b[k]; b[k] = Array.isArray(x) ? mix(x, y, u) : lerp(x, y, u); }
    if (m.ball) b.ball = "tr"; if (m.c < 0) flip(b);
  };
  const tuck = [2, -.5, -2.7];   // ball against the ribs
  return {
    // The tackles themselves are in tackles.mjs.
    // Closing in: hips down, arms wide, chest over his toes.
    close(b, n, m) { stride(b, n / 8, m.k ?? .7, { wide: 2.1, low: .9 }); b.lean = 26; b.la = [3, -2.6, -.6]; b.ra = [3, 2.6, -.6]; b.sh *= .4; },
    // The second man: high, round the chest, and down on top of the pile.
    pile: play([
      { z: 5.8, lean: 24, L: [2.6, -2, 0], R: [-2.6, 2, .8], la: [4.4, -2.4, .8], ra: [4.4, 2.4, .8] },
      { z: 5.6, lean: 34, L: [-1.6, -2.1, 0], R: [1.6, 2, .8], la: [5, 1.2, -.2], ra: [5, -1.2, -.4] },
      { z: 5, lean: 48, L: [-3, -2.1, 0], R: [-3.8, 2, .8], la: [4.8, 1.4, -1], ra: [4.8, -1.4, -1.2] },
      { z: 3.8, up: .8, lean: 70, L: [-5, -2.1, .4], R: [-5.6, 2, 1], la: [4.4, 1.6, -1.2], ra: [4.4, -1.6, -1.2] },
      { z: 3, up: .6, lean: 84, L: [-5.6, -2.2, .2], R: [-6, 2, .4], la: [3.6, 2, -1.6], ra: [3.6, -2, -1.6] },
    ]),

    // ---- blocks
    // Driven back: chest up, hands off, heels digging in.
    driven(b, n) { stride(b, n / 8, .2, { back: 1, low: .5, wide: 2.4 }); b.L[0] += 1.4; b.R[0] += 1.4; b.lean = -9; b.sh = b.hip = 0; b.la = [3, -2.4, -1.2]; b.ra = [3, 2.4, -1.2]; },
    // The blocker finishes: hips through, arms long and up, over him, hands down on his chest, and off again.
    bury: play([
      { z: 4.9, lean: 36, L: [-2.8, -2.4, 0], R: [.6, 2.4, .5], la: [4.6, .9, .4], ra: [4.6, -.9, .4] },
      { z: 5.8, lean: 26, L: [.8, -2.4, 0], R: [-3.4, 2.4, .6], la: [5.6, 1.2, 1.8], ra: [5.6, -1.2, 1.8] },
      { z: 5.4, lean: 40, L: [-2.6, -2.4, 0], R: [1.6, 2.4, .8], la: [5.8, 1.2, .2], ra: [5.8, -1.2, .2] },
      { z: 3.8, lean: 60, L: [-4, -2.4, 0], R: [-1.6, 2.4, 0], la: [4, .8, -3.2], ra: [4, -.8, -3.2] },
      { z: 3.6, lean: 58, L: [-3.8, -2.4, 0], R: [-.8, 2.4, 0], la: [3.6, .6, -3.8], ra: [3.6, -.6, -3.8] },
      { z: 4.8, lean: 38, L: [-2, -2.4, 0], R: [1.2, 2.4, 0], la: [2.4, 0, -4], ra: [2.4, 0, -4] },
      { z: 6.1, lean: 10, L: [0, -2.6, 0], R: [.2, 2.6, 0], la: [.8, -2.4, -3.6], ra: [.8, 2.4, -3.6] },
    ]),
    // The man he does it to: feet stop, arms fly, flat on his back.
    buried: play([
      { z: 5.8, lean: -4, L: [2.4, -2.4, 0], R: [.6, 2.4, .4], la: [3, -2.2, -.8], ra: [3, 2.2, -.8] },
      { z: 5.6, up: .5, lean: -24, L: [3.6, -2.3, .8], R: [2.6, 2.3, .3], la: [3, -3.6, 1.6], ra: [3, 3.6, 1.6] },
      { z: 4, up: .5, lean: -54, L: [5.2, -2.2, 2.6], R: [4.6, 2.2, 1.8], la: [1.4, -4.4, 2.6], ra: [1.4, 4.4, 2.6] },
      { z: 1.8, lean: -80, L: [5.8, -2.2, 3.8], R: [5.6, 2.2, 2.6], la: [0, -4.8, .8], ra: [0, 4.8, .8] },
      { z: 1.3, lean: -88, L: [6, -2.3, 1.2], R: [5.8, 2.2, .8], la: [-.2, -4.8, -.3], ra: [-.2, 4.8, -.3] },
      { z: 1.3, lean: -88, L: [3.2, -2.3, 0], R: [6, 2.3, .2], la: [-.2, -4.6, -.3], ra: [.6, 4.4, -.3] },
    ]),

    // ---- hands
    // Over the shoulder: still running, head back, both palms up out over the shoulder the ball comes over. m.d: which one.
    basket(b, n, m) {
      const d = m.d || 1; stride(b, n / 8, m.k ?? 1); b.lean = 4; b.nod = -1; b.sh = d * 34;
      b.la = d > 0 ? [4.6, .6, 2.8] : [3.8, -2, 2.4]; b.ra = d > 0 ? [3.8, 2, 2.4] : [4.6, -.6, 2.8]; if (m.got) b.ball = "r";
    },

    // ---- after the play
    // Sitting up from his back: elbow, knee under him, up.
    situp: play([
      { z: 1.4, lean: -76, L: [3.4, -2, 0], R: [5.4, 1.9, .2], la: [-2, -2.4, -3], ra: [-1, 2.4, -3] },
      { z: 1.6, lean: -36, L: [3, -2, 0], R: [4.6, 1.9, 0], la: [-2.2, -1.8, -4.8], ra: [2, .6, -3] },
      { z: 2.6, lean: 14, L: [2.6, -2, 0], R: [-1.6, 1.9, 0], la: [-.6, -2, -5.2], ra: [2.4, 0, -3.4] },
      { z: 4.4, lean: 34, L: [1.6, -2, 0], R: [-1.8, 1.9, 0], la: [1.4, -.2, -4.6], ra: [1.8, .2, -4.4] },
      { z: 5.8, lean: 16, L: [.4, -2.1, 0], R: [-.4, 2.1, 0], la: [.8, -.6, -5.2], ra: [.8, .6, -5.2] },
    ]),
    // Up slowly: hand and knee, a breath, then the other foot.
    slow: play([
      { z: 2.2, lean: 74, L: [-3.4, -1.9, .2], R: [-4.4, 1.9, .2], la: [2, -1, -4], ra: tuck },
      { z: 3, lean: 56, L: [1.6, -2, 0], R: [-3.8, 1.9, .2], la: [2.4, -1.2, -5.2], ra: tuck },
      { z: 3.1, lean: 48, L: [1.6, -2, 0], R: [-3.8, 1.9, .2], la: [2, -.8, -4.6], ra: tuck, nod: 1 },
      { z: 4.4, lean: 40, L: [1.2, -2, 0], R: [-2, 2, 0], la: [1.6, .2, -4.4], ra: tuck },
      { z: 5.8, lean: 18, L: [.4, -2.1, 0], R: [-.2, 2.1, 0], la: [.8, -.6, -5.2], ra: tuck },
    ]),
    // Pulled up by a teammate: sits, takes the hand, leans back on it, up.
    pullup: (b, n, m) => play([
      m.back ? { z: 1.4, lean: -44, L: [4.6, -2, 0], R: [3.4, 1.9, 0], la: [3.4, .4, 2.2], ra: tuck } : { z: 1.8, lean: 56, L: [-2.6, -2, 0], R: [-3.6, 1.9, .2], la: [2.6, -1, -4], ra: tuck },
      { z: 1.8, lean: 20, L: [4, -2, 0], R: [2.6, 1.9, 0], la: [4.8, .4, .8], ra: tuck },
      { z: 2.4, lean: 10, L: [3, -2, 0], R: [2, 1.9, 0], la: [5.4, .4, 1.4], ra: tuck },
      { z: 4, lean: 16, L: [1.6, -2, 0], R: [.8, 1.9, 0], la: [5.4, .4, .6], ra: tuck },
      { z: 5.8, lean: 10, L: [.2, -2, 0], R: [0, 2, 0], la: [4.6, .2, -.4], ra: tuck },
    ])(b, n, m),
    // The teammate: wide feet, bends down with a hand out, leans back, and a pat on the shoulder.
    lend: play([
      { z: 5.6, lean: 34, L: [1.6, -2.4, 0], R: [-1.4, 2.4, 0], la: [1.4, -.6, -4.2], ra: [4.6, .4, -3.4] },
      { z: 5.2, lean: 16, L: [2, -2.4, 0], R: [-1.8, 2.4, 0], la: [1.2, -1, -4], ra: [5.2, .4, -2.2] },
      { z: 5.8, lean: 0, L: [1.8, -2.4, 0], R: [-1.6, 2.4, 0], la: [.8, -1, -4.6], ra: [5, .2, -1] },
      { z: 6.3, lean: 4, L: [.4, -2.1, 0], R: [-.2, 2.1, 0], la: [.6, -.8, -5.4], ra: [4.8, -.6, .6] },
      { z: 6.3, lean: 4, L: [.4, -2.1, 0], R: [-.2, 2.1, 0], la: [.6, -.8, -5.4], ra: [4.4, -.4, -.8] },
    ]),
    // The spike: up tall with the ball over his head, whips it down at his feet, chest out, fists.
    spike: play([
      { z: 5.9, lean: 6, L: [.6, -2, 0], R: [-.6, 2, 0], la: [2.4, 1.4, -2.4], ra: [2.4, -.8, -2.4] },
      { z: 6.4, lean: -8, up: .6, L: [1.4, -2, 0], R: [-1.6, 2, .4], la: [4.6, -1.4, 2.4], ra: [-.8, 1.8, 6] },
      { z: 6.4, lean: -12, up: 1, L: [2, -2, .4], R: [-1.8, 2, .8], la: [4.8, -1.6, 2], ra: [-1.4, 1.8, 6] },
      { z: 5.4, lean: 30, L: [1.8, -2.3, 0], R: [-1.8, 2.3, 0], la: [-1, -2.4, -2.4], ra: [4.8, -.4, -2.4] },
      { z: 5.2, lean: 34, L: [1.8, -2.4, 0], R: [-1.8, 2.4, 0], la: [-1.4, -2.8, -2], ra: [2.8, -.8, -5] },
      { z: 6.2, lean: -8, L: [.4, -2.6, 0], R: [-.2, 2.6, 0], la: [1.6, -4, 1.4], ra: [1.6, 4, 1.4] },
    ]),
    // Ball held up in one hand for everybody to see.
    show(b, n, m) { b.z = 6.4; b.lean = -6; b.L[1] = -2.3; b.R[1] = 2.3; b.la = [.4, -2.8, -3.6]; b.ra = [.6, 1.6 + (n % 2) * .9, 6.2 - (n % 2) * .5]; if (m.ball) b.ball = "r"; },
    // Both arms bent and squeezed: strong. Twice.
    flex(b, n) { const u = [0, .5, 1, .8][n % 4]; b.z = 6.2 - u * .9; b.lean = lerp(-4, 12, u); b.L[1] = -2.9; b.R[1] = 2.9; b.la = [lerp(.4, 2.2, u), lerp(-4.6, -2.2, u), lerp(2.4, .8, u)]; b.ra = [lerp(.4, 2.2, u), lerp(4.6, 2.2, u), lerp(2.4, .8, u)]; },
    // Arms out wide, chest up, turned to the crowd.
    wide(b, n) { b.z = 6.4 - n % 2 * .3; b.lean = -10; b.L[1] = -2.6; b.R[1] = 2.6; b.la = [.4, -5.4, .6 + n % 2]; b.ra = [.4, 5.4, .6 + n % 2]; },
    // A fist pulled down hard.
    pump: play([
      { z: 6.2, lean: 2, L: [.8, -2.2, 0], R: [-.8, 2.2, 0], la: [.8, -1, -4.6], ra: [1.6, 1.8, 5.6] },
      { z: 5, lean: 26, L: [1.6, -2.4, 0], R: [-1.8, 2.4, 0], la: [1.4, -1, -3.8], ra: [2.4, 1.6, -2.6] },
      { z: 5.4, lean: 20, L: [1.4, -2.4, 0], R: [-1.6, 2.4, 0], la: [1.2, -1, -4], ra: [2, 1.4, -1.8] },
    ]),
    // Side to side, a small dance of our own: hips one way, both arms the other.
    sway(b, n) { const s = [0, 1, 0, -1][n % 4]; b.z = 5.9 + (s ? -.3 : .2); b.tilt = s * 9; b.L = [0, -2.4 - s * .4, s > 0 ? .8 : 0]; b.R = [0, 2.4 - s * .4, s < 0 ? .8 : 0]; b.la = [2, -2 - s * 2.4, .4 + s]; b.ra = [2, 2 - s * 2.4, .4 - s]; },
    // Two men jump and meet shoulder to shoulder. m.d: which side.
    bump: play([
      { z: 4.8, lean: 14, L: [.6, -2, 0], R: [-.6, 2, 0], la: [-1.4, -1.4, -4], ra: [-1.4, 1.4, -4] },
      { z: 6.4, up: 2.2, lean: -2, tilt: 8, L: [-.8, -1.8, .4], R: [1.4, 1.8, 1.4], la: [.8, -2.8, 3], ra: [1, 2, 5.6] },
      { z: 6.4, up: 3.4, lean: -4, tilt: 14, L: [-1.6, -1.8, 1], R: [1.8, 1.8, 2.2], la: [.6, -3.6, 2.6], ra: [1, 2, 5.8] },
      { z: 5, lean: 12, L: [.8, -2.3, 0], R: [-.8, 2.3, 0], la: [1.4, -3, -2], ra: [1.8, 2.4, -1] },
    ]),
    // Hands on his helmet: that one is gone.
    helmet(b, n) { b.z = 6.1; b.lean = 8 + n * 6; b.nod = n; b.L[1] = -2.3; b.R[1] = 2.3; b.la = [1.6, .8, 4.2]; b.ra = [1.6, -.8, 4.2]; },
    // An angry swipe at the air, then hands on his hips and his head down.
    swipe: play([
      { z: 6.2, lean: 2, L: [.6, -2.1, 0], R: [-.8, 2.1, 0], la: [.6, -.8, -5], ra: [-.6, 3.2, 3.6] },
      { z: 5.4, lean: 28, L: [1.6, -2.3, 0], R: [-1.4, 2.3, 0], la: [.2, -1.6, -4.4], ra: [3.4, -1.6, -3.8] },
      { z: 6, lean: 8, nod: 1, L: [.4, -2.2, 0], R: [-.2, 2.2, 0], la: [.6, -1.6, -4.2], ra: [.6, 1.6, -4.2] },
    ]),
    // Clapping it off: next one.
    clap(b, n) { b.z = 6.2; b.L[1] = -2.2; b.R[1] = 2.2; b.la = n % 2 ? [3.8, .9, -.8] : [3.2, -1.6, -1]; b.ra = n % 2 ? [3.8, -.9, -.8] : [3.2, 1.6, -1]; },
  };
}

// ---- who does what, and when. $names are the game's own.
/* eslint-disable */
export function hitHelpers() {
Object.assign(__bd.POSE, __hiPoses(__bd.kit)); __bdSoft.add("close");
const __hiAway = new WeakMap(), __hiPlans = new WeakMap(), __hiBury = new WeakMap(), __hiEase = (u) => { u = __bdLim(u, 0, 1); return u * u * (3 - 2 * u); };
const __hiMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], __hiWay = (a, l = 1) => [Math.sin(a * Math.PI / 180) * l, Math.cos(a * Math.PI / 180) * l];
// Luck of its own, from the play's seed: it never touches the numbers the play itself uses.
function __hiLuck(P, n) { return Math.abs(Math.sin((P.sn?.seed || 1) * 2.39 + n * 23.71) * 43758.5453) % 1; }
// Where somebody was at a moment, from the tape of the play. That way a replay picks the same pictures.
function __hiAt(P, e, t) { const r = $game.rec, n = Math.round(__bdLim(t * 120 - 1, 0, r.length - 1)), i = P.ents.indexOf(e) * 2; return r[n] ? [r[n][i], r[n][i + 1]] : [e.p[0], e.p[1]]; }
function __hiVel(P, e, t) { const a = __hiAt(P, e, t - .08), b = __hiAt(P, e, t); return [(b[0] - a[0]) / .08, (b[1] - a[1]) / .08]; }
// Game time, and after the whistle the seconds since then on top.
function __hiClock(s, T, wall) { return T + (s.rest ? wall - s.rest : 0); }
// Lying across the screen, never straight up or down it, or you see a lump. w: which side if it could be either.
function __hiLie(a, w) { const d = __bdDiff(a, 0), t = Math.abs(d), q = t < 22 || t > 158 ? w : Math.sign(d); return q * __bdLim(t, 58, 122); }
// The row of pictures: n at x seconds, when each picture has its own moment.
function __hiStep(x, when) { let i = 0; while (i < when.length - 1 && x >= when[i + 1]) i++; const last = i === when.length - 1; return 2 * i + (last ? 0 : x >= (when[i] + when[i + 1]) / 2 ? 1 : 0); }
const __hiWhen = {
  pile: [0, .14, .26, .4, .56],
  bury: [0, .1, .22, .38, .58, .85, 1.1], buried: [0, .08, .18, .3, .42, .7],
  situp: [0, .16, .36, .56, .78], slow: [0, .3, .62, 1.05, 1.35], pullup: [0, .2, .36, .6, .88], lend: [0, .22, .5, .8, 1],
  spike: [0, .22, .42, .56, .68, .95], pump: [0, .2, .42], bump: [0, .16, .3, .5], swipe: [0, .16, .5],
};

// ---- the tackle. Worked out once, at the moment he is brought down; null as long as nobody is.
function __hiNow(P) {
  const G = $game, ev = G.ev; if (!ev) return null; if (__hiPlans.has(ev)) return __hiPlans.get(ev);
  const k = P.ru ?? P.mv?.k, ret = P.mv?.ret; let run, t, end = null, by = null;
  if (ev.kind === "sack") { if (!G.qbDown) return null; run = P.qb; t = G.tA; by = P.defs.filter((d) => d.pl).sort((a, b) => __bdNear(a.p, run.p) - __bdNear(b.p, run.p))[0]; }
  else if (ret) { t = ret.t0 + ret.at; if (G.t < t) return null; run = ev.pm; by = ret.by; }
  else if (k) { if (!k.done) return null; run = k.who; t = k.done.t; end = k.done.b; by = P.defs.find((d) => d.pl && d.pl.t0 === t); }
  else { const c = G.car; if (!c?.run || c.side === "def" || G.t < c.run.t1 || G.phase === "flight") return null; run = c; t = c.run.t1; by = ev.td ? null : P.defs.find((d) => d.pl && Math.abs(d.pl.t1 - t) < .3); }
  // Over the sideline by himself, with somebody right there on the inside: that one pushed him.
  let out = 0; if (!by && !ev.td && !ev.six && (ev.out || ret)) {
    const a = __hiAt(P, run, t), g = a[0] > 26.65 ? 1 : -1; if (Math.min(a[0], 53.3 - a[0]) < 1.4) {
      by = P.ents.filter((x) => x.side !== run.side && !k?.st?.get(x)?.held && !(x.whiff && t < x.whiff.up) && !__hiDown(P, x, t)).map((x) => [x, __hiAt(P, x, t)]).filter(([, p]) => __bdNear(p, a) < __tc.out.near && (a[0] - p[0]) * g > -.1).sort((x, y) => __bdNear(x[1], a) - __bdNear(y[1], a))[0]?.[0]; out = by ? g : 0;
    }
  }
  const H = { t, run, by: by ?? null, out, kind: "", a: __hiAt(P, run, t), b: end, six: ev.six };
  if (by) __hiTackle(P, H, k); __hiPlans.set(ev, H); return H;
}
// Is he part of the tackle that ended it? Then no other file has a say in how he looks.
function __hiHas(P, e, T) { const H = $game.ev && __hiNow(P); return !!H?.by && T >= H.t && (e === H.run || e === H.by || e === H.two || e === H.three); }
// Which tackle: from where he comes (angle to the way the runner goes), how fast both are, how big he is and where on the field. The table and the pictures are in tackles.mjs.
function __hiTackle(P, H, k) {
  const c = __hi, z = __tc, e = H.run, d = H.by, L = (n) => __hiLuck(P, n + Math.round(H.t * 60) * .37), sack = $game.ev.kind === "sack"; let v = __hiVel(P, e, H.t); const u = __hiVel(P, d, H.t), sp = Math.hypot(...v), fast = Math.hypot(...u);
  const go = sp > (sack ? 2.5 : .8) ? __bdAng(...v) : sack ? 0 : e.side === "def" ? 180 : 0; H.at = __hiAt(P, d, H.t); const lay = k?.blk ? __hiPin(P, d, H.t, H.t, H.at) : null; if (lay) H.at = [H.at[0] + lay[0], H.at[1] + lay[1]]; const from = __bdNear(H.at, H.a) > .05 ? __bdAng(H.at[0] - H.a[0], H.at[1] - H.a[1]) : go; H.go = go; H.from = from;
  const w = __bdDiff(from, go), a = Math.abs(w), side = w < 0 ? -1 : 1, gain = H.b ? __bdNear(H.a, H.b) : sack ? 0 : .6, down = __hiDown(P, d, H.t), across = Math.sin(go * Math.PI / 180), inside = H.a[0] > 26.65 ? 1 : -1, line = Math.min(H.a[0], 53.3 - H.a[0]);
  // Who else is close enough to help, nearest first. Each from his own side.
  const near = e.side === "off" ? P.defs.filter((x) => x !== d && !k?.st?.get(x)?.held && !__hiDown(P, x, H.t + .1) && !(x.whiff && H.t < x.whiff.up)).map((x) => [x, __bdNear(__hiAt(P, x, H.t), H.a)]).filter((x) => x[1] < c.join).sort((x, y) => x[1] - y[1]).map((x) => x[0]) : [];
  const is = { slow: sp <= z.slow, fast: sp > z.slow, rush: fast > z.rush || sack && fast > 3, short: gain < z.short, far: gain > z.far, two: near.length > 0, alone: !near.length && sp > z.slow, edge: !sack && line < z.edge && (H.a[0] - H.at[0]) * inside > -.2, late: H.b && P.need - H.b[1] > 0 && P.need - H.b[1] < z.late };
  const reach = k?.ca?.end === "first", from3 = a < 55 ? 0 : a < 112 ? 1 : 2;   // reach: he stretches the ball out for the first down (carry.mjs)
  H.kind = H.k = reach ? "reach" : H.out ? (fast > z.out.speed && L(2) < z.out.hit ? "line" : "push") : down ? (from3 ? "shoe" : "legs") : __tcPick(from3, is, d.lab ?? "S", d.star, sack, L(1)); const q = H.q = __tcBook.K[H.k];
  // The way the two of them are turned: across the screen, or you would only see backs. A man running to a side keeps going there; otherwise he goes toward a man in front of him and away from one behind.
  const dx = H.at[0] - H.a[0], dir = Math.abs(dx) > .12 ? Math.sign(dx) : L(6) < .5 ? -1 : 1, first = q.turn === 180;
  H.s = H.out || H.k === "line" ? inside : Math.abs(across) > .5 ? Math.sign(across) : first ? dir : -dir; H.stage = H.s * __bdLim(Math.abs(__bdDiff(go, 0)), 67.5, 112.5);
  { const o = __tcOff(H, "m", q.t[1], H.a); H.meet = __bdLim(Math.hypot(H.at[0] - H.a[0] - o[0], H.at[1] - H.a[1] - o[1]) / 8, .1, .3) + (lay && Math.hypot(...lay) > .4 ? .1 : 0); } H.last = H.meet + q.t.at(-1) - q.t[1]; H.face = from + 180;
  H.fall = q.end[0] === "back" ? "flat" : q.end[0] === "up" ? "up" : "fallon"; H.lie = __tcYaw(H, "r", 9); H.end = __tcYaw(H, "m", 9);
  // The others: a part of their own in some tackles, or one more who lands on the pile across his legs.
  H.two = null; const o = near[0], set = (n, x) => { H[n] = x; H[n + "At"] = __hiAt(P, x, H.t); H[n + "Face"] = __bdAng(H.a[0] - H[n + "At"][0], H.a[1] - H[n + "At"][1]); };
  if (o && q.two) { set("two", o); if (q.three && near[1]) set("three", near[1]); for (const n of ["two", "three"]) if (H[n]) H[n + "End"] = __tcYaw(H, n, 9); }
  else if (o && ["wrap", "drag", "clamp"].includes(H.k) && L(3) < c.joins) { set("two", o); H.twoEnd = __hiLie(H.twoFace, -H.s); H.twoOff = [-H.s * 1.2, .1]; }
  // Getting up: the man on top first. After a short gain or a sack the runner takes his time; now and then a teammate walks over and pulls him up.
  const slow = sack || H.b && $game.ev.yds <= 1; H.up = Math.max(H.last + .5, c.up.runner + (slow ? c.up.slow : 0)); H.how = H.fall === "flat" ? "situp" : slow ? "slow" : "rise"; H.spot = H.b ?? null; if (H.spot) { const f = __tcOn(H, 9, H.b); H.spot = [H.b[0] + f[0], H.b[1] + f[1]]; }
  if (e.side === "off" && H.fall !== "up" && !H.out && L(4) < c.help.odds) {
    const spot = H.spot ?? __hiAt(P, e, H.t + 1), who = P.ents.filter((x) => x.side === "off" && x !== e && x.k !== "qb" && !__hiFlat(P, x)).map((x) => [x, __bdNear(__hiAt(P, x, 1e9), spot)]).sort((x, y) => x[1] - y[1])[0];
    if (who && who[1] < c.help.far) H.pal = who[0];
  }
}
// The last yard. It stops for the held beat as well, and takes longer with a man hanging on him.
function __hiPath(H, T) { if (!H.b) return null; let x = T - H.t; if (H.q && x > H.meet) x = H.meet + __tcAt(H, x) - H.q.t[1]; return __hiMix(H.a, H.b, 1 - (1 - __bdLim(x / (H.q?.go ?? .46), 0, 1)) ** 2); }

// ---- blocks that end with a man on his back. In the middle of a run only when the block still holds long enough for him to be up again when he is let go.
function __hiBlock(P, e) {
  const k = P.ru; if (!k?.blk) return null; let m = __hiBury.get(k); if (!m) __hiBury.set(k, m = new Map());
  const luck = __hiLuck(P, 13); for (let i = 0; i < k.blk.length; i++) {
    const x = k.blk[i]; if (x.e !== e && x.d !== e || !x.d || !x.t && !x.until) continue; const end = Math.min(x.until || 0, k.done?.t ?? 1e9), l = (n) => __hiLuck(P, i * 3.1 + n);
    if (!m.has(x) && x.t) m.set(x, !m.one && luck < __hi.pancake && x.until - x.t > __hi.room + .3 && l(11) < __hi.each ? { x, t: x.t + .3, up: x.until - .8 } : null), m.get(x) && (m.one = 1);
    if (!m.get(x) && k.done && !m.done?.has(x)) { (m.done ??= new Set()).add(x); if (x.t && x.until > k.done.t && k.done.t - x.t > .2 && !m.one && luck > 1 - __hi.finish && l(12) < __hi.each && $game.ev.kind !== "sack" && $game.ev.yds > 0 && !x.d.pl) { m.one = 1; m.set(x, { x, t: k.done.t, up: 1e9 }); } }
    if (x.t && $game.t >= x.t) return { x, end, bury: m.get(x) };
  }
  return null;
}
function __hiDown(P, d, t) { const q = P.ru && __hiBlock(P, d), b = q?.bury; return !!b && b.x.d === d && t > b.t && t < b.up + .3; }
function __hiFlat(P, e) { const q = P.ru && __hiBlock(P, e); return !!q?.bury; }

// Which way the blocker drove him, and how he lies there.
function __hiFell(P, b) { if (b.lie == null) { const a = __hiAt(P, b.x.e, b.t), c = __hiAt(P, b.x.d, b.t); b.way = __bdAng(c[0] - a[0], c[1] - a[1]); b.lie = __hiLie(b.way + 180, a[0] < c[0] - .1 ? -1 : a[0] > c[0] + .1 ? 1 : b.x.d.p[0] > 26.65 ? -1 : 1); } return b; }

// A man on his back stays where he fell, a little to one side so the blocker does not hide him, and finds his way back while he gets up. now: where the game has him.
function __hiPin(P, e, T, C, now) {
  const b = __hiBlock(P, e)?.bury; if (!b || T < b.t) return null;
  const out = b.up > 1e8 ? 1 : 1 - __hiEase((T - b.up - .25) / .7), pin = __hiAt(P, e, Math.min(T, b.t + .3)), g = e === b.x.d ? __hiEase((C - b.t - .04) / .32) : 0, side = -Math.sign(__hiFell(P, b).lie);
  return [(pin[0] + side * g - now[0]) * out, (pin[1] + .35 * g - now[1]) * out];
}

// ---- where he is drawn, in yards from where he is. Always starts at nothing and never jumps.
function __hiMove(e, P, s, T, wall) {
  if (["pre", "intro", "motion", "live", "flight"].includes($game.phase) && !P.ru) return null;
  const H = __hiNow(P), C = __hiClock(s, T, wall);
  if (H?.by && T >= H.t) {
    const x = C - H.t, y = __tcAt(H, x), at = __hiPath(H, C) ?? [H.run.p[0], H.run.p[1]], by = (w, from, meet) => { const o = __tcOff(H, w, y, at); return __hiMix([at[0] + from[0] - H.a[0], at[1] + from[1] - H.a[1]], [at[0] + o[0], at[1] + o[1]], Math.min(1, x / meet)); };
    let to = null; if (e === H.run) { const o = __tcOn(H, y, at); to = [at[0] + o[0], at[1] + o[1]]; }
    else if (e === H.by) to = by("m", H.at, H.meet); else if (e === H.three) to = by("three", H.threeAt, H.meet + .12);
    else if (e === H.two) { if (H.q.two) to = by("two", H.twoAt, H.meet + .12); else { const o = __tcOn(H, y, at); to = __hiMix(e.p, [at[0] + o[0] + H.twoOff[0], at[1] + o[1] + H.twoOff[1]], __hiEase((x - H.meet - .1) / .45)); const g = __tcRoom(e, H, y, at, x), l = 1 - __hiEase((x - H.meet - .1) / .45); to = [to[0] + g[0] * l, to[1] + g[1] * l]; } }
    if (to) return [to[0] - e.p[0], to[1] - e.p[1]];
  }
  if (e.whiff) { const m = __tcMissMove(e, P, C); if (m) return m; }
  // Whoever is just standing there makes room for the men on the ground.
  const near = H?.by && T >= H.t && e.k !== "ol" && !__hiFlat(P, e) ? __tcRoom(e, H, __tcAt(H, C - H.t), __hiPath(H, C) ?? [H.run.p[0], H.run.p[1]], C - H.t) : [0, 0];
  const z = $game.ev && __hiClear(P, e, H, C); if (z) { const u = __hiEase((C - z.t) / z.dt); return [z.v[0] * u + near[0] * (1 - u), z.v[1] * u + near[1] * (1 - u)]; }
  const w = s.rest ? __hiWalk(P, e, H) : null; if (w) { const u = __hiEase((C - w.t) / w.dt), q = __hiMix(w.a, w.b, u); return [q[0] - w.a[0] + near[0] * (1 - u), q[1] - w.a[1] + near[1] * (1 - u)]; }
  const pin = P.ru ? __hiPin(P, e, T, C, [e.p[0], e.p[1]]) : null;
  return near[0] || near[1] ? [near[0] + (pin?.[0] ?? 0), near[1] + (pin?.[1] ?? 0)] : pin;
}
// Walking over after the whistle: to pull somebody up, or to meet the man who scored.
function __hiWalk(P, e, H) {
  const G = $game; if (!H) return null;
  if (H.pal === e && G.whistle < 1e8) {
    if (H.walk === undefined) { const on = H.spot ?? H.run.p, sd = Math.sign(H.lie), to = [on[0] + sd * 1.7, on[1] + .1], l = __bdNear(e.p, to), t = Math.max(H.t + .85, G.whistle), dt = Math.max(.35, l / __hi.help.walk); H.walk = { a: [e.p[0], e.p[1]], b: to, t, dt, sd, on: t + dt }; if (H.walk.on > H.t + 3.4) { H.walk = null; H.pal = null; } }
    return H.walk;
  }
  const c = __hiParty(P, H); if (!c) return null;
  if (c.pal === undefined) {   // only now, not when he scored: until the whistle everybody was still moving
    c.pal = null; const on = H.run, t = Math.max(G.whistle, c.t + (c.kind === "spike" ? .4 : 0)), m = __hiAway.get(G.ev);
    const o = P.ents.filter((z) => z.side === on.side && z !== on && z.k !== "qb" && !m?.has(z) && !__hiFlat(P, z)).map((z) => { const sd = Math.sign(z.p[0] - on.p[0]) || 1, to = [on.p[0] + sd * 1.2, on.p[1] - .05]; return { z, sd, to, dt: Math.max(.4, __bdNear(z.p, to) / 5.6) }; }).sort((x, y) => x.dt - y.dt)[0];
    if (o && o.dt < 1.4 && __hiLuck(P, 32) < .75) { c.pal = o.z; c.sd = o.sd; c.walk = { a: [o.z.p[0], o.z.p[1]], b: o.to, t, dt: o.dt, sd: o.sd }; c.meet = t + o.dt; }
  }
  if (c.pal !== e) return null;
  return c.walk;
}
// Whoever stands in front of the man everybody should see (he scored, or he just threw it to them) walks off to the side.
function __hiClear(P, e, H, C) {
  const G = $game, ev = G.ev, td = ev?.td || ev?.six, who = td ? H?.run : ev && (ev.kind === "int" || ev.kind === "pbu") ? P.qb : null; if (!who || e === who || G.whistle > 1e8) return null;
  const t = td ? H.still : G.whistle; if (t == null || C < t) return null;   // still: when he who scored has slowed down
  let m = __hiAway.get(ev), z; if (!m) __hiAway.set(ev, m = new Map());
  const c = __hi.clear, dx = e.p[0] - who.p[0], dy = e.p[1] - who.p[1], i = P.ents.indexOf(e); z = m.get(e);
  if (!z) {
    if (G.phase === "replay" || Math.abs(dx) > c.x || dy > c.over || dy < -c.back || e === H?.party?.pal || e === H?.run || e === H?.by || e === H?.two || e === H?.three || __hiFlat(P, e) || e.whiff && C < e.whiff.up + .5) return null;
    m.set(e, z = { t: C + i % 4 * .06, sd: Math.sign(dx) || (i % 2 ? 1 : -1), far: c.x + .3 + i % 3 * .35 }); z.dt = Math.max(.35, (z.far - Math.abs(dx)) / c.pace);
  }
  z.v = [z.sd * Math.max(0, z.far - z.sd * dx), -.3]; return z;   // from where he is right now: some are still running when it starts
}
// The man who scored: what he does, and who comes to jump with him.
function __hiParty(P, H) {
  const G = $game, ev = G.ev; if (H.party !== undefined) return H.party; if (!ev.td && !ev.six || G.whistle > 1e8) return null;
  const x = __hiLuck(P, 31), on = H.run, t = H.t + ((P.ru ?? P.mv?.k)?.ca?.end === "line" ? 1.35 : P.mv?.k?.coast ? .95 : ev.six ? .75 : .45);
  const c = H.party = { t, kind: x < .36 ? "spike" : x < .6 ? "show" : x < .8 ? "sway" : "wide" };
  return c;
}
const __hiTop = (e) => {
  const G = $game, P = G.P, H = P && G.ev && __hiPlans.get(G.ev), T = __rbNow();
  if (H?.by && T >= H.t) return e === H.run ? 2 : e === H.by ? (T < H.t + H.meet * .6 ? (H.at[1] < H.a[1] - .1 ? 3 : 1) : __tcTop(H, "m", T)) : e === H.two ? (H.q.two ? __tcTop(H, "two", T) : T - H.t > H.meet + .24 ? 3 : 1) : e === H.three ? 1 : e === H.pal && G.phase === "dead" ? 1 : null;
  if (H?.party && e === H.run) return 0;   // he throws the ball down at his feet, and that is behind whoever stands in front of him
  return null;
};

// No name tag over a tackle or over the man who scored.
function __hiHush(e) {
  const G = $game, H = G.ev && __hiPlans.get(G.ev); if (!H || !H.by && !G.ev.td || ["live", "flight", "pre", "motion", "intro"].includes(G.phase) && !G.P.ru || __rbNow() < H.t + .1) return false;
  const on = H.b ?? H.run.p; return e === H.run || Math.abs(e.p[0] - on[0]) < 4 && Math.abs(e.p[1] - on[1]) < 3.5;
}

// ---- the picture. Gives back pose, frame, facing and eyes, or nothing, and then bodies.mjs does what it always did.
function __hiPlay(e, P, s, T, wall, pose, ball, pre, go, step) {
  if (pre) return null; const G = $game, ev = G.ev, C = __hiClock(s, T, wall);
  const H = ev ? __hiNow(P) : null; if (H && T >= H.t) { const r = H.by && (e === H.run ? __hiRunner(P, H, s, C) : e === H.by ? __hiBy(P, H, s, C) : e === H.two ? __hiTwo(P, H, s, C, "two") : e === H.three ? __hiTwo(P, H, s, C, "three") : null) || __hiAfter(e, P, H, s, T, C, pose); if (r) return r; }
  else if (ev && s.rest) { const r = __hiAfter(e, P, H, s, T, C, pose); if (r) return r; }
  if (e.whiff) { const r = __tcMissLook(e, P, C); if (r) return r; }
  if (P.ru) { const r = __hiBlocker(e, P, s, T, C); if (r) return r; }
  return pose === "reach" || pose === "jump" || pose === "run" ? __hiBasket(e, P, s, T, ball, go, step) : null;
}
const __hiTurn = (a, b, u) => a + __bdDiff(b, a) * __hiEase(u);
function __hiRunner(P, H, s, C) {
  const x = C - H.t, side = H.run.k === "qb" ? 1 : s.car?.side || 1, m = { ball: 1, c: side }, back = H.fall === "flat", eyes = back && x > .14 ? 180 : void 0;
  const up = H.walk ? Math.max(H.up, H.walk.on - H.t + .1) : H.up;
  if (H.fall === "up") { if (x < H.last) return { ...__tcRunner(H, x, side), face: __hiTurn(H.go, H.stage, x / (H.meet * 1.2)), exact: 1, run: H, x }; H.stood = 1; return __hiDone(P, H, s, x - H.last); }
  if (x < up) { const y = __tcAt(H, x), low = back ? __tcPic(H.q.t, y) > 2 * H.q.t.length - 6 : __tcPic(H.q.t, y) > 2 * H.q.t.length - 5; return { ...__tcRunner(H, x, side), face: __hiTurn(H.go, __tcYaw(H, "r", y), x / (H.meet * 1.2)), exact: 1, eyes, low: low ? 1 : 0, run: H, x }; }
  const y = x - up;
  if (H.walk) { if (y < 1.2) return { p: "pullup", f: __hiStep(y, __hiWhen.pullup), m: { ball: 1, c: -1, ...(back ? { back: 1 } : {}) }, face: H.walk.sd * 90, exact: 1 }; }   // the ball goes to the arm away from the hand he takes
  else if (H.how === "rise") { if (y < .8) return { p: "rise", f: Math.min(3, Math.floor(y / .2)), m: { carry: side }, face: H.lie, quick: 420 }; }
  else { const w = __hiWhen[H.how]; if (y < w[w.length - 1] + .2) return { p: H.how, f: __hiStep(y, w), m, face: H.lie, exact: 1 }; }
  H.stood = 1; return __hiDone(P, H, s, y - (H.walk ? 1.2 : H.how === "slow" ? 1.55 : H.how === "situp" ? .98 : .8));
}
// Back on his feet: the first down, a fist, or just a man standing there with the ball.
function __hiDone(P, H, s, y) {
  const ev = $game.ev, e = H.run, good = !ev.td && ev.kind !== "sack" && ev.kind !== "int" && ev.yds >= (P.need ?? 1e9), hold = { p: "stand", f: 0, m: { carry: s.car?.side || 1 }, face: s.yaw, quick: 300 };
  if (e.k === "qb" && ev.kind === "sack") return y < .4 ? hold : { p: "stand", f: 0, m: { hips: 1 }, face: 180, quick: 300, ball: 0, drop: 1, fell: y - .4 };
  if (ev.kind === "int") return y < .1 ? hold : y < 2.6 ? { p: "show", f: Math.floor(y * 4) % 2, m: { ball: 1 }, face: 180, quick: 500, ball: 1 } : { ...hold, face: 180 };
  if (!good || y < .1) return hold;
  const x = __hiLuck(P, 41), a = { quick: 500, face: 180, m: {}, ball: 0, drop: 1, fell: y - .1 };
  if (x < .55) return { ...a, p: "point", f: y < .3 ? 1 : 2 };
  if (y < .9 || y > 1.8 && y < 2.2) return x < .8 ? { ...a, p: "flex", f: Math.min(3, Math.floor(y % 1.8 / .16)) } : { ...a, p: "pump", f: __hiStep(y % 1.8, __hiWhen.pump) };
  return { ...a, p: "stand", f: 0 };
}
function __hiBy(P, H, s, C) {
  const x = C - H.t, up = Math.max(__hi.up.tackler, H.last + .3), ev = $game.ev;
  const how = __tcEnd(H, "m"), c = s.car?.side || H.run && __rbSeen.get(H.run)?.car?.side || 1; if (how === "up") return x < H.last ? __tcMan(H, "m", x, c) : __hiProud(P, H, s, x - H.last);
  if (x < up) return __tcMan(H, "m", x, c);
  if (how === "back" && x < up + .98) return { p: "situp", f: __hiStep(x - up, __hiWhen.situp), face: H.end, exact: 1 };
  if (x < up + .8) return { p: "rise", f: Math.min(3, Math.floor((x - up) / .2)), face: H.end, quick: 420 };
  return __hiProud(P, H, s, x - up - .8);
}
// He got the quarterback, or stopped it for nothing: he lets everybody know. Otherwise he just walks back.
function __hiProud(P, H, s, y) {
  const ev = $game.ev, big = ev.kind === "sack" || !P.mv && !ev.td && ev.yds <= 0 || ["hit", "blind", "line", "flip"].includes(H.kind) && ev.yds < (P.need ?? 99), still = { p: "stand", f: 0, m: {}, face: s.yaw, quick: 300 };
  if (H.by.side === "off" || !big || y > 2.4) return still; const x = __hiLuck(P, 51), a = { face: 180, quick: 500, m: {} };
  return x < .4 ? { ...a, p: "flex", f: Math.floor(y / .15) % 8 < 4 ? Math.floor(y / .15) % 4 : 3 } : x < .65 ? { ...a, p: "wide", f: Math.floor(y * 4) % 2 } : x < .85 ? { ...a, p: "pump", f: __hiStep(y % .8, __hiWhen.pump) } : { ...a, p: "sway", f: Math.floor(y * 5) % 4 };
}
function __hiTwo(P, H, s, C, w) {
  const x = C - H.t, up = H.q[w] ? Math.max(__hi.up.second, H.last + (w === "two" ? .15 : .5)) : __hi.up.second + .15;
  if (H.q[w]) { const c = __rbSeen.get(H.run)?.car?.side || 1; if (x < up) return __tcMan(H, w, x, c); return x < up + .8 ? { p: "rise", f: Math.min(3, Math.floor((x - up) / .2)), face: H[w + "End"], quick: 420 } : { p: "stand", f: 0, m: {}, face: s.yaw, quick: 300 }; }
  if (x < up) return { p: "pile", f: __hiStep(x - H.meet - .06, __hiWhen.pile), face: __hiTurn(H.twoFace, H.twoEnd, (x - H.meet - .16) / .3), exact: 1, low: x > .5 ? 1 : 0 };
  if (x < up + .8) return { p: "rise", f: Math.min(3, Math.floor((x - up) / .2)), face: H.twoEnd, quick: 420 };
  return { p: "stand", f: 0, m: {}, face: s.yaw, quick: 300 };
}
// Blocks in a run: driven back, or put on his back.
function __hiBlocker(e, P, s, T, C) {
  const q = __hiBlock(P, e); if (!q) return null; const { x, bury: b } = q, def = e === x.d, o = def ? x.e : x.d, face = __bdAng(o.p[0] - e.p[0], o.p[1] - e.p[1]), y = C - (b?.t ?? 0);
  if (!def && x.e !== e) return null;
  if (b && T >= b.t) {
    const { way, lie } = __hiFell(P, b), up = b.up > 1e8 ? 1.7 + __hiLuck(P, 7) * .5 : b.up - b.t;
    if (def) {
      if (y < up) return { p: "buried", f: __hiStep(y, __hiWhen.buried), face: __hiTurn(way + 180, lie, (y - .06) / .3), exact: 1, eyes: y > .18 ? 180 : void 0, low: y > .3 ? 1 : 0 };
      return y < up + .8 ? { p: "situp", f: __hiStep(y - up, __hiWhen.situp), face: lie, exact: 1 } : null;
    }
    if (y < 1.3) return { p: "bury", f: __hiStep(y, __hiWhen.bury), face: way, exact: 1 };
    return b.up > 1e8 ? (y < 2.6 && __hiLuck(P, 8) < .5 ? { p: "flex", f: Math.floor((y - 1.3) / .16) % 4, face: 180, quick: 500 } : null) : T < Math.min(q.end, b.up) ? { p: "stand", f: 0, m: { wait: 1 }, face: way, quick: 300 } : null;
  }
  // A blocker who is clearly winning: the defender is upright and going backward.
  if (def && x.might > 1 && T > x.t + .22 && T < q.end) return { p: "driven", f: Math.floor((T - x.t) * 6 + s.id) % 8, face: 180 + __bdLim(__bdDiff(face, 180), -60, 60), quick: 400 };
  return null;
}
// A deep ball to a man running away from it: hands out over the shoulder it comes over, no jump.
function __hiBasket(e, P, s, T, ball, go, step) {
  const G = $game, ev = G.ev, b = __bdBall(P, T); if (!b || !ev || !["comp", "check"].includes(ev.kind) || ev.contest || (ev.kind === "check" ? e !== P.rb : P.recs[ev.ri] !== e) || ev.dv?.rec || T < b.t1 - .44) return null;
  if (s.over1 !== ev) { const q = P.qb.p, w = __bdAng(b.to[0] - q[0], b.to[1] - q[1]); s.over1 = ev; s.basket = s.v > 4.6 && Math.abs(__bdDiff(go, w)) < 55 && __bdNear(b.to, q) > 12 ? (Math.sign(__bdDiff(__bdAng(q[0] - e.p[0], q[1] - e.p[1]), go)) || 1) : 0; }
  return s.basket && s.v > 2 && T < b.t1 + .18 ? { p: "basket", f: step, m: { k: 1, d: s.basket, ...(ball ? { got: 1 } : {}) }, face: go, quick: 560, eyes: ball ? void 0 : go + s.basket * 110 } : null;
}
// ---- after the play. Everybody has his own moment, so they do not move like one man.
function __hiAfter(e, P, H, s, T, C, pose) {
  const G = $game, ev = G.ev, i = P.ents.indexOf(e), x = __hiLuck(P, 60 + i), off = e.side === "off", W = G.whistle < 1e8 ? C - G.whistle - .15 - __hiLuck(P, 90 + i) * .5 : -1, won = ev.td ? "off" : ev.six ? "def" : "";
  const stand = (m, face = s.yaw) => ({ p: "stand", f: 0, m, face, quick: 300 }), cam = 180;
  const z = __hiClear(P, e, H, C); if (z && C >= z.t && C < z.t + z.dt) return { p: "run", f: Math.floor(Math.hypot(...z.v) * __hiEase((C - z.t) / z.dt) / 1.9 * 8 + i) % 8, m: { k: 0, lean: 6 }, face: __bdAng(...z.v), quick: 700 };
  // Somebody on his way over.
  const c = H && won ? __hiParty(P, H) : null, w = s.rest && H ? __hiWalk(P, e, H) : null;
  if (w && C >= w.t) {
    const u = (C - w.t) / w.dt; if (u < 1) { const l = __bdNear(w.a, w.b); return { p: "run", f: Math.floor(l * __hiEase(u) / 2.6 * 8 + i) % 8, m: { k: c ? .67 : 0, lean: 6 }, face: __bdAng(w.b[0] - w.a[0], w.b[1] - w.a[1]), quick: 700 }; }
    if (H.pal === e) { const y = C - w.on - .1; return y < 0 ? { p: "lend", f: 0, face: -w.sd * 90, quick: 700 } : { p: "lend", f: y < 1.5 ? __hiStep(y, __hiWhen.lend) : 8, face: -w.sd * 90, quick: 500, ...(y > 2 ? { p: "stand", f: 0, face: s.yaw } : {}) }; }
    const y = C - c.meet; return y < .7 ? { p: "bump", f: __hiStep(y, __hiWhen.bump), face: -w.sd * 90, quick: 900 } : { p: x < .5 ? "clap" : "cheer", f: x < .5 ? Math.floor(y * 5) % 2 : 0, face: cam, quick: 500 };
  }
  if (c && e === H.run) {
    const y = C - c.t; if (s.v > 3) return null; H.still ??= C; if (y < 0) return { p: "stand", f: 0, m: { carry: s.car?.side || 1 }, face: s.yaw, quick: 300, ball: 1 }; const z = c.meet != null ? C - c.meet : -1;
    if (z > -.12 && z < .7) return { p: "bump", f: __hiStep(Math.max(0, z), __hiWhen.bump), face: c.sd * 90, quick: 900, ball: 0, drop: c.kind === "spike" ? 2 : 1, fell: c.kind === "show" ? z + .12 : y };
    if (c.kind === "spike") return y < 1.7 || z > 0 ? { p: "spike", f: __hiStep(y, __hiWhen.spike), m: y < .56 ? { ball: 1 } : {}, face: cam, quick: 700, ball: y < .56 ? 1 : 0, spike: y - .56 } : { p: "cheer", f: 0, face: cam, ball: 0, spike: y - .56 };
    if (z >= .7) return { p: "cheer", f: 0, face: cam, quick: 500, ball: 0, drop: 1 };
    if (c.kind === "show") return { p: "show", f: Math.floor(y * 4) % 2, m: { ball: 1 }, face: cam, quick: 700, ball: 1 };
    return { p: c.kind, f: c.kind === "sway" ? Math.floor(y * 5) % 4 : Math.floor(y * 4) % 2, face: cam, quick: 700, ball: 0, drop: 1, fell: y };
  }
  if (!s.rest || W < 0 || s.v > 1.2 || e === H?.run || e === H?.by && e.side === "def" || e === H?.two || e === H?.three || e.whiff && C < e.whiff.up + .5 || __hiFlat(P, e)) return null;
  if (won) {
    if (won === e.side) return W > 3.4 ? null : x < .4 ? { p: "cheer", f: 0, face: cam, quick: 400 } : x < .6 ? { p: "pump", f: __hiStep(W % 1.1, __hiWhen.pump), face: cam, quick: 400 } : x < .8 ? { p: "clap", f: Math.floor(W * 5) % 2, face: s.yaw, quick: 300 } : null;
    return x < .35 ? stand({ hips: 1 }, cam) : x < .5 ? { p: "tired", f: Math.floor(C * 1.5) % 2, face: s.yaw, quick: 300 } : e.k === "qb" ? { p: "helmet", f: W > .3 ? 1 : 0, face: cam, quick: 300 } : null;
  }
  if (ev.kind === "int") {
    if (e.k === "qb") return W < 2.2 ? { p: "helmet", f: W > .35 ? 1 : 0, face: cam, quick: 300 } : stand({ hips: 1 }, cam);
    if (e === ev.pm && !H?.by) return { p: "show", f: Math.floor(W * 4) % 2, m: { ball: 1 }, face: cam, quick: 400, ball: 1 };
    return !off && x < .5 && W < 2 ? { p: x < .25 ? "clap" : "wide", f: Math.floor(W * 5) % 2, face: s.yaw, quick: 300 } : null;
  }
  if (ev.kind === "pbu") {
    if (e.k === "qb") return x < .4 && W < 1.4 ? { p: "swipe", f: __hiStep(W, __hiWhen.swipe), face: 135, quick: 300, eyes: 135 } : x < .8 && W < 1.6 ? { p: "clap", f: Math.floor(W * 5) % 2, face: 150, quick: 300, eyes: 135 } : null;
    return null;
  }
  if (ev.kind === "sack") return !off && x < .55 && W < 2 ? { p: x < .3 ? "clap" : "pump", f: x < .3 ? Math.floor(W * 5) % 2 : __hiStep(W % 1, __hiWhen.pump), face: __bdAng(P.qb.p[0] - e.p[0], P.qb.p[1] - e.p[1]), quick: 300 } : null;
  if (ev.yds >= (P.need ?? 1e9)) return off && x < .35 && W < 1.8 ? { p: x < .2 ? "clap" : "point", f: x < .2 ? Math.floor(W * 5) % 2 : W < .3 ? 1 : 2, face: x < .2 ? s.yaw : cam, quick: 300 } : null;
  return null;
}
// Closing in on the runner. The same whether he gets him or not, because at this point nobody knows.
function __hiNear(e, P, s, T) {
  const c = $game.car, k = P.ru ?? P.mv?.k; if (!c || c.side === e.side || !k || k.done && T >= k.done.t || $game.phase === "flight" || T < (P.ru ? k.mesh : k.t0)) { s.shut = 0; return false; }
  return !!(s.shut = __bdNear(c.p, e.p) < (s.shut ? 3.1 : 2.4) && s.v > 2.6 ? 1 : 0);
}
// The ball once nobody has it: thrown down and bouncing, or lying next to him. at: his spot on the field.
function __hiBall(hi, at) {
  let x = .5, y = -.25, u = 0, turn = 1; if (hi.spike != null) { const t = hi.spike; if (t < 0) return; [x, y, u, turn] = t < .09 ? [.35, -.7, 2.1 * (1 - t / .09), 6] : t < .75 ? [.35 + (t - .09) * .9, -.7 - (t - .09) * .9, 1.7 * Math.sin(Math.PI * (t - .09) / .66), Math.floor(t * 26)] : t < 1.15 ? [.95 + (t - .75) * .6, -1.3 - (t - .75) * .5, .45 * Math.sin(Math.PI * (t - .75) / .4), Math.floor(t * 20)] : [1.19, -1.5, 0, 1]; }
  else if (hi.drop > 1) { x = 1.19; y = -1.5; } else if (!hi.drop) return; else if (hi.fell < .2) { u = 1.1 * (1 - (hi.fell / .2) ** 2); x = .35 + .75 * hi.fell; }   // it drops out of his hand
  const g = $proj(at[0] + x, at[1] + y, 0), px = __rbPx(g[2]), dir = ((turn % 32) + 32) % 32, pic = __rbPic("ball" + dir + ".2.2", __rb.BALL, __rb.BALL, () => __rb.rasterBall(dir, 2, 2), { F: "#9a5428", f: "#6b3514", l: "#b9703c", L: "#ffffff", o: "rgba(12,28,16,.85)" });
  __rbShadow(g[0], g[1], px, 3); __rbBlit(pic, g[0], g[1] - 2 * px / $dpr - u * g[2], px, 7, 7);
}
}
