// A "Mike Macdonald" defense: 16 calls that copy how his Seahawks play, plus how often each comes up.
// What is real and what is a guess is listed in VERSUS.md. The exact spots below are my own design, not Seattle's playbook.
//
// Spots are [yards from the ball toward the slot receiver's side, yards deep, job]. The code flips them when the slot is left.
// CR, SS, D3 and D2 play on the slot side; CL, FS, D0 and D1 on the other side. Anyone not listed keeps the game's usual job.
// fixed: the safeties do not swap sides.
// extra: the calls from fronts.mjs. The ones with a weight of his own (w) join his 16.
export function macdonald(extra = {}) {
  const press = (n, t) => ({ n, t }), rot = (n, t) => ({ n, t });
  const mugs = "Both linebackers stood over the center as if to blitz.";
  const calls = {
    cloud2: { w: 10, cov: "c2", shell: "2h", name: "Cover 2 with squat corners" },
    tampa: { w: 4, cov: "c2", cv: "t2", shell: "2h", name: "Tampa 2" },
    six: { w: 17, cov: "c4", cv: "c6", shell: "2h", name: "Cover 6" },
    sixCreep: { w: 4, cov: "c4", cv: "c6", shell: "2h", fam: "sim", k: 1.02, rush: ["NB"], name: "Cover 6 with a nickel creeper",
      press: press("a nickel creeper", "Four rushed, but not the four you counted: the nickel came and the far end dropped."),
      role: { M: [11, 7, "Curl-flat"], W: [1, 9, "Hook"] }, drop: { D0: [-7, 7, "Hook"] } },
    quarters: { w: 9, cov: "c4", cv: "c4m", shell: "2h", name: "Quarters Match" },
    spin: { w: 8, cov: "c3", shell: "2h", name: "Cover 3 with a late spin",
      rot: rot("late spin", "Two safeties showed. At the snap one spun to the deep middle and the slot-side one dropped into the hook."),
      role: { FS: [0, 22, "Deep third"], SS: [5.4, 9, "Hook"], NB: [14.6, 7, "Curl-flat"], M: [-5.1, 9, "Hook"], W: [-13.5, 7, "Curl-flat"] }, reads: ["FS", "SS", "M"] },
    spinWeak: { w: 5, cov: "c3", shell: "2h", name: "Cover 3 with a late weak spin",
      rot: rot("late weak spin", "Two safeties showed. At the snap the slot-side one spun to the deep middle and the other dropped into the curl."),
      role: { SS: [0, 22, "Deep third"], FS: [-13.5, 7, "Curl-flat"], NB: [14.6, 7, "Curl-flat"], M: [5.4, 9, "Hook"], W: [-5.1, 9, "Hook"] }, reads: ["SS", "M", "W"] },
    mugSim: { w: 4, cov: "c3", shell: "2h", fam: "sim", look: "mug", k: 1.02, rush: ["NB"], name: "Cover 3 out of a fake blitz",
      press: press("a fake blitz", mugs + " Both dropped, a tackle dropped too, and the nickel came instead. Only four rushed."),
      rot: rot("late spin", "Two safeties showed, then one spun to the deep middle and the other came down."),
      role: { FS: [0, 22, "Deep third"], SS: [14.6, 7, "Curl-flat"], M: [5.4, 9, "Hook"], W: [-13.5, 7, "Curl-flat"] }, drop: { D1: [-2, 5, "Low hole"] }, reads: ["FS", "M"] },
    mugDrop: { w: 4, cov: "c2", shell: "2h", fam: "sim", look: "mug", k: 1.02, name: "Cover 2 out of a fake blitz",
      press: press("a fake blitz", mugs + " Both dropped out, and only the four linemen rushed.") },
    robber: { w: 5, cov: "c1", shell: "2h", tight: 1, name: "Cover 1 Robber",
      rot: rot("Robber", "Two safeties showed. One spun to the deep middle, the other took the tight end, and a linebacker sat in the middle to rob anything inside."),
      role: { W: [-5.5, 6.5, "Hook"] }, reads: ["FS", "M"] },
    man2: { w: 2, cov: "c2m", shell: "2h", name: "2-Man", role: { W: [0, 8, "Hook"] } },
    nail: { w: 6, cov: "c3", shell: "2h", fam: "blitz", rush: ["NB"], name: "Cover 3 with a nickel blitz",
      press: press("a nickel blitz", "Five rushed: the nickel came off the edge and a safety took his spot, with three deep behind it."),
      rot: rot("late spin", "Two safeties showed. One replaced the blitzing nickel, the other spun to the deep middle."),
      role: { FS: [0, 22, "Deep third"], SS: [14.6, 7, "Curl-flat"], M: [1, 8, "Hook"], W: [-13.5, 7, "Curl-flat"] }, reads: ["M"] },
    nailSafety: { w: 3.5, cov: "c3", shell: "2h", fam: "blitz", rush: ["SS"], name: "Cover 3 with a safety blitz",
      press: press("a safety blitz", "Five rushed: a safety came late off the edge, with three deep behind it."),
      rot: rot("late spin", "Two safeties showed. One blitzed, the other spun to the deep middle."),
      role: { FS: [0, 22, "Deep third"], NB: [14.6, 7, "Curl-flat"], M: [1, 8, "Hook"], W: [-13.5, 7, "Curl-flat"] }, reads: ["M"] },
    pick: { w: 2.5, cov: "c1", shell: "2h", tight: 1, fam: "blitz", look: "mug", rush: ["M"], name: "Cover 1 with a linebacker blitz",
      press: press("a linebacker blitz", "Five rushed: one linebacker came through the middle, the other dropped into the hook, man coverage behind it."),
      rot: rot("late spin", "Two safeties showed. One spun to the deep middle, the other took the tight end."),
      role: { M: "rush", W: [-4, 5, "Hook"] } },
    mugZero: { w: 2.5, cov: "c0", shell: "2h", tight: 1, fam: "blitz", look: "mug", rush: ["M", "W"], name: "Cover 0 with six coming",
      press: press("an all-out blitz", mugs + " This time both came. Six rushed and nobody was deep."),
      rot: rot("no one deep", "Two safeties showed, then both came down at the snap."),
      role: { FS: [-3, 6, "Rat"] }, fixed: 1 },
    invert: { w: 3, cov: "c2", cv: "t2n", shell: "1h", name: "Tampa 2 with the nickel deep",
      rot: rot("late swap", "One safety showed. At the snap the nickel sank to a deep half and a safety took the middle."),
      role: { NB: [13.2, 21, "Deep half"], FS: [-13.2, 21, "Deep half"], SS: [0, 15, "Deep middle"], M: [6, 9, "Hook"], W: [-9, 9, "Curl"] }, reads: ["SS", "M"] },
    ...extra,
  };
  // Situation changes. b = blitz calls, s = fake blitzes, m = man coverage, z = the rest.
  const kind = (c) => (c.fam === "blitz" ? "b" : c.fam === "sim" ? "s" : c.cov === "c2m" || c.cov === "c1" ? "m" : "z");
  const NAIL = ["nail", "nailSafety"], ZERO = ["mugZero", "zeroN"], BLITZ = [...NAIL, "pick", ...ZERO, ...Object.keys(extra).filter((k) => extra[k].w && extra[k].fam === "blitz" && k !== "zeroN")];
  function weights(sit, o = {}) {
    const w = Object.fromEntries(Object.entries(calls).map(([k, c]) => [k, c.w]));
    const x = (ids, f) => { for (const k of ids) w[k] *= f; };
    const late = (sit.q === 2 || sit.q === 4) && sit.clk <= 120, deep3 = sit.down >= 3;
    if (sit.down === 1) { x(["six", "quarters", "spin", "spinWeak"], 1.25); x(["man2", ...ZERO, "dbl", "over"], .3); }
    if (sit.down === 2 && sit.togo >= 7) { x(["cloud2", "six", "quarters"], 1.3); x(["sixCreep"], 1.5); }
    if (deep3 && sit.togo <= 3) { x(["robber", "pick", "bear", "dbl", ...ZERO], 2); x(["tampa", "quarters", "invert"], .3); }
    if (deep3 && sit.togo > 3 && sit.togo <= 6) x(["mugSim", "robber", "nail", "nailSafety", "pick", "cat", "catw", "fire"], 1.5);
    if (deep3 && sit.togo >= 7) { x(["tampa", "mugSim", "mugDrop", "man2", "invert"], 1.5); x(["quarters", "spin", "spinWeak"], .6); x(BLITZ, 1.6); }
    if (sit.g <= 20) { x(["robber", "pick", ...ZERO, "quarters"], 1.7); x(["tampa", "invert"], .3); }
    if (sit.sd <= -9 || (late && sit.sd < 0)) { x(BLITZ, .4); x(["cloud2", "six", "quarters"], 1.5); }   // the defense is ahead
    if (late) x(["tampa", "quarters", "man2"], 1.6);
    if (o.mood) x(BLITZ, 1.9);                                                                              // about one game in seven he comes after you
    // He adjusts to what has been working for you.
    x(BLITZ, 1.35);
    const h = o.hist || [];
    if (h.length >= 3) {
      const share = (f) => h.filter(f).length / h.length;
      const quick = share((p) => p.good && p.t < 1.4), long = share((p) => p.good && p.air >= 16), short = share((p) => p.good && p.air < 8);
      if (quick > .4) { x(BLITZ, .6); x(["cloud2", "robber"], 1.5); }
      if (long > .25) x(["six", "quarters", "tampa", "cloud2", "mugDrop"], 1.5);
      if (short > .4) x(["cloud2", "robber", "mugDrop", "sixCreep"], 1.4);
      if (share((p) => p.t > 3) > .4) { x(["six", "quarters"], 1.3); }
    }
    const last = o.calls || [];
    for (const k of new Set(last.slice(-2))) w[k] *= .45;                                                   // no repeating himself
    if (last.length > 1 && last.at(-1) === last.at(-2)) w[last.at(-1)] = 0;
    if (["mugSim", "mugZero", "pick", "dbl", "dogm3"].includes(last.at(-1))) w.mugDrop *= 2;                                // same look, now a bluff
    return w;
  }
  return { calls, weights, kind };
}
