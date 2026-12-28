# Pixel graphics for the daily game

Retro Bowl's animations were studied, then redrawn from scratch for QB Dimes' behind-the-quarterback view.
**No Retro Bowl art or code is used here.** Its art belongs to New Star Games.

## What Retro Bowl does

Measured from the official web version (Poki, December 2026). It is a GameMaker game drawn at 480 x 270 and scaled up.

| Animation | Frames | Speed (frames/s) | When |
|---|---|---|---|
| Run | 6 | 8, slower when the player moves slower | moving |
| Stand / crouch | 1 each | still | before the snap |
| Aim | 1 (7 ball designs) | still | arm back, only on a long pull |
| Throw | 1 | held about 1 s | ball leaves the hand |
| Jump catch | 5 | 8 | ball arrives |
| Dive | 3 | 8 | diving tackle |
| Fall | 2 | 3 | tackled |
| Block | 2 | 4 | linemen |
| First-down signal | 6 | 4 | after a first down |

- Players are about 17 pixels tall and drawn **from the side only**, flipped left or right.
- The art uses placeholder colours, swapped for team colours while drawing.

## What we did differently

- Players are small jointed figures that can be posed and turned to 16 directions, so they move like real players: see [BODIES.md](BODIES.md).
- Farther players are smaller, but art pixels always cover whole screen pixels, so they stay crisp.
- Dives and break-ups in different styles: see [PLAYS.md](PLAYS.md).
- The field, crowd and ball are pixelated to match.
- A thrown ball flies as a spiral: its nose follows the flight, the laces roll across and round the back, about 5.5 turns a second (7 for a bullet; real ones are nearer 10, which would only flicker). Knocked down, it tumbles.

## Files

- `bodies.mjs`: the players: every pose, and who does what when.
- `carry.mjs`: what the man with the ball does to get past people, and what it does to them.
- `hits.mjs`: tackles, finished blocks, the over the shoulder catch and life after the play.
- `sprites.mjs`: sizes, letters and the ball.
- `retro.mjs`: adds them to the game. Settings are at the top (player size, field pixel size, hidden modes).

Only drawing changes. Plays, timing and scoring are the same.
Primetime, 1v1 and Keys are hidden from the menus, not deleted. Set `hideOthers: false` to bring them back.
