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
| Coached: hips sink and one foot plants wide before a hard cut; the head and shoulders sell a fake. | Moves on routes have their own steps, with each foot fixed to its spot. See ROUTES.md. |
| Coached: the runner's near elbow is up and he lets the ball come to him. | Same at the handoff. |

## Moves with the ball

The code is in `carry.mjs`. The game first decides whether a tackle sticks, with the same dice as before. Only then does it pick a move that fits: who came, from which side, how fast the runner is and how much room there is. So a truck is always a tackle that really failed, and the replay shows the same move as live play. All of it happens by itself, there are no new buttons.

| Real football | In the game |
| --- | --- |
| Coached: a jump cut takes both feet off the ground and lands balanced, going a new way. | When his lane is shut and the open one is well off to a side, he sinks, jumps sideways, lands wide and bursts. This one moves him for real, so he only does it when nobody is standing where he would land. Only in Player vs Computer. |
| Coached: to run a man over, drop the pads, drive the legs, keep the ball away from him. | Trucked him! A short flash, the defender flies two yards back, goes over on his back and stays down longer than other beaten men. Tight ends do it most, then backs. |
| Coached: a stiff arm is a short punch with an open hand, arm locked, ball in the other arm. | Stiff arm! Only with the free hand, so only against a man on that side. He staggers off and goes down on a hand. |
| Coached: a juke sells one way with head and shoulders, then goes the other. | Made him miss! The defender closes his arms on nothing. |
| Coached: spin low and tight, both arms on the ball. | Spun free! |
| Estimate: a hurdle is off one foot with the lead knee high. | Hurdled him! Only at speed and past the line, about one run in a hundred. |
| Coached: ball in the arm away from the defenders, both arms over it in a crowd. | He runs with it in the arm nearest the sideline, changes arms when he crosses the field with room, and covers up when two men are close. |
| Estimate: a man hit low catches himself with his free hand. | Stumbles when a blocked man gets a hand on him or a tackle slides off. |
| Estimate: runners fall forward and reach for the line. | About two runs in five end in a forward fall. The ball is held out only when the line is really reached. |
| Estimate: a passer slides feet first, one leg folded under. | A longer slide, turned side-on so you can see his legs. The yards still count from where he starts it. |

- Star backs jump cut whenever they can, others about three times in four.
- High steps come near the end zone with nobody within 4.5 yards, the ball held out in one hand.
- Dead leg (estimate): he stands tall and the leg that was grabbed at goes limp and whips out wide.
- How often, per 100 runs at professional level: jump cut 30, stumble 16, truck 5, stiff arm 4, juke 3, spin 2, hurdle 1 or 2, dead leg 1. After a catch a move comes about a third as often.
- A few bits of turf fly where he pushes off and lands on a jump cut.
- The runner's name tag goes away once he has the ball in Player vs Computer. It covered his legs.
- Yards a play against the version before, same plays (professional level): runs -0.40 give or take 0.56 (608 plays), passes -0.21 give or take 0.69 (640), passer runs +0.20 give or take 0.45 (760). None is clearly different from zero.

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

## Tackles, blocks and after the play

Code: `hits.mjs`, with its numbers at the top. The tackles themselves are in `tackles.mjs`, see the next part. Both only draw. Who makes the tackle and where it ends is decided elsewhere, and the replay shows the same pictures.

| Real football | In the game |
| --- | --- |
| Coached: the pancake is a finish: hips through, arms long, until he is on his back. | About one run in four, never more than one man a play. If the block still matters, he is up again before he would have been let go, so runs gain the same. A block that is clearly winning drives the defender back upright. |
| Coached: a ball over the shoulder is caught palms up, little fingers together, still running. | On throws over 12 yards to a man running away from it. |
| Seen: spikes, a ball held high, dances, two men jumping into each other. | One of four after a touchdown, and often a teammate comes over. Men standing in front of him walk out of the way, so you can see it. First downs get a point, a flex or a fist. |
| Estimate: the man on top is up first. After a short gain or a sack it takes longer. | About 1 to 2 seconds. About one time in three a teammate walks over and pulls him up. |
| Estimate: a passer after an interception holds his helmet. | Same, then hands on hips. After a ball knocked down: an angry swipe or a clap. Rushers show off a sack. |

