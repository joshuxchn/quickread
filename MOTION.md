# Motion

Press Motion before the snap. Some of your men move, and what the defense does about it tells you man or zone.

Press it as often as you like. Each press gives something else that fits your play and where your men stand. Which one is decided by the snap itself, so the same snap always gives the same motions.

| Motion (Player vs Computer) | What happens |
| --- | --- |
| Jet | One man runs flat across at full speed and stays there |
| Orbit | He goes around behind the quarterback, to the other side or back again |
| Across and back | He runs in, waits a moment and goes back to his spot. Next time it is another man |
| In tight | An outside receiver comes in close to the line |
| Two over | Two men cross together, so three are on the other side |
| Swap | The slot and the tight end trade sides, one behind the other |
| Tight end trade | The tight end goes to the other side, and the men on the line adjust |
| Trade places | The outside man and the slot switch spots |
| Over and tight | The slot crosses while the outside man comes in |
| Bunch | Three men pull together |
| Back out | The running back lines up wide or in the slot. Sometimes the slot crosses at the same time |
| Back in | He comes back next to you |

### Men who come to block

With a run called, Motion brings a blocker instead. His tag says "Blocks" and the drawing shows where.

| Motion | What he does |
| --- | --- |
| Over | The tight end crosses to the side of the run and blocks there |
| Lead | The tight end steps back beside the quarterback and goes through the hole first (zone runs and toss) |
| Wing | A slot or outside man comes in tight on that side |
| Crack | The outside man comes in and blocks the end or linebacker inward (outside zone and toss) |
| Cut off | A man comes in tight on the other side and stops them from chasing (runs inside) |

- He really blocks, but he brings company: in man coverage his defender comes along, and the linebackers lean that way.
- In a pass, a slot can come in tight and stay to protect. That buys a little time and costs a receiver.
- The run stays the same. A motion that would change it is not offered.

- **They stay where they end up** and run their routes from there, turned around if they changed sides. The best receiver, the openings, the trap, the clock and the grades are worked out again. The defense keeps its call. If the play would not work from there, a different motion is used.
- **Back out:** nobody helps the five linemen, so there is a little less time. You cannot hand off or use Max protect. Back in gives both back.
- **The rules:** several men may move together, but then everybody stands still for a full second before the snap. That counts for small steps too, like a man stepping up to the line. Each side always has one man on the line.
- **Nobody bumps into anybody:** every path is checked first. Men who cross pass in front of or behind each other, and around the quarterback.
- **Snap while he runs:** in Player vs Computer, Snap pressed while one man is still moving snaps the ball at once and he keeps going. With a run called you get that run. See below.
- **Too early?** If the rules do not allow it yet, the ball goes at the first moment they do, and a few words say why. Flip, Play fake, Audible or Max protect pressed while they move wait until everybody is set. Switching between pass and run works right away.
- **Audibles** keep the new spots if they fit the new play. If not, everybody lines up the normal way, the running back too.
- **The computer** sends somebody on about half of its passes and then reads the defense from the new spots.
- The daily five keeps the old motion: one man across and back.

| What you see | What it means |
| --- | --- |
| Defenders run along, yellow lines, "Follows him" | Man coverage |
| A linebacker walks out with your running back | Man coverage |
| Defenders slide a step, blue rings, "Stays put" | Zone coverage |
| The man over him creeps up, red line, "Blitzing" | He is rushing. The message still tells you man or zone |

A short message says what it means and what to throw. The coverage odds drop everything you just ruled out. The signs always match the defense's real call; motion never lies. A disguised defense still hides *which* man or zone coverage it is.

## Snap while one man is moving

2026 NFL rulebook (static.www.nfl.com, linked from operations.nfl.com), Rule 7, Section 4:

- **Article 8:** one man who lines up in the backfield may be moving at the snap, sideways or backward, never toward the line. Everybody else stands still. A man who starts on the line has to stop first.
- **Article 7:** after two or more men move at the same time, all eleven stand still together for a full second before the snap or before the next man goes.

The game never lets you break these. When you may snap:

| Motion | Snap while he runs? |
| --- | --- |
| Jet | Yes, until he turns up to the line at the end |
| Across and back | Yes, but not in the last steps up to his old spot |
| Orbit | Yes, until he is behind the quarterback. After that he comes forward |
| In tight | Only if he starts off the line. Most of the time he is on it |
| Back out, back in | Yes, while he runs sideways |
| Over and tight; back out, slot over | One after the other: yes while the first one runs (the next man then stays where he is), and again from a second after he stops. If their ways cross, they go together and you wait |
| Two over, swap, trade, trade places, bunch | No, those are shifts. Wait until they are set |

- **After the snap** he keeps his speed, turns upfield outside the linemen and runs his route from there. If that takes too long he swings out for a short pass. His timing, the best receiver, the lines and the grades all follow the way he really runs.
- **Runs:** he blocks at the corner. Pick the jet sweep and he takes the ball on the way. If the game only suggested a jet sweep and he cannot take it from there, you get the next best run. While the back himself is coming back in, a run waits until he is there. A jet sweep always goes to a man off the line, because a man on the line may not run at the snap.
- **Screens for him** work too, but they take a little longer when he comes from the other side.
- **Man coverage:** his man has to chase him and is sometimes stuck behind others. **Zone:** they pass him on, so he gains little.
- **The price:** you see less of the defense before the ball is snapped.
- **The computer** does it too: rookie 12%, pro 25%, all-pro 40%, the hardest level 55% of the plays on which one of its men is running, passes and runs.

Code: `msnap.mjs`, settings at the top. The play keeps it as `sn.mo.ms`.

Code: `motion.mjs`. The new line-up is `sn.mo` on the snap, and `__moList` holds the list above. Start with `MOTION=0` for the site's own motion.
