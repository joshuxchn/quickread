# How the players move

Every player is a small jointed figure (`bodies.mjs`): hips, chest, head, arms and legs, turned to one of 16 directions, with the head able to look elsewhere. This file lists what real football does and what the game shows.

How sure each fact is: **measured** (a study or league data), **coached** (what coaches teach), **estimate** (no source found, worked out from the others). Some were read only in a search summary, not the full page; those say so.

## Running

| Real football | In the game |
| --- | --- |
| Measured: a jog at 2.2 yd/s takes 0.75 s for two steps. A sprinter at 11 yd/s takes about 0.43 s, with steps up to 2.14 m. | Steps follow distance covered, but about 40% slower than real legs and never more than 1.25 full strides a second (`__bdLegs`), because true speed looked jittery at this size. Feet slide a little as a result. Faster means longer steps, then quicker ones. |
| Measured: runners start leaning far forward and are nearly upright after about 16 steps. | Lean is deepest while speeding up and fades. |
| Estimate: arms swing front to back, against the legs, elbows bent about 90 degrees. | Elbows go straight back, never out like wings. |
| Measured: a hard 90 degree cut keeps the outside foot down 0.31 s, about a foot wide of the body, and loses 28% of speed. | A cut plants the outside foot wide and drops the hips. A stop is short steps with the feet in front. |
| Measured: top backward speed is about 70% of forward, 5.6 yd/s, about 4 steps a second. | Backpedal is its own low cycle, then the hips turn and he runs. |
| Coached: shuffle without crossing the feet, shoulders square. | Short sideways moves are shuffles. Longer ones are runs with the head turned back. |

## Quarterback

| Real football | In the game |
| --- | --- |
| Coached: side-on in the pocket, head downfield, ball in two hands at the chest. | Same. The feet stay alive while he waits. |
| Measured: the front foot lands 0.21 s before the ball leaves; the whole arm motion takes about 0.39 s. | Gather, step, arm back, whip. Pulling brings the ball up to his shoulder, a long pull takes the arm back. If the arm was not back yet, that part plays quickly as you let go. The replay shows the whole wind-up. |
| Measured: the upper arm is just above shoulder height, elbow still a little bent, so the hand is beside the helmet. | The ball leaves from there. |
| Coached: the arm finishes across the body, thumb down. | He holds the finish and watches the ball until it lands. |
| Estimate: bullet, high ball and hurried throw differ in shoulder tilt and finish. | Bullets are level and finish hard, high balls tilt back, hurried ones lean away. |
| Coached: side-on to the target, front shoulder and front foot pointing at it. | He turns his side to where he throws: to the left for a throw left, to the right for a throw right. His chest only opens as the ball goes. |
| Seen: a hop with both feet before the long step. | Dip, hop, land on the back leg, long step. |
| Coached: on the run, settle the feet first. Running right, throw off a small hop. Running left, the hips stay behind and the arm comes across. | Two separate throws. Running left he plants, leans, and the arm swings lower and across his body. |
| Coached: the ball goes over at the back hip with two hands, then he takes two hard steps away. | Same, for about 0.9 s. |
| Coached: a fake has to look just like the handoff. | Play action: he turns, the ball goes into the back's belly, rides along and comes out to the hip the camera can see. The back folds his arms over nothing and runs. The line fires out low, then sets to pass block. |

## Receivers and runners

| Real football | In the game |
| --- | --- |
| Coached: eyes come round last out of a break; on a deep route not until late. | The head turns after the feet and hips. |
| Coached: keep the arms pumping, hands up at the last moment. | Hands go up just before the ball arrives, high or low to match it. The ball flies into the hands. Jumps are about two feet, not four. |
| Coached: look the ball in, then tuck it high and tight in the arm nearest the sideline (search summary). | Catch, look down, tuck to the outside arm. That arm stops swinging. |
| Coached: the runner's near elbow is up and he lets the ball come to him. | Same at the handoff. |

## Linemen and defenders

| Real football | In the game |
| --- | --- |
| Coached: kick back with the outside foot, slide the inside one; punch as the outside foot lands. | Kick step, then a two-hand punch, sitting low. |
| Coached: a run block goes forward with short driving steps. | Leaning forward, legs pumping. |
| Coached: swim goes over the blocker's shoulder, rip goes under his arms. | Both are drawn, along with a straight push. |
| Coached: in man, eyes on the receiver's hips, back to the ball. In zone, chest and eyes to the quarterback. | A man defender turns head and chest to his receiver. When he notices a run his head comes around first, then his hips, then he goes. Zone defenders face the ball, and stay open to it while they slow down and change direction. |
| Coached: a beaten man plays the receiver's hands and does not look back. | Only a man right next to his receiver turns for the ball, late. |
| Coached: tackle with the head to one side, wrap, keep the feet going. | He sinks, wraps, and both go down. The same on a sack. |
| Estimate: a hit takes about 0.5 s to reach the ground, a wrap about 1 s. Getting up takes 1 to 3 s. | Falls fold at the knees, and players get up by hand, knee, then feet. |

## Keeping it steady

- A stance or direction is held for a moment before it can change (0.1 to 0.17 s), except for hits, catches and throws.
- The letters on a jersey stay on or off for a direction. They do not blink as the shoulders swing.
- After the whistle players slow down instead of freezing in mid-stride.
- Finished pictures are kept and reused, at most 4000 at a time.

## Throws on the move

The poses are in `OTR` in `bodies.mjs`: gather, load, whip, release, land, look. The arm comes through in about a tenth of a second. The load, the release and the landing are held a little longer, so the eye can catch them.

- Coached: a small crow hop after a rollout, shoulders closed first and square at release: [rolling to victory](https://americanfootballquarterly.com/article/3531-rolling-to-victory/), [passing drills](https://americanfootballquarterly.com/article/5980-drills-report-improving-your-quarterbacks-throwing/), [throwing on the move](https://theqbstable.com/blog/how-to-train-a-quarterback-to-throw-on-the-move).
- Reported: falling away with the weight on the back foot, and throws from one foot: [off-platform throws](https://6abc.com/sports/how-off-platform-throws-became-en-vogue-for-quarterbacks/10916302/).
- Pixel art: short wind-up, fast middle, held key pose: [attack animations](https://slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks).
- Estimate: all angles and heights. They are bigger than life on purpose.

These pages were read in summary, not in full.

## Sources with a page to open

- [Handoff and read](https://www.viqtorysports.com/how-to-coach-read-option-with-your-quarterbacks/) and [quarterback exchange](https://blogs.usafootball.com/blog/7858/the-quarterback-exchange)
- [Pass protection](https://coachesinsider.com/football/the-elements-of-pass-protection-article/) and [line drills](https://fsc.kzoo.edu/wp-content/uploads/sites/137/2021/03/Oline_drills_2.pdf) (search summary)
- [Rushers' first step](https://www.nfl.com/news/11-outrageous-next-gen-stats-entering-week-12)

The running, cutting, backpedal and throwing numbers come from published motion studies noted during the research. Their page addresses were not kept, so check them before quoting them anywhere.
