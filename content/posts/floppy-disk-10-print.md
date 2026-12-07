---
title: "10 PRINT with Floppy Disks"
date: 2026-12-07T20:50:00+00:00
draft: false
tags: ['tech','retro','generative-art','python','art','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/floppies/labels.png"
---

Another one for the [generative art pile]({{< ref "snakes-and-squid.md" >}}). This time it's a riff on [10 PRINT]({{< ref "10print.md" >}}), the one-line program that prints a random `/` or `\` forever until the screen fills up with a maze.

`floppies.py`, now in my [fractals](https://github.com/alastairhm/fractals) repo, does the same thing with 3.5" floppy disks. Instead of choosing between two slashes, each cell picks one of four ways for a disk to face. The cut corner, the metal shutter and the label then make the pattern.

![A grid of mostly black 3.5 inch floppy disks facing random directions](/floppies/default.png)

## The disks

There are three kinds of disk in the box:

- **3.5" high density.** These make up most of the grid. Each has a shutter with its window, the insertion arrow, a write-protect tab (sometimes left open) and the HD hole.
- **Single density.** Every so often there's an older putty-coloured disk. It has no HD hole and a printed "1S" band across the label.
- **5.25".** Now and again a 2×2 group of cells is replaced by one big 5.25" disk. It has the hub, the index hole, the long head slot and the notches, and it faces a random direction like the rest.

![Close-up of a 3.5 inch disk, a single density disk and a 5.25 inch disk](/floppies/disk-types.png)

## Labels

By default the labels are just wobbly scribbles, but `--labels text` writes them by hand. Each disk is written in felt-tip marker or biro, with names like WORKBENCH 1.3, DO NOT ERASE!, MUM'S RECIPES and CANNON FODDER. Underneath there's often something like DISK 2 OF 5, a date from the early 90s or 720K. Now and then a disk has been relabelled, with the old name crossed out, and a few never got labelled at all.

![Floppy disks with handwritten labels](/floppies/labels.png)

## Colours

The classic palette is mostly black and grey disks with the odd coloured one, like a real disk box. There's also a rainbow palette, a single colour of your choice, and a light background with blank labels.

<table>
<tr>
<td><img src="/floppies/rainbow.png" alt="Floppy disks in rainbow colours"></td>
<td><img src="/floppies/mono.png" alt="Floppy disks all in navy blue"></td>
</tr>
<tr><td align="center">Rainbow</td><td align="center">Navy</td></tr>
<tr>
<td><img src="/floppies/blank-light.png" alt="Floppy disks with blank labels on a cream background"></td>
<td><img src="/floppies/more-5inch.png" alt="Floppy disks with lots of 5.25 inch disks"></td>
</tr>
<tr><td align="center">Blank labels</td><td align="center">More 5.25" disks</td></tr>
</table>

I did try a "proper" 10 PRINT mode, where every disk chose `/` or `\` and a line was drawn corner to corner across it, so the lines joined up into the classic maze. It worked, but it buried the disks under the lines, so it's gone.

## Trying it yourself

It's in the `floppies` folder of the [repo](https://github.com/alastairhm/fractals), and the README lists all the options:

```sh
git clone https://github.com/alastairhm/fractals
cd fractals
python3 -m venv python/.venv
source python/.venv/bin/activate
pip install -r python/requirements.txt

python floppies/floppies.py                          # 12x8 grid, classic colours
python floppies/floppies.py --labels text            # handwritten labels
python floppies/floppies.py --palette rainbow --gap 6
python floppies/floppies.py --palette mono --colour "#1f3a68"
python floppies/floppies.py --single 0.15            # more single density disks
python floppies/floppies.py --big 0.1 -o lots.png    # more 5.25" disks
```

It writes an SVG and a PNG. The handwritten labels use the free [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker) and [Caveat](https://fonts.google.com/specimen/Caveat) fonts if you have them installed.

As with the others, `--seed` gives you the same picture every time. Leave it out and you get a new box of disks.
