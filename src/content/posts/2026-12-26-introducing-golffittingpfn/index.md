---
title: Introducing GolfFittingPFN, a fitting tool trained on simulated shots (for now)
description: A new club that looks 10 yards longer can still be close to a coin flip. I built a model that takes a handful of your swings and gives you the chance a different club helps.
date: 2026-12-26
slug: introducing-golffittingpfn
categories:
- Sports
- Deep Learning
- Probability
tags:
- golf
- data science
- deep learning
- probability
---

In my [last post](/2026/12/why-golf-is-such-a-good-fit-for-tabular-foundation-models/) I said I was building a club fitting PFN (a prior-data fitted network, which is a model that learns from simulated data and then makes predictions from a handful of real examples). It works well enough to show, so here’s what it does, how it does it, and a few examples of what it says when a new club looks longer.

The code is on [GitHub](https://github.com/amiles2233/GolfFittingPFN).

## The problem

As I’ve said before, golf has a small data problem. Say you have your 7 iron and three others you’re thinking about buying. You hit 10 shots with each, look at the averages, and pick a winner.

Your shots vary a lot more than the clubs do. A mid handicapper’s shots with the same 7 iron can easily land 20 yards apart, while switching to a similar 7 iron might move their average by 2 or 3 yards.

That makes it easy to buy the wrong club. I ran this exact test on 1,024 made-up golfers (more on them below), where I know which club is really best for each one. After 10 shots with each club, the best average pointed to the right club about a third of the time. About 3 times in 10, the winner was worse than the club they already had.

Hitting 100 shots with each club only gets you to the right one about half the time, and nobody is hitting 400 balls at a fitting.

A good fitter gets around this with experience. They’ve watched a lot of golfers, so they can look at your swings and have a feel for how you’d react to something different. I want a model that does the same thing with the 10 to 25 swings you’d hit anyway.

Fitters will often show you a dispersion plot, which is a good start. I want to add two things to it. The first is what the difference is worth in strokes gained, so you can weigh a couple of yards against a tighter group. The second is how sure you can be from a handful of shots. It won’t tell you a club is definitely better. It’ll give you the chance that it helps, and sometimes that’s a coin flip.

## What it does

You give it one golfer’s swings from a launch monitor and the specs of a few clubs. For each club, it predicts that golfer’s stock shot, meaning a normal swing with that club, all else being equal.

And you don’t just get a single number, you get a full distribution for carry, total distance, how far offline the ball lands and finishes, and strokes gained (how much a shot helps or hurts your score). If a golfer sprays it, the distribution is wide. If the model hasn’t seen enough to be sure, that makes it wider too.

**What goes in.** Each swing is a row of 41 numbers: the club’s specs, the type of launch monitor, the readings, and a flag for whether each reading was measured at all. Order doesn’t matter, and neither does the number of rows (within reason, since it trained on sessions of 10 to 45 swings).

## Examples: When a new driver looks longer

The ‘golfers’ here are simulated and serve as illustrative examples. I know what club is best for them because I created the dataset. I picked these three by hand, and they’re all trying a new driver.

### 10 yards longer, and still close to a coin flip

The first golfer hits 9 shots with their driver and 9 with a new one. The new one carries 181 yards against 171, and the shots land a lot closer together.

Before they hit it, the model gave the new driver a 42% chance of helping, based on the existing swings it saw, and the new driver’s high-level specs. After all the shots with the new driver, it’s at 55%.

![What the model thinks the new driver is worth in strokes per 100 drives. The curve is centered close to zero, with 55% of it on the side where the new driver helps and 45% on the side where it hurts.](./coin-flip.png)

Most of that curve sits within 2 strokes per 100 drives of zero, either way. I simulated 4,096 shots with each driver to see who was right. The new one is really about 1 yard longer and costs them 0.3 strokes per 100 drives, so it’s basically the same club for them.

The curve comes from two steps. The model predicts the average strokes gained with each club, which for drivers counts both distance and finding the fairway. Then a second step, tuned on other made-up golfers, works out how much to trust the difference. I’m not setting a cutoff for when to switch. You get the curve and the percentage, and the call is yours.

### About the same yards, two different answers

The next two golfers both carry their driver about 187 yards, and each one sees 5 or 6 more with a new one.

|  | Golfer 1 | Golfer 2 |
| --- | --- | --- |
| What’s different | Shaft 18 g lighter | Shaft 10 g heavier |
| What they saw | 187 to 192 yards | 188 to 194 yards |
| What the model expects | 4 more yards | No change |
| Chance it helps | 75% | 56% |
| What’s true | 7 more yards, 3.1 strokes better per 100 drives | 1 more yard, 0.1 strokes better per 100 drives |

![What the model thinks each new driver is worth in strokes per 100 drives. Golfer 1's curve is wide and leans toward helping, at 75%. Golfer 2's curve is narrow and centered close to zero, at 56%.](./two-golfers.png)

With this few shots, either gap could be luck. So the model also leans on what it learned about how a club change like this usually plays out.

Golfer 1’s shaft is 18 g lighter, which is a big change. In my simulator, a lighter shaft usually carries a little farther. Their extra yards fit that, so the model thinks about 4 of the 5 are real. It puts the new driver at about 0.9 strokes better per 100 drives.

Golfer 2’s shaft is 10 g heavier, which usually carries a little shorter. Before they hit it, the model expected to lose about a yard. Seeing 6 extra yards moved it up to about even, but not all the way to 6. Either this golfer is an exception or they had a lucky batch, and it would take more shots to tell. The difference in strokes comes out close to zero.

## How often is it right?

Those are golfers I picked, so here’s everyone. About 10,200 made-up golfers each tried three new drivers, with 8 to 12 shots per club. I grouped them by how much longer the new driver looked, with the duffs thrown out.

| It looked this much longer | The model expected | It was really |
| --- | --- | --- |
| About 5 yards | 1 yard | 1 yard |
| About 10 yards | 2 yards | 2 yards |
| About 15 yards | 3 yards | 3 yards |
| 18 yards or more | 6 yards | 6 yards |

When a driver looked about 10 yards longer, it was really shorter 3 times in 10.

The percentages hold up pretty well too. Here’s how often the new driver really helped, across all of those golfers.

| The model said | It really helped |
| --- | --- |
| 20 to 30% | 22% |
| 40 to 50% | 43% |
| 60 to 70% | 67% |
| 80 to 90% | 78% |

The model learned from the same simulator that made these golfers, so this is the best case. So this is the model being able to learn its own internal logic. Real golfers will be messier.

## Where the shots come from

There’s no real shot data in the training. I wrote a simulator that makes up a golfer, gives them a club, has them swing it, flies the ball, and adds launch monitor error. Each arrow below is a piece I had to put numbers on.

The golfer is the part you never see. They have a usual swing, some scatter around it, and their own way of reacting to a different club. The launch monitor catches some of what happens next, with some error, and the model has to work backwards from there.

![How the simulator makes one shot. A hidden golfer and the club specs lead to the club at impact, then the ball at launch, then where the ball goes, then strokes gained. The launch monitor reports some of these with some error, and the model only gets that and the club specs.](./simulator.png)

Now I didn’t make these numbers up out of thin air. There’s plenty of research on the physics and mechanics of ball flight.

| Piece | What it’s based on |
| --- | --- |
| Ball flight | Lift and drag from a [USGA patent](https://patents.google.com/patent/US6186002B1/en), adjusted to match [TrackMan’s tour averages](https://www.trackman.com/blog/introducing-updated-tour-averages) |
| Impact | Rigid body physics, tuned to TrackMan averages and an [R&A and USGA study](https://usga.org/content/dam/usga/pdf/Equipment/R22-01%20Launch%20conditions%20of%20male%20and%20female%20golfers%20of%20different%20skill%20levels.pdf) of golfers at different skill levels |
| Swings by skill level | The same R&A and USGA study, with my judgment filling the gaps |
| Reaction to a new club | A few small shaft studies ([33 golfers](https://doi.org/10.1080/02640414.2016.1157262), [20 golfers](https://doi.org/10.3389/fbioe.2024.1343530), [12 golfers](https://ojs.ub.uni-konstanz.de/cpa/article/download/5194/4769)) and a lot of my judgment |
| Launch monitor error | My judgment |

Strokes gained is scored with [Mark Broadie’s PGA TOUR numbers](https://business.columbia.edu/sites/default/files-efs/pubfiles/4996/assessing_golfer_performance.full.pdf), on a made-up hole.

The flight piece holds up on data I kept out of the tuning. Given the LPGA’s average launch numbers, it carries a driver 221 yards against a published 223, and a 7 iron 145 against 143.

There are still tweaks to make to the simulator, especially in how far some golfers hit it. I keep a list of the known gaps in the [design doc](https://github.com/amiles2233/GolfFittingPFN/blob/main/docs/design.md).

## How it learned

I let the network practice on about 6 million of these made-up sessions, predicting shots it hadn’t seen.

After that, nothing gets fit to you. Your swings go in and the predictions come out in one pass.

If you’re thinking this is supervised learning on fake data, you’re right! You could train CatBoost on the same simulated sessions, and it might do well. The main difference is that CatBoost needs you to boil a session down to a fixed set of columns first, and the PFN reads the swings themselves. I haven’t tested how much that’s worth yet, but it’s on the list.

I have tested TabPFN, which is a general model that knows nothing about golf until you hand it a big table of simulated sessions. It tied an earlier version of mine at predicting shots and came close at picking clubs. That’s an upcoming post too.

## Current shortcomings

**How golfers adapt.** The physics is in better shape, though it has gaps too. How your swing changes when I hand you a longer club is mostly my judgment, because there’s very little published on it. When I made golfers vary twice as much in how they react to a new club, it went from capturing 52% of the improvement you’d get from always picking the best club to 33%.

**Real golfers.** I’ve tried it on 64 of my own practice shots I dug up from some sessions earlier in the year. Its 80% ranges held about 70% of them, so that would indicate it’s too confident, but I’m also very bad at golf.

**The differences are small.** The clubs I compare are modest changes, a degree here and half an inch there. The best option is worth about 0.03 strokes per shot on average. This isn’t going to fix your slice. But that level of precision does matter when investing in a club.

## What’s in the repo

- The simulator, the network, and the code that trains and tests it
- [Every assumption I made](https://github.com/amiles2233/GolfFittingPFN/blob/main/docs/assumptions.md), with its source and how confident I am in it. A lot of them say “guess”
- [The design doc](https://github.com/amiles2233/GolfFittingPFN/blob/main/docs/design.md), with the results in much more detail than you want

It’s free to use for anything noncommercial. If you want to use it for something else, open an issue and ask.

## Real shot-level data

The biggest hole in all of this is real golfers hitting more than one club. I need more of that data, and I’m working on getting it.

What I’m after is every shot, from the same golfer, with two or more clubs of the same type, plus the specs of each club. That’s the only way to check the part I trust least, which is how people react to a different club.

There’s some public data too. [CaddieSet](https://github.com/damilab/CaddieSet) has 1,757 shots from eight golfers. It doesn’t list club specs, so it can’t tell me much about switching clubs, but it could help me check how much real shots scatter.
