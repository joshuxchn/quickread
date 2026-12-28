// More pass plays for Player vs Computer: double moves, screens, floods and quick throws. Called at the end of movement.mjs. Written up in PLAYS.md.
// Routes are yards from the man's own spot: x toward his sideline, y upfield. `key`: the real-game numbers the site has for that kind of route.
// More line-ups (three tight ends, a hidden receiver, a back out wide) are in groups.mjs.
// hold: [corner of the path, seconds he waits there]. fake: [corner of the path, where the defender jumps to: x, y from that corner, seconds he is fooled].
import { groupRoutes, groupForms, groupPlays, groupWorks, groupRule, groupCode } from "./groups.mjs";
export const passRoutes = {
  ...groupRoutes,
  hitchgo: { n: "Hitch and go", key: "GO", p: [[0, 6], [-.4, 5.4], [.6, 34]], od: 14, w: .46, hold: [2, .1], fake: [1, -.5, .5, .5], open: { c0: [.5, .9], c1: [.55, .95], c2: [.3, .65], c2m: [.1, .35], c3: [.1, .4], c4: [.05, .3] },
    why: { c1: "it’s man, the corner jumps the hitch, and he runs right past him with the safety in the middle", c0: "nobody is deep and the corner jumps the hitch, so he runs right past him" } },
  postcorner: { n: "Post corner", key: "CORNER", p: [[0, 9], [-2.6, 13], [4.6, 21]], ov: 2, oe: .3, w: .42, fake: [2, -1.8, 1.6, .45], deep: 1, open: { c0: [.45, .85], c1: [.55, .92], c2: [.55, .9], c2m: [.2, .5], c3: [.15, .45], c4: [.3, .65] },
    why: { c1: "it’s man, his defender turns inside with the post, and he breaks back to the corner behind him", c2: "the safety turns with the post, and the corner sits short, so the hole behind them is his" } },
  chairgo: { n: "Chair", key: "GO", p: [[0, 5], [3.6, 5.5], [4.4, 34]], od: 14, w: .44, fake: [2, 1.8, .2, .42], open: { c0: [.5, .9], c1: [.5, .9], c2: [.3, .6], c2m: [.12, .4], c3: [.35, .7], c4: [.1, .35] },
    why: { c1: "it’s man, his defender jumps the short out, and he turns it up right past him", c3: "the short man jumps the out and the corner is held outside, so he runs up between them" } },
  cornerpost: { n: "Corner post", key: "POST", p: [[0, 9], [2.6, 12.6], [-4.5, 26]], ov: 2, oe: .35, w: .42, fake: [2, 1.8, 1.4, .45], deep: 1, open: { c0: [.5, .9], c1: [.25, .55], c2: [.55, .9], c2m: [.2, .45], c3: [.12, .4], c4: [.4, .8] },
    why: { c2: "the safety on his side goes with the corner route, so the middle behind him is empty", c4: "the outside man goes with the corner route, and the post goes inside him" } },
  blockgo: { n: "Block and go", key: "GO", p: [[-.4, 2.2], [0, 3], [1.4, 34]], od: 14, w: .46, hold: [1, .4], fake: [1, .3, 1.7, .55], open: { c0: [.55, .95], c1: [.5, .9], c2: [.45, .8], c2m: [.1, .35], c3: [.12, .42], c4: [.05, .3] },
    why: { c1: "his corner comes up for the screen, and he runs right past him", c2: "the short corner comes up for the screen, and he is gone before the safety gets over" } },
  slotgo: { n: "Fade", key: "GO", p: [[1.2, 3], [5.4, 18], [6, 34]], od: 13, w: .44, open: { c0: [.5, .9], c1: [.45, .85], c2: [.35, .7], c2m: [.12, .4], c3: [.4, .75], c4: [.1, .35] },
    why: { c1: "the short throw outside holds the corner in, and the slot runs up the sideline one on one", c3: "the corner sits on the short throw outside, so the slot has the sideline behind him" } },
  whip: { n: "Whip", key: "CROSS", p: [[-.6, 3], [-3.4, 5], [3.6, 5.2]], ov: 2, oe: .3, w: .38, fake: [2, -2, .4, .36], open: { c0: [.5, .9], c1: [.55, .95], c2: [.08, .35], c2m: [.55, .95], c3: [.3, .65], c4: [.4, .8] },
    why: { c1: "it’s man, his defender runs inside with him, and he turns back out alone", c2m: "his defender trails him inside, and he turns back out alone", c0: "his defender runs inside with him, and he turns back out alone" } },
  leak: { n: "Leak", key: "DIG", p: [[.1, .5], [-5, 1.6], [-16, 20]], od: 10, w: .48, hold: [1, .3], fake: [1, .2, 2, .9], open: { c0: [.55, .95], c1: [.5, .9], c2: [.35, .7], c2m: [.3, .65], c3: [.4, .8], c4: [.25, .6] },
    why: { c1: "he blocked first, so his man stopped watching, and everybody else ran the other way", c3: "he blocked first, and the deep men followed the two crossers to the other side" } },
  flat: { n: "Flat", key: "QOUT", p: [[1.5, 1.2], [8.5, 3.6]], ov: 1, oe: .25, w: .4, open: { c0: [.5, .9], c1: [.45, .85], c2: [.08, .35], c2m: [.45, .85], c3: [.3, .6], c4: [.45, .85] } },
  seamin: { n: "Switch seam", key: "GO", p: [[-1, 3], [-6.5, 10], [-7.5, 32]], od: 13, w: .42, open: { c0: [.45, .85], c1: [.4, .8], c2: [.5, .88], c2m: [.12, .42], c3: [.45, .8], c4: [.08, .35] },
    why: { c3: "the two of them switched places, so nobody was sure who had the seam", c2: "the safeties split wide with the two men who switched, and he ran between them" } },
  // Screens. These are blocked for: see __pbStep.
  back: { n: "Screen", key: "QOUT", p: [[.3, 1.1], [1.6, .4], [6.6, .7]], ov: 3, oe: -.2, w: .55, v: 6.4, hold: [1, .15], stop: 1 },
  teback: { n: "Screen", key: "QOUT", p: [[.2, .5], [1.6, -1.6], [6.4, -1.2]], ov: 3, oe: -.2, w: .55, v: 6.4, hold: [1, .25], stop: 1 },   // the tight end's: he blocks, then slides out behind his linemen
  bubble: { n: "Bubble", key: "QOUT", p: [[.7, -1.2], [4.6, -1.5], [6.4, -.7]], ov: 1, oe: .32, w: .5, v: 7, open: { c0: [.5, .9], c1: [.35, .7], c2: [.05, .3], c2m: [.35, .7], c3: [.2, .5], c4: [.4, .8] } },
  tunnel: { n: "Tunnel", key: "QOUT", p: [[.5, 1.2], [-3.4, -.6], [-7, .2]], ov: 2, oe: -.05, w: .5, v: 7 },
  block: { n: "Block", key: "HITCH", p: [[0, 2]], w: .3, blk: 1 },
  // ---- tight ends and backs
  hook: { n: "Hook", key: "HITCH", p: [[-1.6, 5.6], [-2.8, 5]], ov: 1, oe: .1, w: .42, v: 7.8, stop: 1, open: { c0: [.5, .9], c1: [.4, .8], c2: [.4, .75], c2m: [.45, .85], c3: [.5, .9], c4: [.55, .95] } },
  drag: { n: "Drag", key: "CROSS", p: [[-.8, 2.4], [-15, 4.2]], ov: 1, oe: .4, w: .42, v: 7.8, open: { c0: [.5, .9], c1: [.55, .95], c2: [.35, .7], c2m: [.55, .95], c3: [.4, .8], c4: [.5, .9] } },
  tedig: { n: "Dig", key: "DIG", p: [[0, 10.5], [-13, 10.8]], ov: 1, oe: .2, w: .38, v: 7.9, open: { c0: [.35, .75], c1: [.3, .7], c2: [.5, .9], c2m: [.35, .75], c3: [.55, .95], c4: [.4, .8] } },
  teseam: { n: "Seam", key: "GO", p: [[0, 5], [-1.4, 22]], od: 13, w: .42, v: 8, open: { c0: [.45, .85], c1: [.2, .5], c2: [.45, .8], c2m: [.15, .45], c3: [.4, .75], c4: [.1, .4] } },
  bender: { n: "Bender", key: "POST", p: [[0, 5], [-.6, 12], [-5.6, 20]], ov: 2, oe: .3, w: .42, v: 8, deep: 1, open: { c0: [.4, .8], c1: [.15, .45], c2: [.55, .9], c2m: [.15, .45], c3: [.25, .55], c4: [.2, .5] },
    why: { c2: "two safeties stay wide, so he bends in and runs between them" } },
  boxcross: { n: "Crosser", key: "DIG", p: [[-.5, 3], [-6, 8], [-22, 11.5]], ov: 2, oe: .75, w: .48, v: 8, open: { c0: [.45, .85], c1: [.5, .9], c2: [.45, .8], c2m: [.5, .9], c3: [.5, .9], c4: [.4, .8] },
    why: { c1: "he runs all the way across, and nobody can stay with a man going away from him", c3: "the short men came up for the run, and he crossed behind them" } },
  chipflat: { n: "Chip, then flat", key: "QOUT", p: [[.5, .3], [1.4, 1], [8, 2.8]], ov: 2, oe: .3, w: .46, v: 7.8, hold: [1, .4], open: { c0: [.45, .85], c1: [.45, .85], c2: [.12, .4], c2m: [.45, .85], c3: [.35, .7], c4: [.45, .85] } },
  slide: { n: "Slide", key: "QOUT", p: [[-.3, -2.2], [-2.6, -4.2], [-6.2, -4.6], [-8.6, -5.3], [-12.2, -3.8], [-14.8, -1.6], [-22, 2]], ov: 5, oe: .25, w: .5, v: 7.8, open: { c0: [.55, .95], c1: [.5, .9], c2: [.2, .5], c2m: [.5, .9], c3: [.4, .75], c4: [.5, .9] },
    why: { c1: "he started the other way, slipped behind the line, and his man got lost in the traffic" } },
  banana: { n: "Round corner", key: "CORNER", p: [[-.2, 5], [1.2, 8.6], [6.5, 15]], ov: 2, oe: .2, w: .44, v: 7.9, open: { c0: [.45, .85], c1: [.4, .8], c2: [.5, .88], c2m: [.35, .7], c3: [.3, .6], c4: [.3, .65] },
    why: { c1: "his man looked at the run, and he ran past him to the corner" } },
  protect: { n: "Block", key: "HITCH", p: [[.4, -1.1]], w: .3, blk: 1 },
  drift: { n: "Drift", key: "DIG", p: [[-.6, 8], [-3.2, 11], [-14, 11.6]], ov: 2, oe: .15, w: .42, open: { c0: [.4, .8], c1: [.35, .75], c2: [.55, .92], c2m: [.35, .7], c3: [.6, .95], c4: [.45, .85] },
    why: { c3: "the linebackers came up for the run, and he ran into the hole behind them", c2: "the linebackers came up for the run, and he ran into the hole behind them" } },
  snagsit: { n: "Snag", key: "HITCH", p: [[-1.6, 2.4], [-4.6, 5.4]], ov: 2, oe: .02, w: .44, stop: 1, open: { c0: [.55, .95], c1: [.5, .9], c2: [.4, .75], c2m: [.5, .9], c3: [.5, .9], c4: [.5, .9] } },
  // From the backfield (split backs): these start 5 yards behind the line, so 5 here is the line.
  bkflat: { n: "Flat", key: "QOUT", p: [[3.3, 2.2], [6.4, 5.4], [14, 7.8]], ov: 2, oe: .3, w: .46, v: 7.8, open: { c0: [.45, .85], c1: [.4, .8], c2: [.1, .38], c2m: [.4, .8], c3: [.35, .7], c4: [.45, .85] } },
  angle: { n: "Angle", key: "SLANT", p: [[3.3, 2.2], [4.9, 6.8], [-3.2, 12]], ov: 2, oe: .25, w: .44, v: 7.9, fake: [2, 1.6, .4, .4], open: { c0: [.55, .95], c1: [.5, .92], c2: [.5, .9], c2m: [.5, .9], c3: [.35, .7], c4: [.4, .8] },
    why: { c1: "his man ran to the flat with him, and he cut back inside", c2: "the tight end took the middle man away, and he cut into that space" } },
  bkwheel: { n: "Wheel", key: "WHEEL", p: [[3.3, 2.2], [9, 5.6], [12.4, 9.5], [13, 34]], od: 13, w: .44, v: 8, open: { c0: [.5, .9], c1: [.5, .9], c2: [.2, .55], c2m: [.3, .7], c3: [.35, .7], c4: [.25, .6] },
    why: { c1: "a linebacker had to run with him all the way up the sideline", c3: "the corner ran inside with the other receiver, and nobody took him" } },
  // Near the goal line: everything is shorter, because the back line is another defender.
  cornerg: { n: "Corner", key: "CORNER", p: [[-.3, 4.6], [4.6, 8.8]], ov: 1, oe: .3, w: .42, open: { c0: [.45, .85], c1: [.4, .8], c2: [.45, .8], c2m: [.35, .7], c3: [.3, .65], c4: [.3, .65] } },
  backcross: { n: "Back line", key: "DIG", p: [[-.6, 6], [-3, 8.4], [-24, 8.7]], ov: 2, oe: .8, w: .5, open: { c0: [.4, .8], c1: [.45, .85], c2: [.35, .7], c2m: [.45, .85], c3: [.35, .7], c4: [.35, .7] } },
};
// Two more ways to line up. Same numbers as the site's: across the field, off the line, and which way is outside.
export const passForms = {
  ...groupForms,
  K: { n: "Stack", X: [6.8, 0, -1], H: [7.6, -1.9, -1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: -1, t: "Two receivers stacked, one behind the other. The front man clears the way, so nobody can press the second one." },
  P: { n: "Split backs", X: [5.5, 0, -1], H: [23.75, -5, -1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: 1, t: "Two backs beside the quarterback. Either one can block or slip out for a short throw." },
  W: { n: "Wing", big: 1, X: [5.5, 0, -1], H: [36, -1.6, 1], Y: [32.85, -.4, 1], Z: [47.8, -1, 1], rb: -1, t: "Both tight ends on the same side. Good for the run, so the fake works, and one can go short while the other goes deeper." },
};
// name, formation, routes of X, slot, tight end and Z, first look, what it beats, and: deep, red (fine near the goal line), scr (a screen), ln (how many linemen go out in front, if not the usual number), w (picked this much as often), pa (made to follow a run fake), dbl (a double move), o (by coverage: which man, how open from, to, when this play gets him more open than his route alone)
export const passPlays = {
  ...groupPlays,
  hitchgo: ["Hitch and Go", "D", ["hitchgo", "in5", "dig", "comeback"], 0, "Beats tight man. Needs time", { deep: 1, dbl: 1 }],
  postcorner: ["Post Corner", "D", ["dig", "stick", "shallow", "postcorner"], 3, "Beats man and two deep. Needs time", { deep: 1, dbl: 1, o: { c2: [[3, .62, .92], [0, .12, .35]] } }],
  chair: ["Chair", "T", ["comeback", "chairgo", "stick", "hitch"], 1, "Beats man. Needs time", { deep: 1, dbl: 1, o: { c1: [[1, .6, .92], [0, .12, .35]] } }],
  cornerpost: ["Corner Post", "S", ["comeback", "out", "dig", "cornerpost"], 3, "Beats two deep. Needs time", { deep: 1, dbl: 1, bk: "hook", bs: -1, o: { c2: [[3, .62, .92], [0, .12, .35], [2, .12, .4]], c4: [[3, .55, .88], [0, .12, .35]] } }],
  bubblego: ["Bubble and Go", "T", ["dig", "bubble", "hook", "blockgo"], 3, "Beats corners who come up", { deep: 1, dbl: 1 }],
  stacksluggo: ["Stack Sluggo", "K", ["sluggo", "out", "dig", "curl"], 0, "Beats tight man. Needs time", { deep: 1, dbl: 1, o: { c1: [[0, .62, .95]] } }],
  stackslant: ["Stack Slants", "K", ["slant", "flat", "drag", "curl"], 0, "Beats man and a blitz", { red: 1, o: { c1: [[0, .25, .6]], c2: [[0, .08, .3]], c3: [[0, .15, .4]], c4: [[0, .15, .45]] } }],
  whip: ["Bunch Whip", "B", ["slant", "whip", "drag", "corner"], 1, "Beats man, good near the goal line", { red: 1, dbl: 1, o: { c1: [[1, .6, .92], [0, .12, .35], [2, .1, .35], [3, .1, .35]], c2m: [[1, .6, .92], [0, .12, .35], [2, .1, .35], [3, .1, .35]] } }],
  whips: ["Whip Slants", "S", ["whip", "seam", "stick", "slant"], 0, "Beats man and quarters", { red: 1, dbl: 1 }],
  slotfade: ["Slot Fade", "D", ["hitch", "slotgo", "stick", "hitch"], 1, "Beats man and three deep", {}],
  stickcross: ["Stick Cross", "S", ["hitch", "shallow", "stick", "slant"], 2, "Fast, good against a blitz", { red: 1, w: .7 }],
  floodcross: ["Flood Cross", "D", ["post", "xcross", "flat", "sail"], 3, "Beats three deep. Good after runs", { pa: 1, boot: 1, uc: "u", bk: "stay", bs: 1, o: { c3: [[3, .6, .9], [1, .12, .35]] } }],
  leak: ["Tight End Leak", "D", ["go", "shallow", "leak", "comeback"], 2, "Beats zone. Good after runs", { deep: 1, pa: 1, boot: 1, max: 2, uc: "u", bk: "stay", bs: 1 }],
  switchv: ["Switch Verticals", "K", ["seamin", "wheel", "drag", "comeback"], 1, "Beats man and three deep", { deep: 1 }],
  dpost: ["Double Post", "D", ["post", "post", "shallow", "comeback"], 1, "Beats quarters. Good after runs", { deep: 1, pa: 1, uc: "u", bk: "flat", bs: -1, o: { c4: [[1, .58, .9], [3, .12, .4]] } }],
  backscreen: ["Back Screen", "P", ["dig", "back", "block", "go"], 1, "Beats a blitz, not short zones", { scr: "H" }],
  tescreen: ["Tight End Screen", "D", ["dig", "seam", "teback", "go"], 2, "Beats a blitz and man", { in: "e0", scr: "Y", ln: 2 }],
  bubble: ["Bubble Screen", "T", ["slant", "bubble", "block", "block"], 1, "Beats loose corners and a blitz", { scr: "H" }],
  tunnel: ["Tunnel Screen", "B", ["slant", "block", "block", "tunnel"], 3, "Beats a blitz and man", { scr: "Z" }],
  // ---- run or pass: the line blocks a run and one man runs a quick route. Not drawn by themselves, only from the Option menu and by the computer (options.mjs).
  ro_slant: ["Run or Slant", "D", ["slant", "flat", "protect", "hitch"], 0, "You decide after the snap", { in: "-", ro: "ro_slant", fam: "quick", pa: 0, bk: "stay" }],
  ro_stick: ["Run or Stick", "D", ["hitch", "flat", "stick", "go"], 2, "You decide after the snap", { in: "-", ro: "ro_stick", fam: "quick", pa: 0, bk: "stay" }],
  ro_bub: ["Run or Bubble", "T", ["hitch", "bubble", "protect", "block"], 1, "You decide after the snap", { in: "-", ro: "ro_bub", fam: "quick", pa: 0, bk: "stay", scr: "H", ln: 0 }],
  slip: ["Slip Screen", "D", ["tunnel", "block", "stick", "slant"], 0, "Beats a blitz and three deep", { in: "eh0", scr: "X", ln: 1, w: .35, bk: "flat", bs: 1 }],
  // ---- two tight ends (left tight end is the second name in the list, right tight end the third)
  h_flats: ["Slants and Flats", "D", ["slant", "flat", "flat", "slant"], 0, "Fast. Beats man", { fam: "quick", in: "eh", on: "sm", red: 1, bk: "check" }],
  h_curls: ["Curls and Flat", "H", ["curl", "hook", "flat", "curl"], 3, "Beats three deep", { fam: "quick", in: "h", on: "1l", red: 1, bk: "flat", bs: -1 }],
  h_stick: ["Tight End Stick", "H", ["slant", "flat", "stick", "go"], 2, "Fast. Beats zone", { fam: "quick", w: .7, in: "h", on: "1sm", red: 1, bk: "flat", bs: 1 }],
  h_drive: ["Tight End Drive", "H", ["comeback", "shallow", "tedig", "go"], 1, "Beats man and zone", { fam: "mid", in: "h", on: "1ml", red: 1, bk: "flat", bs: -1 }],
  h_outs: ["Tight End Out", "H", ["go", "out", "hook", "curl"], 1, "Fast. Beats three deep", { fam: "quick", w: .7, in: "h", on: "1m", red: 1, bk: "flat", bs: 1 }],
  h_corner: ["Tight End Corner", "H", ["dig", "drag", "corner", "hitch"], 2, "Beats two deep", { fam: "mid", in: "h", on: "ml", red: 1, bk: "flat", bs: -1 }],
  h_dig: ["Tight End Dig", "H", ["post", "flat", "tedig", "comeback"], 2, "Beats zone", { fam: "mid", in: "h", on: "1ml", bk: "hook", bs: 1 }],
  h_sucker: ["Seam and Hook", "H", ["dig", "hook", "teseam", "comeback"], 2, "Beats two deep. Good after runs", { fam: "pa", in: "h", on: "1ml", pa: 1, bk: "flat", bs: -1 }],
  h_mills: ["Post over Dig", "H", ["comeback", "chipflat", "dig", "post"], 3, "Beats quarters. Good after runs", { fam: "pa", in: "h", on: "1s", pa: 1, deep: 1, bk: "check", bs: -1 }],
  h_drift: ["Drift", "H", ["drift", "protect", "chipflat", "go"], 0, "Beats zone. Good after runs", { fam: "pa", in: "h", on: "1s", pa: 1, uc: "u", bk: "check", bs: 1 }],
  h_yankee: ["Post and Over", "H", ["post", "protect", "chipflat", "deepover"], 0, "Beats man. Good after runs", { fam: "pa", in: "h", on: "1s", pa: 1, uc: "u", deep: 1, bk: "check", bs: 1 }],
  h_cross: ["Tight End Over", "H", ["go", "protect", "xcross", "comeback"], 2, "Beats two deep. Good after runs", { fam: "pa", in: "h", on: "1m", pa: 1, uc: "u", bk: "flat", bs: 1 }],
  h_sail: ["Sail off the Fake", "H", ["curl", "protect", "sail", "post"], 2, "Beats three deep. Good after runs", { fam: "pa", in: "h", on: "1m", pa: 1, uc: "u", bk: "flat", bs: -1 }],
  h_shot: ["Two Man Shot", "H", ["post", "protect", "protect", "dig"], 0, "Two men out, everyone else blocks", { fam: "pa", in: "h", on: "s", pa: 1, uc: "u", deep: 1, max: 2, bk: "check", bs: 1 }],
  h_boot: ["Boot Flood", "H", ["post", "boxcross", "chipflat", "go"], 1, "Roll out, everyone goes with you", { fam: "boot", in: "h", on: "1s", pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  h_slide: ["Boot Slide", "H", ["boxcross", "slide", "protect", "comeback"], 1, "Roll out. Beats man", { fam: "boot", in: "h", on: "1s", pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  h_leak: ["Throwback Leak", "H", ["deepover", "drag", "leak", "go"], 2, "Everyone goes one way, he sneaks the other", { fam: "boot", in: "h", on: "1s", pa: 1, uc: "u", boot: 1, deep: 1, max: 2, bk: "stay", bs: 1 }],
  h_spider: ["Flat and Corner", "W", ["shallow", "flat", "banana", "go"], 1, "Beats man. Good near the goal line", { fam: "pa", in: "h", on: "s", red: 1, goal: 1, pa: 1, uc: "i", bk: "stay", bs: 1 }],
  h_goal: ["Goal Line Corner", "W", ["backcross", "flat", "cornerg", "go"], 1, "For the last few yards", { fam: "pa", in: "h", on: "s", only: 10, red: 1, goal: 1, pa: 1, uc: "i", bk: "stay", bs: 1 }],
  h_high: ["Goal Line Cross", "H", ["backcross", "drag", "flat", "cornerg"], 1, "Beats man near the goal line", { fam: "quick", in: "h", on: "sm", only: 12, red: 1, goal: 1, bk: "flat", bs: -1 }],
  h_screen: ["Tight End Screen", "H", ["go", "protect", "teback", "go"], 2, "Beats a blitz", { in: "h", scr: "Y", ln: 2, max: 2, bk: "stay", bs: -1 }],
  h_rsail: ["Corner off the Fake", "H", ["backcross", "protect", "cornerg", "go"], 2, "Good near the goal line, after runs", { fam: "pa", in: "h", on: "1sm", only: 20, red: 1, goal: 1, pa: 1, uc: "u", bk: "flat", bs: -1 }],
  h_pop: ["Tight End Pop", "H", ["slant", "protect", "hook", "cornerg"], 2, "Fast. Good near the goal line, after runs", { fam: "pa", in: "h", on: "1sm", only: 20, red: 1, goal: 1, pa: 1, bk: "flat", bs: -1 }],
  h_rboot: ["Goal Line Boot", "H", ["backcross", "slide", "cornerg", "go"], 1, "Roll out, one short, one in the corner", { fam: "boot", in: "h", on: "1sm", only: 12, red: 1, goal: 1, pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  // ---- two backs (the second name in the list is the back on the left)
  p_angle: ["Back Angle", "P", ["comeback", "angle", "teseam", "curl"], 1, "Beats a slow linebacker", { fam: "mid", in: "e", on: "ml", red: 1, bk: "flat", bs: 1 }],
  p_wheel: ["Back Wheel", "P", ["post", "bkwheel", "hook", "comeback"], 1, "Beats man. Needs time", { fam: "deep", in: "e", on: "1s", deep: 1, bk: "flat", bs: 1 }],
  p_flats: ["Two Back Flats", "P", ["curl", "bkflat", "hook", "curl"], 0, "Beats three deep", { fam: "quick", in: "e", on: "1m", red: 1, bk: "flat", bs: 1 }],
  p_slant: ["Slant and Back Flat", "P", ["slant", "bkflat", "hook", "comeback"], 0, "Fast. Beats man", { fam: "quick", in: "e", on: "sm", red: 1, bk: "flat", bs: 1 }],
  p_dig: ["Two Back Dig", "P", ["post", "bkflat", "tedig", "curl"], 2, "Beats zone", { fam: "mid", in: "e", on: "1ml", bk: "hook", bs: 1 }],
  p_cross: ["Two Back Over", "P", ["go", "bkflat", "xcross", "comeback"], 2, "Beats quarters. Good after runs", { fam: "pa", in: "e", on: "1sm", pa: 1, uc: "i", bk: "stay", bs: 1 }],
  p_goal: ["Goal Line Slant", "P", ["slant", "bkflat", "cornerg", "go"], 0, "Good near the goal line, after runs", { fam: "pa", in: "e", on: "1sm", only: 20, red: 1, goal: 1, pa: 1, uc: "i", bk: "stay", bs: 1 }],
  // ---- one tight end
  rslant: ["Slant off the Fake", "D", ["slant", "flat", "cornerg", "go"], 0, "Fast. Good near the goal line, after runs", { fam: "pa", in: "e", on: "1sm", only: 20, red: 1, goal: 1, pa: 1, bk: "flat", bs: -1 }],
  rboot: ["Trips Goal Line Boot", "T", ["backcross", "cornerg", "flat", "go"], 1, "Roll out, one short, one in the corner", { fam: "boot", in: "e", on: "1sm", only: 12, red: 1, goal: 1, pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  dslants: ["Double Slants", "D", ["slant", "slant", "flat", "slant"], 1, "Fast. Beats man and a blitz", { fam: "quick", in: "e", on: "sm", red: 1, bk: "check" }],
  inscorner: ["Ins and Corner", "D", ["in5", "corner", "hook", "in5"], 1, "Beats two deep", { fam: "quick", in: "e", on: "ml", red: 1, bk: "flat", bs: 1 }],
  benders: ["Four Verticals", "S", ["go", "seam", "bender", "go"], 1, "Beats two deep and three deep. Needs time", { fam: "deep", in: "e", on: "l", vert: 1, deep: 1, bk: "hook", bs: -1 }],
  scissors3: ["Trips Post Corner", "T", ["dig", "corner", "hook", "post"], 3, "Beats quarters. Needs time", { fam: "deep", in: "e", on: "ml", deep: 1, bk: "flat", bs: -1 }],
  bootflood3: ["Trips Boot Flood", "T", ["boxcross", "sail", "flat", "go"], 1, "Roll out. Beats three deep", { fam: "boot", in: "e", on: "1sm", pa: 1, uc: "u", boot: 1, bk: "stay", bs: 1 }],
  redsnag: ["Goal Line Snag", "B", ["slant", "cornerg", "flat", "snagsit"], 3, "Beats man near the goal line", { fam: "quick", in: "e", on: "sm", only: 15, red: 1, goal: 1, bk: "flat", bs: -1 }],
  redrub: ["Goal Line Rub", "T", ["backcross", "flat", "protect", "cornerg"], 1, "Beats man near the goal line", { fam: "quick", in: "e", on: "sm", only: 10, red: 1, goal: 1, bk: "flat", bs: -1 }],
  // ---- empty backfield
  e_stick: ["Empty Stick", "S", ["slant", "slant", "stick", "go"], 2, "Out fast. Beats zone", { fam: "quick", in: "0", on: "sml", red: 1 }],
  e_levels: ["Empty Levels", "S", ["in5", "dig", "hook", "comeback"], 0, "Beats two deep. Out fast", { fam: "mid", in: "0", on: "ml" }],
};
export const passFix = {
  // the site's plays: [new routes, first look, extra], or 0 to leave the play out. Copies (Spread, Trips, Bunch ...) follow by themselves.
  smash: [["hitch", "corner", "hook", "hitch"], 1, { bk: "check" }],
  flood: [["dig", "sail", "flat", "go"], 1, { bk: "check", bs: -1 }],
  dagger: [["dig", "seam", "drag", "comeback"], 0, { bk: "flat", bs: 1 }],
  ycross: [["go", "flat", "xcross", "curl"], 2, { bk: "hook", bs: 1 }],
  mills: [["post", "dig", "hook", "comeback"], 0, { bk: "flat", bs: 1 }],
  slants: [["slant", "seam", "flat", "slant"], 0, { bk: "check" }],
  levels: [["dig", "in5", "teseam", "go"], 0, { bk: "flat", bs: 1 }],
  yankee: [["post", "out", "hook", "deepover"], 0, { pa: 1, uc: "u", bk: "flat", bs: -1 }],
  sluggo: [["sluggo", "shallow", "tedig", "sluggo"], 0, { bk: "flat", bs: -1 }],
  pwheel: [["dig", "wheel", "hook", "post"], 1, { deep: 1, bk: "flat", bs: -1 }],
  outup: [["outup", "dig", "flat", "comeback"], 0, { bk: "check" }],
  verts: 0,
  postout: [["comeback", "seam", "stick", "post"], 3, { bk: "hook", bs: -1 }],
  slantflat: [["slant", "seam", "dig", "curl"], 0, { bk: "angle", bs: 1 }],
  smashdig: [["hitch", "corner", "dig", "comeback"], 1, { bk: "check", bs: -1 }],
  scissors: [["corner", "post", "drag", "comeback"], 1, { bk: "flat", bs: 1 }],
  snag: [["comeback", "snagsit", "flat", "corner"], 1, { bk: "flat", bs: -1 }],
  sucker: [["dig", "hook", "teseam", "comeback"], 0, { bk: "angle", bs: 1 }],
  pin: [["curl", "flat", "dig", "post"], 3, { bk: "check" }],
  flat7: [["corner", "flat", "hook", "go"], 0, { bk: "flat", bs: 1 }],
  hoss: [["hitch", "seam", "hook", "hitch"], 1, { bk: "check" }],
  bench: [["sail", "flat", "drag", "curl"], 0, { bk: "flat", bs: 1 }],
  bench_b: [["sail", "curl", "drag", "flat"], 0, { bk: "flat", bs: -1 }],
  hank: [["curl", "flat", "hook", "curl"], 2, { bk: "flat", bs: 1 }],
  curlflat: [["curl", "flat", "drag", "comeback"], 0, { bk: "flat", bs: 1 }],
  slantwheel: [["slant", "wheel", "hook", "dig"], 1, { bk: "flat", bs: 1 }],
  postdig: [["dig", "post", "hook", "comeback"], 1, { bk: "flat", bs: 1 }],
  yover: [["post", "flat", "deepover", "comeback"], 2, { pa: 1, uc: "u", bk: "flat", bs: -1 }],
  outuppost: 0,
  pwheel_d: [["post", "wheel", "hook", "comeback"], 1, { deep: 1, bk: "flat", bs: 1 }],
  pwheel_s: [["post", "wheel", "hook", "comeback"], 1, { deep: 1, bk: "flat", bs: 1 }],
  curlcorner: [["curl", "corner", "hook", "comeback"], 1, { bk: "flat", bs: 1 }],
  postcurl: [["post", "curl", "flat", "curl"], 0, { bk: "check" }],
  smashdiv: [["dig", "corner", "teseam", "hitch"], 1, { bk: "angle", bs: -1 }],
  tverts: [["comeback", "seam", "deepover", "go"], 1, { vert: 1, bk: "hook", bs: 1 }],
  tosser: [["dig", "slant", "flat", "slant"], 1, { bk: "hook", bs: -1 }],
  tyankee: [["post", "shallow", "chipflat", "deepover"], 3, { pa: 1, bk: "flat", bs: 1 }],
  toutup: [["dig", "out", "hook", "outup"], 3, { bk: "flat", bs: -1 }],
  tsluggo: [["comeback", "shallow", "tedig", "sluggo"], 3, { bk: "flat", bs: -1 }],
  twheel: 0,
  curlsail: 0,
  spacing: [["slant", "hitch", "hook", "flat"], 1, { bk: "flat", bs: -1 }],
  ncaa: [["dig", "post", "shallow", "corner"], 1, { bk: "flat", bs: -1 }],
  bflood: [["dig", "sail", "drag", "go"], 1, { bk: "flat", bs: -1 }],
  dagger_b: 0,
  tare_b: 0,
  ystick_b: 0,
  fadestick: [["go", "snagsit", "flat", "corner"], 1, { bk: "flat", bs: -1 }],
};
export const passbook = {
  // Who is on the field, in %: one tight end, two tight ends, two backs, nobody behind the passer, three tight ends.
  sets: { first: [54, 17, 8, 7, 14], short: [40, 20, 8, 6, 26], mid: [59, 11, 8, 9, 13], long: [66, 9, 6, 10, 9], third1: [50, 14, 6, 11, 19], third4: [74, 5, 6, 13, 2], third8: [80, 3, 4, 13, 0], red: [56, 16, 7, 9, 12], goal: [36, 23, 7, 6, 28] },
  // What kind of pass, in %: quick, middle, deep, run fake, boot, screen.
  kinds: { first: [22, 26, 9, 26, 9, 8], short: [22, 18, 14, 28, 12, 6], mid: [28, 30, 8, 18, 7, 9], long: [22, 36, 11, 12, 4, 15], third1: [48, 30, 6, 6, 5, 5], third4: [35, 47, 9, 0, 0, 9], third8: [14, 52, 20, 0, 0, 14], red: [36, 36, 9, 11, 5, 3], goal: [54, 16, 0, 20, 8, 2] },
  vary: { play: 12, look: 3, lookW: .4, form: [.7, .4], kind: .55 },   // plays kept out of the last this many; same first look in the last 3 snaps; same lineup once or twice running; same kind twice running

  // How often a screen is there, by coverage, and how far it goes when it is caught (average yards).
  screen: { blitz: [.86, 1], sim: [.45, .8], back: { c0: [.8, 1], c1: [.25, .55], c2: [.1, .35], c2m: [.35, .65], c3: [.2, .5], c4: [.3, .65] }, teback: { c0: [.75, 1], c1: [.45, .8], c2: [.1, .35], c2m: [.45, .8], c3: [.2, .5], c4: [.2, .5] }, bubble: { c0: [.6, .95], c1: [.45, .8], c2: [.35, .7], c2m: [.3, .6], c3: [.12, .4], c4: [.35, .7] }, slip: { c0: [.7, 1], c1: [.5, .9], c2: [.4, .7], c2m: [.1, .3], c3: [.2, .5], c4: [.2, .5] }, tunnel: { c0: [.75, 1], c1: [.5, .9], c2: [.15, .45], c2m: [.5, .85], c3: [.2, .5], c4: [.35, .7] } },
  gain: { good: 7.5, bad: 3.5 }, wild: .008,
  line: { back: [3, .95], teback: [3, .65], bubble: [1, .5], tunnel: [3, .55] },   // how many linemen go out in front, and when they let go of the rush
  run: { ol: 6, rec: 6.8, a: 13 }, reach: 1.1, hold: [.35, .6], long: 3.2, seen: .7, sit: [2.3, 1.6, 2.2, 3, 2, .4], look: 9, zone: [.3, .7],   // blockers: speed; how close is locked up; seconds a block lasts, at least and up to that much more, how much longer for a running back, and how much of it is lost against a defense that has just seen screen after screen; sit: what screen after screen teaches them: how much closer and faster (yards, yards a second) his man jumps it, how far in front of him the men in a zone stay, from how much farther over a deep man comes down, how fast he comes off a block, and the share of his speed he keeps in one before the catch; how far from the runner they look for somebody; zone: men in a zone face the throw, so a block on them lasts this much of the time, and they still move at this much of their speed
  read: [.2, 16, 6.8, .6, 1.1],   // a zone: seconds until they see the screen, from how far they come, and how fast; seconds until a deep man with nobody to cover comes down; and how much later against a running back, who blocks first
  again: .22,   // how much less open a play's first look is each time you repeat it
  cpu: 1,   // how often the computer calls slow deep plays, against how often you get them
};
// How often each play has a clear answer, by coverage (for a screen, how often it is there). Measured, like the site's own table: see PLAYS.md.
export const passWorks = {
  ...groupWorks,
  hitchgo: { c0: 1, c1: 1, c2: .17, c2m: .63, c3: .2, c4: .67 },
  postcorner: { c0: .33, c1: .97, c2: 1, c2m: .87, c3: 0, c4: .6 },
  chair: { c0: .5, c1: 1, c2: 1, c2m: .37, c3: 1, c4: .53 },
  cornerpost: { c0: 1, c1: .03, c2: 1, c2m: .13, c3: 0, c4: .73 },
  bubblego: { c0: .23, c1: 1, c2: .13, c2m: .33, c3: 0, c4: .47 },
  stacksluggo: { c0: .83, c1: 1, c2: 0, c2m: .57, c3: 0, c4: .07 },
  stackslant: { c0: 0, c1: 1, c2: .17, c2m: 1, c3: .1, c4: .3 },
  whip: { c0: .43, c1: 1, c2: .67, c2m: 1, c3: .6, c4: .47 },
  whips: { c0: 1, c1: 1, c2: .63, c2m: 1, c3: 1, c4: 1 },
  slotfade: { c0: .5, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  stickcross: { c0: .5, c1: 1, c2: .5, c2m: 1, c3: 1, c4: 1 },
  floodcross: { c0: .9, c1: .1, c2: .83, c2m: .7, c3: 1, c4: .3 },
  leak: { c0: 0, c1: .6, c2: 1, c2m: .73, c3: 1, c4: 1 },
  switchv: { c0: 1, c1: .93, c2: .27, c2m: .83, c3: 1, c4: 1 },
  dpost: { c0: 1, c1: .53, c2: .07, c2m: .73, c3: 1, c4: 1 },
  backscreen: { c0: .9, c1: .4, c2: .22, c2m: .5, c3: .35, c4: .47 },
  tescreen: { c0: .88, c1: .63, c2: .22, c2m: .63, c3: .35, c4: .35 },
  bubble: { c0: .77, c1: .63, c2: .52, c2m: .45, c3: .26, c4: .52 },
  tunnel: { c0: .88, c1: .7, c2: .3, c2m: .68, c3: .35, c4: .52 },
  slip: { c0: .85, c1: .7, c2: .55, c2m: .2, c3: .35, c4: .35 },
  p_angle: { c0: .47, c1: .53, c2: .67, c2m: .73, c3: .27, c4: .27 },
  p_slant: { c0: .5, c1: .77, c2: .3, c2m: .13, c3: .73, c4: .83 },
  p_goal: { c0: 1, c1: .57, c2: 0, c2m: .17, c3: .23, c4: .4 },
  dslants: { c0: .17, c1: .53, c2: .63, c2m: .5, c3: .73, c4: .57 },
  scissors3: { c0: .9, c1: .7, c2: 1, c2m: .43, c3: 1, c4: .6 },
  redrub: { c0: .53, c1: .07, c2: .27, c2m: .33, c3: 0, c4: 0 },
  dagger_v: { c0: .8, c1: .5, c2: .1, c2m: .6, c3: 1, c4: 1 },
  slants_v: { c0: 1, c1: 1, c2: .6, c2m: .77, c3: .53, c4: .17 },
  sluggo_v: { c0: 0, c1: 1, c2: 1, c2m: 1, c3: 0, c4: .37 },
  scissors_v: { c0: .93, c1: .27, c2: 1, c2m: .83, c3: 1, c4: 1 },
  pin_v: { c0: .97, c1: .2, c2: .37, c2m: .5, c3: 0, c4: .77 },
  hoss_v: { c0: .97, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  curlflat_v: { c0: 0, c1: .87, c2: 0, c2m: .7, c3: .1, c4: .17 },
  postdig_v: { c0: .97, c1: .07, c2: .07, c2m: .13, c3: 0, c4: .47 },
  pwheel_d_v: { c0: 1, c1: .67, c2: 1, c2m: .67, c3: 1, c4: 1 },
  smashdiv_v: { c0: .3, c1: .57, c2: 1, c2m: .23, c3: .1, c4: .47 },
  tyankee_v: { c0: 1, c1: .6, c2: 1, c2m: .63, c3: 0, c4: .4 },
  spacing_v: { c0: .5, c1: 1, c2: .43, c2m: 1, c3: 1, c4: 1 },
  dagger_s_v: { c0: .83, c1: .4, c2: .13, c2m: .5, c3: 0, c4: .8 },
  mills_s_v: { c0: 1, c1: .07, c2: 1, c2m: .73, c3: 0, c4: .6 },
  yankee_s_v: { c0: 1, c1: .57, c2: 1, c2m: .4, c3: 0, c4: .87 },
  scissors_t_v: { c0: .93, c1: .43, c2: 1, c2m: .83, c3: 1, c4: 1 },
  bench_s_v: { c0: .93, c1: 1, c2: 1, c2m: .77, c3: 1, c4: .67 },
  curlcorner_s_v: { c0: .47, c1: .23, c2: 1, c2m: .17, c3: 1, c4: .6 },
  postcurl_t_v: { c0: .97, c1: .17, c2: .5, c2m: .03, c3: .5, c4: .5 },
  pin_s_v: { c0: .97, c1: .3, c2: .47, c2m: .1, c3: 0, c4: .9 },
  postout_t_v: { c0: .4, c1: .17, c2: 1, c2m: .27, c3: 1, c4: .7 },
  hank_s_v: { c0: .33, c1: .83, c2: .57, c2m: .83, c3: 1, c4: 1 },
  curlflat_t_v: { c0: .07, c1: .9, c2: .1, c2m: .63, c3: 1, c4: .2 },
  postdig_s_v: { c0: .9, c1: .13, c2: .07, c2m: .13, c3: 1, c4: .77 },
  smashdig_t_v: { c0: .77, c1: .33, c2: .17, c2m: .5, c3: 0, c4: .7 },
  smashdiv_b_v: { c0: .4, c1: .6, c2: 1, c2m: .3, c3: .03, c4: .53 },
  hoss_b_v: { c0: 1, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  h_stick: { c0: .5, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  h_corner: { c0: .3, c1: .77, c2: .37, c2m: .9, c3: .23, c4: .4 },
  h_mills: { c0: 1, c1: .03, c2: .9, c2m: .37, c3: .6, c4: .87 },
  h_cross: { c0: .7, c1: .2, c2: 1, c2m: .73, c3: 0, c4: .47 },
  h_boot: { c0: 1, c1: 0, c2: 1, c2m: .1, c3: 1, c4: 1 },
  h_spider: { c0: .63, c1: 1, c2: .13, c2m: 1, c3: .97, c4: .93 },
  h_screen: { c0: .88, c1: .63, c2: .22, c2m: .63, c3: .35, c4: .35 },
  h_rboot: { c0: .3, c1: .03, c2: 0, c2m: .17, c3: 0, c4: .07 },
  p_wheel: { c0: 1, c1: .83, c2: 1, c2m: .37, c3: 1, c4: 1 },
  p_dig: { c0: .93, c1: .13, c2: 0, c2m: .1, c3: 0, c4: .07 },
  rslant: { c0: 1, c1: .57, c2: .27, c2m: .13, c3: .37, c4: .37 },
  inscorner: { c0: 1, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  bootflood3: { c0: 1, c1: .77, c2: 1, c2m: .2, c3: .37, c4: .53 },
  smash_v: { c0: .5, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  ycross_v: { c0: .13, c1: .7, c2: 1, c2m: 1, c3: 1, c4: .03 },
  levels_v: { c0: .67, c1: .73, c2: .23, c2m: .67, c3: 1, c4: .73 },
  pwheel_v: { c0: 1, c1: .93, c2: .13, c2m: .5, c3: .9, c4: .53 },
  snag_v: { c0: .47, c1: .3, c2: 1, c2m: .43, c3: 1, c4: .7 },
  postout_v: { c0: 1, c1: .1, c2: 1, c2m: .27, c3: 1, c4: .7 },
  bench_v: { c0: 0, c1: .8, c2: .27, c2m: .73, c3: .67, c4: .73 },
  slantwheel_v: { c0: 1, c1: 1, c2: .4, c2m: .9, c3: .47, c4: 1 },
  smashdig_v: { c0: .83, c1: .3, c2: .3, c2m: .33, c3: 0, c4: .67 },
  curlcorner_v: { c0: .43, c1: .3, c2: 1, c2m: .13, c3: 1, c4: .47 },
  tverts_v: { c0: 1, c1: .07, c2: 1, c2m: 0, c3: .1, c4: .33 },
  toutup_v: { c0: .23, c1: .7, c2: .1, c2m: .3, c3: 0, c4: .43 },
  ncaa_v: { c0: .77, c1: .8, c2: 1, c2m: .7, c3: 1, c4: .73 },
  ycross_s_v: { c0: .93, c1: .13, c2: .4, c2m: 1, c3: 0, c4: .03 },
  mills_t_v: { c0: .83, c1: .07, c2: 1, c2m: .07, c3: 0, c4: .57 },
  outup_s_v: { c0: 1, c1: .07, c2: .1, c2m: .33, c3: 0, c4: .03 },
  pwheel_s_v: { c0: 1, c1: .9, c2: 1, c2m: .33, c3: 1, c4: .67 },
  bench_t_v: { c0: .03, c1: .73, c2: .33, c2m: .73, c3: .6, c4: .7 },
  curlcorner_t_v: { c0: .47, c1: .23, c2: 1, c2m: .2, c3: 1, c4: .5 },
  sucker_s_v: { c0: .33, c1: 0, c2: .27, c2m: .07, c3: 1, c4: .53 },
  pin_t_v: { c0: .83, c1: .23, c2: 1, c2m: .67, c3: 0, c4: .43 },
  flat7_s_v: { c0: .3, c1: .57, c2: 1, c2m: 1, c3: 1, c4: 1 },
  hank_t_v: { c0: .47, c1: .77, c2: .3, c2m: .77, c3: .43, c4: .87 },
  slantwheel_s_v: { c0: .93, c1: .93, c2: .4, c2m: .8, c3: .93, c4: .77 },
  postdig_t_v: { c0: .97, c1: .03, c2: .07, c2m: .1, c3: 0, c4: .63 },
  yover_s_v: { c0: 1, c1: .03, c2: 1, c2m: .73, c3: 1, c4: .1 },
  hoss_s_v: { c0: 1, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  fadestick_v: { c0: .5, c1: .97, c2: 1, c2m: 1, c3: 1, c4: 1 },
  h_drive: { c0: 0, c1: .47, c2: .2, c2m: .57, c3: .87, c4: .57 },
  h_dig: { c0: .83, c1: .1, c2: 0, c2m: .07, c3: 0, c4: .33 },
  h_drift: { c0: .53, c1: .4, c2: .07, c2m: .47, c3: 0, c4: .13 },
  h_sail: { c0: .83, c1: .93, c2: 1, c2m: .63, c3: 1, c4: .4 },
  h_slide: { c0: 0, c1: .1, c2: 1, c2m: .17, c3: .33, c4: .43 },
  h_goal: { c0: .17, c1: .13, c2: 0, c2m: .07, c3: .13, c4: .17 },
  h_rsail: { c0: .47, c1: .3, c2: .1, c2m: .2, c3: .23, c4: .27 },
  e_stick: { c0: .47, c1: .63, c2: .73, c2m: .97, c3: .67, c4: 1 },
  h_flats: { c0: .5, c1: 1, c2: .57, c2m: .67, c3: 1, c4: .8 },
  p_flats: { c0: .33, c1: .57, c2: .97, c2m: .43, c3: 1, c4: .73 },
  p_cross: { c0: 0, c1: .23, c2: 1, c2m: .83, c3: 0, c4: .47 },
  rboot: { c0: 1, c1: .03, c2: 0, c2m: .1, c3: .07, c4: 0 },
  benders: { c0: 1, c1: 0, c2: .07, c2m: 0, c3: .57, c4: 0 },
  redsnag: { c0: .93, c1: .2, c2: .07, c2m: .03, c3: .03, c4: .17 },
  flood_v: { c0: .5, c1: 1, c2: .83, c2m: .53, c3: .17, c4: .4 },
  mills_v: { c0: .83, c1: .17, c2: .07, c2m: .07, c3: 0, c4: .8 },
  yankee_v: { c0: 1, c1: .4, c2: 1, c2m: .4, c3: 0, c4: .83 },
  outup_v: { c0: .13, c1: 0, c2: 0, c2m: .13, c3: 0, c4: .13 },
  sucker_v: { c0: .4, c1: .17, c2: .1, c2m: .2, c3: 1, c4: .67 },
  flat7_v: { c0: .4, c1: .57, c2: 1, c2m: 1, c3: 1, c4: 1 },
  hank_v: { c0: .33, c1: .8, c2: .3, c2m: .6, c3: .9, c4: .93 },
  slantflat_v: { c0: .93, c1: .37, c2: .97, c2m: .7, c3: .07, c4: .33 },
  yover_v: { c0: 1, c1: .47, c2: 1, c2m: .73, c3: 1, c4: 1 },
  postcurl_v: { c0: .8, c1: .2, c2: .07, c2m: .03, c3: 0, c4: .43 },
  tosser_v: { c0: .1, c1: .53, c2: .37, c2m: .4, c3: .13, c4: .43 },
  tsluggo_v: { c0: 0, c1: .3, c2: 1, c2m: .5, c3: 1, c4: .1 },
  bflood_v: { c0: 0, c1: .43, c2: .9, c2m: .7, c3: .2, c4: .57 },
  ycross_t_v: { c0: .17, c1: .6, c2: .97, c2m: .97, c3: 1, c4: .33 },
  levels_s_v: { c0: .53, c1: .7, c2: .07, c2m: .63, c3: 1, c4: .67 },
  scissors_s_v: { c0: .9, c1: .37, c2: 1, c2m: .73, c3: .9, c4: .2 },
  snag_b_v: { c0: .47, c1: .17, c2: 1, c2m: .5, c3: 1, c4: .63 },
  bench_b_v: { c0: .03, c1: .7, c2: .47, c2m: .63, c3: .47, c4: .3 },
  postcurl_s_v: { c0: .8, c1: .1, c2: .7, c2m: .13, c3: 1, c4: .5 },
  sucker_t_v: { c0: .37, c1: .03, c2: .13, c2m: .1, c3: 0, c4: .6 },
  postout_s_v: { c0: 1, c1: .03, c2: 1, c2m: .2, c3: 1, c4: .7 },
  flat7_t_v: { c0: .23, c1: .57, c2: 1, c2m: 1, c3: 1, c4: 1 },
  curlflat_s_v: { c0: .07, c1: .9, c2: .2, c2m: .7, c3: .4, c4: .17 },
  slantflat_s_v: { c0: 1, c1: .57, c2: .07, c2m: 0, c3: 1, c4: .33 },
  smashdig_s_v: { c0: .9, c1: .17, c2: .33, c2m: .2, c3: 0, c4: .63 },
  yover_t_v: { c0: 1, c1: .63, c2: 1, c2m: .7, c3: 1, c4: .97 },
  hoss_t_v: { c0: 1, c1: 1, c2: 1, c2m: 1, c3: 1, c4: 1 },
  h_curls: { c0: .23, c1: .7, c2: .03, c2m: .37, c3: 0, c4: .43 },
  h_outs: { c0: .43, c1: .57, c2: 1, c2m: .67, c3: 1, c4: .97 },
  h_sucker: { c0: .87, c1: .07, c2: .07, c2m: .23, c3: 0, c4: .5 },
  h_yankee: { c0: 1, c1: .23, c2: 1, c2m: .23, c3: 0, c4: .37 },
  h_shot: { c0: .73, c1: 0, c2: .1, c2m: 0, c3: 0, c4: 0 },
  h_leak: { c0: 0, c1: .1, c2: .1, c2m: .43, c3: 0, c4: .4 },
  h_high: { c0: .47, c1: .4, c2: .37, c2m: .47, c3: 0, c4: .03 },
  h_pop: { c0: .93, c1: .47, c2: .23, c2m: .27, c3: 0, c4: 0 },
  e_levels: { c0: 1, c1: .13, c2: .77, c2m: .17, c3: .23, c4: .6 },
};

const N = "[\\w$]+";

export function addPassbook(js) {
  const find = (what, src) => { const hits = [...js.matchAll(new RegExp(src, "g"))]; if (hits.length !== 1) throw new Error(`passbook: expected one match for "${what}", found ${hits.length}`); return hits[0]; };
  const edit = (what, src, fn) => { const m = find(what, src); js = js.slice(0, m.index) + fn(m) + js.slice(m.index + m[0].length); return m; };
  const swap = (what, a, b) => { if (js.split(a).length !== 2) throw new Error(`passbook: "${what}" not found`); js = js.replace(a, () => b); };   // the other add-ons' own code
  const T = {
    book: find("plays", `(${N})=\\{smash:\\{n:"Smash",f:"D"`)[1], routes: find("routes", `(${N})=\\{hitch:\\{p:\\[\\[0,7\\]`)[1], keys: find("route numbers", `(${N})=\\{hot:"SLANT",hotout:"QOUT"`)[1],
    forms: find("formations", `(${N})=\\{D:\\{n:"Doubles",X:`)[1], talk: find("formation words", `(${N})=\\{D:"Two receivers on each side`)[1], open: find("openness", `(${N})=\\{c2:\\{hitch:${N}\\(`)[1],
    first: find("reading order", `(${N})=\\{\\.\\.\\.${N},\\.\\.\\.${N}\\},${N}=e=>e\\[0\\]\\.toUpperCase\\(\\)`)[1], why: find("why it was open", `(${N})=\\{c2:\\{_:"Cover 2 has two safeties`)[1],
    works: find("play against coverage", `(${N})=\\{smash:\\{c0:\\.15,c1:\\.63`)[1], over: find("run under it", `const (${N})=\\["go","sluggo","outup"\\]`)[1], trail: find("trailed", `(${N})=\\["go","sluggo","outup","post"`)[1],
  };
  // ---- building a play: blockers, the pause in a double move, and how open a screen is
  T.walk = edit("run a route", `Object\\.assign\\((${N}),(${N})\\((${N}),8\\.4\\)\\),(${N})\\.od`, (m) => `Object.assign(${m[1]},__pbRun(${m[2]}(${m[3]},(${m[4]}.v??8.4)),${m[4]})),${m[4]}.od`)[2];
  edit("blocker", `if\\((${N})&&${N}==="Y"\\)return (${N})\\.blk=!0,\\2\\.path=\\[\\2\\.path\\[0\\],(\\[[^\\]]*\\])\\]`, (m) => m[0].replace(`if(${m[1]}&&`, `if(__pbT.routes[a.r[J]].blk||${m[1]}&&`).replace(m[3], `__pbT.routes[a.r[J]].blk?${m[2]}.path[1]:${m[3]}`));
  edit("hot man", `(M=${N}\\?null:)(g\\.hot)`, (m) => `${m[1]}a.scr||__pbBusy(a,${m[2]})?null:${m[2]}`);
  edit("openness", `(const J=e\\.v\\?)(${N}\\(e\\.ck,e\\.cov,f,(${N}),e\\.v\\))`, (m) => `${m[1]}__pbAgain(e,${m[3]},__scgBigOpen(e,a,${m[3]},__pbOpen(e,a,g,f,${m[3]})??${m[2]}))`);
  edit("only two men to look at", `(\\.7\\*(${N})\\.V&&\\2\\.V-)(${N})\\[1\\]\\.V>=\\.1`, (m) => `${m[1]}(${m[3]}[1]?.V??0)>=.1`);
  edit("one other man", `(\\.slice\\(1\\)\\)&&)(${N})\\[1\\]\\.V<=\\.7\\*`, (m) => `${m[1]}(${m[2]}[1]?.V??0)<=.7*`);
  edit("labels", `(look:n,fk:c,\\.\\.\\.${N}\\(n\\),)`, (m) => `${m[1]}...__scgNames(${m[1].match(/\.\.\.([\w$]+)/)[1]}(n),c),`);
  edit("block tags", `(${N})\\.k==="rec"\\?(${N}\\.push\\(\\{id:\\1\\.id,t:\\1\\.blk)`, (m) => `${m[1]}.k==="rec"?__pbQuiet(${m[1]})||${m[2]}`);
  edit("step", `(e\\.claim=\\{\\},(?:e\\.pa&&__paSwap\\(e,1\\),)?e\\.defs\\.forEach\\(${N}=>${N}\\(${N},t,e\\)\\))`, (m) => `${m[1]},e.con?.scr&&!(e===__sg.game.P&&__sg.game.phase==="flight")&&__pbStep(e,t)`);
  edit("end of a route", `(ck:(${N}),hold:[\\s\\S]{0,400}?recs:(${N}),)`, (m) => `${m[1]}...(e.hz?__pbEase([...${m[3]},${m[2]}],r.g,d):{}),`);
  edit("a route he chooses himself", `(=M===${N}\\?S:)(a\\.r\\[${N}\\])`, (m) => `${m[1]}__scgPick(e,${m[2]})`);
  edit("second formation", `c=n==="eleven"\\?a\\.f:`, () => `c=n==="eleven"||__scgForm(a.f).big?a.f:`);
  edit("no hot seam", `(M==="Y"&&g\\.rush\\.includes\\("SS"\\))\\?"hotseam"`, (m) => `${m[1]}&&!(a.fresh&&n==="heavy")?"hotseam"`);
  edit("back's side", `\\(e\\.mir\\?-1:1\\)\\*d\\.rb`, () => `(e.mir?-1:1)*(d.rbAt?d.rb:a.bs??d.rb)`);
  edit("back's job", `s\\?null:(${N}\\(e,_e,ee\\))`, (m) => `s||a.bk==="stay"&&n!=="empty"?null:__pbBack(a,_e,ee,${m[1]},n,e.mir,e)`);
  edit("more time", `\\+\\(e\\.xt\\?\\?0\\)`, (m) => `${m[0]}+__pbStay(a)`);
  // A man who starts in the backfield: his depth counts from the line.
  edit("drawn depth", `(depth0:Math\\.round\\(Math\\.max\\(\\.\\.\\.${N}\\.map\\((${N})=>\\2\\[1\\]\\)\\)-)(${N})\\)`, (m) => `${m[1]}Math.max(${m[3]},-1.6))`);
  edit("depth", `(\\.depth=Math\\.round\\(Math\\.max\\(\\.\\.\\.${N}\\.path\\.map\\((${N})=>\\2\\[1\\]\\)\\)-)(${N})\\)`, (m) => `${m[1]}Math.max(${m[3]},-1.6))`);
  // Who is on the field, in plain words. The daily keeps the site's own.
  edit("who is on the field", `personnel:(${N}\\[(${N})\\.look\\]),why:([^,]+),data:\\[(${N}\\(\\2\\))`, (m) => `personnel:__pbWho(${m[2]})??${m[1]},why:${m[3]},data:[${m[2]}.fk!=="P"&&${m[4]}`);
  // ---- defenders
  swap("defender", "if (!__mvOn() || e.shad || e.pl) return 0;", "if (!__mvOn() || e.shad) return 0;\n  if ((!e.pl || P.con?.scr || /^(cornerpost|postcorner)$/.test(P.con?.ck ?? P.sn.ck)) && __pbDef(e, t, P)) return 1;\n  if (e.pl) return 0;");
  swap("in the air", "out = [], top = c.top[k.lab],", "out = [], top = c.top[k.lab] * __pbSlow(P, k.d),");
  swap("after the throw", "__mvPin(t),", "__mvPin(t),__pbAfter(t),");
  swap("kind of ball", "corner|post|deepover|", "corner|post|hitchgo|postcorner|chairgo|cornerpost|blockgo|slotgo|seamin|leak|deepover|");
  // ---- how they look
  swap("eyes", "return e.blk || T < o ? null : q;", "return e.blk || T < o && !__pbSell(e, T) ? null : q;");
  swap("pose", `if (line && !over) return e.k !== "ol"`, `if (__pbBlocks(e, P, T)) return loop("block");\n  if (line && !over) return e.k !== "ol"`);
  swap("block", "const run = !!P.ru, on =", "const run = !!P.ru || __pbBlocks(e, P, T), on =");
  const code = `\nconst __pbT={${Object.entries(T).map(([k, v]) => `${k}:${v}`).join(",")}},__pb=${JSON.stringify(passbook)},__scg=${JSON.stringify(groupRule)};\n${groupCode.toString().replace(/^function groupCode\(\) \{\n|\n\}$/g, "").replace(/\$(game|route)\b/g, "__sg.$1")}\n${helpers.toString().replace(/^function helpers\(\) \{\n|\n\}$/g, "").replace(/\$(game|route)\b/g, "__sg.$1")}\n__pbAdd(${JSON.stringify(passRoutes)},${JSON.stringify(passForms)},${JSON.stringify(passPlays)},${JSON.stringify(passWorks)},${JSON.stringify(passFix)});\n`;
  const end = js.lastIndexOf("export{");
  return js.slice(0, end) + code + js.slice(end);
}

/* eslint-disable */
function helpers() {
// Everything goes into the site's own tables, but not into the lists the daily five picks from.
function __pbAdd(routes, forms, plays, works, fix) {
  const T = __pbT, x = __vs.extra;
  for (const [k, r] of Object.entries(routes)) {
    T.routes[k] = r; T.keys[k] = r.key;
    for (const [c, v] of Object.entries(r.open ?? {})) T.open[c][k] = v;
    for (const [c, v] of Object.entries(r.why ?? {})) T.why[c][k] = v;
    if (r.od && r.key === "GO") { T.over.push(k); T.trail.push(k); } else if (r.deep) T.trail.push(k);
  }
  for (const [k, f] of Object.entries(forms)) { T.forms[k] = f; T.talk[k] = f.t; }
  for (const [k, [n, f, r, first, t, more]] of Object.entries(plays)) {
    T.book[k] = { n, f, r, t, fresh: 1, ...more }; T.first[k] = [first, ...[0, 1, 2, 3].filter((i) => i !== first)]; if (works[k]) T.works[k] = works[k];
    const all = !more.in, at = more.in ?? "e";
    if (all || at.includes("e")) x.plays.push(k);
    if (at.includes("h")) x.heavy.push(k); if (at.includes("3")) x.big.push(k);
    if (at.includes("0") || all && (f === "D" || f === "S") && !more.scr && !more.pa) x.empty.push(k);
    if (more.red || more.scr) x.red.push(k);
  }
  // Better versions of the site's plays, for this mode only. The daily five keeps the old ones.
  const names = Object.keys(T.book).filter((k) => !T.book[k].fresh);
  for (const k of names) {
    const src = fix[k] !== undefined ? k : Object.keys(fix).find((s) => T.book[s]?.r === T.book[k].r), g = src && fix[src]; if (g === undefined || src === undefined) continue;
    if (!g) { x.fix[k] = null; continue; }
    const [r, first, more] = g, id = k + "_v"; T.book[id] = { ...T.book[k], r, fresh: 1, b: T.book[k].b ?? src, ...more }; T.first[id] = [first, ...[0, 1, 2, 3].filter((i) => i !== first)]; x.fix[k] = id; if (works[id]) T.works[id] = works[id];
  }
}
// Quick, Deep or Screen: by the play's first look, not by what the defense is doing.
function __pbKind(ck) {
  const T = __pbT, b = T.book[ck]; if (b.scr) return "screen";
  const r = T.routes[b.r[(T.first[ck] ?? [0])[0]]]; return Math.max(...r.p.map((q) => q[1])) <= 8 && !b.deep ? "quick" : "deep";
}
// The kind of pass: what we wrote on the play, or worked out from its first look.
function __pbFam(ck) {
  const T = __pbT, b = T.book[ck]; if (b.scr) return "screen"; if (b.fam) return b.fam; if (b.boot) return "boot"; if (b.pa) return "pa";
  const r = T.routes[b.r[(T.first[ck] ?? [0])[0]]], y = Math.max(...r.p.map((q) => q[1])); return b.deep || y >= 24 ? "deep" : y <= 8 ? "quick" : "mid";
}
const __pbFams = ["quick", "mid", "deep", "pa", "boot", "screen"];
function __pbSit(s) { return s.g <= 8 ? "goal" : s.g <= 20 ? "red" : s.down >= 3 ? (s.togo <= 3 ? "third1" : s.togo <= 7 ? "third4" : "third8") : s.togo <= 3 ? "short" : s.down === 1 ? "first" : s.togo <= 7 ? "mid" : "long"; }
function __pbSet(sit, mac) {
  const w = __pb.sets[__pbSit(sit)].map((x, i) => (mac && i === 1 ? x * .7 : i === 4 && __vs.v?.poss === "cpu" ? x * __scg.cpu : x)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 5; i++) if ((r -= w[i]) < 0) return ["eleven", "heavy", "back", "empty", "big"][i]; return "eleven";
}
// Decided once per snap, before any drawing: who is on the field, and whether it is a screen. Otherwise plays that are easy to draw win too often.
function __pbPlan(sit, mac) { return { set: __pbSet(sit, mac), scr: Math.random() * 100 < __pb.kinds[__pbSit(sit)][5] }; }
// How well a play suits the down: letters 1 (first down), s (3 or less), m (4 to 7), l (8 or more).
function __pbFit(ck, sit) {
  const b = __pbT.book[ck]; let w = b.w ?? 1;
  if (b.on) w *= b.on.includes(sit.togo <= 3 ? "s" : sit.down === 1 ? "1" : sit.togo <= 7 ? "m" : "l") ? 1.5 : .5;
  if (b.goal) w *= sit.g <= 10 ? 2.5 : .5; if (b.dbl) w *= .7; if (b.scr && sit.g <= 6) w *= .2;
  if (b.deep && __vs.v?.poss === "cpu") w *= __pb.cpu;
  return w;
}
// Nothing you ran lately: not the same play, and not the same four routes under another name.
function __pbNew(list, v) {
  const T = __pbT, last = v.used.slice(-__pb.vary.play).filter((k) => T.book[k]), sig = (k) => T.book[k].r.join(), seen = new Set(last.map(sig)), names = new Set(last.map((k) => T.book[k].b ?? k)), out = [], own = new Set();
  for (const k of list) { const b = T.book[k], s = sig(k) + b.f; if (seen.has(sig(k)) || names.has(b.b ?? k) || own.has(s) || (v.pbN?.[k] ?? 0) >= (b.max ?? 99)) continue; own.add(s); out.push(k); }
  return out.length > 3 ? out : list;
}
// The odds of each play in the list: first the share of its kind, then how well it fits, then what you just ran.
function __pbOdds(list, sit, v, set) {
  const T = __pbT, c = __pb.vary, share = __pb.kinds[__pbSit(sit)], last = v.used.filter((k) => T.book[k]), look = (k) => { const i = (T.first[k] ?? [0])[0]; return i + T.book[k].r[i]; };
  const recent = last.slice(-c.look).map(look), f1 = last.at(-1) && T.book[last.at(-1)].f, f2 = last.at(-2) && T.book[last.at(-2)].f, k1 = last.at(-1) && __pbFam(last.at(-1)), k2 = last.at(-2) && __pbFam(last.at(-2));
  const w = list.map((k) => __pbFit(k, sit) * (recent.includes(look(k)) ? c.lookW : 1) * (T.book[k].f === f1 ? (f1 === f2 ? c.form[1] : c.form[0]) : 1)), sum = {}, fam = list.map(__pbFam);
  fam.forEach((f, i) => (sum[f] = (sum[f] ?? 0) + w[i]));
  return w.map((x, i) => x / sum[fam[i]] * (share[__pbFams.indexOf(fam[i])] + .01) * (fam[i] === k1 && k1 === k2 ? c.kind : 1));
}
// A man who blocks or chips first is never the quick answer to a blitz.
function __pbBusy(a, id) { const r = id && __pbT.routes[a.r["XHYZ".indexOf(id)]]; return !!r && !!(r.blk || r.hold) || a.f === "P" && id === "H"; }
function __pbStay(a) { return a.scr ? 0 : a.r.filter((r) => __pbT.routes[r].blk).length * .2; }
// The back's job. x is toward the side he runs to; on a play made for a run fake that is the side he did not start on. He goes around his own tackle,
// who steps back to about 4.6 wide and 2.6 deep, and wider still when a tight end blocks there.
function __pbBack(a, s, wide, ck, fm, mir, e) {
  const J = { choice: ["c0", "c1", "c2m"].includes(e.cov) ? [.1, [[5.8, -2.4], [6.2, 3.8], [11, 4.6]]] : [.1, [[5.8, -2.4], [6.2, 4.2], [5, 4.4]]], check: [.6, [[5.8, -2.5], [5.7, .6], [2, 4.6]]], flat: [.1, [[5.9, -2.6], [8.2, .2], [15, 2.8]]], hook: [.1, [[5.8, -2.4], [5.9, 1.6], [3.6, 5.2]]], angle: [.1, [[5.9, -2.4], [7.8, 1.4], [8.3, 2.4], [.6, 6.4]]] }[a.bk]; if (!J || wide || fm === "empty") return ck;
  const to = a.pa ? -s : s, right = to * (mir ? -1 : 1) > 0, f3 = __scgForm(a.f), tight = f3.te && /Z/.test(f3.te) ? right || a.f === "Q" || a.f === "U" : __pbT.routes[a.r[right ? 2 : 1]].blk && (right || fm === "heavy"), p = J[1].map((q) => [...q]);
  if (tight) p.splice(0, 1, [7.6, -3.2], [7.9, -.6]); if (a.pa) p.unshift([3, -4.3]);
  const path = [ck.path[0], ...p.map(([x, y]) => [26.65 + to * x, y])]; return { ...ck, t0: a.pa ? .1 : J[0], path, ...__pbT.walk(path, 7.6) };
}
const __pbK = 1 / 120;
// The hesitation: he slows down, stands for a beat and goes again. Later parts of the route move back by that much.
function __pbRun(r, o) {
  if (!o.hold) return r;
  const [n, sec] = o.hold, at = Math.round(r.tv[n] / __pbK), add = Math.round(sec / __pbK), s = r.s, raw = [...s.slice(0, 2 * at), ...Array.from({ length: add }, () => [s[2 * at], s[2 * at + 1]]).flat(), ...s.slice(2 * at)], out = raw.slice(), W = 9;
  for (let i = Math.max(W, at - W); i < at + add + W; i++) for (const a of [0, 1]) { let v = 0; for (let k = -W; k <= W; k++) v += raw[2 * (i + k) + a]; out[2 * i + a] = v / (2 * W + 1); }
  return { s: out, tv: r.tv.map((t, i) => i > n || i === n && !o.stop ? t + sec : t) };
}
// Nobody stops dead at the end of his route: he runs it out over another step or two (Player vs Computer).
function __pbEase(list, g, d) {
  if (d?.te) for (const r of list) if (r?.k === "rec" && d.te.includes(r.id)) r.te = 1; else if (r?.k === "rec") r.te = 0;
  for (const r of list) {
    if (!r?.s || r.blk || r.eased) continue; r.eased = 1; const s = r.s, N = s.length / 2; let n = N - 1; for (; n > 0 && Math.abs(s[2 * n - 2] - s[2 * N - 2]) + Math.abs(s[2 * n - 1] - s[2 * N - 1]) < 1e-6;) n--;
    if (n < 12 || n > N - 3) continue; const v = [0, 1].map((a) => (s[2 * n + a - 2] - s[2 * n + a - 14]) / (6 * __pbK)), l = Math.hypot(...v); if (l < 2) continue;
    let far = l * .17; const room = (p, d, lo, hi) => (d > .01 ? (hi - p) / d : d < -.01 ? (lo - p) / d : 99); far = Math.max(0, Math.min(far, room(s[2 * n], v[0] / l, 1.2, 52.1), room(s[2 * n + 1], v[1] / l, -9, g + 8.6))); if (far < .1) continue;
    for (let i = n + 1; i < N; i++) { const u = far * (1 - Math.exp(-(i - n) * __pbK * l / far)); s[2 * i] += v[0] / l * u; s[2 * i + 1] += v[1] / l * u; }
  }
  return {};
}
function __pbWho(e) { return $game.mode !== "vs" ? null : e.look !== "empty" && __scgSetOf(e.con?.f) === "back" || e.fk === "P" ? "2 backs, 1 tight end" : e.look !== "empty" && __scgForm(e.con?.f).who ? __scgForm(e.con.f).who : { eleven: "1 tight end", heavy: "2 tight ends", empty: "Nobody in the backfield" }[e.look]; }
function __pbLab(l) { return { lab: { ...l.lab, H: "HB" }, jer: { ...l.jer, H: "HB" } }; }
// How much the defense expects a screen: 0 to 1, from your last five plays.
function __pbSeen(P) { return $game.mode === "vs" && __vs.v?.poss === "you" ? Math.min(1, (__vs.v.pl ?? []).filter((k) => __pbT.book[k]?.scr).length / 3) : 0; }
function __pbType(con) { return con.r["XHYZ".indexOf(con.scr)]; }
// How open the screen is: by the coverage, and nearly always when they blitz.
function __pbOpen(e, con, pk, rnd, recs) {
  if (!con.scr) { const o = con.o?.[e.cov]; return o && pk.fam !== "blitz" ? recs.map((_, i) => o.find((x) => x[0] === i)?.slice(1) ?? null) : null; }
  const c = __pb, k = "XHYZ".indexOf(con.scr), r = recs[k], hit = pk.fam === "blitz", v = hit ? c.screen.blitz : pk.fam === "sim" ? c.screen.sim : (c.screen[e.ck] ?? c.screen[con.r[k]])[e.cov];
  const g = hit || v[0] >= .5 ? c.gain.good : c.gain.bad, need = Math.min(e.sit.togo, 20);
  r.st = { ...r.st, cp: .92, ip: c.wild, cv: Math.exp(-need / g), big: Math.exp(-20 / g) };
  return recs.map((_, i) => (i === k ? v : null));
}

// The same play again and again: they start to sit on its first look. sn.sk is how many of your last five plays were this one.
function __pbAgain(e, recs, v) {
  if (!(e.sk > 1)) return v; const i = (__pbT.first[e.ck] ?? [0])[0], x = v?.[i] ?? __pbT.open[e.cov]?.[recs[i].route]; if (!x || recs[i].blk) return v;
  const k = 1 - __pb.again * Math.min(3, e.sk - 1); return recs.map((_, j) => (j === i ? (Array.isArray(x) ? x.map((q) => q * k) : x * k) : v?.[j] ?? null));
}

// ---- double moves: the defender who is fooled goes to where the first move was heading, then has to turn and run
function __pbWhen(r) { const f = __pbT.routes[r.route]?.fake; return f && r.tv ? { at: r.tv[f[0]] - (__pbT.routes[r.route].hold?.[0] === f[0] ? __pbT.routes[r.route].hold[1] : 0), f } : null; }
function __pbSell(e, T) { const w = e.k === "rec" && /^(hitchgo|blockgo)$/.test(e.route) ? __pbWhen(e) : null; return !!w && T > w.at - .1 && T < w.at + .3; }
function __pbGo(e, to, left, top, a) {
  const s = { p: e.p, v: e.lp ? [(e.p[0] - e.lp[0]) / __pbK, (e.p[1] - e.lp[1]) / __pbK] : [0, 0] }; __mvTo(s, to, left, top, a); e.p = s.p; return 1;
}
function __pbDef(e, t, P) {
  if (e.role.r) return 0;
  const c = P.con, scr = c?.scr && !P.ru ? P.rec[c.scr] : null, seen = scr ? __pbSeen(P) : 0, sat = seen * seen, m = e.role.m ? P.rec[e.role.m] : null;
  if (scr && m) {   // he cannot run through the line after a back, and a man who blocks him is not a route
    if (m === scr) return __pbGo(e, [m.p[0] + (Math.sign(26.65 - m.p[0]) || 1) * .8, Math.min(e.pre[1] + 1, Math.max(2 - seen, m.p[1] + 4 - __pb.sit[0] * seen))], 0, 7 + __pb.sit[1] * seen * seen, 16);
    if (m.blk) return __pbGo(e, [e.pre[0] + (m.p[0] - e.pre[0]) * .5, Math.max(Math.min(e.pre[1], 2.6), e.pre[1] - Math.max(0, t - .4) * 1.6)], 0, 4, 12);
  }
  // Men in a zone watch the ball, so the near ones come up as soon as the blocks give the screen away.
  if (scr && e.role.z && e.role.z[1] < 14 && t > __pb.read[0] + (scr.route.endsWith("back") ? __pb.read[4] : 0)) { const x = scr.p[0] - e.p[0], y = scr.p[1] - e.p[1], l = Math.hypot(x, y); if (l < __pb.read[1]) { const q = [scr.p[0] - x / l * 1.6, Math.max(scr.p[1] - y / l * 1.6, sat > .4 ? scr.p[1] + __pb.sit[2] * sat : -99)]; return __pbGo(e, (sat > .4 ? Math.hypot(q[0] - e.p[0], q[1] - e.p[1]) < .5 : l < 2) ? e.p : q, 0, __pb.read[2] + __pb.sit[1] * .8 * sat, 18); } }
  if (scr && e.role.z && t > __pb.read[3] + (scr.route.endsWith("back") ? __pb.read[4] : 0) - .4 * seen && Math.abs(scr.p[0] - e.p[0]) < (/half/.test(e.role.zl) ? 14 : 11) + __pb.sit[3] * sat && !/middle/.test(e.role.zl) && !P.recs.some((r) => sat < .9 && r !== scr && !r.blk && r.p[1] > 4 && Math.abs(r.p[0] - e.p[0]) < 9)) return __pbGo(e, [scr.p[0] + Math.sign(e.p[0] - scr.p[0]) * 2, Math.max(4.5, scr.p[1] + 6)], 0, 5.5 + 2 * seen, 14);   // nobody to cover deep, so he squeezes down
  for (const r of P.recs) {
    if (r.blk || r.a < .55) continue; const w = __pbWhen(r); if (!w) continue;
    const [i, dx, dy, len] = w.f, q = r.path[i]; const near = Math.hypot(e.p[0] - r.p[0], e.p[1] - r.p[1]), z = e.role.z; if (t < w.at - .12 || t > w.at - .12 + len * (z?.[1] > 14 ? 2.4 : 1)) continue;
    if (m ? m !== r : !(e.role.zl === "Flat" && near < 6.5 || /^(postcorner|cornerpost)$/.test(r.route) && z[1] > 14 && near < 14)) continue;
    const deep = z && z[1] > 14, to = deep ? [r.path[0][0] + r.dir * Math.sign(dx) * 4, e.p[1] + .3] : [q[0] + r.dir * dx, q[1] + dy]; return __pbGo(e, to, 0, deep ? 6 : m ? 7.4 : 6.5, 17);
  }
  return 0;
}

// ---- screens: who is out in front, and whom they block
function __pbCrew(P) {
  const c = __pb, S = P.rec[P.con.scr], kind = __pbType(P.con), [n0, rel] = c.line[kind], n = P.con.ln ?? n0, out = Math.sign(S.path.at(-1)[0] - S.path[0][0]) || 1, side = kind === "tunnel" ? -out : out;
  const ol = [...P.ol].sort((a, b) => (b.x0 - a.x0) * side).slice(kind.endsWith("back") ? 1 : 0).slice(0, n), men = P.recs.filter((r) => r.blk && P.con.r["XHYZ".indexOf(r.id)] === "block" && !(kind.endsWith("back")));
  return (P.pbC = { kind, S, side, men: [...men.map((e) => ({ e, rel: .05, sp: c.run.rec })), ...ol.map((e, i) => ({ e, rel: rel + i * .06, sp: c.run.ol }))].map((m) => ({ ...m, p: null, v: m.e.ms ? [...P.sn.mo.ms.v] : [0, 0], d: null, held: 0, off: 0, sp0: [] })), next: 0 });
}
// Who takes whom: the defenders who can hurt the play first, each by the nearest free blocker.
function __pbPick(P, C, b, t, gone) {
  const c = __pb, free = C.men.filter((m) => !m.held && t >= Math.max(m.rel, m.off) - .1 && m.p), list = P.defs.filter((d) => !gone(d) && !C.men.some((m) => m.held && m.d === d) && Math.hypot(d.p[0] - b[0], d.p[1] - b[1]) < c.look && (d.lab !== "DL" || d.p[1] > b[1] + .5) && d.p[1] > b[1] - 1).sort((x, y) => Math.hypot(x.p[0] - b[0], x.p[1] - b[1]) - Math.hypot(y.p[0] - b[0], y.p[1] - b[1]));
  for (const m of free) m.d = null;
  for (const d of list) { const m = free.filter((x) => !x.d).sort((x, y) => Math.hypot(x.p[0] - d.p[0], x.p[1] - d.p[1]) - Math.hypot(y.p[0] - d.p[0], y.p[1] - d.p[1]))[0]; if (!m) break; if (Math.hypot(m.p[0] - d.p[0], m.p[1] - d.p[1]) < c.look) m.d = d; }
}
function __pbMove(P, C, b, t, gone) {
  const c = __pb;
  if (t >= C.next) { C.next = t + .12; __pbPick(P, C, b, t, gone); }
  for (const m of C.men) {
    if (t < m.rel) { m.p = [m.e.p[0], m.e.p[1]]; continue; }
    m.p ??= [m.e.p[0], m.e.p[1]]; const s = { p: m.p, v: m.v }, d = m.d; let to;
    if (d) { const x = b[0] - d.p[0], y = b[1] - d.p[1], l = Math.hypot(x, y) || 1, g = m.held ? .75 : Math.min(.85, l * .5); to = [d.p[0] + x / l * g, d.p[1] + y / l * g]; }
    else to = [b[0] + C.side * (1 + C.men.indexOf(m) * .9), b[1] + 4.5 + C.men.indexOf(m) * .6];
    __mvTo(s, to, 0, m.sp, c.run.a); m.p = s.p; m.v = s.v;
  }
  // Nobody stands inside a teammate.
  for (const m of C.men) for (const o of C.men) if (m !== o && m.p && o.p && t >= m.rel && t >= o.rel) { const x = m.p[0] - o.p[0], y = m.p[1] - o.p[1], l = Math.hypot(x, y) || .01; if (l < .9) { const k = (.9 - l) * .06 / l; m.p = [m.p[0] + x * k, m.p[1] + y * k]; } }
  for (const m of C.men) if (m.p) m.e.p = m.p;
}
function __pbLock(m, on, t) { if (on) { m.held = 1; m.sp0.push([t, 1e9]); (m.d.pbS ??= []).push([t, 1e9]); } else { m.held = 0; for (const l of [m.sp0, m.d?.pbS]) { const z = l?.at(-1); if (z && z[1] > 1e8) z[1] = t; } } }
// Before the throw, and while the ball is in the air.
function __pbStep(P, t) {
  if (P.ru) return; const C = P.pbC ?? __pbCrew(P), S = C.S; if (!S) return;
  __pbMove(P, C, S.p, t, (d) => d.role.r);
  if (t > __pb.read[0] + (C.kind.endsWith("back") ? __pb.read[4] : 0)) for (const d of P.defs) if (d.pl && d.role.z && Math.hypot(S.p[0] - d.p[0], S.p[1] - d.p[1]) < __pb.read[1]) d.pl = null;   // he leaves his spot in the zone
  for (const m of C.men) {
    const d = m.d, near = d && Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) < __pb.reach; if (d && near && !m.held && t >= m.rel) __pbLock(m, 1, t); else if (m.held && (!d || Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) > 1.9)) __pbLock(m, 0, t);
    if (m.held && d.lp && $game.phase !== "flight") d.p = [d.lp[0] + (d.p[0] - d.lp[0]) * .3, d.lp[1] + (d.p[1] - d.lp[1]) * .3];
  }
}
function __pbSlow(P, d) {
  const C = P.pbC; if (!C) return 1; let k = 1;
  for (const m of C.men) if (m.d === d && m.p) { const l = Math.hypot(m.p[0] - d.p[0], m.p[1] - d.p[1]); k = Math.min(k, m.held ? Math.max(d.role.z ? __pb.zone[1] : .22, __pb.sit[5] * __pbSeen(P) ** 2) : l < 2.5 ? .5 : l < 4 ? .75 : 1); }
  return k;
}
function __pbAfter(t) {
  const G = $game, P = G.P, C = P?.pbC; if (!C || P.ru) return;
  if (G.phase === "flight") return __pbStep(P, t);
  if (G.phase !== "after") return; const M = P.mv, k = M?.k;
  if (!k || G.car !== M.who || M.who.side === "def") {   // not caught: everybody out in front pulls up where he is
    for (const m of C.men) { if (m.held) __pbLock(m, 0, t); if (!m.p) continue; m.v = [m.v[0] * .97, m.v[1] * .97]; m.p = [m.p[0] + m.v[0] * __pbK, m.p[1] + m.v[1] * __pbK]; m.e.p = m.p; }
    return;
  }
  const b = M.who.p, c = __pb; if (!C.after) { C.after = 1; C.next = 0; if (M.who === C.S) k.aim = b[0] + C.side * 3; for (const m of C.men) m.until = t + (c.hold[0] + c.hold[1] * k.rnd()) * (1 - c.seen * __pbSeen(P) ** 2); }
  __pbMove(P, C, b, t, (d) => !k.st.has(d) || k.st.get(d).pbDone > t);
  for (const m of C.men) {
    const d = m.d, q = d && k.st.get(d); if (!d || !q || t < m.off) continue;
    if (!m.held && Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) < c.reach && !k.done) { __pbLock(m, 1, t); m.until = t + (c.hold[0] + c.hold[1] * k.rnd()) * (C.kind.endsWith("back") ? c.long : 1) * (1 - c.seen * __pbSeen(P)) * (__ru.levels[__mvLevel()]?.[1] ?? 1) * (d.role.z ? c.zone[0] : 1); }
    if (!m.held) continue;
    if (k.done || t >= m.until || Math.hypot(d.p[0] - m.p[0], d.p[1] - m.p[1]) > 2) { q.held = null; q.pbDone = t + .8; { const w = c.sit[4] * __pbSeen(P) ** 2, x = b[0] - d.p[0], y = b[1] - d.p[1], l = Math.hypot(x, y) || 1; q.v = [x / l * w, y / l * w]; } __pbLock(m, 0, t); m.off = t + .5; m.d = null; continue; }
    q.held = m; q.v = [0, 0]; const x = d.p[0] - b[0], y = d.p[1] - b[1], l = Math.hypot(x, y) || 1, s = [d.p[0] + x / l * .7 * __pbK, d.p[1] + y / l * .7 * __pbK]; d.p = s; const e = M.st.get(d); if (e) e.p = s;
  }
}
// Name tags of the men who block for a screen go away at the snap: they run right beside the man with the ball.
function __pbQuiet(e) { const G = $game; return e.blk && G.P?.con?.scr && ["live", "flight", "after"].includes(G.phase); }
// Drawn as blocking: linemen and receivers out in front, and the man each of them has hold of.
function __pbBlocks(e, P, T) {
  const C = P.pbC; if (!C || P.ru) return false;
  for (const [a, b] of e.pbS ?? []) if (T >= a && T < b) return true;
  const m = C.men.find((x) => x.e === e); return !!m && T >= m.rel && !($game.whistle && T >= $game.whistle && $game.phase !== "live");
}
}
