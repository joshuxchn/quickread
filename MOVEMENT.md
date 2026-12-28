# How players move

`movement.mjs`, added after `runs.mjs`. Switch it off with `MOVE=0`.

It covers Player vs Computer and every drag n drop throw. Tapping a receiver in the daily game keeps the site's own rules, so those scores stay comparable.

## Before
The result was picked first, then players were slid to where they had to be. That gave 7-yard dives, balls going through open receivers, and defenders stepping aside.

## Now
Everybody has a top speed (under 10 yards a second), has to build up to it, and needs a moment to react. When the ball leaves, all players run toward it under those limits. The result comes from where they are when it lands.

| The ball lands | Result |
|---|---|
| Within 1.05 yards of the receiver, nobody near | Caught about 93 to 97% of the time |
| 1.05 to 2.05 yards away | Diving catch, harder the farther it is. A slow receiver reaches 1.5 yards |
| Farther | Incomplete |
| A defender within 1.3 yards | Contested. With a man right on the ball about 1 in 4 is caught, less if he is in front. The trap defender nearly always wins |

- **Defense:** a man defender turns and runs with his receiver, and loses ground on sharp cuts. Once the ball is thrown, men who can reach it go for it. The rest stay between the catch and the end zone or cover their own man. Nobody is told to back away.
- **Moves on routes** (Player vs Computer): fakes, stops and changes of pace that his man can fall for: ROUTES.md.
- **Safeties and your eyes:** deep men drift toward where you aim (or the receiver you tapped), up to 5.5 yards for a middle safety and 3.4 for a half-field one. They start after about a quarter second, sooner on higher levels. A quick flick does little. Hold your aim one way, then throw the other way to use it.
- **Running back:** one defender, a linebacker if one is free, has the back. If the back lines up out wide, a man lines up over him before the snap. In short yardage (4 yards or less, or near the goal line) he goes to him right away and plays tighter. Blitzes with nobody free send one blitzer to the back.
- **After the catch:** the receiver keeps his speed and defenders chase him. You can steer with A and D. In the end zone he slows down the way he was already going.
- **The computer** throws by the same rules, with small misses that shrink on higher levels. Your own defense reacts slower on higher levels, so the computer scores more there.

## Normal ball or bullet
- **Normal** is slower and higher. It comes down a step in front of a running receiver, and he catches it without slowing down. A defender he has already beaten can not reach over him for it.
- **Bullet** gets there in about 60% of the time, nearer to him, and beats a defender who is closing in. It is harder to catch on a long throw to a man running away, and a runner loses some speed catching it.
- The game suggests normal for go, seam, fade, sluggo, wheel, corner, post, sail, deep over, shallow and quick stop routes, and bullet for the rest. That comes to about half and half.
- This is for Player vs Computer and for pulling back. Tapping in the daily keeps the site's rules.

## Leading the receiver
All in `lead.mjs`. Two functions answer for every throw:

- `__ldAim`: where the game aims for a man. Used for tapping, tapping on the run and the computer's throws. It counts how long the ball flies, his speed, and that he keeps running past the end of the drawn line. A normal ball goes 1.2 yards ahead of his run and over the shoulder away from his man, a bullet .6 ahead. If a defender is waiting there, the nearest open spot, also shorter. A man who stops gets it where he stops, on the side away from his man.
- `__ldMeet`: where and when he meets a ball, whoever aimed it. He stays on his run and bends to the ball early and evenly. He takes it up to .45 yards in front of him or .35 behind without changing pace. Only a ball farther behind makes him slow down.

**His body is in the way.** A defender ends up next to the receiver, not inside him, and cannot swat a ball through his back. A man right behind can only rake at the arms (`rake`, more often on harder levels). A man in front, underneath, level on the ball's side, or waiting still gets it, and so does a trailing man when the ball is behind the receiver. The card then says "Thrown 3 yards behind him" and "He had to wait for it".

Tapped normal balls fly a little lower and faster than before, so fewer defenders have time to arrive.

## Better defensive backs on All-Pro and Macdonald
Man defenders stay closer and close faster. Zone defenders lean toward the nearest receiver. With two men on a deep ball, one of them often just knocks it down. A beaten man can dive and swat it away. Rookie and Pro are unchanged. Numbers: `skill` in `movement.mjs`.

## Interceptions run back (Player vs Computer)
The man with the ball looks for open grass, his teammates block, your players chase. About one in ten goes all the way: "Pick six", 7 points, and the team that threw it gets the ball back. A ball caught in the end zone is not run back. When you skip defense, the computer can throw one too. Numbers: `ret` in `movement.mjs`.

## Seeing depth
- A dark spot under the ball and a dotted line up to it.
- A yellow ring where it lands. It closes as the ball comes down.
- While you aim: a white ring where the throw would land, with the yards.

## Pulling back
A full throw takes about two thirds of the old pull, and less if you start near the bottom. The camera stands farther back so the line of scrimmage sits higher.

## Based on
Published player tracking numbers (top speeds, build-up, reaction times, separation, catch reach). Madden's own code is not public, so nothing here is copied from it.

## The checkdown on every snap

A checkdown now and then costs nothing. From the second one in your last five plays the man on the back plays him closer, and after three he sometimes goes for the ball and knocks it away (`seen` and `jump` under `back` in `movement.mjs`). Without this, checking down every time scored more than ordinary play. The card then says they were waiting for it. Player vs Computer only.

## Bullet or lob to the running back (`checkdown.mjs`)

Pick the ball for him as for any receiver: tap him or his button (or **C** / **5**), then **B** or **L**. C twice throws the suggested one. In tap or hold, a press is a lob and a hold or second press is a bullet, as for receivers. In Retro Bowl style, pull toward him, and right click for a bullet. A bullet gets there sooner, so he has more room, but a rusher or linebacker in the way can knock it down, and it is harder to catch from close up or before he looks. A lob goes over them and hangs. On the run the ball to him can miss, less than a throw downfield, and a bullet across the body is the risky one. Player vs Computer only. Numbers are at the top of the file.
