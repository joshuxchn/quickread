# Star players

Player vs Computer only. The code is `stars.mjs`. The picks, the card and the final screen are in `versus-game.mjs`. `STARS=0 node serve.mjs` turns the whole thing off.

- Each team has two stars: one on offense, one on defense. You pick yours on the start screen. The computer's two are drawn again for every game and shown there too.
- "No stars" means neither team has any. A game saved before there were stars goes on without them.
- All names are made up. The first name in each list is yours, the computer uses the other two.

## Numbers

The table is at the top of `stars.mjs`: 0 to 99, with one row for ordinary players. A star's number minus the ordinary one is what counts. It goes into the rules that were already there:

- speed: how fast he runs (a receiver with the ball in the air, a back, a defender chasing).
- hands: easy catches, contested catches, reach. For a defender, picks.
- skill: how open a receiver gets, or how tight a defender covers.
- power: contested catches, broken tackles, tackles, how fast a rusher gets off his block.
- accuracy and release (quarterback): less off target on the run, a throw up to a yard better than you aimed, a shorter wind-up.

The best read, the trap, the odds and the marks are worked out with the stars in the play, so a covered star can be the right throw.

## What the defense does

- A star corner lines up over the star receiver part of the time (`follow`, by level; always for Mike Macdonald). Otherwise he keeps his side.
- The star receiver gets a second man part of the time (`double`), more often the more you throw to him. That man leans his way before the snap and stays with him. Everybody else has a little more room.
- A star back is keyed on instead: the run read counts more against him.

## Where he lines up

A receiver plays the outside or slot spot whose route suits him best (`spots`), never the tight end's. The tag carries his name.

## Trying it

In the console, `$vsgame.v.stars` shows the four stars and what they have done.
