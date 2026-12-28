# How receivers run routes

Player vs Computer only. The code and all numbers are in `routes.mjs`; `stars.mjs` pastes it in, so `STARS=0` turns this off too. The daily five and the tutorial do not change.

## Bags

Every receiver has a style for the whole game, a different one for each. A star has his full bag and tries more.

| Style | What he does |
| --- | --- |
| Smooth | Looks the same on every route, stops on a dime, one late hard step |
| Dancer | Head and shoulder fakes, shimmies, leans on his man first |
| Sudden | Hop at the line, split release, hesitation, then gone |
| Fast | Quick off the line, change of pace, cuts at full speed |
| Strong | Knocks the hands away, rips through, uses an arm at the break |
| Tight end | A few of the strong ones, a stop, a head fake |

At most one move at the line and one more later. Many routes have none. Hitch and go, fake post, whip and the like (PLAYS.md) count as double moves.

## Won or lost

- Against a man who has him alone, the last move is a contest. It is settled from the play's own luck: the level, the receiver's skill, a star corner, pressed or not.
- A defender who has seen that move from him lately falls for it less. That wears off over the next plays.
- Won: the defender really goes the wrong way, stops his feet or runs past, for up to about a third of a second (less on harder levels). Then he has to catch up.
- Lost: he stays right there, and the receiver is covered. A lost move at the line against a pressing man also costs time.
- What a win gives is paid for by the losses, so all of it together leaves the balance alone.
- In a zone he looks for the open spot when he stops, or slows down between them. Fakes are rarer there, work less and matter little.

The moves are built into the route before anything is worked out from it. The best read, the ideal time, the lead, the aim line, the wind-up and the computer's passing all use the route as he runs it. The line drawn after the snap does too; before the snap you see the play as it is in the book.

The card after the play says it in a few words: "Head fake inside, and the corner bit."

## How it looks

Each move is a short script in `routes.mjs` (`__wrScripts`): when and where every foot comes down, how low he is, how he leans, what his arms do, where he looks. A foot that is down stays on its spot of grass until the next one lands or he has run past it. Everything comes from the time on the play clock and his route, so the replay looks the same.

You can tell the styles apart by how they run:

| Style | On the field |
| --- | --- |
| Smooth | Level, elbows in, hands hidden |
| Dancer | Tall, arms loose, sways a little |
| Sudden | Upright, hands low, then drops and is gone |
| Fast | Leans far, big arm swing |
| Strong, tight end | Low and wide, fists out |

| Move | What you see |
| --- | --- |
| Hop | Both feet off the grass, lands wide, waits, goes |
| Quick feet | Three wide steps in place, a jab, goes. Only against a man right on him |
| Jab step, shimmy at the line | Wide step to one side with his weight on it, then the other way |
| Split release | Feet level, arms ready, a nod, one long step |
| Slow start, hesitation, change of pace | Tall and easy, then he drops low and drives |
| Knocked hands, rip | Arm chops down and goes over, or a shoulder dips and the arm comes through |
| Head fake | Head and shoulders go one way, feet keep going, then a hard step |
| Shoulder fake, shimmy | Whole upper body over one foot (or one, then the other), an arm out, then the hard step |
| Hard step | One very wide foot, hips almost to the grass |
| Stop on a dime | Long flat steps, sits down low, head comes round first, then his body, hands up |
| Double move | Eyes on the passer and hands up for a ball that is not coming, then up the field. On a whip he turns back facing the passer |

The man on him, when beaten: hips and head turn the wrong way with a wide step, then a late plant (now and then he stumbles); or he stands up flat-footed; or he runs on and has to brake; or his hands hit air. Not beaten: he stays with him, a hand on him.

The body itself is in `bodies.mjs`, with two small hooks: `__wrLook` for the pose, `__wrEyes` for the head.

## Data

