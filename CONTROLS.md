# Drag n drop throwing

Pick **Drag n drop** in the "Throw" row before the snap, or on the Player vs Computer card.

| Do this | What happens |
|---|---|
| Press anywhere on the field and pull back | Snaps the ball and starts aiming |
| Let go | Throws, opposite the way you pulled. A longer pull goes farther |
| Right click while pulling | Bullet on or off (also **B**, or tap a second finger on a phone) |
| Pull toward the running back | Checkdown: the normal ball goes over the rush, right click makes it a bullet |
| Let go with a very short pull, or aimed backwards | No throw |

The play never pauses. White dots show the start of the ball's path. A yellow mark shows where it lands, but only after you let go.

# Tap a spot

The third choice in the same places. Tap or click the grass where the ball should land, and he throws it there. You lead the receiver yourself. Nobody is picked for you and the ball never bends to a man, also not a little on a phone.

| Do this | What happens |
|---|---|
| Tap or click the field before the snap | Snaps the ball, never a throw. A double click counts as one |
| Tap or click a place during the play | He winds up and throws it there |
| Right click, or **Bullet** first (also **B**) | Bullet. Back to normal on the next play |
| Tap again in the first part of the wind-up | Moves the target. After that nothing does |
| **C**, **5** or **Checkdown** | The running back, with the suggested ball |
| Slide a finger | Never a throw. A tap may move 14 pixels |
| Tap on him, or behind him | No throw |

- **Same rules as Drag n drop**, by the same code: arm, wind-up by distance, ball, catches, picks, grade, and everything his feet do (`__slRun`, `__slFeet`, `__slSettle`, `__pkOff`).
- **Too far away**: he throws as far as he can on that line and it comes down short.
- **Not exact on purpose.** A tap is easier than a pull, so with set feet the ball lands up to a yard or two off, more on long throws (`off`). On the run that comes on top of the usual error.
- **Marks.** With a mouse, a faint ring shows where it would land, with a line where his reach ends when you are near it. A small ring is a bullet. After the tap a white cross stays where he aims. Yellow is where it really comes down.
- **Picture.** It shows about 50 yards downfield instead of 35, as you can only tap what you see. The camera does not stand back as it does for pulling.
- **Play fake**: a tap during the fake waits until it is over.

For the code: `__slOn` is 0 (off), 1 (Drag n drop) or 2 (Tap a spot). "Not 0" means the ball is thrown to a place. Only 1 means you pull:

| Means "thrown to a place", both | Means "you pull", only Drag n drop |
|---|---|
| `__slActive()` almost everywhere: no pausing, movement, drills, live buttons, checkdown ball times (`__cdAir`, `__cdLook`), poses, words for the balls ("normal"), miss words | `__slHelp`, how to play and key list, the pull's own mouse and touch code (`field`, `pressed`), `__slView` (room to pull), C and 5 switched off |

## How Retro Bowl does it

Read from the official web version's code (Poki, December 2026). It is drawn 480 wide, moves in 60 steps a second, and 20 pixels are one yard.

| | Normal | Bullet |
|---|---|---|
| Forward speed at the start (pixels per step) | pull x power | pull x power x **1.2** |
| Upward speed at the start | 0.35 x forward | **0.175** x forward |
| Longest throw, best arm | 32.6 yards in 1.75 s | 29.8 yards in 1.05 s |
| Highest point | 122 pixels | 52 pixels |

