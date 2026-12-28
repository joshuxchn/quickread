// Where a ball is aimed for a man, and where and when he meets it. Pasted in by movement.mjs, written up in MOVEMENT.md.
//   __ldAim(P, o, type, air, t0)   where the game aims for receiver o: { to: [x, y], f: seconds in the air }. Tapping, tapping on the run and the computer all ask here.
//   __ldMeet(P, o, to, t0, T)      his run to a ball that leaves at t0 and lands on `to` at T: { path, p, v, gap, ld, wt }. Every throw asks here, whoever aimed it.
export const lead = {
  hands: .45, back: .35,            // he takes it this far in front of him, or this far behind him, without changing his pace (yards)
  side: .3,                         // he keeps his body this far toward the man on him, so the ball is on the other side
  bend: 2.5,                        // a ball farther than this off his run: he goes straight at it instead of bending his line
  lob: [1.2, .8, 1.6, .4], bullet: [.6, .3, .9],   // how far ahead of his run the game aims, best first (yards)
  over: .7,                         // a lob also goes this far to the side away from his man
  hole: [-1.2, -2.4, -3.6],         // somebody waits up ahead: this far short of it instead
  stop: .4,                         // he stands: this far to the side away from his man
  air: { lob: [.2, 24.5], bullet: [.12, 32], stop: .88 },   // seconds in the air for a tapped ball: a + yards / b; a lob to a man who stops is quicker
  wall: [1.2, 1.2],                 // he turns up the field this far from the sideline (yards); the ball stays this far inside the end line
  room: .85,                        // a defender cannot stand where the receiver is: this far from him at least
  shield: 1,                        // how much of a swat the receiver's body takes away when it is in between
  quick: { rookie: .96, pro: .92, allpro: .9, mac: .95, yours: .88 },   // a ball in the air: how much of their usual reaction time the defenders need
  rake: { rookie: .32, pro: .36, allpro: .47, mac: .47, yours: .42 }, long: [18, 36, 1],   // a man right on his back cannot reach the ball, but he rakes at the arms: how often that costs the catch. More on a long ball, which gives him time to get his hands ready: from, full (yards), how much more
};

