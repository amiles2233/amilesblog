---
title: "Do you need a custom model? My golf PFN vs. TabPFN-4, CatBoost and Bayes"
description: I built a custom model for club fitting, then compared it with TabPFN-4, CatBoost and a simple Bayesian model. Here’s how they did, what each one takes to run, and which one I’d pick.
date: 2026-12-28
slug: custom-pfn-vs-tabpfn-vs-catboost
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

Something interesting I’ve gotten to interrogate with [GolfFittingPFN](/2026/12/introducing-golffittingpfn/), my club fitting project, is the difference between custom fit tabular foundation models (TFMs), general TFMs (like TabPFN), regular ML models like CatBoost, and a classic Bayesian model.

In this post I want to walk through the differences of each, not just in how they perform with regard to club selection, but how they operate, what it takes to maintain them, what real-world trade-offs you have to make, etc.

## The four models

All four do the same job. They see one golfer’s swings and the specs of a few clubs, and predict what happens with each club. They also all learn golf from the same place, which is [the simulator from my last post](/2026/12/introducing-golffittingpfn/). (By simulator I mean the code that makes up golfers and their shots, not the kind you hit balls into.)

- **Custom PFN.** A prior-data fitted network (PFN) I trained on simulated fitting sessions. Golf is all it knows.
- **TabPFN-4.** A general model from Prior Labs that already knows how to read tables. You hand it a table of examples along with your question, and it answers without any training on your part.
- **CatBoost.** Gradient boosted trees, and what a lot of data scientists would try first.
- **Bayesian model.** A hierarchical model where I write down how I think golfers and clubs work, and it learns the numbers from simulated sessions. Each golfer gets their own averages, pulled toward golfers like them when there aren’t many swings to go on.

## What it takes to build each one

![The steps each model needs. All four simulate sessions and put each swing in the same format. The custom PFN skips averaging the swings, trains for hours and predicts locally. TabPFN-4 averages the swings, skips training, uploads its table to a service and re-reads the whole table for every golfer. CatBoost averages the swings, trains for up to about an hour and predicts locally. The Bayesian model averages the swings, trains in minutes and predicts locally.](./build-steps.png)

Every column in that picture skips something, and pays for it somewhere else.

**The custom PFN skips the averaging.** Each swing goes in as its own row, and the network works out how to combine them. TabPFN-4 and CatBoost can’t take a pile of swings for one golfer, so I had to boil each session down to one row per club, with averages, spreads and so on. That’s 167 columns, and I had to pick them.

**TabPFN-4 skips the training.** I gave it 100,000 simulated sessions and it was ready to go. The catch is that it goes back through that table for every golfer. You can pay to have the table cached, but I haven’t tried that.

**CatBoost skips the hosted service.** It runs on my laptop and trains in anywhere from minutes to about an hour, depending on how much data I give it, but it needs both the averages and the training.

**The Bayesian model skips the mystery.** I can point to every assumption in it, and it trains in minutes. The catch is that I have to come up with those assumptions, and I kept them simple. For example, it treats the effect of every club change as a straight line.

It could read every swing, but I gave it each club’s averages and spreads because that keeps it fast. For a model this simple, they hold nearly everything it can use.

## How they did

I tested all four on 8,192 made-up golfers that none of them had seen. The score is how much of the possible improvement each one captured. If everyone kept their own club, that’s 0%. If an oracle, someone who knew for certain what the best possible club for each golfer was, picked for them, that’s 100%, which is worth about 3.8 strokes per 100 shots here. My network’s picks saved about 1.5 of those, so it scores 40%.

|  | Simulated sessions | Improvement captured |
| --- | --- | --- |
| Custom PFN | 6.4 million | 40% |
| CatBoost | 6.4 million | 38% |
| TabPFN-4 | 100,000 | 36% |
| CatBoost | 1 million | 36% |
| Bayesian model | 6.4 million | 34% |
| CatBoost | 100,000 | 28% |
| Custom PFN ignoring the swings, club specs only | 640,000 | 23% |

In my last post, the network captured 52% of the possible improvement. This test is harder, so the numbers are lower. Some club specs are missing, and two clubs with the same specs can play differently (e.g. the newest Callaway and TaylorMade driver in the same shaft, loft, etc.).

The gaps at the top are small. My network’s lead over TabPFN-4 is statistically significant, but its lead over CatBoost with the same amount of data isn’t. On predicting the shots themselves, TabPFN-4 tied it. CatBoost was slightly behind on carry and strokes gained, and tied on direction.

