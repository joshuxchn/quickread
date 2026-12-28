# Grades and QBR

`grades.mjs`, added after `motion.mjs`.

## Before
Each part was all or nothing: full read points or none, full timing points or none. Two very different throws got the same grade.

## The five parts
A throw is worth up to 200. The parts are the site's, but each one is now measured.

| Part | Most | What counts |
|---|---|---|
| Read | 80 | How good he was next to the best choice, and how many yards of room he had at the throw and at the catch. A man who was not the plan but really was open gets up to about half |
| Timing | 40 | Seconds away from his best moment. Full from just before his break until he has been open for a moment |
| Ball | 20 | Yards from his hands. Leading him a little is fine. Behind him costs more. The wrong kind of ball costs some |
| Eyes | 20 | How long you looked at him first. Up to about a third of a second is free |
| First down | 40 | A touchdown is 40, a first down 34 to 40, less than that is part of 28 |

- The words beside each part say what was measured, like "0.23s early" or "2.3 yards to the side of him".
- If he was covered or could not reach the ball, timing, ball and eyes count for less. The words say why.
- **Interception:** minus 20 for the right man, up to minus 58 for a covered one.
- **Sack:** minus 12 to 25 and up, more the longer somebody had been open, and more for a long loss.
- **The easy throw to the running back** gets small, measured points. It never looks like a great throw.
- The title, the coach's line and the "Why?" list use the same numbers. "Great throw" starts at 185.
- The lessons are graded as before. Handoffs and quarterback runs: see "Runs" below.

## Odds on the card
After a play in Player vs Computer, each receiver's numbers say how often a decent throw on time really works. The site's own numbers were too low for covered men and too high for interceptions here (a covered man said to be caught 13% of the time was caught 40%). They are set by level and kind of route in `odds` at the top of `grades.mjs`, from counted throws. If you change how catches are decided, count again. The best read, the grades and the choice of plays still use the site's numbers. A man who was not the read never shows a better first down chance than the read. The daily keeps the site's odds.

## QBR
0 to 100, and 50 is average. ESPN's own formula is not public, so this one is ours, in the same spirit.

1. Every spot on the field is worth some points, by yards to go, down and distance. First and 10 at your own 25 is about 1 point, at their 20 about 4.4.
2. A throw or a sack adds or loses the difference. Touchdowns count 7. An interception gives the other team their spot.
3. Yards after the catch count half for the passer. Runs and handoffs do not count.
4. The average per play becomes 0 to 100. Two average plays are mixed in, so one throw does not decide it.

| Stat line | Passer rating | QBR (about) |
|---|---|---|
| 20/25, 300 yards, 3 TD | 156.3 | 93 |
| 27/34, 340 yards, 4 TD, 1 sack | 147.5 | 88 |
| 18/26, 230 yards, 2 TD, 2 sacks | 122.3 | 74 |
| 20/30, 220 yards, 1 TD, 2 sacks | 99.3 | 62 |
| 20/33, 215 yards, 1 TD, 1 INT, 2 sacks | 77.2 | 47 |
| 17/33, 160 yards, 1 INT, 3 sacks | 52.6 | 26 |
| 12/28, 110 yards, 2 INT, 4 sacks | 24.4 | 11 |

It shows in the score line, on the grade card and at the end, for you and the computer. The daily shows it at the end too. The passer rating beside it is the NFL's official formula. Games saved before this start counting from the next play.

## Runs
`rungrade.mjs`, Player vs Computer, your own runs only. Points from 0 to 200 like a throw, for your choices and not for luck: a good call stopped for 1 yard still gets about 140 to 160. Runs never count for the QBR or the passer rating.

| Part | Handoff | Quarterback | What counts |
|---|---|---|---|
| Call / Decision | 90 | 90 | Handoff: was the run right for what they showed, and for the down. Quarterback: was somebody open, how close was the rush, how much grass was there |
| Lane | 70 | 60 | The lane he took next to the best one he could reach. If you did not steer a handoff he chose himself, so you keep at least three quarters |
| Finish | 20 | 30 | Handoff: men he got past, steering into open grass. Quarterback: down or out of bounds before the hit |
| First down | 20 | 20 | A small part only, because it is mostly the result |

How it knows, all from the play itself:

- **The same play again.** `__rgAgain` runs the play once more, out of sight, from where everybody stood at the snap, with the game's own men, blocks and tackles. With the same luck and steering it gives exactly the same yards. It works in small bits while he runs and gets tackled (`slice`, `bit`), so nothing stutters, and it changes nothing in the real play.
- **The call.** Your run is played 8 more times with other luck and nobody steering. The average (runs over 12 yards count as 12) is what the call was worth. The likeliest other runs are tried too, and one is only named when it was at least 2 yards better. Third and long, running late when behind, and the same run again and again cost points.
- **The lane.** From the moment he had to choose, your way and up to five other lanes are each played with the same few kinds of luck. A lane is only called wrong when another one was at least 2.5 yards better on average. For a quarterback run the lanes are measured instead: how far he gets until a free man can be there.
- **The end.** Who made the tackle, whether he had no blocker, got off a block (whose), or came from behind.
- If the notes do not show a cause, it says less.

New runs need nothing here: it reads their aim, blockers and assignments. The lesson shows the men up close, the open lane (dashed gold) next to his way (white), and the man who made the tackle. Settings are at the top of the file.

On a slow phone the replays take at most a fifth of the time while he runs and the play is run again fewer times; the card waits at most about a quarter of a second for the rest. Points then differ by about 10 (rungrade.mjs: `share`, `slow`, `hurry`).
