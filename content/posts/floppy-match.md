---
title: "Floppy Match"
date: 2026-12-10T21:00:00+00:00
draft: false
tags: ['tech','retro','gaming','javascript','claude','ai','vibe-coding']
categories: ['Technical']
featured_image: "/floppies/match.png"
---

[Falling Floppies]({{< ref "falling-floppies.md" >}}) filled the screen with a box of old disks. The obvious next step was to sort them, so it's now a game: **[play Floppy Match](https://alastairhm.github.io/floppy-match/)**.

![An 8 by 8 board of coloured 3.5 inch floppy disks](/floppies/match.png)

It's a timed match-three, like Bejeweled with a disk box. Swap two neighbouring disks to line up three or more of a colour. They clear, score points, and new disks fall in from the top. Chains multiply the score.

## Beating the clock

You get five minutes. Every disk you clear puts time back on the clock, 2 seconds each at first, but that bonus halves every minute you play and the clock never goes above 5:00. So it starts generous and gets mean.

## Unlocks

As the score climbs, more of the old storage cupboard turns up:

- **2,000:** four of a colour in a 2×2 square becomes a 5¼" disk. Match next to it and it head crashes, taking out the 4×4 block around it.
- **3,000:** orange disks join the box, worth a bit more.
- **4,000:** a T shape makes a USB stick, which wipes its whole row or column when you match it.
- **5,000:** five in a line makes a hard disk. Match it and it formats every disk of its colour.
- **6,000:** teal disks arrive.

Drag any two specials onto each other and both go off at once, and specials caught in a blast set each other off too.

## Sound

Version 1.0.0 added sound, and none of it is recorded. Every effect is made in the browser with the Web Audio API from oscillators and filtered noise. Most of it is meant to sound like a disk drive: head-step clicks when you select and swap, the motor hum and chatter of FORMAT C:, a grinding scrape for a head crash, and a 5¼" drive reading the disk when one gets made. The match sound climbs the scale as a combo builds, and the clock ticks for the last 30 seconds. If it gets too much, there's a Sound on/off button.

It's still a single HTML file with no libraries, apart from Google Fonts. The start screen is the Falling Floppies animation, and the disk drawings come all the way from the original `floppies.py`. The source, rules and changelog are in the [floppy-match repo](https://github.com/alastairhm/floppy-match).
