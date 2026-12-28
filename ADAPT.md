# The defense answers what you call

Only in Player vs Computer, only when you have the ball. Code and all numbers: `adapt.mjs` (pasted in by `versus.mjs`).

## What it remembers

`v.ad` on the saved game holds one number: how far you lean toward runs (above 0) or throws (below 0).

- Each call moves it by the surprise only: what you called against how often that spot is a run anyway. A run on third and 1, or late with a lead, moves it very little.
- Old calls fade. A call counts half after 10 plays on Rookie, 7 on Pro, 5 on All-Pro, 4 on Macdonald. A call that goes the other way counts more, so mixing brings them back fast.
- It has two steps each way, and moves one step at a time. An old save has no `v.ad`, which means normal.

Plays until they react when you do only one thing, and until they are normal after you switch:

| | runs: step 1 / 2 | back to normal | throws: step 1 / 2 | back to normal |
|---|---|---|---|---|
| Rookie | 8 / 14 | 6 | 11 / 16 | 3 |
| Pro | 6 / 10 | 4 | 8 / 12 | 2 |
| All-Pro | 4 / 7 | 4 | 6 / 8 | 2 |
| Macdonald | 3 / 6 | 2 | 4 / 7 | 1 |

## What they do

- **You run a lot.** Step 1: linebackers and a safety come up, corners closer. Step 2: a big lineman comes on for the nickel back and stands at the end of the line on the tight end's side. They get off blocks sooner. Behind them: one deep man, slower to react to a throw, more bite on a fake.
- **You throw a lot.** One of three answers, picked by luck when it starts and again on a new drive. If the last three throws gained 34 yards or more they change it.
  - *Sit back:* two deep, everybody deeper, fewer blitzes, a safety for a linebacker. Middle and deep routes are tighter, deep most of all, and the rush comes harder. The shortest routes are hardly touched. Runs are easy.
  - *Send more men:* five or more about two snaps out of three, less time. Long routes do not have the time. Corners are off, so quick throws are open, and runs that get past the line go far.
  - *Sit on short throws:* only against somebody who throws nearly everything short. Corners tight, deep is easier.
- Not every snap shows it, and the spot comes first: nobody loads up on third and long or sits back on third and 1.
- **Disguise** (`lie`): on 5% of snaps at Pro, 12% at All-Pro and 25% on Macdonald the safeties show one thing and do the other. The number of big men is always true.

A play is still only dealt if it has an answer in time, the same check as before.

## What you see

Men stand closer or deeper. The new man runs in from the sideline; a snap pressed meanwhile waits for him and he hurries. A small quiet note says it when the men on the field change, and only then: "Extra lineman in", "Extra defensive back in", "Back to their usual men". It stands where the coverage note stands, fades after 3.6 seconds and gives the place back, and the labels do not move. It never says what they are up to: you see that from where they stand. `says: "all"` in `adapt.mjs` turns on lines for that too ("They are loading up for the run", "They are sending more men"). After the play one line, only when it mattered.

The big lineman only comes on without a blitz. So when they are loaded up and he runs off again, watch for a blitz.

`sn.ad` on the snap says what they do: `m` run, back, blitz or short; `s` step 1 or 2; `big`, `db`, `lie`. Without it every part of the game does what it did before, which is why the Daily five and the tutorial are the same.

The odds panel, the suggested run, the best read and the grades are worked out from the same men, so they agree.

## Measured

About 53,000 single plays on both bundles (every snap played once with each kind of call), then thousands of drives dealt from those plays with the real memory code. The games' own drives are played by a simulated passer with ordinary aim. Compare habits with each other; the absolute level is good to about .6.

Points a drive:

| | Pro | All-Pro | Macdonald |
|---|---|---|---|
| 28% runs, whatever they show | 3.8 | 3.0 | 2.7 |
| takes what they give | 4.0 | 3.2 | 2.9 |
| throws until they expect it, then runs until they stop | 4.2 | 3.4 | 3.1 |
| run, pass, run, pass | 3.3 | 2.6 | 2.4 |
| only throws | 2.5 | 2.2 | 1.7 |
| only throws deep | 1.8 | 1.4 | 1.3 |
| only quick throws | 2.0 | 1.4 | 1.7 |
| only checkdowns | 1.2 | 1.0 | 1.0 |
| only runs | .4 | .2 | .1 |
| runs until they load up, then throws until they stop | 2.7 | 2.5 | 2.3 |

The memory does not stop checkdowns by itself. The older rule for repeated checkdowns (`v.chk`, movement.mjs) does.

Whole drives in the game itself, before the last tuning (about 125 to 150 each, give or take .5): ordinary 3.9 / 3.7 / 3.0, only throwing 2.6 / 2.6 / 1.6. On Rookie the answers are mild on purpose, so throwing every time still works there (4.7 against 4.5).

Yards a play against the second step of each answer, a pick counted as 25 yards lost (Pro / All-Pro / Macdonald, most give or take 1 to 2, deep throws up to 3.7):

| | normal | loaded for the run | sitting back | sending more |
|---|---|---|---|---|
| runs | 4.7 / 4.2 / 3.6 | 2.3 / 1.4 / 1.5 | 7.4 / 6.7 / 7.8 | 6.6 / 5.1 / 5.4 |
| ordinary throws | 6.6 / 6.3 / 7.4 | 9.5 / 7.1 / 8.7 | 5.0 / 5.5 / 4.8 | 5.8 / 4.5 / 3.2 |
| quick throws | 4.7 / 5.8 / 4.7 | 7.8 / 7.6 / 5.5 | 4.4 / 3.1 / 4.5 | 6.8 / 5.2 / 6.7 |
| deep throws | 6.8 / 5.1 / 4.8 | 8.9 / 8.8 / 12.5 | 5.9 / 5.5 / 5.0 | .0 / -.4 / -1.0 |

When five or more really come in that last column, a deep throw ends in a sack about four times out of five. The quick one is sacked 3 to 7 times in a hundred and caught 66 to 78.
