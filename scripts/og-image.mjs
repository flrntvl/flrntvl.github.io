/*
 * Draws the default link preview image (og:image), src/assets/og/default.png, 1200 × 630.
 *
 * Used by every page without an image of its own when a link is shared (Slack, LinkedIn,
 * X…). The image is committed: run this script only to redraw it after a design change.
 * It renders the HTML below in Chromium with the site's colors (src/styles/tokens.css) and
 * self-hosted fonts, read from the built site: run "npm run build" first.
 *
 * Usage: node scripts/og-image.mjs
 * PW_CHROMIUM_PATH: path to a Chromium binary, when Playwright's own is not installed.
 */
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const OUTPUT = 'src/assets/og/default.png';
const WIDTH = 1200;
const HEIGHT = 630;

if (!existsSync('dist/index.html')) {
  console.error('dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

/*
 * The @font-face rules of the built site, with the fonts inlined (the page is rendered
 * from a string, it cannot load /_astro/fonts/) and plain family names:
 * "Inter-427b…" → "Inter".
 */
const fontFaces = [...readFileSync('dist/index.html', 'utf8').matchAll(/@font-face\{[^}]*\}/g)]
  .map(([rule]) => rule)
  .filter((rule) => rule.includes('/_astro/fonts/'))
  .map((rule) =>
    rule
      .replace(/font-family:"?([^";]+?)-[0-9a-f]+"?;/, 'font-family:"$1";')
      .replace(/url\("?(\/_astro\/fonts\/[^")]+)"?\)/, (_, path) => {
        const data = readFileSync(`dist${path}`).toString('base64');
        return `url(data:font/woff2;base64,${data})`;
      }),
  );

if (fontFaces.length === 0) {
  console.error('No self-hosted font in dist/: the build could not download them (see CLAUDE.md, Pitfalls).');
  process.exit(1);
}

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
// The favicon, drawn larger: same mark as in the browser tab.
const logo = readFileSync('public/favicon.svg', 'utf8');

const html = `<!doctype html>
<html data-theme="light">
<head>
<style>
  ${fontFaces.join('\n')}
  :root {
    --font-inter: 'Inter', sans-serif;
    --font-geist-mono: 'Geist Mono', monospace;
    --font-newsreader: 'Newsreader', serif;
  }
  ${tokens}
  * { box-sizing: border-box; margin: 0; }
  body {
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    padding: 72px 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: var(--bg);
    color: var(--fg);
    font-family: var(--ui);
  }
  .top {
    display: flex;
    align-items: center;
    gap: 20px;
    padding-bottom: 32px;
    border-bottom: 1px solid var(--line);
  }
  .top svg { width: 48px; height: 48px; display: block; }
  .domain { font-family: var(--code); font-size: 28px; color: var(--muted); }
  h1 {
    font-size: 104px;
    line-height: 1.04;
    letter-spacing: -0.035em;
    font-weight: 500;
  }
  .serif {
    display: block;
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    letter-spacing: -0.02em;
  }
</style>
</head>
<body>
  <div class="top">${logo}<span class="domain">flrntvl.dev</span></div>
  <h1>Florent Val<span class="serif">Software engineer</span></h1>
</body>
</html>`;

const browser = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
);
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUTPUT });
await browser.close();
console.log(`Written ${OUTPUT} (${WIDTH} × ${HEIGHT})`);
