---
title: Agent Pets
description: Tiny animated pixel art companions for Orca and Codex, reacting to what your coding agents are doing.
lang: en
translationKey: agent-pets
stack: ['Hugo', 'Python', 'Pillow', 'Web Components', 'GitHub Actions']
status: Live
year: 2026
role: Design, pixel art and development
hosting: GitHub Pages
repo: https://github.com/flrntvl/agent-pets
url: https://pets.flrntvl.dev/en/
cover: ../../../assets/projects/agent-pets/cover.gif
coverAlt: 'The top of the Agent Pets site: the title "Tiny pixel art companions for your agents" and three animated companions, a purple dragon, a tabby cat and a panda in a kimono.'
---

## The idea

[Orca](https://orca.dev/), a development environment for coding agents, can show a small animated companion in a corner of the screen. The companion follows the session: it gets busy while the agent works, waits when the agent needs you, and celebrates when the task is done. It is described in the `.codex-pet` format, the same as [Codex](https://openai.com/codex/).

Agent Pets is an evening side project: a collection of 11 original companions, and a site to show them, try them and download them.

## Pets drawn with code

Each pet is drawn by a Python script with Pillow, without any drawing software: a 48 × 52 pixel canvas, one layer per body part with an automatic outline, then a ×4 upscale without smoothing to keep the pixels sharp.

The format comes with constraints:

- a 1536 × 1872 pixel sheet, cut into 9 rows: one per animation (idle, running right and left, waving, jumping, failed, waiting, working, done);
- no pixel may touch the edge of its cell, or it bleeds into the next frame;
- every pet must stay readable from 60 to 360 pixels tall, the two ends of Orca’s size setting.

## The site

Each pet has its own page: try every state, resize it like in Orca, watch the 9 animations of its sheet and download the zip. Animations use Orca’s real timings, frame by frame, so the preview is faithful.

<video src="/projects/agent-pets/page.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="The page of Bloup Blue, a blue axolotl: switching between its states and resizing it with the slider."></video>

The "Preview in Orca" button opens a mock IDE window: the terminal and the worktree list follow the agent, from working to waiting to done. You can also drag the pet around to watch it run.

<video src="/projects/agent-pets/preview.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="The Orca preview: Bloup Blue floats in a mock IDE window whose terminal follows the agent’s states, then gets dragged around with the mouse."></video>

The site is built with Hugo, in English and French, without a JavaScript framework: two Web Components for the preview, and plain CSS for every other animation.

## Open to contributions

Anyone can submit their own companion with a pull request. A script checks every submission automatically (sheet size, cell edges, required fields), then the site is built with it, before any review.

## What’s next

More pets are on the way, and the site will keep evolving.
