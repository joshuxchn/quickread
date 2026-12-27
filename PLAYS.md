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

## Handing off (Player vs Computer)

- Press **H** or the button. That snaps the ball and gives it to the running back.
- He picks his own lane. Steer him with **A** and **D**, the arrow keys, or by dragging left or right. Changing direction just before a tackle makes the tackler miss more often.
- The play is worked out step by step: linemen hold their men for a while, defenders need a moment to see it is a run, and tackles can be broken.
- Count the men up close. With enough blockers for all of them, a run gains about 5.5 yards on Pro. With one too few it gains almost nothing. Overall it is a little over 4.
- If you run nearly every play, the defense reacts sooner.
- Runs are not graded, and they get their own line in the statistics.
- Not possible with an empty backfield. The computer does not run.

All numbers are at the top of `runs.mjs`.

## Audibles (Player vs Computer)

Press **Q** or the button for other plays with the same players on the field, in small groups: Quick, Deep, Screen, and Run when `runs.mjs` offers a list (`__vs.runList`, `__vs.runPick`). **E** goes to the next group. Each group shows up to five plays that suit the down, and what each is best against. Pick one with **1** to **5** or a click. Each one shows a small drawing of its routes. The list sits between the field and the buttons (under the buttons on a phone) and the field makes room, so no player is covered. The dark one is the play you have; picking it closes the list. The defense keeps its call (it may flip it to match your formation), so what motion told you stays true. You can keep switching until the snap.

## More pass plays (Player vs Computer, `passbook.mjs`)

Twenty new plays for both teams, and two new ways to line up: a stack (one receiver behind the other) and two backs beside the quarterback. They are kept out of the lists the daily five picks from, so the daily and the tutorial do not change. About 4 snaps in 10 are now a new play, and no play comes back within 12 snaps on its own.

**Double moves:** Hitch and Go, Post Corner, Chair, Corner Post, Bubble and Go, Stack Sluggo, Bunch Whip, Whip Slants. The receiver slows down and shows the first route, then goes.
- A tight man defender jumps the first route. So does the short corner in Cover 2, and a deep man when the fake is a post or a corner route. Other men in a zone stay home.
- They take 2 to 3 seconds, so a blitz often gets there first.
- Sources: [double moves need a first route the defender believes](https://firstdown.playbooktech.com/coaches-community/receiver-double-moves-are-all-different), [and they are for man coverage](https://firstdown.playbooktech.com/coaches-community/double-move-concept-install). We read summaries of these pages, and found no source for how deep to break a post corner; that depth is ours.

**Screens:** Back Screen, Tight End Screen, Bubble Screen, Tunnel Screen, Slip Screen. With two tight ends or nobody in the backfield you get the tight end and slip screens.
- Real blockers go out in front: linemen let go of the rush after a moment, or receivers block for the man next to them. Each takes the nearest defender who can hurt the play, holds him a moment, then loses him.
- A blitz leaves few men to stop it. Men in a short zone see it and come up, and deep men with nobody to cover come down too. After a screen or two in your last five plays, everybody expects the next one.
- Every screen has another receiver to throw to when it is not there.
- Average yards when it is thrown every time, on Pro: Back Screen 9 against a blitz and 3 to 6 against zones. Tight End Screen 9 and 2 to 5. Slip Screen 9 and 4 to 9. Tunnel Screen 9 and 4 to 7. Bubble Screen 9 and 6 to 9.
- When the throw is dropped or broken up, the blockers pull up where they are. Their name tags go away at the snap, so you can see the man with the ball.
- Sources: [a slow screen takes 3 to 4 seconds and linemen let go on about a two count](https://coachesinsider.com/football/detachment-screens-article/) (ours is quicker, because the rush is), [good against a blitz](https://youthfootballonline.com/?p=25829). We found no source for how tunnel and bubble screens do against each coverage; that part is our own design.

**The rest:** Stack Slants, Stick Cross (quick), Slot Fade, Switch Verticals, and three made to follow a run fake (`pa: 1`): Flood Cross, Tight End Leak, Double Post.
- Sources: [flood is good against Cover 3 and quarters](https://cfbtrack.com/football-plays/pass-concepts), [switch releases](https://breakdownsports.blogspot.com/2014/11/football-fundamentals-switch-route-concepts.html).

If you call the same play again and again, its first look is covered better each time. The best man, the odds, the grades and the coach's words use the same numbers for these plays as for all others. `passWorks` says how often each play has a clear answer against each coverage; it is measured, not guessed.