Which file draws a man, so two never pull at him at once: from the moment somebody brings the runner down, `hits.mjs` has the runner, the tackler and the men who help, with the pictures from `tackles.mjs`. Before that, a move with the ball and the man it beat belong to `carry.mjs`. Everybody else is drawn as before. When he stretches the ball out for the first down, both work together: his reach from `carry.mjs`, the tackle on him from `hits.mjs`. If he dives over the goal line, the party starts once he is up. A man who was beaten or missed gets up again after the whistle too.

Nothing here waits: the next snap cuts it off at any moment. Cut blocks are left out, because a defender on the ground early would change how far runs go.

## Tackles

Code: `tackles.mjs`. A tackle is one drawing for two or three men: it has the runner, the tackler and where they are to each other at each moment. The tackler's hands are put on the runner's body by calculation, and his near arm is drawn again on top of the runner. When a hand would not reach from the angle they are at, the tackler is drawn that much closer. So nobody slides through anybody. The pair is always turned across the screen, because from behind you would only see backs.

Which one it is comes from the table `pick` at the top of the file: where the tackler comes from, both speeds, his job, whether he is a star, how much the runner still gains, a second man close by, the sideline, and the line he needs. The luck is the play's own, so the replay shows the same one. The one from last time is made rare. To see more or less of a tackle, change its number there.

| Tackle | When | What you see |
| --- | --- | --- |
| Wrap (`wrap`) | from the front and the side, the plain one | Shoulder in, arms round, both fall the runner's way |
| Legs (`legs`, `clamp`) | from the front; from the side and behind | Dives at the thighs and folds him over; holds both legs and rolls |
| Smother (`smother`), stand-up (`stop`) | big men in front; short gains | Swallowed; held upright, driven back, then down |
| Big hit (`hit`, `blind`, `line`) | tackler at speed; `line` at the sideline | Both freeze for a blink, feet leave the ground, dust, a loose chin strap |
| Hip drop (`hipdrop`) | side and behind, rare | Grabs the waist, swings his hips off the ground and lands on the back of the legs |
| Drag, yank, sling, ride | side and behind | By the waist; by the shoulders; swung round and down; carried a few steps |
| Trip (`shoe`, `tap`) | runner at speed | Both hands on an ankle; one hand, then stumbles and goes down |
| Flip (`flip`) | runner at speed, nobody else close, very rare | Cut low, goes over the top |
| Gang (`gang`), sack by two (`fold`) | a second or third man close by | One low, one high, one on top |
| Push (`push`) | he runs over the sideline with somebody beside him | Hands in the ribs, stays on his feet |
| Misses: `air`, `slap`, `bounce`, `arm` | the runner beats him | Dives past; a hand slides off; bounces off; an arm is run through |

