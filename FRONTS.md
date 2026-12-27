# Blitzes, line stunts and looks (Player vs Computer)

`fronts.mjs`, loaded by `versus.mjs`. All calls and weights are at the top of the file. Both teams' defenses use it. The daily, 1v1 and the tutorial do not.

## Blitzes
- **Corner blitz** (new): the outside corner leaves his man (Pro and up), or the nickel leaves the slot (all levels). He sneaks in a step or two before the snap and comes late around the edge. A safety covers for him from far away, so the man he left is the quick answer.
- **Linebacker blitz**: gets there about 10% faster than before (6% on Rookie). A safety or a nickel is still a touch faster. An outside corner has farther to run.
- **Size**: four (sometimes with a nickel or corner in place of an end), five, six or seven. Two extra men and all-out blitzes come more on third down, near the goal line and when protecting a late lead; less on first down and when far behind. Rookie sees six less often, and never an outside corner.
- After a sack the game says how many came and whether anyone was deep.
- Your own Blitz button follows the same rules.

## Line stunts
Who gets loose and who stays blocked is settled in `pocket.mjs`, see POCKET.md. This file only says which way they go.

Two linemen cross (tackle-end, end-tackle, tackle-tackle), an end loops all the way inside, or the whole line slants.
Rates per snap: 13% on Rookie, 27% on Pro, 31% on All-Pro, 35% against Macdonald, more on third and long.
Mostly the blockers pass it off, and the rush is a little later than a plain one. About one in four gets a man free (less on Rookie or with extra blockers), and he arrives about 15% sooner.
`d.gap` on each rusher is the gap he takes, in yards from the ball (left is minus). On a pass, the end next to an edge blitzer goes inside him (`P.fr.in`); on a run only a slant moves the line. A slant into the run gets off blocks early, one away from it is easy to wall off: 4.2 and 6.9 yards a run at Pro, 5.3 without one.

## Paths
Edge blitzers try about 45 ways around the tackle and take the tightest one that keeps clear of receivers, the running back, the blockers and their own linemen. Linemen never cover more than about 5.6 yards a second on average between two points. If only one man blitzes he keeps going, and the running back is open.

## Looks before the snap
Linebackers over the center, extra man on one side, one corner up, line shifted, ends wide, five on the line, no safety deep. Some are honest, some are not. The label only says what you see, never what is coming.

## What is real
- League: five or more rushers on [26.8% of dropbacks in 2024, six or more on 6.6%](https://ftnfantasy.com/?p=157159). No safety deep: [3.7%](https://fftoday.com/articles/orth/25_cover_beaters.html). The game blitzes more, as it did before.
- Stunts: tackle-end 13%, end-tackle 6%, tackle-tackle 6% of [plays](https://www.sportsinfosolutions.com/?p=10090). On third down they raise pressure from [35.8% to 41.8%](https://www.pff.com/news/pro-defensive-stunts-why-and-who-used-them-best-in-2017).
- Pressure takes [about 2.9 s on average, under 2.5 s is quick](https://www.nfl.com/news/next-gen-stats-introduction-to-pressure-probability).
- Seattle's star nickel had [3 sacks and 10 pressures on about 30 rushes as a rookie](https://www.si.com/nfl/seahawks/news/seattle-seahawks-devon-witherspoon-rookie-of-the-year-candidate-analysis), mostly from the slot. In 2025 [five Seattle defensive backs had a sack](https://www.seahawks.com/news/seahawks-defense-displaying-pretty-rare-ability-to-pressure-quarterbacks-with-multiple-players).
- Behind a nickel blitz a safety comes down, behind a corner blitz one rolls over the top: [zone blitz basics](https://bleacherreport.com/articles/2102559-nfl-101-breaking-down-the-basics-of-the-zone-blitz).

Not found, so my own numbers: arrival time by position, how often a line passes a stunt off, and how often Seattle blitzes its corners.

The tables below were measured before this was joined with the new play book.

## Measured (simulated snaps, one in three a third down)
| | before | now |
|---|---|---|
| Pro: men rushing 4 / 5 / 6 / 7 | 39 / 19 / 36 / 7% | 63 / 26 / 8 / 3% |
| Pro: linebacker, nickel, safety, corner arrive | 3.14, 3.05, 3.13 s, never | 2.82, 2.75, 2.81, 2.81 s |
| Macdonald: blitz rate, corner or nickel in all | 32%, nickel only | 29%, an outside corner on 8% of snaps |
| Pro sacks, right read two times in three | 5.0% of 1248 | 4.7% of 664 |
| Macdonald sacks, same | 6.4% of 816 | 7.1% of 396 |

Before, a spare linebacker rushed by mistake in some man coverages, which is why six came so often. He covers now.

Checked again after the paths and the play search were changed: Pro sacks 5.7% of 1247 (5.3% of 1668 before all this), yards a throw 14.6 (15.0). Macdonald sacks 7.5% of 1004 (8.4% of 391), yards a throw 11.8 (11.4). Rookie sacks 1.0% of 1333 (0.3%). Perfect passer, points a drive: Rookie 6.41 (6.58), Pro 5.39 (6.00), Macdonald 4.53 (4.97). Your Blitz call: Pro 2.02 (2.31), Macdonald 2.81 (3.65). Handoffs: Pro 4.7 yards (4.3), Macdonald 4.4 (5.1). Fewer men rush than before, so blocks on a run hold 13% shorter (`__blRunLv`).
