// Three tight ends, a receiver who hides behind a tight end, and a back who lines up as a receiver: how they line up, their passes, and how the defense answers.
// Pasted in by passbook.mjs. Their runs are the ones in runbook.mjs and schemes.mjs. Written up in PLAYS.md under "Big group".
//
// Fields of a line-up besides those in passbook.mjs: te: which of X H Y Z are tight ends. hb: H is a second back. big: used with the big people, whatever the site's own line-up for them is.
// who: the words for who is on the field. tuck: who hides.
export const groupForms = {
  Q: { n: "Big Pairs", X: [13.15, -1.2, -1], H: [20.35, -.4, -1], Y: [32.95, -.4, 1], Z: [35.15, -1.6, 1], rb: -1, big: 1, te: "HYZ", who: "3 tight ends, 1 receiver", t: "Three tight ends, some on each side. Run it, or throw when they send big men." },
  R: { n: "Big Three", X: [9.65, 0, -1], H: [35.15, -1.6, 1], Y: [32.95, -.4, 1], Z: [37.35, -1.7, 1], rb: -1, big: 1, te: "HYZ", who: "3 tight ends, 1 receiver", t: "All three tight ends on one side. Strong for a run that way, so the fake works." },
  J: { n: "Big Bunch", X: [9.65, 0, -1], H: [33.25, -1.8, 1], Y: [35.25, -.4, 1], Z: [37.35, -1.9, 1], rb: -1, big: 1, te: "HYZ", who: "3 tight ends, 1 receiver", t: "Three tight ends close together. They get in the way of the men who cover them." },
  U: { n: "Big Hideout", X: [19.7, -2.6, -1], H: [20.35, -.4, -1], Y: [32.95, -.4, 1], Z: [35.15, -1.6, 1], rb: -1, big: 1, te: "HYZ", tuck: "X", who: "3 tight ends, 1 receiver", t: "The receiver hides behind the tight end. He may block, take the ball or slip out." },
  N: { n: "Hideout", X: [11.6, 0, -1], H: [33.6, -2.6, 1], Y: [32.95, -.4, 1], Z: [42.6, -1.2, 1], rb: -1, te: "Y", tuck: "H", t: "One receiver hides behind the tight end. He may block, take the ball or slip out." },
  V: { n: "Back Out Wide", X: [5.5, 0, -1], H: [14.8, -1.2, -1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: 1, hb: 1, te: "Y", t: "One back lines up like a receiver. The other stays home." },
};
export const groupRoutes = {
  // He blocks for a moment, then he is gone.
  slipout: { n: "Late slip", key: "QOUT", p: [[.9, 1.2], [2.6, 3.4], [9.6, 6.2]], ov: 2, oe: .3, w: .46, v: 7.9, hold: [1, .5], fake: [1, -.8, 1.6, .45], open: { c0: [.42, .82], c1: [.38, .78], c2: [.12, .4], c2m: [.35, .72], c3: [.32, .66], c4: [.36, .74] },
    why: { c1: "he hid and blocked first, so his man lost him", c3: "he hid and blocked first, and nobody was left to that side", c4: "he hid and blocked first, and the short men had gone with the others" } },
  slipwheel: { n: "Slip and up", key: "WHEEL", p: [[.9, 1.2], [5.2, 4.2], [8, 9], [8.8, 34]], od: 13, w: .44, v: 8.1, hold: [1, .4], fake: [1, -.6, 1.4, .4], open: { c0: [.45, .85], c1: [.4, .8], c2: [.15, .45], c2m: [.2, .55], c3: [.3, .65], c4: [.2, .5] },
    why: { c1: "he hid and blocked first, so his man was late when he ran up the sideline", c3: "the corner went inside with the other receiver, and he came out late behind him" } },
  // He looks at the man over him: out against man, stop in the hole against a zone. (choiceo and choices are what he does.)
  choice: { n: "Choice", key: "HITCH", p: [[0, 5], [.4, 5.3]], ov: 1, oe: .15, w: .44, stop: 1 },
  choiceo: { n: "Choice", key: "QOUT", p: [[-.7, 4.6], [6, 5.2]], ov: 1, oe: .25, w: .42, open: { c0: [.5, .9], c1: [.48, .9], c2: [.2, .5], c2m: [.48, .9], c3: [.3, .65], c4: [.4, .8] },
    why: { c1: "he looked at his man and broke the other way", c0: "he looked at his man and broke the other way" } },
  choices: { n: "Choice", key: "HITCH", p: [[-.4, 5.2], [-1.3, 4.8]], ov: 1, oe: .1, w: .44, stop: 1, open: { c0: [.4, .75], c1: [.35, .7], c2: [.42, .8], c2m: [.35, .7], c3: [.5, .9], c4: [.45, .85] },
    why: { c3: "it was a zone, so he stopped in the hole", c2: "it was a zone, so he stopped in the hole", c4: "it was a zone, so he stopped in the hole" } },
  // The same from the backfield: 5 here is the line.
  bchoice: { n: "Choice", key: "HITCH", p: [[3.3, 2.2], [3.6, 9.2], [4, 9.6]], ov: 1, oe: .15, w: .44, stop: 1 },
  bchoiceo: { n: "Choice", key: "QOUT", p: [[3.3, 2.2], [3.5, 8.8], [9.6, 9.8]], ov: 1, oe: .25, w: .42, v: 7.9, open: { c0: [.5, .9], c1: [.48, .9], c2: [.2, .5], c2m: [.48, .9], c3: [.3, .65], c4: [.4, .8] },
    why: { c1: "he looked at the linebacker over him and broke the other way", c0: "he looked at the linebacker over him and broke the other way" } },
  bchoices: { n: "Choice", key: "HITCH", p: [[3.3, 2.2], [3.6, 9.4], [2.8, 9.1]], ov: 1, oe: .1, w: .44, v: 7.9, stop: 1, open: { c0: [.4, .75], c1: [.35, .7], c2: [.42, .8], c2m: [.35, .7], c3: [.5, .9], c4: [.45, .85] },
    why: { c3: "it was a zone, so he stopped in the hole", c2: "it was a zone, so he stopped in the hole", c4: "it was a zone, so he stopped in the hole" } },
};
// Same form as in passbook.mjs. in "3": only with three tight ends.
export const groupPlays = {
  q_over: ["Big Post and Cross", "Q", ["post", "boxcross", "protect", "chipflat"], 1, "Beats man. Good after runs", { fam: "pa", in: "3", on: "1m", pa: 1, uc: "u", deep: 1, bk: "check", bs: 1 }],
  q_flood: ["Big Boot", "Q", ["deepover", "boxcross", "banana", "chipflat"], 2, "Roll out, everyone goes with you", { fam: "boot", in: "3", on: "1sm", pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  q_stick: ["Big Stick", "Q", ["slant", "hook", "stick", "flat"], 2, "Fast. Beats zone", { fam: "quick", in: "3", on: "sm", red: 1, bk: "flat", bs: -1 }],
  q_smash: ["Big Corner", "Q", ["curl", "drag", "corner", "flat"], 2, "Beats two deep", { fam: "mid", in: "3", on: "1ml", red: 1, bk: "check", bs: -1 }],
  r_seam: ["Big Seams", "R", ["dig", "bender", "hook", "chipflat"], 1, "Beats big men in the middle", { fam: "pa", in: "3", on: "1ml", pa: 1, bk: "flat", bs: -1 }],
  r_flood: ["Big Flood", "R", ["dig", "sail", "hook", "flat"], 1, "Beats three deep", { fam: "mid", in: "3", on: "1ml", red: 1, bk: "check", bs: -1 }],
  r_drift: ["Big Drift", "R", ["drift", "hook", "protect", "chipflat"], 0, "Beats zone. Good after runs", { fam: "pa", in: "3", on: "1m", pa: 1, uc: "u", bk: "check", bs: 1 }],
  r_shot: ["Big Shot", "R", ["post", "protect", "protect", "boxcross"], 0, "Two men out, everyone else blocks", { fam: "pa", in: "3", on: "1", pa: 1, uc: "u", deep: 1, max: 2, w: .6, bk: "check", bs: 1 }],
  j_snag: ["Big Snag", "J", ["slant", "flat", "corner", "snagsit"], 3, "Beats man and a blitz", { fam: "quick", in: "3", on: "sm", red: 1, bk: "flat", bs: -1 }],
  j_cross: ["Big Rub", "J", ["comeback", "drag", "teseam", "flat"], 1, "Beats man", { fam: "mid", in: "3", on: "1sm", red: 1, bk: "flat", bs: -1 }],
  j_goal: ["Big Goal Line Snag", "J", ["backcross", "flat", "cornerg", "snagsit"], 1, "Good near the goal line, after runs", { fam: "pa", in: "3", on: "1sm", only: 10, red: 1, goal: 1, pa: 1, uc: "i", bk: "stay", bs: 1 }],
  u_slip: ["Late Slip", "U", ["slipout", "teseam", "drag", "protect"], 0, "He hides, blocks, then runs out. After runs", { fam: "pa", in: "3", on: "1sm", red: 1, pa: 1, uc: "u", bk: "check", bs: -1 }],
  u_out: ["Out of Hiding", "U", ["flat", "hook", "stick", "protect"], 0, "Fast. He steps out from behind", { fam: "quick", in: "3", on: "1sm", red: 1, w: 1.2, bk: "check", bs: 1 }],
  u_up: ["Slip and Up", "U", ["slipwheel", "hook", "xcross", "protect"], 2, "He hides, then runs deep. After runs", { fam: "pa", in: "3", on: "1m", pa: 1, uc: "u", deep: 1, max: 2, bk: "check", bs: 1 }],
  u_goal: ["Goal Line Slip", "U", ["slipout", "cornerg", "drag", "protect"], 0, "Good near the goal line, after runs", { fam: "pa", in: "3", on: "1sm", only: 10, red: 1, goal: 1, pa: 1, uc: "i", bk: "stay", bs: -1 }],
  // ---- one tight end, and somebody behind him
  n_slip: ["Hideout Slip", "N", ["curl", "slipout", "hook", "comeback"], 1, "He hides, blocks, then runs out. After runs", { fam: "pa", in: "e", on: "1sm", w: 1.1, pa: 1, uc: "u", bk: "flat", bs: 1 }],
  n_slide: ["Hideout Slide", "N", ["go", "slide", "boxcross", "drift"], 1, "Roll out. He sneaks behind the line", { fam: "boot", in: "e", on: "1sm", max: 2, pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  n_up: ["Hideout Up", "N", ["comeback", "slipwheel", "hook", "post"], 3, "Beats man. Needs time", { fam: "deep", in: "e", on: "1m", w: 1.4, deep: 1, max: 3, bk: "flat", bs: -1 }],
  n_quick: ["Hideout Slants", "N", ["slant", "flat", "hook", "slant"], 3, "Fast. Beats man", { fam: "quick", in: "e", on: "sm", red: 1, w: 1.5, bk: "flat", bs: -1 }],
  n_cross: ["Hideout Cross", "N", ["curl", "shallow", "tedig", "comeback"], 1, "Beats man and zone", { fam: "mid", in: "e", on: "1ml", w: 1.3, bk: "flat", bs: 1 }],
  n_sail: ["Hideout Sail", "N", ["dig", "sail", "flat", "go"], 1, "Beats three deep", { fam: "mid", in: "e", on: "1ml", w: 1.3, bk: "choice", bs: -1 }],
  // ---- a back out wide
  v_choice: ["Back Choice", "V", ["go", "choice", "hook", "dig"], 1, "He looks, then breaks away from his man", { fam: "quick", in: "e", on: "sml", red: 1, bk: "check", bs: 1 }],
  v_wheel: ["Back Out and Up", "V", ["slant", "wheel", "hook", "comeback"], 1, "Beats man. Needs time", { fam: "deep", in: "e", on: "1l", deep: 1, bk: "flat", bs: 1 }],
  v_dig: ["Back Under", "V", ["dig", "shallow", "teseam", "curl"], 0, "Beats zone", { fam: "mid", in: "e", on: "1ml", bk: "flat", bs: 1 }],
  v_bubble: ["Back Bubble", "V", ["block", "bubble", "protect", "slant"], 1, "Beats loose corners and a blitz", { in: "e", scr: "H", ln: 1, bk: "flat", bs: 1 }],
  p_choice: ["Back Option Route", "P", ["comeback", "bchoice", "teseam", "curl"], 1, "He looks, then breaks away from his man", { fam: "quick", in: "e", on: "ml", red: 1, bk: "flat", bs: 1 }],
};
export const groupWorks = {
  q_over: { c0: 1, c1: .25, c2: .25, c2m: .38, c3: .19, c4: .69 },
  q_flood: { c0: .88, c1: .19, c2: 0, c2m: .06, c3: .38, c4: .13 },
  q_stick: { c0: .25, c1: .69, c2: .19, c2m: .56, c3: .81, c4: .81 },
  q_smash: { c0: .69, c1: .69, c2: .25, c2m: .56, c3: .19, c4: .06 },
  r_seam: { c0: 0, c1: .31, c2: .44, c2m: .19, c3: .19, c4: .31 },
  r_flood: { c0: .69, c1: .94, c2: 1, c2m: .25, c3: 1, c4: .31 },
  r_drift: { c0: .06, c1: .69, c2: .13, c2m: .38, c3: .38, c4: .50 },
  r_shot: { c0: 1, c1: 0, c2: .38, c2m: 0, c3: 0, c4: 1 },
  j_snag: { c0: .50, c1: .88, c2: .81, c2m: .81, c3: .81, c4: .69 },
  j_cross: { c0: 0, c1: .13, c2: 1, c2m: .06, c3: 1, c4: .06 },
  j_goal: { c0: .06, c1: .63, c2: .06, c2m: .13, c3: 0, c4: 0 },
  u_slip: { c0: 1, c1: .94, c2: 1, c2m: 1, c3: 1, c4: .50 },
  u_out: { c0: .44, c1: .81, c2: .50, c2m: .81, c3: .94, c4: .88 },
  u_up: { c0: 1, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  u_goal: { c0: .94, c1: .44, c2: 0, c2m: .50, c3: .06, c4: 0 },
  n_slip: { c0: .33, c1: .5, c2: 1, c2m: .2, c3: 1, c4: .57 },
  n_slide: { c0: 0, c1: .50, c2: 0, c2m: .31, c3: 0, c4: .31 },
  n_up: { c0: 1, c1: .38, c2: .94, c2m: .06, c3: 1, c4: .19 },
  n_quick: { c0: .06, c1: .69, c2: .50, c2m: .69, c3: .63, c4: .69 },
  n_cross: { c0: 0, c1: .13, c2: .25, c2m: .19, c3: 0, c4: 0 },
  n_sail: { c0: .63, c1: .81, c2: 1, c2m: .19, c3: .31, c4: .50 },
  v_choice: { c0: .13, c1: .88, c2: .06, c2m: .50, c3: 0, c4: .44 },
  v_wheel: { c0: 1, c1: .63, c2: .13, c2m: .13, c3: .25, c4: .19 },
  v_dig: { c0: 0, c1: .44, c2: .25, c2m: .25, c3: .13, c4: 0 },
  v_bubble: { c0: .77, c1: .63, c2: .52, c2m: .45, c3: .26, c4: .52 },
  p_choice: { c0: .25, c1: .06, c2: 1, c2m: 0, c3: 1, c4: 0 },
};
// How the defense answers three tight ends, in % (open: how much easier the tight ends get loose then; hold: seconds longer the blocks last on a run; tuck: the same with the usual people and a hidden receiver): a third linebacker, a third safety, or nobody new. By the down; the two hard levels keep small, fast men more often.
export const groupRule = { first: [70, 18, 12], short: [85, 12, 3], long: [40, 25, 35], hard: [.6, 2.4, 1], open: { big: .07, safe: 0, small: -.07 }, hold: { big: -.05, safe: .08, small: .3, tuck: .22 }, cpu: .65, run: .16 };

/* eslint-disable */
export function groupCode() {
function __scgForm(f) { return __pbT.forms[f] ?? {}; }
function __scgSetOf(f) { const d = __scgForm(f); return d.hb || f === "P" ? "back" : /Z/.test(d.te ?? "") ? "big" : null; }
// What a choice route turns into: he sees man or zone just like you do after the snap.
function __scgPick(e, r) { return r === "choice" || r === "bchoice" ? r + (["c0", "c1", "c2m"].includes(e.cov) ? "o" : "s") : r; }
function __scgNames(l, f) {
  const d = __scgForm(f), t = d.te ?? "", three = t.includes("Z"); if (f === "P" || d.hb) return __pbLab(l);
  return three ? { lab: { ...l.lab, H: "TE2", Z: "TE3", _: { Z: "the third TE" } }, jer: { ...l.jer, H: "T2", Z: "T3" } } : t ? { lab: { ...l.lab, H: "Slot" }, jer: { ...l.jer, H: "SL" } } : {};
}
// Who they send against three tight ends. From the snap itself, so it stays the same when you change the play.
function __scgAnswer(e, d) {
  if (!/Z/.test(d.te ?? "")) return null; const c = __scg, s = e.sit, u = Math.abs(Math.sin((e.seed || 1) * .00071 + 4.4) * 43758.5453) % 1, w = (s.togo <= 3 || s.g <= 4 ? c.short : s.togo > 10 || s.down >= 3 ? c.long : c.first).map((x, i) => x * (e.diff >= 5 ? c.hard[i] : 1)); let r = u * (w[0] + w[1] + w[2]);
  return (r -= w[0]) < 0 ? "big" : (r -= w[1]) < 0 ? "safe" : "small";
}
// Where they stand against these line-ups. Before the play is mirrored; 26.65 is the ball.
function __scgMen(e, d, defs, press) {
  const f = d.base ?? d; if (!f.te || f.hb) return; const M = 26.65, at = Object.fromEntries(defs.map((x) => [x.id, x])), { CL, CR, NB, SS } = at, a = __scgAnswer(e, f), side = (k) => Math.sign(f[k][0] - M), put = (x, u, y) => { x.pre = [M + u, Math.min(x.pre[1] > 9 ? x.pre[1] : y, e.sit.g + 8.6)]; };
  if (a && NB.lab === "NB") NB.lab = a === "big" ? "LB" : a === "safe" ? "S" : "NB";
  const U = (k) => f[k][0] - M, end = (s) => s * Math.max(...["X", "H", "Y", "Z"].filter((k) => side(k) === s && Math.abs(U(k)) < 11.5).map((k) => Math.abs(U(k))), 4.4);
  if (a) {
    const zr = Math.abs(U("Z")), v = side("H"), w = Math.abs(U("H")); put(CR, side("Z") * (zr + 1.9), CR.role.m && press ? 2.2 : 5.2);
    put(NB, v * (w + 1.1), a === "big" ? 2.6 : 4.2); if (SS.pre[1] < 9.5) put(SS, side("Y") * (Math.abs(U("Y")) + .5), 5.6);
    if (f.tuck) put(CL, end(-1) - 2.6, 5.4);
  } else { put(NB, end(side("H")) + side("H") * 1.9, 4.6); if (SS.pre[1] < 9.5) put(SS, end(side("Y")) - side("Y") * .9, 6.4); }
  const men = [CL, CR, NB, SS, at.W, at.M].filter((x) => x.lab !== "DL");
  for (let n = 0; n < 8; n++) for (const x of men) for (const o of men) { if (x === o) continue; const dx = x.pre[0] - o.pre[0], dy = x.pre[1] - o.pre[1]; if (Math.hypot(dx, dy) < 1.8) { const q = Math.abs(x.pre[0] - M) >= Math.abs(o.pre[0] - M) ? x : o, k = Math.sign(q.pre[0] - M) || 1; q.pre = [q.pre[0] + k * .35, q.pre[1] + .1]; } }
}
// Against big men the tight ends get loose more easily, against small ones less.
function __scgBigOpen(e, a, recs, v) {
  const x = __scgAnswer(e, __scgForm(a.f)), k = x ? __scg.open[x] : 0; if (!k || a.scr) return v;
  return recs.map((r, i) => { const o = v?.[i] ?? __pbT.open[e.cov]?.[r.route]; return r.blk || r.id === "X" || !Array.isArray(o) ? v?.[i] ?? null : o.map((q) => Math.max(.03, Math.min(.97, q + k))); });
}
// ---- the Big part of the menu: plays with three tight ends, whoever is on the field now
function __scgSwap(sn, ck, G, more = {}) {
  try {
    const f = __scgForm(G.book[ck].f), st = sn.st && { ...sn.st, id: sn.st.o.k === "te" ? "Y" : sn.st.o.k === "rb" ? "R" : sn.st.id ? "X" : sn.st.id }, bf = G.book[ck].uc && "ui".includes(__bfS(sn)) ? G.book[ck].uc : sn.bf;
    const c = G.flags([{ ...sn, pa: undefined, mo: undefined, rk: undefined, rc: 0, fm: f.big ? "heavy" : "eleven", ck, bf, ...(st ? { st } : {}), ...more }], 1e3)[0]; c.relax = 1; c.sk = 0; const P = G.build(c); return P.ok ? [c, P] : null;
  } catch { return null; }
}
const __scgMemo = new WeakMap();
function __scgBigList(sn, G) {
  if (__scgMemo.has(sn)) return __scgMemo.get(sn); const out = [], T = __pbT, luck = (n) => Math.abs(Math.sin((sn.seed || 1) * .00037 + n * 9.17) * 43758.5453) % 1, all = __vs.extra.pool(sn.sit, "heavy", "big").filter((k) => !(sn.sit.g < 14 && T.book[k].deep));
  const run = (forms, ids) => { for (const f of forms) { const ck = all.find((k) => T.book[k].f === f), x = ck && __scgSwap(sn, ck, G); if (!x) continue; const l = __rkList(x[1], __vs.v?.rl, __rkSeed(x[1])).find((q) => ids.test(q.id) && !out.some((o) => o.run?.id === q.id)); if (l) { const r = { id: l.id, s: l.s }; out.push({ ck: "run" + l.id + l.s, run: r, big: 1, sn: x[0], n: __rkName(r), t: l.id === "hide" ? __rk.hide.t : l.why[0] ?? __rk[l.id].t, art: __rkArt(x[1], r) }); return; } } };
  const now = __scgSetOf(G.book[sn.ck].f) === "big"; run(luck(1) < .5 ? ["R", "Q"] : ["Q", "R"], /^(sz|duo|pin|oz|power|ctoss|lead|iz)$/); run(["U"], /^hide$/); if (out.length < 2) run(["Q", "U"], /^(sz|duo|lead|power|iz)$/);
  const pass = all.map((k, i) => [luck(i + 5) ** (1 / __pbFit(k, sn.sit)) + (now && k === sn.ck ? 9 : 0), k]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), forms = new Set();
  for (const again of [0, 1]) for (const ck of pass) { if (out.length >= 5) break; const b = T.book[ck]; if (out.some((o) => o.ck === ck) || !again && forms.has(b.f)) continue; const x = ck === sn.ck ? [sn] : __scgSwap(sn, ck, G); if (!x) continue; forms.add(b.f); out.push({ ck, sn: x[0], big: 1, n: b.n, t: b.t, art: __vs.probe.routes(x[0]) }); }
  __scgMemo.set(sn, out); return out;
}
}
