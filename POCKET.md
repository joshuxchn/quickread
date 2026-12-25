# Moving in the pocket

Hold **W A S D** (or the arrow keys) after the snap. Works with every way of throwing. Keyboard only, so not on a phone.

- **Stand still** and nothing changes: the rush arrives when it always did.
- **Move** and the rush has to chase you. A sack now needs them to reach you, so moving away buys time and running into them costs it. They get faster every moment after the pocket breaks, so you cannot run forever.
- You cannot run past the line of scrimmage or through your own blockers.
- A sack costs the yards from where you were caught (Player vs Computer).

## Throwing on the run

| | Feet set | Full run |
|---|---|---|
| Longest throw | 54 yards | 40 yards |
| Where it lands | where you aimed | up to 2.8 yards off on a 20-yard throw, more on longer ones |
| Aim line | full | shorter |

Throwing back across your body is up to 60% less accurate. The penalty fades over about a third of a second once you stop.

## The hitch

With his feet set, any throw past 22 yards ends with a hitch: a small hop, then a step into the throw. It takes 0.16 to 0.34 seconds, longer for deeper throws, so let go a touch earlier. On the run there is no hitch: the ball leaves at once, but weaker.

Code: `pocket.mjs`, numbers at the top. The hitch length is in `dragthrow.mjs` (`hop`). Start with `POCKET=0` to switch moving off.
