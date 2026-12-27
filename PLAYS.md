# Dives, break-ups, handoffs and audibles

Two add-ons: `dives.mjs` and `runs.mjs`. Turn one off with `DIVES=0` or `RUNS=0` when starting `serve.mjs`.

## Catches and break-ups (everywhere)

The throw decides which one you see. The same throw always plays the same way, also in the replay.

| Receiver | When |
| --- | --- |
| Diving catch | the ball is ahead of him or to the side, and he has to stretch |
| Scoop | the ball is behind him or short |
| Toe tap | he catches it right at the sideline, or close to it when he has to stretch or is covered |
| One hand | some lobs |
| Dives and misses | the throw was too far or off target, but close |

A man who dives, scoops or taps his toes goes down where he caught it. That only happens with Retro Bowl style throws and in Player vs Computer. Tap throws in the daily give the same yards and points as before.

| Defender | When | The ball |
| --- | --- | --- |
| Swat | he is level with the receiver or in front of him | straight down |
| Diving tip | he is a step behind or underneath | pops up |
| Rip | he is right behind the receiver | drops at their feet |
| Hit | he comes from over the top | flies loose, and the receiver goes down |

## Handing off (Player vs Computer)

- Press **H** or the button. That snaps the ball and gives it to the running back.
- He picks his own lane. Steer him with **A** and **D**, the arrow keys, or by dragging left or right. Changing direction just before a tackle makes the tackler miss more often.
- The play is worked out step by step: linemen hold their men for a while, defenders need a moment to see it is a run, and tackles can be broken.
- Count the men up close. With enough blockers for all of them, a run gains about 5.5 yards on Pro. With one too few it gains almost nothing. Overall it is a little over 4.
- If you run nearly every play, the defense reacts sooner.
- Runs are not graded, and they get their own line in the statistics.
- Not possible with an empty backfield. The computer does not run.

All numbers are at the top of `runs.mjs`.

## Audibles (Player vs Computer)

Press **Q** or the button for up to four other plays with the same players on the field, and what each is best against. Pick one with **1** to **5** or a click. Each one shows a small drawing of its routes. The list sits between the field and the buttons (under the buttons on a phone) and the field makes room, so no player is covered. The dark one is the play you have; picking it closes the list. The defense keeps its call (it may flip it to match your formation), so what motion told you stays true. You can keep switching until the snap.
