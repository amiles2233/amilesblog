---
title: Why golf is such a good fit for Tabular Foundation Models
description: Golf data comes in tiny tables, the physics can be simulated, and launch monitors don’t agree with each other. That makes it a great fit for Tabular Foundation Models.
date: 2026-12-23
slug: why-golf-is-such-a-good-fit-for-tabular-foundation-models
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

## Tabular data is not optional

Data science has had a weird few years. When GenAI arrived, tabular prediction problems got put on the back burner. For most companies, an agent that can manage your calendar and summarize your meetings feels more urgent than a churn or growth model.

Tabular data is central to golf. Ball speed, spin, path, face angle, fairways hit, GIR, course rating, slope rating, etc. are all columns. An LLM can explain those numbers well. But “what would this golfer do with a different club, and how sure are we after 15 shots?” is a prediction problem on a table. You can put an agent in front of it, but a tabular model should be making the prediction.

While I would never besmirch gradient boosting, Tabular Foundation Models (TFMs) are a unique fit for golf. These are pretrained on millions of tables, usually simulated ones, and can make predictions on a new table without being retrained.

## Golf is a small data problem

You hit 10 shots with a new club, cherry-pick the good ones, and go from there. A fitting session might get you to 25. Even MyGolfSpy, which tests clubs as their bread and butter, aims for [10 to 12 good shots per tester with each club](https://mygolfspy.com/buyers-guides/all/how-we-test-and-rank-golf-clubs/).

There isn’t much you can do with a table that small. You can fit the 10 shots and mostly learn noise. You can fall back on what the average golfer does. Or you can rely on a good fitter to fill in the gaps from experience.

A TFM is closer to the fitter. It has already seen millions of simulated golfers, so it uses your shots as evidence about which kind of golfer you are. Instead of fitting a model to 10 shots, you’re asking what those 10 shots say about the golfer.

![Four scatter plots of simulated golfers by club speed and path. The golfers that still fit the shots shrink to a small cluster after 1, 5 and 15 shots.](./shots-narrow-down-golfer.png)

If that sounds Bayesian, it’s because it is! What I’m envisioning is a prior-data fitted network (PFN), the same family as TabPFN. You write a simulator that acts as your prior, draw millions of small datasets from it, and train a transformer to predict the held-out shots. What it learns is an approximation of the posterior predictive. A new golfer is one forward pass, with no MCMC and no tuning, and you get a full distribution back.

Golfers vary a lot in speed, path and strike. You don’t need a model for each of them, because each golfer’s shots are just new context for the same model.

On credit risk data, [TFMs were strongest when training data was limited](https://arxiv.org/html/2605.18147). Those tables still have at least 100 rows, so 15 golf shots is a step past what they tested.

Which shots you hit matters too. Fifty swings with your current club say a lot about your swing and very little about how you’d react to a different one. A few swings with each candidate should tell you more, as long as the model knows how golfers tend to vary.

## You can simulate the physics

Impact and ball flight are well understood, so you can generate millions of realistic shots where you know the right answer. Most domains don’t get this. Nobody has the equations for why a customer churns.

## Launch monitors don’t agree with each other

TrackMan, GCQuad, SkyTrak, Rapsodo, and whoever else all report something different. Some measure the club directly, some estimate it from the ball, and some skip parts of it. Normally that means imputation or a model per device.

This isn’t an uncommon problem. Any time you work with multiple data vendors, you’re going to get back information in a slightly different way. One of the main perks of TFMs is that they handle this natively!

Underneath, it’s the same shot every time. The golfer and the club produce a swing, the swing produces a launch, and the launch produces a result. Any given monitor only shows a subset of those variables, and the PFN accounts for that.

![A simplified causal graph of a golf shot, and what three types of launch monitor see of it. Ball-only monitors measure the launch, cameras add the swing and strike, and outdoor radar adds the flight but misses strike. None of them see the golfer. One PFN reads whichever columns it gets.](./launch-monitors-see-part-of-shot.svg)

The golfer is hidden no matter which monitor you use, so that’s the part the model always has to infer. This is close to how TFMs are trained in general. Christoph Molnar has [a great post on it](https://mindfulmodeler.substack.com/p/how-tabular-foundation-models-are), where the training data comes from causal graphs and only some of the variables make it into the table.

The PFN does need to have seen a monitor’s mix of columns in training, so a brand new device could take some extra work.

## The decisions are side by side

“Which of these three drivers?” is a ranking problem with a lot of uncertainty. A distribution for each club tells you when one is clearly better and when it’s a coin flip. “Keep the one you have” is a perfectly good answer, and a model with honest uncertainty can give it.

## Latency isn’t a dealbreaker

The usual knock on TFMs is that they’re slow. Much of that is due to the fact that, in most domains, you have to send a bunch of context data for each call. In golf, the golfer’s table is tiny, about 10 to 25 rows.

This is an evolving critique too. [TabPFN-4 recently released and is reported to be 100x faster than TabPFN-3.5 on 10 million rows.](https://priorlabs.ai/blog-posts/tabpfn-4)

Latency in general also matters less here than it does in most production systems. Some predictions, like on a webpage, need to be made in milliseconds, whereas a fitter can wait a few seconds for an answer.

## Golfers are harder to simulate than golf balls

Plenty of fields have one or two of these traits. Medicine has tiny samples, and manufacturing has good simulators. Golf has all of them at once, and the stakes are relatively low, nobody gets hurt if you’re wrong (well, hopefully as long as you yell ‘Fore!’)

The big catch is that the model is only as good as the simulator behind it, and golf is only half understood.

We know a lot about what the ball does, and a lot less about what the golfer does. If I hand you a driver that’s half an inch longer, your speed, path and strike might all change, and they’ll change differently than mine would. There’s very little published data on that, so a lot of the prior comes down to judgment calls. As I’ve learned throughout my education and career, any time your unit of analysis is a human being, you introduce a tremendous amount of randomness to the equation.

![Forty simulated golfers going to a driver half an inch longer. Most gain a little club speed, while path and strike location move in both directions.](./half-inch-longer-driver.png)

A bad assumption is hard to spot from the model’s output. A PFN can be perfectly calibrated on simulated golfers and still be wrong about real ones, because calibration only holds on average over the prior you gave it.

Some things won’t be in the table at all. Feel, sound and confidence over the ball matter, and so do nerves and uneven lies.

## What I’m working on next

I’m building a club fitting PFN to test all of this. So far it has only seen simulated golfers. The question I care about most is how much a custom golf prior buys you over a general TFM, and whether that’s worth the work of building the simulator. I’ll share what I find in a follow-up.

If you have shot data from golfers hitting more than one club, I’d like to talk!
