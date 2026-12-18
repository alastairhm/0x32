---
title: "Snake Pit Screensaver"
date: 2026-12-18T22:00:00+00:00
draft: false
tags: ['tech','retro','mac','generative-art','javascript','art','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/snake-saver/full.png"
---

Old Macs had the best screensavers. After Dark gave us Flying Toasters, fish tanks and all sorts of nonsense that played on a black screen while the CRT had a rest. Screensavers stopped being needed once screens stopped burning in, but I still like the idea of a picture that slowly builds itself while you're away from the desk.

So here's a screensaver made from the snakes in [Snakes, Squid and LEGO]({{< ref "snakes-and-squid.md" >}}). In `maze_walk.py` the snakes are a still picture of random walks that wander until they get boxed in. This version lets you watch them do it.

<iframe src="/snake-saver/snakes.html" title="Striped snakes crawling across a black screen" loading="lazy" allow="fullscreen" style="width:100%;aspect-ratio:16/9;border:0;border-radius:6px;background:#000"></iframe>

It works best [full screen](/snake-saver/snakes.html). Press F once it's open, then leave it alone.

![A black screen packed with striped snakes, most of them greyed out, with a few bright live ones still moving](/snake-saver/full.png)

## The rules

Each snake hatches in a clear spot and crawls one square at a time. About half the time it carries straight on, otherwise it turns at random, and it never crawls over its own body. Then one of three things happens:

- **It gets stuck.** If it has nowhere to go, it shuts its eyes and fades to grey.
- **It crashes.** If it heads for another snake, it usually swerves, but now and then it doesn't. There's a starburst, its eyes turn into crosses and it greys out.
- **It eats.** If the other snake is smaller, alive or dead, it gets swallowed whole. A lump slides down the eater's body and it gets longer. The space the meal took up is cleared, so new snakes can hatch there.

Snakes grow until they reach a length limit and after that they crawl along, tail following head. Once the screen is full and every snake has died, the finished maze stays up for a few seconds, then fades and a new pit starts.

![Early in a round, bright snakes spreading out with lots of black space between them](/snake-saver/early.png)

Move the mouse and a panel appears in the bottom left. From there you can change the number of snakes, their speed and size, how straight they go, how reckless they are near each other, the length limit, and the colours (one per snake, a rainbow along each body, or plain white). R restarts, Space pauses and H hides the panel. Your settings are remembered in the browser.

## The code

It's a single HTML file with no libraries, about 500 lines. You can [view it here](/snake-saver/snakes.html) with View Source or save it and open it locally.

The drawing is a port of `render_snakes()` from `maze_walk.py` to the canvas. The path is smoothed with Chaikin corner cutting, resampled into evenly spaced points, and drawn as round-capped strokes that taper at the tail and stripe along the body. The head is an ellipse with two eyes and a tongue that now flicks in and out.

The screen is a grid with a gap of one square between cells, the same spacing as the still pictures. Every square records which snake owns it. A snake claims the next square as soon as it starts moving into it, so two snakes going for the same spot can't both get it. This is where each snake decides what to do next:

```js
function choose(s, now) {
  const [x, y] = s.path[s.path.length - 1];
  const free = [], others = [], prey = [];
  for (const d of DIRS) {
    const nx = x + d[0], ny = y + d[1];
    if (!inside(nx, ny)) continue;
    const o = owner[idx(nx, ny)];
    if (o === -1) free.push(d);
    else if (o !== s.id) {
      others.push(d);
      const v = byId.get(o);
      if (v && sizeOf(v) < sizeOf(s)) prey.push(d);         // smaller snake next door: food
    }
  }
  const all = free.concat(others);
  if (!all.length || (!free.length && !prey.length && rand() >= S.reckless)) return die(s, "stuck", now);
  let nd = (prey.length && rand() < 0.5) ? pick(prey)         // hungry: go for it
         : (all.includes(s.dir) && rand() < S.straight) ? s.dir : pick(all);
  if (prey.includes(nd)) {
    eat(s, byId.get(owner[idx(x + nd[0], y + nd[1])]), now);
  } else if (others.includes(nd)) {
    if (rand() < S.reckless || !free.length) {                // BONK
      s.dir = nd;
      s.bump = [x + nd[0], y + nd[1]];
      return die(s, "crashed", now);
    }
    nd = (free.includes(s.dir) && rand() < S.straight) ? s.dir : pick(free);
  }
  s.dir = nd;
  s.target = [x + nd[0], y + nd[1]];
  owner[idx(s.target[0], s.target[1])] = s.id;                // claim it now so others bash into it
}
```

Between squares, the head slides smoothly towards its target, and once a snake is at full length the tail slides after it. Dead snakes get drawn once into a second, hidden canvas and copied onto the screen each frame, so a screen full of hundreds of corpses costs no more than an empty one. When a dead snake gets eaten, that layer is redrawn without it.