- The hip drop tackle is banned in the NFL since 2024 (15 yards). It is in the game because players know it. The game has no flags, so nothing is called for it.
- The freeze on a hit is 50 to 85 thousandths of a second, in the drawing only. The time is made up right after, so the clock and the end of the play stay the same.
- Men standing on or in front of the pile take a few steps out of the way, drawing only, so you can see who has him. Linemen do so once their block is over. In a crowded inside run they still hide part of it.
- Counted over 188 tackles and sacks: half are plain (wrap, drag, clamp, legs), and the same one came twice in a row 3 times. There was one hip drop and no flip.
- Coached: grab, swivel, drop: [NFL rule on the hip drop](https://operations.nfl.com/updates/the-rules/nfl-clubs-approve-rule-to-remove-hip-drop-tackle-from-the-game). Shoulder at the thighs, squeeze, roll: [tackling handout](https://cdn1.sportngin.com/attachments/document/7cc5-2995428/WYF_Hawks_Tackling_Handout.pdf), [roll tackle](https://www.si.com/nfl/2018/03/07/dan-quinn-atlanta-falcons-tackling). Read in summary, not in full.
- Estimate: how often each one comes, all times and all angles.

## Keeping it steady

- A stance or direction is held for a moment before it can change (0.1 to 0.17 s), except for hits, catches and throws.
- The letters on a jersey stay on or off for a direction. They do not blink as the shoulders swing.
- After the whistle players slow down instead of freezing in mid-stride.
- Finished pictures are kept and reused, at most 4000 at a time.

## Throws on the move

The nine throws are in `OTR` in `bodies.mjs`, in the skeleton's own numbers: gather, load, whip, release, hang, land, stagger, look. `m.q` mixes them with the normal throw while his feet are not set yet. The arm comes through in about a tenth of a second. The load, the release and the landing are held a little longer, so the eye can catch them.

- Measured, professional passers 2018 and 2019: with feet planted 80% of throws were catchable, on the move 74%. Much of that gap comes from pressure; with a clean pocket it is gone: [footwork numbers](https://www.sharpfootballanalysis.com/analysis/how-does-footwork-impact-quarterback-performance/). So the size of the loss in the game is a choice for play, not a measurement.
- Measured in handball, not football: a jump throw reaches 92% of the speed of a throw with a run-up, a throw without the step 85 to 93%; accuracy was not clearly different: [throwing motion study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3737895/).
- Coached: a small crow hop after a rollout, shoulders closed first and square at release: [rolling to victory](https://americanfootballquarterly.com/article/3531-rolling-to-victory/), [passing drills](https://americanfootballquarterly.com/article/5980-drills-report-improving-your-quarterbacks-throwing/), [throwing on the move](https://theqbstable.com/blog/how-to-train-a-quarterback-to-throw-on-the-move).
- Reported: falling away with the weight on the back foot, and throws from one foot: [off-platform throws](https://6abc.com/sports/how-off-platform-throws-became-en-vogue-for-quarterbacks/10916302/).
- Pixel art: short wind-up, fast middle, held key pose: [attack animations](https://slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks).
- Estimate: all angles and heights. They are bigger than life on purpose.

The other pages were read in summary, not in full.

## Sources with a page to open

- [Handoff and read](https://www.viqtorysports.com/how-to-coach-read-option-with-your-quarterbacks/) and [quarterback exchange](https://blogs.usafootball.com/blog/7858/the-quarterback-exchange)
- [Pass protection](https://coachesinsider.com/football/the-elements-of-pass-protection-article/) and [line drills](https://fsc.kzoo.edu/wp-content/uploads/sites/137/2021/03/Oline_drills_2.pdf) (search summary)
- Moves with the ball: [running back basics](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/8/12504/files/2015/06/FUNDOS-RBACK-2015.docx.pdf), [trucking](https://www.viqtorysports.com/how-to-coach-your-players-to-truck-defenders/), [stiff arm](https://www.americanfootballinternational.com/the-art-of-the-stiff-arm/), [special moves](https://us.humankinetics.com/blogs/excerpt/special-moves-and-skills), [footwork](https://gridironstrategies.com/article/rb-footwork-can-make-a-big-difference), [balance](https://blogs.usafootball.com/blog/591/4-drills-to-help-running-backs-improve-their-balance)
- [Tackle types](https://cdn1.sportngin.com/attachments/document/7cc5-2995428/WYF_Hawks_Tackling_Handout.pdf), and [touchdown celebrations](https://en.wikipedia.org/wiki/Touchdown_celebration)
- Finishing blocks (livestrong.com) and the little-finger catch (mojo.sport): search summaries only
- [Rushers' first step](https://www.nfl.com/news/11-outrageous-next-gen-stats-entering-week-12)

The running, cutting, backpedal and throwing numbers come from published motion studies noted during the research. Their page addresses were not kept, so check them before quoting them anywhere.
