# Player vs Computer, weather switch and the Macdonald defense

Added on top of the local copy by `versus.mjs` (patches), `versus-game.mjs` (the game) and `macdonald.mjs` (the defense).

## The game
- You throw on your drives. When the computer has the ball you call the defense (two deep, one deep, man, blitz) and watch, or skip the drive.
- **Offense only:** pick it under "You play" on the start card, or press "Always skip defense" when the computer has the ball. Its drives are then decided for you in one step, and you get the ball back. "Play defense again" brings it back.
- Four quarters of 2 or 4 minutes, field goals, punts, going for it on fourth down, overtime. Touchdowns count 7. You can call a run, change the play or flip it at the line, see [PLAYS.md](PLAYS.md). There are no timeouts.
- Runs after the catch are shorter than in the daily five, and plays are a mix of short, medium and long. Otherwise scores reach 60 to 70.
- Each team has two star players, or none if you choose "No stars". On the Mike Macdonald level his whole defense is stars. See [STARS.md](STARS.md).
- The game is saved between plays, in its own storage. The daily five and its scores are not touched.
- Leaving after a throw has been decided still costs you the play. It counts as a miss, sack or interception, never as a gain.

| Level | What changes |
|---|---|
| Rookie | More time, bigger windows, few tricks |
| Pro | Same as the daily game |
| All-Pro | Less time, smaller windows, more disguise |
| Mike Macdonald | All eleven defenders are stars (STARS.md), his 16 calls below, plus corner blitzes and more from `fronts.mjs` (FRONTS.md) |

**Speed** (start card, remembered, also counts for the daily games): Normal is 10% slower than Pro, the speed the game had before. Everything on the field slows down together, so distances, windows and results for the same throw stay the same; you just have more real time. Menus and the two-player modes are not slowed.

## The wind-up in the plays (`hitch.mjs`)
- Each receiver's wind-up is worked out when the play is drawn, and added to how long he stays open, the pocket clock and the full-marks window.
- "Perfect 200" and the teach tape say when to start the throw. A white tick on the sack clock marks the last moment to start. It appears once you have picked a man.
- Zone defenders near the target react to the wind-up: after 0.15s in the daily game, sooner for Macdonald.
- In Player vs Computer, a longer wind-up also counts against a receiver when the best read is picked, and slow routes against a blitz are ruled out with the wind-up included.
- The daily plays keep the same best read (checked on all 300 prepared daily plays), and it can always be thrown in time.
- In 1v1 and the tutorial the wind-up stays off.

## Weather switch
Off removes snow, rain, snowbanks and fog, and the wind and rain that slow the ball. It covers every mode and is remembered. Santa hats and night lighting stay.

## Macdonald: what is real
Checked against the sources on 24 December 2026.

| Real tendency | In the game |
|---|---|
| Same two-safety look before nearly every snap ([78% in 2025](https://www.patriots.com/news/patriots-gameplan-three-keys-to-victory-vs-the-seahawks-in-super-bowl-lx)) | Nearly every call starts from it |
| [2026: zone 84%, man 16%, two-deep coverage 53%, blitz 24%](https://www.nfl.com/stats/ngs/trends/teams/seattle-seahawks) | Close: in the last simulated check (533 snaps, many third downs) man was 18%, two-deep coverage 52%, blitz 29% |
| [Cover 6 is his signature, 20 to 25% in 2025](https://www.matchquarters.com/p/mike-macdonald-cover-6-blueprint-drake-maye) | Most common family, about 22% of snaps |
| Blitzes more on third and long | Same |
| Three safeties on the field most of the time | The slot defender is a safety |
| True fake pressures are rare | About one snap in seven |

My own design, not Seattle's playbook: where each man stands and drops, exact timing, how much each situation changes the mix, and how he adjusts to your last eight throws.

No fake-blitz rate for Seattle was found, so that number is a guess.

His corners stand at the same depth in nearly every call, so the look before the snap rarely gives the coverage away. Corners up tight still means man.

In 8 simulated games per level, a player who makes the right read 60% of the time scored about 21 a game against Macdonald and 28 against Pro. That is a small sample.

### Balance, counted on the final version

Points a drive, about 240 to 380 drives each, one standard error about 0.2:

| | Rookie | Pro | All-Pro | Macdonald |
|---|---|---|---|---|
| Ordinary player (60% right man, 28% runs, mostly on time) | 4.8 | 3.8 | 3.5 | 3.1 |
| Computer against random calls | 1.2 | 2.4 | 3.2 | 4.4 |

- With all eleven defenders stars, counted later, the Macdonald level gives the ordinary player 2.5 points a drive (450 drives) and the one who always throws to the right man, on time, 3.7 (260 drives), 4.6 when he also aims well (115 drives). He is sacked on about 4% of his dropbacks. The Macdonald numbers in the table and just below are from before, with one star.
- Always the right man, on time: 6.4, 5.9, 5.1 and 4.2 (35 to 101 drives).
- One habit on every snap does worse than reading the field. Checkdown: Pro 1.8, Macdonald 1.2. Bubble screen: 2.4 and 1.1. The same after rolling out or only running.
- The simulated player is on time, so he is sacked only about 3% of the time. A slower player is sacked more.
- To make a level easier or harder: reactions (`level` in `movement.mjs` and `eyes.mjs`), the secondary (`skill` in `movement.mjs`), time and openings (`xt` and `hk` in `versus-game.mjs`).

## The buttons before the snap

- Six: Motion, Run, Play fake, Audible, Max protect, Snap. One row, or three over three on small screens.
- Max protect (P) is one button. Dark means it is on, and a second press takes it off. In the other modes the site's own two buttons stay.
- After an audible, a fake or Max protect everybody walks to his new spot, half a second for most. A snap, a run or motion pressed meanwhile waits until they are there.
- On phones Next snap comes first after a play and the words are below it.
- On a phone on its side the play list covers the buttons, so it has a Close at the bottom left.
- How to play has a part about these buttons. It is open during a game.
