// How a man is brought down: every kind of tackle, sack and miss, drawn as one thing two or three men do together.
// Pasted into the game by retro.mjs, next to hits.mjs, which says when it starts and what comes after. Written up in BODIES.md under "Tackles".
//
// Drawing only: who makes the tackle, where, when and for how many yards is decided elsewhere.
// Everything is seen from the side: the runner goes toward +x. The game mirrors it and turns both men there as they hit. Lengths are the skeleton's own (see bodies.mjs), so nothing here depends on how big a pixel is.
export const tackles = {
  unit: .18,                                  // one step of the skeleton in yards. A man stays as tall when the pixels get smaller, so this stays too
  // Which one. The rows that fit are put together and one is drawn by luck, so the numbers say how often, next to the others that fit.
  // f, s, b: how often when the tackler comes from the front, the side, behind. by: times this for his job. star: times this for a star.
  // if: slow / fast = the runner's speed, rush = the tackler comes at speed, short = hardly moves on, far = still gains, two = a second tackler close by, alone = nobody else close by and the runner at speed, late = a yard or two short of the line he needs, edge = next to the sideline.
  // sack: how often on the quarterback, same three numbers.
  pick: [
    { k: "wrap",    f: 80, s: 24, b: 0,  by: { DL: 1.1, CB: .8 }, sack: [14, 0, 0] },
    { k: "legs",    f: 17, s: 0,  b: 0,  by: { DL: .15, LB: .8, CB: 2, S: 1.5 }, sack: [20, 0, 0] },
    { k: "smother", f: 12, s: 0,  b: 0,  by: { DL: 3.2, LB: .8, CB: 0, S: .3 }, sack: [22, 0, 0] },
    { k: "stop",    f: 34, s: 0,  b: 0,  if: "short", late: 2, by: { DL: 1.5, CB: .4 }, star: 1.5 },
    { k: "hit",     f: 13, s: 0,  b: 0,  if: "rush", by: { DL: .4, LB: 1.3, CB: .5, S: 1.5 }, star: 2, sack: [20, 0, 0] },
    { k: "flip",    f: 2.6, s: 0, b: 0,  if: "alone", by: { DL: 0, LB: .4, CB: 2, S: 1.5 } },
    { k: "gang",    f: 26, s: 13, b: 7,  if: "two", late: 2 },
    { k: "clamp",   f: 0,  s: 34, b: 20, by: { DL: .3, CB: 1.6, S: 1.4 }, sack: [0, 24, 22] },
    { k: "sling",   f: 0,  s: 11, b: 6,  by: { DL: 1.3, CB: .8 }, sack: [0, 28, 20] },
    { k: "drag",    f: 0,  s: 38, b: 46, by: { DL: 1.4 }, sack: [0, 12, 16] },
    { k: "yank",    f: 0,  s: 3,  b: 12, by: { DL: 1.4 }, sack: [0, 6, 14] },
    { k: "ride",    f: 0,  s: 16, b: 20, if: "far", by: { DL: 1.2, CB: 1.2 } },
    { k: "hipdrop", f: 0,  s: 5,  b: 5,  by: { DL: .5, LB: 1.3 }, sack: [0, 6, 5] },
    { k: "shoe",    f: 0,  s: 9,  b: 12, if: "fast", by: { DL: .4, CB: 1.6, S: 1.4 } },
    { k: "tap",     f: 0,  s: 2,  b: 15, if: "fast", by: { DL: .4, CB: 1.6, S: 1.4 } },
    { k: "blind",   f: 0,  s: 6,  b: 0,  if: "rush", by: { DL: .4, LB: 1.2, CB: .7, S: 1.6 }, star: 2, sack: [0, 18, 18] },
    { k: "line",    f: 26, s: 50, b: 0,  if: "edge" },
    { k: "fold",    f: 0,  s: 0,  b: 0,  if: "two", sack: [44, 40, 40] },
  ],
  again: [.15, .7],                           // the same as last time, or the time before: times this
  slow: 5.2, rush: 5.2, short: .7, far: .72, edge: 2.4, late: 1.6, near: 2.7,   // what the words in "if" mean, in yards and yards a second
  out: { near: 2, hit: .3, speed: 4.6 },     // he goes over the sideline by himself with somebody this close: shown as pushed out, and this often as knocked out
  beat: { hit: .08, blind: .085, line: .075, flip: .06, fold: .07, smother: .05, stop: .05 }, after: .28,   // both men freeze this long as they meet. The time is made up again right after, so nothing ends later
  room: { side: .7, back: 1.1, front: 3.4, pace: 4 },   // nobody else is drawn standing closer than this to the men on the ground, in yards; he steps out of the way this fast (yards a second)
  miss: { air: .5 },                          // a man who was dodged dives past him instead of going to his knees
};

