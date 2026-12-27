# Dives, break-ups, handoffs, audibles and play action

Three add-ons: `dives.mjs`, `runs.mjs` and `fake.mjs`. Turn one off with `DIVES=0`, `RUNS=0` or `FAKE=0` when starting `serve.mjs`.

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

## Play action (Player vs Computer)

- Press **G** or **Play fake** before the snap. The button turns dark while it is on. It is off again for the next play, and it stays on through an audible, motion or max protect. Not possible with an empty backfield.
- The quarterback holds the ball out, puts it in the back's belly, pulls it out at 0.70 s and is set again at 1.04 s. Before that he cannot throw. A tap or a pull during the fake waits for it. The back runs into the line as if he had it, then blocks (max protect) or slips out; he can catch from 1.5 s.
- Linebackers step up most, up to about 4 yards. Safeties near the line and flat defenders step up less, deep safeties a step or two. The man covering the back follows him. A linebacker already up at the line stays there instead of dropping. Blitzers keep coming. Then they turn and have to run back at their own speed.
- They believe it most on early downs and in short yardage, a bit more if you have run lately, and less against two deep safeties. Hardly at all with more than 6 to go on third or fourth down, or far behind late. Macdonald's defense steps up about a third less.
- If their front buys it you get a little more time. If not, or against a blitz, you get less.
- The play is worked out twice, with and without the fake. The odds, the best read, the trap man, the grade and the QBR use what the fake really opened. After the play one line says who bit.
- Faking much more often than you run makes them bite less and less. Faking up to a quarter of your plays more than you run costs nothing.
- With star players: your star back's fake draws about 15% more. A star linebacker bites about a third less. The second man on a star receiver does not bite at all.
- The computer fakes too: about 1 in 4 passes on early downs, less on second and long and third and short, never on third and long. Your defense follows the same rules: one deep safety or a blitz call steps up more, two deep less.

Measured with a test player, the same snaps with and without the fake, 7,600 pairs, before star players were added and before the rule about faking too often. Plain yards per throw. In brackets: long gains counted as 25 and an interception as minus 20.

| | Rookie | Pro | Macdonald |
| --- | --- | --- | --- |
| First and second down, up to 10 to go, no blitz | +2.0 (+1.2) | +2.6 (+1.6) | +3.5 (+2.5) |
| Same, against a blitz | +1.1 (-0.6) | +0.6 (-0.8) | -0.3 (-1.7) |
| All of these downs | +1.6 (+0.4) | +1.6 (+0.4) | +2.4 (+1.2) |
| Third and fourth down, 7 or more to go | +0.1 (-0.2) | -1.2 (-0.8) | -2.3 (-2.1) |

Against a blitz he is sacked on 9 to 25 of 100 throws with the fake, and on almost none without it. The odd long gain is why plain yards there still look fine on the easier levels.

Points a drive with stars on both sides, 98 to 458 drives each, so differences under about 0.4 are mostly noise:

| | Never fake | Sometimes | On every pass |
| --- | --- | --- | --- |
| Rookie | 5.51 | 5.64 | 5.38 |
| Pro | 4.43 | 4.54 | 4.32 |
| Macdonald | 3.36 | 3.52 | 3.17 |

All numbers are at the top of `fake.mjs`. The poses are in `bodies.mjs`.

Where it comes from:

- Teams gained 1.39 yards more per throw with play action from 2005 to 2018, no matter how often they used it, and linebackers bit as hard the 11th time as the first: [FiveThirtyEight](https://fivethirtyeight.com/features/can-nfl-coaches-overuse-play-action-they-havent-yet) (read as a summary). So faking mostly works here even without running. Our own choice: faking far more often than you run makes it weaker, so always faking is not the best plan.
- How well a team runs barely matters: [PFF](https://www.pff.com/news/fantasy-football-metrics-that-matter-quarterbacks-on-play-action) (read as a summary).
- How far a man bites depends most on his job and where he stands, then on down and distance: [PFF paper for the MIT Sloan conference](https://global-uploads.webflow.com/5f1af76ed86d6771ad48324b/62277108aa6418d7ad034bb3_Using%20Tracking%20and%20Charting%20Data%20to%20Better%20Evaluate%20NFL%20Players_A%20Review%202.pdf).
- Linebackers also go sideways with the back: [Lateral bite distance](https://josephferraiola.substack.com/p/lateral-bite-distance-the-second).
- Early downs are the time for it: [Sharp Football](https://www.sharpfootballanalysis.com/analysis/the-best-time-to-utilize-play-action). It is strongest on second and 1: [play-by-play study](https://gist.github.com/ChiBearsStats/dac3266037797032a23f38fd9d64d6a8).
- The fake has to look like the run, and he has to get out of it quickly: [coaching notes](https://www.viqtorysports.com/?p=34585). Linebackers are taught to turn and get depth once they see pass: [LB Chalk Talk](https://lbchalktalk.substack.com/p/defending-play-action).
- Our own choice: hardly any bite on third and long, the exact times, and how much time a blitz takes away. No numbers for these were found.
