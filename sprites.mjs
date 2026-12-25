// Pixel players for the daily game: our own drawings, made in code (no image files).
// The animation recipe (small figures, few frames, slow frame rates) follows Retro Bowl. See RETRO.md.
// Every pose is drawn from behind ("b"), from the front ("f") and from the side ("s", facing right).
//
// `sprites` is pasted into the game as text, so it must not use anything outside itself.
export function sprites() {
  const W = 40, HT = 38, CX = 20, FOOT = 34;
  const FONT = {
    0: "75557", 1: "26227", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71122", 8: "75757", 9: "75717",
    A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11153",
    K: "55655", L: "44447", M: "57755", N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222",
    U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
  };
  // H/h helmet, S stripe, J/j jersey, N number, P/p trousers, K/k skin, C/c socks, B shoes, M face mask, E eye, F/f ball, L laces, R/w hat
  const HEAD = {
    b: ["..HSH..", ".HHSHH.", "HHHSHHh", "HHHSHHh", "HHHSHhh", ".hhShh."],
    f: ["..HSH..", ".HHSHH.", "HHHSHHh", "HKEKEKh", "hMMMMMh", ".MKMKM."],
    s: ["..HHHH.", ".HSSSHH", "HHHHHHH", "HHHhKEK", "HHhKKMM", ".hhKMKM"],
  };
  // One full stride is six frames. Left foot height, right foot height, body height.
  const STRIDE = [[0, 3, 0], [0, 2, 1], [2, 0, 1], [3, 0, 0], [2, 0, 1], [0, 2, 1]];
  // Side view: knee and foot, measured from the hip, for the two legs.
  const LEG = [
    [[1, 3], [0, 6], [2, 3], [-2, 4]], [[-1, 3], [-4, 6], [3, 2], [3, 5]], [[-2, 3], [-5, 4], [2, 3], [5, 6]],
    [[2, 3], [-2, 4], [1, 3], [0, 6]], [[3, 2], [3, 5], [-1, 3], [-4, 6]], [[2, 3], [5, 6], [-2, 3], [-5, 4]],
  ];
  const FRAMES = { run: 6, reach: 6, stand: 1, ready: 2, three: 1, block: 2, aim: 2, cock: 3, hitch: 4, throw: 2, jump: 5, dive: 3, fall: 2, point: 6, td: 2,
    layout: 4, tip: 4, scoop: 4, toe: 4, onehand: 5, swat: 4, rip: 3, hit: 3, wave: 2, give: 2, take: 1 };
  const FPS = { run: 8, reach: 8, ready: 2, block: 4, aim: 6, jump: 8, dive: 8, fall: 3, point: 4, td: 4, onehand: 8, wave: 5 };

  function raster(pose, view, n, o) {
    const g = new Array(W * HT).fill("");
    const px = (x, y, c) => { x |= 0; y |= 0; if (c && c !== "." && x >= 0 && x < W && y >= 0 && y < HT) g[y * W + x] = c; };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const art = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => px(x + i, y + j, c)));
    const line = (x0, y0, x1, y1, c, w = 2) => {
      const k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= k; i++) box(Math.round(x0 + (x1 - x0) * i / k), Math.round(y0 + (y1 - y0) * i / k), w, 1, c);
    };
    let hatAt = null;
    const head = (v, x, y) => { art(HEAD[v], x, y); hatAt = [x, y]; };
    const text = (s, x, y) => {
      s = String(s || "").toUpperCase().slice(0, 2);
      const w = s.length * 4 - 1;
      x += Math.floor((8 - w) / 2);
      [...s].forEach((ch, i) => (FONT[ch] || "").split("").forEach((r, j) => {
        for (let b = 0; b < 3; b++) if (+r & (4 >> b)) px(x + i * 4 + b, y + j, "N");
      }));
    };
    // A ball held upright, or tucked away on its side.
    const ball = (x, y, flat) => flat ? art([".FFF", "FLLF", ".fff"], x, y) : art([".F.", "FLF", "FLF", ".f."], x, y);
    const both = (v) => v !== "s";

    // ---- upright figure seen from the back or the front ----
    const upright = (v, { up = 0, l = 0, r = 0, wide = 0, crouch = 0, la = "down", ra = "down", dx = 0, tuck = 0 }) => {
      const hip = FOOT - 6 - up + crouch, top = hip - 8, x = CX - 4 + dx, back = v === "b";
      const leg = (lx, raise, side) => {
        const f = FOOT - raise, out = wide * side, dark = raise > 1;
        for (let y = hip; y <= f; y++) {
          const left = f - y, s = Math.round(out * (y - hip) / Math.max(1, f - hip));
          box(lx + s, y, 3, 1, left < 1 || (back && dark && left < 2) ? "B" : left < 3 ? (dark ? "c" : "C") : dark ? "p" : "P");
        }
        if (!raise && !wide) px(lx + (side < 0 ? -1 : 3), f, "B");
      };
      const arm = (side, how) => {
        const s = side < 0 ? x - 2 : x + 8, y = top + 1;
        const at = (i, j, w, c) => box(side < 0 ? s + i : s + 2 - w - i, y + j, w, 1, c);
        if (how === "down") { at(0, 0, 2, "J"); at(0, 1, 2, "J"); at(0, 2, 2, "j"); at(0, 3, 2, "K"); at(0, 4, 2, "K"); at(0, 5, 2, "k"); }
        else if (how === "swing") { at(0, 0, 2, "J"); at(-1, 1, 2, "J"); at(-1, 2, 2, "K"); if (back) at(0, 3, 2, "K"); else { at(0, 3, 4, "K"); at(2, 2, 2, "K"); } }
        else if (how === "back") { at(0, 0, 2, "J"); at(-1, 1, 2, "J"); at(-1, 2, 2, "j"); at(-1, 3, 2, "K"); at(-1, 4, 2, "k"); }
        else if (how === "up") { at(0, 0, 2, "J"); at(0, -1, 2, "J"); at(0, -2, 2, "J"); at(0, -3, 2, "K"); at(0, -4, 2, "K"); at(0, -5, 2, "K"); at(1, -6, 2, "K"); }
        else if (how === "out") { at(-1, 0, 3, "J"); at(-3, 1, 3, "J"); at(-5, 1, 2, "K"); at(-6, 0, 2, "K"); }
        else if (how === "point") { at(-2, 0, 4, "J"); at(-6, 0, 4, "K"); at(-2, 1, 4, "j"); at(-7, -1, 2, "K"); }
        else if (how === "in") { at(0, 0, 2, "J"); at(0, 1, 2, "J"); at(0, 2, 3, "j"); if (!back) { at(0, 3, 2, "K"); at(0, 4, 2, "K"); at(0, 5, 3, "K"); at(1, 6, 3, "k"); } else at(0, 3, 2, "K"); }
      };
      leg(x, l, -1); leg(x + 5, r, 1);
      box(x + 3, hip, 2, 1, "p");
      if (back) { arm(-1, la); arm(1, ra); }
      box(x - 1, top, 10, 1, "J"); box(x - 1, top + 1, 10, 1, "J");
      box(x, top + 2, 8, 6, "J"); box(x + 7, top + 2, 1, 6, "j"); box(x, top + 7, 8, 1, "P");
            text(o.num, x, top + 2);
      if (!back) { arm(-1, la); arm(1, ra); }
      if (tuck) ball(back ? x + 8 : x + 5, top + 3, 1);
      head(v, x + (back ? 1 : 0), top - 5 + (crouch > 1 ? 1 : 0));
      return { x, top, hip };
    };

    // ---- figure seen from the side, facing right ----
    const side = ({ up = 0, legs, lean = 1, near, far, crouch = 0, tuck = 0 }) => {
      const hx = CX - 1, hip = FOOT - 6 - up + crouch, top = hip - 7;
      const limb = (k, f, dark) => {
        const kx = hx + k[0], ky = hip + k[1] - crouch * .5, fx = hx + f[0], fy = hip + f[1] - crouch;
        line(kx, ky, fx, fy, dark ? "c" : "C"); line(hx, hip - 1, kx, ky, dark ? "p" : "P", 3);
        box(fx, fy, f[1] < 5 ? 2 : 4, 1, "B"); if (f[1] < 5) px(fx - 1, fy - 1, "B");
      };
      const arm = (a, dark) => {
        if (!a) return;
        const sx = hx + lean + 1, sy = top + 1;
        line(sx, sy, sx + a[0], sy + a[1], dark ? "j" : "J"); line(sx + a[0], sy + a[1], sx + a[2], sy + a[3], dark ? "k" : "K");
      };
      limb(legs[2], legs[3], 1); arm(far, 1); limb(legs[0], legs[1], 0);
      for (let y = 0; y < 7; y++) box(hx - 1 + Math.round(lean * (6 - y) / 6), top + y, y < 2 ? 6 : 5, 1, "J");
      for (let y = 1; y < 7; y++) px(hx - 1 + Math.round(lean * (6 - y) / 6), top + y, "j");
      box(hx - 1, hip - 1, 5, 1, "P");
      if (tuck) ball(hx + lean + 3, top + 3, 1);
      arm(near, 0);
      if (tuck) px(hx + lean + 4, top + 4, "F");
      head("s", hx - 1 + lean, top - 5);
      return { hx, top, hip };
    };
    const STAND = [[0, 3], [-2, 6], [2, 3], [2, 6]], BENT = [[2, 3], [-1, 6], [4, 3], [3, 6]];

    // ---- lying and falling figures ----
    const flat = (y, slope, face, one) => {
      const x = CX - 9;
      const at = (i) => y - Math.round(slope * i / 16);
      line(x, at(0) - 1, x + 4, at(4), "c"); line(x - 1, at(0), x + 4, at(4) + 1, "C");
      box(x - 2, at(0) - 1, 2, 2, "B");
      for (let i = 4; i < 8; i++) box(x + i, at(i) - 1, 1, 3, i < 6 ? "P" : "p");
      for (let i = 8; i < 14; i++) { box(x + i, at(i) - 2, 1, 4, "J"); px(x + i, at(i) + 1, "j"); }
      if (o.ball) ball(x + 17, at(18), 1);
      if (one) { line(x + 13, at(13), x + 18, at(18) - 1, "J"); line(x + 18, at(18) - 1, x + 23, at(23) - 2, "K"); line(x + 10, at(10) + 1, x + 7, at(7) + 2, "k"); }
      else { line(x + 13, at(13), x + 17, at(17) + 1, "J"); line(x + 17, at(17) + 1, x + 20, at(20) + 1, "K"); }
      head(face, x + 12, at(14) - 6);
    };

    const b = o.ball;
    if (pose === "run" || pose === "reach") {
      const [l, r, up] = STRIDE[n], odd = n > 1 && n < 5, hi = pose === "reach";
      if (both(view)) upright(view, { l, r, up, la: hi ? "up" : odd ? "back" : "swing", ra: hi ? "up" : b ? "in" : odd ? "swing" : "back", tuck: b, dx: 0 });
      else {
        const f = [2, 3, 5, 1], k = [-3, 2, -4, 4], m = [-1, 3, 1, 4];
        const near = n % 3 === 0 ? m : odd ? f : k, far = n % 3 === 0 ? m : odd ? k : f;
        side({ legs: LEG[n], up, lean: 2, near: hi ? [2, -3, 4, -7] : b ? [-1, 3, 3, 4] : near, far: hi ? [3, -2, 6, -5] : far, tuck: b });
      }
    } else if (pose === "stand") {
      if (both(view)) upright(view, { la: "down", ra: b ? "in" : "down", tuck: b });
      else side({ legs: STAND, lean: 0, near: b ? [-1, 3, 3, 4] : [0, 3, 1, 6], far: [1, 3, 3, 5], tuck: b });
    } else if (pose === "ready") {
      if (both(view)) upright(view, { crouch: 1 + n, wide: 1, la: "in", ra: "in" });
      else side({ legs: BENT, crouch: 1 + n, lean: 2, near: [0, 4, 3, 5], far: [2, 3, 5, 4] });
    } else if (pose === "three") {
      // Lineman's stance: hips up, one hand on the grass.
      if (view === "b") {
        const x = CX - 5, y = FOOT - 9;
        head("b", x + 2, y - 3);
        box(x - 1, y + 1, 12, 2, "J"); box(x, y + 3, 10, 2, "J"); box(x, y + 4, 10, 1, "j");
        box(x + 1, y + 4, 8, 3, "P"); box(x + 4, y + 5, 2, 2, "p");
        box(x, y + 7, 3, 1, "P"); box(x + 7, y + 7, 3, 1, "P"); box(x, y + 8, 3, 1, "C"); box(x + 7, y + 8, 3, 1, "C");
        box(x - 1, y + 9, 4, 1, "B"); box(x + 7, y + 9, 4, 1, "B"); box(x + 11, y + 3, 2, 5, "K");
      } else if (view === "f") {
        const x = CX - 5, y = FOOT - 10;
        box(x + 1, y, 8, 2, "P"); box(x, y + 2, 10, 2, "J"); box(x - 1, y + 4, 12, 2, "J"); box(x, y + 6, 10, 1, "j");
        box(x, y + 7, 3, 2, "C"); box(x + 7, y + 7, 3, 2, "C"); box(x - 1, y + 9, 3, 2, "B"); box(x + 8, y + 9, 3, 2, "B");
        head("f", x + 2, y + 2); box(x - 1, y + 6, 2, 2, "J"); box(x - 1, y + 8, 2, 3, "K");
      } else {
        const x = CX - 6, y = FOOT - 9;
        line(x + 1, y + 4, x, y + 8, "c"); line(x + 3, y + 3, x + 2, y + 8, "C"); box(x, y + 9, 3, 1, "B"); box(x + 2, y + 9, 4, 1, "B");
        box(x, y + 1, 4, 3, "P"); box(x + 3, y + 1, 7, 4, "J"); box(x + 3, y + 4, 7, 1, "j");
        line(x + 8, y + 4, x + 9, y + 6, "J"); line(x + 9, y + 6, x + 9, y + 9, "K"); head("s", x + 8, y - 3);
      }
    } else if (pose === "block") {
      if (both(view)) upright(view, { crouch: 1, wide: 1, l: n, r: 1 - n, la: view === "b" ? "swing" : "in", ra: view === "b" ? "swing" : "in", dx: n });
      else side({ legs: n ? BENT : LEG[1], crouch: 1, lean: 3, near: [2, 2, 6, 1 + n], far: [3, 1, 7, n] });
    } else if (pose === "aim" || pose === "cock" || pose === "hitch") {
      // Ball held by the ear. "cock" is the wind-up: the ball drops back and the front foot steps.
      // "hitch" is a hop to gather his feet, a landing, then a long step into the throw.
      const c = pose === "cock" ? n : pose === "hitch" ? [0, 0, 1, 2][n] : -1, hop = pose === "hitch" ? [{ up: 2, l: 2, r: 3, wide: 0 }, { crouch: 2, wide: 1 }, { l: 4, wide: 1 }, { crouch: 1, wide: 2 }][n] : {};
      if (both(view)) {
        const f = view === "f", s = upright(view, { wide: 1, l: c > 0 ? c : pose === "aim" ? n : 0, r: 0, crouch: c > 1 ? 1 : 0, la: f ? "" : "out", ra: f ? "out" : "", dx: c > 0 ? 1 : 0, ...hop });
        const y = s.top + 1, m = f ? -1 : 1, sx = f ? s.x - 2 : s.x + 8;
        const drop = Math.max(0, c) * 2;
        line(sx, y, sx + 3 * m, y + (c > 0 ? 1 : 0), "J"); line(sx + 3 * m, y, sx + (3 + (c > 0 ? 1 : 0)) * m, y - 3 + drop, "K");
        ball(sx + (3 + (c > 0 ? 1 : 0)) * m, y - 7 + drop);
      } else {
        const s = side({ legs: [[-2, 3], [-3, 6], [3, 3 - (c > 0 ? 1 : 0)], [4, 6 - (c > 0 ? 1 : 0)]], lean: c > 0 ? -1 : 0, far: [3, 1, 6, 0], up: hop.up || 0, crouch: hop.crouch || 0 });
        const d = Math.max(0, c);
        line(s.hx, s.top + 1, s.hx - 4, s.top + d, "J"); line(s.hx - 4, s.top + d, s.hx - 4 - d, s.top - 3 + d, "K"); ball(s.hx - 5 - d, s.top - 7 + d);
      }
    } else if (pose === "throw") {
      if (both(view)) {
        const f = view === "f", s = upright(view, { wide: 1, l: 0, r: 1 + n, la: f ? "" : "in", ra: f ? "in" : "", dx: -1 });
        const y = s.top + 1, sx = f ? s.x - 2 : s.x + 8, m = f ? 1 : -1;
        if (n) { line(sx, y, sx + 2 * m, y + 2, "J"); line(sx + 2 * m, y + 2, sx + 7 * m, y + 5, "K"); }
        else { line(sx, y, sx, y - 3, "J"); line(sx, y - 3, sx + m, y - 8, "K"); }
      } else {
        const s = side({ legs: LEG[1], lean: 2 + n, far: [-2, 2, -1, 4] });
        if (n) { line(s.hx + 3, s.top + 1, s.hx + 7, s.top + 2, "J"); line(s.hx + 7, s.top + 2, s.hx + 10, s.top + 5, "K"); }
        else { line(s.hx + 2, s.top + 1, s.hx + 5, s.top - 3, "J"); line(s.hx + 5, s.top - 3, s.hx + 8, s.top - 6, "K"); }
      }
    } else if (pose === "jump") {
      const lift = [0, 4, 7, 4, 0][n], air = lift > 0;
      if (both(view)) {
        const s = upright(view, { up: lift, l: lift, r: lift + (air ? 2 : 0), crouch: air ? 0 : 1, la: air ? "up" : "in", ra: air ? "up" : "in" });
        if (b && n > 1) ball(s.x + 3, s.top - 9 + (n > 3 ? 9 : 0));
      } else {
        const s = side({ legs: air ? [[-1, 3], [-3, 5], [1, 3], [-1, 6]] : BENT, up: lift, crouch: air ? 0 : 1, lean: air ? 0 : 1, near: air ? [2, -4, 3, -8] : [1, 3, 4, 3], far: air ? [3, -3, 5, -7] : [2, 3, 5, 3] });
        if (b && n > 1) ball(s.hx + 5, s.top - 10 + (n > 3 ? 9 : 0));
      }
    } else if (pose === "dive") flat(FOOT - [9, 4, 1][n], [6, 2, 0][n], "s");
    else if (pose === "fall") {
      if (n) flat(FOOT - 1, 0, "s");
      else if (both(view)) upright(view, { crouch: 3, wide: 2, la: "out", ra: b ? "in" : "out", tuck: b });
      else side({ legs: BENT, crouch: 3, lean: 5, near: b ? [-1, 3, 3, 4] : [4, 2, 7, 4], far: [4, 1, 8, 2], tuck: b });
    } else if (pose === "point") {
      // First down: up off the grass, arm up, then chop it forward.
      if (n < 1) upright(both(view) ? view : "f", { crouch: 3, wide: 1, la: "in", ra: "in" });
      else upright(both(view) ? view : "f", { la: "down", ra: n === 1 ? "down" : n === 2 || n === 4 ? "up" : "point" });
    } else if (pose === "layout" || pose === "tip") {
      // Flat out for the ball, always drawn from the side: leaves his feet, full stretch, lands, slides. "tip" is a defender doing it with one arm.
      const one = pose === "tip" ? 1 : 0;
      flat(FOOT - [9, 8, 2, 1][n], [8, 2, -1, 0][n], "s", one && n < 3);
    } else if (pose === "scoop") {
      // Down on his knees for a low ball: gets his hands under it, then cradles it.
      const c = [2, 4, 4, 3][n];
      if (both(view)) { const s = upright(view, { crouch: c, wide: 1, la: "in", ra: "in" }); if (b && n > 0) ball(s.x + 3, n > 2 ? s.top + 4 : FOOT - 3, 1); }
      else { const s = side({ legs: n ? [[3, 4], [-2, 6], [1, 4], [-4, 6]] : BENT, crouch: c, lean: n > 2 ? 1 : 4, near: n > 2 ? [2, 3, 4, 3] : [3, 4, 6, 6], far: n > 2 ? [3, 2, 5, 3] : [4, 3, 8, 6] }); if (b && n > 0) ball(s.hx + (n > 2 ? 4 : 9), n > 2 ? s.top + 3 : FOOT - 2, 1); }
    } else if (pose === "toe") {
      // Sideline catch: up on his toes, reaching out over the line, feet dragging.
      const L = [[[1, 3], [0, 6], [-2, 3], [-4, 6]], [[-2, 3], [-4, 6], [-3, 3], [-6, 6]], [[-3, 3], [-6, 6], [-4, 3], [-8, 6]], [[-2, 3], [-3, 6], [-4, 3], [-7, 6]]][n];
      const s = side({ legs: L, up: n === 1 ? 1 : 0, lean: [2, 4, 5, 4][n], near: n < 2 ? [3, -3, 6, -6] : [-1, 3, 3, 4], far: n < 2 ? [4, -2, 8, -4] : [1, 3, 4, 3], tuck: b && n > 1 });
      if (b && n === 1) ball(s.hx + 10, s.top - 6);
    } else if (pose === "onehand") {
      const lift = [0, 4, 7, 4, 0][n], air = lift > 0;
      if (both(view)) {
        const s = upright(view, { up: lift, l: lift, r: lift + (air ? 3 : 0), crouch: air ? 0 : 1, la: "back", ra: air ? "up" : "in", dx: air ? 1 : 0, tuck: b && n > 3 });
        if (b && (n === 2 || n === 3)) ball(view === "f" ? s.x + 8 : s.x + 8, s.top - 9 + (n > 2 ? 4 : 0));
      } else {
        const s = side({ legs: air ? [[-1, 3], [-4, 4], [2, 3], [1, 6]] : BENT, up: lift, crouch: air ? 0 : 1, lean: 1, near: air ? [3, -4, 5, -8] : [1, 3, 4, 3], far: [-3, 2, -5, 4], tuck: b && n > 3 });
        if (b && (n === 2 || n === 3)) ball(s.hx + 7, s.top - 11 + (n > 2 ? 4 : 0));
      }
    } else if (pose === "swat") {
      // Goes up and hammers the ball down.
      const lift = [0, 5, 4, 0][n];
      if (both(view)) {
        const s = upright(view, { up: lift, l: lift, r: lift + (lift ? 2 : 0), crouch: n % 3 ? 0 : 2, la: n === 1 ? "out" : "in", ra: ["back", "up", "", "in"][n] });
        if (n === 2) { const f = view === "f" ? -1 : 1, sx = view === "f" ? s.x : s.x + 7; line(sx, s.top + 1, sx + 3 * f, s.top - 1, "J"); line(sx + 3 * f, s.top, sx + 7 * f, s.top + 4, "K"); }
      } else side({ legs: lift ? [[-2, 3], [-4, 5], [2, 3], [0, 6]] : BENT, up: lift, crouch: lift ? 0 : 2, lean: [1, 1, 3, 2][n], near: [[-3, 1, -5, -2], [1, -4, 0, -9], [4, -1, 8, 3], [3, 3, 5, 5]][n], far: [[2, 3, 4, 4], [-2, 2, -4, 3], [-2, 2, -4, 3], [2, 3, 4, 5]][n] });
    } else if (pose === "rip") {
      // Hooks an arm through his hands from behind, then yanks it back.
      if (both(view)) upright(view, { wide: 1, l: n === 1 ? 2 : 0, r: 0, crouch: n > 1 ? 2 : 1, la: n > 1 ? "out" : "in", ra: ["out", "point", "back"][n], dx: [0, 2, -1][n] });
      else side({ legs: n > 1 ? BENT : LEG[n ? 2 : 1], crouch: n > 1 ? 2 : 0, lean: [3, 5, 0][n], near: [[4, -2, 7, -3], [5, 0, 10, 1], [2, 3, -2, 5]][n], far: [[3, 2, 5, 3], [3, 3, 6, 4], [-2, 3, -4, 4]][n] });
    } else if (pose === "hit") {
      // Shoulder first into the catch.
      if (both(view)) upright(view, { crouch: [3, 2, 1][n], wide: 2, l: n ? 0 : 2, r: 0, la: "in", ra: n === 1 ? "out" : "in", dx: [0, 2, 1][n] });
      else side({ legs: [BENT, LEG[1], LEG[2]][n], crouch: [3, 2, 1][n], lean: [5, 6, 4][n], near: [[-1, 3, 3, 4], [1, 2, 5, 2], [3, 3, 7, 3]][n], far: [2, 3, 5, 5] });
    } else if (pose === "wave") {
      // "No catch": arms crossing low and wide.
      upright(both(view) ? view : "f", { wide: 1, la: n ? "in" : "out", ra: n ? "in" : "out" });
    } else if (pose === "give") {
      // Quarterback holding the ball out for the runner, then the empty hand.
      if (both(view)) { const s = upright(view, { wide: 1, crouch: 1, la: "in", ra: "point" }); if (!n) ball(view === "f" ? s.x - 9 : s.x + 14, s.top + 1, 1); }
      else { const s = side({ legs: BENT, crouch: 1, lean: 2, near: [4, 3, 8, 4], far: [3, 3, 6, 5] }); if (!n) ball(s.hx + 11, s.top + 4, 1); }
    } else if (pose === "take") {
      if (both(view)) upright(view, { crouch: 1, l: 2, la: "in", ra: "in" });
      else side({ legs: LEG[1], lean: 2, near: [3, 1, 5, 2], far: [2, 4, 5, 5] });
    } else if (pose === "td") upright(both(view) ? view : "f", { up: n * 2, l: n * 2, r: n * 2, la: "up", ra: "up" });

    if (o.hat && hatAt) {
      const [x, y] = hatAt;
      art(["...RRR..", "..RRRRR.", ".RRRRRRw", "wwwwwww."], x, y - 2);
    }
    // Thin dark edge so players stay readable when they overlap.
    const edge = g.map((c, i) => c ? "" : (i % W && g[i - 1]) || (i % W < W - 1 && g[i + 1]) || g[i - W] || g[i + W] ? "o" : "");
    return g.map((c, i) => c || edge[i]);
  }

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
  return { W, HT, CX, FOOT, FRAMES, FPS, raster, rasterBall, BALL: 11 };
}