/* eslint-disable */
// ---- the pictures. kit: the tools of bodies.mjs.
// t: when each picture is there. r: the runner. m: the tackler, two, three: the others. at: where he stands from the runner's feet, [toward +x, away from us]. on: how far the runner himself is moved.
// turn: which way he faces, 0 like the runner, 180 toward him. hold: where his hands are on the runner. top: he is drawn over the runner. end: how a man lies when it is over (front, back, up). hit: which picture is the contact.
export function tackleBook(kit) {
  const { lerp, mix } = kit, RAD = Math.PI / 180;
  const T = [2, -.5, -2.7], S = [2.6, 1.8, -2.4];   // ball against the ribs; the free arm folded over it
  const P = (z, lean, L, R, la, ra, more) => ({ z, lean, L: [L[0], L[2] ?? -1.8, L[1]], R: [R[0], R[2] ?? 1.8, R[1]], ...(la ? { la } : {}), ...(ra ? { ra } : {}), ...more });
  const A = [4.6, -2.8, -.4], B = [4.6, 2.8, -.4];   // arms open, coming in
  const K = {
    // Shoulder in, arms shut round his hips. The runner still drives, then goes down forward over him.
    wrap: { t: [0, .1, .2, .32, .45, .6], hit: 1, end: ["front", "front"], top: [1, 1, 1, 0, 0, 0],
      r: [P(5.8, 12, [3.4, 0], [-3.2, 1.6], [2.6, -1.6, -2], T), P(5.2, 20, [1.6, 0], [-3.4, .8], [3.6, .2, -1], T), P(5, 34, [-1.6, 0], [2.8, .8], [4, .8, -2], T), P(5, 56, [-4, .8], [-2.6, .3], [4, .8, -3], T), P(3.6, 76, [-5.6, 2], [-5.2, 1], [4.4, -.6, -2.6], T), P(1.7, 88, [-6.2, .5], [-6, .3], S, T)],
      m: [P(4.9, 34, [2.8, 0], [-2.4, .5], A, B), P(4.6, 42, [-1.8, 0], [2.2, 0]), P(4.2, 44, [.6, 0], [-3, .3]), P(3, 52, [-3.4, 0], [-2.2, 0]), P(1.9, 74, [-5, .2], [-4.4, .2]), P(1.3, 88, [-5.8, .3], [-6.2, .2])],
      on: [[0, 0], [0, 0], [.4, 0], [1.4, 0], [2.6, 0], [3, 0]], at: [[9.5, 0], [6.8, -.2], [7, -.3], [7.2, 0], [6.4, .8], [5.6, 1.6]], turn: 180, hold: ["", "waist", "waist", "hips", "thighs", "thighs"] },
    // He stretches the ball out for the line with a man on his legs.
    reach: { t: [0, .1, .2, .32, .45, .6], hit: 1, end: ["front", "front"], plunge: 1,
      m: [P(4.6, 40, [2.8, 0], [-2.8, .5], A, B), P(3.8, 58, [-2.8, .2], [-3.6, .6]), P(2.6, 74, [-5, .6], [-5.4, 1]), P(1.8, 82, [-5.8, .8], [-6, 1.4]), P(1.4, 88, [-6.2, .4], [-6.2, .8]), P(1.3, 88, [-6.2, .2], [-6.2, .3])],
      on: [[0, 0], [0, 0], [.6, 0], [1.6, 0], [2.4, 0], [2.6, 0]], at: [[-9, 0], [-8, .2], [-8.6, .4], [-9.6, .5], [-10.4, .6], [-10.6, .6]], turn: 0, hold: ["", "hips", "thighs", "knees", "knees", "knees"] },
    // A big man: chest to chest, arms over the shoulders, and he falls on him with everything he has.
    smother: { t: [0, .1, .22, .36, .5, .66], hit: 1, end: ["back", "front"], top: 1,
      r: [P(5.7, 12, [3, 0], [-3, 1.4], [2.6, -1.4, -2], T), P(5.4, 2, [2.6, 0], [-1.6, .3], [3, -1.6, -1], T), P(5, -14, [3.2, 0], [.8, 0], [2.6, -3, 0], T), P(3.6, -38, [4, .2], [2.4, 0], [1.6, -4, 1], T), P(1.8, -72, [5, 1.8], [4.6, .6], [.6, -4.6, .8], T), P(1.3, -88, [4.6, .2], [5.8, .3], [.4, -4.6, -.2], T)],
      m: [P(5.8, 18, [2.8, 0, -2.3], [-2.6, .5, 2.3], [4.6, -2.8, .8], [4.6, 2.8, .8]), P(6, 22, [1.4, 0, -2.3], [-2.6, .3, 2.3]), P(6, 34, [-1, 0, -2.3], [-3.4, .4, 2.3]), P(5.2, 54, [-3.6, .2, -2.3], [-4.4, 1.6, 2.3]), P(3.7, 78, [-5.4, 1.2, -2.3], [-5.8, 2.2, 2.3]), P(3.2, 86, [-5.8, .3, -2.4], [-6, .6, 2.4])],
      on: [[0, 0], [0, 0], [-1, 0], [-2.4, 0], [-3.4, 0], [-3.6, 0]], at: [[8.4, 0], [5, -.2], [4.4, -.4], [4, -.6], [4.4, -.8], [4.6, -1]], turn: 180, hold: ["", "sho", "sho", "sho", "chest", "chest"] },
    // Stood up straight, legs still going, walked backward and put down.
    stop: { t: [0, .1, .22, .36, .5, .64, .8], hit: 1, end: ["back", "front"], top: [1, 1, 0, 0, 0, 1, 1],
      r: [P(5.3, 28, [3, 0], [-3.2, 1.2], [3, -.6, -2], T), P(5.2, 14, [2.6, 0], [-3, .4], [3.6, .4, -1], T), P(6, 0, [1.4, .4], [-2.4, 1.6], [3.4, .6, -1.4], T, { up: .8 }), P(6, -8, [-2.2, 1.8], [2.2, .2], [3, -2, 0], T, { up: .4 }), P(5, -20, [3, .6], [-.6, 0], [2.4, -3.4, .8], T), P(2.6, -54, [4.8, 1.8], [3.8, .6], [1, -4.4, .8], T), P(1.3, -88, [4.4, .2], [5.8, .2], [.4, -4.6, -.3], T)],
      m: [P(4.2, 46, [2.8, 0], [-2.6, .5], A, B), P(4.4, 44, [-1.4, 0], [2, 0]), P(5, 34, [-3.4, .2], [.8, 0]), P(5, 32, [1, 0], [-3.6, .5]), P(4.6, 42, [-3.8, .4], [-.4, 0]), P(3.4, 66, [-5, .4], [-4.2, .2]), P(2.8, 86, [-5.8, .3], [-6, .4])],
      on: [[0, 0], [0, 0], [-.8, 0], [-2.4, 0], [-4, 0], [-5, 0], [-5.2, 0]], at: [[9, 0], [6.4, -.2], [6.2, .3], [6.2, .3], [6.2, .2], [6.2, -.4], [6, -.8]], turn: 180, hold: ["", "waist", "waist", "waist", "waist", "waist", "waist"] },
    // The big one, head on: pads under pads, both leave the grass, the runner goes backward through the air and lands flat. The tackler walks through.
    hit: { t: [0, .09, .16, .27, .4, .58, .95], hit: 1, end: ["back", "up"], pop: 1, top: [1, 1, 1, 0, 0, 0, 0],
      r: [P(5.7, 14, [3.4, 0], [-3.4, 1.8], [2.6, -1.4, -2], T), P(5.5, 8, [2.8, 0], [-2.2, 1], [4.2, -1.6, .8], T, { nod: 1 }), P(5.8, -26, [4.8, 2.4], [2.6, .8], [4.4, -3, 2.4], T, { up: 2.4 }), P(5, -58, [5.8, 5.4], [4.6, 3.2], [2.8, -4.4, 3], T, { up: 3.4 }), P(2, -84, [5.6, 5.4], [5.2, 3.8], [.6, -5, 1.6], T, { up: .8 }), P(1.3, -88, [5.4, 2.2], [5.8, .6], [.2, -5, -.3], T), P(1.3, -88, [3.6, 0], [6, .2], [.2, -4.6, -.4], T)],
      m: [P(4.3, 48, [3, 0], [-3.2, .6], [2.4, .6, -2.4], [3, -1, -1.6], { sh: -20 }), P(4.8, 44, [-1.4, 0], [-4.2, .3], [2.4, 1.2, -1.6], [3.6, -1.4, -.6], { sh: -38 }), P(6, 24, [-2.6, .8], [-3.8, 1.8], [2.6, 1.4, -.6], [5, -1, 1.4], { sh: -34, up: 1.8 }), P(5.6, 30, [2.6, 0], [-3.4, .8], [1, -1.4, -2.6], [4.6, -.4, .6], { sh: -16 }), P(5, 32, [2.4, 0], [-3, .4], [.6, -2.4, -3], [2.4, 1.4, -3]), P(5.4, 24, [-.6, 0, -2.4], [2.2, 0, 2.4], [1, -1.8, -4], [1, 1.8, -4]), P(6.1, 8, [0, 0, -2.6], [.4, 0, 2.6], [.8, -2.4, -4], [.8, 2.4, -4])],
      on: [[0, 0], [0, 0], [-1.6, 0], [-4, 0], [-5.4, 0], [-6, 0], [-6, 0]], at: [[9, 0], [6.2, 0], [6.4, 0], [8.4, 0], [10, 0], [10.6, 0], [10.8, 0]], turn: 180, hold: [] },
    // Never saw him: hit from the side or behind, his back bows, his head snaps, both fly on and land long.
    blind: { t: [0, .09, .17, .29, .42, .6], hit: 1, end: ["front", "front"], pop: 1,
      r: [P(6, 8, [3.2, 0], [-3, 1.6], [2.6, -1.4, -2], T), P(5.9, -8, [2.6, .4], [-2.4, 1.2], [1.6, -4, .6], T, { nod: -1 }), P(6, -22, [.6, .6], [-3.6, 2.4], [-1.4, -4.6, 2.6], T, { up: 2.4, nod: -1 }), P(5, 34, [-4.6, 2.6], [-5.4, 4], [2.4, -4.4, 2.4], T, { up: 2.4 }), P(2, 78, [-5.8, 3.4], [-6, 5], [5, -2.4, -.6], T), P(1.3, 88, [-6.2, .4], [-6.2, .8], [4.6, -2, -.4], T)],
      m: [P(4.4, 44, [3, 0], [-3.4, .8], [2.6, 0, -2], [3, -.6, -1.8], { sh: 24 }), P(4.9, 42, [-1.6, 0], [-4.4, .6], null, null, { sh: 34 }), P(5.4, 46, [-4, 1.4], [-5, 2.4], null, null, { up: 1.8, sh: 20 }), P(4.2, 66, [-5.4, 2.4], [-5.8, 3.4], null, null, { up: 1.2 }), P(2.4, 82, [-6, 1.6], [-6.2, 2.4]), P(1.6, 88, [-6.2, .3], [-6.2, .5])],
      on: [[0, 0], [0, 0], [1.6, 0], [3.8, 0], [5, 0], [5.4, 0]], at: [[-9.5, 0], [-6.2, 0], [-5.8, 0], [-6.4, .2], [-7.4, .5], [-8, .8]], turn: 0, hold: ["", "chest", "waist", "waist", "hips", "hips"] },
    // At the sideline: launched off his feet, over the paint.
    line: { t: [0, .09, .18, .34, .5, .68, .86], hit: 1, end: ["front", "front"], pop: 1,
      r: [P(5.9, 10, [3.2, 0], [-3, 1.6], [2.6, -1.4, -2], T), P(5.8, -4, [2.4, .4], [-2.6, 1.4], [1.8, -4, .6], T, { nod: -1 }), P(6, -14, [1.6, 1.4], [-3, 2.8], [.4, -4.8, 3], T, { up: 3 }), P(5.6, 26, [-2.6, 2], [-5, 4.4], [2.6, -4.8, 1.8], T, { up: 3.6 }), P(3, 66, [-5.6, 3.4], [-5.6, 5], [5, -2, -2.6], T, { up: .8 }), P(1.6, 86, [-6.2, 2], [-6.2, 3.4], [4.6, -2, -.4], T), P(1.3, 88, [-6.2, .3], [-6.2, .5], [4.4, -2, -.4], T)],
      m: [P(4.6, 44, [3, 0], [-3.4, .8], A, B), P(5, 40, [-1.8, 0], [-4.4, .6], null, null, { sh: 26 }), P(5.6, 36, [-3.8, 1], [-4.6, 2], null, null, { up: 1.2 }), P(4.8, 48, [2.4, 0], [-4, 1], [4.8, -1, .4], [4.8, 1, .4]), P(4, 56, [-2.6, 0], [-4.6, .3], [4, -1.4, -3], [4, 1.4, -3]), P(2.6, 72, [-3.8, .2], [-4.4, .2], [2.6, -1.4, -3.6], [2.6, 1.4, -3.6]), P(2.4, 74, [-3.6, .2], [-4.4, .2], [2, -1.2, -4], [2, 1.2, -4])],
      on: [[0, 0], [0, 0], [2, 0], [5.4, 0], [7.4, 0], [8.4, 0], [8.6, 0]], at: [[-9.5, 0], [-6, 0], [-6, 0], [-8.8, 0], [-11, .2], [-12, .3], [-12, .3]], turn: 0, hold: ["", "chest", "chest", "", "", "", ""] },
    // Pushed out: two hands in his ribs, he stays up, a few long steps over the line.
    push: { t: [0, .1, .22, .36, .52, .7, .92], hit: 1, end: ["up", "up"],
      r: [P(5.9, 10, [3.4, 0], [-3.2, 1.6], [2.6, -1.4, -2], T), P(5.6, -4, [2.6, 0], [-2.4, 1], [2.4, -3.6, .4], T, { tilt: 4 }), P(5.4, 24, [-3, .8], [3.8, .4], [3, -3.8, .6], T), P(5.2, 30, [3.6, 0], [-3.6, 2], [3.4, -3, -1], T), P(5.4, 16, [-2.6, .6], [3.4, 0], [2.4, -2.6, -1.6], T), P(5.8, -4, [3, 0], [.4, .2], [1.6, -1.8, -3], T), P(6.3, 4, [.4, 0], [-.4, 0], [.6, -1, -5], T)],
      m: [P(5.2, 30, [3, 0], [-3, .8], [3.4, -1, -.4], [3.4, 1, -.4]), P(5, 34, [-1.6, 0], [-4, .4]), P(5, 38, [2.6, 0], [-4, .8], [5.8, -.8, .6], [5.8, .8, .6]), P(5, 26, [3, 0, -2.2], [-2, .3, 2.2], [4.8, -1.6, .2], [4.8, 1.6, .2]), P(5.4, 4, [2.6, 0, -2.3], [-.6, 0, 2.3], [2.6, -2.8, -.8], [2.6, 2.8, -.8]), P(6, 0, [.8, 0, -2.3], [-.4, 0, 2.3], [1.4, -2.6, -2], [1.4, 2.6, -2]), P(6.3, 4, [.2, 0, -2.2], [-.2, 0, 2.2], [.6, -.8, -5.2], [.6, .8, -5.2])],
      on: [[0, 0], [0, 0], [2.4, 0], [5.4, 0], [8, 0], [9.4, 0], [9.6, 0]], at: [[-9, 0], [-7, 0], [-7.6, 0], [-9.6, 0], [-11.4, 0], [-12.4, 0], [-12.6, 0]], turn: 0, hold: ["", "chest", "chest", "", "", "", ""] },
    // Dives in at the thighs from in front, arms clamp. The runner folds over the top of him and they roll.
    legs: { t: [0, .1, .2, .33, .47, .62], hit: 1, end: ["front", "front"], top: [1, 1, 1, 0, 0, 0],
      r: [P(5.9, 14, [3.6, 0], [-3.2, 1.8], [2.8, -1.4, -2], T), P(5.7, 26, [1.4, 0], [-3, .8], [3.6, -1.6, -2], T), P(5.6, 58, [-1.4, 0], [-3, .4], [4.6, -1.8, -2.6], T), P(5.6, 92, [-4.6, 1.8], [-4.4, 3], [4, -1.4, -4], T), P(3.8, 104, [-5, 3.6], [-5.4, 4.8], [4.6, -1.4, -2.2], T), P(1.5, 88, [-6.2, .8], [-6, 1.6], [4.4, -1.8, -.4], T)],
      m: [P(4.4, 62, [-4, .4], [-5, 1.8], [5.2, -1.6, .2], [5.2, 1.6, .2], { up: .8 }), P(3.8, 76, [-5.6, 1.6], [-5.8, 2.6], null, null, { up: .6 }), P(2.6, 82, [-6, 1.6], [-6, 2.4]), P(1.8, 86, [-6, .8], [-5.4, 1.4]), P(1.5, 88, [-5.4, .4], [-5, 1.6]), P(1.3, 88, [-6, .2], [-5.2, .4])],
      on: [[0, 0], [0, 0], [.8, 0], [3, 0], [4.8, 0], [5.6, 0]], at: [[12.5, 0], [9, 0], [8, .2], [6, .3], [4.2, 1], [3, 1.6]], turn: 180, hold: ["", "thighs", "thighs", "thighs", "knees", "knees"] },
    // The same from the side or behind: arms shut round his legs, cheek on his hip, he rolls down with him.
    clamp: { t: [0, .1, .2, .33, .47, .62], hit: 1, end: ["front", "front"],
      r: [P(5.9, 12, [3.6, 0], [-3.2, 1.8], [2.8, -1.4, -2], T), P(5.6, 18, [2, 0], [-1.6, .4], [3.4, -2.2, -.8], T), P(5.2, 36, [-.2, 0], [-1.4, 0], [4.6, -2, -.6], T), P(4, 62, [-3, 0], [-3.4, 0], [5, -1.6, -1.6], T), P(2.4, 82, [-5.2, .2], [-5.4, .4], [4.8, -1.6, -1.2], T), P(1.3, 88, [-6, .2], [-6.2, .3], S, T)],
      m: [P(4.4, 60, [-3.6, .3], [-5, 1.6], [5.2, -1.6, 0], [5.2, 1.6, 0], { up: .6 }), P(3.6, 74, [-5.2, 1], [-5.8, 2]), P(2.8, 78, [-5.6, .8], [-6, 1.8]), P(2, 82, [-5.8, .6], [-6, 1.6]), P(1.5, 87, [-6, .8], [-5.6, 2.2]), P(1.3, 88, [-6.2, .2], [-5.2, .5])],
      on: [[0, 0], [0, 0], [.8, 0], [2.2, 0], [3.4, 0], [3.8, 0]], at: [[-12, 0], [-8.4, 0], [-8.2, .2], [-8.6, .3], [-9, .5], [-9, .7]], turn: 0, hold: ["", "thighs", "thighs", "thighs", "knees", "knees"] },
    // Cut low at a full run: his feet stay behind, the rest goes round. All the way over onto his back.
    flip: { t: [0, .1, .19, .31, .44, .57, .72], hit: 1, end: ["back", "front"],
      r: [P(5.9, 16, [3.8, 0], [-3.4, 1.8], [2.8, -1.4, -2], T), P(5.8, 36, [-.6, .6], [-3.4, 1.6], [4, -2.2, -.6], T, { up: .4 }), P(7, 92, [-5.2, 4.4], [-4.6, 6], [4.4, -2.6, -1.4], T, { up: 1 }), P(8, 150, [-3.2, 12], [-1.6, 13], [2, -3.6, -2.6], T, { up: 1.4 }), P(6.6, 208, [3.4, 10.6], [2, 12], [-1, -4.4, -1], T, { up: .6 }), P(2.2, 258, [5.6, 4.6], [5.4, 6], [.4, -5, 0], T), P(1.3, 272, [5.4, .3], [3.8, 0], [.2, -4.8, -.3], T)],
      m: [P(3.8, 66, [-4, .3], [-5, 1.4], [4.4, -1.2, -1], [4.4, 1.2, -1]), P(2.8, 82, [-5.4, .8], [-6, 1.6], [3.6, .8, -1], [3.8, -.6, -.8]), P(2.6, 84, [-5.8, 1], [-6, 2], [3.6, 1.6, -.6], [3.8, -1, -.4]), P(1.8, 86, [-6, 1], [-6, 1.8], [4, .6, -.8], [4.4, -.6, -.8]), P(1.4, 88, [-6.2, .4], [-6.2, .8], [4.4, -.4, -.4], [4.6, .4, -.4]), P(1.3, 88, [-6.2, .3], [-6.2, .4], [4, -1.2, -.4], [4.2, 1.2, -.4]), P(1.3, 88, [-6.2, .2], [-6, .3], [3, -1.8, -.4], [3.4, 1.8, -.4])],
      on: [[0, 0], [0, 0], [1.2, 0], [3.2, 0], [5.4, 0], [6.8, 0], [7, 0]], at: [[12, 0], [8.4, .2], [6.6, .3], [4.2, .4], [1.4, .6], [-.6, .8], [-1.2, 1]], turn: 180, hold: [] },
    // Grabs his hips, swings his own round and lets his weight drop. The runner is sat down over his legs.
    hipdrop: { t: [0, .11, .24, .38, .53, .72], hit: 1, end: ["back", "back"],
      r: [P(5.9, 10, [3.4, 0], [-3.2, 1.6], [2.6, -1.6, -2], T), P(5.8, 2, [3.2, 0], [-1.6, .6], [2.8, -3, -.6], T), P(5, -12, [3.6, 0], [1.4, 0], [3, -3.8, .6], T), P(3.4, -22, [4.6, .6], [3, 0], [3.4, -3.8, 2], T), P(2.4, -34, [5.6, 1.8], [4.8, .4], [2.4, -4.4, 1.4], T), P(2, -58, [5.6, .3], [4.2, 0], [1, -4.6, .2], T)],
      m: [P(5.6, 26, [3, 0], [-2.8, .8], A, B), P(5.2, 22, [1.6, 0], [-2.6, .4]), P(3.6, 14, [3.8, .8], [-.4, 0], null, null, { tilt: 14, hip: 30 }), P(1.7, -6, [6, .8], [5, .2], null, null, { hip: 16 }), P(1.3, -30, [6.4, .5], [6, .2]), P(1.3, -62, [6.4, .2], [5.4, 0])],
      on: [[0, 0], [0, 0], [.4, 0], [.2, 0], [-.4, 0], [-.8, 0]], at: [[-9, 0], [-5, .1], [-4.2, -.4], [-3.6, -1], [-3.4, -1.4], [-3, -1.6]], turn: [0, 0, 20, 10, 0, 0], hold: ["", "waist", "waist", "waist", "waist", "chest"] },
    // Both hands round an ankle: the foot is held, he pitches over it.
    shoe: { t: [0, .1, .2, .33, .46, .62], hit: 1, end: ["front", "front"],
      r: [P(6, 16, [3.4, 0], [-4.6, 1.6], [2.6, -1.6, -1.6], T), P(5.8, 28, [2.4, 0], [-5.4, 1.4], [4, -2.6, -.4], T), P(5, 50, [-.4, 0], [-5.8, 1.6], [5, -2, -1.2], T), P(3.4, 72, [-4, 1.4], [-6, 1.8], [5.2, -1.8, -2], T, { up: .3 }), P(1.7, 86, [-5.4, 4], [-6.3, 1.6], [5, -1.8, -.8], T), P(1.3, 88, [-6, .6], [-6.3, .5], [4.4, -2, -.4], T)],
      m: [P(4, 66, [-4.6, .6], [-5.4, 2], [5.4, -.8, -1.4], [5.6, .6, -1.6], { up: .6 }), P(2.4, 82, [-6, 1.8], [-6, 3.2]), P(1.5, 88, [-6.2, 1.6], [-6.2, 2.6]), P(1.3, 88, [-6.3, .6], [-6.3, 1]), P(1.3, 88, [-6.3, .3], [-6.3, .5]), P(1.3, 88, [-6.3, .2], [-6.3, .3])],
      on: [[0, 0], [0, 0], [1, 0], [2.6, 0], [3.6, 0], [3.8, 0]], at: [[-17, 0], [-17.4, .2], [-17.6, .3], [-17.6, .3], [-17.8, .3], [-17.8, .3]], turn: 0, hold: ["", "ankle", "ankle", "ankle", "ankle", "ankle"] },
    // One hand at full stretch clips his heel. Two, three wild steps, arms out, then he is down.
    tap: { t: [0, .1, .22, .36, .5, .64, .78, .94], hit: 1, end: ["front", "front"],
      r: [P(6, 14, [3.4, 0], [-4.8, 2], [2.6, -1.6, -1.6], T), P(6, 22, [2, 0], [-5.6, 3], [3, -3.6, .6], T), P(5.4, 40, [-3, .4], [-1, 2.6], [2.4, -4.8, 2], T), P(4.8, 46, [-4.8, 2.4], [3.8, 0], [4, -4, -.6], T), P(4.4, 52, [3.8, 0], [-5, 2.6], [1.4, -5, 2.4], T), P(3.6, 66, [-3.4, .4], [-5.6, 3.6], [5, -2.4, -2], T), P(2, 84, [-6, 2.6], [-5.8, 4.4], [5.2, -1.8, -1], T), P(1.3, 88, [-6.2, .4], [-6.2, .6], [4.6, -2, -.4], T)],
      m: [P(4, 68, [-4.8, .8], [-5.6, 2.4], [2, -2.6, -1.4], [6.2, .4, -1], { up: 1 }), P(2.4, 84, [-6, 2.4], [-6.2, 3.8], [1.4, -2.8, -1], null, { up: .4 }), P(1.4, 88, [-6.3, 1.6], [-6.3, 2.6], [2, -2.6, -.4], [6.4, .4, -.2]), P(1.3, 88, [-6.3, .5], [-6.3, .8], [2.4, -2.6, -.4], [6.3, .2, -.3]), P(1.3, 88, [-6.3, .3], [-6.3, .4], [2.4, -2.4, -.4], [6, .2, -.4]), P(1.3, 86, [-6.3, .3], [-6.3, .3], [2.4, -1.6, -1], [4.6, 1, -.8]), P(1.3, 84, [-6.3, .2], [-6.3, .3], [2.4, -1.4, -1.2], [4, 1.2, -1.2]), P(1.3, 84, [-6.3, .2], [-6.3, .2], [2.4, -1.4, -1.2], [3.6, 1.4, -1.2])],
      on: [[0, 0], [0, 0], [1.4, 0], [3.2, 0], [5, 0], [6.6, 0], [7.6, 0], [8, 0]], at: [[-18, 0], [-18, .1], [-20.4, .1], [-22.6, .1], [-24.4, .1], [-26, .1], [-27, .1], [-27.4, .1]], turn: 0, hold: ["", "heel", "", "", "", "", "", ""] },
    // Caught from behind: arms round the waist, weight down, his knees give and they slide to the grass.
    drag: { t: [0, .11, .23, .36, .5, .66], hit: 1, end: ["front", "front"],
      r: [P(6, 12, [3.6, 0], [-3.4, 1.8], [2.6, -1.6, -2], T), P(5.6, -8, [3.6, 0], [-1.8, .8], [2.4, -3.6, -.4], T), P(4.6, -10, [3, 0], [.4, 0], [2.8, -3.4, .4], T), P(3, 18, [.4, 0], [-2, 0], [4.4, -1.8, -1.6], T), P(2, 62, [-3.6, 0], [-4.4, .3], [4.6, -1.6, -2.2], T), P(1.3, 88, [-5.4, .2], [-6, .3], S, T)],
      m: [P(5.6, 34, [3, 0], [-3.4, 1.2], A, B), P(4.6, 34, [1.2, 0], [-3.8, .4]), P(3.2, 30, [-1.4, 0], [-3.8, .2]), P(2, 40, [-3, 0], [-4.8, .2]), P(1.6, 66, [-4.6, .2], [-5.6, .5]), P(1.3, 86, [-5.6, .3], [-6.2, .5])],
      on: [[0, 0], [0, 0], [.8, 0], [1.6, 0], [2.2, 0], [2.4, 0]], at: [[-10, 0], [-5.8, .2], [-5.4, .3], [-5.6, .4], [-6.4, .6], [-7.4, .8]], turn: 0, hold: ["", "waist", "waist", "waist", "hips", "hips"] },
    // By the shoulders from behind: bent over backward, and down on his back with the other man under him.
    yank: { t: [0, .11, .23, .36, .5, .68], hit: 1, end: ["back", "back"],
      r: [P(6, 12, [3.6, 0], [-3.4, 1.8], [2.6, -1.6, -2], T), P(6, -12, [4, .4], [-1.2, .4], [2, -4, 1.6], T), P(5.4, -32, [5, 2.4], [2.4, 0], [1.2, -4.8, 2.6], T), P(3.8, -52, [5.8, 4.2], [4, 1.4], [.6, -5, 2], T), P(2.2, -74, [5.8, 3.4], [5, 1.8], [.4, -5, .6], T), P(1.6, -86, [4, 0], [5.8, .3], [.4, -4.8, -.4], T)],
      m: [P(5.9, 22, [3, 0], [-3.2, 1.2], [4.8, -2, 1.6], [4.8, 2, 1.6]), P(5.6, 6, [2.4, 0], [-2.2, .2]), P(4.6, -10, [3.6, 0], [1.4, 0]), P(2.8, -24, [4.6, .4], [3.8, 0]), P(1.6, -48, [5.6, .6], [5, .2]), P(1.3, -76, [5.8, .2], [4.4, 0])],
      on: [[0, 0], [0, 0], [-.4, 0], [-1.2, 0], [-1.8, 0], [-2, 0]], at: [[-10, 0], [-6.4, .2], [-6.8, .3], [-7, .5], [-7, .8], [-6.6, 1]], turn: 0, hold: ["", "sho", "sho", "sho", "sho", "chest"] },
    // Slung: he plants, leans back and swings the runner round him, off his feet and into the grass behind.
    sling: { t: [0, .11, .23, .35, .47, .6, .76], hit: 1, end: ["front", "up"],
      r: [P(5.9, 12, [3.4, 0], [-3.2, 1.6], [2.6, -1.6, -2], T), P(5.6, 6, [3.2, 0], [-2, .8], [2.8, -3.6, -.2], T), P(5.4, 14, [1.8, .6], [-4, 1.6], [2, -5, 1], T, { tilt: 10 }), P(5, 30, [-3.6, 1.4], [-5, 2.6], [2.6, -4.6, 1.6], T, { up: .8 }), P(3.6, 58, [-5.4, 2.6], [-5.8, 4], [4.6, -2.8, -.6], T, { up: .6 }), P(1.8, 84, [-6.2, 1.8], [-6, 3], [4.8, -2, -.8], T), P(1.3, 88, [-6.2, .3], [-6.2, .5], [4.4, -2, -.4], T)],
      m: [P(5.6, 28, [3, 0], [-2.8, .8], A, B), P(4.8, 18, [2.4, 0, -2.4], [-2.2, 0, 2.4]), P(4.4, -8, [3, 0, -2.6], [-.8, 0, 2.6]), P(4.2, -14, [3.2, 0, -2.8], [-.6, 0, 2.8]), P(4.2, 16, [2.4, 0, -2.8], [-1.8, 0, 2.6]), P(3.6, 44, [2, 0, -2.4], [-3.4, .2, 2.2], [4.4, -1, -1.8], [4.4, 1, -1.8]), P(4, 36, [1.8, 0, -2.4], [-3, .2, 2.2], [2.4, -1.2, -3.4], [2.4, 1.2, -3.4])],
      on: [[0, 0], [0, 0], [1.6, .6], [2, 1.6], [-1, 1.8], [-4, 1], [-4.6, .8]], at: [[-9.5, 0], [-5.4, 0], [-4.6, -2.6], [-.4, -4], [5, -2.6], [9.4, -1.2], [10.2, -1]], turnR: [0, 0, 50, 110, 160, 180, 180], turn: [0, 0, 20, 80, 150, 180, 180], hold: ["", "waist", "waist", "waist", "waist", "", ""] },
    // On his back and he keeps going: carries him, legs trailing, bends lower with every step and is wrestled down.
    ride: { t: [0, .12, .26, .4, .54, .68, .82, .98], hit: 1, end: ["front", "front"], go: .9, top: [0, 0, 0, 0, 0, 1, 1, 1],
      r: [P(5.9, 14, [3.6, 0], [-3.4, 1.8], [2.6, -1.6, -2], T), P(5.4, 24, [-2, 0], [2.8, 1.4], [3, -1.4, -2], T), P(5.2, 30, [3.2, 1], [-3, 0], [3.2, -1.2, -2], T), P(5, 36, [-2.6, 0], [3.2, .8], S, T), P(4.6, 42, [3, .4], [-3.4, 0], S, T), P(3.6, 58, [-1.8, 0], [-4.2, .4], [4.4, -1.4, -3], T), P(2.2, 78, [-4.6, .2], [-5.4, .6], [4.6, -1.6, -1.6], T), P(1.3, 88, [-6, .2], [-6.2, .3], S, T)],
      m: [P(5.8, 30, [3, 0], [-3.2, 1.2], [4.8, -2.2, .8], [4.8, 2.2, .8]), P(5.8, 34, [-2.6, .4], [-4.6, 1]), P(5.8, 40, [-4.4, .4], [-3.4, .2]), P(5.6, 44, [-4, .2], [-5.2, .8]), P(5.2, 50, [-5.4, .6], [-4.4, .2]), P(4.4, 64, [-5.4, .4], [-5.8, 1]), P(3.4, 80, [-5.8, .6], [-6.2, 1.2]), P(2.8, 86, [-6, .3], [-6.2, .5])],
      on: [[0, 0], [0, 0], [.8, 0], [1.8, 0], [2.8, 0], [3.6, 0], [4.2, 0], [4.4, 0]], at: [[-10, 0], [-5, .1], [-5, .1], [-5.2, .1], [-5.2, .1], [-5, 0], [-5.2, -.2], [-5.6, -.4]], turn: 0, hold: ["", "sho", "sho", "sho", "chest", "chest", "chest", "chest"] },
    // One holds him up, the next comes in high from behind, a third at the legs, and the whole heap tips over.
    gang: { t: [0, .11, .25, .4, .56, .72, .88], hit: 1, top: [1, 1, 1, 1, 1, 0, 0], end: ["front", "front", "front", "front"], go: .7,
      r: [P(5.6, 20, [3.2, 0], [-3.2, 1.4], [2.6, -1.4, -2], T), P(5.4, 14, [2.4, 0], [-2.8, .4], [3.4, .2, -1.4], T), P(5.8, 6, [-1.8, 1.4], [2, .2], S, T), P(5.6, 12, [2, .2], [-2.4, 1.4], S, T), P(4.8, 28, [-.6, 0], [-2.8, .2], S, T), P(3, 60, [-3.6, .2], [-4.6, .4], S, T), P(1.9, 86, [-5.8, .4], [-6.2, .5], S, T)],
      m: [P(4.8, 36, [2.8, 0], [-2.6, .5], A, B), P(4.6, 40, [-1.4, 0], [2, 0]), P(4.8, 38, [-3.4, .2], [.6, 0]), P(4.6, 40, [.8, 0], [-3.4, .4]), P(3.6, 48, [-3, 0], [-3.8, .2]), P(2, 70, [-4.8, .2], [-4.6, .2]), P(1.3, 88, [-5.8, .3], [-6, .2])],
      on: [[0, 0], [0, 0], [.2, 0], [.2, 0], [.8, 0], [2, 0], [2.6, 0]], at: [[9.5, 0], [6.4, .2], [6.2, .3], [6.4, .4], [6.8, .7], [6.6, 1.2], [6, 1.6]], turn: 180, hold: ["", "waist", "waist", "waist", "hips", "hips", "thighs"],
      two: { top: [0, 0, 0, 0, 1, 1, 1], r: [P(5.8, 26, [3, 0], [-3.2, 1], [4.8, -2.2, .8], [4.8, 2.2, .8]), P(5.8, 26, [-1.8, 0], [2.6, .6], [4.8, -2.2, .8], [4.8, 2.2, .8]), P(5.8, 26, [2.2, 0], [-3, .5]), P(5.8, 32, [-2.6, .2], [-4, .8]), P(5.4, 46, [-4.4, .6], [-5, 1.6]), P(4.4, 68, [-5.6, 1], [-5.8, 2]), P(3.6, 84, [-5.8, .6], [-6.2, 1])], at: [[-13, 0], [-9.4, 0], [-5.6, -.1], [-5.2, -.2], [-5, -.3], [-4.8, -.6], [-5, -.8]], turn: 0, hold: ["", "", "sho", "sho", "sho", "chest", "chest"] },
      three: { r: [P(5.2, 34, [3, 0], [-3.2, 1], A, B), P(5, 36, [-2, 0], [2.6, .6], A, B), P(4.6, 46, [2.6, 0], [-3.4, .6], A, B), P(3.4, 66, [-4, .2], [-4.8, .8]), P(2.4, 78, [-5.4, .4], [-5.8, 1]), P(1.6, 86, [-6, .3], [-6, .8]), P(1.3, 88, [-6.2, .2], [-6.2, .3])], at: [[-16, 5], [-13.4, 4], [-10.6, 3], [-8.4, 2.2], [-8.2, 2], [-8.8, 2], [-9.4, 2]], turn: 0, hold: ["", "", "", "thighs", "thighs", "knees", "knees"] } },
    // The quarterback between two of them: one high from in front, one low from behind. He folds like a chair.
    fold: { t: [0, .1, .2, .33, .47, .64], hit: 1, end: ["front", "front", "front"], pop: 1, top: [1, 0, 0, 0, 1, 1],
      r: [P(6, 4, [1.4, 0], [-1.6, 0], [2.4, 1.2, -1.6], T), P(5.8, -6, [2, .2], [-1, .4], [3, -1.8, 1], T, { nod: 1 }), P(5.4, 10, [3, 1.6], [2.2, .6], [4, -1, .4], T, { up: .8 }), P(4, 32, [3.2, .6], [2.4, .2], [4.4, -.6, -1], T), P(2.6, 58, [1, 0], [-1.4, 0], [4.4, -.8, -2.4], T), P(1.4, 86, [-3.6, .2], [-5, .3], S, T)],
      m: [P(5.6, 26, [3, 0], [-3, .8], [4.8, -2.2, .6], [4.8, 2.2, .6]), P(5.4, 32, [-1.6, 0], [-3.8, .4]), P(5.6, 34, [-3, .6], [-4, 1.2]), P(4.8, 46, [-2.8, 0], [-4.2, .4]), P(4, 62, [-4.4, .2], [-5, .6]), P(3, 82, [-5.6, .3], [-6, .6])],
      on: [[0, 0], [0, 0], [0, 0], [-.4, 0], [-.6, 0], [-.8, 0]], at: [[9.6, 0], [6.4, -.1], [5.8, -.2], [6, -.3], [6.6, -.5], [7.6, -.8]], turn: 180, hold: ["", "sho", "sho", "sho", "chest", "chest"],
      two: { r: [P(4.6, 56, [-3.2, .2], [-4.8, 1.2], A, B), P(3.8, 70, [-5, .8], [-5.6, 1.6]), P(3, 74, [-5.4, .6], [-5.8, 1.6]), P(2, 80, [-5.8, .4], [-6, 1.2]), P(1.5, 86, [-6, .3], [-6.2, .6]), P(1.3, 88, [-6.2, .2], [-6.2, .3])], at: [[-12.5, 0], [-8.4, .2], [-7.4, .3], [-7.4, .4], [-8, .5], [-9, .6]], turn: 0, hold: ["", "hips", "thighs", "thighs", "thighs", "knees"] } },
    // ---- misses. Only the tackler: the runner is on his way.
    // Flat out for a man who is not there any more: arms shut on nothing.
    air: { t: [0, .08, .18, .3, .46], lone: 1, m: [P(4.6, 56, [-3, .2], [-4.8, 1.4], [5, -2.8, .4], [5, 2.8, .4], { up: .8 }), P(3.6, 80, [-6, 2.8], [-6, 4.4], [5.8, -1.6, .4], [5.8, 1.6, .4], { up: 1.6 }), P(2, 88, [-6.3, 3], [-6.3, 4.6], [4.4, 1.8, -.4], [4.4, -1.4, -.6], { up: .4 }), P(1.3, 88, [-6.3, 1.2], [-6.3, 2.4], [2.6, 2.2, -.4], [2.8, -1.8, -.6]), P(1.3, 86, [-6.3, .2], [-6.3, .3], [2.4, -1.2, -1], [2.4, 1.2, -1])], on: [[0, 0], [1, 0], [3, 0], [4.4, 0], [5, 0]] },
    // Runs into him high without arms and is thrown back off him: heels, seat, one hand behind him.
    bounce: { t: [0, .07, .17, .29, .44], lone: 1, pop: 1, m: [P(5.4, 30, [2.6, 0], [-3, .6], [3, .6, -1], [3.4, -1, -.6]), P(5.6, -8, [2.8, 1], [.8, 0], [3.4, -3, 1.6], [3.4, 3, 1.6], { up: .6 }), P(4.8, -26, [4.2, 1.6], [1.8, 0], [2, -4.6, 2], [2, 4.6, 2]), P(2.4, -36, [4.8, 1.8], [4, .6], [-1, -3.6, -1.6], [-.6, 3.8, -.4]), P(1.4, -30, [5, .2], [3.6, 0], [-2, -2.4, -4.4], [-1.6, 2.6, -4.4])], on: [[0, 0], [-1, 0], [-3.4, 0], [-5.4, 0], [-6, 0]] },
    // One arm across him, no shoulder: it is dragged round, he is spun and drops to his knees.
    arm: { t: [0, .09, .2, .33, .5], lone: 1, m: [P(5.2, 24, [2.8, 0], [-3, .6], [5.4, -3.4, .6], [2.4, 1.6, -2]), P(5, 30, [1.8, 0], [-3.6, .6], [6.4, -.6, .8], [1.4, 2.6, -1.6], { sh: 24 }), P(4.4, 40, [2.4, 0], [-4, 1], [5.6, 3, .6], [-1, 3.4, -.6], { sh: 46, tilt: 10 }), P(2.9, 48, [.8, 0], [-3.8, .3], [4, 3, -2], [.6, 2.6, -3], { sh: 28 }), P(2.7, 42, [-3, .2], [-3.4, .2], [2.6, -.8, -4], [2.6, .8, -4])], on: [[0, 0], [.8, 0], [2.4, 0], [3.4, 0], [3.6, 0]] },
    // A hand on the heel at full stretch. The runner stumbles and keeps his feet (that part is in carry.mjs).
    slap: { t: [0, .08, .18, .3, .48], lone: 1, m: [P(4, 68, [-4.8, .8], [-5.6, 2.4], [2, -2.6, -1.4], [6.2, .4, -1], { up: 1 }), P(2.4, 84, [-6, 2.4], [-6.2, 3.8], [1.4, -2.8, -1], [7, 0, -1.2], { up: .4, far: 1.15 }), P(1.4, 88, [-6.3, 1.6], [-6.3, 2.6], [2, -2.6, -.4], [6.8, -1.2, -.2], { far: 1.1 }), P(1.3, 88, [-6.3, .4], [-6.3, .8], [2.4, -2.6, -.4], [6, -1, -.3]), P(1.3, 84, [-6.3, .2], [-6.3, .3], [2.4, -1.4, -1.2], [3.8, 1.2, -1.2])], on: [[0, 0], [1.4, 0], [3, 0], [3.8, 0], [4, 0]] },
  };
  // Ball in the left arm: the same picture turned around.
  const flip = (b) => { const y = ([a, c, d]) => [a, -c, d], l = b.L, a = b.la; b.L = y(b.R); b.R = y(l); b.la = y(b.ra); b.ra = y(a); for (const k of ["sh", "hip", "tilt", "roll"]) if (b[k]) b[k] *= -1; if (b.ball === "tr") b.ball = "tl"; };
  const rows = (q, w) => w === "r" || w === "m" ? K[q][w] : K[q][w].r;
  // n counts in halves, so there is one picture in between each pair. m.q: which tackle, m.w: which man. m.g: where his hands are, from each shoulder, when they are on the runner.
  function duo(b, n, m) {
    const l = rows(m.q, m.w), i = Math.min(l.length - 1, n >> 1), a = l[i], c = l[Math.min(l.length - 1, i + 1)], u = n % 2 / 2;
    for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) { const x = a[k] ?? b[k] ?? 0, y = c[k] ?? b[k] ?? 0; b[k] = Array.isArray(x) ? mix(x, y, u) : lerp(x, y, u); }
    if (b.far) b.farL = b.far;
    if (m.g) { b.la = m.g.slice(0, 3).map((v) => v / 2); b.ra = m.g.slice(3).map((v) => v / 2); b.far = b.farL = 1.12; }
    if (m.ball) b.ball = "tr"; if (m.c < 0) flip(b);
  }
  // Where his joints are for a pose: hips, chest, shoulders, knees, feet, as [to the right on the screen, away from us, up].
  const turn = (f, s, a) => { const c = Math.cos(a * RAD), q = Math.sin(a * RAD); return [f * q + s * c, f * c - s * q]; };
  function joints(b, yaw) {
    const z = b.z + b.up, le = turn(Math.sin(b.lean * RAD), 0, yaw), si = turn(0, Math.sin(b.tilt * RAD), yaw), ha = yaw + b.hip, sa = yaw + b.sh, tall = 6.6 * Math.cos(b.lean * RAD) * Math.cos(b.tilt * RAD), chest = [(le[0] + si[0]) * 6.6, (le[1] + si[1]) * 6.6, z + tall], roll = Math.sin(b.tilt * RAD);
    const foot = [b.L, b.R].map((v) => [...turn(v[0], v[1], ha), v[2] + b.up]), hip = [0, 0, z], fw = turn(1, 0, ha);
    return { hip, chest, foot, knee: foot.map((f) => { const d = Math.min(1, Math.hypot(f[0], f[1], f[2] - z) / 6.7), o = 2.6 * Math.sqrt(1 - d * d); return [f[0] / 2 + fw[0] * o, f[1] / 2 + fw[1] * o, (f[2] + z) / 2]; }), sho: [-4, 4].map((s) => { const q = turn(0, s, sa); return [chest[0] + q[0], chest[1] + q[1], chest[2] - .6 - Math.sign(s) * 3.6 * roll]; }), sa };
  }
  return { K, duo, joints, turn };
}

