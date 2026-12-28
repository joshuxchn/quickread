// What a man with the ball does to get past people: jump cut, truck, stiff arm, juke, spin, hurdle and more, and what happens to the man he beats.
// Pasted into the game by runs.mjs, the poses by retro.mjs. Written up in BODIES.md under "Moves with the ball".
//
// The game decides first, exactly as before, whether a tackle sticks (__ruCarry in runs.mjs, __mvReturn in movement.mjs). Only then is a move picked that fits it:
// who came, from which side, how fast, how much room. The pick uses the play's own number, never the dice that decide tackles.
// Every move is kept with its game time, so live play and the replay show the same thing.
export const carry = {
  // The jump cut. turn: how sharply (degrees) his lane has to swing; near: how close the man in front of the old lane is; every: seconds between two; odds: how often, and for a star back.
  // side, on: yards a second sideways and downfield while he is in the air; air: when he leaves the grass and lands again; end: seconds until he runs normally; push, for: how hard he leaves it, and for how long.
  hop: { turn: 38, near: 3.4, every: 1.3, odds: .74, star: 1, side: 7.6, on: 2.6, air: [.12, .28], end: .36, push: 9, for: .4 },
  // Seconds each move lasts on the screen.
  last: { hop: .5, truck: .52, stiff: .46, juke: .36, dead: .36, spin: .46, hurdle: .52, high: .8, stumble: .56 },
  // How likely each is against a man in front, by who has the ball. "big" is a tight end.
  front: { rb: { truck: 46, juke: 18, spin: 18, hurdle: 24 }, big: { truck: 70, juke: 6, spin: 14, hurdle: 14 }, rec: { truck: 14, juke: 34, spin: 28, hurdle: 28 }, qb: { truck: 12, juke: 44, spin: 44, hurdle: 0 }, def: { truck: 26, juke: 34, spin: 32, hurdle: 8 } },
  fast: 5.7,                                  // yards a second he needs for a hurdle
  knock: { truck: [8, .42], stiff: [4.4, .32], juke: [3.8, .28], dead: [3.8, .28], spin: [3.8, .3], jump: [3, .26] },   // the beaten man: how fast he is knocked or carries on past him, and for how long
  lie: 1.8,                                  // a man who was run over is out of the play this long
  close: { two: 1.45, front: 1.7, hold: .3 }, reach: 1.9,   // both arms go over the ball: two men this close, or one coming from in front; at least this long. And the arm goes out to a man at his side from this close
  swap: { room: 3.4, wide: 7 },               // the ball goes to the other arm: nobody this close, and he is this far past the middle on the other side
  fall: .42,                                  // falling forward takes this long
  say: { truck: "Trucked him!", stiff: "Stiff arm!", spin: "Spun free!", hurdle: "Hurdled him!", jump: "Jump cut!", juke: "Made him miss!", dead: "Made him miss!", high: "Outran him!" },
};

