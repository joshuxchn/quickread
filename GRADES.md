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
- Handoffs and the lessons are graded as before.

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
