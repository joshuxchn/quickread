# Star players

Player vs Computer only. The code is `stars.mjs`. The picks, the card and the final screen are in `versus-game.mjs`. `STARS=0 node serve.mjs` turns the whole thing off.

- Each team has two stars: one on offense, one on defense. You pick yours on the start screen. The computer's two are drawn again for every game and shown there too.
- "No stars" means neither team has any. A game saved before there were stars goes on without them.
- Mike Macdonald: when you have the ball all eleven on his defense are stars, see below. On his own drives he has one star on offense like everybody else.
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
- The star receiver gets a second man part of the time (`double`), more often the more you throw to him, on a blitz too when somebody is left to do it. That man leans his way before the snap and stays with him, and with two men there he no longer wins the ball or reaches farther than others. Throw to him every time and he nearly always has two on him. Everybody else has a little more room.
- A star back is keyed on instead: the run read counts more against him.
- Runs use the star who has the ball: a star back, a star receiver on a jet sweep or end around, a star quarterback on a draw, a sneak or a scramble. He is faster and harder to bring down, and the yards go on his line. A deep threat gets those sweeps a bit more often.
- Star defenders get off run blocks sooner, tackle better, swat more when they dive, and are faster with a pick in their hands.
- Play fakes: linebackers bite a bit more on a star back, and a star linebacker bites less (PLAYS.md).

## All eleven (Mike Macdonald)

`all` in the table at the top of `stars.mjs`.

- The star on the card leads them. The rules above (who follows, who doubles, who leans, the name tag) stay his or the scheme's. The others only play their own job better.
- A man's numbers come from his job on this snap (`__asJob`): corner, nickel or extra back, safety, linebacker, edge rusher, inside lineman. So a man who comes on for somebody else is a star too. Each is up to two points above or below that row.
- Names are drawn once a game (`v.stars.all`) and stay with the spot. When the leader lines up in another man's spot, they trade.
- `share` is how much of a lone star's edge each of them gets, `lead` the same for the leader. Eleven at full strength would be hopeless. These two and `open` and `rush` are the numbers to change if the level is too hard or too easy.
- Every man who rushes takes a little time away from the passer, so a blitz takes more.
- The odds after a play have their own row, `macAll` in `grades.mjs`.
- All of them wear the gold star. Only the leader has a name tag. The words after a play name the man who made it.
- "No stars" takes them off this level too.

## Where he lines up

A receiver plays the outside or slot spot whose route suits him best (`spots`), never the tight end's. The tag carries his name.

The defensive star has a name tag above his head before the snap. In a crowd it moves to a free spot and a line leads down to him. After the snap, and in the replay, every star wears a gold star on his helmet. It stays with him in a crowd and never lies on somebody else.

A star receiver also has the widest choice of moves on his routes, and a star corner falls for few of them (ROUTES.md).

## Skipping a drive

Your defensive star counts there too: more sacks, picks, or fewer catches, and it goes on his line at the end.

## Trying it

In the console, `$vsgame.v.stars` shows the four stars and what they have done.
