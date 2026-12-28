# Moving in the pocket

Hold **W A S D** (or the arrow keys) after the snap. Works with every way of throwing. Keyboard only. On a phone there is just the Tuck and run button, see below.

- **Stand still** and nothing changes: the rush arrives when it always did.
- **Move** and the rush has to chase you. A sack now needs them to reach you, so moving away buys time and running into them costs it. They get faster every moment after the pocket breaks, so you cannot run forever.
- You cannot run through your own blockers. In the daily you cannot cross the line of scrimmage.
- A sack costs the yards from where you were caught (Player vs Computer).

## Who gets free (Player vs Computer)
Not every lineman beats his block. On most plays one man wins, sometimes two or three; the rest stay blocked and only come free later.

It is one system with the stunts and blitzes in `fronts.mjs`:
- Two linemen cross: the second one is the man who gets free, early when nobody picks him up, otherwise when the time is up. The others stay blocked.
- No stunt: luck decides, as `won` and `wonBlitz` say. A star pass rusher wins more often.
- For the first moments (`lock` in `__pkLine`, 0.3 to 0.75 seconds) a lineman runs the path from `fronts.mjs`. After that he has hold of his blocker and `pocket.mjs` moves them both.
- Blitzers come free on their own path. With max protect the runner stays in, steps up to one of them and holds him until just before the time is up.
- On a screen the linemen leave on purpose, so the men they had come loose right after.

- **Around the edge** (the end loops around the tackle): step up. Worth about 0.8 seconds. He cannot turn on the spot.
- **Up the middle**: get out to the side.
- Running away from the free man buys about 2 seconds. Running into him buys nothing.

From under center he sets deeper, and the ends turn the corner that much deeper too.

After a sack the coach line says where he came from and what to do.

## Scramble drill (Player vs Computer)
When you leave the pocket, or keep moving after it is gone, your receivers leave their routes a moment later and come to your side: one deep, one at about 14 yards on the sideline, one short, one trailing over the middle. Zone defenders start to follow men too. These throws are graded by how open he was, not by the play's timing.

## Throwing on the run

| | Feet set | Running right | Running left, or throwing back across his body |
|---|---|---|---|
| Longest pull kept | all | about three quarters | about two thirds |
| Best man caught (near-perfect aim, Pro) | 88% | 60% to 72% | 30% to 47% |

He is right-handed. Running left puts every throw partly across his body. Running left and throwing back right is the worst of all. The aim line shrinks to show it. The penalty fades over just under half a second once you stop, so set your feet first.

## Running with it (Player vs Computer)

Hold **W** and find a gap. Once he is over the line he is a runner: no more throwing, you steer him all the way, **S** slides. He slides by himself when he has the first down and somebody is on him. He never fumbles. On a phone, tap **Tuck and run**, then drag to steer. Best against man coverage, see "Man or zone" in PLAYS.md.

- Defenders in man coverage have their backs turned and notice late. Men in zones watch him and come up at once. Leaving early against a normal four man rush gains about 9 yards against Cover 1 and 7 against Cover 2 or 3. Against a blitz it is about 3.
- **E**, or the **Tuck and run** button, makes him decide now: the ball goes under the arm away from the nearest defender and he runs, by himself through the best lane or where you steer. There is no throw after it. Rushers close in, zones come up, receivers turn and block. Press it when the lane is already there: doing it on every snap gains one or two yards.
- He slides feet first and is down where the slide starts.
- Going every time gains about 5 yards on Pro, less if you keep doing it, and about half of what throwing to the open man gains.
- It counts as a run and is graded as one: was somebody open, was the rush close, which lane, did you get down in time (GRADES.md, "Runs"). It never counts for the QBR. The computer's quarterback does it now and then instead of taking a sack.

Real quarterbacks also gain more against man than against zone (8.8 and 6.9 yards a run since 2015, PFF).

## Nobody jumps, nobody walks through anybody (Player vs Computer)

- Linemen, rushers, the back in protection and the passer have a top speed and need time to get going and to stop (`calm`, at the top of `pocket.mjs`). When the play ends they slow down over a few steps, they do not freeze or jump back.
- Two linemen never want the same spot. A blocked rusher stays on his side of the blocker, also when the line fires out for a run fake. Rushers go around a receiver or a back in their way.
- On a sack the last step is taken at running speed, and nobody else walks over the passer.
- Receivers run out their routes instead of stopping dead at the end.
- On a run the ball carrier squeezes past a blocked man, who gives a little ground. A blocked man reaches slightly farther than before to make up for it, so runs gain about the same.

## The hitch

With his feet set, any throw past 14 yards ends with a hitch: a dip, a hop with both feet, then a long step into the throw. It takes 0.2 to 0.36 seconds, longer for deeper throws, so let go a touch earlier. On the run there is no hitch. His feet settle first, up to 0.16 seconds at full speed, and then the ball goes, weaker.

## How a throw on the move looks

Drawing only: the release, the flight and the odds are the same as before. What it shows is decided once, when you let go (`__slWay` in `dragthrow.mjs`), so the replay shows the same.

| He is | You see |
|---|---|
| running right | shoulders come round, off the right foot, both feet clearly off the grass, ball goes at the top, lands and runs on |
| running left | hard stamp on the left foot, wide and low, arm out flat, then all the way across his body while he falls away left |
| drifting back | front foot kicked up, chest falling away, ball up high, one hop back |
| climbing up | one long step, chest over his front knee, back foot off the grass |
| just pulled up | both feet stamp down wide, then a full step into it |
| in somebody's face | up off one foot, bent away from him, arm round the side |

- While he runs and aims he leans into the run with the ball up at his back shoulder.
- When he stops, both feet stamp down and he sinks before he stands tall again. That is the moment his feet are getting set.
- Rolling right, the hop is one arc: up quickly, the ball goes near the top, down slowly.
- The gather turns him to the target. From there until he has followed through he does not turn any more.
- A bullet comes out lower and finishes low, a lob leans back and the hand stays up.
- The foot on the grass stays where it came down while his body goes on. A few blades of grass fly up under it.
- After a throw right, left or climbing he slows down more gently than before (about half a yard more), so he runs out of it.

Code: `pocket.mjs`, numbers at the top. The hitch length is in `dragthrow.mjs` (`hop`), how far he steps in `hitch.mjs` (`step`). Start with `POCKET=0` to switch moving off.