/* eslint-disable */
export function leadHelpers() {
// His route as he runs it. Past the end of the drawn line he keeps going the same way, and turns up the field at the sideline, unless the route stops there.
function __ldRun(P, o) {
  const c = __ld, back = o === P.rb, src = back ? P.ck : o, shift = back ? P.ck.t0 : 0, s = src.s, n = s.length / 2, raw = (t) => $route(src, t - shift);
  let k = n - 1; while (k > 1 && Math.abs(s[2 * k - 2] - s[2 * n - 2]) + Math.abs(s[2 * k - 1] - s[2 * n - 1]) < 1e-6) k--;
  const end = shift + (k - .5) * __mvK, a = raw(end - .1), b = raw(end), v = [(b[0] - a[0]) / .1, (b[1] - a[1]) / .1], sp = Math.hypot(...v), stop = back || !!src.stop || ["CURL", "HITCH", "COMEBACK", "SPOT", "STICK"].includes(src.key);
  if (stop || sp < 4 || $game.t > end + .1) return { at: raw, stop, end };
  const lo = c.wall[0], hi = 53.3 - lo, top = P.g + 8.6;
  return { stop, end, at: (t) => { if (t <= end) return raw(t); const x = b[0] + v[0] * (t - end), w = Math.min(Math.max(b[0], hi), Math.max(Math.min(b[0], lo), x)); return [w, Math.min(Math.max(b[1], top), b[1] + v[1] * (t - end) + Math.abs(x - w))]; } };
}
function __ldPace(at, t) { const a = at(t - .08), b = at(t); return [(b[0] - a[0]) / .08, (b[1] - a[1]) / .08]; }
// The man on him: the nearest one who is not rushing. -1 or 1: which side of his run he is on, seen along `d`.
function __ldMan(P, o, d) {
  let m = null, g = 6; for (const k of P.defs) if (!k.role.r || k === P.rbc) { const l = Math.hypot(k.p[0] - o.p[0], k.p[1] - o.p[1]); if (l < g) { g = l; m = k; } }
  return m ? { m, g, s: Math.sign((m.p[0] - o.p[0]) * -d[1] + (m.p[1] - o.p[1]) * d[0]) || 1 } : null;
}

// Where and when he meets a ball. He stays on his run and bends to it early and evenly, so he never stops for a ball he could catch running.
// ld: how far ahead of his run it came down (below 0: behind him). wt: it made him slow right down.
function __ldMeet(P, o, to, t0, T) {
  const c = __ld, K = __mvK, m = __mvRec(P, o), r = __ldRun(P, o), n = Math.max(1, Math.round((T - t0) / K)), wait = Math.min(Math.round(__mv.rec.react / K), n), out = [];
  const e = r.at(T), v = __ldPace(r.at, T), sp = Math.hypot(...v), x = to[0] - e[0], y = to[1] - e[1]; let aim, ld = 0;
  if (sp > 3) {
    const d = [v[0] / sp, v[1] / sp], man = __ldMan(P, o, d), s = man && man.g < 4 ? man.s * c.side : 0; ld = x * d[0] + y * d[1];
    const k = Math.min(c.hands, Math.max(-c.back, ld)); aim = [to[0] - d[0] * k - d[1] * s, to[1] - d[1] * k + d[0] * s];
  } else { const l = Math.hypot(x, y), k = l > c.back ? 1 - c.back / l : 0; aim = [e[0] + x * k, e[1] + y * k]; }
  aim[0] = Math.min(52.8, Math.max(.5, aim[0]));
  const off = [aim[0] - e[0], aim[1] - e[1]], far = Math.hypot(...off) > c.bend, w0 = t0 + wait * K, D = Math.max(K, T - w0), ramp = .2;
  const S = (t) => { const u = Math.min(1, Math.max(0, (t - w0) / D)), q = 1 / (1 - ramp); return u < ramp ? q * u * u / (2 * ramp) : u > 1 - ramp ? 1 - q * (1 - u) ** 2 / (2 * ramp) : q * (u - ramp / 2); }, at = (t) => { const p = r.at(t), k = S(t); return [p[0] + off[0] * k, p[1] + off[1] * k]; };
  let s = null, low = 99, free = 99;
  for (let i = 1; i <= n; i++) {
    const t = t0 + i * K;
    if (i <= wait) { const p = r.at(t), q = __ldPace(r.at, t), l = Math.hypot(...q); s = { p: [p[0], p[1]], v: l > m.top ? q.map((z) => z * m.top / l) : q }; }
    else {
      const left = Math.max(K, T - t + K), gx = aim[0] - s.p[0], gy = aim[1] - s.p[1];
      if (far || Math.hypot(gx, gy) / left > .95 * m.top) __mvGo(s, gx / left, gy / left, m.top, m.a);
      else { const a = at(t - K), b = at(t), z = at(t - 2 * K), g = Math.max(.04, Math.min(.12, left)); __mvGo(s, (b[0] - a[0]) / K + (a[0] - s.p[0]) / g, (b[1] - a[1]) / K + (a[1] - s.p[1]) / g, m.top, m.a * 1.6 + Math.hypot(b[0] - 2 * a[0] + z[0], b[1] - 2 * a[1] + z[1]) / K / K); }   // he cuts as sharply as his route does, ball in the air or not
    }
    if (i > n * .4) { low = Math.min(low, Math.hypot(...s.v)); free = Math.min(free, Math.hypot(...__ldPace(r.at, t))); }
    out.push(s.p);
  }
  return { o, path: out, p: s.p, v: s.v, gap: Math.hypot(s.p[0] - to[0], s.p[1] - to[1]), ld, wt: sp > 3 && ld < -.8 && low < .7 * free ? 1 : 0 };
}

// Where the game aims for him. He should run through it at full speed: a step in front, a lob over the shoulder away from his man. If somebody waits there, the nearest open spot.
function __ldAir(far, type, stop) { const a = __ld.air[type]; return (a[0] + far / a[1]) * (stop && type === "lob" ? __ld.air.stop : 1); }
function __ldAim(P, o, type, air, t0 = $game.t) {
  const c = __ld, lob = type === "lob", q = P.qb.p, r = __ldRun(P, o), top = __mvRec(P, o).top, gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const when = (dx, dy) => { let f = .8, to; for (let i = 0; i < 5; i++) { const e = r.at(t0 + f); to = [Math.min(53.3 - .9, Math.max(.9, e[0] + dx)), Math.min(P.g + 10 - c.wall[1], e[1] + dy)]; f = air(gap(to, q), r.stop); } return { to, f }; };
  const w = when(0, 0), T = t0 + w.f, v = __ldPace(r.at, T), sp = Math.hypot(...v), still = sp < 3;
  let d = still ? [(q[0] - w.to[0]) / (gap(q, w.to) || 1), (q[1] - w.to[1]) / (gap(q, w.to) || 1)] : [v[0] / sp, v[1] / sp]; const man = __ldMan(P, o, d), away = man ? -man.s : 0, list = [];
  if (still) for (const s of man && man.g < 5 ? [c.stop, 0] : [0]) list.push([.2, s * away, s ? 0 : .1]);
  else { (lob ? c.lob : c.bullet).forEach((a, i) => { list.push([a, 0, .06 + .05 * i]); if (lob && away) list.push([a, c.over * away, .05 * i]); }); c.hole.forEach((a, i) => list.push([a, 0, .45 + .2 * i])); }
  let best = null, bs = 1e9; const lv = __mvCpu() ? 1.1 : __mv.level[__mvLevel()] ?? 1;
  for (const [a, s, cost] of list) {
    const x = when(d[0] * a - d[1] * s, d[1] * a + d[0] * s), e = r.at(t0 + x.f), ox = x.to[0] - e[0], oy = x.to[1] - e[1], on = ox * d[0] + oy * d[1], need = still ? 0 : Math.max(0, on - c.hands) / Math.max(.2, x.f - .15) + sp;
    let bad = cost + .5 * Math.max(0, need - .985 * top) + (still ? 0 : .25 * Math.max(0, Math.min(c.lob[3], c.bullet[1], a) - on));
    const me = still ? x.to : [x.to[0] - d[0] * c.hands, x.to[1] - d[1] * c.hands];
    for (const k of P.defs) {
      if (k.role.r && k !== P.rbc) continue;
      const lab = __mvLab(k), vx = k.lp ? (k.p[0] - k.lp[0]) / __mvK : 0, vy = k.lp ? (k.p[1] - k.lp[1]) / __mvK : 0, re = __mv.def.react[lab] * lv, p = [k.p[0] + vx * re * .8, k.p[1] + vy * re * .8], g = gap(p, x.to), late = re + .12 + Math.max(0, g - .7) / (__mv.def.top[lab] * .95) - x.f;
      if (late < .25) bad += Math.min(1, (.25 - late) / .5) * (g > 25 ? 0 : 1) * (1 - .9 * __ldBlock(me, p, x.to));
    }
    if (bad < bs) { bs = bad; best = x; }
  }
  return best;
}

// ---- the receiver's body
// 0 to 1: how much of him is between a man at p and the ball.
function __ldBlock(me, p, ball) {
  const x = ball[0] - p[0], y = ball[1] - p[1], g = Math.hypot(x, y); if (g < .05) return 0;
  const u = ((me[0] - p[0]) * x + (me[1] - p[1]) * y) / g / g; if (u <= 0 || u >= 1) return 0;
  return Math.min(1, Math.max(0, (.6 - Math.hypot(p[0] + x * u - me[0], p[1] + y * u - me[1])) / .35));
}
// A defender's way to the ball ends beside the receiver, not inside him.
function __ldRoom(P, rec, d, spot) {
  const c = __ld, x = spot[0] - rec.p[0], y = spot[1] - rec.p[1], l = Math.hypot(x, y); if (l >= c.room) return spot;
  const a = d.p[0] - rec.p[0], b = d.p[1] - rec.p[1], m = Math.hypot(a, b) || 1, ux = x + a / m * .35, uy = y + b / m * .35, u = Math.hypot(ux, uy) || 1;
  return [rec.p[0] + ux / u * c.room, rec.p[1] + uy / u * c.room];
}
// What is left of a swat with the receiver in between.
function __ldOpen(rec, k, to) { return Math.max(.001, 1 - __ld.shield * __ldBlock(rec.p, k.p, to)); }
// A man right on his back plays his arms.
function __ldRake(rec, k, to, far) { const c = __ld.long; return 1 - (__mvCpu() ? __ld.rake.yours : __ld.rake[__mvLevel()] ?? .2) * (1 + c[2] * Math.min(1, Math.max(0, (far - c[0]) / (c[1] - c[0])))) * __ldBlock(rec.p, k.p, to); }
// Words for a ball that made it hard on him.
function __ldSay(e, who, by) {
  if (!(e.ld < -1)) return ""; const n = Math.round(-e.ld), far = n > 1 ? `${n} yards behind ${who}` : `behind ${who}`;
  return e.wt ? `Thrown ${far}. He had to wait for it, and the ${by} caught up.` : `Thrown ${far}, and the ${by} was right there.`;
}
}
