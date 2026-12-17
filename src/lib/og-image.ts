/*
 * Link preview image of a content page (og:image), drawn at build time: 1200 × 630, the
 * page's title under the site's mark, in the light theme (DESIGN.md, Link preview image).
 * A project with an animated cover (coverSprites) shows its pets beside the title.
 * Served by src/pages/og/[...image].png.ts; pages point to it through ogImageOf()
 * (src/lib/og-content.ts).
 *
 * satori lays the image out like a small HTML page and turns its text into SVG paths;
 * sharp turns the SVG into a PNG, which every network reads.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';

import logoSvg from '../../public/favicon.svg?raw';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface OgImageInput {
  /** Kind of page, above the title: "Projet", "Cheatsheet · Shell"… */
  kind: string;
  title: string;
  description: string;
  /** Pixel-art pets drawn beside the text: first frame of a row of a .codex-pet sheet. */
  pets?: { file: string; row: number }[];
}

/**
 * A cover suits a link preview when it needs no upscaling to 1200 × 630 and close to its
 * whole width or height survives the crop (1200 × 630 is 1.9:1).
 */
export function coverFits({ width, height }: { width: number; height: number }): boolean {
  const ratio = width / height;
  return width >= OG_WIDTH && height >= OG_HEIGHT && ratio >= 1.6 && ratio <= 2.3;
}

/** A .codex-pet sprite sheet: 8 columns × 9 rows of 192 × 208 px cells. */
export const PET_SHEET = { columns: 8, rows: 9, cellWidth: 192, cellHeight: 208 };
/** Most pets one image shows, in a 2 × 2 grid. */
export const MAX_PETS = 4;

/**
 * Bump when the drawing changes: the image URLs change with it, so that networks fetch
 * the new images instead of the ones they cached.
 */
const DESIGN_VERSION = 1;

/**
 * Served path of a page's image, from the page's own path: /projets/agent-pets/ →
 * /og/projets/agent-pets-<hash>.png. The hash follows what the image shows, so a new
 * title gives a new URL.
 */
export function ogImagePath(pagePath: string, input: OgImageInput): string {
  const hash = createHash('sha256')
    .update(JSON.stringify([DESIGN_VERSION, input.kind, input.title, input.description, input.pets ?? []]))
    .digest('hex')
    .slice(0, 8);
  const name = pagePath.replace(/^\/|\/$/g, '');
  return `/og/${name}-${hash}.png`;
}

/*
 * Colors of the light theme: the first block of tokens.css. Read from the disk (the build
 * and the tests run from the repository root): Vitest empties CSS files, even with ?raw.
 */
let tokensCss: string | undefined;
function lightColor(name: string): string {
  tokensCss ??= readFileSync('src/styles/tokens.css', 'utf8');
  const match = tokensCss.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})`));
  if (!match) {
    throw new Error(`--${name} not found in tokens.css`);
  }
  return match[1];
}

const require = createRequire(import.meta.url);
const font = (file: string) => readFile(require.resolve(`@fontsource/${file}`));

/** Fonts of the site, latin subset, in WOFF (satori does not read WOFF2). */
let fonts: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    font('inter/files/inter-latin-400-normal.woff'),
    font('inter/files/inter-latin-500-normal.woff'),
    font('geist-mono/files/geist-mono-latin-400-normal.woff'),
  ]).then(([inter400, inter500, mono400]) => [
    { name: 'Inter', data: inter400, weight: 400, style: 'normal' },
    { name: 'Inter', data: inter500, weight: 500, style: 'normal' },
    { name: 'Geist Mono', data: mono400, weight: 400, style: 'normal' },
  ]));

/** Element for satori, without JSX. */
type Node = { type: string; props: Record<string, unknown> & { style?: Record<string, unknown> } };
const el = (type: string, style: Record<string, unknown>, children?: unknown, props = {}): Node => ({
  type,
  props: { ...props, style, children },
});

/** Title size: smaller as the title grows, so that it fits in three lines (two beside pets, over four lines of description). */
const titleSize = (title: string, narrow: boolean) =>
  narrow
    ? title.length > 22
      ? 64
      : title.length > 11
        ? 80
        : 96
    : title.length > 48
      ? 68
      : title.length > 24
        ? 80
        : 96;

/** First frame of a row of a sprite sheet, as a data URI, at its own size: pixels stay sharp. */
async function petFrame({ file, row }: { file: string; row: number }): Promise<string> {
  const { cellWidth: width, cellHeight: height } = PET_SHEET;
  const png = await sharp(file)
    .extract({ left: 0, top: row * height, width, height })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** The image, as a PNG. */
export async function renderOgImage({ kind, title, description, pets = [] }: OgImageInput): Promise<Buffer> {
  const color = { bg: lightColor('bg'), fg: lightColor('fg'), muted: lightColor('muted'), line: lightColor('line') };
  const mono = { fontFamily: 'Geist Mono', fontSize: 28, color: color.muted };
  const frames = await Promise.all(pets.slice(0, MAX_PETS).map(petFrame));
  const narrow = frames.length > 0;
  const size = titleSize(title, narrow);
  const { cellWidth, cellHeight } = PET_SHEET;

  const text = el('div', { display: 'flex', flexDirection: 'column', width: narrow ? 560 : '100%' }, [
    el(
      'div',
      { fontSize: size, fontWeight: 500, lineHeight: 1.08, letterSpacing: size * -0.03, lineClamp: narrow ? 2 : 3 },
      title,
    ),
    el(
      'div',
      { marginTop: 24, fontSize: 30, lineHeight: 1.4, color: color.muted, lineClamp: narrow ? 4 : 2 },
      description,
    ),
  ]);

  // Pets in a 2 × 2 grid on the right, centered beside the text. The cells are a little
  // smaller than the frames, which have empty space around the pet.
  const grid = el(
    'div',
    { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', width: 448, marginLeft: 'auto' },
    frames.map((src) =>
      el(
        'div',
        {
          display: 'flex',
          width: 224,
          height: 200,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        },
        [el('img', { width: cellWidth, height: cellHeight }, undefined, { src, width: cellWidth, height: cellHeight })],
      ),
    ),
  );

  const tree = el(
    'div',
    {
      width: '100%',
      height: '100%',
      // satori adds the padding to the size otherwise: the text would run off the image.
      boxSizing: 'border-box',
      padding: '72px 80px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: color.bg,
      color: color.fg,
      fontFamily: 'Inter',
    },
    [
      el(
        'div',
        { display: 'flex', alignItems: 'center', gap: 20, paddingBottom: 32, borderBottom: `1px solid ${color.line}` },
        [
          el('img', { width: 48, height: 48 }, undefined, {
            src: `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`,
            width: 48,
            height: 48,
          }),
          el('span', mono, 'flrntvl.dev'),
          el('span', { ...mono, marginLeft: 'auto' }, kind),
        ],
      ),
      narrow ? el('div', { display: 'flex', alignItems: 'center', flexGrow: 1, gap: 32 }, [text, grid]) : text,
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: await loadFonts(),
  });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