- **Power** is 0.08 + 0.004 x arm strength (1 to 10).
- **Pull** counts from 20 to 100. Under 20 is not a throw. Past 100 adds nothing.
- **Every step**: forward speed x 0.986, upward speed − 0.08.
- **Bullet** switches when the right button is *let go* while the left is held. It goes back to normal every play.
- **Aim line**: a white dot every 3 steps along the ball's path with a small shadow on the grass. 10 dots plus one per point of accuracy, ending once the ball falls faster than 0.15 x accuracy. A top quarterback sees about three quarters of the longest throw and all of a short one.
- **Landing mark**: yellow, after the throw, inside a ring that closes as the ball comes down. (Ours: the original fades it on longer throws and has no ring.)
- **While aiming**: a white ring where the throw would land, with the yards and the seconds until it gets there, his hitch step included. Put the ring where your receiver will be after that time, or a step farther. The ball goes exactly there, the game never moves it. Also ours.
- **Quarterback**: holds the ball. The arm goes back only when the pull passes 85. The throw is one pose, held about a second. It is the same for both throws.
- **Ball**: spins through 4 frames, 10 a second. Its last 20 positions are drawn as a faint streak, so the faster bullet leaves a longer one.
- **Receivers** within 5 yards of the landing spot run to it, and may jump or dive.
- **Low balls** are dropped, and a bullet a little sooner (about 17% higher cut-off).

These numbers are for a shotgun snap, the only kind QB Dimes uses. After a dropback the ball leaves a little higher (20 pixels, not 14).

So a bullet is the same motion with a different ball: a little faster, half as high, and there in about 60% of the time.

## What is the same here

Bullet and normal distances, pull limits, aim dots, landing mark, poses, spin and streak. The quarterback has a top arm and top accuracy (10 and 10).

## What is different, and why

- **Normal ball.** A little slower and a little higher than Retro Bowl's (speed .0748 instead of .08, height .4 instead of .35), so it leads him farther. The bullet is unchanged.
- **Distance x 1.65.** Retro Bowl's field is squashed and its longest throw is 33 yards. QB Dimes has deeper routes. Now it is 54 yards (bullet 49).
- **Camera.** We look from behind the quarterback, so the ball flies away from you and the art has our own angles.
- **Wind-up.** Retro Bowl has none. Here it runs while you pull, so the ball normally leaves at once. A quick flick deep waits for the rest of it. Throws past 14 yards always end with a hitch: a hop, then a step into the throw. He gathers for it while you pull, so after a normal pull the ball leaves within a tenth of a second.
- **Long throws.** The view scrolls to follow the ball, so it drifts from where the dots were on screen. On the field the dots are exact.
- **Moving.** In Retro Bowl a cancelled throw makes the quarterback run upfield. Here you move him behind the line with W A S D, see [POCKET.md](POCKET.md).
- **Catches.** How far a receiver can go for the ball depends on its time in the air: up to 6 yards on a slow ball, less on a bullet. If he has to stretch, you lose the ball points. Then QB Dimes decides as usual if he was open. If nobody can get there it is incomplete, or picked off if a defender can.
- **What the bullet is good for.** It can fit into a tight window (caught a bit over 1 in 3 times instead of 1 in 5), saves a late throw, and gives defenders less time. But you must aim it better. We have no extra drop for low bullets.
- **Which ball.** Each route has a better ball. Normal: deep routes, short crossers, quick stops and seams, where he runs onto it. Bullet: digs, slants, outs and comebacks, where it has to get there first. The other ball still works, but costs some ball points. About half of all open throws want the normal ball.
- **Timing.** A ball that flies faster than a usual pass gives him a little more time, so the grade uses the point halfway between your throw and its arrival.
- **A miss** still gets some points for the right man and good timing, fewer the farther off it was. See GRADES.md.

## Files

- `dragthrow.mjs`: the throw and Drag n drop. The numbers are at the top.
- `spotthrow.mjs`: only what is different with Tap a spot.

No Retro Bowl code or art is used. The rules were studied and written again from scratch.

## Full screen

Press the button in the corner of the field, or F. Press F or Esc to leave. If the browser refuses real full screen (iPhone), the game fills the page instead.

## Pulls outside the field

A pull can start beside or below the field, even on the Snap button, and can end anywhere, even outside the window. A full throw takes about two thirds of the original pull (`sense`). Near the bottom of the window a pull counts for more, so there is always room for a full one.

Who catches the ball, and how everybody runs to it, is in MOVEMENT.md.
