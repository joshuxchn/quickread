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

- **They stay where they end up** and run their routes from there, turned around if they changed sides. The best receiver, the openings, the trap, the clock and the grades are worked out again. The defense keeps its call. If the play would not work from there, a different motion is used.
- **Back out:** nobody helps the five linemen, so there is a little less time. You cannot hand off or use Max protect. Back in gives both back.
- **The rules:** several men may move together, but then everybody stands still for a full second before the snap. That counts for small steps too, like a man stepping up to the line. Each side always has one man on the line.
- **Nobody bumps into anybody:** every path is checked first. Men who cross pass in front of or behind each other, and around the quarterback.
- **Too early?** Snap, Run, Play fake, Audible or Max protect pressed while they move happens as soon as they are set.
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

Code: `motion.mjs`. The new line-up is `sn.mo` on the snap, and `__moList` holds the list above. Start with `MOTION=0` for the site's own motion.
