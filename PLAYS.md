# Dives, break-ups, handoffs, audibles and play action

Three add-ons: `dives.mjs`, `runs.mjs` and `fake.mjs`. Turn one off with `DIVES=0`, `RUNS=0` or `FAKE=0` when starting `serve.mjs`.

## Catches and break-ups (everywhere)

The throw decides which one you see. The same throw always plays the same way, also in the replay.

| Receiver | When |
| --- | --- |
| Diving catch | the ball is ahead of him or to the side, and he has to stretch |
| Scoop | the ball is behind him or short |
| Toe tap | he catches it right at the sideline, or close to it when he has to stretch or is covered |
| One hand | some lobs |
| Dives and misses | the throw was too far or off target, but close |

A man who dives, scoops or taps his toes goes down where he caught it. That only happens with drag n drop throws and in Player vs Computer. Tap throws in the daily give the same yards and points as before.

| Defender | When | The ball |
| --- | --- | --- |
| Swat | he is level with the receiver or in front of him | straight down |
| Diving tip | he is a step behind or underneath | pops up |
| Rip | he is right behind the receiver | drops at their feet |
| Hit | he comes from over the top | flies loose, and the receiver goes down |

## Formations

The quarterback lines up in the shotgun, in the pistol (4 yards back, runner behind him) or under center (single back or I). A little under half of all snaps on early downs are not from the shotgun; more in short yardage, few on third and long. Both offenses do it.

- Under center he drops 3, 5 or 7 steps (5, 7 or 8 yards). The game picks the longest drop that is done before the best throw comes open, and leaves out plays that are too quick for it.
- He cannot throw in the first half second after an under-center snap.
- Everything about where he and the runner stand, and the drops, is in one place: `backfield` at the top of `runbook.mjs`. In the game: `sn.bf` is the letter, `__bfQ(sn)` his spot, `__bfY(P, t)` how deep he is after t seconds, `__bfDrop(P)` the drop.

## Runs (Player vs Computer)

Every snap is a pass or a run, and what you see is what you snap. **H** or the Pass / Run button switches between the two; the dark half is the one you have. The run fits the down, the distance and the men up close. Picking a run in the audible list calls it at once, picking a pass goes back to a pass.

With a run called:

- The field shows only the run: one gold arrow from the runner's feet to the hole, white lines for the pulling linemen, short marks for the blocks. No routes and no numbers. The arrow is made by the same code that moves the runner, so it always points where he goes. A back's arrow on a pass is his real way too.
- The name and the side stand on the field, beside it and above the buttons. The runner's tag says "Runs right" or "Runs left".
- The snap button says "Snap run". Space, a tap or a pull on the field snaps it too.
- On a jet sweep or an end around the arrow starts at the receiver who gets the ball, and the name comes up once more when he takes it. In a pass, a man in jet motion is only a decoy, and the note beside the field says so.

## Flipping the play

**X** or the small Flip button turns the play around: the formation, the routes and the run. Everybody walks to his new spot, and a snap pressed meanwhile waits for them. The defense turns around with you and keeps its call. It is the same picture in a mirror, so flipping tells you nothing, however often you do it. The computer does it now and then before it picks its play.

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
| Hidden sweep | the receiver behind the tight end runs across after the snap and takes the ball | many men inside |
| QB sneak | straight ahead behind the center | 1 yard to go |
| Split zone | inside zone, and one blocker comes back across for the end who chases | defenders who chase |
| Double teams | two men on one, then one goes on to a linebacker | few men up close |
| Lead | the same, with another man through the hole first | a yard or two |
| Tight end trap | a lineman is left alone, the tight end hits him from the side | a hard rush |
| Tight end counter | guard kicks out, the tight end follows through the hole | defenders who chase |
| Sweep fake | a receiver runs across and only pretends, inside zone the other way | after a jet sweep |
| Pin and pull | whoever has a man inside blocks down, the others pull around | nobody wide on that side |
| Crack toss | pitched wide, the first receiver outside blocks in on the end | man coverage |

