// When a man defender notices that somebody is running with the ball, and where he looks until then.
// Pasted into the game by runs.mjs. Written up in PLAYS.md under "Man or zone".
//
// Zone defenders face the ball: they react after their own time (run.wait, run.qb.see). A man defender watches his receiver.
// He notices when that same time has passed too, but it runs slower the farther he has to turn his head from his man to see the ball.
export const eyes = {
  view: 55, back: 125,                        // degrees between his man and the ball: up to here he sees both, from here on his back is turned
  late: 1.3, deep: .07,                       // seconds longer with his back turned, and more for every yard he is more than 6 yards past the ball
  hear: 4.5,                                  // this close to the ball he hears it
  told: .4,                                   // how much of that delay is left once his receiver turns around to block him; a block he feels right away
  react: .3,                                  // shortest time on a quarterback run
  shed: .9,                                   // a man blocked before he noticed does not know where the ball is: he gets rid of his blocker this much later
  rush: .15,                                  // a rusher has to turn around when the quarterback runs past him
  seek: .5,                                   // on a run around the end he knows it is a run, but he still has to find the ball
  hips: .2,                                   // after his head has come around, seconds until his hips have too and he can run at the ball
  level: { rookie: 1.2, pro: 1, allpro: 1, mac: .95 },   // the delay on each level when you have the ball
};

/* eslint-disable */
// $names are the game's own.
export function sight() {
// The receiver he has, or null in zone. In man coverage somebody has the running back too.
function __eyMen(P) { return P.eyMen ??= P.defs.filter((d) => !d.role.r && /^[XHYZ]$/.test(d.role.m ?? "")).length; }
function __eyHas(e, P) { return e.side !== "def" || e.lab === "DL" || e.role?.r ? null : /^[XHYZ]$/.test(e.role?.m ?? "") ? P.recs.find((r) => r.id === e.role.m) ?? null : e.role?.m || P.rbc === e && !e.role?.z && __eyMen(P) > 2 ? P.rb : null; }
function __eyLevel() { return __vs.v?.poss === "cpu" ? 1 : __ey.level[__vs.v?.level] ?? 1; }
// How much longer he needs right now, in seconds.
function __eyLate(P, k, d, m) {
  const c = __ey, b = k.who.p, o = m.man.p, x = b[0] - d.p[0], y = b[1] - d.p[1], far = Math.hypot(x, y) || 1; if (far < c.hear) return 0;
  // He looks at his man; running with him he also looks where he is going.
  const l = Math.hypot(o[0] - d.p[0], o[1] - d.p[1]) || 1, n = Math.min(1, l / 1.5), gx = (o[0] - d.p[0]) / l * n + m.v[0] / 7, gy = (o[1] - d.p[1]) / l * n + m.v[1] / 7, g = Math.hypot(gx, gy); if (g < .1) return 0;
  const a = Math.acos(Math.max(-1, Math.min(1, (gx * x + gy * y) / (g * far)))) * 57.3, u = Math.min(1, Math.max(0, (a - c.view) / (c.back - c.view)));
  const q = k.blk.find((z) => z.e === m.man), told = q && q.d === d && $game.t >= q.t0 && l < 3 ? c.told : 1;
  return u * told * m.slow * (c.late + c.deep * Math.max(0, d.p[1] - b[1] - 6));
}
// One step for a man defender who has not noticed yet. base: the time he would need if he faced the ball.
function __eyStep(P, k, d, m, t, dt) {
  if (!m.eye || m.saw != null) return;
  if (m.held && t - m.held.t > .1 || k.done) { m.saw = t; m.wait = t; return; }
  const need = Math.max(.05, m.base + __eyLate(P, k, d, m)); m.n = (m.n ?? 0) + dt / need;
  if (m.n >= 1) { m.saw = t; m.wait = t + __ey.hips + (m.held || k.play.aim < 5 ? 0 : __ey.seek * m.slow); } else m.wait = t + (1 - m.n) * need + __ey.hips;
}
// Until he knows, he stays with his man. Once he does, his hips have to come around first.
function __eyStay(P, k, d, m, t, dt) {
  const o = m.man, q = k.blk.find((z) => z.e === o), turned = q && t >= q.t0;
  if (m.saw != null || turned) { __ruMove(d, m, d.p, 9, dt, 12); return; }
  const v = q?.v ?? [0, 0], x = d.p[0] - o.p[0], y = d.p[1] - o.p[1], l = Math.hypot(x, y) || 1, f = l > 5 ? Math.max(5, l - 1.5) / l : 1; m.off ??= [x * f, y * f];
  __ruMove(d, m, [o.p[0] + m.off[0] + v[0] * .16, o.p[1] + m.off[1] + v[1] * .16], 9, dt);
}
// For the drawing: who he watches at this moment, or null when he has his eyes on the ball. feet: the same for his hips, which follow later.
function __eyOn(e, P, T, feet) {
  const o = __eyHas(e, P), k = P.ru ?? (__tkOn(P) && T >= P.tk.t ? P.tk.k : null); if (!o || k?.pass || k?.who === o) return null;
  if (!k) return o;
  const m = k.st.get(e); return !m?.eye || T >= (m.saw ?? 1e9) + (feet ? __ey.hips : 0) ? null : o;
}
function __eyTurn(e, P, T) { const m = P.ru?.st.get(e); return !!m?.eye && m.saw != null && T >= m.saw && T < m.saw + .6; }
// Said after the play, when it mattered.
function __eySay(P, e) {
  const k = P.ru; if (!k || e.yds < 0) return ""; const men = [...k.st].filter(([d]) => /^[XHYZ]$/.test(d.role.m ?? "") && !d.role.r), wide = e.scr || /^(oz|toss|jet|around)$/.test(e.id ?? "");
  if (men.length > 2) { const late = men.filter(([, m]) => (m.saw ?? 99) - (e.scr ? k.mesh : 0) > (e.scr ? .55 : 1.1)).length; return late > 1 && wide && e.yds >= 6 ? (e.scr ? "They were in man, backs turned, so nobody saw you run. " : "They were in man, so the men outside saw it late. ") : ""; }
  return e.scr && !men.length && e.yds < 6 ? "They were in zone, so they all watched you. " : "";
}
}