The Bayesian model came in a little behind the best version of each of the others. With the same amount of data, my network and CatBoost both beat it by a statistically significant margin. TabPFN-4’s 2 point lead isn’t statistically significant. The Bayesian model was also a little behind my network on predicting the shots.

For picking clubs, my network, the Bayesian model and the biggest CatBoost all had 6.4 million sessions to train on. TabPFN-4 got 100,000 because it charges by the size of the table. That cost about 160,000 tokens per model, and a million rows or more would have been about 4.7 million. It also goes back through the table for every golfer, so a bigger one would get expensive fast in a real product.

The extra data gives my network an edge over TabPFN-4, to be completely fair. When I trained a version on 256,000 sessions it only got 28%, so TabPFN-4 did more with less data.

TabPFN-4 was impressive overall. When it and CatBoost looked at the same 100,000 sessions, it beat CatBoost by about 9 points, with no tuning.

### When the launch monitor doesn’t tell you much

Launch monitors don’t all report the same things, so I also tested combinations of readings that none of the models had trained on. My network and TabPFN-4 handled them fine. The Bayesian model mostly did too, though it was a little too confident on one of them. CatBoost got way too confident.

The hardest was a monitor that only gives you ball speed and carry. For every model but CatBoost, the 80% ranges for how far offline the ball lands still held about 80% of the shots. CatBoost’s only held about half.

## What you’re signing up for

A model isn’t done when you build it, and topline performance is not the only consideration when selecting a model. Things happen in real life, and you have to react to them. There’s inevitably a mistake somewhere in how the simulator makes up golfers, maybe I want the network to evolve to include more on-course behavior, maybe launch monitors start measuring something brand new.

![A rough bar chart of the effort each model takes, split into work by hand and computer time. The custom PFN takes the most work to design and the most time to train and retrain, but skips averaging the swings and predicts almost instantly. TabPFN-4 needs no design or training, but the swings have to be averaged and it does the most work for every golfer. CatBoost needs the averaging and some training, and predicts almost instantly. The Bayesian model takes real work to design, then trains quickly and predicts almost instantly, but a new kind of session means changing the model by hand. A new launch monitor is a small job for all four.](./effort.png)

**The custom PFN is the slowest to change.** A new launch monitor usually just needs its column names matched up. Almost anything bigger means hours of retraining, but it can run overnight and no one is waiting on it in real time. After that, a prediction takes about 2 milliseconds on my laptop.

**TabPFN-4 is the fastest to change.** Swap in a new context table and you’re done. But every prediction depends on someone else’s service, and most of what you use on each request goes to the table, not the golfer. [Their terms](https://priorlabs.ai/terms) also let them use what you upload to improve their models unless you object, which matters once real people’s data is involved. I’ve only sent it made-up data, so it’s not an issue now.

**CatBoost is in between.** It’s just as fast as my network and quick to retrain. But like TabPFN-4, a new kind of session (say, clubs hit on different days) sends you back to rethink the averages.

**The Bayesian model puts the work on you.** It retrains in minutes and predicts almost instantly on my laptop, so you’re never waiting on the computer. You’re the slow part. For example, one fat iron shot lowers a club’s average and makes it look wild at the same time. The model has to be told those go together, or it blames the club. If clubs get hit on different days, you have to work out how a golfer changes from day to day and write that into the model. On the upside, when an answer looks off, you can track down the assumption behind it.

Fixing the simulator and checking the results is the same work for all four, and it can easily take longer than the retraining.

## So which one?

For the fitting tool, I’m sticking with the custom PFN. It scored the highest (barely), it holds up on launch monitors it hasn’t seen, it runs anywhere, and I like that it sees every shot. That last one isn’t showing up as a big performance difference yet. But an average can’t tell you that your toe strikes are also your short ones, and as the simulator gets more realistic I think that could turn into an edge.

If I had a new question and wanted to know if it was even answerable, I’d start with TabPFN-4. Getting that close with no training is hard to argue with.

CatBoost is a serious option too. With the same amount of data it picked clubs nearly as well as my network, and there’s no network to design. If I knew every golfer would use a launch monitor it had trained on, it would be hard to argue against.

The Bayesian model is the one I’d want if I had to explain every pick. It gives up a few points, but nothing about it is hidden.

The code and the full results are on [GitHub](https://github.com/amiles2233/GolfFittingPFN).
