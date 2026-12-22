# Design

The design system of flrntvl.dev as it stands: principles, tokens, layout, components and the
decisions behind them. The source of truth is the code (`src/styles/`, `src/components/`); this
file explains it and records what was decided. Update it with any change to the look of the site.

## Principles

- **Quiet and square.** Black and white, no rounded corners, 1 px borders instead of shadows.
  The content (commands, projects) carries the personality, not decoration.
- **One centered reading column** on every page, 800 px wide. Only a project cover and the
  table of contents go beyond it.
- **Every visual device means something.** Colors, lines and labels each have one role
  (see [Color](#color)); nothing is there only to decorate. One seasonal exception: the
  [seasonal decor](#seasonal-decor) of the home page, in December and on 1 January.
- **Same rule on every screen.** A component looks the same on a phone and a desktop, only
  tighter; it does not switch to another layout.
- **Readable without JavaScript.** Scripts in `src/scripts/` only enhance the page.
- **Accessible**: keyboard navigation, visible focus, ARIA on widgets, contrast of at least
  4.5:1 for text, reduced motion respected.

## Color

Tokens in `src/styles/tokens.css`. Never hard-code a color: use a token, or `color-mix()` of a
token. Every change must work in both themes.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#fafaf8` | `#0e0e10` | Page background |
| `--fg` | `#18181a` | `#ededeb` | Text; **where the visitor is** (current page, current section, checked option); primary button |
| `--muted` | `#5f5f66` | `#a0a0a8` | Secondary text, labels, details, the `$` of commands, footnote markers |
| `--line` | `#e6e5e1` | `#26262b` | Every border and separator |
| `--surface` | `#f1f0ec` | `#18181b` | Inline code, the project cover frame, hovered icon buttons |
| `--accent` | `#2b54c9` | `#8ea9ff` | **What reacts to the visitor**, only (see below) |
| `--underline` | `--fg` at 18 % | `--fg` at 28 % | Resting underline of links in running text |
| `--warn` | `#b42318` | `#ff8a7a` | Risk: "Irreversible" in lists, the "Warning" row of a cheatsheet |
| `--c-str` | `#0e7a3e` | `#7ee2a8` | Code: strings, flags |
| `--c-num` | `#6e40c9` | `#c4b5fd` | Code: numbers, constants |
| `--c-kw` | `#8f5200` | `#e8b26a` | Code: keywords |
| `--scrim` | black 28 % | black 62 % | Behind dialogs |

The theme is `data-theme="light|dark"` on `<html>`, set before the first paint; without
JavaScript, the theme follows the device (`prefers-color-scheme`).

### The accent rule

Blue means one thing: **this reacts to you**. It appears only during an action:

- hover: links, list rows (title), the underline of a text link;
- keyboard focus: the 2 px outline of `:focus-visible`;
- the result selected with the keyboard in the search dialog;
- typing: fill-in fields in commands, the caret, the text selection, the focused filter.

**Where the visitor is uses `--fg`**, not the accent: the current page in the header (a 2 px
line), the current section in the table of contents (a 2 px line), the checked option of the
appearance menu. Decoration never uses the accent: code keywords have `--c-kw`, the prompt and
footnote markers are `--muted`, highlighted code lines are a light `--fg` tint.

## Typography

Fonts are self-hosted at build time from Fontsource (`astro.config.mjs`).

| Variable | Font | Weights | Use |
| --- | --- | --- | --- |
| `--ui`, `--body` | Inter | 400, 500, 600 | Interface and running text |
| `--code` | Geist Mono | 400, 500 | Code, and every button, chip, badge, breadcrumb, small label and date |
| `--serif` | Newsreader italic | 400 | The second line of the home title only |

| Element | Size / line height | Weight |
| --- | --- | --- |
| Home title | 56 px / 1.04 (40 px on phones), −0.035em | 500 |
| Page title (`.page-title`, content `h1`) | 48 px / 1.05, −0.035em | 500 |
| Page intro (`.page-intro`) | 18 px / 1.6, max 600 px | 400 |
| Running text (`.prose`) | 17 px / 1.75, paragraphs 28 px apart | 400 |
| `h2` in content | 22 px / 1.25, −0.015em | 500 |
| `h3` in content | 18 px | 500 |
| List row title | 18 px (articles, home feed), 15 px (cheatsheets, projects) | 500 |
| Code blocks | 13.5 px / 1.7 | 400 |
| Buttons, chips | 13 px mono | 500 |
| Details lines in lists, dates in lists | 12–13 px mono | 400 |
| Dates line of a content page | 13 px | 400 |

- Sentence case everywhere; no all-caps labels.
- Headings use `text-wrap: balance`, paragraphs and list items `text-wrap: pretty`.
- French content gets non-breaking spaces before `: ; ! ? »` and after `«` automatically
  (`src/markdown/french-spacing.ts`).

## Layout

- **Column**: `--column: 800px`, centered. `.container-narrow` (lists, home, 404) and
  `.reading` (articles, cheatsheets, projects) both use it; `.container` (header, footer) is
  1120 px wide.
- **Side padding**: 32 px, 16 px on phones.
- **Reading pages** (`.reading`): a three-column grid with the text in the middle. From
  1410 px wide, the table of contents sits in the right margin (220 px, 48 px from the text,
  sticky); below, it folds above the text (`TocMobile`).
- **Project cover**: the only element wider than the column, up to 1056 px.
- **Vertical rhythm**: pages have 88 px above and 104 px below their content.

### Breakpoints

| Width | What changes |
| --- | --- |
| ≤ 600 px | Phone: 16 px padding, smaller titles, label / value rows keep a 96 px label column, code blocks have less padding |
| ≤ 700 px | Project sprite cover: two pets per row, smaller |
| ≤ 1080 px | Header: navigation and tools move into the mobile menu |
| ≥ 1410 px | Table of contents in the right margin |

## Shape and lines

- `border-radius: 0` everywhere (set globally), with one exception: the About page photo is
  round.
- No shadows. Separation is a 1 px `--line` border, or a change to `--surface`.
- Lists are rows separated by a top border, closed by a bottom border.

## Components

### Header and footer

- **Header**: logo, navigation (14 px, `--muted`; the current page in `--fg`, 500, with a 2 px
  line on the header's bottom border), search button (220 px, opens the search dialog),
  FR / EN switch, appearance menu (Device / Light / Dark). Below 1080 px: search and menu icons.
- **Footer**: © and legal notice on the left; GitHub · LinkedIn · X (Twitter) · RSS, then a
  "Shortcuts" button (`?`) on the right. The shortcuts button is hidden on touch screens.

### Buttons

- `.btn`: 36 px high, 1 px border, mono 13 px / 500; its click area is extended to 44 px.
- `.btn-primary`: filled with `--fg`, text in `--bg`; slightly transparent on hover.
- Header buttons (`.hdr-btn`) and icon buttons follow the same 36 / 44 px rule.

### Links

| Kind | Look | Where |
| --- | --- | --- |
| Text link (`.text-link`, `.prose a`) | `--fg`, 3 px underline in `--underline`, accent underline on hover | Running text, home intro |
| Discreet link (`.link-underline`) | 1 px underline at 40 % of the text color | Small links in details |
| Plain link | No underline, accent on hover | Navigation, footer, rows |
| Arrow link | `Arrow.astro` after the label (→, ↗ external, ←), nudged on hover | "See all", buttons to other sites |

### Lists

- **Row** (`.row`): date on the left (104 px, mono), then title, description and a details
  line. Articles and the home feed ("Latest updates").
- **Compact row** (`.cs-row.stacked`): title, description, details line. Cheatsheets and
  projects.
- **Details line**: mono 12 px, items joined by "·" with `DotList` / `DotItem`: an item never
  breaks, and the "·" stays with the next item when a line wraps. A risk is written in
  `.warn-text` ("Irreversible"), not framed.

### Content page header

Every content page (article, cheatsheet, project) opens the same way: breadcrumb, title, the
description (cheatsheets and projects), then **one dates line** (`PageMeta.astro`) in 13 px
`--muted`: "Published on 15 Nov 2026 · Updated on … · 4 min read". "Updated" only appears when
the content has an update date; an article adds its tags at the end. On phones the "·" are
hidden and the items wrap.

Publication and update dates and the reading time always live in this line, never in the
label / value rows below: the rows describe the content (what it runs on, how it was built),
the line says when it was written. The date a cheatsheet was tested stays in "Tested on": it
is about the commands.

### Label / value rows

`.stack` inside a `<dl>`: label in `--muted` (140 px column, 96 px on phones), value on the
right; rows separated by a top border. Used for a cheatsheet's details (Warning, Systems,
Tested on) and a project's details (Role, Stack, Hosting). The "Warning" row is in `--warn`,
600.

### Code blocks

`src/markdown/code-blocks.ts`, `src/styles/code.css`, `src/scripts/prose.ts`.

- **One layout on every screen**: a thin header (32 px) with the label on the left (language,
  `terminal`, or a file name) and "copy" on the right, on the same background as the code, a
  1 px line under it. No grey bar.
- The leading `$ ` of a command is shown in `--muted` and never copied. `terminal` blocks (sample
  output) have no copy button.
- **Fill-in values** (`vars="name=example"`): each `<name>` in the command is an input typed in
  place, tinted with the accent, dashed underline; fields of the same name stay in sync; the copy
  button copies the filled-in command. A tooltip ("Click to type your value (e.g. 498)") shows on
  hover and keyboard focus. Without JavaScript, `<name>` stays readable.
- Highlighted lines (`{2-4}`): a light `--fg` tint.

### Table of contents

"On this page": section links in `--muted`; the section being read in `--fg` with a 2 px
`--fg` line on its left. In the margin from 1410 px, folded above the text below.

### Footnotes

The call (¹) is a mono superscript in `--fg`, accent on hover; notes are listed under a
"Notes" heading in 14 px `--muted`, with `--muted` numbers and a ↩ back link. The targeted note
gets a light `--fg` tint.

### Project cover

Either an image (`cover`), framed with a 1 px border, or an animated pixel-art cover
(`coverSprites`, `SpriteCover.astro`): pets from `.codex-pet` sprite sheets, each playing one
row with a mono caption, on `--surface`, pixel-sharp (`image-rendering: pixelated`). The whole
cover is one image for screen readers (`coverAlt`).

### Dialogs

Search (Pagefind, up to 660 px wide), keyboard shortcuts and the appearance menu: 1 px border,
no shadow, `--scrim` behind dialogs, closed with Escape.

### 404

One page for both languages (GitHub Pages serves a single `404.html`): French by default, the
English text shown under `/en/`. "Back to home" (primary button) and "Search".

### Favicon

The initials FV in light geometric capitals (`#ededeb`) on a dark square (`#18181b`), the same
in both themes so it stands out on light and dark tab bars. No accent: blue means "reacts to
you". Drawn on a 16-unit grid with straight edges on whole or half units, so it is sharp at
32 px (retina tabs) and nearly so at 16 px. `public/favicon.svg` is the source;
`favicon.ico` (16 and 32 px) and `apple-touch-icon.png` (180 px) are rendered from it.
Browsers cache favicons for a long time, apart from the page: when the icon changes, bump the
`?v=` of the three links in `src/layouts/Base.astro`. In December and on
1 January, every page shows `public/favicon-christmas.svg` or `public/favicon-new-year.svg`
instead (see [Seasonal decor](#seasonal-decor)): redraw them too.

### Link preview image

The image shown when a link is shared (Slack, LinkedIn, X…): 1200 × 630, the size every
network shows without cropping. The default one, `src/assets/og/default.png`, is the home
title on the light theme: the favicon and `flrntvl.dev` in mono `--muted` above a 1 px
`--line`, then "Florent Val" (Inter 500) and "Software engineer" (Newsreader italic), 104 px.
No accent. It has no text in a given language, so it serves both. It is used by the pages
that have no image of their own: home, lists, About, legal notice.

The PNG is committed. It is drawn by `scripts/og-image.mjs` from `tokens.css` and the site's
fonts: after a change to either, run `npm run build`, then `node scripts/og-image.mjs`. Its
URL is hashed at build time, so networks fetch the new image instead of a cached one.

Articles, cheatsheets and projects get an image of their own, drawn at build time
(`src/lib/og-image.ts`, served under `/og/`): the same top line, with the kind of page at the
right in mono `--muted` ("Projet", "Cheatsheet · Shell"), then the title (Inter 500, 96 px,
smaller as it grows, three lines at most) and the description (Inter 400, 30 px, `--muted`,
two lines at most). Light theme, no accent.

A project's image depends on its cover (`src/lib/og-content.ts`):

- a `cover` at least 1200 × 630 and between 1.6:1 and 2.3:1 is used as it is, cropped to
  1200 × 630;
- `coverSprites` in the .codex-pet format put the pets on the right, in a 2 × 2 grid (four
  at most, first frame of each row, at their own size so the pixels stay sharp), with the
  title (two lines) and the description (four lines) on the left;
- otherwise, or when a cover does not suit (too small, square, portrait, panorama), the
  project gets the plain image, like a cheatsheet.

These images follow the content: nothing to run by hand. Their URL holds a hash of what they
show, so a new title gives a new URL. After a change to the drawing itself, bump
`DESIGN_VERSION` in `src/lib/og-image.ts` so that networks fetch the new images.

### Seasonal decor

Home page only (French and English), except the favicon, on the visitor's clock, every year:

| Decor | When | Garland | Behind the text | Footer |
| --- | --- | --- | --- | --- |
| Christmas | 1 December 00:00 to 31 December 23:59 | Red, gold and green lights, holly | Falling snow | Snowy hills, firs, a star |
| New Year | 1 January, 00:00 to 23:59 | Gold and silver lights, stars | Fireworks | Snowy city with lit windows, a clock at midnight, the new year in golden digits |

`src/lib/season.ts` has the dates, `src/scripts/seasonal-decor.ts` shows the right decor,
`src/scripts/decor/` draws it (only downloaded when it shows), and `SeasonalDecor.astro` has
its styles.

- **Pixel art** on a 2 px grid, with small square lights and square flakes and sparks.
- **Icons**, on a 1 px grid. They come and go with the decor, except the one of the setting:

  | Decor | Theme button | Setting | Search | Project | Cheatsheet | Article |
  | --- | --- | --- | --- | --- | --- | --- |
  | Christmas | Sun and moon in a Santa hat | Fir | The usual one | Gift | Candy cane | Letter |
  | New Year | Sun and moon in a party hat | Firework | Sparkler as the handle (desktop only) | Popper | Sparkler | Glass |

- **Favicon**, on every page: the F wears a Santa hat (`public/favicon-christmas.svg`), then sparks
  come out of the V (`public/favicon-new-year.svg`). It stands for the whole site, so an icon that
  changed from one page to the next would look like a bug. Safari may keep the usual one.
- Its colors are the `--decor-*` tokens, used nowhere else (the favicons, files of their own, have
  them written in). No blue lights: blue means "reacts to you".
- The city is tall in the margins and low under the feed, and no window is lit behind the digits.
- The garland twinkles calmly: a light goes out for 0.7 s, at most once every 1.4 s.
- Fireworks burst mostly in the margins, one at a time (three to open), and are paler behind the
  text column.
- With reduced motion, nothing moves in the sky and every light stays on.
- One setting in the appearance menu of the home page turns both off, under the name and icon of
  the current one, and brings the usual icons back, the favicon of the other pages too; the choice
  is saved. This is also what WCAG 2.2.2 asks for: a way to stop anything that
  moves for more than 5 seconds.

## Motion

- Short transitions only (0.15 s): underline color, arrow nudge.
- Animations: the project sprite cover, and the seasonal decor.
- `prefers-reduced-motion: reduce` stops transitions and animations globally; the sprite
  cover stands on its first frame.

## Accessibility

- Visible focus: 2 px accent outline, 2 px offset, on every focusable element.
- Click targets of at least 44 px (buttons extend their area with `::after`).
- A "Skip to content" link, visible on focus.
- Lists of items joined by "·" give screen readers a ", " instead.
- Fill-in fields have a label (`aria-label`) and the tooltip as description.
- Content readable without JavaScript, including code blocks, the 404 and the sprite cover.

## Decided against

Ideas tried as mockups and rejected, so they are not proposed again without a new reason:

- **Other Christmas garlands**: big bulbs with a glow (too much), smooth drawings, warm white
  lights only. The small square lights fit the square style.
- **Other Christmas icons**: a candy-cane search icon (too thin at this size, above all in the light
  theme), a garland on the favicon (blurred at 16 px).
- **A left-aligned grid layout**: the site keeps one centered column.
- **A "signature" element** (terminal prompt as breadcrumb, blinking cursor, shell-style 404;
  or italic serif for every intro): judged unattractive. The site stays quiet.
- **Thumbnails in the project list**: not useful with a single project.
- **Code block label in a column on the right** (desktop only): replaced by the same thin
  header on every screen, for consistency.
- **Form-style fields above fill-in commands**: replaced by fields typed in the command.
