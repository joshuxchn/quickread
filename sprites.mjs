// Sizes, letters, frame counts and the ball for the pixel graphics. The players themselves are drawn in bodies.mjs.
// The animation recipe (small figures, few frames) follows Retro Bowl. See RETRO.md.
//
// `sprites` is pasted into the game as text, so it must not use anything outside itself.
export function sprites() {
  const W = 46, HT = 44, CX = 23, FOOT = 34;
  const FONT = {
    0: "75557", 1: "26227", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71122", 8: "75757", 9: "75717",
    A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11153",
    K: "55655", L: "44447", M: "57755", N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222",
    U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
  };
  const FRAMES = { run: 6, reach: 6, stand: 1, ready: 2, three: 1, block: 2, aim: 2, cock: 3, hitch: 4, throw: 2, jump: 5, dive: 3, fall: 2, point: 6, td: 2,
    layout: 4, tip: 4, scoop: 4, toe: 4, onehand: 5, swat: 4, rip: 3, hit: 3, wave: 2, give: 2, take: 1 };
  const FPS = { run: 8, reach: 8, ready: 2, block: 4, aim: 6, jump: 8, dive: 8, fall: 3, point: 4, td: 4, onehand: 8, wave: 5 };

  // Ball in the air: 8 directions, 4 frames of spiral.
  function rasterBall(dir, spin) {
    const n = 11, m = 5, g = new Array(n * n).fill(""), a = dir * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x - m) * c + (y - m) * s, v = -(x - m) * s + (y - m) * c;
      if ((u / 4.2) ** 2 + (v / 2.5) ** 2 > 1) continue;
      const lace = spin < 3 && Math.abs(v - (spin - 1) * 1.3) < .55 && Math.abs(u) < 1.8;
      g[y * n + x] = lace || (Math.abs(Math.abs(u) - 2.9) < .5 && Math.abs(v) < 1.6 && spin % 2 === 0) ? "L" : v > .9 ? "f" : "F";
    }
    return g.map((c, i) => c || ((i % n && g[i - 1]) || (i % n < n - 1 && g[i + 1]) || g[i - n] || g[i + n] ? "o" : ""));
  }
  return { FONT, W, HT, CX, FOOT, FRAMES, FPS, rasterBall, BALL: 11 };
}
