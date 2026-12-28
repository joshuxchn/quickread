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
After a play in Player vs Computer, each receiver's numbers say how often a decent throw on time really works. The site's own numbers were too low for covered men and too high for interceptions here (a covered man said to be caught 13% of the time was caught 40%). They are set by level and kind of route in `odds` at the top of `grades.mjs`, from counted throws. If you change how catches are decided, count again. In Player vs Computer the measured numbers from "The right read" below take the place of these whenever they are ready. The daily keeps the site's odds.

## The right read (Player vs Computer)
`reads.mjs`, pasted in by `grades.mjs`. The site had decided who was right from a table, before the play. The defenders on the field then did something else, so the named man was often covered and a man called covered was often open.

Now the play on the field is played ahead on a copy, with the game's own steps:

1. The copy runs once with nobody thrown to, until the rush gets home. Every 0.15 seconds it is kept.
2. From each of those moments every man is thrown to, with a normal ball and a bullet, with the game's own flight, catch, break-up and pick rules.
3. The best moments of each man are looked at closely: the real wind-up, a usual player's small misses, and the run after the catch. The spot is set when the throw starts, not when the ball leaves. A throw on the run or out of a boot is weaker and wilder, as in the game. A moment that only looked good from afar gets a closer look too.
4. Each result is worth points by spot, down and distance, the same table as the QBR. In the last 150 seconds the score and the clock count too. On the last play only a touchdown helps.
5. The best man is right. Anybody within 0.2 points of him, and caught at least 60% of the time, is right too, and the words name both. Between two such men, the one who looks open on the field is named first. The running back can be the right man.
6. When the best man is a gamble, a clearly open man who is worth nearly as much is right too ("the safer throw, and right too"). `safe` sets how much.
7. When the best man has a defender right on him as the ball gets there, a free man who is nearly as good is right too and is named first (`tight`). The other one is "the bolder throw, and right too".

What it changes:
- The teach tape, the rings, the card, the "Why?" list, the title and the coach's line all read the same answer (`__rrView`: a copy of the play with the measured men in it). The real play is never touched.
- "Open" is how often he is caught at his best moment, out of 100. From 60 he is called open.
- The places of the defenders are the real ones when the ball comes down.
- A throw is judged when it leaves the hand, with many lucks. A dropped ball stays a good throw. A man who was open is never called a bad read. If you looked a defender off or ran, and that made another man as good as the best one, he is right too.
- If you left the pocket, the play is worked out again with your steps.
- "Every throw" shows the measured numbers too, and marks the back when he is the right man.
- When a defender is still next to the right man as you let go, the words say so, and that he gets free.
- Motion, audibles, max protect and play fakes make a new play, so they get a new answer.
- A play whose best man is caught less than 40% of the time, or is worth less than -0.1 points, is not offered.

What it does not change: the plays on the field, the computer's own choice of throws, the daily and the lessons.

- A ball far out of bounds is "thrown away", not a miss. A man who was open and got a bad ball is called open, and the ball is blamed.
- A man who was only looked at quickly is never called covered.
- When the same kind of route was right a moment ago, one other play is tried before that one is offered.
- The tape of a computer drive says "they", not "you".

The work is done in small pieces: while you read the last result, before the snap, and after the throw. Nothing runs while the ball is in your hands. If the play is over before it is done, it takes a shorter look and the whistle waits up to about 1.5 seconds (`hold`), with the men still moving, so the screen does not freeze. At normal speed there was no wait. With the processor slowed four times the wait was mostly 0.1 to 0.4 seconds on a quiet machine and about 1 second (at worst 2.2) on a busy one.

Settings are in `reads` at the top of `reads.mjs`. `near` is how close two men must be to both be right, and `open` is when a man is called open.

To test after a change (from the folder with the test scripts, SITE is a built site):
- `REPLAY=read_out/BASE_finn.jsonl SALT=5 node read_truth.js SITE pro 7000 TAG plain 64`, then `node read_fair.js read_out/SITE_pro_TAG.jsonl`: throws to every man at every moment and counts how often the named man really was right.
- `node read_same.js OLD_SITE SITE read_out/BASE_finn.jsonl 100`: the plays on the field must come out exactly the same.
- `node read_ui.js SITE pro 8`: prints all the words after eight plays.
- `node read_look.js SITE pro NAME 6`: pictures.
- `node read_words.js SITE pro 44 mix`: plays 44 snaps in many ways (right man, wrong man, late, sack, thrown away, motion) and prints every place where the card, the list, the tape and the title do not agree. It must say 0.
- `node read_vary.js SITE pro 90` with `WAIT=3500` in front: who is right on the plays that are offered.
- `node read_slow.js SITE 4 8`: a real browser at phone size with the processor slowed four times: the longest pauses.
- `node read_save.js OLD_SITE SITE`: a game started in the old build goes on in the new one.
- `node read_cpu.js SITE 4`: the words after computer drives and your own runs.
- `node read_eye.js`, `node read_time.js SITE read_out/BASE_finn.jsonl 12`: drawings from above with the words, and how long the work takes.

Two checks were done. The first was made with the feature, on 101 plays, 64 throws to every man at every moment. It asks the same questions the feature asks, so it could share its mistakes:

| | Old | New |
|---|---|---|
| The first named man is within 0.3 points of the best | 52% | 90% |
| One of the named men is within 0.3 points of the best | 52% | 96% |
| Called open, but caught less than half the time | 13% | 1% |

The second one is separate. It plays the game like a person: it pulls and lets go with a mouse or a finger, or presses the keys, at every man and many moments, with its own aim, and counts what the game then does. It found real mistakes (the wind-up, throws on the run, moments that were passed over). After they were fixed:

| Real throws, 207 plays | Old | New |
|---|---|---|
| The first named man is within 0.3 points of the best | 54% | 93% |
| One of the named men is within 0.3 points of the best | 54% | 96% |
| Called open, but caught less than half the time | | 1% |

All ways of throwing (mouse, finger, and the three key styles), all levels, goal line, fakes, stars and max protect are in it. All-Pro is the hardest: 87%. The check found one more mistake in these plays: on a screen the blockers did not run while the ball was in the air, so a screen looked worthless. After that was fixed, 50 screen plays gave 92% for the first and for any named man, and no miss was bigger than a full point.

On 50 plays the quarterback left the pocket and every named man could still be tested: 94% and 98%, against 40% before. Seven more were left out, because the right man was open before he ran.

Most misses left are plays where one moment is worth much more than the moments next to it, or two long throws where a broken tackle decides. Each number comes from about ten throws, so some misses are luck in the check itself.

To run it again: `./read_real_run.sh SITE 1500 TAG` (seven runs side by side, SECONDS each), then `SHOW=9 node read_real_sum.js read_out/real_SITE_*_TAG_*.jsonl`. The misses are listed at the end. `MOVE=1 node read_real.js SITE retro pro,allpro 1500 TAG` leaves the pocket. `node read_real_a.js SITE FILE LINE MAN` shows what the game worked out for one of those plays. LINE counts from 0.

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