The audible list shows them in two groups, **Run** (through the middle) and **Wide**, five at a time, best first. The line under each says why it fits. It only uses what you can see: men up close, how wide the end stands, how many play deep, man or zone once motion has shown it, and whether your last run was chased down from behind.

- The runner follows the play: through its spots, behind the pulling lineman, then into the best gap the play allows. **A**, **D** or dragging changes that. Changing direction just before a tackle makes the tackler miss more often.
- On power and counter the runner slows down until the pulling lineman is in front of him. The puller hits whoever is closest to the hole.
- Linebackers follow pulling linemen. Men in coverage follow the jet motion.
- A fresh run gains about 4.5 yards, more against few men up close. Calling runs nearly every play cuts that to about 3, and the same run again and again is read sooner.
- The computer runs too: nearly half of first downs, almost never on third and long.
- Your runs get points and words like a throw (GRADES.md, "Runs"). They have their own line in the statistics. No runs from an empty backfield.

- Corners in zone come up fast on runs around the end.

What is called, how it is drawn, the flip and the blockers in motion are in `runcall.mjs`. The plays are data in `runbook.mjs`, the speeds and chances are at the top of `runs.mjs`. For other parts of the game: `__vs.runBook` (all plays), `__vs.runList()` (what works on this snap, best first, with name, one line and drawing), `__vs.runPick(id, side)` (which run it is), `__vs.runNow()`, `__vs.runArt(P, call)`.

