---
title: "Floppy Match 3D"
date: 2027-01-01T20:55:00+00:00
draft: false
tags: ['tech','retro','gaming','javascript','threejs','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/floppies/match-3d.png"
---

Floppy Match has gone 3D. It's the same timed match-three, but now the disks are solid, with metal shutters that slide open when you pick one up: **[play Floppy Match 3D](https://alastairhm.github.io/floppy-match/3d/)**.

![A beige tray holding an 8 by 8 board of 3D floppy disks, with a row of unlocks above it](/floppies/match-3d.png)

The [original]({{< ref "floppy-match.md" >}}) is still there and hasn't changed. The scoring, clock, unlocks and sounds are the same in both, so that post covers how to play.

## What's different

The board is now a beige PC case on a Workbench blue background. New disks drop out of a slot at the top, and a drive light flickers while they're moving. Cleared disks spin up towards you and throw off chips of plastic. The USB sticks have a blinking light and the hard disks have a platter with a moving arm.

When the clock runs out, the whole lot falls out of the tray.

![Floppy disks tumbling out of the tray under the words Time's up!](/floppies/match-3d-timeup.png)

A few things play differently too:

- **Unlocks on show:** the five unlocks sit in a row above the board, greyed out until you reach the score for each one. A bar along the top of the tray shows how close the next one is.
- **Specials survive a reshuffle:** in the original, running out of moves cost you any 5¼" disks, USB sticks and hard disks on the board. Here they stay where they are and only the ordinary disks change.
- **Two specials side by side count as a move:** you can always drag them together, so the board won't reshuffle while you have a pair.
- **Keyboard controls:** arrow keys to move, Space to pick up a disk, then an arrow to swap it.

## How it works

It's built with [Three.js](https://threejs.org/), which draws the 3D but leaves the game itself up to you. That suited this, because the game already existed. The code for matches, specials, scoring and sound came across from the 2D version nearly untouched, and only the drawing was replaced.

The disks still go back to the original `floppies.py` drawings. Each label is drawn on a small canvas as before, then used as the picture on the front of a 3D shape with the same cut corner. The shutter is a separate piece of metal that slides across the front.

It's still one HTML file with no build step, though it does load Three.js from a CDN. The source is in the `3d` folder of the [floppy-match repo](https://github.com/alastairhm/floppy-match).
