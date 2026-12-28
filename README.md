# Quick Read

A pixel-art football game about reading the defense and throwing on time. It is a personal, unofficial add-on to [QB Dimes](https://qbdimes.io), copyright 2026 QB Dimes. Not affiliated with QB Dimes or the NFL.

This repo holds only the add-ons. The original game's code is not here: `serve.mjs` loads its public files when you run it and keeps them in memory.

## Play

[joshuxchn.github.io/quickread](https://joshuxchn.github.io/quickread/)

That page is `docs/index.html`: a full game with its own engine, in one file. It needs no server and loads nothing from other sites. The files below are the older add-on version.

## Run the add-on version

Node 18 or newer:

```bash
node serve.mjs
```

Then open the address it prints.

## What is added

| File | About |
|---|---|
| [VERSUS.md](VERSUS.md) | Player vs Computer, levels, the Mike Macdonald defense |
| [CONTROLS.md](CONTROLS.md), [POCKET.md](POCKET.md) | Throwing and moving |
| [PLAYS.md](PLAYS.md), [MOTION.md](MOTION.md) | Plays, runs, play action, motion |
| [FRONTS.md](FRONTS.md) | Blitzes and stunts |
| [STARS.md](STARS.md) | Star players |
| [BODIES.md](BODIES.md), [MOVEMENT.md](MOVEMENT.md), [RETRO.md](RETRO.md) | How players move and are drawn |
| [GRADES.md](GRADES.md) | Grades and QBR |
| [BRAND.md](BRAND.md), [LOOK.md](LOOK.md) | Name and look |