Where it comes from: [snaps under center, 35% in 2025](https://abc7news.com/post/nfl-offenses-are-going-center-more-often-2026/19843021/), [zone runs](https://en.wikipedia.org/wiki/Zone_run) and [their reads](https://coachvint.blogspot.com/2020/12/teaching-running-back-to-read-1-to-2-on.html), [power](https://en.wikipedia.org/wiki/Power_run), [yards by kind of run](https://www.pff.com/news/fantasy-football-finding-an-edge-in-offensive-run-concepts-2023), [drops](https://us.humankinetics.com/blogs/excerpt/five-and-seven-step-drops), [sneaks](https://www.pff.com/news/nfl-just-fall-forward-nfl-teams-qb-sneak-underutilized). Under center is used more here than in the real game on purpose.

## Blocking (all handoffs, `schemes.mjs`)

- Before each run the blockers are matched to the front that is really there: even or odd, an extra big man, linebackers walked up. Nobody crosses anybody. With too few blockers the man left over is one far from the hole. If a man who was going to pull is needed at home, he stays.
- Double teams: two men on one, shoulder to shoulder. One leaves when a linebacker comes within 3 yards, or after about a second, and goes to where the linebacker will be, not to where he is. If the man they block has slid to the other side, they trade.
- A lineman close to the ball never gets a man so far to the side that he would run in untouched. If his blocker has to come from the next spot, the neighbor holds him up a moment longer.
- Two linemen on defense who cross right after the snap are traded between their blockers.
- In the backfield the runner goes around a man who is being blocked, not into him, and his own men make way for him.
- A trap goes for a lineman first, only then for a linebacker who came up.
- With two or three tight ends on one side the blocks far outside end sooner. Without that, tosses and end arounds broke away far too often.
- A deep safety runs at where the runner is going.
- Pulling men go around the corner and hit the man left for them. If he has come inside, they seal him there and the runner goes around.
- A blocker who loses his man looks for another after half a second.
- The runner looks at one man just behind the line. If that man is outside his blocker he goes inside, if he is inside he goes around. The words after the play say "He cut it back" or "He took it outside".
- The defense learns. The same run again tells them the most. Another run that starts the same way (`fam` in the data) tells them a little.
- The job goes by role (`o.te`, `__scTe`), not by letter, so other line-ups can use the same runs.

Measured at Pro, first runs only, yards a run (about 13,000 runs, both ways, usual people and three tight ends together; capped = no run counts for more than 25 yards):

| | yards | capped | lost yards | 20 or more |
| --- | --- | --- | --- | --- |
| all runs | 4.6 | 4.3 | 6% | 1% |
| 6 / 7 / 8 men up close | | 4.5 / 4.2 / 3.7 | | |
| linemen who slant or cross | | 2.8 to 3.6 | | |
| the same or a like run called before | 2.9 | 2.7 | 6% | under 1% |

The end around is the only one that still breaks away now and then: 6 yards with the usual people and 8 with three tight ends, but half of them gain 4 or less. Called on every snap it scored 2.9 points a drive, toss 1.7, inside zone 0.8, all runs mixed 1.7, against 3.9 for a mix with passes.

How a run looks is taken from real descriptions. The seconds, distances and speeds are our own estimates, tuned by playing thousands of runs: nobody publishes them. How often teams call some of these (toss, crack, counter, split zone) could not be found either. What is known about the receiver who hides behind a tight end is under "Big group".

Sources: [run concepts by the numbers](https://www.pff.com/news/fantasy-football-finding-an-edge-in-offensive-run-concepts-2023), [attacking even fronts](https://www.pff.com/news/nfl-how-to-attack-even-fronts-in-the-running-game), [double teams](https://alexbyrne.substack.com/p/duo), [zone double teams](https://blogs.usafootball.com/blog/1344/answering-the-5-most-common-questions-in-zone-combinations), [outside zone](https://viqtorysports.com/complete-outside-zone-guide-tutorial/), [pin and pull](https://viqtorysports.com/pin-pull-what-is-it-and-how-is-it-run/), [counter](https://viqtorysports.com/how-to-run-counter-in-football-complete-guide/), [split zone](https://scoutingacademy.com/itp-glossary-split-zone/), [crack toss](https://blogs.usafootball.com/blog/4521/find-out-how-nfl-teams-make-the-crack-toss-play-succeed), [two backs](https://blogs.usafootball.com/blog/5275/how-kyle-shanahan-s-21-personnel-offensive-sets-confuse-defenses).

## Big group, the hidden receiver and the back who does it all (Player vs Computer, `groups.mjs`)

**Three tight ends.** One back, three tight ends, one receiver. Seven men on the line and one receiver-type on the end of each side, like every legal line-up.

| Line-up | Where they are |
| --- | --- |
| Big Pairs | a tight end on each side, the third one just outside and a step back, the receiver close by on the other side |
| Big Three | all three on one side, the receiver alone on the other |
| Big Bunch | three close together, a little wider |
| Big Hideout | a tight end on each side, and the receiver hides behind one of them |

**The answer.** They see three tight ends and choose, from the snap's own luck and the down (`groupRule`): a third linebacker (LB) most of the time, a third safety (S), or nobody new. With 3 yards to go it is nearly always the linebacker, on long downs more often a small man, and the two hard levels stay small more often. Against big men the tight ends get loose a little more easily; against small men a little less, but there it is better to run. You can see who came: it says LB or S on the man beside the line.

**Hiding.** The receiver stands a step behind the tight end, where nobody can get a hand on him. From there he can

- block: he goes through the hole first, comes across and hits the end, or blocks in, in the runs that need such a man (Lead, Split zone, Tight end trap, Crack toss),
- take the ball: **Hidden sweep**, the new run. He comes out behind the line, takes a hand off and goes around the other end while the back fakes,
- slip out late: he blocks for half a second behind the run fake and then runs to the outside or up the field (Late Slip, Slip and Up, Hideout Slip, Hideout Up).

It exists with three tight ends (Big Hideout) and with the usual people (Hideout). Motion can also send the inside receiver there.

**The back.** He runs, and from the same look he runs real routes: angle, wheel, flat, screen, and now a **choice route**: against man he breaks away from his man, against a zone he stops in the hole (`__scgPick`). In Back Out Wide one back lines up like a receiver and the other stays home, so a run is still possible. The motion that sends the back out wide is described in `MOTION.md`.

**Choosing it.** The Audible menu has a part called Big: up to two runs and three passes with three tight ends, whoever is on the field now. How often a snap starts with them is the fifth number in `passbook.sets`: about 14% on first down, 26% with 3 or less to go, almost never on third and long. The computer uses them about two thirds as often.

**What we measured** (own simulations at Pro, first and 10, plays picked at random; capped = no play counts for more than 25 yards):

| | plays | yards | capped | 20 yards or more |
| --- | --- | --- | --- | --- |
| Runs, three tight ends | 7,634 | 4.5 | 4.2 | 1% |
| ... against a third linebacker | 5,478 | | 4.4 | |
| ... against a third safety | 1,209 | | 3.9 | |
| ... against the usual five backs | 947 | | 3.8 | |
| Hidden sweep with three tight ends | 101 | 6.1 | 3.9 | 5% |
| Runs, usual people | 5,350 | 4.6 | 4.3 | 1% |
| Passes, three tight ends | 1,525 | 10.9 | 8.5 | |
| Passes, usual people | 1,053 | 11.9 | 8.9 | |

Passes are always thrown to the right man here, so they come out higher than in a game. The best big pass is Big Boot (13.4 capped, a few ordinary ones are higher).

So neither the runs nor the passes beat the rest. 

Points a drive with a mix of runs and passes: Rookie 4.7, Pro 3.9, All-Pro 3.3, hardest 3.1 (430 to 630 drives each, so give or take about 0.15). Runs only gave 1.7 at Pro and 1.0 on the hardest level, so a mix stays clearly better.

What the sources say, and what they do not:

- How often teams use three tight ends, and that defenses must choose between big and small men: [personnel shares](https://sumersports.com/teams/offensive/personnel-tendency/?teams=LA), [how it spread](https://www.cbssports.com/nfl/news/nfl-trends-that-could-explode-in-2026-rams-13-personnel-seahawks-chess-piece-on-defense-provide-blueprint/), [more tight ends in general](https://theanalyst.com/articles/nfl-tight-ends-multi-offensive-trend-on-the-rise-is-it-here-to-stay), [the groups explained](https://d3d4football.com/personnel-football-explained-formation-strategy/).
- The back as runner and receiver, outside zone, motion and tight splits: [film study 1](https://www.inquirer.com/eagles/49ers-film-nfc-wild-card-christian-mccaffrey-george-kittle-brock-purdy-20260108.html), [film study 2](https://www.thebanner.com/sports/ravens-nfl/ravens-49ers-kyle-shanahan-brock-purdy-mike-macdonald-offense-defense-film-study-2LHAMFTXC5HAVNAEUAZUPV4YYQ/), [film study 3](https://westcoastfootball.substack.com/p/49ers-film-room-how-christian-mccaffrey).
- Crack toss and split zone from tight line-ups: [run film](https://www.emeraldcityspectrum.com/film-breakdown-inside-seattle-seahawks-rushing-onslaught-vs-chiefs/). The rule about the line: [illegal formation](https://operations.nfl.com/learn-the-game/nfl-basics/rookies-guide/nfl-video-rulebook/illegal-formation/).
- **Not confirmed:** we found no written source that a certain team or receiver lines up directly behind a tight end. The hiding spot is built from the idea alone. All distances, seconds and the odds of each answer are our own estimates.

## Options (Player vs Computer, `options.mjs`)

Plays where you decide after the snap. They sit in their own group in the menu, Option. One man has a white ring under him: watch him. After the play the teach tape stops at that moment and says what he did. If the quarterback keeps the ball, the gold name tag moves to him.

| Play | You see | You do |
| --- | --- | --- |
| Read option | the end with the ring chases your runner | keep it: **E**, or the Keep it button |
| Read option | he waits outside | nothing: it is a hand off |
| Run or Slant, Run or Stick | the man with the ring steps up to the run | throw, in the way you always throw |
| Run or Bubble | he steps inside | throw it outside |
| all three | he stays | nothing: it is a hand off |

- You have until the runner has the ball, a little under a second after the snap. That is .36 seconds more than on other runs. Whoever does nothing hands off, so an option is never worse than a plain run by accident.
- On a read option nobody blocks the man with the ring. He really picks one of the two. At Rookie he shows it early and never lies. Higher up he shows it later, and now and then his first step is the wrong way for .2 seconds, but the truth is always there before the hand off.
- Kept: the blocks turn around, and the other defenders follow the runner for half a second to a second. From there it is the usual run by the quarterback, with the same slide.
- On a run or pass play the line blocks inside zone and no blocker goes more than a yard downfield before the ball is out, as the rules ask. The man with the ring cannot cover both. When he stays he stands in the way of the throw.
- On these plays no defender covers ground faster than 10.5 yards a second. When the bubble is the right answer, the men outside back off a few yards.
- Until you decide, the coverage and the routes run as on any pass. A pull that has begun counts as a throw, so the hand off does not happen under your fingers. Too late is a hand off.
- The defense remembers your last four choices on these plays. Hand off all the time and the end chases more, keep it all the time and he waits. The plain "same run again" memory counts too.
- The computer uses them as well: the read option among its other runs, run or pass on about one early down in ten. It decides right 74% of the time at Rookie, 82% at Pro, 88% at All-Pro and 92% against Macdonald. On defense you do nothing extra.
- The random choice before each snap never gives you an option. You get one only by picking it.
- The group gets the shotgun or the pistol. From under center he walks back for it. Without a runner in the backfield there is no option.

Measured at Pro, yards a play:

| | Right choice | Wrong choice |
| --- | --- | --- |
| Read option, he waits | hand off: about 5 | keep it: about 0 |
| Read option, he chases | keep it: 5 to 7 | hand off: about 3 |
| Run or Slant | throw 9 to 10, hand off 4 to 5 | throw 4, hand off 4 |
| Run or Stick | throw 7, hand off 5 | throw 2, hand off 4 |
| Run or Bubble | throw 5, hand off 5 | throw 2, hand off 5 |

- Always handing off on the read option gives a little under 5 yards, reading him right about 5.5, always keeping it about 2 to 3. The same read option on every snap falls to about 4.
- Whole drives where about half the runs are options read right 85% of the time score about as much as drives with only plain runs: 4.0 against 3.9 points at Pro, 3.8 against 3.3 at All-Pro (150 to 190 drives with options each, so give or take .25). An option on every snap scores less: 2.3 at Pro, 3.5 at Rookie.

What is real: the unblocked end, the ride, the slant, stick and bubble with inside zone, and the one yard for the linemen. The seconds, the shares and the speeds are our own estimates, tuned on thousands of plays. We left out the answer where a linebacker takes the quarterback and the end takes the runner on purpose, and the option with the runner going the other way: both are hard to see for a new player.

Sources: [read option](https://bleacherreport.com/articles/2079353-nfl-101-introducing-the-read-option), [option runs in the league](https://www.pff.com/news/pro-the-unstoppable-option-run-schemes-of-the-buffalo-bills), [zone read](https://emorywilhite.substack.com/p/the-zone-read-is-alive-and-well), [runner the other way](https://www.footballnationusa.com/post/what-is-bash-concept-football), [run or pass plays in the league](https://blogs.usafootball.com/blog/7047/learn-how-nfl-offenses-use-rpo-s), [inside zone with a pass](https://blogs.usafootball.com/blog/992/inside-zone-run-pass-options), [how well they work](https://www.pff.com/news/nfl-analyzing-the-effectiveness-of-rpos-over-the-last-five-nfl-seasons), the 2026 rule book (8-3-1).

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

Press **Q** or the button for other plays with the same players on the field, in small groups: Quick, Deep, Screen, Run, Wide, Option and Big (three tight ends come in, whoever is on the field now). **E** goes to the next group. Each group shows up to five plays that suit the down, and what each is best against. Pick one with **1** to **5** or a click. Each one shows a small drawing; on a run the dashed lines are the pulling linemen. A run you pick is called at once. The list sits between the field and the buttons (under the buttons on a phone) and the field makes room, so no player is covered. The dark one is the play you have; picking it closes the list. The defense keeps its call (it may flip it to match your formation), so what motion told you stays true. You can keep switching until the snap.

## More pass plays (Player vs Computer, `passbook.mjs`)

144 pass plays (the same idea from another lineup counts as another play) for both teams, each with the players it belongs to. The daily five and the tutorial use the site's own lists, so they do not change.

**Who is on the field:** one tight end about two thirds of the time, two tight ends about one in five, two backs about one in fifteen, nobody in the backfield about one in ten. Down, distance and the goal line change that. The menu only offers plays for the players you have.

**Rules every play follows** (checked for every play with every group it can use):
- Two tight ends never both run straight up the field, and never both go deep. One of them blocks, runs a short route or crosses.
- A tight end runs up the seam about one play in ten. He mostly runs short hooks, crosses, corners, digs, or blocks.
- Somebody is open early: a quick route, a screen, or the running back. The two max protect plays are the exception.
- Deep plays have different depths, and no two receivers end up in the same place.

**The running back** goes to the flat, checks for a blitz first, sits down over the ball, breaks inside behind a linebacker, runs a wheel (rarely), or stays in to block.

**Marks on a play** (at the top of `passbook.mjs`): `in` which players, `on` which downs, `red` and `goal` near the goal line, `only` no farther out than this, `pa` made to follow a run fake, `uc` under center (`u`) or an inside fake (`i`), `boot` the quarterback rolls out, `bk` and `bs` the back's job and side, `max` how many go out on a blocking play. The marks do not play the fake. That is done elsewhere.

**Fixed copies:** some of the site's own plays had tight ends running straight or nobody short. `passFix` has better copies, or leaves the play out. They are only used in Player vs Computer.

**Picking:** first the players, then the play, by down, distance and field position. A play you just had comes back less often, and so do the same four routes under another name. The shares are at the end of `passbook.mjs` under `passbook`: `sets`, `kinds`, `vary`, `cpu`, `again`.

**Double moves:** Hitch and Go, Post Corner, Chair, Corner Post, Bubble and Go, Stack Sluggo, Bunch Whip, Whip Slants. The receiver slows down and shows the first route, then goes.
- A tight man defender jumps the first route. So does the short corner in Cover 2, and a deep man when the fake is a post or a corner route. Other men in a zone stay home.
- They take 2 to 3 seconds, so a blitz often gets there first.
- Sources: [double moves need a first route the defender believes](https://firstdown.playbooktech.com/coaches-community/receiver-double-moves-are-all-different), [and they are for man coverage](https://firstdown.playbooktech.com/coaches-community/double-move-concept-install). We read summaries of these pages, and found no source for how deep to break a post corner; that depth is ours.

**Screens:** Back Screen, Tight End Screen, Bubble Screen, Tunnel Screen, Slip Screen. With two tight ends or nobody in the backfield you get the tight end and slip screens.
- Real blockers go out in front: linemen let go of the rush after a moment, or receivers block for the man next to them. Each takes the nearest defender who can hurt the play, holds him a moment, then loses him.
- A blitz leaves few men to stop it. Men in a short zone see it and come up, and deep men with nobody to cover come down too. After a screen or two in your last five plays, everybody expects the next one.
- Every screen has another receiver to throw to when it is not there.
- Average yards on Pro when they have not seen one lately: Slip Screen 9, Tunnel Screen 9, Tight End Screen 7, Bubble Screen 7, Back Screen about 8 (few counted). Blitzes give up the most, except to the bubble.
- When the throw is dropped or broken up, the blockers pull up where they are. Their name tags go away at the snap, so you can see the man with the ball.
- Sources: [a slow screen takes 3 to 4 seconds and linemen let go on about a two count](https://coachesinsider.com/football/detachment-screens-article/) (ours is quicker, because the rush is), [good against a blitz](https://youthfootballonline.com/?p=25829). We found no source for how tunnel and bubble screens do against each coverage; that part is our own design.

**The rest:** Stack Slants, Stick Cross (quick), Slot Fade, Switch Verticals, and three made to follow a run fake (`pa: 1`): Flood Cross, Tight End Leak, Double Post.
- Sources: [flood is good against Cover 3 and quarters](https://cfbtrack.com/football-plays/pass-concepts), [switch releases](https://breakdownsports.blogspot.com/2014/11/football-fundamentals-switch-route-concepts.html).

If you call the same play again and again, its first look is covered better each time. After three screens in your last five plays the defense also stays in front of the next one and gets off the blocks sooner (`sit` and `seen` in `passbook.mjs`): thrown every time, a bubble or slip screen gains about 3 to 5 yards, so it does not beat reading the field. The best man, the odds, the grades and the coach's words use the same numbers for these plays as for all others. `passWorks` says how often each play has a clear answer against each coverage; it is measured, not guessed.

## Play action (Player vs Computer)

- From every backfield with a runner in it. Under center, in the I and in the pistol it is often on from the start on early downs. Then the play is one made for it (`pa: 1`), and those plays are only called with the fake on. Switch to one at the line and the fake comes along. The button is dark and the line above it says "Pass: fake first". Press **G** or click to turn it off or on. It stays as it is through an audible, motion or max protect.
- He turns to the back, holds the ball out, pulls it, drops, sets and throws. Before he is set he cannot throw: a tap or a pull during the fake waits for it. The back runs into the line, then blocks (max protect) or slips out.

| | Ball at the back | Pulled out | Set | Back can catch | Depth |
| --- | --- | --- | --- | --- | --- |
| Shotgun | 0.40 s | 0.70 s | 1.04 s | 1.50 s | 6.6 yards |
| Pistol | 0.60 | 0.86 | 1.42 | 1.75 | 7 |
| Under center | 0.68 | 0.96 | 1.66 | 1.95 | 7.7 |
| I | 0.78 | 1.06 | 1.76 | 2.10 | 7.7 |

- From under center and the pistol the routes start a little slower, so they come open after he is set.
- **Boot**: on some plays from under center he rolls out the other way after the fake ("then roll left"). The end on that side is held for a moment. Move him yourself and the roll stops.
- They bite a bit more when your last runs looked like the fake: same backfield, same direction.
- Linebackers step up most, up to about 4 yards. Safeties near the line and flat defenders step up less, deep safeties a step or two. The man covering the back follows him. A linebacker already up at the line stays there instead of dropping. Blitzers keep coming. Then they turn and have to run back at their own speed.
- They believe it most on early downs and in short yardage, a bit more if you have run lately, and less against two deep safeties. Hardly at all with more than 6 to go on third or fourth down, or far behind late. Macdonald's defense steps up about a third less.
- If their front buys it you get a little more time. If not, or against a blitz, you get less.
- The play is worked out twice, with and without the fake. The odds, the best read, the trap man, the grade and the QBR use what the fake really opened. After the play one line says who bit.
- Faking much more often than you run makes them bite less and less. Faking up to a quarter of your plays more than you run costs nothing.
- With star players: your star back's fake draws about 15% more. A star linebacker bites about a third less. The second man on a star receiver does not bite at all.
- With "Tap a receiver": once Bullet or Lob is picked during the fake, that throw stands. A second touch does not stop the play again.
- How often yours is on by itself: `auto` in `fake.mjs`. Together with the backfields it comes to about a quarter of your passes on early downs (21 to 28% in 954 simulated snaps, 42 to 46% of them under center or in the pistol).
- The computer fakes too, by backfield: most from under center, fewest from the shotgun, about a quarter of its early down passes in all. Never on third and long. Your defense follows the same rules: one deep safety or a blitz call steps up more, two deep less.

Same snap with and without the fake, a test player who throws to the best man on time, Pro, under center and I (long gains counted as 25, an interception as minus 20): no blitz 10.6 against 8.0 yards a throw (476 snaps), blitz 8.3 against 10.1 (153 snaps, 6 sacks). About half of all snaps are from the shotgun. Against Macdonald the fake is on less often, because few such plays hold up, and hardly ever into a blitz.

Older numbers, from the shotgun only: 7,600 pairs, before star players were added and before the rule about faking too often. Plain yards per throw. In brackets: long gains counted as 25 and an interception as minus 20.

| | Rookie | Pro | Macdonald |
| --- | --- | --- | --- |
| First and second down, up to 10 to go, no blitz | +2.0 (+1.2) | +2.6 (+1.6) | +3.5 (+2.5) |
| Same, against a blitz | +1.1 (-0.6) | +0.6 (-0.8) | -0.3 (-1.7) |
| All of these downs | +1.6 (+0.4) | +1.6 (+0.4) | +2.4 (+1.2) |
| Third and fourth down, 7 or more to go | +0.1 (-0.2) | -1.2 (-0.8) | -2.3 (-2.1) |

Against a blitz he is sacked on 9 to 25 of 100 throws with the fake, and on almost none without it. The odd long gain is why plain yards there still look fine on the easier levels.

Points a drive with stars on both sides, 98 to 458 drives each, so differences under about 0.4 are mostly noise:

| | Never fake | Sometimes | On every pass |
| --- | --- | --- | --- |
| Rookie | 5.51 | 5.64 | 5.38 |
| Pro | 4.43 | 4.54 | 4.32 |
| Macdonald | 3.36 | 3.52 | 3.17 |

All numbers are at the top of `fake.mjs`. The poses are in `bodies.mjs`.

Where it comes from:

- Teams gained 1.39 yards more per throw with play action from 2005 to 2018, no matter how often they used it, and linebackers bit as hard the 11th time as the first: [FiveThirtyEight](https://fivethirtyeight.com/features/can-nfl-coaches-overuse-play-action-they-havent-yet) (read as a summary). So faking mostly works here even without running. Our own choice: faking far more often than you run makes it weaker, so always faking is not the best plan.
- How well a team runs barely matters: [PFF](https://www.pff.com/news/fantasy-football-metrics-that-matter-quarterbacks-on-play-action) (read as a summary).
- How far a man bites depends most on his job and where he stands, then on down and distance: [PFF paper for the MIT Sloan conference](https://global-uploads.webflow.com/5f1af76ed86d6771ad48324b/62277108aa6418d7ad034bb3_Using%20Tracking%20and%20Charting%20Data%20to%20Better%20Evaluate%20NFL%20Players_A%20Review%202.pdf).
- Linebackers also go sideways with the back: [Lateral bite distance](https://josephferraiola.substack.com/p/lateral-bite-distance-the-second).
- Early downs are the time for it: [Sharp Football](https://www.sharpfootballanalysis.com/analysis/the-best-time-to-utilize-play-action). It is strongest on second and 1: [play-by-play study](https://gist.github.com/ChiBearsStats/dac3266037797032a23f38fd9d64d6a8).
- The fake has to look like the run, and he has to get out of it quickly: [coaching notes](https://www.viqtorysports.com/?p=34585). Linebackers are taught to turn and get depth once they see pass: [LB Chalk Talk](https://lbchalktalk.substack.com/p/defending-play-action).
- Our own choice: hardly any bite on third and long, the exact times, and how much time a blitz takes away. No numbers for these were found.