- `r.wr` on every receiver: `bag`, `man` (1: somebody has him alone), `press`, `won`, and `moves`: `{ id, ph, side, t0, t1, won }`. `side` is -1 or 1 across the field, the way of the fake. Times are seconds after the snap. The names are in `__wr.moves`.
- `d.wr` on the defender (the same as `r.wr.def`): `kind` is `bite`, `stop`, `past`, `miss` or `stay`, with `side`, `t0`, `t1`.

## Counted

From 1,125 plays on all four levels, both sides: about half of all routes have no move. Of all routes, 10% stop on a dime, 9% settle in a zone, 6% have a head fake; every other move is 3% or less (the triple move only near the goal line).

Yards between the receiver and the man who has him alone, right after the break:

| | Won | Lost |
| --- | --- | --- |
| You, rookie | 3.1 | 1.5 |
| You, pro | 2.9 | 1.4 |
| You, all-pro | 2.7 | 1.6 |
| You, hardest | 2.7 | 1.0 |
| Computer, rookie to hardest | 2.6 to 4.8 | 1.4 to 3.5 |

The hardest level has few man plays, so its numbers are rough (12 won, 13 lost).

Against the version without moves, same way of throwing (about 1,640 plays with, 3,800 without, several throws each; the margins are one standard error):

| | Before | With moves |
| --- | --- | --- |
| You: caught | 71.5% (0.5) | 70.9% (0.8) |
| You: picked | 2.0% (0.1) | 2.0% (0.2) |
| You: sacked | 1.7% (0.1) | 1.7% (0.2) |
| You: yards a pass play | 9.7 (0.2) | 9.6 (0.3) |
| Computer: caught | 64.9% (0.6) | 64.4% (0.9) |
| Computer: picked | 3.7% (0.2) | 3.7% (0.3) |
| Computer: sacked | 2.1% (0.2) | 2.3% (0.3) |
| Computer: yards a pass play | 9.5 (0.2) | 9.1 (0.3) |

No level moved by more than two points in catches.

Whole drives (about 350 a side for each version): you 4.2 points a drive before and 4.4 now, the computer 2.9 before and 3.1 now, each give or take 0.2. By level there are only 80 to 115 drives, so those are rough. The widest was the computer on the hardest level, 4.1 before and 4.8 now, give or take 0.4: not proof of a change, but worth another count.

## Sources

Studied for the styles: Jaxon Smith-Njigba (smooth), Justin Jefferson (dancer), Davante Adams (sudden). Read as articles, no video. None of them is in the game.

- Same look on every route: [Giants defenders](https://sports.yahoo.com/nfl/articles/why-giants-think-might-found-153425864.html), [an old teammate](https://www.si.com/nfl/seahawks/seahawks-news/ex-seahawks-receiver-explains-what-makes-jaxon-smith-njigba-special-01k8m45yr8rx)
- Shoulder and head fakes: [what separates him](https://www.fantasypros.com/2020/03/justin-jefferson-is-a-separation-artist/), [film](https://sports.yahoo.com/packers-film-room-taking-closer-122559191.html)
- Releases: [the art of it](https://www.therams.com/news/feature-an-art-to-davante-adams-releases-at-line-tailors-to-opponents-extensive-film-study-body-control), [the hop and what comes after](https://www.theringer.com/2020/01/10/nfl/nfl-wide-receiver-releases-davante-adams-adam-thielen-allen-robinson)
- How it is taught: [route running](https://rileykolstefootball.com/2018/05/18/wr-play-the-art-of-route-running/), [press releases](https://blogs.usafootball.com/blog/7150/coaching-the-wide-receiver-the-press-release-part-2), [separation](https://blogs.usafootball.com/blog/7334/coaching-the-wide-receiver-separation-techniques)
- How often receivers get open: [33% against press, 62% without](https://pff.com/news/nfl-pff-route-concept-and-separation-study-which-receivers-and-routes-are-creating-the-most-separation-for-nfl-offenses)
- No source gave times or yards for single moves. Those are our own estimates.
