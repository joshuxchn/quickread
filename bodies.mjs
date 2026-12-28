// Jointed players: a small skeleton is posed from real football mechanics, turned to any direction, and drawn as pixel art
// in the players' own colours. Letters and sizes come from sprites.mjs. Written up in BODIES.md.
//
// `bodies` is pasted into the game as text, so it must not use anything outside itself. more: further poses from other files, each a function (POSE, tools).
// Body frame: f = the way he faces, s = to his right, u = up. Angles are in degrees; 0 faces downfield (away from the camera), 90 faces right.
export function bodies(sp, more = []) {
  const { W, HT, CX, FOOT } = sp, DEEP = .34, RAD = Math.PI / 180, SHIN = 3.4, THIGH = 3.3, UPPER = 3.1, FORE = 3.4;
  const lerp = (a, b, u) => a + (b - a) * u, mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Helmet from eight directions; the other three are mirrored.
  const HEAD = {
    b: ["..HSH..", ".HHSHH.", "HHHSHHh", "HHHSHHh", "HHHSHhh", ".hhShh."],
    bs: ["..HHSH.", ".HHHSHH", "HHHHHSH", "HHHHHHK", "HHHHhhM", ".hhhhM."],
    s: ["..HHHH.", ".HSSSHH", "HHHHHHH", "HHHhKEK", "HHhKKMM", ".hhKMKM"],
    fs: ["..HHSH.", ".HHHHSH", "HHHHHHH", "HHhKEKE", "HhhMMMM", ".hhKMKM"],
    f: ["..HSH..", ".HHSHH.", "HHHSHHh", "HKEKEKh", "hMMMMMh", ".MKMKM."],
  };
  const STAR = ["..Y..", "YYYYY", ".YYY.", "YY.YY"];   // on top of a star player's helmet
  const HATS = ["...RRR..", "..RRRRR.", ".RRRRRRw", "wwwwwww."];

  // Everything about one pose. Feet are measured from the spot under his hips, hands from the shoulder they hang on.
  const base = () => ({ z: 6.4, lean: 4, tilt: 0, hip: 0, sh: 0, head: 0, nod: 0, L: [0, -2, 0], R: [0, 2, 0], la: [.6, -.8, -5.6], ra: [.6, .8, -5.6], ball: "", up: 0 });

  // ---- running. One stride (two steps) is a phase from 0 to 1. k: how hard he runs, 0 jogging to 1 flat out.
  // A foot on the grass moves back exactly as far as he moves forward, so it stays where it is.
  function foot(p, k, back) {
    const stand = back ? .6 : lerp(.5, .32, k), go = back ? 5.8 : lerp(5.8, 7.4, k), reach = go * (back ? .5 : lerp(.48, .45, k)), push = go - reach;
    p = (p + 1) % 1;
    let f, u;
    if (p < stand) { f = lerp(reach, -push, p / stand); u = 0; }
    else {   // heel comes up behind him, then the knee drives through
      const q = (p - stand) / (1 - stand), e = q * q * (3 - 2 * q); f = lerp(-push, reach, e);
      u = lerp(1.7, 4.3, k) * Math.sin(Math.PI * Math.pow(q, .72));
    }
    return [back ? -f : f, u * (back ? .55 : 1)];
  }
  // Opposite arm and leg, elbows bent: the hand goes to the chin in front and to the hip behind, the elbow straight back and never out to the side.
  function swing(q, side) { return q > 0 ? [lerp(1.9, 4, q), -side * lerp(.2, 1.3, q), lerp(-3.7, -1, q)] : [lerp(1.9, -1.1, -q), side * lerp(-.2, .4, -q), lerp(-3.7, -3.9, -q)]; }
  function stride(b, p, k, o = {}) {
    const l = foot(p, k, o.back), r = foot(p + .5, k, o.back), w = o.wide ?? 1.5;
    b.L = [l[0], -w, l[1]]; b.R = [r[0], w, r[1]];
    b.z = 6.1 + lerp(.2, .8, k) * Math.abs(Math.sin(2 * Math.PI * (p + .08))) - (o.low ?? 0);
    const a = Math.sin(2 * Math.PI * (p + .1)), q = a * lerp(.6, 1, k);
    b.la = swing(-q, -1); b.ra = swing(q, 1); b.sh = 10 * a * k; b.hip = -6 * a * k; b.gait = 1;
  }
  // The ball: high and tight against the ribs, elbow in. s: which arm.
  function tuck(b, s) { b[s > 0 ? "ra" : "la"] = [2, -s * .5, -2.7]; b.ball = s > 0 ? "tr" : "tl"; }

  // Putting the ball away to run (tuck.mjs). n: 1 both hands bring it down to his belly, eyes on it, hips drop; 2 across to that side; 3 clamped under the arm, other hand over it, shoulder down.
  function away(b, n, s) {
    const A = s > 0 ? "ra" : "la", B = s > 0 ? "la" : "ra"; b.nod = n < 3 ? 1.4 : .7; b.z -= [0, .8, 1, .5][n]; b.lean = [0, 17, 24, 27][n]; b.tilt = s * [0, 2, 7, 6][n]; b.sh = s * [0, 6, 20, 14][n];
    b[A] = [[2.8, -s * 1.6, -2.4], [1.9, s * .1, -3.5], [2, -s * .5, -2.7]][n - 1]; b[B] = [[2.9, s * 2.2, -2.2], [2.6, s * 3, -3.1], [2.8, s * 2.8, -2.5]][n - 1]; b.ball = (n > 2 ? "t" : "") + (s > 0 ? "r" : "l");
  }

  // ---- the poses. n is the frame, m extra numbers. All throwing is right-handed.
  // In a throw the body frame points at the target, so side-on is hip/sh near 90: his left shoulder leads.
  // Measured angles (see BODIES.md): chest side-on in the pocket, about 40 off when the front foot lands, square at release, about 21 past it after.
  const THROW = {
    // two hands, ball by the back shoulder, knees soft, weight on the back foot
    set: { z: 5.8, lean: 4, hip: 68, sh: 84, L: [.6, -3.3, 0], R: [-.4, 3.2, 0], la: [3.4, 1.6, -1], ra: [3, -1, -.8], ball: "r" },
    // the ball goes straight back and up to the ear, hips sink onto the back leg
    load: { z: 5.4, lean: 0, hip: 74, sh: 92, L: [1.2, -3.6, .8], R: [0, 3, 0], la: [3.2, -1.8, .4], ra: [1.4, 1.8, 1.2], ball: "r" },
    // front foot down toward the target, belt already turning, chest still closed, elbow at shoulder height
    stride: { z: 4.8, lean: -2, hip: 30, sh: 62, L: [5.4, -2.4, 0], R: [-3.4, 2, 0], la: [4, -2.6, .6], ra: [-1.8, 2.8, 2.4], ball: "r" },
    // the arm lies back while the chest comes around
    whip: { z: 5, lean: 5, hip: 4, sh: 36, L: [5.2, -2, 0], R: [-4, 1.8, .4], la: [2, .4, -2.4], ra: [-2.4, 2.6, 3.6], ball: "r" },
    // ball gone: hand just above the helmet and outside it, elbow almost straight
    release: { z: 5.3, lean: 11, hip: 0, sh: 0, L: [4.6, -1.8, 0], R: [-4, 1.8, 1], la: [1, .8, -3], ra: [2.6, 2.6, 4.5] },
    // hand to the target, then down across to the opposite hip while the back foot swings through
    follow: { z: 5.5, lean: 20, hip: -10, sh: -22, L: [2, -1.6, 0], R: [-2, 1.8, 1.8], la: [-.6, -1, -3.6], ra: [4.6, -3, -1] },
    done: { z: 5.9, lean: 12, hip: -10, sh: -22, L: [.4, -1.9, 0], R: [1.6, 1.9, 0], la: [-.2, -.8, -5], ra: [2.6, -4.4, -4.6] },
  };
  const put = (b, t) => { for (const k in t) b[k] = Array.isArray(t[k]) ? t[k].slice() : t[k]; return b; };
  const near = (a) => ((a % 360) + 540) % 360 - 180;
  // Throwing on the move, step by step: gather, load, whip, release, hang, land, stagger, look. Far bigger than life on purpose: at this size only the outline tells you what he is doing.
  // Feet are measured along `ax`: the way he runs (R, U, L, K), or the way he throws (the others), turned a little so a step never points straight at the camera.
  // go: lean along the run, or toward the throw (B, F, A, O), or away from the man in his face (J). way: how much his hips follow the run. long: how far his spine stretches, far and leg: his right arm and his legs.
  // A table left out of a step means the same as the step before.
  const OTR = {
    // Rolling right, sidearm sling: banks into the run like a motorbike, off the right foot, both feet off the grass, arm low and wide, lands on the left and runs on.
    R: [
      { z: 4.6, up: 0, go: 14, way: 1, sh: 82, long: .95, leg: 1, far: 1, L: [2.2, -1.5, 0], R: [-2.4, 1.5, .8], la: [3.6, .4, .2], ra: [.6, 1.6, .2], ball: "r" },
      { z: 4, up: 0, go: 6, way: 1, sh: 100, long: .9, leg: 1.05, far: 1.05, L: [5, -1.6, 3], R: [-2.2, 1.6, 0], la: [6, -1.4, 1.4], ra: [-3.2, 4.4, -.4], ball: "r" },
      { z: 5.6, up: 2.6, go: 22, way: 1, sh: 52, long: 1.08, leg: 1.15, far: 1.25, L: [5.4, -1.6, 2.6], R: [-5.6, 1.6, 2], la: [3.6, -4.2, .8], ra: [-3, 7, -.4], ball: "r" },
      { z: 6, up: 4.4, go: 31, way: 1, sh: 2, long: 1.16, leg: 1.25, far: 1.45, L: [5.6, -1.8, 2], R: [-7, 1.8, 4.4], la: [-1.2, -5, 1], ra: [2, 8.6, .6] },
      { z: 5.8, up: 5, go: 34, way: 1, sh: -22, long: 1.12, leg: 1.2, far: 1.4, L: [5.4, -1.8, 1.8], R: [-6.8, 1.8, 5], la: [-2.6, -4.6, 1.4], ra: [5, 6, -.8] },
      { z: 3.6, up: 0, go: 34, way: 1, sh: -62, long: 1, leg: 1.05, far: 1.1, L: [4.6, -1.8, 0], R: [-5.4, 1.6, 4], la: [-2.8, -3.6, 0], ra: [4.6, -5, -2.4] },
      { z: 5.2, up: 0, go: 24, way: 1, sh: -44, long: 1, leg: 1, far: 1, L: [-2.4, -1.8, .6], R: [4, 1.8, 1.4], la: [-1.4, -3.6, -1.4], ra: [3.6, -4, -2.4] },
      { z: 5.9, up: 0, go: 5, way: .8, sh: -18, long: 1, leg: 1, far: 1, L: [.4, -2, 0], R: [-.6, 2, 0], la: [.6, -.8, -4.2], ra: [2.8, -3, -3.6] },
    ],
    // Rolling right, high ball: leaps and leans back against the run, arm straight up, legs run on under him.
    U: [
      { z: 4.6, up: 0, go: 10, way: 1, sh: 84, long: .95, leg: 1, far: 1, L: [2.2, -1.5, 0], R: [-2.4, 1.5, .8], la: [3.6, .6, .4], ra: [.8, 1.4, .4], ball: "r" },
      { z: 4, up: 0, go: -14, way: 1, sh: 100, long: .9, leg: 1.05, far: 1.05, L: [4.8, -1.6, 3.4], R: [-1.4, 1.6, 0], la: [5.8, -1.4, 3], ra: [-2.6, 3.6, .8], ball: "r" },
      { z: 6, up: 3, go: -24, way: 1, sh: 52, long: 1.08, leg: 1.15, far: 1.15, L: [6, -1.6, 4], R: [-3.4, 1.6, 1.4], la: [4.6, -3, 1.4], ra: [-3, 4, 4.4], ball: "r" },
      { z: 6.4, up: 5.6, go: -30, way: 1, sh: 4, long: 1.15, leg: 1.2, far: 1.3, L: [6.6, -1.8, 4.2], R: [-4.4, 1.8, 2], la: [.4, -5.4, .4], ra: [1, 2.6, 7.8] },
      { z: 6.4, up: 6.6, go: -26, way: 1, sh: -16, long: 1.12, leg: 1.2, far: 1.25, L: [6.2, -1.8, 3], R: [-5.4, 1.8, 3], la: [-1.4, -5, .8], ra: [4, 1, 6.6] },
      { z: 3.8, up: 0, go: 12, way: 1, sh: -40, long: 1, leg: 1.05, far: 1.1, L: [4.4, -1.8, 0], R: [-5, 1.6, 3.4], la: [-2.4, -4.2, -.4], ra: [5.4, -2, .6] },
      { z: 5.4, up: 0, go: 20, way: 1, sh: -34, long: 1, leg: 1, far: 1, L: [-2.4, -1.8, .6], R: [4, 1.8, 1.4], la: [-1.4, -3.2, -1.6], ra: [3.8, -3, -2] },
      { z: 5.9, up: 0, go: 5, way: .8, sh: -18, long: 1, leg: 1, far: 1, L: [.4, -2, 0], R: [-.6, 2, 0], la: [.6, -.8, -4.2], ra: [2.8, -3, -3.6] },
    ],
    // Rolling left, the split leap: off the left foot, legs wide apart in the air, arm high over the top, falling away left. Hips open late. The right leg swings round as he lands.
    L: [
      { z: 4.6, up: 0, go: 12, way: 1, sh: 70, long: .95, leg: 1, far: 1, L: [2.6, -1.6, 1], R: [-2.4, 1.5, 0], la: [3.8, 1, .4], ra: [.8, 1.6, .4], ball: "r" },
      { z: 3.7, up: 0, go: -12, way: .9, sh: 92, long: .9, leg: 1.05, far: 1.05, L: [3.6, -1.6, 0], R: [-4.8, 1.6, 1.4], la: [5.6, -1.8, 1.8], ra: [-2.6, 4, 1.2], ball: "r" },
      { z: 5.8, up: 3.2, go: 14, way: .7, sh: 58, long: 1.08, leg: 1.2, far: 1.15, L: [5.8, -1.6, 1.4], R: [-6, 1.6, 2.8], la: [3.4, -4.4, .6], ra: [-3, 4.8, 4], ball: "r" },
      { z: 6, up: 6, go: 25, way: .35, sh: 6, long: 1.16, leg: 1.3, far: 1.4, L: [7, -1.8, 3.2], R: [-7, 1.8, 3.2], la: [-.6, -6.2, .2], ra: [.8, 4, 8] },
      { z: 6, up: 7.4, go: 33, way: .15, sh: -26, long: 1.14, leg: 1.3, far: 1.3, L: [7.2, -1.8, 3.6], R: [-7.2, 1.8, 3.8], la: [-1.6, -6, 1.4], ra: [5.4, .6, 5] },
      { z: 3.6, up: 0, go: 40, way: .1, sh: -62, long: 1, leg: 1.05, far: 1.15, L: [4.8, -1.8, 0], R: [1, -3.6, 3.6], la: [-1, -5, -2.6], ra: [5.4, -4.6, -1] },
      { z: 4.9, up: 0, go: 28, way: .6, sh: -52, long: 1, leg: 1, far: 1, L: [-2.4, -1.8, .6], R: [4, 1.8, 1.4], la: [-1, -4.2, -1.6], ra: [4, -4.2, -2] },
      { z: 5.9, up: 0, go: 6, way: .6, sh: -26, long: 1, leg: 1, far: 1, L: [.4, -2, 0], R: [-.6, 2, 0], la: [-.2, -1, -4.2], ra: [2.4, -4, -3.8] },
    ],
    // Rolling left, low bullet across his body: a long lunge on the left foot, he stays down, arm flat and as wide as it goes, then all the way round to his other side.
    K: [
      { z: 4.6, up: 0, go: 12, way: .9, sh: 60, long: .95, leg: 1, far: 1, L: [2.6, -1.6, 1], R: [-2.4, 1.5, 0], la: [3.8, 1, 0], ra: [.8, 1.6, .2], ball: "r" },
      { z: 3.4, up: 0, go: -20, way: .7, sh: 84, long: .92, leg: 1.1, far: 1.1, L: [6.4, -1.6, 0], R: [-3.8, 1.6, .6], la: [5.8, -1.6, 1], ra: [-2, 5.6, .2], ball: "r" },
      { z: 3.3, up: 0, go: 0, way: .3, sh: 40, long: 1.05, leg: 1.2, far: 1.3, L: [6.6, -1.6, 0], R: [-5.6, 1.8, .6], la: [3, -4.4, 0], ra: [-2.4, 7.4, .6], ball: "r" },
      { z: 3.4, up: 0, go: 17, way: .1, sh: -4, long: 1.12, leg: 1.3, far: 1.5, L: [6.8, -1.6, 0], R: [-7.2, 1.6, 2.4], la: [-1.8, -5, .6], ra: [2.6, 8.8, .4] },
      { z: 3.6, up: 0, go: 28, way: 0, sh: -36, long: 1.1, leg: 1.2, far: 1.4, L: [6.4, -1.6, 0], R: [-5, 1.6, 4.4], la: [-3, -4.6, 1], ra: [5.6, 5, -.6] },
      { z: 3.8, up: 0, go: 36, way: 0, sh: -84, long: 1.05, leg: 1.05, far: 1.15, L: [4.8, -1.6, 0], R: [3.6, -3.4, 3.6], la: [-3.6, -3, 0], ra: [4.4, -5.6, -1.4] },
      { z: 5, up: 0, go: 28, way: .6, sh: -56, long: 1, leg: 1, far: 1, L: [-2.4, -1.8, .6], R: [4, 1.8, 1.4], la: [-1.4, -4, -1], ra: [4, -4.4, -2] },
      { z: 5.9, up: 0, go: 6, way: .6, sh: -28, long: 1, leg: 1, far: 1, L: [.4, -2, 0], R: [-.6, 2, 0], la: [-.2, -1, -4.2], ra: [2.4, -4, -3.8] },
    ],
    // Fading back: everything goes the wrong way. Front leg kicked up, chest falling back, arm straight up over the rush, comes down on the back foot and hops.
    B: [
      { z: 4.8, up: 0, go: -10, way: 0, sh: 82, long: .95, leg: 1, far: 1, L: [2.4, -1.6, .6], R: [-3.4, 1.6, 0], la: [3.6, .6, .8], ra: [.8, 1.4, .6], ball: "r" },
      { z: 4.4, up: 0, go: -20, way: 0, sh: 96, long: .95, leg: 1.05, far: 1.05, L: [4.2, -1.6, 2.4], R: [-3.6, 1.6, 0], la: [5.6, -1.6, 3], ra: [-2, 3.4, 1], ball: "r" },
      { z: 5.4, up: .8, go: -32, way: 0, sh: 50, long: 1.05, leg: 1.2, far: 1.15, L: [6.4, -1.6, 4.4], R: [-3, 1.6, .2], la: [4, -3.8, 1.6], ra: [-2.4, 4, 4.4], ball: "r" },
      { z: 5.8, up: 2.6, go: -40, way: 0, sh: 6, long: 1.14, leg: 1.3, far: 1.3, L: [7, -1.6, 5.8], R: [-2.6, 1.6, .4], la: [.2, -5.6, 1.4], ra: [.8, 2.2, 8] },
      { z: 5.6, up: 3.4, go: -44, way: 0, sh: -8, long: 1.12, leg: 1.25, far: 1.25, L: [6.6, -1.8, 5.4], R: [-3, 1.8, .6], la: [-1.4, -5.4, 2], ra: [2.6, 1.4, 7] },
      { z: 3.9, up: 0, go: -34, way: 0, sh: -18, long: 1, leg: 1.1, far: 1.1, L: [4.8, -1.8, 3.6], R: [-3.4, 1.8, 0], la: [-1, -5, 1.4], ra: [3.8, 2, 3.6] },
      { z: 5.2, up: 0, go: -18, way: 0, sh: -14, long: 1, leg: 1, far: 1, L: [2.6, -2, 1.2], R: [-2.4, 2, 0], la: [-.4, -4.2, -.8], ra: [2.4, 3.6, -.4] },
      { z: 5.9, up: 0, go: -4, way: 0, sh: -10, long: 1, leg: 1, far: 1, L: [1.2, -2, 0], R: [-1, 2, 0], la: [.2, -1, -4.4], ra: [2.6, -1.6, -3.4] },
    ],
    // Climbing: one huge step, chest way out over the front knee, back leg flying up behind him, then he runs on after the ball.
    F: [
      { z: 5.6, up: 0, go: 8, way: 0, sh: 86, long: 1, leg: 1, far: 1, L: [1.4, -1.5, .8], R: [-1.4, 1.5, 0], la: [3.6, .8, .4], ra: [.6, 1.4, .6], ball: "r" },
      { z: 5.6, up: 0, go: -14, way: 0, sh: 98, long: 1, leg: 1.1, far: 1.1, L: [5, -1.6, 4], R: [-1.4, 1.6, 0], la: [6, -1.6, 2.4], ra: [-3, 3.6, 1.6], ball: "r" },
      { z: 4, up: 0, go: 12, way: 0, sh: 48, long: 1.05, leg: 1.2, far: 1.15, L: [7, -1.8, 0], R: [-5, 1.6, 1], la: [3.6, -4, .4], ra: [-3.4, 4.6, 3.4], ball: "r" },
      { z: 3.6, up: 0, go: 34, way: 0, sh: 0, long: 1.14, leg: 1.3, far: 1.35, L: [7.2, -1.8, 0], R: [-7, 1.6, 2.4], la: [-1, -4.6, -.4], ra: [4, 3, 6] },
      { z: 3.8, up: 0, go: 44, way: 0, sh: -40, long: 1.12, leg: 1.25, far: 1.3, L: [6.8, -1.8, 0], R: [-6, 1.6, 5.4], la: [-3, -3.6, .6], ra: [6.6, -2.6, -1.6] },
      { z: 4, up: 0, go: 42, way: 0, sh: -52, long: 1.05, leg: 1.1, far: 1.1, L: [4.4, -1.8, 0], R: [-3.4, 1.6, 4.4], la: [-2.6, -3.2, -.6], ra: [4.6, -4.4, -2.8] },
      { z: 5.2, up: 0, go: 26, way: 0, sh: -34, long: 1, leg: 1, far: 1, L: [-2.4, -1.8, .6], R: [4, 1.8, 1.4], la: [-1, -3, -2], ra: [3.6, -3.6, -2.6] },
      { z: 5.9, up: 0, go: 6, way: 0, sh: -18, long: 1, leg: 1, far: 1, L: [.6, -2, 0], R: [-.6, 2, 0], la: [.2, -.8, -4.4], ra: [2.8, -3, -3.6] },
    ],
    // Jump throw, men in front of him: down deep, straight up with both heels tucked behind, over the top, lands on both feet, wide.
    A: [
      { z: 4.6, up: 0, go: 6, way: 0, sh: 88, long: .92, leg: 1, far: 1, L: [1.4, -2.6, 0], R: [-1.4, 2.6, 0], la: [3, 1, .2], ra: [1, 1.4, .4], ball: "r" },
      { z: 3.2, up: 0, go: 12, way: 0, sh: 92, long: .86, leg: 1, far: 1.05, L: [1.4, -3, 0], R: [-1.4, 3, 0], la: [4.2, -.4, .2], ra: [-1.2, 3.2, .8], ball: "r" },
      { z: 6.4, up: 4.4, go: 0, way: 0, sh: 54, long: 1.12, leg: 1.1, far: 1.15, L: [-.8, -2.4, 0], R: [-1.2, 2.4, .4], la: [3.6, -2.4, 2.4], ra: [-2.4, 3.6, 4.6], ball: "r" },
      { z: 6.6, up: 7.2, go: 2, way: 0, sh: 6, long: 1.18, leg: 1.1, far: 1.35, L: [-3.4, -2.6, 3.4], R: [-4, 2.4, 4], la: [1.8, -2.2, -2], ra: [2.2, 2, 8] },
      { z: 6.4, up: 8.2, go: 10, way: 0, sh: -22, long: 1.12, leg: 1.1, far: 1.25, L: [-3.8, -2.6, 4], R: [-4.4, 2.4, 4.4], la: [.4, -3.6, -1.4], ra: [5.6, .6, 4] },
      { z: 3.4, up: 0, go: 22, way: 0, sh: -30, long: .92, leg: 1, far: 1.05, L: [1, -4, 0], R: [-1, 4, 0], la: [-1, -5, -.6], ra: [3.8, 3.4, -1.8] },
      { z: 4.8, up: 0, go: 14, way: 0, sh: -24, long: 1, leg: 1, far: 1, L: [1.6, -2.8, .8], R: [-1, 2.8, 0], la: [-.4, -4, -1.6], ra: [3.2, -1, -2.8] },
      { z: 5.9, up: 0, go: 4, way: 0, sh: -14, long: 1, leg: 1, far: 1, L: [.4, -2.2, 0], R: [-.4, 2.2, 0], la: [.2, -.8, -4.6], ra: [2.4, -2, -4] },
    ],
    // Off one foot, drifting back and right: stands on the right leg like a stork, front knee pulled high, floats it, then hops on the same foot.
    O: [
      { z: 5.4, up: 0, go: -6, way: 0, sh: 84, long: 1, leg: 1, far: 1, L: [2, -1.6, .8], R: [-.6, 1.6, 0], la: [3.4, .6, .8], ra: [1, 1.2, .6], ball: "r" },
      { z: 5, up: 0, go: -10, way: 0, sh: 94, long: .95, leg: 1, far: 1.05, L: [3, -1.4, 3], R: [-.4, 1.6, 0], la: [5.4, -1.4, 3], ra: [-1.4, 3.2, 1.6], ball: "r" },
      { z: 6.2, up: 0, go: -14, way: 0, sh: 50, long: 1.1, leg: 1.1, far: 1.15, L: [3.6, -1, 4.8], R: [0, 1.6, 0], la: [3.8, -4, 2], ra: [-2, 3.8, 5], ball: "r" },
      { z: 6.8, up: 1, go: -16, way: 0, sh: 6, long: 1.16, leg: 1.1, far: 1.35, L: [3.6, -.8, 5.8], R: [.2, 1.6, 0], la: [0, -6, 2], ra: [1.4, 2.4, 8.2] },
      { z: 6.6, up: 1.8, go: -18, way: 0, sh: -8, long: 1.12, leg: 1.1, far: 1.25, L: [3.8, -.8, 5.6], R: [.2, 1.6, 0], la: [-1, -6, 2.4], ra: [3, 1.6, 7] },
      { z: 5.2, up: 0, go: -14, way: 0, sh: -14, long: 1, leg: 1, far: 1.1, L: [3.4, -1, 4.2], R: [0, 1.6, 0], la: [-1, -5.4, 1.4], ra: [4, 1.4, 3.4] },
      { z: 5.8, up: .8, go: -8, way: 0, sh: -12, long: 1, leg: 1, far: 1, L: [2.6, -1.4, 2.6], R: [-.2, 1.6, 0], la: [-.4, -4.4, -.4], ra: [2.6, 2.6, -.8] },
      { z: 6, up: 0, go: -2, way: 0, sh: -10, long: 1, leg: 1, far: 1, L: [.8, -2, 0], R: [-.6, 2, 0], la: [.2, -1, -4.4], ra: [2.6, -1.6, -3.4] },
    ],
    // A man in his face: no room, no step. Ball by the ear, bent like a bow away from him, short arm round the side, free leg kicked out, left forearm up against him.
    J: [
      { z: 4.8, up: 0, go: 10, way: 0, sh: 80, long: 1, leg: 1, far: 1, L: [1, -2, 0], R: [-1, 2, 0], la: [2.6, .6, .6], ra: [.8, 1.6, 1], ball: "r" },
      { z: 4.4, up: 0, go: 22, way: 0, sh: 70, long: 1, leg: 1.1, far: 1, L: [1.6, -2.4, 0], R: [-1, 2.6, 0], la: [2.6, -2, 1.2], ra: [-.4, 3, 1.8], ball: "r" },
      { z: 4.8, up: .6, go: 34, way: 0, sh: 36, long: 1.1, leg: 1.2, far: 1.1, L: [1, -4.4, 1.6], R: [-1, 2, 0], la: [2.4, -3.2, 1.4], ra: [-.6, 5, 2.2], ball: "r" },
      { z: 5, up: 1.4, go: 42, way: 0, sh: 2, long: 1.18, leg: 1.3, far: 1.2, L: [.6, -6.4, 3.4], R: [-1, 1.6, 0], la: [2.2, -3.8, 1.6], ra: [3, 5.8, 1.6] },
      { z: 4.8, up: 1, go: 44, way: 0, sh: -16, long: 1.14, leg: 1.3, far: 1.1, L: [.6, -6.2, 3.8], R: [-1, 1.6, 0], la: [1.8, -4, 1.8], ra: [5, 2.8, -1.8] },
      { z: 3.8, up: 0, go: 34, way: 0, sh: -24, long: 1, leg: 1.1, far: 1, L: [.8, -4, 1], R: [-1.2, 2.4, 0], la: [1.2, -3.4, .6], ra: [4.4, 1.4, -2.8] },
      { z: 5, up: 0, go: 16, way: 0, sh: -18, long: 1, leg: 1, far: 1, L: [1, -2.4, 0], R: [-1, 2.4, .8], la: [1.6, -1.6, -1.6], ra: [3, 0, -3.4] },
      { z: 5.8, up: 0, go: 4, way: 0, sh: -12, long: 1, leg: 1, far: 1, L: [1, -2, 0], R: [-.8, 2, 0], la: [1.6, .4, -3.4], ra: [2.2, -1.4, -3.4] },
    ],
  };
  const OTR_SET = [1, 2, 5, 8, 9, 10, 11, 12];   // the same moments in the throw with his feet set
  const rot = ([f, s, z], a) => { const c = Math.cos(a * RAD), q = Math.sin(a * RAD); return [f * c - s * q, f * q + s * c, z]; };   // from a frame turned by `a` into this one
  // Side-on is judged on the screen, so his chest never points straight away from us in a throw. g: where he throws (left is negative).
  // Before the ball goes his chest stays in profile. As it goes he opens to the side he throws to: left for left, right for right. Hands keep their place.
  function aside(b, g, open, much) {
    const shut = Math.max(b.sh, Math.min(112, 74 - g)), side = g < -11 ? .2 * g - 12 : 34 - clamp(g, 0, 60) * .2, to = lerp(shut, b.sh + side, open), d = (to - b.sh) * much, c = Math.cos(d * RAD), q = Math.sin(d * RAD);
    // Straight ahead his step would hide behind him, so his feet are drawn a little aslant: front foot up and to the left.
    const turned = -26 * clamp(1 - Math.abs(g) / 34, 0, 1) * RAD; if (turned) for (const k of ["L", "R"]) { const [f, s, z] = b[k], C = Math.cos(turned), Q = Math.sin(turned); b[k] = [f * C - s * Q, s * C + f * Q, z]; }
    b.sh += d; if (open > 0) for (const k of ["ra", "la"]) { const [f, s, z] = b[k]; b[k] = [f * c + s * q, s * c - f * q, z]; }
  }
  const POSE = {
    run(b, n, m) {
      const k = m.k ?? 1; stride(b, n / 8, k); b.lean = m.lean ?? lerp(6, 13, k); b.tilt = m.tilt ?? 0;
      if (m.tilt) { b.z -= .4; b.L[1] -= m.tilt * .07; b.R[1] -= m.tilt * .07; }   // leaning into a turn, feet outside his body
      if (m.tw) b.sh += m.tw;      // running one way, chest turned back toward the ball
      if (m.carry) { tuck(b, m.carry); b.sh *= .6; }
      if (m.stiff) b[m.carry > 0 ? "la" : "ra"] = [4.6, -m.carry * 4, .4];
      if (m.two) { b.la = [3, 2, -2.6]; b.ra = [2.8, -1.4, -2.8]; b.ball = "r"; b.sh *= .5; }
      if (m.reach) { b.la = [3.2, .8, m.reach > 1 ? 4 : m.reach < 0 ? -4 : .4]; b.ra = [3.4, -.6, m.reach > 1 ? 4.2 : m.reach < 0 ? -4 : .6]; b.sh = 0; if (m.got) b.ball = "r"; }
      if (m.tuck) { b.la = [2.8, 2.4, m.tuck > 1 ? -2.8 : -1.4]; b.ra = [2.6, -1, m.tuck > 1 ? -3 : -1.6]; b.ball = "r"; b.nod = 1; }   // eyes follow the ball in
      if (m.sell) { b.la = [2.4, 2.4, -3.4]; b.ra = [2.4, -1.6, -3.6]; b.lean += 8; b.sh = 0; }   // arms folded over a ball he does not have
    },
    // Backwards: hips low, chest over the toes, short quick steps.
    pedal(b, n) { stride(b, n / 8, .3, { back: 1, low: .9, wide: 1.9 }); const a = 1.3 * Math.sin(n * Math.PI / 4); b.lean = 22; b.sh = b.hip = 0; b.la = [1.4 + a, -.2, -3.5]; b.ra = [1.4 - a, .2, -3.5]; },
    // Sideways: feet apart, never crossing, head level. m.d is the way he goes.
    shuffle(b, n, m) {
      const d = m.d || 1, one = (p) => { p = (p + 1) % 1; if (p < .6) return [lerp(1.6, -1.6, p / .6), 0]; const q = (p - .6) / .4; return [lerp(-1.6, 1.6, q * q * (3 - 2 * q)), 1.2 * Math.sin(Math.PI * q)]; };
      const lead = one(n / 8), last = one(n / 8 + .5), R = d > 0 ? lead : last, L = d > 0 ? last : lead;
      b.z = 5.4; b.lean = 15; b.L = [0, -3.1 + d * L[0], L[1]]; b.R = [0, 3.1 + d * R[0], R[1]]; b.la = [2.4, -.4, -3]; b.ra = [2.4, .4, -3];
      if (m.two) { put(b, { lean: 5, la: [3, 2.2, -1.6], ra: [2.6, -1, -1.4], ball: "r" }); }
      if (m.carry) tuck(b, m.carry);
    },
    // Slowing down: chest up, hips down, short steps landing in front of him.
    brake(b, n, m) { stride(b, n / 8, .1, { low: 1.1, wide: 2 }); b.L[0] += 1.5; b.R[0] += 1.5; b.lean = -5; b.sh = b.hip = 0; b.la = [2, -.5, -3.4]; b.ra = [2, .5, -3.4]; if (m.carry) tuck(b, m.carry); if (m.two) put(b, { la: [3, 2.2, -1.6], ra: [2.6, -1, -1.4], ball: "r" }); },
    // The step he cuts off: outside foot planted wide, hips low, body already going the other way. m.d: the way he is going.
    cut(b, n, m) {
      const d = m.d || 1, out = d > 0 ? "L" : "R", inn = d > 0 ? "R" : "L"; b.z = [4.9, 5.2][n]; b.lean = 12; b.tilt = d * [7, 13][n];
      b[out] = [[.6, -.6][n], -d * 4.3, 0]; b[inn] = [[-1.4, 1.2][n], d * 1, [1.4, 1.6][n]];
      b.la = [2.4, -.8, -2.8]; b.ra = [2.4, .8, -2.8]; b[d > 0 ? "la" : "ra"] = [3.2, d * .6, -1.8]; if (m.carry) tuck(b, m.carry); if (m.two) put(b, { la: [3, 2.2, -1.6], ra: [2.6, -1, -1.4], ball: "r" });
    },
    stand(b, n, m) { b.z = 6.4 - n * .25; b.L[1] = -2.2; b.R[1] = 2.2; if (m.hold) { b.la = [2.6, 2, -3.2]; b.ra = [2.4, -1.2, -3.4]; b.ball = "r"; } if (m.carry) tuck(b, m.carry); if (m.hips) { b.la = [.6, -1.6, -4.4]; b.ra = [.6, 1.6, -4.4]; b.nod = 1; } if (m.wait) { b.z -= .5; b.lean = 9; b.la = [2.6, .4, -2.8]; b.ra = [2.6, -.4, -2.8]; } },
    tired(b, n) { b.z = 5.9; b.lean = 34; b.L[1] = -2.4; b.R[1] = 2.4; b.la = [1.4, -.2, -5.2 + n * .3]; b.ra = [1.4, .2, -5.2 + n * .3]; },
    // Defenders before the snap and in zones: knees bent, hands loose, weight from foot to foot. m.s: one foot back, like a corner.
    ready(b, n, m) { const g = m.s ? 1.3 : .3; b.z = 5.4 - (n % 2) * .25; b.lean = 20; b.L = [g, -2.3, 0]; b.R = [-g, 2.3, n === 1 && m.s ? .5 : 0]; b.tilt = [0, 3, 0, -3][n % 4]; b.la = [2, -.1, -3.9]; b.ra = [2, .1, -3.9]; if (m.up) { b.la = [3, .4, -1.6]; b.ra = [3, -.4, -1.6]; b.lean = 14; } },
    // A lineman's stance: back flat, hips as high as his shoulders, one hand on the grass.
    three(b) { b.z = 6; b.lean = 80; b.L = [.8, -2.7, 0]; b.R = [-1.6, 2.7, 0]; b.la = [-1.4, -.4, -2.8]; b.ra = [1.4, -1, -6.4]; },
    // Receivers: staggered feet, weight on the front one, arms ready to go.
    split(b, n) { b.z = 5.5 - n * .2; b.lean = 24; b.L = [2.4, -1, 0]; b.R = [-3.2, 1, .4]; b.la = [.4, -.2, -4.6]; b.ra = [2.2, 0, -3.8]; },
    // The back next to the quarterback: hands on his thighs.
    back(b, n) { b.z = 5.4 - n * .15; b.lean = 26; b.L[1] = -2.3; b.R[1] = 2.3; b.la = [1.6, .2, -4.4]; b.ra = [1.6, -.2, -4.4]; },
    // Shotgun: hands out for the ball, then it is there.
    gun(b, n, m) { b.z = 5.8; b.lean = 12; b.L = [.4, -2.3, 0]; b.R = [-.4, 2.3, 0]; const c = n > 1 ? [[2.6, 2.2, -2.4], [2.4, -1.2, -2.4]] : [[3.8, 1.6, -2.6], [3.8, -1.6, -2.6]]; b.la = c[0]; b.ra = c[1]; if (n > 1) b.ball = "r"; b.z -= n === 1 ? .3 : 0; if (m.pt) { b.ra = [6, .6, .1]; b.la = [1.4, -.4, -4]; } },
    // Under center: knees bent, both hands low in front of him, then up to his chest with the ball.
    under(b, n) { b.z = 5 - (n === 1 ? .2 : 0); b.lean = 24; b.L = [.8, -2.5, 0]; b.R = [-1, 2.5, 0]; b.la = n > 1 ? [2.6, 2.2, -2.4] : [3.6, 1.8, -4.4]; b.ra = n > 1 ? [2.4, -1.2, -2.4] : [3.6, -1.8, -4.4]; if (n > 1) b.ball = "r"; },
    // The drop: crossing steps straight back, side-on, eyes downfield.
    drop(b, n) { put(b, THROW.set); const p = n / 8, a = foot(p, .45), c = foot(p + .5, .45); b.hip = 72; b.sh = 84; b.L = [.8, a[0] * 1.15 - .3, a[1]]; b.R = [-.4, c[0] * 1.15 + .3, c[1]]; b.z = 6 + .3 * Math.abs(Math.sin(2 * Math.PI * p)); },
    // In the pocket: small steps on the balls of his feet.
    set(b, n, m, yaw = 0) { put(b, THROW.set); aside(b, near(yaw), 0, 1); if (m.tight) { b.z = 5.2; b.lean = 14; b.sh = 100; b.la = [2.2, 1.8, -2.4]; b.ra = [2, -1.2, -2.4]; } b.z += [0, .35, 0, .35][n % 4]; if (n % 4 === 1) b.L[2] = .8; if (n % 4 === 3) b.R[2] = .8; },
    // Sliding around in the pocket: same as above from the belt up, feet step without crossing. m.d: the way he goes, from where he faces.
    slide(b, n, m) {
      POSE.set(b, 0, m); const one = (p) => { p = (p + 1) % 1; if (p < .6) return [lerp(1.6, -1.6, p / .6), 0]; const q = (p - .6) / .4; return [lerp(-1.6, 1.6, q * q * (3 - 2 * q)), 1 * Math.sin(Math.PI * q)]; };
      const a = (m.d - b.hip) * RAD, c = Math.cos(a), d = Math.sin(a), l = one(n / 8), r = one(n / 8 + .5); b.L = [b.L[0] + c * l[0], b.L[1] + d * l[0], l[1]]; b.R = [b.R[0] + c * r[0], b.R[1] + d * r[0], r[1]];
    },
    // Running with it and aiming: he leans far into the run, long steps, ball already up behind his ear, left arm out toward the man. m.d: the way he runs, from where he throws. m.up: arm all the way back.
    onrun(b, n, m, yaw = 0) {
      const back = Math.abs(m.d) > 118, d = back ? near(m.d + 180) : m.d; stride(b, n / 8, back ? .3 : .75, { back, low: back ? .7 : .2, wide: back ? 1.9 : 1.5 }); b.gait = 0;
      const go = back ? -14 : 21; b.hip = d; b.lean = go * Math.cos(d * RAD); b.tilt = go * Math.sin(d * RAD); b.sh = d > 40 ? Math.max(82, d) : back ? 80 : lerp(86, 60, clamp((20 - d) / 80, 0, 1)); b.spine = 1;
      b.la = m.up ? [5.2, -1.4, 1.4] : [3.4, .8, .4]; b.ra = m.up ? [-1.4, 3, 2.2] : [.8, 1.6, 1]; b.ball = "r";
    },
    // Pulling up after a run, as long as his feet are not set yet. n: 0 stamps down wide and leans back against it, 1 to 3 quick chops, each one closer under him, shoulders coming round to side-on, 4 up and still. m.d: the way he was running. m.up: aiming.
    stamp(b, n, m, yaw = 0) {
      yaw = near(yaw); const ax = Math.abs(m.d) < 30 ? -40 : Math.abs(m.d) > 150 ? 130 : m.d, u = [0, .3, .55, .8, 1][n], wide = [1, .78, .55, .5, 1][n], q = (ax - yaw) * RAD, go = [-24, -15, -9, -4, 0][n], S = base(); put(S, THROW.set);
      const lead = ax > 0 ? "R" : "L", a = rot([6 * wide, ax > 0 ? 1.4 : -1.4, 0], ax - yaw), c = rot([-4.6 * wide, ax > 0 ? -1.4 : 1.4, 0], ax - yaw), L = mix(lead === "L" ? a : c, rot(S.L, S.hip).map((v) => v * wide), u), R = mix(lead === "R" ? a : c, rot(S.R, S.hip).map((v) => v * wide), u);
      const up = [null, lead === "R" ? L : R, lead === "R" ? R : L, lead === "R" ? L : R, null][n]; if (up) up[2] = 1.8;
      b.z = [3.7, 4.6, 5, 5.3, 6.1][n]; b.hip = lerp(clamp(near(ax - yaw), -80, 80) * .7, S.hip, u); b.sh = lerp(clamp(near(ax - yaw), 30, 96), S.sh, Math.min(1, u * 1.3)); b.lean = 4 + go * Math.cos(q); b.tilt = go * Math.sin(q); b.spine = 1;
      b.la = m.up ? [5.2, -1.4, 1.2] : [3.4, .8, 0]; b.ra = m.up ? [-1.2, 2.8, 1.8] : mix([.8, 1.8, .4], S.ra, u); b.ball = "r"; b.L = rot(L, -b.hip); b.R = rot(R, -b.hip);
      if (n < 4) b.puff = [n === 0 ? lead : n === 2 ? lead : lead === "R" ? "L" : "R", n ? 0 : 1, n ? .4 : 1, ax > 0 ? 1 : -1];
    },
    // Throwing on the move. n runs over the eight steps of OTR in quarters, 0 to 28. m.k: which throw. m.a: 1 bullet, 2 lob. m.sd: the side he throws to. m.d: the way he bends. m.pin: the foot on the grass, m.px, m.py: how far he has come since it came down, so it stays there. m.run: running on afterwards.
    // m.q: how much of it is on the run, 1 to 8. Below 8 everything lies between this and the throw with his feet set, so a half stopped throw is half of each.
    move(b, n, m, yaw) {
      yaw = near(yaw);   // it comes in as 0 to 360, and left has to count as left below
      const A = OTR[m.k], i = Math.min(6, n >> 2), a = A[i], c = A[i + 1], u = (n - i * 4) / 4, side = { R: 78, U: 78, L: -78, K: -78 }[m.k], sd = m.sd || -1, ax = side ?? sd * Math.max(56, near(yaw) * sd), q8 = (m.q ?? 8) / 8;
      for (const k in a) b[k] = Array.isArray(a[k]) ? mix(a[k], c[k], u) : typeof a[k] === "number" ? lerp(a[k], c[k], u) : a[k];
      if (i === 4) b.up = lerp(a.up, c.up, u * u);   // falls faster and faster
      if (n > 12) b.ball = "";
      const mid = clamp(1 - Math.abs(n - 13) / 9, 0, 1);
      if (m.a === 1 && !/[RKJ]/.test(m.k)) { b.ra[2] -= 1.6 * mid; b.ra[1] += .8 * mid; }   // asked for a bullet where only a high ball is natural: a flatter arm
      if (m.a === 2 && /[RKJ]/.test(m.k)) b.ra[2] += 1.6 * mid;
      if (/[RK]/.test(m.k)) b.sh += Math.max(0, -yaw) * .9 * clamp(Math.min(n - 9, 21 - n) / 3, 0, 1);   // throwing left, the arm stays out to the side a moment longer, or his own head would hide it
      if (m.k === "J" && m.d > 0) { const l = b.L, r = b.R; b.L = [r[0], -r[1], r[2]]; b.R = [l[0], -l[1], l[2]]; }   // the leg on the free side kicks out
      const la = m.k === "J" ? m.d * 90 : ax, q = (la - yaw) * RAD;
      b.hip = side ? clamp(near(ax - yaw), -105, 105) * b.way : m.k === "J" ? 0 : ax - yaw + lerp(60, 0, clamp(n / 10, 0, 1));
      let l = rot(b.L, m.k === "J" ? 0 : ax - yaw), r = rot(b.R, m.k === "J" ? 0 : ax - yaw);
      b.lean += b.go * Math.cos(q) - 4; b.tilt = b.go * Math.sin(q); b.spine = 1; b.ring = n > 5 && n < 24;
      if (m.st && n < 5) { const w = 1 - n / 5; b.z -= 1.4 * w; b.lean -= b.go * w * Math.cos(q); b.tilt -= b.go * w * 1.6 * Math.sin(q); l = l.map((v, i) => i < 2 ? v * (1 + w) : v * (1 - w)); r = r.map((v, i) => i < 2 ? v * (1 + w) : v * (1 - w)); }   // he had just stamped down to stop: he throws out of that wide stance
      if (q8 < 1) {   // part of the way back to the throw with his feet set
        const o = OTR_SET[i], s = base(); POSE.throw(s, Math.round(lerp(o, OTR_SET[i + 1], u)), { k: 1, ...(m.a === 1 ? { bul: 1 } : {}) }, yaw); const L = rot(s.L, s.hip), R = rot(s.R, s.hip);
        l = mix(L, l, q8); r = mix(R, r, q8); b.la = mix(s.la, b.la, q8); b.ra = mix(s.ra, b.ra, q8); b.up *= q8;
        for (const k of ["z", "lean", "tilt", "hip", "sh", "roll", "up", "long", "leg", "far"]) b[k] = lerp(s[k] ?? (/long|leg|far/.test(k) ? 1 : 0), b[k] ?? 0, q8);
      }
      if (m.run != null && n > 21) { const w = {}; stride(w, m.run / 8, .45); const g = near((m.go ?? ax) - yaw); b.hip = clamp(g, -100, 100); l = rot(w.L, g); r = rot(w.R, g); b.z = w.z - .5; b.leg = 1; }
      const w = yaw * RAD, on = (p) => [p[0] - m.px * Math.sin(w) - m.py * Math.cos(w), p[1] - m.px * Math.cos(w) + m.py * Math.sin(w), p[2]];   // the planted foot stays where it came down
      if (m.pin === "L") l = on(l); if (m.pin === "R") r = on(r);
      b.L = rot(l, -b.hip); b.R = rot(r, -b.hip);
      if (m.puff) b.puff = [...m.puff, (side ?? (sd > 0 ? 90 : -90)) > 0 ? 1 : -1];
      if (n > 9 && n < 16 && q8 > .3 && !m.bare) b.trail = [Math.max(8, 2 * n - 20), Math.min(n, 12)];   // where his hand came from: a faint streak
    },
    // Throwing: n runs over load, stride, whip, release, follow, done, with halves in between. m.run: his legs keep running.
    throw(b, n, m, yaw = 0) {
      const S = ["set", "load", "stride", "whip", "release", "follow", "done"], i = Math.min(5, n >> 1), a = THROW[S[i]], c = THROW[S[i + 1]], u = (n - i * 2) / 2, big = m.k ?? 1;
      for (const k in a) b[k] = Array.isArray(a[k]) ? mix(a[k], c[k] ?? a[k], u) : typeof a[k] === "number" ? lerp(a[k], c[k] ?? a[k], u) : a[k];
      if (n > 6) b.ball = "";
      if (m.run == null) aside(b, near(yaw), clamp((n - 3) / 4, 0, 1), n > 8 ? clamp((12 - n) / 4, 0, 1) : 1);
      // The higher he throws it, the higher his front shoulder. A bullet stays level and finishes low.
      if (n > 1 && n < 9) b.roll = m.bul ? 0 : m.lob ? 14 : 4 + 12 * big;
      if (m.lob) { b.lean -= n > 3 && n < 10 ? 6 : 2; if (n > 6) b.ra[2] += .8; }
      if (m.bul && n > 7) { b.lean += 5; b.ra[2] -= .6; }
      // Somebody in his face: short step, falling away, all arm.
      if (m.hur) { b.L[0] *= .5; if (n > 2) { b.lean = b.lean * .4 - 8; b.tilt = m.hur * (n > 8 ? 8 : 17); } if (n > 3 && n < 9) { b.L[2] = 2.4; b.ra[1] += 1.6; b.ra[2] -= 1.2; } if (n > 7) b.R = [-1.4, 2, 0]; }
      if (m.k != null) { b.L = [b.L[0] * lerp(.7, 1, big), b.L[1] * lerp(.8, 1, big), b.L[2]]; if (n > 6) b.R[2] *= big; }
      if (m.run != null) { const r = {}; stride(r, m.run / 8, .5); b.L = r.L; b.R = r.R; b.z = r.z; b.hip = m.d; b.lean = 8; }   // legs keep running, chest turns to the target
    },
    // The hop that gathers him before a long throw.
    // Dip, both feet off the grass and together, down again with the weight sunk on the back leg.
    gather(b, n, m, yaw = 0) {
      put(b, THROW[n < 3 ? "set" : "load"]); b.sh = 92;
      if (n === 0) { b.z = 4.9; b.lean = 9; } if (n === 1) { b.L = [1, -2, .5]; b.R = [.2, 1.6, .2]; b.up = 1.5; } if (n === 2) { b.L = [1.8, -1.9, .9]; b.R = [.4, 1.4, .3]; b.up = 2.1; b.z = 5.6; }
      if (n === 3) { b.z = 4.5; b.lean = -3; b.L = [2.4, -2.8, .9]; b.R = [-1, 2.8, 0]; }
      aside(b, near(yaw), 0, 1);
    },
    // Pass blocking: hips down, back straight, head back. m.o: his outside foot (1 right), which kicks back first; the other slides after it. m.h: hands 0 ready, 1 punch, 2 locked on.
    pass(b, n, m) {
      const o = m.o || 1, A = o > 0 ? "R" : "L", B = o > 0 ? "L" : "R", h = m.h ?? 0; b.z = 5.1; b.lean = [9, 15, 12][h];
      b[A] = [[-.6, -1.6, -1.6, -.9][n], o * [2.8, 3.6, 3.9, 3.2][n], n === 1 ? .7 : 0]; b[B] = [[1, 1.4, 1.6, .9][n], -o * [2.8, 2.4, 2.4, 2.8][n], n === 3 ? .5 : 0];
      if (h > 1) { b.tilt = [0, 4, 0, -4][n]; b.z -= n % 2 * .2; }
      const f = [2.8, 5.4, 4.6][h], u = [-1.2, .2, -.1][h]; b.la = [f, 1, u]; b.ra = [f, -1, u];
    },
    // Driving into a man: leaning, legs behind him, short steps.
    drive(b, n, m) { stride(b, n / 8, .3, { wide: 2.3, low: .9 }); b.L[0] = b.L[0] * .75 - 1.2; b.R[0] = b.R[0] * .75 - 1.2; b.lean = m.lean ?? 34; b.la = [4.6, .8, .5]; b.ra = [4.6, -.8, .5]; b.sh = b.hip = 0; },
    // Rusher's moves. Over the top: punch, arm up and over his shoulder, through.
    swim(b, n) { stride(b, n / 5, .4, { wide: 2.1, low: .6 }); b.lean = [22, 14, 18, 22][n]; b.la = [[4.4, .6, 0], [4.2, 2.2, -1], [2.4, 1.4, -2.6], [.6, 0, -3.8]][n]; b.ra = [[3, .4, -.4], [1.4, 1, 5.2], [4.8, -1, 2.4], [4, -2.2, -2]][n]; b.sh = [10, 26, -14, -30][n]; b.hip = 0; },
    // Under it: he dips a shoulder and the arm scoops up from below.
    rip(b, n) { stride(b, n / 5, .5, { wide: 2, low: [.6, 1.5, 1.4, .8][n] }); b.lean = [22, 32, 30, 24][n]; b.tilt = [0, 9, 9, 4][n]; b.la = [[4.2, 1.4, -.6], [3, 2, -1.6], [1.6, .6, -3.2], [1.4, 0, -3.6]][n]; b.ra = [[2, .4, -3], [.4, .8, -5], [4, -1, -2.6], [4.4, -1.8, 1.6]][n]; b.sh = [8, 16, -14, -26][n]; b.hip = 0; },
    // Hands to the ball. m.hi 1 over his head, 0 at his chest, -1 low. n: getting ready, stretched, caught, pulled in. m.one: one hand.
    grab(b, n, m) {
      const hi = m.hi ?? 0, up = [0, m.up ?? 0, m.up ?? 0, 0][n]; b.z = 6 - (hi < 0 ? 1.8 : 0) - (n === 0 && m.up ? .9 : 0); b.lean = hi < 0 ? 34 : up ? 0 : 6; b.up = up; b.L[1] = -2.2; b.R[1] = 2.2;
      const far = hi > 0 ? [[2.4, .8, 4.6], [2.4, -.8, 4.6]] : hi < 0 ? [[3.2, 1, -5.4], [3.2, -1, -5.4]] : [[4.4, 1.2, .2], [4.4, -1.2, .2]], near = [[2.6, 2.2, -2.4], [2.4, -1.2, -2.6]], w = [.45, 1, .8, 0][n];
      b.la = mix(near[0], far[0], w); b.ra = mix(near[1], far[1], w); if (m.got || n > 1 && !m.no) b.ball = "r"; if (n === 3) b.nod = 1;
      if (m.one && n < 3) { b.la = [-.6, -.6, -3.8]; b.tilt = 9; b.ra = [[2, .4, -2], [1.6, 1.8, 5.8], [2, 1.2, 4]][n]; }
      if (up && n % 3) { b.L = [-1.6, -1.6, 1]; b.R = [1, 1.6, .5]; }
    },
    // A defender's arm at the ball. m.how: "swat" goes up and hammers it down, "rip" hooks through his hands from behind and yanks.
    swat(b, n, m) {
      const up = [0, 5, 4, 0][n] * (m.how === "rip" ? 0 : 1); b.up = up; b.z = [5, 6, 6, 5.2][n]; b.L[1] = -2.2; b.R[1] = 2.2; b.lean = [12, 4, 20, 18][n]; b.la = [2, -.4, -2.6];
      if (m.how === "rip") { stride(b, .1 + n * .15, .4, { low: .4 }); b.lean = [16, 22, 14, 12][n]; b.la = [3.4, .6, -.6]; b.ra = [[3.4, .8, 2], [6, -.6, .6], [1.4, 1.4, -3.4], [1.4, .6, -3.8]][n]; b.sh = [8, -20, 26, 10][n]; b.hip = 0; }
      else { b.ra = [[-1.6, 1, -2], [1.2, .8, 6], [5.4, -.4, -.4], [3.4, -1, -3.4]][n]; b.sh = [14, 0, -18, -14][n]; if (up) { b.L = [-1.8, -1.6, 1.2]; b.R = [.6, 1.6, .4]; } }
    },
    // Shoulder first into a catch.
    hit(b, n) { stride(b, .05 + n * .2, .6, { wide: 2, low: [1.4, .9, .9][n] }); b.lean = [30, 40, 30][n]; b.la = [3.4, 1.4, -1.6]; b.ra = [[3, -1.4, -1.8], [4.4, -1, -.6], [4, -1, -1.4]][n]; b.sh = [-20, -34, -20][n]; b.hip = 0; },
    // Sideline catch: up on his toes, leaning out over the line, feet dragging behind.
    toe(b, n) { b.z = [6.2, 6.4, 5.4, 4.6][n]; b.lean = [16, 30, 40, 44][n]; b.L = [[1, -1.4, 0], [-2.6, -1.2, .2], [-4, -1.2, .2], [-4.4, -1.4, .2]][n]; b.R = [[-1.4, 1.4, 0], [-3.6, 1.2, .5], [-5, 1.2, .4], [-5.4, 1.4, .4]][n]; const g = n < 2; b.la = g ? [4.6, 1, 3] : [2.8, 2.2, -2.2]; b.ra = g ? [4.8, -1, 3.2] : [2.6, -1.2, -2.4]; if (n) b.ball = "r"; },
    // Leaving his feet: takes off, flat out, lands on his chest, slides. m.one: one arm. m.got: the ball is his.
    dive(b, n, m) {
      b.z = [5, 3.6, 1.5, 1.3][n]; b.up = [.8, 2, 0, 0][n]; b.lean = [58, 80, 87, 88][n]; b.L = [[-3.4, -1.6, 1.4], [-6, -1.4, 5.2], [-6.2, -1.6, 1], [-6.4, -1.7, .2]][n]; b.R = [[-4.4, 1.6, .2], [-6, 1.4, 4.4], [-6.4, 1.6, .5], [-6.4, 1.7, .2]][n];
      const far = [[4.6, .8, .6], [5.8, .8, .4], [5.6, 1, -.4], [4.6, 1.6, -.6]][n]; b.la = m.one ? [-1, -.8, -1] : far; b.ra = [far[0], -far[1], far[2]];
      if (m.legs) { b.la = [far[0], 2, -1.4]; b.ra = [far[0], -2, -1.4]; }   // arms around his legs
      if (m.got) { b.ball = "r"; if (n > 2) { b.la = [2, 2.4, -.6]; b.ra = [2, -1.4, -.6]; } }
    },
    // Full-stretch swat: he pushes off one leg, the arm winds up, reaches past the receiver, slaps through the ball, and he lands on his chest and slides.
    lay(b, n) {
      b.z = [4.6, 4.4, 4, 2.8, 1.3][n]; b.up = [0, 1.8, 2.6, 1.2, 0][n]; b.lean = [38, 64, 80, 86, 88][n]; b.tilt = [0, 8, 14, 8, 0][n];
      b.L = [[-1.2, -1.6, 0], [-4.6, -1.5, 1.6], [-6, -1.4, 4.6], [-6.4, -1.6, 2.6], [-6.4, -1.8, .3]][n]; b.R = [[-3.6, 1.8, 1.4], [-5.6, 1.8, 3.4], [-6.2, 2, 6], [-6.4, 1.9, 3.4], [-6.4, 1.8, .2]][n];
      b.far = 1.6; b.ra = [[-1.4, 1.6, 1.6], [.4, 2.4, 5.4], [9.4, .8, 1.6], [9, -1.6, -1.6], [7, -3.4, -.8]][n]; b.la = [[1.4, -1.6, -2.4], [-.6, -2.4, -1.4], [-2.2, -2.6, .4], [.6, -2.6, -1.2], [2.6, -2.2, -.8]][n];
    },
    // On the ground.
    down(b, n, m) { b.z = 1.3; b.lean = 88; b.L = [[-6, -1.8, .2], [-5, -2.2, .2]][n]; b.R = [[-6.2, 1.6, .2], [-6.2, 1.4, .2]][n]; b.la = [[3, -1.4, -.8], [2.4, -1.6, -.8]][n]; b.ra = m.carry || m.hold ? [1.6, -1.6, -.4] : [3.2, 1.2, -.8]; if (m.carry || m.hold) b.ball = "tr"; },
    // Going down with the ball: hit, knees fold while his chest keeps going, hand reaching for the grass.
    crumple(b, n, m) {
      b.z = [5.5, 4.4, 3, 2][n]; b.lean = [26, 42, 62, 78][n]; b.L = [[2.6, -1.8, 0], [1, -1.8, 0], [-1.6, -1.8, .2], [-4.4, -1.8, .3]][n]; b.R = [[-2, 1.8, .8], [-2.6, 1.8, .2], [-3.6, 1.8, .2], [-5, 1.7, .3]][n];
      b.la = [[2.4, -1.4, -2.4], [3.4, -1.4, -3], [4.2, -1.2, -3.4], [4.2, -1.4, -2.2]][n]; b.ra = [1.8, -.8, -2.6]; b.tilt = m.tilt ?? 0;
      if (m.back) { b.lean = [2, -14, -34, -60][n]; b.L = [[2, -1.8, .4], [3, -1.8, .6], [4, -1.8, .8], [5, -1.8, .8]][n]; b.R = [[1, 1.8, 0], [2.4, 1.8, .2], [3.6, 1.8, .4], [5, 1.7, .4]][n]; }   // driven over backward
      if (m.carry) b.ball = "tr"; if (m.both) { b.la = [2.4, 1.8, -2.4]; b.ball = "tr"; }
    },
    // The quarterback gives himself up: feet first, one leg out, the other folded, leaning back on one hand, ball tight.
    feetfirst(b, n) { b.z = [4.6, 2.9, 1.5, 1.4][n]; b.lean = [-10, -26, -42, -36][n]; b.L = [[3, -1.6, .6], [5, -1.5, 1], [6, -1.5, .6], [6, -1.5, .2]][n]; b.R = [[.4, 1.8, 0], [2, 2, .2], [2.8, 2.2, .2], [2.8, 2.2, .1]][n]; tuck(b, 1); b.la = [[1, -2, -3], [-.6, -2.4, -3.4], [-1.6, -2, -3.8], [-1.6, -2, -4]][n]; },
    // Wrapping him up: short chop steps, arms around his thighs, head across, legs still driving, then sliding down him.
    wrap(b, n) { stride(b, .1 + n * .3, .3, { wide: 2.2, low: [.9, 1.5, 2.4, 3.2][n] }); b.lean = [24, 40, 56, 72][n]; b.la = [4.6, [-1.6, .8, 1.8, 1.8][n], [-1.4, -1.6, -1.8, -1.4][n]]; b.ra = [4.6, [1.6, -.8, -1.8, -1.8][n], [-1.4, -1.6, -1.8, -1.4][n]]; b.sh = b.hip = 0; if (n > 1) { b.L[0] -= 1.6 * (n - 1); b.R[0] -= 1.6 * (n - 1); } },
    // Getting up: hands under him, one knee through, up with his back still bent.
    rise(b, n, m) {
      b.z = [2.4, 3.2, 4.4, 5.6][n]; b.lean = [76, 60, 42, 22][n]; b.L = [[-3, -1.8, .2], [1.8, -1.9, 0], [1.4, -1.9, 0], [.6, -2, 0]][n]; b.R = [[-4, 1.8, .2], [-3.6, 1.8, .2], [-2.6, 1.9, 0], [-.6, 2, 0]][n];
      b.la = [[1.6, -1, -4], [2, -.8, -5], [1.6, -.2, -4.6], [1.2, -.4, -5]][n]; b.ra = [[1.6, 1, -4], [2, .8, -5.4], [1.8, .4, -4.2], [1.2, .4, -5]][n]; if (m.carry) tuck(b, m.carry);
    },
    // Handoff. The body frame points at the runner. Ball reached out with both hands, ridden with him, hands come away empty, then he hides them on his hip.
    give(b, n) {
      b.z = 5.6; b.lean = 14; b.L = [1.6, -2.2, 0]; b.R = [-1, 2, 0];
      b.la = [[3, 1.2, -2.6], [5, .6, -2.6], [4.4, .8, -2.8], [1.4, 2.4, -4]][n]; b.ra = [[3, -1, -2.8], [5.2, -.4, -2.8], [2.6, 0, -3.4], [.8, .4, -4.6]][n]; if (n < 2) b.ball = "r"; if (n === 3) { b.sh = -22; b.lean = 18; }
    },
    // Play action: the ball goes into his belly, rides along with him, and comes back out to the far hip. It never leaves the quarterback's hands.
    // m.d: the side the camera sees, so the ball is on that side.
    fake(b, n, m) {
      b.z = [5.6, 5.4, 5.4, 5.6][n]; b.lean = [12, 17, 14, 8][n]; b.L = [1.6, -2.2, 0]; b.R = [-1, 2, 0]; b.ball = "r";
      b.la = [[3.2, 1.4, -2.4], [4.8, 1, -2.6], [4.2, .6, -3], [2.4, 2.6, -3]][n]; b.ra = [[3.2, -1, -2.6], [5, -.4, -2.8], [3.4, 1, -3.2], [2, .6, -3.4]][n]; if (n > 1) b.sh = [0, 0, 14, 30][n];
      if (m.d < 0) { const y = ([a, c, d]) => [a, -c, d], a = b.la, l = b.L; b.la = y(b.ra); b.ra = y(a); b.L = y(b.R); b.R = y(l); b.sh *= -1; b.ball = "l"; }
    },
    // The runner's pocket for the ball: elbow nearest the quarterback up, other arm low. m.d: the side the ball comes from. Then both arms clamp down.
    take(b, n, m) { const d = m.d || 1, hi = d > 0 ? "ra" : "la", lo = d > 0 ? "la" : "ra"; stride(b, m.f / 8, .4); b.lean = 15; b[hi] = n ? [2.8, -d * 2, -2.4] : [3.4, -d * 2.4, -.3]; b[lo] = n ? [2.8, d * 1.6, -3.2] : [3, d * 1.6, -4]; b.sh = 0; if (n) { if (n < 2) b.ball = "r"; b.lean = 20; b.nod = 1; } },
    point(b, n) { b.ra = n === 0 ? b.ra : n === 1 || n === 3 ? [.6, 1.4, 5.8] : [6.2, .4, .2]; b.L[1] = -2.2; b.R[1] = 2.2; },
    cheer(b, n) { b.up = n * 2; b.la = [.4, -1.6, 5.8]; b.ra = [.4, 1.6, 5.8]; if (n) { b.L[2] = .6; b.R[2] = 1.2; } },
    // "No catch": arms crossing low and wide.
    wave(b, n) { b.z = 5.9; b.L[1] = -2.4; b.R[1] = 2.4; b.la = n ? [2.6, 3, -3.4] : [.8, -5.4, -2.2]; b.ra = n ? [2.8, -3, -3.6] : [.8, 5.4, -2.2]; },
  };

  for (const add of more) add(POSE, { stride, foot, tuck, put, lerp, mix, clamp });

  // yaw: which way his body faces. eyes: which way he looks (his head follows as far as a neck goes).
  function raster(pose, n, yaw, eyes, o, m = {}) {
    const g = new Array(W * HT).fill(""), b = base(); POSE[pose](b, n, m, yaw); if (m.away) away(b, m.away, m.carry);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && c !== "." && x >= 0 && x < W && y >= 0 && y < HT) g[y * W + x] = c; };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const art = (rows, x, y, flip) => rows.forEach((r, j) => [...r].forEach((c, i) => px(flip ? x + r.length - 1 - i : x + i, y + j, c)));
    const turn = (f, s, a) => { const c = Math.cos(a * RAD), q = Math.sin(a * RAD); return [f * q + s * c, f * c - s * q]; };   // to screen right, and away from the camera
    // The camera looks down on the grass, so feet show more of their stride than shoulders do.
    const at = (p) => [CX + p[0], FOOT - p[2] - p[1] * lerp(.6, DEEP, clamp(p[2] / 5, 0, 1))];
    const line = (p, q, c, w) => { const a = at(p), z = at(q), k = Math.max(1, Math.ceil(Math.max(Math.abs(z[0] - a[0]), Math.abs(z[1] - a[1])))); for (let i = 0; i <= k; i++) box(Math.round(lerp(a[0], z[0], i / k) - w / 2 + .01), Math.round(lerp(a[1], z[1], i / k)), w, 1, c); };
    // Two bones: where the knee or elbow goes, bending toward `hint`.
    const bend = (a, z, l1, l2, hint) => {
      let d = z.map((v, i) => v - a[i]), len = Math.hypot(...d) || .01; const most = l1 + l2 - .05; if (len > most) { z = a.map((v, i) => v + d[i] * most / len); d = d.map((v) => v * most / len); len = most; }
      const e = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - e * e)), t = d.map((v) => v / len), dot = hint[0] * t[0] + hint[1] * t[1] + hint[2] * t[2];
      let k = hint.map((v, i) => v - dot * t[i]); const kl = Math.hypot(...k) || 1; k = k.map((v) => v / kl);
      return [a.map((v, i) => v + t[i] * e + k[i] * h), z];
    };
    const hipA = yaw + b.hip, shA = yaw + b.sh, z = b.z + b.up, parts = [];
    const lean = turn(Math.sin(b.lean * RAD), 0, yaw), side = turn(0, Math.sin(b.tilt * RAD), yaw), long = 6.6 * (b.long ?? 1), tall = long * Math.cos(b.lean * RAD) * Math.cos(b.tilt * RAD);
    const hips = [0, 0, z], chest = [(lean[0] + side[0]) * long, (lean[1] + side[1]) * long, z + tall];
    // A thrower's lean is toward the target, not the way his chest points.
    const roll = Math.sin((b.tilt + (b.roll ?? 0)) * RAD), flat = Math.abs(b.lean) > 54;
    const joint = (c, s, a, dz = 0) => { const q = turn(0, s, a); return [c[0] + q[0], c[1] + q[1], c[2] + dz]; };
    for (const [ft, s] of [[b.L, o.big > 1 ? -2.5 : -1.9], [b.R, o.big > 1 ? 2.5 : 1.9]]) {
      const a = joint(hips, s, hipA, -.3), q = turn(ft[0], ft[1], hipA), aim = turn(1, 0, hipA + (s < 0 ? -12 : 12)), [knee, end] = bend(a, [q[0], q[1], ft[2] + b.up], THIGH * (b.leg ?? 1), SHIN * (b.leg ?? 1), [aim[0], aim[1], .15]);
      parts.push({ y: (a[1] + end[1]) / 2, leg: 1, a, knee, end, toe: aim });
    }
    for (const [hd, s] of [[b.la, -1], [b.ra, 1]]) {
      const a = joint(chest, s * (o.big > 1 ? 5 : 4), shA, -.6 - s * 3.6 * roll), q = turn(hd[0], hd[1], shA), out = turn(-1, s * .15, shA), [el, end] = bend(a, [a[0] + q[0], a[1] + q[1], a[2] + hd[2]], UPPER * ((s > 0 ? b.far : b.farL) ?? 1), FORE * ((s > 0 ? b.far : b.farL) ?? 1), hd[2] > 1.5 ? [...turn(-.5, s * .9, shA), -.1] : [out[0], out[1], -.3]);
      parts.push({ y: (el[1] + end[1]) / 2, a, el, end, s, in: o.back && !flat && hd[0] > 1 && Math.cos(shA * RAD) > .45 && Math.abs(end[0] - chest[0]) < 2.8 });   // in: his hands are in front of him and we see his back
    }
    const [l, r, la, ra] = parts, mid = (hips[1] + chest[1]) / 2, face = Math.cos(shA * RAD), wide = Math.abs(face);
    const leg = (p, dark) => {
      line(p.a, p.knee, dark ? "p" : "P", 3); line(p.knee, p.end, dark ? "c" : "C", 2);
      const e = at(p.end), tx = p.toe[0]; box(Math.round(e[0] - 1.5 + (tx > .5 ? .5 : tx < -.5 ? -.5 : 0)), Math.round(e[1]), Math.abs(tx) > .5 ? 4 : 3, 1, "B");
    };
    const arm = (p, dark) => { line(p.a, p.el, dark ? "j" : "J", 2); line(p.el, p.end, dark ? "k" : "K", 2); };
    // The ball: in his hand, or tucked under an arm.
    const hold = b.ball && o.ball !== false ? b.ball : "", spot = hold === "tl" || hold === "l" ? la.end : ra.end, bally = hold && (hold[0] === "t" || spot[2] < chest[2] - .4);
    const ball = () => { const e = at(spot); if (b.spine) { art([".FFF.", "FLLLF", "FFFFf", ".fff."], Math.round(e[0] - 2), Math.round(e[1] - 2)); return; } if (hold[0] === "t") { art([".FFF", "FLLF", ".fff"], Math.round(e[0] - 2), Math.round(e[1] - 1)); return; } art(spot[2] > chest[2] + 1 ? [".FF.", "FLLF", ".ff."] : [".F.", "FLF", "FLF", ".f."], Math.round(e[0] - 1), Math.round(e[1] - (spot[2] > chest[2] + 1 ? 2.4 : 2))); };
    const torso = () => {
      if (flat) return slab();
      const a = at(hips), c = at(chest), long = Math.max(1, Math.round(a[1] - c[1])), top = Math.round(c[1]), end = top + long, hw = lerp(2.6, 4, Math.abs(Math.cos(hipA * RAD))) + (o.big > 1 ? 1.5 : 0), sw = lerp(3, 5, wide) + (o.big > 1 ? 1.6 : o.big ? .5 : 0), rows = long;
      for (let y = top; y <= end; y++) { const u = (y - top) / rows, w = lerp(sw, hw, Math.min(1, u * 1.6)), x = lerp(c[0], a[0], u), x0 = Math.round(x - w), x1 = Math.round(x + w) - 1; for (let i = x0; i <= x1; i++) px(i, y, y === end ? "P" : i === x1 && x1 - x0 > 3 ? "j" : "J"); }
      // The name on his back or chest, only when it faces us. The swing of his shoulders does not count, or it would blink with every step.
      if (Math.abs(Math.cos((yaw + (b.gait ? m.tw || 0 : b.sh)) * RAD)) > .8 && rows >= 5) { const s = String(o.num || "").toUpperCase().slice(0, 2), w = s.length * 4 - 1, x = Math.round(lerp(c[0], a[0], .45) - w / 2 + .01), y = end - 4; [...s].forEach((ch, i) => (sp.FONT[ch] || "").split("").forEach((row, j) => { for (let k = 0; k < 3; k++) if (+row & (4 >> k)) px(x + i * 4 + k, y + j, "N"); })); }
    };
    // A body lying down or diving is drawn along its length.
    const slab = () => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, c = mix(hips, chest, u), w = turn(0, 1, lerp(hipA, shA, u)), n = lerp(2, 3.6, Math.min(1, u * 1.5)) + (o.big > 1 ? 1.1 : 0);
        for (let t = -n; t <= n; t += .5) { const q = at([c[0] + w[0] * t, c[1] + w[1] * t, c[2]]); box(q[0] - .5, q[1] - 1, 1, 3, u < .2 ? "P" : "J"); if (t === -n && u >= .2) px(q[0] - .5, q[1] + 1, "j"); }
      }
    };
    const under = flat && !b.view && chest[1] > hips[1] + 4.6;   // facing away and bent over: his helmet is behind his back
    let hat = null;
    const head = () => {
      let d = ((eyes - shA) % 360 + 540) % 360 - 180; d = clamp(d, -98, 98); const a = ((Math.round((shA + d) / 45) % 8) + 8) % 8, v = b.view ?? ["b", "bs", "s", "fs", "f", "fs", "s", "bs"][a], flip = a > 4, c = at(chest), f = turn(lerp(.2, 1.2, Math.min(1, Math.max(0, b.lean) / 30)), 0, yaw);
      let x = c[0] + f[0] - 3.4, y = c[1] - 5 + (b.lean > 26 ? 1 : 0) + b.nod;
      if (flat) { const z = at(hips), dx = c[0] - z[0], dy = c[1] - z[1], l = Math.hypot(dx, dy) || 1; const far = under ? .4 : 3; x = c[0] + dx / l * far - 3.4; y = c[1] + dy / l * far - 3.6; }
      if (b.spine) { const z = at(hips), dx = c[0] - z[0], dy = c[1] - z[1], l = Math.hypot(dx, dy) || 1; x = c[0] + dx / l * 4.4 - 3.4; y = c[1] + dy / l * 3.4 - 2; }   // a thrower in the air: his head goes where his spine points
      x = Math.round(x); y = Math.round(y); art(HEAD[v], x, y, flip); hat = [x, y, flip];
    };
    if (m.only) {   // just his near arm: it is drawn once more over the man he holds (tackles.mjs)
      arm(la.y < ra.y ? la : ra, 0); const e = g.map((c, i) => c ? "" : (i % W && g[i - 1]) || (i % W < W - 1 && g[i + 1]) || g[i - W] || g[i + W] ? "o" : ""); return g.map((c, i) => c || e[i]);
    }
    const legs = [l, r].sort((p, q) => q.y - p.y); leg(legs[0], 1);
    const hid = (p) => p.in && !(hold && p === (hold === "tl" || hold === "l" ? la : ra)) && p.end[2] < chest[2]; const behind = [la, ra].filter((p) => p.y > mid + .5 || hid(p)).sort((p, q) => q.y - p.y), front = [la, ra].filter((p) => !behind.includes(p)).sort((p, q) => q.y - p.y), hand = hold === "tl" || hold === "l" ? la : ra;
    leg(legs[1], 0);
    const lifted = (p) => p.end[2] > chest[2] + (p.y < mid - 1 && !flat ? .2 : 1.5);
    for (const p of behind) { arm(p, 1); if (hold && p === hand) ball(); }
    if (under) head();
    torso();
    for (const p of front) if (!lifted(p)) { if (hold && p === hand && hold[0] === "t") { ball(); arm(p, 0); } else { arm(p, 0); if (hold && p === hand) ball(); } }
    if (!under) head();
    for (const p of front) if (lifted(p)) { arm(p, 0); if (hold && p === hand) ball(); }
    if (hold && behind.includes(hand) && lifted(hand)) ball();
    if (o.hat && hat) art(HATS, hat[0] + (hat[2] ? -1 : 0), hat[1] - 2, hat[2]);
    if (o.star && hat) art(STAR, hat[0] + 1, hat[1] - (o.hat ? 5 : 3), 0);
    const edge = g.map((c, i) => c ? "" : (i % W && g[i - 1]) || (i % W < W - 1 && g[i + 1]) || g[i - W] || g[i + W] ? "o" : ""), h = at(ra.end), t = at(chest);
    const out = g.map((c, i) => c || edge[i]);
    // In a throw on the move his outline is twice as thick, so he stands out from the men in the same white shirts around him.
    if (b.ring) { const one = out.slice(); for (let i = 0; i < out.length; i++) if (!one[i] && ((i % W && one[i - 1]) || (i % W < W - 1 && one[i + 1]) || one[i - W] || one[i + W])) out[i] = "O"; }
    const free = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < HT && !out[y * W + x]) out[y * W + x] = c; };
    // Blades of grass fly up where a foot stamps down or pushes off: [foot, how long ago in steps, how big, the way he goes].
    if (b.puff) { const [ft, age, size, d] = b.puff, e = (ft === "L" ? l : r).end, z = at([e[0], e[1], 0]); for (let i = 0; i < Math.round(9 * size); i++) { const a = (i * .618) % 1, x = -d * (1 + a * (4 + 3 * age)) + (i % 3 - 1) * 1.2, y = -(1 + (i * .37 % 1) * 5 * size) * Math.sin(Math.PI * Math.min(1, .3 + .22 * age)); free(z[0] + x, z[1] + y, "D"); if (size > .6 && i % 2) free(z[0] + x + 1, z[1] + y, "D"); } }
    // The arm comes through faster than the eye: a faint streak from where the hand was.
    if (b.trail) { let was = null; for (let k = b.trail[0]; k <= b.trail[1]; k++) { const e = raster(pose, k, yaw, eyes, o, { ...m, bare: 1, puff: null }).hand, p = [e[0] + CX, e[1] + FOOT]; if (was) { const c = Math.ceil(Math.max(Math.abs(p[0] - was[0]), Math.abs(p[1] - was[1]), 1)); for (let i = 0; i <= c; i++) { const x = lerp(was[0], p[0], i / c), y = lerp(was[1], p[1], i / c); free(x, y, "T"); free(x, y + 1, "T"); if (k > 10) free(x, y - 1, "T"); } } was = p; } }
    out.hand = [h[0] - CX, h[1] - FOOT]; out.top = t[1] - 6 - FOOT; return out;
  }
  return { raster, POSE, kit: { lerp, mix, clamp, stride, tuck, put } };   // other files add their poses to the table
}

