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
  - *Sit back:* two deep, everybody deeper, fewer blitzes, a safety for a linebacker. Deep and middle are tight. Runs are easy.
  - *Send more men:* five or more about two snaps out of three, less time. Long routes do not have the time. Corners are off, so quick throws are open, and runs that get past the line go far.
  - *Sit on short throws:* only against somebody who throws nearly everything short. Corners tight, deep is easier.
- Not every snap shows it, and the spot comes first: nobody loads up on third and long or sits back on third and 1.
- **Disguise** (`lie`): on 5% of snaps at Pro, 12% at All-Pro and 25% on Macdonald the safeties show one thing and do the other. The number of big men is always true.

A play is still only dealt if it has an answer in time, the same check as before.

## What you see

Men stand closer or deeper. The new man runs in from the sideline; a snap pressed meanwhile waits for him and he hurries. One short line, once per change, in the usual message place. After the play one line, only when it mattered.

`sn.ad` on the snap says what they do: `m` run, back, blitz or short; `s` step 1 or 2; `big`, `db`, `lie`. Without it every part of the game does what it did before, which is why the Daily five and the tutorial are the same.

The odds panel, the suggested run, the best read and the grades are worked out from the same men, so they agree.

