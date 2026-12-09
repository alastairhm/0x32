---
title: "Falling Floppies"
date: 2026-12-09T14:15:00+00:00
draft: false
tags: ['tech','retro','generative-art','javascript','art','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/floppies/falling.png"
---

The [floppy disk 10 PRINT]({{< ref "floppy-disk-10-print.md" >}}) picture made a still image of a disk box. This version runs in the browser and fills the box as you watch.

Disks fall slowly from the top and stack up from the bottom, a bit like Tetris with a box of old disks. When the screen is full it holds for ten seconds, then the floor gives way, every disk tumbles off the bottom and it starts again with a new random box.

<iframe src="/floppies/falling.html" title="Floppy disks falling and stacking up" loading="lazy" style="width:100%;aspect-ratio:16/10;border:0;border-radius:6px;background:#14161a"></iframe>

It works better [full screen](/floppies/falling.html). Move the mouse or tap and a small bar appears in the top left, where you can switch between the classic and rainbow colours and between scribbled labels, handwritten names and blank labels.

![A screen completely filled with 3.5 inch and 5.25 inch floppy disks](/floppies/falling.png)

## How it works

The drawing is a straight port of `floppies.py` from SVG strings to the canvas. The shapes, colours, disk names and the odd putty-coloured single density disk are all the same. Each disk is drawn once, already turned to one of its four random directions, into its own small canvas. After that the animation only has to copy those pictures around, so it stays smooth even with a hundred or more on screen.

Each disk picks a random column and falls into the next free slot in it. A column takes one disk at a time, so nothing lands in mid air on top of a disk that's still falling. Every so often a 5.25" disk drops in. It needs two neighbouring columns of the same height with room for two more rows, so it always lands on a flat spot and takes up a 2×2 block, as it does in the still version.

The disk size depends on the screen, and the drop rate is worked out from the number of slots, so a full screen takes about half a minute whether it's a phone or a big monitor. If your system is set to reduce motion, the box is just filled straight away.

It's a single HTML file with no libraries, apart from the two Google fonts for the handwritten labels. View source to see all of it.