// Pasted into the game: decides which pose each player is in, which way he faces and where he looks. $names are the game's own.
/* eslint-disable */
export function bodyHelpers() {
const __bdAng = (dx, dy) => Math.atan2(dx, dy) * 180 / Math.PI, __bdDiff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
const __bdNear = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), __bdLim = (v, a, b) => Math.min(b, Math.max(a, v));
// When the ball leaves and lands.
function __bdBall(P, T) {
  const G = $game, ev = G.ev; if (!ev || ev.kind === "sack" || ev.run || G.qbDown) return null;
  const t0 = P.sl?.t0 ?? G.thr?.t0 ?? ev.at ?? ev.tRel, t1 = P.sl?.t1 ?? G.thr?.t1 ?? G.tA; return t0 == null || T < t0 ? null : { t0, t1: t1 ?? t0 + 1, to: ev.to };
}
// Where the quarterback is throwing, or thinking of throwing.
function __bdAim(P, T, s) {
  const G = $game, q = P.qb.p, b = __bdBall(P, T);
  if (b?.to) return { at: b.to, sure: 1 };
  if (G.phase === "replay" && G.ev?.to && G.ev.kind !== "sack" && T > (P.sl?.t0 ?? G.thr?.t0 ?? 1e9) - .6) return { at: G.ev.to, sure: 1 };
  const wind = P.hitch ?? P.slWait; if (wind) { const to = wind.to ?? P.recs[wind.i]?.p; if (to) return { at: to, sure: 1 }; }
  if (P.lk && P.lk.w > .25) return { at: [P.lk.x, q[1] + 14], sure: 1 };
  if (G.aim != null && P.recs[G.aim]) return { at: P.recs[G.aim].p, sure: 1 };
  // Nobody picked yet: eyes go from one receiver to the next, about half a second each, starting at the safeties.
  if (T < .5) return { at: [q[0], q[1] + 20] };
  const list = P.recs.filter((r) => !r.blk).sort((x, y) => (x.ord ?? 9) - (y.ord ?? 9)), r = list[Math.floor((T - .5) / .55) % (list.length || 1)]; return { at: r ? r.p : [q[0], q[1] + 20] };
}
// The spot a player is looking at, or null for straight ahead.
function __bdEyes(e, P, s, T, wall, pre, over) {
  const G = $game, q = P.qb.p, b = __bdBall(P, T), car = over ? G.car : null, air = b && !over ? G.bp ?? b.to : null, rem = b ? b.t1 - T : 0;
  if (e.k === "qb") {
    if (e === G.car || P.tk?.t != null && T >= P.tk.t) return null;
    if (pre) { const u = (wall * .28 + .1) % 1; return u < .14 ? [q[0] - 20, 14] : u < .28 ? [q[0] + 20, 14] : null; }
    if (over || (b && T > b.t0 + .3)) return (car?.p ?? G.ev?.to) || null;
    return __bdAim(P, T, s).at;
  }
  if (pre) return e.side === "def" ? q : e.k === "rec" ? [26.65, -1] : null;
  const mine = typeof __eyOn === "function" && P.ru && !P.ru.done && T > .2 ? __eyOn(e, P, T) : null; if (mine) return mine.p;
  if (over) return e === car ? null : car ? car.p : G.bp ?? null;
  if (e.k === "ol") return null;
  if (e.lab === "DL") return air ? (T > b.t0 + .25 ? air : q) : q;
  const move = typeof __wrEyes === "function" && !air ? __wrEyes(e, P, T) : undefined; if (move !== undefined) return move;   // a head fake, or a beaten man (routes.mjs)
  if (e.k === "rec" || e.k === "rb") {
    if (air) { const me = G.ev?.kind === "check" ? e.k === "rb" : P.recs[G.ev?.ri] === e; return T > b.t0 + (me ? .12 : .35) && (!me || rem < (s.v > 6.5 ? .8 : 1.6)) ? air : null; }
    // Eyes come around last: he gets out of his break first. On a deep route he runs a while before he looks.
    const o = e.k === "rb" ? (P.pa ? __paTm(P).out - .05 : .5) : (e.depth >= 16 ? Math.max(1.3, e.o ?? 0) : e.o ?? .6) + .15; return e.blk || T < o ? null : q;
  }
  const m = e.role?.m ? P.recs.find((r) => r.id === e.role.m) : P.rbc === e ? P.rb : null;
  if (air) {
    // Next to his man he turns for the ball late. Beaten, he never looks back: he plays the hands.
    if (m) return P.recs[G.ev?.ri] === m || G.ev?.kind === "check" && m === P.rb ? (rem < .55 && __bdNear(e.p, m.p) < 1.7 ? air : m.p) : T > b.t0 + .4 ? air : m.p;
    return T > b.t0 + .15 ? air : q;
  }
  return m && T > .35 ? m.p : q;
}
// From the moment the throw counts. If his arm was already back it just whips; if not, it goes back quickly first, and the ball stays in his hand for that.
const __bdWhip = [[.035, 6], [.065, 7], [.13, 8], [.2, 9], [.36, 10], [.5, 11]], __bdFull = [[.02, 3], [.04, 4], [.06, 5], [.085, 6], [.115, 7], [.17, 8], [.24, 9], [.39, 10], [.53, 11]];
const __bdThrown = (x, back) => { for (const [t, n] of back ? __bdWhip : __bdFull) if (x < t) return n; return 12; };
const __bdLeave = () => $game.P?.pkS ? __orGo : __rbSeen.get($game.P?.qb)?.back ? .035 : .085;
const __bdSoft = new Set(["run", "stand", "ready", "drive", "brake", "shuffle", "pedal", "swim", "rip", "pass", "cut"]);
// Yards covered in one full cycle of the feet, so a planted foot does not slide.
const __bdLoop = { pedal: 1.74, shuffle: .96, slide: .96, brake: 2.1, drive: 1.95, pass: 1.1, take: 2.6, throw: 3, onrun: 3.1 };
// Legs turn over slower than real ones (`calm`) and never faster than `most` full strides a second: at this size true speed is a blur.
const __bdLegs = { calm: .6, most: 1.25 };
function __bdStep(s, d) { const n = s.now?.p, k = s.now?.m?.k ?? 1, all = d / (n === "run" ? (5.8 + 1.6 * k) * .18 / (.5 - .18 * k) : __bdLoop[n] ?? 3); return Math.min(all * __bdLegs.calm, d / (s.v || 1) * __bdLegs.most) * 8; }
// Lying down he is drawn across the screen a little, never straight up or down it: that way you can see a man and not a lump.
// The passer opens toward one side of his body and never past `most` degrees, so he does not flip when the back is right behind him.
function __bdOpen(a, side, most) { return Math.max(-115, Math.min(most, side * (__bdDiff(a, side * 90) + side * 90))) * side; }
function __bdLie(s, a) { const d = __bdDiff(a, 0), t = Math.abs(d); s.lie ??= d === 0 || t > 179 ? (s.id % 2 ? 1 : -1) : Math.sign(d); return s.lie * (t < 40 ? 40 : t > 140 ? 140 : t); }
// Nearest man on the other side: [him, yards].
function __bdFoe(e, P, only) { let who = null, d = 99; for (const o of e.side === "def" ? P.ents : P.defs) { if (o.side === e.side || only && !only(o)) continue; const g = __bdNear(o.p, e.p); if (g < d) { d = g; who = o; } } return [who, d]; }
// Throwing on the move: which step, and which foot is on the grass. x: seconds since the throw counts, below 0 while he gathers. k: P.pkS, written down when he lets go (dragthrow.mjs).
// The arm comes through fast. The release and the time in the air after it are held: the ball is on its way and he is still up there with his arm out. land: when he comes down.
const __orPin = { R: [["R", 3, 7], ["L", 19, 22]], U: [["R", 3, 7], ["L", 19, 22]], L: [["L", 3, 7], ["L", 19, 22]], K: [["L", 4, 22]], B: [["R", 1, 8], ["R", 19, 24]], F: [["R", 2, 5], ["L", 8, 22]], A: [["R", 0, 5], ["R", 20, 24]], O: [["R", 1, 10], ["R", 19, 21]], J: [["R", 1, 9]] };
const __orLand = { R: .37, U: .42, L: .43, K: .34, B: .34, F: .32, A: .43, O: .36, J: .3 }, __orGo = .045;   // __orGo: seconds from the moment the throw counts until the ball is out of his hand
function __orAt(k, x) {
  const w = Math.max(.03, k.w), z = __orLand[k.k], P = [[-w, w < .09 ? 2 : 0], [-Math.max(.035, w * .55), 4], [-Math.min(.03, w * .3), 5.5], [0, 8], [__orGo, 12], [.13, 13.4], [.21, 16], [z - .07, 17], [z, 20], [z + .07, 21], [z + .16, 24]];
  let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return __bdLim(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]), 0, 24);
}
function __thStep(k, x, e, s, step) {
  const z = __orLand[k.k]; let n = Math.round(__orAt(k, x)); if (s.orT?.of !== k || x < s.orT.x) s.orT = { of: k, x };
  if (n >= 24) { if (s.v > 1.1 && x < 1.6) s.orT.x1 = x; const y = x - Math.max(z + .3, s.orT.x1 ?? 0); n = y > 0 ? 24 + Math.min(4, Math.round(y / .05)) : 24; }
  const m = { k: k.k, a: k.a, d: k.d, sd: k.sd, q: k.q ?? 8, ...(k.stop ? { st: 1 } : {}) }, pin = __orPin[k.k].find((p) => n >= p[1] && n <= p[2])?.[0];
  if (pin) { if (s.pin?.of !== k || s.pin.foot !== pin || x < s.pin.x || n > 18 && s.pin.n < 18) s.pin = { of: k, foot: pin, x, n, p: [e.p[0], e.p[1]] }; m.pin = pin; m.px = Math.round(__bdLim((e.p[0] - s.pin.p[0]) / __rbCfg.size, -7, 7)); m.py = Math.round(__bdLim((e.p[1] - s.pin.p[1]) / __rbCfg.size, -7, 7)); }
  // Grass flies where he pushes off and where he comes down.
  const off = x + Math.min(.05, k.w * .4), down = x - z, big = (k.q ?? 8) / 8; for (const [t, foot] of [[off, k.k === "L" || k.k === "K" ? "L" : "R"], [down, /[BOAJ]/.test(k.k) ? "R" : "L"]]) if (t >= 0 && t < .16 && big > .2) m.puff = [foot, Math.floor(t / .04), Math.round(big * 4) / 4];
  if (n > 21 && n < 27 && s.v > 1.1) { m.run = step; m.go = Math.round(__bdAng(s.vx, s.vy) / 30) * 30; }   // he cannot stop: a few steps more
  return [n, m];
}
// Everything about how he is drawn: pose, frame, facing, eyes.
function __bdPlay(e, P, s, T, wall, pose, n, hold, ball, pre, over) {
  const G = $game, keeps = e.k === "qb" && P.ru?.who === e && T >= P.ru.mesh && !["pre", "intro", "motion"].includes(G.phase), qb = e.k === "qb" && !keeps, def = e.side === "def", dl = e.lab === "DL", ol = e.k === "ol", dt = __bdLim(wall - (s.bw ?? wall), 0, .05), b = __bdBall(P, T), q = P.qb.p, side = P.ru ? T - (P.ru.mesh ?? 0) : null, under = P.sn?.bf === "u" || P.sn?.bf === "i";
  s.bw = wall; const later = over; if (P.ru && over && !P.ru.done) over = false;   // a run is still being played
  // Speeding up, slowing down and turning.
  const go = s.v > .9 ? __bdAng(s.vx, s.vy) : s.go ?? (def ? 180 : 0), w = 1 - Math.exp(-dt / .07);
  if (dt > 0) { const a = (s.v - (s.pv ?? s.v)) / dt, t = __bdDiff(go, s.go ?? go) / dt * s.v / 57.3; s.acc = (s.acc ?? 0) + (__bdLim(a, -25, 25) - (s.acc ?? 0)) * w; s.lat = (s.lat ?? 0) + (__bdLim(t, -40, 40) - (s.lat ?? 0)) * w; }
  s.pv = s.v; s.go = go;
  const look = __bdEyes(e, P, s, T, wall, pre, over || later && side > .15), toQb = __bdAng(q[0] - e.p[0], q[1] - e.p[1]), at = (p) => __bdAng(p[0] - e.p[0], p[1] - e.p[1]), step = Math.floor(s.bp ?? 0) % 8;
  let p = null, f = 0, m = {}, face = null, quick = 560, exact = 0;
  const aimed = () => { const a = __bdAim(P, T, s), g = __bdLim(__bdAng(a.at[0] - q[0], Math.max(2, a.at[1] - q[1])), -78, 78); return a.sure ? g : g * .45; };

  // ---- on his feet: standing, sideways, backwards, running, braking or cutting. `to`: where he would rather face.
  const feet = (to, still) => {
    const d = to == null ? 0 : __bdDiff(go, to), a = Math.abs(d), was = s.bm ?? "still", age = wall - (s.bmT ?? -9), keep = (x) => was === x ? 1 : 0;
    let want = "run";
    if (s.v < (keep("still") ? .9 : .5)) want = "still";
    else if (to != null && s.v < 5.4 + .5 * keep("pedal") && a > 118 - 14 * keep("pedal")) want = "pedal";
    else if (to != null && s.v < 3.3 + (def && (s.acc < -5 || (keep("pedal") || keep("shuffle")) && wall - (s.opT ?? 0) < .45) ? 2.8 : .7 * keep("shuffle")) && a > 48 - 14 * keep("shuffle")) want = "shuffle";
    else if (s.v > 1 && s.v < 6.5 && s.acc < -13 + 5 * keep("brake") && !over && !dl) want = def && to != null && a > 70 ? (a > 110 ? "pedal" : "shuffle") : "brake";   // slowing down with the ball behind him he sinks and opens up to it, no turn away first
    if (s.v > 2.6 && Math.abs(s.lat) > 15 && age > .1 && wall - (s.cutT ?? -9) > .55 && (want === "run" || want === "brake")) { want = "cut"; s.cutT = wall; s.cutD = s.lat > 0 ? 1 : -1; }
    // Every way of moving is held for a moment, so his legs never flicker between two.
    if (was === "cut" && age < .17 && want !== "still") want = "cut"; else if (want !== was && want !== "cut" && age < (want === "still" || was === "still" ? .1 : .16)) want = was;
    if (want !== was) { if (def && (want === "pedal" || want === "shuffle" && was !== "pedal")) s.opT = wall; s.bm = want; s.bmT = wall; }   // opT: since when he is open to the ball; coming out of it he does not turn away again
    f = step;
    if (want === "still") { still(); return; }
    p = want; face = go; m = {};
    if (want === "pedal") face = go + 180 + __bdLim(__bdDiff(to ?? go, go + 180), def ? -55 : -25, def ? 55 : 25);
    else if (want === "shuffle") { face = to ?? go; m = { d: d > 0 ? 1 : -1 }; }
    else if (want === "cut") { m = { d: s.cutD }; f = wall - s.cutT < .085 ? 0 : 1; }
    else if (want === "run") {
      const k = Math.round(__bdLim((s.v - 2) / 6, 0, 1) * 3) / 3, l = 8 + 5 * k + 1.6 * (s.acc ?? 0) + (dl && T < .5 && !over ? 12 : 0), t = (s.lat ?? 0) * 1.1;
      if (s.ln == null || Math.abs(l - s.ln) > 4.5) s.ln = Math.round(__bdLim(l, 2, 38) / 6) * 6;
      if (s.tl == null || Math.abs(t - s.tl) > 6) s.tl = Math.round(__bdLim(t, -16, 16) / 8) * 8;
      m = { k, lean: s.ln, tilt: s.tl };
      // Legs one way, chest half turned back toward the ball.
      if (to != null && !over && a > 50 && s.v < 7.4) m.tw = Math.round(__bdLim(__bdDiff(to, go) * .5, -50, 50) / 25) * 25;
    }
  };
  // Defenders face the quarterback until they have to run with somebody; receivers face him while they wait for the ball.
  let watch = def && !dl && !over && (!G.ev || P.ru && side < .3 || s.v < 3) ? P.ru && side > .15 && G.car ? at(G.car.p) : toQb : !def && !qb && !over && look === q && s.v < (s.bm === "still" ? 1.6 : 2.4) ? toQb : null;
  const idle = () => {
    p = "stand"; f = Math.floor(wall * 1.1 + s.id) % 2;
    if (over && (!def || s.rest || ball)) { face = s.yaw ?? go; const x = s.rest ? wall - s.rest : 0; if (ball) return; if (P.recs[G.ev?.ri] === e && G.ev?.kind === "pbu" && x > .4 && x < 2.6) { m = { hips: 1 }; f = 0; } else if (x > 1.3 && s.id % 4 === 1) p = "tired"; }
    else if (dl && !over && T < .45) { if (T < .1) { p = "three"; face = 180; } else { p = "drive"; f = Math.floor(wall * 4 + s.id) % 8; m = { lean: 40 }; face = watch ?? toQb; } }   // comes up low, not straight to standing
    else if (def) { p = "ready"; f = Math.floor(wall * 1.6 + s.id * 1.3) % 4; face = over && look ? at(look) : watch ?? toQb; m = e.lab === "LB" ? {} : { s: 1 }; }
    else if (T < .3 && !ol && !qb) { p = e.k === "rb" ? "back" : "split"; face = 0; }   // the ball is only just moving
    else if (watch != null) { m = { wait: 1 }; face = toQb; }
    else face = ol ? 0 : s.yaw ?? go;
  };
  // In man he turns his chest to his receiver, not to the ball, until he knows somebody is running with it (eyes.mjs).
  const mine = watch != null && !pre && T > .35 && typeof __eyOn === "function" ? __eyOn(e, P, T, 1) : null; if (mine) { const d = __bdNear(mine.p, e.p); watch = d > (s.near ? 1.1 : .8) ? at(mine.p) : null; s.near = watch == null; }
  const move = () => { feet(watch, idle); if (def && P.ru && typeof __eyTurn === "function" && __eyTurn(e, P, T)) quick = 330; };
  const lying = (way) => { p = "down"; f = s.id % 2; face = __bdLie(s, way ?? s.yaw ?? go); quick = 420; if (ball) m = { carry: 1 }; };

  // ---- which pose
  if (dl && pose === "run" && !over && !pre && !b && __bdFoe(e, P, (o) => o.k === "ol")[1] < (s.eng ? 2.2 : 1.5)) pose = "block";
  if (pose !== "fall") s.fallW = null;
  const dv = G.ev?.dv; if (pose === "jump" && dv && T < dv.t && (P.recs[G.ev.ri] === e ? dv.rec : G.ev.pm === e && dv.def)) pose = "run";   // about to dive or reach in: he runs into it, no jump first
  // Tackles, finished blocks, deep catches and life after the play are in hits.mjs. When it has something for him, the rest is skipped.
  // A move with the ball, or the man it beat (carry.mjs), goes first, until somebody brings the runner down.
  const ca = typeof __caLook === "function" && !pre && !__hiHas(P, e, T) ? __caLook(e, P, s, __hiClock(s, T, wall), wall, go, step, at, __bdLie, ball) : null, seen = ca?.eyes ?? null;
  const hi = !ca && typeof __hiPlay === "function" ? __hiPlay(e, P, s, T, wall, pose, ball, pre, go, step) : null;
  if (hi) { p = hi.p; f = hi.f; m = hi.m ?? {}; face = hi.face; quick = hi.quick ?? 900; exact = hi.exact ?? 0; s.downW = s.lie = null; s.low = s.over = 0; }
  else if (pose === "dive") {   // a tackle: more often than not he wraps up instead of leaving his feet
    const t1 = e.whiff ? e.whiff.t1 : e.pl?.t1 ?? T, now = e.whiff ? __hiClock(s, T, wall) : T, x = now - t1, c = G.car?.p; face = c && c !== e.p && __bdNear(c, e.p) > .3 ? s.hitA = at(c) : s.hitA ?? go;
    if (!e.whiff && e.pl && (s.id * 3 + (P.sn?.seed || 0)) % 5 < 3) { if (x < .4) { p = "wrap"; f = x < -.08 ? 0 : x < .08 ? 1 : x < .24 ? 2 : 3; if (f > 2) face = __bdLie(s, face); } else lying(face); }
    else if (e.whiff && now > e.whiff.up - .5) { p = "rise"; f = Math.min(3, Math.floor((now - e.whiff.up + .5) / .125)); face = s.yaw; }
    else if (x > .5) lying(face); else { p = "dive"; f = x < -.1 ? 0 : x < .04 ? 1 : x < .2 ? 2 : 3; face = __bdLie(s, face); m = { legs: 1 }; }
    quick = 900;
  } else if (def && G.qbDown && !P.ru && !__hiNow(P)?.by && (s.sacker ??= __bdFoe(P.qb, P)[0] === e)) {   // the man who got the quarterback goes down with him
    const x = T - (G.tA ?? T); if (x < .42) { p = "wrap"; f = x < .06 ? 0 : x < .16 ? 1 : x < .28 ? 2 : 3; face = s.hitA ??= __bdNear(q, e.p) > .2 ? toQb : 180; if (f > 2) face = __bdLie(s, face); } else lying(s.hitA ?? 180);
    quick = 900;
  } else if (pose === "fall" && P.ru?.slide && P.ru.who === e) {
    s.fallW ??= T - P.ru.done.t > 1.5 ? wall - 9 : wall; p = "feetfirst"; f = Math.min(3, Math.floor((wall - s.fallW) / .11)); const a = __bdLie(s, s.yaw ?? go); face = (Math.sign(a) || 1) * Math.max(75, Math.abs(a)); quick = 500;   // turned a little, so you see his legs
  } else if (pose === "fall") {
    const sack = qb, start = sack ? G.tA ?? T : G.car?.run?.t1 ?? T; if (s.fallW == null) { s.fallW = T - start > 1.5 ? wall - 9 : wall; const [who, d] = __bdFoe(e, P); s.fallB = who && d < 2.5 && Math.abs(__bdDiff(at(who.p), s.yaw ?? go)) < 60 && (sack || s.v < 3) ? 1 : 0; }
    const x = wall - s.fallW;
    if (x < .5) { p = "crumple"; f = Math.min(3, Math.floor(x / .125)); face = f > 2 ? __bdLie(s, s.yaw ?? go) : s.yaw ?? go; quick = f > 2 ? 420 : 60; if (s.fallB) m.back = 1; if (ball) m[qb ? "both" : "carry"] = 1; }
    else { if (s.fallB && !s.over) { s.over = 1; s.lie = null; s.yaw = (s.yaw ?? go) + 180; exact = 1; } lying(); }
  } else if (pose === "lay") { p = "lay"; f = n; face = s.layA ??= __bdNear(G.ev?.to ?? e.p, e.p) > .5 ? at(G.ev.to) : go; quick = 900; if (n === 4 && T - (G.ev?.dv?.t ?? T) > .8) lying(); }
  else if (pose === "layout" || pose === "tip") { p = "dive"; f = n; face = __bdLie(s, s.v > 2 || !G.ev?.to ? go : at(G.ev.to)); quick = 700; m = { ...(pose === "tip" ? { one: 1 } : {}), ...(hold || ball ? { got: 1 } : {}) }; if (n === 3 && T - (G.ev?.dv?.t ?? T) > .8) lying(); }
  else if (pose === "scoop") { p = "grab"; f = n; m = { hi: -1, ...(ball ? { got: 1 } : hold ? {} : { no: 1 }) }; face = look && s.v < 3 ? at(look) : s.v > 3 ? go : toQb; }
  else if (pose === "toe") { p = "toe"; f = n; face = e.p[0] < 26.65 ? -90 : 90; }
  else if (pose === "onehand") { p = "grab"; f = [0, 1, 1, 2, 3][n]; m = { hi: 1, one: 1, up: [0, 3, 4, 2, 0][n], ...(ball ? { got: 1 } : hold ? {} : { no: 1 }) }; face = s.v > 3 ? go : look ? at(look) : toQb; }
  else if (pose === "swat" || pose === "rip") { p = "swat"; f = n; m = { how: pose }; const r = P.recs[G.ev?.ri]; face = s.hitA ??= pose === "rip" && r ? at(r.p) : G.ev?.to && __bdNear(G.ev.to, e.p) > .4 ? at(G.ev.to) : go; }
  else if (pose === "hit") { p = "hit"; f = n; const r = P.recs[G.ev?.ri]; face = s.hitA ??= r ? at(r.p) : go; quick = 900; }
  else if (qb && P.ru && !P.ru.qbr) {   // a handoff: turns to the runner, reaches the ball out, rides him, then sells the fake
    const c = P.ru.keep ? P.rb.p : P.ru.who.p;
    if (T < .1) { p = under ? "under" : "gun"; f = T < .05 ? 1 : 2; face = 0; }
    else if (P.ru.who === e && !P.ru.keep) { p = P.ru.id === "sneak" ? "gun" : "drop"; f = p === "gun" ? 2 : Math.floor((T - .1) * 9) % 8; face = 0; }
    else if (side < -.2 && s.v > 1.4) { feet(null, idle); m = { ...m, two: 1 }; }
    else if (P.ru.toss && side > -.6 && side < .5) { const x = T - P.ru.toss; p = "give"; f = x < -.06 ? 0 : x < 0 ? 1 : 2; face = s.give = x < 0 ? at(c) : s.give ?? at(c); quick = 700; }
    else if (side < .14) { p = "give"; f = side < -.17 ? 0 : side < .03 ? 1 : 2; face = side < .03 ? s.give = __bdOpen(at(c), under ? P.ru.s : Math.sign(c[0] - q[0]) || 1, under ? 150 : 115) : s.give ?? 0; quick = 700; }
    else if (side < .2 || s.v < 1) { if (side < .7) { p = "give"; f = 3; face = s.yaw ?? 0; } else feet(null, () => { p = "stand"; f = 0; face = G.car ? at(G.car.p) : s.yaw ?? 0; quick = 200; }); }
    else { feet(null, idle); if (p === "run" && side < .9) m.sell = 1; }
  } else if (qb && P.scro && T > .12 && !P.hitch) { const l = P.scro.k.mesh - T; p = "give"; f = l > .3 ? 0 : 1; face = __bdOpen(at(P.rb.p), Math.sign(P.rb.p[0] - q[0]) || 1, 115); quick = 700;   // run or pass: the ball is in the back's belly until he decides
  } else if (qb) {
    const again = G.phase === "replay" && G.ev?.kind !== "sack" && G.ev?.to ? P.sl?.t0 ?? G.thr?.t0 ?? null : null;
    const [who, near] = __bdFoe(e, P); s.legs = s.v > (s.legs ? 1.3 : 2.1);   // still running while he throws
    const moved = P.pkS && (P.hitch || b || again != null && T > again - P.pkS.w) ? P.pkS : null;   // throwing on the move
    // Pulling up: how much of the reload is left (k.u in pocket.mjs), in the replay worked out from when he stopped.
    if (P.pkMove && !b && s.v > 3.6) { s.onT = T; s.onD = Math.round(__bdAng(s.vx, s.vy) / 45) * 45; } const live = G.phase === "live", still = live ? Math.hypot(P.pkMove?.vx ?? 0, P.pkMove?.vy ?? 0) < 2.8 : s.v < 2.8;
    const left = !P.pkMove || b || P.hitch || s.onT == null || !still || T < s.onT ? 0 : live ? P.pkMove.u : 1 - (T - s.onT + .13) / __pk.settle, stamp = left > .02 || s.onT != null && T >= s.onT && s.stT != null && T - s.stT < .07 && T >= s.stT && still && !b && !P.hitch; if (left > .02) s.stT = T;
    if (pre) { const u = (wall * .28 + .1) % 1; p = under ? "under" : "gun"; f = Math.floor(wall * 1.4) % 2; face = 0; s.back = 0; if (u > .4 && u < .55 && G.phase === "pre") m = { pt: 1 }; }
    else if (moved && (!b || T < b.t1 + .25 || T - b.t0 < 1)) {
      p = "move"; [f, m] = __thStep(moved, b ? T - b.t0 : P.hitch ? T - P.hitch.t0 - (P.hitch.w ?? moved.w) : T - again, e, s, step); face = s.tAim = __bdLim(moved.f, -38, 46); quick = 1300;
      if (f > 3 && f < 24) { exact = 1; s.yaw = face; }   // the gather brings him round; from there he does not turn any more
    } else if (P.tk?.t != null && T >= P.tk.t) {   // tucked: a quick move, then he runs with it in one arm (tuck.mjs)
      const x = T - P.tk.t; s.qbRun = s.back = 0; s.legs = false; feet(null, () => { p = "stand"; f = 0; face = s.yaw ?? 0; }); delete m.tw; m.carry = P.tk.side; if (x < .32) { m.away = x < .09 ? 1 : x < .19 ? 2 : 3; if (p === "brake") p = "run"; quick = 700; }
    } else if (b) {
      const x = T - b.t0; face = s.tAim = aimed(); quick = 900; if (x < .05) s.hur = near < 2 && who?.lab !== "CB" ? (who.p[0] > q[0] ? -1 : 1) : 0;
      if (T < b.t1 + .25 || x < 1) {
        p = "throw"; f = __bdThrown(x, s.back); m = { k: Math.round(__bdLim(__bdNear(b.to ?? q, q) / 26, .2, 1) * 3) / 3 }; if (P.sl ? P.sl.sl?.bullet : G.ev?.tc === "bullet") m.bul = 1; else if (G.ev?.tc === "lob") m.lob = 1;
        if (s.hur) m.hur = s.hur; if (s.legs) { m.run = step; m.d = Math.round(__bdDiff(go, face) / 30) * 30; }
      } else { p = "stand"; f = 0; }
    } else if (pose === "stand" && !hold) { p = "stand"; f = 0; face = s.yaw ?? 0; }
    else if (P.pa && T >= .09 && T < (P.pa.boot ? __paTm(P).pull + .16 : __paTm(P).ready)) {   // play action: turns to the back, ball in his belly, out again, then sets and looks up
      const c = __paTm(P), x = T - c.pull; quick = 760;
      if (under && T < c.mesh - .17) { feet(null, idle); m = { ...m, two: 1 }; quick = 900; }   // away from the center with his back to the line, as on a run
      else if (x < .16) { p = "fake"; m = { d: P.pa.d }; f = T < c.mesh - .08 ? 0 : x < -.03 ? 1 : x < .06 ? 2 : 3; face = x < -.06 ? s.give = __bdOpen(at(P.rb.p), P.pa.d, under ? 150 : 115) : s.give ?? 0; }
      else { p = "drop"; f = Math.floor((x - .16) / (c.ready - c.pull - .16) * (under ? 14 : 8)) % 8; face = 0; }
    }
    else if (P.hitch && T >= P.hitch.t0) {
      const x = P.hitch, u = __bdLim((T - x.t0) / Math.max(.01, x.w ?? .01), 0, .999), cocked = P.slCock != null, hop = x.w > .13 ? .45 : 0; face = aimed(); quick = 500; if (s.hw !== x) { s.hw = x; s.hopOk = s.v < 2; }
      if (u < hop && s.hopOk) { p = "gather"; f = Math.floor(u / hop * 4); } else { p = "throw"; f = Math.min(6, (hop || cocked ? 2 : 0) + Math.floor(__bdLim((u - hop) / (1 - hop), 0, 1) * (hop || cocked ? 5 : 7))); m = { k: 1, ...(P.slB || x.type === "bullet" ? { bul: 1 } : x.type === "lob" && !x.sl ? { lob: 1 } : {}) }; }
      if (s.legs && p === "throw") { m.run = step; m.d = Math.round(__bdDiff(go, face) / 30) * 30; }
    } else if (again != null && T > again - .36 && !(G.ev?.ran && P.pkS)) { p = "throw"; f = Math.min(5, Math.floor((T - again + .36) / .06)); m = { k: 1 }; face = aimed(); quick = 700; if (s.legs) { m.run = step; m.d = Math.round(__bdDiff(go, face) / 30) * 30; } }   // replay: the whole wind-up
    else if (T < .09) { p = under ? "under" : "gun"; f = T < .05 ? 1 : 2; face = 0; }
    else if (P.drop && T < P.drop[2] && P.bfStop == null && !P.pkMove) { p = "drop"; f = Math.floor((T - .09) * Math.min(1.7, P.drop[0] / 2 / P.drop[2]) * 8) % 8; face = 0; quick = 900; }
    else if (!P.drop && T < .47 && !(P.pkMove && T > .3)) { p = "drop"; f = Math.min(7, Math.floor((T - .09) / .38 * 8)); face = 0; quick = 900; }
    else if (stamp) { p = "stamp"; f = left > .7 ? 0 : left > .5 ? 1 : left > .32 ? 2 : left > .12 ? 3 : 4; m = { d: s.onD, ...(typeof __slActive === "function" && live && __slActive() && __slGood(P) || P.slCock != null && T >= P.slCock ? { up: 1 } : {}) }; face = aimed(); quick = 800; }
    else if (P.pkMove && s.legs && (P.slCock != null && T >= P.slCock || typeof __slActive === "function" && G.phase === "live" && __slActive() && __slGood(P))) { p = "onrun"; f = step; face = aimed(); quick = 420; m = { d: Math.round(__bdDiff(go, face) / 30) * 30, ...(P.slCock != null && T >= P.slCock ? { up: 1 } : {}) }; }   // running and aiming
    else if (P.slCock != null && T >= P.slCock) { p = "throw"; f = Math.min(2, Math.floor((T - P.slCock) / .08)); m = { k: 1 }; face = aimed(); quick = 420; if (s.legs) { m.run = step; m.d = Math.round(__bdDiff(go, face) / 30) * 30; } }
    else if (typeof __slActive === "function" && G.phase === "live" && __slActive() && __slGood(P)) { p = "throw"; f = 1; m = { k: 1 }; face = aimed(); quick = 420; if (s.legs) { m.run = step; m.d = Math.round(__bdDiff(go, face) / 30) * 30; } }   // aiming: ball comes up to his shoulder
    else if (P.pkMove && s.v > (s.qbBack ? 2.8 : 3.6) && Math.abs(__bdDiff(go, 180)) < (s.qbBack ? 62 : 50)) { s.qbRun = s.qbBack = 1; p = "onrun"; f = step; face = aimed(); quick = 420; m = { d: Math.round(__bdDiff(go, face) / 30) * 30 }; }   // backing away he keeps his eyes and chest on the field
    else if (s.v > (s.qbRun ? 2.8 : 3.6)) { s.qbRun = 1; s.qbBack = 0; feet(null, idle); m = p === "run" ? { k: m.k, lean: m.lean, two: 1 } : { ...m, two: 1 }; }
    else {
      s.qbRun = s.qbBack = 0; face = aimed(); quick = 260;
      if (s.v > .7) { p = "slide"; f = step; m = { d: ((Math.round(__bdDiff(go, s.yaw ?? face) / 45) * 45) + 360) % 360 }; } else { p = "set"; f = s.stT != null && T >= s.stT && T - s.stT < .3 ? 0 : Math.floor(wall * 4.2) % 4; }   // just set: dead still for a moment
      s.tight = near < (s.tight ? 2 : 1.6) ? 1 : 0; if (s.tight) m.tight = 1;   // somebody is on him: both hands on the ball, shoulder turned away
    }
    if (!b) s.back = p === "throw" && f > 3 ? 1 : 0;
  } else if (P.ru?.toss && P.ru.who === e && side > -.3 && side < 0) { feet(null, idle); if (p === "run") m = { k: m.k ?? .67, lean: 6, reach: 1 }; }
  else if (P.ru && P.ru.who === e && !keeps && !P.ru.toss && side > -.2 && side < .18) { p = "take"; f = side < 0 ? 0 : 1; m = { f: step, d: __bdDiff(toQb, s.yaw ?? go) > 0 ? 1 : -1 }; face = s.v > 1.5 && side > 0 ? go : s.takeA ??= __bdLim(go, -70, 70); quick = 420; }
  else if (e.k === "rb" && (P.scro ? T > P.scro.k.mesh - .5 : P.pa && T > __paTm(P).mesh - .16 && T < __paTm(P).out - .05) && !P.ru && !pre && !b) {   // play action: folds up over nothing and runs as if he had it
    if (T < __paTm(P).pull + .04) { p = "take"; f = T < __paTm(P).mesh ? 0 : 2; m = { f: step, d: __bdDiff(toQb, s.yaw ?? go) > 0 ? 1 : -1 }; face = s.v > 1.5 ? go : s.takeA ??= __bdLim(go, -70, 70); quick = 420; }
    else { feet(null, idle); if (p === "run") { m.sell = 1; delete m.tw; } }
  }
  else if (pose === "td" && s.v > 2) feet(null, idle);
  else if (pose === "td") { p = "cheer"; f = n; face = 180; quick = 900; }
  else if (pose === "point") { if (n < 1) { p = "rise"; f = 3; } else { p = "point"; f = n - 1; } face = 180; }
  else if (pose === "wave") { p = "wave"; f = n; face = 180; }
  else if (pose === "three") { p = "three"; face = def ? 180 : 0; }
  else if (pose === "jump") {
    const mine = e.side === "off" && P.recs[G.ev?.ri] === e; p = "grab"; f = [0, 1, 2, 2, 3][n]; m = G.ev?.tc !== "lob" && mine && G.ev?.kind !== "pbu" ? { hi: 0 } : { hi: 1, up: [0, 3, 4, 2, 0][n] };
    if (ball) m.got = 1; else if (!(f > 1 && G.ev?.kind === "int" && G.car === e)) m.no = 1; face = s.v > 3 ? go : look ? at(look) : toQb; quick = 700;
    if (s.jp !== "jump") s.jr = s.v > 3;
    if (s.jr && (f % 3 === 0 || !m.up)) { p = "run"; m = { k: .67, lean: 6, ...(ball ? { got: 1, reach: 1 } : f > 2 ? {} : { reach: 1 }) }; f = step; }   // at speed his legs keep running until he goes up, and after he lands
  } else if (pose === "reach") {   // hands stay down until the last moment
    feet(null, idle); const left = b ? b.t1 - T : 0; if (left < .24 && p !== "stand") { p = "run"; f = step; face = go; m = { k: m.k ?? .67, lean: 6, reach: G.ev?.tc === "lob" || (P.sl && !P.sl.sl?.bullet && b && b.t1 - b.t0 > .9) ? 2 : 1, ...(ball ? { got: 1 } : {}) }; }
  } else if (pose === "block") {
    const only = dl ? (o) => o.k === "ol" || o.k === "rb" : null; let [who, d] = __bdFoe(e, P, only); const was = s.foe && __bdNear(s.foe.p, e.p);
    if (was != null && was < d + .6) { who = s.foe; d = was; } else s.foe = who;   // stays with his man until somebody else is clearly closer
    const run = !!P.ru, on = d < (s.eng ? 2.2 : 1.5);
    if (!on) s.eng = null; else s.eng ??= wall; const x = on ? wall - s.eng : 0;
    if (dl) {
      // Hands on him first and push, then one move, then push again.
      const kind = (s.id * 5 + (P.sn?.seed || 0)) % 3, u = x - .35 - (s.id * .37 % 1) * .8, mv = kind && !run ? (u % 1.7) / .11 : -1; quick = 300;
      if (T < .05) { p = "three"; face = 180; } else if (!on && s.v > 1.2) feet(null, idle); else { p = mv >= 0 && mv < 4 ? ["", "swim", "rip"][kind] : "drive"; f = p === "drive" ? (s.v > .6 ? step : Math.floor(wall * 4 + s.id) % 8) : Math.floor(mv); if (p === "drive" && T < .5) m = { lean: 40 }; face = 180 + __bdLim(__bdDiff(who && on ? at(who.p) : toQb, 180), -60, 60); }
    } else {
      const up = def ? toQb : 0; face = who && d < 4 && (def || who.p[1] > e.p[1] - .2) ? up + __bdLim(__bdDiff(at(who.p), up), -60, 60) : up; quick = 260;
      if (run || def || P.pa && T < __paTm(P).mesh + .22) { if (on || !run && !def) { p = "drive"; f = s.v > .5 ? step : Math.floor(wall * 4 + s.id) % 8; } else feet(null, idle); }
      else { const o = e.x0 != null && Math.abs(e.x0 - 26.65) > .8 ? Math.sign(e.x0 - 26.65) : s.id % 2 ? 1 : -1; p = "pass"; f = s.v > .35 ? step >> 1 : on ? Math.floor(wall * 3 + s.id * 1.7) % 4 : 0; m = { o, h: !on ? 0 : x < .16 ? 1 : 2 }; }
    }
  } else if (pose === "ready") { if (pre) idle(); else move(); if (pre) { p = "ready"; f = Math.floor(wall * 1.6 + s.id * 1.3) % 4; const [, d] = __bdFoe(e, P, (o) => o.k === "rec"); m = e.lab === "LB" ? {} : d < 2.6 ? { s: 1, up: 1 } : { s: 1 }; face = toQb; } }
  else if (pre && s.v < .7) { p = e.k === "rec" ? "split" : e.k === "rb" ? "back" : "stand"; f = Math.floor(wall * 1.1 + s.id) % 2; face = 0; s.bm = "still"; }
  else if (over && s.rest && s.v < 1.2) { s.bm = "still"; idle(); }
  else move();

  if (ca) { ({ p, f, m, face, quick } = ca); quick ??= 900; if (ca.exact) { exact = 1; s.yaw = s.eyes = face; } }

  s.jp = pose;
  if (!hi && !ca && def && p === "run" && typeof __hiNear === "function" && __hiNear(e, P, s, T)) { p = "close"; m = { k: m.k ?? .67 }; }
  // Back on his feet after being on the ground: hands, a knee, up.
  if (["down", "dive", "lay", "crumple", "feetfirst", "plunge", "floor", "shoved", "grasp"].includes(p) || p === "wrap" && f > 2) { s.downW = wall; if (!["crumple", "wrap", "floor", "shoved", "grasp"].includes(p)) s.low = 1; }
  else if (s.downW != null && p !== "rise") { const x = wall - s.downW; if (s.low && x < .9 && s.v < 2.2) { p = "rise"; f = Math.min(3, Math.floor(x / .225)); m = ball ? { carry: s.car?.side || 1 } : {}; face = s.yaw; } else { s.downW = s.lie = null; s.low = s.over = 0; } }
  // The ball goes into the arm nearest the sideline: both hands first, eyes on it, then tucked.
  if (ball && !qb) {
    const c = s.car ??= { t: T, side: 0 }; if (T < c.t) c.t = T;
    if (!c.side) c.side = e.k === "qb" && P.tk?.side || (e.p[0] > 26.65 ? 1 : -1) * (Math.abs(__bdDiff(go, 0)) > 90 ? -1 : 1);
    if (["run", "stand", "brake", "cut", "shuffle"].includes(p) && !m.reach) {
      if (T - c.t < .26 && p === "run" && side == null) { m.tuck = T - c.t < .1 ? 1 : 2; delete m.tw; }
      else if (delete m.tw, m.carry = c.side, p === "run" && typeof __caRun === "function" && __caRun(e, P, T, m)) c.side = m.carry ?? c.side;   // carry.mjs decides about his arms
      else {
        const [who, d] = __bdFoe(e, P, (o) => Math.abs(__bdDiff(at(o.p), go + -c.side * 50)) < 55); if (who && d < 1.8 && p === "run") s.stiff = wall; if (p === "run" && wall - (s.stiff ?? -9) < .25) m.stiff = 1;
      }
    } else if (p === "pedal") { p = "run"; m = { k: .33, carry: c.side }; face = go; }
  } else s.car = null;

  // No way of moving lasts less than a blink.
  if (!pre && !ball && !qb && s.lp && p !== s.lp.p && wall - s.lpT < .1 && __bdSoft.has(p) && __bdSoft.has(s.lp.p)) ({ p, f, m } = s.lp); else if (p !== s.lp?.p) s.lpT = wall;
  s.lp = { p, f, m };
  // Moves on routes, and what they do to the man on him (routes.mjs).
  const wr = !hi && !ca && typeof __wrLook === "function" ? __wrLook(e, P, s, T, p, m, go, ball, pre, over) : null; if (wr) { p = wr.p; m = wr.m; f = wr.f ?? f; face = wr.face ?? face; quick = wr.quick ?? quick; }

  // ---- turning: his body swings around, it does not flip
  if (face == null) face = s.yaw ?? (def ? 180 : 0);
  const fresh = s.yaw == null || pre && s.v < .3 || dt === 0 && s.bph !== G.phase || s.bph !== G.phase && G.phase === "replay"; s.bph = G.phase;
  if (fresh || hi?.exact) s.yaw = face; else { const d = __bdDiff(face, s.yaw), st = quick * dt; s.yaw += Math.abs(d) <= st ? d : Math.sign(d) * st; }
  const to = seen != null ? seen : hi?.eyes != null ? hi.eyes : m.sell ? s.yaw : look && !["down", "wave", "rise"].includes(p) ? at(look) : p === "throw" || p === "move" || p === "set" || p === "drop" || p === "slide" ? face : s.yaw;
  if (fresh || s.eyes == null) s.eyes = to; else { const d = __bdDiff(to, s.eyes), st = 700 * dt; s.eyes += Math.abs(d) <= st ? d : Math.sign(d) * st; }   // the head gets there before the body
  // Drawn in steps, and a step is only taken once he is clearly past it.
  const off = s.yq == null ? 0 : __bdDiff(s.yaw, s.yq);
  if (exact || fresh || s.yq == null || Math.abs(off) > 19 && (Math.sign(off) === s.yd || wall - (s.yt ?? -9) > .1 || Math.abs(off) > (quick < 700 ? 75 : 38))) { s.yd = Math.sign(off); s.yt = wall; const w = Math.round(s.yaw / 22.5) * 22.5, d = s.yq == null ? 0 : __bdDiff(w, s.yq); s.yq = (((exact || fresh || s.yq == null || Math.abs(d) < 46 ? w : s.yq + Math.sign(d) * 45) % 360) + 360) % 360; }
  if (s.eq == null || Math.abs(__bdDiff(s.eyes, s.eq)) > 30) s.eq = (Math.round(s.eyes / 45) * 45 % 360 + 360) % 360;
  return { p, n: f, yaw: s.yq, eyes: s.eq, m, hi };
}
// The ball starts in his hand and joins its real path over the first tenth or so. Drawing only. `a` is where that path has got to when he lets go.
function __bdHand(T) {
  const G = $game, P = G.P, b = P && __bdBall(P, T), s = P && __rbSeen.get(P.qb), palm = s?.hand, from = G.ball?.from ?? P?.sl?.from; if (!b || !palm || !from || !P.sl && G.phase !== "flight") return [0, 0];
  let k = __bdLim(1 - (T - b.t0 - __bdLeave()) / (P.pkS ? .24 : .14), 0, 1); if (!k) return [0, 0]; if (P.pkS) k = k * k * (3 - 2 * k);   // from a low or wide hand it takes a little longer to join its path
  const z = P.pkS && s.handAt || P.qb.p, foot = $proj(z[0], z[1], .1), w = __bdLeave() / Math.max(.2, b.t1 - b.t0), a = P.sl ? __slBall(P.sl, b.t0 + __bdLeave()) : [from[0] + (b.to[0] - from[0]) * w, from[1] + (b.to[1] - from[1]) * w, 2.2], o = $proj(a[0], a[1], a[2] + __rbLift), u = __rbPx(foot[2]) / $dpr;
  return [(foot[0] + palm[0] * u - o[0]) * k, (foot[1] + (palm[1] - 1.5) * u - o[1]) * k];
}
function __bdInHand(T) { const b = $game.P && __bdBall($game.P, T); return !!b && T - b.t0 < __bdLeave(); }// The last bit of the way it bends to the hands that catch it.
function __bdMeet(T) {
  const G = $game, P = G.P, b = P && __bdBall(P, T), ev = G.ev; if (!b || !["comp", "check", "int"].includes(ev?.kind)) return [0, 0];
  const e = ev.kind === "comp" ? P.recs[ev.ri] : ev.kind === "check" ? P.rb : ev.pm, s = e && __rbSeen.get(e), palm = s?.palm, k = __bdLim(1 - (b.t1 - T) / .2, 0, 1); if (!palm || !k) return [0, 0];
  const f = $proj(e.p[0], e.p[1], .1), z = G.bp, o = $proj(z[0], z[1], z[2] + __rbLift), u = __rbPx(f[2]) / $dpr, x = f[0] + palm[0] * u - o[0], y = f[1] + palm[1] * u - o[1];
  return Math.hypot(x, y) > 26 * u ? [0, 0] : [x * k, y * k];
}
}
