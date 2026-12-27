# Moving in the pocket

Hold **W A S D** (or the arrow keys) after the snap. Works with every way of throwing. Keyboard only, so not on a phone.

- **Stand still** and nothing changes: the rush arrives when it always did.
- **Move** and the rush has to chase you. A sack now needs them to reach you, so moving away buys time and running into them costs it. They get faster every moment after the pocket breaks, so you cannot run forever.
- You cannot run past the line of scrimmage or through your own blockers.
- A sack costs the yards from where you were caught (Player vs Computer).

## Throwing on the run

| | Feet set | Running right | Running left, or throwing back across his body |
|---|---|---|---|
| Longest pull kept | all | about three quarters | about two thirds |
| Best man caught (near-perfect aim, Pro) | 88% | 60% to 72% | 30% to 47% |

He is right-handed. Running left puts every throw partly across his body. Running left and throwing back right is the worst of all. The aim line shrinks to show it. The penalty fades over just under half a second once you stop, so set your feet first.

## The hitch

With his feet set, any throw past 14 yards ends with a hitch: a dip, a hop with both feet, then a long step into the throw. It takes 0.2 to 0.36 seconds, longer for deeper throws, so let go a touch earlier. On the run there is no hitch. His feet settle first, up to 0.16 seconds at full speed, and then the ball goes, weaker: with a small hop when he runs right, across his body when he runs left.

Code: `pocket.mjs`, numbers at the top. The hitch length is in `dragthrow.mjs` (`hop`), how far he steps in `hitch.mjs` (`step`). Start with `POCKET=0` to switch moving off.