// ---- which one, where everybody is, and where the hands go. $names are the game's own.
export function tackleHelpers() {
__bd.POSE.duo = __tcBook.duo;
let __tcLast = [];   // what the last two were, so the same one seldom comes twice in a row
const __tcBase = () => ({ z: 6.4, lean: 4, tilt: 0, hip: 0, sh: 0, head: 0, nod: 0, L: [0, -2, 0], R: [0, 2, 0], la: [.6, -.8, -5.6], ra: [.6, .8, -5.6], ball: "", up: 0 });
const __tcMix = (a, b, u) => a + (b - a) * u;
// c: from which side (0 front, 1 side, 2 behind). is: what is true of this one (see the words in tackles.pick).
function __tcPick(c, is, job, star, sack, luck) {
  const S = __tc, w = S.pick.map((x) => {
    if (x.if && !is[x.if]) return 0; let n = sack ? x.sack?.[c] ?? 0 : [x.f, x.s, x.b][c]; if (!n) return 0;
    if (x.k === "line" && is.edge) n *= 2; n *= x.by?.[job] ?? 1; if (star) n *= x.star ?? 1; if (is.late) n *= x.late ?? 1;
    return n * (__tcLast[0] === x.k ? S.again[0] : __tcLast[1] === x.k ? S.again[1] : 1);
  });
  let r = luck * w.reduce((a, b) => a + b, 0), k = c ? "drag" : "wrap"; for (let i = 0; i < w.length; i++) if (w[i] && (r -= w[i]) < 0) { k = S.pick[i].k; break; }
  if (S.only) k = S.only; __tcLast = [k, __tcLast[0]]; return k;
}
// From the seconds since he was caught to the time in the book: the tackler gets there first, then the held beat, then the lost time is made up.
function __tcAt(H, x) {
  const c = H.q.t[1], t = H.meet, y = x - t, b = __tc.beat[H.k] ?? 0; if (y < 0) return x * c / t;
  return y < b ? c : c + y - b * Math.max(0, 1 - (y - b) / __tc.after);
}
const __tcStep = (t, y) => { let i = 0; while (i < t.length - 1 && y >= t[i + 1]) i++; return [i, i === t.length - 1 ? 0 : Math.min(1, Math.max(0, (y - t[i]) / (t[i + 1] - t[i])))]; };
const __tcPic = (t, y) => { const [i, u] = __tcStep(t, y); return 2 * i + (u >= .5 ? 1 : 0); };
const __tcList = (l, t, y) => { if (!Array.isArray(l)) return l ?? 0; const [i, u] = __tcStep(t, y), a = l[i], c = l[Math.min(l.length - 1, i + 1)]; return Array.isArray(a) ? a.map((v, j) => __tcMix(v, c[j], u)) : __tcMix(a, c, u); };
const __tcOf = (H, w) => w === "m" ? { at: H.q.at, turn: H.q.turn, hold: H.q.hold, top: H.q.top } : H.q[w];
// How many yards one step of the skeleton is at a spot on the field: [across, away]. The camera squeezes the grass, so the two differ.
function __tcYard(p, e) { const a = $proj(p[0], p[1], 0), c = $proj(p[0], p[1] + 1, 0), px = (e && __rbSeen.get(e)?.px || __rbPx(a[2])) / $dpr / (__tc.unit / __rbCfg.size), k = a[1] - c[1]; return [px / a[2], px / (Math.abs(k) < 1 ? 1 : k)]; }
// How far the runner, or one of the others, is from where the runner really is, in yards.
function __tcOn(H, y, p) { const u = __tcYard(p, H.run), o = __tcList(H.q.on, H.q.t, y); return [H.s * o[0] * u[0], o[1] * u[1]]; }
function __tcOff(H, w, y, p) { const u = __tcYard(p, H.run), a = __tcList(__tcSpots(H, w), H.q.t, y), o = __tcList(H.q.on, H.q.t, y); return [H.s * (a[0] + o[0]) * u[0], (a[1] + o[1]) * u[1]]; }
// The grass the men on the ground take up, in yards from where the runner goes down: left, right, and how far away from us.
function __tcZone(H, at) {
  if (H.zone) return H.zone; const u = __tcYard(at, H.run)[0], z = [0, 0, 0]; let n = 0;
  for (const w of ["r", "m", "two", "three"]) {
    if (w.length > 1 && !(H[w] && H.q[w])) continue; const p = w === "r" ? __tcOn(H, 9, at) : __tcOff(H, w, 9, at), end = __tcEnd(H, w), way = (end === "up" ? 0 : end === "back" ? -1 : 1) * Math.sign(Math.sin(__tcYaw(H, w, 9) * Math.PI / 180)) * u, head = p[0] + 11 * way, feet = p[0] - 6 * way;
    z[0] = Math.min(z[0], head, feet); z[1] = Math.max(z[1], head, feet); z[2] += p[1]; n++;
  }
  z[2] /= n; return H.zone = z;
}
// Somebody standing where the men on the ground are takes a few steps out of the way, the shortest way out, so nobody stands on anybody. C: seconds, x: since when he may.
function __tcRoom(e, H, at, C) {
  const z = __tcZone(H, at), r = __tc.room, L = z[0] - r.side, R = z[1] + r.side, B = z[2] + r.back, F = z[2] - r.front, dx = e.p[0] - at[0], dy = e.p[1] - at[1], out = { l: dx - L, r: R - dx, b: B - dy, f: dy - F };
  if (Math.min(out.l, out.r, out.b, out.f) <= 0) return [0, 0];
  let m = (H.rooms ??= new Map()).get(e); if (!m) { const w = ["b", "l", "r", "f"].sort((a, b) => out[a] - out[b])[0]; H.rooms.set(e, m = { w, t: C, dt: Math.max(.4, out[w] / r.pace) }); }
  const side = m.w === "l" || m.w === "r", edge = side ? Math.min(out.b, out.f) : Math.min(out.l, out.r), k = out[m.w] * Math.min(1, edge / .5) * __hiEase((C - m.t) / m.dt);
  return m.w === "l" ? [-k, 0] : m.w === "r" ? [k, 0] : [0, m.w === "b" ? k : -k];
}
// While he does that he takes steps.
function __tcAside(e, H, s, C) {
  const m = H?.rooms?.get(e); if (!m || C > m.t + m.dt || C < m.on || !m.on && (s.v > 1.5 || !["ready", "stand", "shuffle", "pedal", "slide", "brake", "set"].includes(s.now?.p))) return null;
  m.on ??= C;   // from then on, so the replay shows the same
  const go = { l: -90, r: 90, b: 0, f: 180 }[m.w], yaw = s.yaw ?? go; return { p: "slide", f: Math.floor((C - m.t) * 13) % 8, m: { d: ((Math.round(__bdDiff(go, yaw) / 45) * 45) + 360) % 360 }, face: yaw, quick: 500 };
}
const __tcSnap = (a) => ((Math.round(a / 22.5) * 22.5 % 360) + 360) % 360;
function __tcYaw(H, w, y) { return H.stage + H.s * (w === "r" ? __tcList(H.q.turnR ?? 0, H.q.t, y) : __tcList(__tcOf(H, w).turn, H.q.t, y)); }
// The runner's picture.
function __tcRunner(H, x, c) { const y = __tcAt(H, x); return H.q.plunge ? { p: "plunge", f: __caAt("fall", x), m: { c, out: 1 } } : { p: "duo", f: __tcPic(H.q.t, y), m: { q: H.k, w: "r", ball: 1, c } }; }
// The hands: on the part of him the book says, wherever that is in both pictures right now. One arm goes round the near side of him, one round the far side.
function __tcGrip(H, w, y, n, yaw, run, ryaw, spots = __tcSpots(H, w), gap) {
  const o = __tcOf(H, w), i = n >> 1, name = o.hold?.[i]; if (!name || n % 2 && !o.hold[i + 1]) return null;   // about to let go
  const J = __tcBook.joints, r = __tcBase(), b = __tcBase(); __bd.POSE[run.p](r, run.f, run.m, ryaw); __bd.POSE.duo(b, n, { q: H.k, w });
  const R = J(r, ryaw), B = J(b, yaw), at = __tcList(spots, H.q.t, y), dx = at[0] * H.s, dy = at[1], face = Math.sign(Math.sin(yaw * Math.PI / 180)) || 1, mid = (a, c, u) => a.map((v, j) => __tcMix(v, c[j], u)), out = [];
  const back = R.foot[0][0] * H.s < R.foot[1][0] * H.s ? 0 : 1, near = B.sho[0][1] < B.sho[1][1] ? 0 : 1;
  for (let h = 0; h < 2; h++) {
    const close = h === near, side = close ? -1 : 1; let p, wide = 1.9, round = 1.4;
    if (name === "waist") p = mid(R.hip, R.chest, .28); else if (name === "hips") p = mid(R.hip, R.chest, .05); else if (name === "chest") p = mid(R.hip, R.chest, .7);
    else if (name === "sho") { p = R.sho[(R.sho[0][1] < R.sho[1][1]) === close ? 0 : 1]; wide = .3; round = 1; }
    else if (name === "thighs") p = mid(R.hip, mid(R.knee[0], R.knee[1], .5), .6); else if (name === "knees") p = mid(R.knee[0], R.knee[1], .5);
    else { p = R.foot[back]; p = [p[0], p[1], p[2] + .9]; wide = .6; round = close ? .4 : -.4; if (name === "heel" && !close) { const q = b.la; out[h] = h ? b.ra : q; continue; } }
    const z = Math.max(.3, p[2]), k = __tcMix(.6, .34, Math.min(1, z / 5)), d = p[1] + side * wide - dy / k, S = B.sho[h], X = p[0] + face * round - dx - S[0], Y = d - S[1], C = Math.cos(B.sa * Math.PI / 180), Q = Math.sin(B.sa * Math.PI / 180);
    let v = [X * Q + Y * C, X * C - Y * Q, z - S[2]]; const l = Math.hypot(...v), most = 7.2; if (l > most) { gap?.push([X * (1 - most / l), Y * (1 - most / l) * k, l - most]); v = v.map((q) => q * most / l); } out[h] = v;
  }
  return [...out[0], ...out[1]].map((v) => Math.round(v * 2));
}
// Where he stands from the runner in each picture. When his hands would not get there from the spot in the book, he comes that much closer: men are turned a little differently every time.
function __tcSpots(H, w) {
  const o = __tcOf(H, w); if (H.spots?.[w]) return H.spots[w]; const l = o.at.map((v) => [...v]), t = H.q.t;
  if (o.hold) for (let i = 0; i < t.length; i++) for (let r = 0; r < 4 && o.hold[i]; r++) {
    const gap = [], run = H.q.plunge ? { p: "plunge", f: __caAt("fall", t[i]), m: { c: 1, out: 1 } } : { p: "duo", f: 2 * i, m: { q: H.k, w: "r", ball: 1, c: 1 } };
    __tcGrip(H, w, t[i], 2 * i, __tcSnap(__tcYaw(H, w, t[i])), run, __tcSnap(__tcYaw(H, "r", t[i])), l, gap); if (!gap.length) break;
    const m = gap.reduce((a, b) => a[2] > b[2] ? a : b); l[i][0] += H.s * m[0]; l[i][1] += m[1];
  }
  return (H.spots ??= {})[w] = l;
}
// One of the men who bring him down: picture, hands, facing.
function __tcMan(H, w, x, c) {
  const y = __tcAt(H, x), n = __tcPic(H.q.t, y), yaw = __tcSnap(__tcYaw(H, w, y)), meet = w === "m" ? H.meet : H.meet + .12, u = Math.min(1, x / meet), o = __tcOf(H, w), top = Array.isArray(o.top) ? o.top[n >> 1] : o.top ?? 0;
  const run = __tcRunner(H, x, c), g = u < 1 ? null : __tcGrip(H, w, y, n, yaw, run, __tcSnap(__tcYaw(H, "r", y))), from = w === "m" ? H.face : H[w + "Face"];
  return { p: "duo", f: n, m: { q: H.k, w, ...(g ? { g } : {}) }, face: u < 1 ? __hiTurn(from, yaw, u) : yaw, exact: 1, low: n > 2 * (H.q.t.length - 3) ? 1 : 0, arm: !top && g ? 1 : 0, H };
}
function __tcTop(H, w, T) { const y = __tcAt(H, T - H.t), o = __tcOf(H, w).top, on = Array.isArray(o) ? o[__tcPic(H.q.t, y) >> 1] : o; return on ? 3 : 1; }
const __tcEnd = (H, w) => H.q.end[{ r: 0, m: 1, two: 2, three: 3 }[w]];
// Drawn right after the runner: the arm that goes round the near side of him, or he would hide it and nobody would be holding him.
function __tcOver(H, u) { for (const a of H.arms ?? []) __rbBlit(a[0], a[1], a[2], a[3], __rb.CX, __rb.FOOT, false); H.arms = null; }
// The bang: a ring of light bits, a little dust, and on a big one his chin strap comes loose and flies off in a bow.
function __tcBang(H, x, foot, u) {
  if (!H.q.pop) return; const y = x - H.meet; if (y < 0 || y > .75) return; const big = H.k === "hit" || H.k === "blind" || H.k === "line";
  const back = H.q.turn === 180 ? 1 : -1, dot = (a, b, c, w = 1) => { $ctx.fillStyle = c; $ctx.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(u * w)), Math.max(1, Math.round(u * w))); };
  const spot = __hiPath(H, H.t + H.meet) ?? H.a, at = $proj(spot[0], spot[1], .1), F = at[0], G = at[1], X = F + H.s * back * 2.4 * u, Y = G - 12 * u; $ctx.save();   // it stays where they met
  if (y < .2) { const r = (big ? 5 : 4) + 42 * y, n = big ? 9 : 7; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + .3; dot(X + Math.cos(a) * r * u, Y + Math.sin(a) * r * .85 * u, i % 2 ? "#fff6c8" : "#ffffff", y < .1 ? 1.7 : 1.1); } }
  if (y > .03 && y < .4) for (let i = 0; i < 6; i++) { const q = (y - .03) / .37, sd = i % 2 ? 1 : -1; dot(F + sd * (3 + i * 1.2 + q * (6 + i)) * u, G - (1 + Math.sin(Math.min(1, q) * Math.PI) * (1.5 + i % 3)) * u, i % 3 ? "#a9d38c" : "#cfe0b4", 1.2 - q * .5); }
  if (big && y > .02) { const q = (y - .02) / .6, on = Math.min(1, q), a = X + -H.s * back * (2 + 13 * on) * u, b = Math.min(G, Y - 5 * u - (9 * 4 * on * (1 - on) - 15 * on * on) * u); dot(a, b, "#ffffff", 1); dot(a + u * (Math.floor(y * 16) % 2 ? 1 : 0), b + u * (Math.floor(y * 16) % 2 ? 0 : 1), "#ffffff", 1); dot(a + u, b + u, "#b8bec6", 1); }
  $ctx.restore();
}
// ---- a man who missed. Which way he misses goes by his job and where he came from.
const __tcMissed = new WeakMap();
function __tcMiss(e, P, T) {
  const W = e.whiff; if (!W || T < W.t0 - .001) return null; let M = __tcMissed.get(W); if (M !== undefined) return M;
  const k = P.ru ?? P.mv?.k ?? P.mv?.ret, c = $game.car ?? k?.who, z = k?.ca?.mv.findLast((m) => m.d === e && Math.abs(m.t - W.t0) < .3), l = (n) => __hiLuck(P, n + P.ents.indexOf(e) * 3.7 + Math.round(W.t0 * 30));
  if (!c || z && !["stumble", "juke", "dead", "spin", "jump"].includes(z.k)) { __tcMissed.set(W, null); return null; }
  const at = __hiAt(P, e, W.t0), to = __hiAt(P, c, W.t0), v = __hiVel(P, c, W.t0), go = __bdAng(...v), from = __bdAng(at[0] - to[0], at[1] - to[1]), w = Math.abs(__bdDiff(from, go)); let q;
  if (z && z.k !== "stumble") { if (l(1) > __tc.miss.air) { __tcMissed.set(W, null); return null; } q = "air"; }
  else q = e.lab === "DL" || w < 50 ? (l(2) < .6 ? "bounce" : "arm") : w < 105 ? (l(2) < .6 ? "arm" : "slap") : l(2) < .7 ? "slap" : "arm";
  if (__tc.onlyMiss) q = __tc.onlyMiss;
  const face = from + 180, d = Math.sin(face * Math.PI / 180), s = Math.abs(d) > .25 ? Math.sign(d) : Math.abs(v[0]) > 1 ? Math.sign(v[0]) : l(3) < .5 ? -1 : 1, t = Math.abs(__bdDiff(face, 0));
  __tcMissed.set(W, M = { q, t: W.t0, s, face, stage: s * __bdLim(t, 67.5, 112.5), up: W.up }); return M;
}
function __tcMissLook(e, P, T) {
  const M = __tcMiss(e, P, T); if (!M || T >= M.up - .5) return null; const K = __tcBook.K[M.q], x = T - M.t, n = __tcPic(K.t, x);
  return { p: "duo", f: n, m: { q: M.q, w: "m" }, face: __hiTurn(M.face, M.stage, x / .1), exact: 1, low: n > 4 ? 1 : 0, eyes: M.q === "bounce" || n < 6 ? void 0 : 0 };
}
// He slides or is thrown a little way, and is back where the game has him by the time he runs again.
function __tcMissMove(e, P, T) {
  const M = __tcMiss(e, P, T); if (!M || T > M.up + .3) return null; const K = __tcBook.K[M.q], u = __tcYard(e.p), o = __tcList(K.on, K.t, T - M.t), k = 1 - __hiEase((T - M.up + .5) / .8); return [M.s * o[0] * u[0] * k, 0];
}
}