/* eslint-disable */
// The poses. t: the tools of bodies.mjs. c is the arm with the ball (1 right, -1 left), d the way he goes (1 right, -1 left).
export function carryPoses(POSE, t) {
  const { stride, tuck, mix, lerp } = t;
  // One side of him by name: arms and legs on side s.
  const arm = (b, s, v) => { b[s > 0 ? "ra" : "la"] = [v[0], s * v[1], v[2]]; }, foot = (b, s, v) => { b[s > 0 ? "R" : "L"] = [v[0], s * v[1], v[2]]; };
  const hold = (b, m) => tuck(b, m.c || 1), free = (b, m, v) => arm(b, -(m.c || 1), v);
  // Both arms round the ball.
  const wrapUp = (b, m) => { hold(b, m); free(b, m, [3.1, -1.7, -2.1]); };
  Object.assign(POSE, {
    // Jump cut: sinks, plants the far foot wide, both feet off the grass and sideways, lands wide and low, drives off. Shoulders stay square.
    hop(b, n, m) {
      const d = m.d; b.z = [4.5, 4.1, 5.6, 5.3, 3.9, 4.8][n]; b.up = [0, 0, 3.4, 5.8, 0, 0][n]; b.lean = [18, 16, 8, 6, 20, 26][n]; b.tilt = d * [-12, 13, 20, 6, -13, -4][n];
      foot(b, -d, [[1, 3, 0], [0, 5.6, 0], [-.6, 5, -.4], [-.4, 2.6, 1.6], [-.2, 3, 0], [2.8, 1.2, 2]][n]); foot(b, d, [[-1, 1.8, .7], [.6, .4, 1.4], [.8, 1.6, 1.8], [.6, 3, 1.4], [.4, 5, 0], [-2.6, 3.4, 0]][n]);
      hold(b, m); free(b, m, [[2.4, 2.4, -2.4], [1.6, 4.4, -.6], [.6, 5.4, 1.6], [.4, 5.4, 2.4], [1.6, 4.8, -1.4], [2.6, 1.2, -1.8]][n]);
    },
    // Trucking: pads down behind the near shoulder, through his chest, up and over him with the knees high.
    truck(b, n, m) {
      const c = m.c || 1; b.z = [4.2, 4.3, 5.8, 6.5, 5.6][n]; b.lean = [42, 50, 30, 12, 20][n]; b.sh = c * [30, 44, 14, -10, 0][n]; b.tilt = [0, 0, 0, 0, c * 9][n];
      foot(b, -c, [[2.2, 2, 0], [-3.8, 2, .3], [2.4, 1.9, 4], [1.4, 2, 0], [-2.6, 1.9, 1.4]][n]); foot(b, c, [[-3, 1.9, .8], [2.4, 2, 0], [-3.4, 2, 0], [3, 1.9, 4.8], [1.6, 2.4, 0]][n]);
      hold(b, m); free(b, m, [[3, .2, -1.8], [3.6, -.6, -.4], [5.4, 1, 2.4], [2, 1.6, -.6], [1.4, 3.4, -1.6]][n]);
    },
    // Stiff arm: a short punch with an open hand, arm long, his weight on it. m.a: which way the man is, from the way he runs. m.f: his legs keep going.
    stiff(b, n, m) {
      const s = -(m.c || 1), a = m.a * Math.PI / 180, r = [2.4, 6, 8.2, 7.6, 2.6][n], out = [r * Math.cos(a), r * Math.sin(a), [-1.4, .8, 1.6, .8, -2][n]];
      stride(b, m.f / 8, .67, { low: .5, wide: 1.8 }); b.lean = 16; b.tilt = s * [2, 10, 17, 12, 3][n]; b.sh = s * [-14, 4, 16, 10, 0][n]; b.hip = 0; hold(b, m); b[s > 0 ? "ra" : "la"] = out; b[s > 0 ? "far" : "farL"] = 1.28;
    },
    // Juke: a hard step the wrong way with head, shoulders and hand, then off that foot the other way.
    juke(b, n, m) {
      const d = m.d; b.z = [4.7, 4.2, 4.6, 5.2][n]; b.lean = [15, 14, 16, 20][n]; b.tilt = d * [-24, -13, 20, 12][n];
      foot(b, -d, [[1.4, 4.8, 0], [.4, 5.4, 0], [-1.6, 5.4, 0], [-3.2, 2.6, 1.4]][n]); foot(b, d, [[-1.4, .2, 1.8], [-.4, .8, 1.4], [1.6, 3.2, 1.6], [2.6, 2.4, 0]][n]);
      hold(b, m); free(b, m, [[2.4, 5, -.4], [2, 4.6, -1.6], [1.8, 1.6, -1.6], [2.8, .8, -1.6]][n]); b.nod = n < 2 ? 1 : 0;
    },
    // Dead leg: he stands up tall on the far leg, the leg that was grabbed at goes limp and whips out wide behind him, then he drives off it. m.d: the way he goes.
    dead(b, n, m) {
      const d = m.d || 1; b.z = [6, 6.6, 5.6, 4.9][n]; b.up = [0, .6, .6, 0][n]; b.lean = [4, -4, 10, 24][n]; b.tilt = d * [6, 17, 20, 8][n];
      foot(b, d, [[2.6, 1, 0], [.4, .6, 0], [-1.2, .8, 0], [2.6, 2, 0]][n]); foot(b, -d, [[-1.6, 3.4, .6], [-1.2, 6, 2.6], [-2, 6.2, 3.4], [-3, 2.8, .8]][n]);
      hold(b, m); free(b, m, [[1.6, 3.8, -.6], [.6, 5, 2], [.8, 4.8, 1.6], [2.8, .6, -1.6]][n]);
    },
    // Spin: low, both arms on the ball, one foot down and the other swinging round. The turning itself is the way he faces.
    spin(b, n, m) {
      const d = m.d; b.z = [4.8, 4.7, 5, 5.2][n]; b.lean = [20, 14, 14, 20][n]; b.tilt = d * [6, 9, 9, 3][n]; wrapUp(b, m); b.sh = d * [-10, 16, 16, 0][n];
      foot(b, d, [[1, 1.6, 0], [0, 1.2, 0], [-1.4, 3.4, 1.4], [2, 2, 0]][n]); foot(b, -d, [[-2.4, 2.2, .8], [-1.4, 4.2, 1.8], [.2, 1.6, 0], [-2.6, 2, .8]][n]);
      free(b, m, [3.4, n === 1 || n === 2 ? 1.6 : -1.4, -1]);
    },
    // Hurdle: off one foot, lead knee high, the other leg folded out to the side, down on the lead foot.
    hurdle(b, n, m) {
      const c = m.c || 1; b.up = [0, 5.4, 8, 6.6, 2.4, 0][n]; b.z = [6.6, 6, 5.4, 5.6, 6.2, 4.5][n]; b.lean = [8, 16, 26, 18, 10, 22][n];
      foot(b, -c, [[2.4, 1.4, 4.6], [4.6, 1.5, 3.6], [5.2, 1.6, 3], [4, 1.6, 1], [1.6, 1.6, -1.4], [.8, 1.8, 0]][n]); foot(b, c, [[-3, 1.6, 0], [-4.4, 1.8, .6], [-2.2, 4, 2.6], [.4, 3.6, 2.4], [1.4, 2.2, 1.6], [-1.6, 2, 1.6]][n]);
      hold(b, m); free(b, m, [[2.6, 1.4, .4], [2.2, 4, 2.6], [1.2, 5.4, 2.8], [.6, 5.4, 1.4], [1.2, 4.2, -.6], [2.4, 2, -2.4]][n]);
    },
    // Knocked off balance: chest ahead of his feet, free hand on the grass, long steps under him, up again.
    stumble(b, n, m) {
      const c = m.c || 1; b.z = [4.8, 3.7, 4.2, 5.3][n]; b.lean = [40, 52, 40, 24][n]; b.tilt = -c * [6, 12, 6, 2][n]; foot(b, c, [[2.8, 1.8, 0], [-4.2, 1.8, 2.8], [4.6, 1.8, 0], [-2.6, 1.8, 1.2]][n]); foot(b, -c, [[-4.6, 1.8, 2.6], [2.4, 2.2, 0], [-4, 1.8, 2], [2.8, 1.8, 0]][n]);
      hold(b, m); free(b, m, [[3.6, 2.6, -1.4], [2.6, 2, -6.4], [1.4, 4.4, -1], [2.4, 1.6, -2.6]][n]);
    },
    // Going down forward: drives, legs caught, stretched out over them, lands long. m.out: the ball held out in front, for the line; without it both arms are round it.
    plunge(b, n, m) {
      const c = m.c || 1; b.z = [4.9, 4, 3.1, 1.6, 1.3][n]; b.up = [0, .4, 1.6, 0, 0][n]; b.lean = [38, 56, 78, 87, 88][n];
      foot(b, -c, [[2.6, 1.8, 0], [-2, 1.7, .6], [-5.6, 1.6, 2.6], [-6.2, 1.6, .9], [-6.4, 1.8, .2]][n]); foot(b, c, [[-3.4, 1.8, 1], [-4.2, 1.7, 1.4], [-6.2, 1.5, 1.8], [-6.4, 1.6, .4], [-6.4, 1.7, .2]][n]);
      if (m.out) { arm(b, c, [[3, .8, -1], [5, .6, .6], [7.8, .2, 1], [7.8, .2, .2], [7.8, .2, -.2]][n]); b[c > 0 ? "far" : "farL"] = 1.25; b.ball = c > 0 ? "r" : "l"; free(b, m, [[2.6, 1, -2], [2.4, 2, -1.8], [1, 2.6, -1], [3, 2.6, -.8], [3, 2.6, -.8]][n]); }
      else { wrapUp(b, m); if (n < 2) free(b, m, [[3.4, .4, -1.8], [4.4, 1.4, -2.4]][n]); }
    },
    // Hit so hard he goes over backward: arms fly up, feet leave the grass, flat on his back, knees bent. He faces the man who did it.
    floor(b, n) {
      b.z = [5.6, 4.6, 2.2, 1.3, 1.3][n]; b.up = [.6, 2.6, .8, 0, 0][n]; b.lean = [-18, -50, -82, -88, -88][n]; b.view = n > 1 ? "f" : null;
      b.L = [[2.4, -1.9, 1.4], [4.8, -2.2, 3], [5, -2.4, 4.4], [4.6, -2.6, .2], [5.8, -2.4, .2]][n]; b.R = [[.6, 1.9, 0], [4.6, 2.2, 1.6], [5.4, 2.2, 3], [5.8, 2.2, .2], [4.4, 2.6, .2]][n];
      b.la = [[1.6, -3.4, 4], [2.6, -4, 3.4], [.4, -5.4, 1.6], [-1.4, -5.2, -.6], [-.4, -5.4, -.6]][n]; b.ra = [[1.6, 3.4, 4], [2.6, 4, 3.4], [.4, 5.4, 1.6], [-1, 5.4, -.6], [.8, 5, -.6]][n];
    },
    // Held off by the arm in his face: head and chest snap back and away, he staggers and goes down on a hand and a knee. m.d: which way he goes, from where he faces.
    shoved(b, n, m) {
      const d = m.d; b.z = [5.8, 5.2, 4.2, 2.9, 2.9][n]; b.lean = [-12, -20, -6, 40, 46][n]; b.tilt = d * [8, 24, 34, 18, 14][n]; b.sh = d * [16, 40, 40, 20, 14][n];
      foot(b, d, [[-1.6, 1.8, 0], [-2, 3.6, 0], [-.6, 5, 0], [1.8, 2.4, 0], [1.8, 2.4, 0]][n]); foot(b, -d, [[1.4, 1.8, .6], [1.6, 1, 1.8], [.4, .4, 2.4], [-3.4, 1.6, .2], [-3.4, 1.6, .2]][n]);
      arm(b, d, [[4.4, .6, 1], [2, 4.6, 2.6], [.8, 5.4, .4], [2.2, 2.4, -3.6], [2.2, 2, -3.8]][n]); arm(b, -d, [[4.4, -.4, 1.4], [4.2, 1.4, 3.2], [2.4, 3.6, 3], [2.6, 1.2, -1], [2.4, 1, -2.2]][n]);
    },
    // Grabs where he was: both arms close on nothing, then he is on his knees with his hands on the grass.
    grasp(b, n) {
      b.z = [5, 4.2, 3.2, 2.7, 2.8][n]; b.lean = [30, 50, 62, 48, 40][n]; b.L = [[2.4, -2, 0], [2.8, -2.2, 0], [-1.6, -2, .2], [-3, -2, .2], [-3, -2, .2]][n]; b.R = [[-2.8, 1.9, .8], [-3.8, 1.9, .5], [-4, 1.9, .3], [-3.4, 2, .2], [-3.4, 2, .2]][n];
      b.la = [[4.8, -2.6, .4], [5, 1.8, -1], [3.6, 2.4, -2], [2.6, -.8, -4], [2.4, -1, -4]][n]; b.ra = [[4.8, 2.6, .4], [5, -1.8, -1.4], [3.6, -2, -2.4], [2.6, .8, -4], [2.4, 1, -4]][n];
    },
  });
  // What the run itself can do on top of its steps.
  const run = POSE.run;
  POSE.run = (b, n, m, yaw) => {
    run(b, n, m, yaw);
    // High step: same rhythm, knees at the waist, chest tall.
    if (m.high) { b.lean = 2; b.tilt = 0; b.z += .5; for (const k of ["L", "R"]) if (b[k][2] > .05) { const u = Math.min(1, b[k][2] / 3); b[k][2] += 3.8 * u; b[k][0] += 2.6 * u; } b.z += .6; }
    if (m.high > 1) { const c = m.carry; arm(b, c, [2.4, 5.2, 2.6]); b.ball = c > 0 ? "r" : "l"; }   // nobody near: the ball is held out in one hand
    if (m.cov) { b.z -= .4; b.lean += 8; b.sh *= .5; wrapUp(b, { c: m.carry }); }                 // both arms over the ball in a crowd
    if (m.swap) { b.sh = 0; b.la = [2.8, 1.9, -1.9]; b.ra = [2.8, -1.3, -2.1]; b.ball = "r"; b.nod = 1; }   // changing arms: both hands meet at his chest
    if (m.hand != null) { const s = -m.carry, a = m.hand * Math.PI / 180; arm(b, s, [4.4 * Math.cos(a), Math.abs(4.4 * Math.sin(a)), -.4]); }   // a hand out to keep somebody away
  };
}

