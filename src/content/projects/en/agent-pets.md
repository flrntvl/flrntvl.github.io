---
title: Agent Pets
description: Tiny animated pixel art companions reacting to what your coding agents are doing, for Orca, Codex and any tool that reads the .codex-pet format.
lang: en
translationKey: agent-pets
stack: ['Hugo', 'Python', 'Pillow', 'Web Components', 'GitHub Actions']
status: Live
year: 2026
date: 2026-12-11
updated: 2026-12-13
role: Design, art direction and development, with Claude Code
hosting: GitHub Pages
repo: https://github.com/flrntvl/agent-pets
url: https://pets.flrntvl.dev/en/
coverSprites:
  - { sheet: ../../../assets/projects/agent-pets/pets/bloup.webp, row: 0, frames: 6, duration: 1600, caption: Idle }
  - { sheet: ../../../assets/projects/agent-pets/pets/braise.webp, row: 7, frames: 6, duration: 900, caption: Working }
  - { sheet: ../../../assets/projects/agent-pets/pets/timini.webp, row: 6, frames: 6, duration: 1100, caption: Waiting for you }
  - { sheet: ../../../assets/projects/agent-pets/pets/bambou.webp, row: 8, frames: 6, duration: 1100, caption: Done }
coverAlt: 'Four Agent Pets companions, each in one state of the agent: an axolotl at rest, a dragon working, a cat waiting for you and a panda celebrating a finished task.'
---

## The idea

[Orca](https://orca.dev/), a development environment for coding agents, can show a small animated companion in a corner of the screen. The companion follows the session: it gets busy while the agent works, waits when the agent needs you, and celebrates when the task is done. It is described in the `.codex-pet` format, the same as [Codex](https://openai.com/codex/): Agent Pets companions work in Orca, in Codex and in any tool that reads this format.

Agent Pets is an evening side project: a collection of 13+ original companions, a site to show them, try them and download them, and everything you need to make your own.

## Pets drawn with code

The pets in the collection are drawn by a Python script with [Pillow](https://github.com/python-pillow/Pillow), without any drawing software: a 48 × 52 pixel canvas, one layer per body part with an automatic outline, then a ×4 upscale without smoothing to keep the pixels sharp.

That code ships with every pet: its `draw.py` file describes the character and its 9 animations, on top of a small shared toolkit: canvas, outlines, colours and shared effects (speech bubble, hearts, sparks, fireworks…). A pose is just a dictionary: the shape of the eyes, where the arms are, which effects to show. A script then puts all the poses together into a sheet. A colour variant takes a few lines: it reuses another pet’s drawing and only changes its palette.

The format comes with constraints:

- a 1536 × 1872 pixel sheet, cut into 9 rows: one per animation (idle, running right and left, waving, jumping, failed, waiting, working, done);
- no pixel may touch the edge of its cell, or it bleeds into the next frame;
- every pet must stay readable from 60 to 360 pixels tall, the two ends of Orca’s size setting.

The build script reports any frame that touches the edge of its cell, and renders previews at 60, 180 and 360 pixels, on light and dark backgrounds.

![Bloup Blue in four of its states, at 60, 180 and 360 pixels tall, on a light background on the left and a dark one on the right.](../../../assets/projects/agent-pets/sizes.png)

## The site

Each pet has its own page: try every state, resize it like in Orca, watch the 9 animations of its sheet, read the script that drew it and download the zip. Animations use Orca’s real timings, frame by frame, so the preview is faithful.

<video src="/projects/agent-pets/page.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="The page of Bloup Blue, a blue axolotl: switching between its states and resizing it with the slider."></video>

The "Preview in Orca" button opens a mock IDE window: the terminal and the worktree list follow the agent, from working to waiting to done. You can also drag the pet around to watch it run.

<video src="/projects/agent-pets/preview.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="The Orca preview: Bloup Blue floats in a mock IDE window whose terminal follows the agent’s states, then gets dragged around with the mouse."></video>

A gallery lets you search the pets and filter them by kind. Each page shows when the pet was added and last updated, read from the git history, and the versions of the same pet link to each other.

![The Agent Pets gallery: a search field, a kind filter, a sort by date added, then the cards of Bouboule, Timini v2, Santa and Bambou with their download button.](../../../assets/projects/agent-pets/gallery-en.png)

To install a pet, unzip its file. In Orca, open the Pet menu in the status bar, choose “Import .codex-pet bundle…” and select the folder. In Codex, copy the folder into your pets folder, then go to Settings, Pets, Refresh.

The site is built with [Hugo](https://github.com/gohugoio/hugo), in English and French, without a JavaScript framework: a few [Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components) (preview, gallery…) and plain CSS for the animations.

## Making your own pet

The easiest way is to start from the closest existing pet, in a clone of the repo. A script copies it under a new name, with fields to fill in, and draws a first sheet. You then change its `draw.py` step by step: palette first, then shapes, then what it does in each state, rebuilding the previews along the way. The scripts need Pillow, installed once in a virtual environment:

```bash vars="id=fox; name=Fox; handle=your-handle"
$ python3 -m venv .venv && source .venv/bin/activate
$ pip install -r requirements.txt
$ python3 scripts/new_pet.py <id> --from timini --name <name> --author <handle>
$ python3 scripts/build_pet.py <id> --preview
```

To try it in Orca along the way, `python3 scripts/build_pet.py <id> --out <folder>` writes a folder ready to import, leaving the repo’s pet untouched.

You can also write a `draw.py` from scratch, or draw the sheet by hand in your favourite pixel art tool, without a single line of code.

### With a coding agent

The repo also comes with a skill, `create-pet`, that captures the method used to draw the site’s pets with Claude Code. Start it with `/create-pet`, or just describe your character, for instance "a small fox who juggles while my agents work, naps while they wait for me, and does a backflip when it’s done". The agent asks its questions, starts from the closest pet, shows you the face before animating it (that’s where most tweaks happen), then animates each row and shows you the result before calling it done.

The skill also keeps the lessons from the first pets: no text or UI symbols, effects that never hide the face, shapes simple enough to stay readable at 60 pixels. Claude Code finds it on its own in the repo, and any other agent can follow the same file.

## Open to contributions

Anyone can submit their own companion with a pull request. A script checks every submission automatically (sheet size, cell edges, required fields and, for a pet drawn in code, that the sheet is exactly what its `draw.py` draws), then the site is built with it, before its code is even reviewed.

The code of the scripts and the site is under the [MIT](https://github.com/flrntvl/agent-pets/blob/main/LICENSE) license. The pets, their `draw.py` included, are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), unless their `meta.json` says otherwise: you can reuse and change them, as long as you credit their author.
