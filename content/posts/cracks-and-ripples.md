---
title: "Cracks and Ripples"
date: 2026-12-08T21:33:00+00:00
draft: false
tags: ['tech','generative-art','python','art','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/cracks-and-ripples/halftone-hub.png"
---

Two more for the [generative art pile]({{< ref "snakes-and-squid.md" >}}), after the [floppy disks]({{< ref "floppy-disk-10-print.md" >}}). Both are in my [fractals](https://github.com/alastairhm/fractals) repo: `ripples.py` turns one of my pen drawings into a generator, and `cracks.py` started from a picture of black rounded tiles split by orange cracks.

## Cracks

![Black rounded pieces split by orange cracks fanning out from a hub](/cracks-and-ripples/cracks.png)

`cracks.py` picks a random hub, a little off centre, and fires nine to fourteen rays from it out to the edges of a square, plus a couple of cuts straight across. The square is cut up along those lines. Then each piece is shrunk and has its corners rounded, using a pair of [Shapely](https://shapely.readthedocs.io/) buffers, so the background shows through as cracks.

The first version used full lines through the hub instead of rays. They all met at one point, which just left a big empty hole in the middle. Now each ray starts a little way behind its own point near the hub, so the rays cross each other there and leave a cluster of small pebbles. Most pictures also get a disc beside the hub, joined onto a neighbouring piece to make one round-ended wedge. That's what gives it the sunburst look.

I tried fatter cracks too, but at that width the pebbles in the middle disappear and the hub turns into one big orange splash, so the thin ones stayed as the default.

### Halftone

The fun part was shading the pieces with halftone dots. A screen of dots at 45° sits over the picture, clipped to the pieces, and each dot swells until it merges with its neighbours into solid colour. There are two ways to set how big the dots get:

- **hub:** pieces are pale dots near the hub and get solid further out, like a light shining from the middle.
- **edge:** each piece fades in from its edges and is solid in the middle, which makes the cracks look like they're glowing.

<table>
<tr>
<td><img src="/cracks-and-ripples/halftone-hub.png" alt="Cracked tiles shaded with halftone dots, pale near the hub and solid further out"></td>
<td><img src="/cracks-and-ripples/halftone-edge.png" alt="Cracked tiles with each piece fading in from its edges in halftone dots"></td>
</tr>
<tr><td align="center">--halftone hub</td><td align="center">--halftone edge</td></tr>
<tr>
<td><img src="/cracks-and-ripples/grid.png" alt="A 4 by 4 grid of small cracked tiles, each rotated at random"></td>
<td><img src="/cracks-and-ripples/cream.png" alt="Black cracked tiles fading in from their edges on a cream background"></td>
</tr>
<tr><td align="center">--grid 4</td><td align="center">Black on cream</td></tr>
</table>

`--grid 4` is the [10 PRINT]({{< ref "10print.md" >}}) version: a 4×4 grid of tiles, each one random and turned 0, 90, 180 or 270 degrees.

To pick favourites there's a contact sheet option, which renders a block of consecutive seeds and labels each one, so any of them can be made again at full size.

![Contact sheet of 16 cracked tiles in hub halftone, seeds 101 to 116](/cracks-and-ripples/sheet.png)

## Ripples

![Black field of cream rounded tiles with clusters of concentric ripple circles](/cracks-and-ripples/ripples.png)

`ripples.py` is based on a pen drawing of mine: a black field of rounded tiles broken up by clusters of concentric ripples, drawn slightly wobbly and off-centre as if by hand. The tiles shrink to dots as they crowd the ripples. In one patch, grown in from the edge, the tiles swell until they dissolve into bare paper, with fine ink lines bleeding out along the grid.

There are three extras, each with its own random numbers, so a seed gives the same drawing with or without them:

- `--foxing` ages the paper like an old map or book, with a yellowed tone, darker edges and rusty spots.
- `--torn` puts the sheet on a dark desk and tears its edges, from nearly clean to ragged.
- `--monster` adds a sea monster built from random parts in a clear patch of tiles. Most are serpents, with one to three humps, sometimes more than one head, and any of spikes, stripes, horns, fangs and extra eyes. The rest are krakens. If there's no room for one, it's left out.

<table>
<tr>
<td><img src="/cracks-and-ripples/foxed.png" alt="Ripples drawing on aged paper with brown foxing spots"></td>
<td><img src="/cracks-and-ripples/serpent.png" alt="Torn, foxed sheet with a spiky sea serpent rising from the tiles"></td>
</tr>
<tr><td align="center">--foxing 0.6</td><td align="center">--torn --monster --foxing 0.5</td></tr>
</table>

![Torn, foxed sheet with kraken tentacles rising from the tiles](/cracks-and-ripples/kraken.png)

## Trying them yourself

They're in the `cracks` and `ripples` folders of the [repo](https://github.com/alastairhm/fractals), and the README lists all the options:

```sh
git clone https://github.com/alastairhm/fractals
cd fractals
python3 -m venv python/.venv
source python/.venv/bin/activate
pip install -r python/requirements.txt

python cracks/cracks.py                               # one tile, black on orange
python cracks/cracks.py --halftone hub --svg          # halftone, plus an SVG
python cracks/cracks.py --grid 4                      # 10 PRINT style grid
python cracks/cracks.py --halftone hub --sheet 4x4 --seed 101 -o sheet.png

python ripples/ripples.py --seed 7
python ripples/ripples.py --torn --monster --foxing 0.5
```

As with the others, `--seed` gives you the same picture every time. Leave it out and you get a new one.