// $names are the game's own.
export function moves() {
const __caDeg = (x, y) => Math.atan2(x, y) * 180 / Math.PI, __caOff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
// The play's own number, between 0 and 1. It leaves the dice for tackles alone.
function __caLuck(P, k, n) { return Math.abs(Math.sin((P.sn.seed || 1) * 1.379 + (k.t0 ?? 0) * 7.77 + (k.ca?.mv.length ?? 0) * 9.13 + n * 31.7) * 43758.5453) % 1; }
// mv: his moves [{ k, t, d the man he beat, a which way that man was, s which way he goes }]. cov, out: times both arms are over the ball, and times his hand is out. arm: which arm has it from when.
function __caOf(k) { return k.ca ??= { mv: [], cov: [], out: [], arm: [], at: -9 }; }
function __caKind(P, e) { return e.side === "def" ? "def" : e.k === "qb" ? "qb" : e.k === "rb" ? "rb" : e.id === "Y" ? "big" : "rec"; }
function __caArm(C, T) { let s = 0; for (const x of C.arm) if (T >= x[0]) s = x[1]; return s || C.arm[0]?.[1] || 1; }
// Every step he runs: his arms, and whether he jump cuts. True when his speed is set here.
function __caStep(P, k, t, dt) {
  const c = __ca, C = __caOf(k), b = (k.who || P.rb).p, a = __caDeg(k.v[0], k.v[1]), sp = Math.hypot(k.v[0], k.v[1]), H = k.hop;
  __caArms(C, t, b, a, [...k.st].filter(([, m]) => t >= m.miss).map(([d, m]) => [d.p, m.held]));
  const z = C.mv.at(-1); if (z?.k === "hurdle" && t < z.t + .4) return 1;   // in the air nobody changes his speed
  if (H) {
    const x = t - H.t, w = c.hop, go = (vx, vy, a) => { const q = vx - k.v[0], r = vy - k.v[1], l = Math.hypot(q, r), g = Math.min(1, a * dt / (l || 1)); k.v = [k.v[0] + q * g, k.v[1] + r * g]; };
    if (x < w.end) { k.dir = k.next = H.to; if (x < .05) go(H.v[0] * .5, Math.max(1.5, H.v[1] * .6), 60); else if (x < w.air[1]) go(H.s * w.side, Math.max(w.on, H.v[1] * .42), x < w.air[0] ? 130 : 40); else go(H.to[0] * 5, H.to[1] * 6, 50); return 1; }
    if (x < w.end + w.for) k.v = [k.v[0] + k.dir[0] * w.push * dt, k.v[1] + k.dir[1] * w.push * dt];
  }
  if (__caHop(P, k, C, t, b, a, sp)) return 1;
  return 0;
}
// His lane is shut and the open one is well off to a side: both feet off the grass and over there.
function __caHop(P, k, C, t, b, a, sp) {
  const w = __ca.hop; if ($game.mode !== "vs" || !k.dir || t - C.at < w.every || sp < 3.2 || sp > 9 || k.via?.length || k.id === "sneak" || t < (k.mesh ?? k.t0) + .12 || t < (k.slow ?? 0) || b[1] < -5.5 || b[1] > P.g - 2) return 0;
  const g = __caOff(__caDeg(k.dir[0], k.dir[1]), a), s = Math.sign(k.dir[0] - k.v[0] / sp) || 1; if (Math.abs(g) < w.turn || Math.abs(a) > 75 || b[0] + s * 3 < 2 || b[0] + s * 3 > 51.3) return 0;
  let shut = 0; const x1 = b[0] + s * 1.7, y1 = b[1] + 1.2;
  for (const [d, m] of k.st) {
    if (t < m.miss) continue; const x = d.p[0] - b[0], y = d.p[1] - b[1], l = Math.hypot(x, y); if (l < .95 && !m.held) return 0;
    if (l < w.near && y > -.2 && Math.abs(__caOff(__caDeg(x, y), a)) < 55) shut = 1;
    if (Math.hypot(d.p[0] + (m.held ? 0 : m.v[0] * .25) - x1, d.p[1] + (m.held ? 0 : m.v[1] * .25) - y1) < (m.held ? .8 : 1.25)) return 0;   // no use landing on somebody
  }
  if (!shut || P.ol.some((o) => Math.hypot(o.p[0] - x1, o.p[1] - y1) < .7)) return 0;
  C.at = t; if (__caLuck(P, k, 3) > ((k.who || P.rb).star ? w.star : w.odds)) return 0;
  k.hop = { t, s, v: [...k.v], to: [...k.dir] }; if (k.think != null) k.think = t + w.end; C.mv.push({ k: "hop", t, s }); return 1;
}
// Which arm has the ball, when the other one closes over it, and when it reaches out. list: [where a man is, blocked or not].
function __caArms(C, t, b, a, list) {
  const c = __ca, back = Math.abs(a) > 90 ? -1 : 1; if (!C.arm.length) C.arm.push([t, (b[0] > 26.65 ? 1 : -1) * back]);
  const s = C.arm.at(-1)[1]; let two = 0, front = 0, side = null, room = 99;
  for (const [p, held] of list) {
    const x = p[0] - b[0], y = p[1] - b[1], l = Math.hypot(x, y); if (l > 4) continue; const g = __caOff(__caDeg(x, y), a); if (!held) room = Math.min(room, l); if (Math.abs(g) < 110 && l < c.close.two) two++;
    if (!held && Math.abs(g) < 32 && l < c.close.front) front = 1; if (!held && l < c.reach && g * -s > 34 && g * -s < 115) side = g;
  }
  const keep = (L, on, v, least) => { const q = L.at(-1), open = q && t < q[1]; if (on) { if (open) { q[1] = Math.max(q[1], t + .06); } else L.push([t, t + least, v]); } };
  keep(C.out, side != null && two < 2 && !front, side == null ? 0 : Math.round(side / 15) * 15, .2); keep(C.cov, two > 1 || front, 0, c.close.hold);
  const w = c.swap; if (C.arm.length < 2 && t > C.arm[0][0] + 1 && room > w.room && (b[0] - 26.65) * back * -s > w.wide && !(C.mv.length && t < C.mv.at(-1).t + .8)) C.arm.push([t, -s]);
}
// A tackle just failed. Picks what the runner did, knocks the other man out of the way, and gives the words. m: the notes on that man, or null.
function __caBeat(P, k, t, b, v, d, m, cut) {
  const c = __ca, C = __caOf(k), a = __caDeg(v[0], v[1]), g = __caOff(__caDeg(d.p[0] - b[0], d.p[1] - b[1]), a), far = Math.abs(g), sp = Math.hypot(v[0], v[1]), arm = __caArm(C, t), who = k.who || P.rb, u = __caLuck(P, k, 1), z = C.mv.at(-1), S = Math.sign(g) || (u < .5 ? 1 : -1), up = P.g - b[1] > 1 && (who.side === "def" || b[1] > .5);
  const free = S === -arm, pick = (w) => { let r = u * Object.values(w).reduce((x, y) => x + y, 0); for (const n in w) if ((r -= w[n]) < 0) return n; return "truck"; };
  let n;
  if (k.hop && t - k.hop.t < .5) n = "jump";
  else if (z && z.k !== "hop" && t - z.t < .4) n = far < 70 ? "truck" : "stumble";   // two in a row: he runs through the second one
  else if (cut && far < 125) n = far > 60 && u < .5 ? "dead" : "juke";
  else if (far < 42) { const w = { ...c.front[__caKind(P, who)] }; if (sp < c.fast || !up || m?.lab === "DL") w.hurdle = 0; if (m?.lab === "DL") { w.truck *= .5; w.spin *= 1.4; } else if (m?.lab === "CB") w.truck *= 1.3; if (who.star) w.juke *= .5; n = pick(w); }
  else if (far < 118) n = free && u < .82 ? "stiff" : far < 75 && u < .5 ? "spin" : up && u > .8 ? "dead" : "stumble";
  else n = up && sp > 5 && u < .55 ? "high" : "stumble";
  // The way he goes round him: away from the side the man came from.
  const s = far < 8 ? (arm > 0 ? 1 : -1) : -S; C.mv.push({ k: n, t, d, a: Math.round(g / 15) * 15, s }); d.whiff && (d.whiff.t1 = t + .22);
  if (n === "hurdle") k.slow = t + .62;
  if (n === "truck" && m) { m.miss = Math.max(m.miss, t + c.lie); if (d.whiff) d.whiff.up = t + c.lie; }
  const w = c.knock[n]; if (w && m) { const f = [v[0] / (sp || 1), v[1] / (sp || 1)], p = [f[1], -f[0]], [x, y] = { truck: [.9, -.5 * s], stiff: [.1, -1 * s], juke: [-.2, -1 * s], dead: [-.2, -1 * s], spin: [-.2, -1 * s], jump: [-.2, -1 * s] }[n]; m.shove = { t: t + (n === "truck" ? .06 : 0), end: t + w[1], v: [(f[0] * x + p[0] * y) * w[0], (f[1] * x + p[1] * y) * w[0]] }; }
  if (n === "hurdle" && m) m.shove = null;
  return c.say[n] ?? "Broke a tackle!";
}
// A blocked man got a hand on him: now and then that costs him his balance.
function __caGrab(P, k, t) { const C = __caOf(k), z = C.mv.at(-1); if (!(z && t < z.t + .7) && __caLuck(P, k, 2) < .45) C.mv.push({ k: "stumble", t }); }
// Knocked back, or carried past by his own speed. It fades, he never stops dead.
function __caShove(d, m, t, dt) { const s = m.shove; if (!s || t >= s.end || t < s.t) return; const u = 1 - (t - s.t) / (s.end - s.t); d.p = [Math.min(52.8, Math.max(.5, d.p[0] + s.v[0] * u * 1.5 * dt)), d.p[1] + s.v[1] * u * 1.5 * dt]; }
// How he goes down: forward over the tackler, reaching for the line, or as before.
function __caEnd(P, k, t, by, how, need) {
  const q = k.done, b = (k.who || P.rb).p, C = __caOf(k), v = k.v, sp = Math.hypot(v[0], v[1]), g = by ? Math.abs(__caOff(__caDeg(by.p[0] - b[0], by.p[1] - b[1]), __caDeg(v[0], v[1]))) : 180, on = q.b[1] - q.a[1]; let e = "";
  if (how === "td" && t > (k.t0 ?? -9)) { const near = Math.min(99, ...[...k.st].filter(([, m]) => !m.held && t >= m.miss).map(([d]) => Math.hypot(d.p[0] - b[0], d.p[1] - b[1]))); if (near < 1.8 && !k.coast) e = "line"; }
  else if (by && need) e = "first"; else if (by && on > .3 && sp > 3.5 && __caLuck(P, k, 5) < (g > 28 ? .48 : .24)) e = "fwd";
  if (e) { C.end = e; C.endT = t; q.slow = e === "line" ? .5 : __ca.fall; q.soft = 1; }
}
function __caGlide(d, u) { return d.soft ? 1 - (1 - u) * (1 - u) : u; }
// ---- drawing. What is going on with the ball, if anything.
function __caHere(P) { const k = P.ru ?? P.mv?.k ?? P.mv?.ret; return k?.ca ? k : null; }
function __caWho(P, k) { return k.who || P.rb; }
const __caCut = { hop: [.06, .12, .18, .28, .38], truck: [.07, .15, .27, .4], stiff: [.05, .11, .27, .37], juke: [.1, .16, .26], dead: [.09, .2, .28], hurdle: [.06, .13, .26, .35, .42], stumble: [.1, .25, .39], fall: [.08, .17, .3, .44], floor: [.08, .19, .3, .9], shoved: [.08, .18, .32, .8], grasp: [.07, .17, .3, .6] };
const __caAt = (n, x) => { const c = __caCut[n]; let i = 0; while (i < c.length && x >= c[i]) i++; return i; };
function __caOn(P, T) { const k = __caHere(P), z = k?.ca.mv.findLast((m) => T >= m.t && m.k !== "jump"); return z && T < z.t + (__ca.last[z.k] ?? 0) ? z : null; }
// The man with the ball is drawn on top while he does something, and on the way over somebody.
function __caTop(e, P, T) { const k = __caHere(P); return !!k && __caWho(P, k) === e && (k.slide && k.done && T >= k.done.t || k.ca.mv.some((m) => T >= m.t - .1 && T < m.t + 1)); }
// Changes how somebody is drawn, or returns null. go: the way he runs, step: his legs, lie: turns a way he faces into one you can see lying down.
function __caLook(e, P, s, T, wall, go, step, at, lie, ball) {
  const k = __caHere(P); if (!k) return null; const C = k.ca, who = __caWho(P, k), c = ball ? __caArm(C, T) : 1;
  if (e === who) {
    if (!ball) return null;
    const x = T - C.endT;
    if (C.end && x >= 0) {   // going down forward
      if (C.end === "line" ? x > .95 : s.rest && wall - s.rest > .9) return C.end === "line" && x < 1.25 ? { p: "rise", f: Math.min(3, Math.floor((x - .95) / .08)), m: { carry: c }, face: s.yaw, quick: 0 } : null;
      const f = __caAt("fall", x), to = s.endA ??= go; return { p: "plunge", f, m: { c, ...(C.end === "fwd" ? {} : { out: 1 }) }, face: f ? __caSide(lie(s, to), 66) : to, quick: 650 };
    }
    if (k.done && T >= k.done.t) return null; s.endA = null;
    const z = __caOn(P, T); if (!z) return null; const y = T - z.t;
    if (z.k === "hop") return { p: "hop", f: __caAt("hop", y), m: { d: z.s, c }, face: __caSq(go, .35), quick: 500 };
    if (z.k === "spin") { const u = Math.min(1, y / __ca.last.spin); return { p: "spin", f: Math.min(3, Math.floor(u * 4)), m: { d: z.s, c }, face: go + z.s * 360 * u, exact: 1 }; }
    if (z.k === "stiff") return { p: "stiff", f: __caAt("stiff", y), m: { c, a: z.a, f: step }, face: go, quick: 500 };
    if (z.k === "high") return { p: "run", f: step, m: { k: 1, high: 1, carry: c }, face: go, quick: 500 };
    if (z.k === "juke") return { p: "juke", f: __caAt("juke", y), m: { d: z.s, c }, face: go, quick: 500, eyes: y < .13 ? go - z.s * 60 : null };
    return { p: z.k, f: __caAt(z.k, y), m: { c, d: z.s }, face: go, quick: 500 };
  }
  // The man he beat.
  const z = C.mv.findLast((m) => m.d === e && T >= m.t); if (!z || T >= (z.k === "truck" && e.whiff ? e.whiff.up - .5 : z.t + .6)) return null;
  if (__tcMiss(e, P, T)) return null;   // dives past him, or slides off: tackles.mjs
  const x = T - z.t, h1 = s.beat === z ? s.beatA : (s.beat = z, s.lie = null, s.beatA = __bdNear(who.p, e.p) > .15 ? at(who.p) : (go + 180)), low = () => { s.downW = wall; s.low = 1; };
  if (z.k === "truck") { const f = __caAt("floor", x); if (f > 1) low(); return { p: "floor", f, m: {}, face: f > 0 ? __caOver(s, h1) : h1, quick: 700 }; }
  if (z.k === "stiff") { const f = __caAt("shoved", x); if (f > 2) low(); return { p: "shoved", f, m: { d: z.a < 0 ? 1 : -1 }, face: h1, quick: 400 }; }
  if (z.k === "hurdle" || z.k === "high") { const f = x < .06 ? 1 : x < .18 ? 2 : 3; low(); return { p: "dive", f, m: { legs: 1 }, face: lie(s, h1), quick: 900 }; }
  if (z.k === "stumble") return null;   // an ordinary dive that slides off
  const f = __caAt("grasp", x); if (f > 2) low(); return { p: "grasp", f, m: {}, face: f ? h1 + (s.id % 2 ? 40 : -40) : h1, quick: 420, eyes: f > 2 ? at(who.p) : null };
}
// He dived over the goal line and is not up yet: the ball is still in his hands.
function __caLine(e, P, T) { const k = __caHere(P); return !!k && __caWho(P, k) === e && k.ca.end === "line" && T < k.ca.endT + 1.25; }
// Lying down he is seen more from the side, or he would be a lump: at least so many degrees off straight ahead.
function __caSide(a, n) { const t = Math.abs(a), s = Math.sign(a) || 1; return s * (t < n ? n : t > 180 - n ? 180 - n : t); }
// Chest mostly downfield, whichever way his feet go.
function __caSq(go, k) { const back = Math.abs(go) > 90 ? 180 : 0; return back + __caOff(go, back) * k; }
// Falling backward away from him, turned a little so you see a man and not a lump.
function __caOver(s, a) { const d = __caOff(a, 180), t = Math.abs(d), g = t > 90 ? 180 - t : t; if (g >= 58) return a; const q = s.lieB ??= d < 0 || d === 0 && s.id % 2 ? -1 : 1; return t > 90 ? 180 + q * 58 : q * 58; }
// While he just runs: both arms over the ball, a hand out, or changing arms. m is the run's own list.
function __caRun(e, P, T, m) {
  const k = __caHere(P); if (!k || __caWho(P, k) !== e) return 0; const C = k.ca, L = (l) => l.findLast((x) => T >= x[0] && T < x[1]), w = C.arm[1]; m.carry = __caArm(C, T);
  if (w && T >= w[0] && T < w[0] + .28) { delete m.carry; m.swap = 1; return 1; }
  if (__caHome(e, P, k, T)) { m.high = 2; return 1; }
  const v = L(C.cov), o = L(C.out); if (v) m.cov = 1; else if (o) m.hand = o[2]; return 1;
}
function __caBare(e) { const G = $game, P = G.P, k = G.mode === "vs" && P && !["pre", "intro", "motion"].includes(G.phase) && (P.ru ?? P.mv?.k), T = G.phase === "replay" ? G.rt : G.t; return !!k && __caWho(P, k) === e && T >= (k.t0 ?? k.mesh); }
// Nobody near him and the end zone right there.
function __caHome(e, P, k, T) { const y = e.side === "def" ? e.p[1] - (P.g - 100) : P.g - e.p[1]; if (y > 6 || y < -1.2) return 0; const L = e.side === "def" ? P.ents.filter((o) => o.side === "off") : P.defs; return !L.some((o) => Math.hypot(o.p[0] - e.p[0], o.p[1] - e.p[1]) < 4.5); }
// Bits of turf where he pushes off or lands, and a short flash where he runs somebody over. foot: where he stands on the screen, u: one art pixel, x2: what it is drawn on.
function __caMark(e, P, T, foot, u, x2) {
  const k = __caHere(P); if (!k || __caWho(P, k) !== e) return; const z = k.ca.mv.findLast((m) => T >= m.t && (m.k === "hop" || m.k === "truck" || m.k === "juke")); if (!z || T > z.t + .5) return;
  const x = T - z.t, dot = (a, b, c, w = 1) => { x2.fillStyle = c; x2.fillRect(Math.round(foot[0] + a * u), Math.round(foot[1] + b * u), Math.max(1, Math.round(u * w)), Math.max(1, Math.round(u * w))); };
  x2.save();
  if (z.k === "truck") { if (x < .17) { const r = 7 + 34 * x, back = e.side === "def" ? 1 : -1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; dot(Math.cos(a) * r, -14 + back * 3 + Math.sin(a) * r * .8, i % 2 ? "#fff6c8" : "#ffffff", 1.6); } } }
  else for (const [at, s] of z.k === "hop" ? [[.08, -1], [.28, 1]] : [[.1, -1]]) { const y = x - at; if (y > 0 && y < .2) for (let i = 0; i < 6; i++) dot(z.s * s * (4 + i % 3 * 1.6 + y * (12 + i * 7)), 1 - Math.sin(Math.min(1, y / .2) * Math.PI) * (2 + i % 4 * 1.7), i % 2 ? "#24602c" : "#7a5a34"); }
  x2.restore();
}
}
