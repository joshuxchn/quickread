# Dives, break-ups, handoffs and audibles

Two add-ons: `dives.mjs` and `runs.mjs`. Turn one off with `DIVES=0` or `RUNS=0` when starting `serve.mjs`.

## Catches and break-ups (everywhere)

The throw decides which one you see. The same throw always plays the same way, also in the replay.

| Receiver | When |
| --- | --- |
| Diving catch | the ball is ahead of him or to the side, and he has to stretch |
| Scoop | the ball is behind him or short |
| Toe tap | he catches it right at the sideline, or close to it when he has to stretch or is covered |
| One hand | some lobs |
| Dives and misses | the throw was too far or off target, but close |

A man who dives, scoops or taps his toes goes down where he caught it. That only happens with Retro Bowl style throws and in Player vs Computer. Tap throws in the daily give the same yards and points as before.

| Defender | When | The ball |
| --- | --- | --- |
| Swat | he is level with the receiver or in front of him | straight down |
| Diving tip | he is a step behind or underneath | pops up |
| Rip | he is right behind the receiver | drops at their feet |
| Hit | he comes from over the top | flies loose, and the receiver goes down |

## Formations

The quarterback lines up in the shotgun, in the pistol (4 yards back, runner behind him) or under center (single back or I). About half of all snaps are not from the shotgun: most first downs and short yardage, few third-and-longs. Both offenses do it.

- Under center he drops 3, 5 or 7 steps (5, 7 or 8 yards). The game picks the longest drop that is done before the best throw comes open, and leaves out plays that are too quick for it.
- He cannot throw in the first half second after an under-center snap.
- Everything about where he and the runner stand, and the drops, is in one place: `backfield` at the top of `runbook.mjs`. In the game: `sn.bf` is the letter, `__bfQ(sn)` his spot, `__bfY(P, t)` how deep he is after t seconds, `__bfDrop(P)` the drop.

## Runs (Player vs Computer)

Press **H** or the button. The small line above the buttons names the run you get. It fits the down, the distance and the men up close. Pick another in the audible list.

| Run | Blocking | Best against |
| --- | --- | --- |
| Inside zone | all step the same way, two on one man, then on to a linebacker | few men up close |
| Outside zone | same, wide and flat | man coverage |
| Power | block down, back-side guard pulls and leads | many men up close |
| Counter | first step the wrong way, guard kicks out, tackle leads | defenders who chase |
| Trap | one tackle is left alone, the guard hits him from the side | a hard rush |
| Toss | ball pitched wide, two linemen pull, a receiver blocks in | no safety up close |
| Draw, QB draw | shows pass first | deep drops, late downs |
| Jet sweep | a receiver runs across before the snap and takes the ball | a crowded middle |
| End around | fake one way, a receiver comes back the other way | defenders who chase |
| QB sneak | straight ahead behind the center | 1 yard to go |

- The runner follows the play: through its spots, behind the pulling lineman, then into the best gap the play allows. **A**, **D** or dragging changes that. Changing direction just before a tackle makes the tackler miss more often.
- On power and counter the runner slows down until the pulling lineman is in front of him. The puller hits whoever is closest to the hole.
- Linebackers follow pulling linemen. Men in coverage follow the jet motion.
- A fresh run gains about 4.5 to 5.5 yards. Calling runs nearly every play cuts that to between 1 and 4, and the same run again and again is read sooner.
- The computer runs too: nearly half of first downs, almost never on third and long.
- Runs are not graded and have their own line in the statistics. No runs from an empty backfield.

- Corners in zone come up fast on runs around the end.

The plays are data in `runbook.mjs`, the speeds and chances are at the top of `runs.mjs`. For other parts of the game: `__vs.runBook` (all plays), `__vs.runList()` (what works on this snap, best first, with name, one line and drawing), `__vs.runPick(id, side)` (what H runs), `__vs.runNow()`, `__vs.runArt(P, call)`.

Where it comes from: [snaps under center, 35% in 2025](https://abc7news.com/post/nfl-offenses-are-going-center-more-often-2026/19843021/), [zone runs](https://en.wikipedia.org/wiki/Zone_run) and [their reads](https://coachvint.blogspot.com/2020/12/teaching-running-back-to-read-1-to-2-on.html), [power](https://en.wikipedia.org/wiki/Power_run), [yards by kind of run](https://www.pff.com/news/fantasy-football-finding-an-edge-in-offensive-run-concepts-2023), [drops](https://us.humankinetics.com/blogs/excerpt/five-and-seven-step-drops), [sneaks](https://www.pff.com/news/nfl-just-fall-forward-nfl-teams-qb-sneak-underutilized). Under center is used more here than in the real game on purpose.

## Man or zone (all runs, Player vs Computer)

A man defender watches his receiver, so he sees a run late. Zone defenders face the ball and come sooner.

- Every defender needs a moment to see a run. For a man defender that moment gets longer the more his back is turned, and with every yard he is downfield. Off his man, or on a short route in front of the quarterback, he sees both and is not late.
- He finds out sooner when his receiver turns around to block him, and at once when he is hit or the ball is close enough to hear. Blocked before he knew, he takes longer to get loose.
- The man chasing a jet sweep, and defenders on a blocking tight end in the box, still see it at once or nearly.
- Harder levels notice sooner. Numbers and code: `eyes.mjs`, one short file.
- When at least two of them were late on a gain of 6 yards or more, the text after the play says so. Motion's man answer says you can run.

Counted without blitzes (runs around the end: outside zone, toss, jet):

| Level | Your scramble: man / zone | before | Around the end: man / zone | before |
| --- | --- | --- | --- | --- |
| Rookie | 7.9 / 6.9 | 7.2 / 6.6 | 8.6 / 6.3 | 6.8 / 7.0 |
| Pro | 7.9 / 6.7 | 7.0 / 6.5 | 7.2 / 5.9 | about 7.0 / 6.1 |
| All-Pro | about 8 / 6.7 | 7.4 / 6.5 | 6.8 / 5.7 | 6.3 / 5.9 |

Give or take half a yard. Macdonald's defense hardly ever plays man, too few to count well. Runs up the middle show no clear difference. All scrambles together gain about 6% more than before, all other runs the same.

Real numbers: quarterbacks gain [8.8 yards a run against man and 6.9 against zone](https://pff.com/news/fantasy-football-metrics-that-matter-how-best-to-deploy-your-running-qb) (since 2015, no red zone; all their runs, not only scrambles). No page found that splits running back runs that way.

## Audibles (Player vs Computer)

Press **Q** or the button for two other passes and two runs with the same players on the field, and what each is best against. Pick one with **1** to **5** or a click. Each one shows a small drawing; on a run the dashed lines are the pulling linemen. A run you pick is the one **H** gives you. The list sits between the field and the buttons (under the buttons on a phone) and the field makes room, so no player is covered. The dark one is the play you have; picking it closes the list. The defense keeps its call (it may flip it to match your formation), so what motion told you stays true. You can keep switching until the snap.
