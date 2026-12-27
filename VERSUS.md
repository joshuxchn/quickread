# Player vs Computer, weather switch and the Macdonald defense

Added on top of the local copy by `versus.mjs` (patches), `versus-game.mjs` (the game) and `macdonald.mjs` (the defense).

## The game
- You throw on your drives. When the computer has the ball you call the defense (two deep, one deep, man, blitz) and watch, or skip the drive.
- **Offense only:** pick it under "You play" on the start card, or press "Always skip defense" when the computer has the ball. Its drives are then decided for you in one step, and you get the ball back. "Play defense again" brings it back.
- Four quarters of 2 or 4 minutes, field goals, punts, going for it on fourth down, overtime. Touchdowns count 7. You can hand off or change the play at the line, see [PLAYS.md](PLAYS.md). There are no timeouts.
- Runs after the catch are shorter than in the daily five, and plays are a mix of short, medium and long. Otherwise scores reach 60 to 70.
- Each team has two star players, or none if you choose "No stars". See [STARS.md](STARS.md).
- The game is saved between plays, in its own storage. The daily five and its scores are not touched.
- Leaving after a throw has been decided still costs you the play. It counts as a miss, sack or interception, never as a gain.

| Level | What changes |
|---|---|
| Rookie | More time, bigger windows, few tricks |
| Pro | Same as the daily game |
| All-Pro | Less time, smaller windows, more disguise |
| Mike Macdonald | His 16 calls below, plus corner blitzes and more from `fronts.mjs` (FRONTS.md) |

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

After the new pass book, the blitzes and the defenders' eyes came together, Macdonald and All-Pro had become much harder than any one of them made them (1.1 to 1.6 points a drive for Macdonald). Both were eased: slower reactions (`level` in `movement.mjs` and `eyes.mjs`) and a bit more time and longer openings (`xt` and `hk` in `versus-game.mjs`). Points a drive for a simulated player who mixes runs and passes: Pro 2.9 (197 drives), All-Pro 2.0 (146), Macdonald 1.8 (197). Before the parts were joined: Pro 3.2 to 3.8, All-Pro 2.2 to 2.4, Macdonald 2.2 to 2.4. Give or take 0.3.

Counted again with a fresh simulator, which waits for the signs of a fake and makes the computer's motion. Ordinary player (60% right man, about 28% runs, throws mostly on time), points a drive: Rookie 5.2 (246 drives), Pro 3.9 (251), All-Pro 3.6 (330), Macdonald 2.8 (183). All-Pro had come out as hard as Macdonald (2.9), so its secondary got a little easier (`skill.allpro` and `level` in `movement.mjs`). The computer against random calls: 1.7, 2.3, 3.1 and 3.8 (about 155 drives each). One standard error is about 0.2 to 0.3. The simulated player is on time, so he is sacked only about 3% of the time; a slower player is sacked more.

## The buttons before the snap

- Six: Motion, Run, Play fake, Audible, Max protect, Snap. One row, or three over three on small screens.
- Max protect (P) is one button. Dark means it is on, and a second press takes it off. In the other modes the site's own two buttons stay.
- After an audible, a fake or Max protect everybody walks to his new spot, half a second for most. A snap, a run or motion pressed meanwhile waits until they are there.
- On phones Next snap comes first after a play and the words are below it.
- How to play has a part about these buttons. It is open during a game.
