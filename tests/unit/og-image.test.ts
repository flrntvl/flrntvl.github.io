import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';

import { OG_HEIGHT, OG_WIDTH, PET_SHEET, coverFits, ogImagePath, renderOgImage } from '../../src/lib/og-image';

const input = { kind: 'Projet', title: 'Agent Pets', description: 'Des petits compagnons animés.' };

describe('ogImagePath', () => {
  it('follows the page path, with a hash of what the image shows', () => {
    expect(ogImagePath('/projets/agent-pets/', input)).toMatch(/^\/og\/projets\/agent-pets-[0-9a-f]{8}\.png$/);
    expect(ogImagePath('/en/projects/agent-pets/', input)).toMatch(/^\/og\/en\/projects\/agent-pets-[0-9a-f]{8}\.png$/);
  });

  it('stays the same while the image does not change', () => {
    expect(ogImagePath('/projets/agent-pets/', { ...input })).toBe(ogImagePath('/projets/agent-pets/', input));
  });

  it('changes with the pets, so that networks fetch the new image', () => {
    expect(ogImagePath('/projets/agent-pets/', { ...input, pets: [{ file: 'a.webp', row: 0 }] })).not.toBe(
      ogImagePath('/projets/agent-pets/', input),
    );
  });

  it('changes with the title, so that networks fetch the new image', () => {
    expect(ogImagePath('/projets/agent-pets/', { ...input, title: 'Agent Pets 2' })).not.toBe(
      ogImagePath('/projets/agent-pets/', input),
    );
  });
});

describe('coverFits', () => {
  it('takes a cover at least 1200 × 630, close to the shape of a link preview', () => {
    expect(coverFits({ width: 1200, height: 630 })).toBe(true);
    expect(coverFits({ width: 2400, height: 1350 })).toBe(true); // 16:9
  });

  it('leaves out a cover that would be upscaled or cropped too much', () => {
    expect(coverFits({ width: 800, height: 420 })).toBe(false); // too small
    expect(coverFits({ width: 1600, height: 1600 })).toBe(false); // square
    expect(coverFits({ width: 3000, height: 1000 })).toBe(false); // panorama
    expect(coverFits({ width: 1200, height: 1800 })).toBe(false); // portrait
  });
});

/** Colors found in a region of a PNG, as "r,g,b". */
async function colorsIn(png: Buffer, region: { left: number; top: number; width: number; height: number }) {
  const { data, info } = await sharp(png).extract(region).raw().toBuffer({ resolveWithObject: true });
  const colors = new Set<string>();
  for (let i = 0; i < data.length; i += info.channels) {
    colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
  }
  return [...colors];
}

const BG = '250,250,248'; // --bg of the light theme

// Text or pets running off the image would cross its margins (72 px at the bottom, 80 px at the right).
const margins = [
  { left: 0, top: OG_HEIGHT - 60, width: OG_WIDTH, height: 60 },
  { left: OG_WIDTH - 70, top: 0, width: 70, height: OG_HEIGHT },
];

const longInput = {
  kind: 'Cheatsheet · Shell',
  title: 'Configurer Symfony Messenger avec RabbitMQ et des workers supervisés en production, pas à pas',
  description: 'Transports, retries, échecs et supervision : une configuration complète. '.repeat(4),
};

describe('renderOgImage', () => {
  it('draws a PNG at the size every network shows in full', async () => {
    const { format, width, height } = await sharp(await renderOgImage(input)).metadata();
    expect({ format, width, height }).toEqual({ format: 'png', width: OG_WIDTH, height: OG_HEIGHT });
  });

  it('keeps a long title and description inside the margins', async () => {
    const png = await renderOgImage(longInput);
    for (const region of margins) {
      expect(await colorsIn(png, region), JSON.stringify(region)).toEqual([BG]);
    }
  });
});

describe('renderOgImage with pets', () => {
  // A sprite sheet in the .codex-pet format whose cells are filled to their edges: the
  // worst case for the margins (real pets leave empty space around them).
  let sheet: string;
  beforeAll(async () => {
    const { columns, rows, cellWidth, cellHeight } = PET_SHEET;
    sheet = join(await mkdtemp(join(tmpdir(), 'og-pets-')), 'sheet.png');
    await sharp({
      create: { width: columns * cellWidth, height: rows * cellHeight, channels: 4, background: '#d0457a' },
    }).toFile(sheet);
  });
  const pets = () => Array.from({ length: 6 }, () => ({ file: sheet, row: 0 }));

  it('draws the pets beside the text', async () => {
    const png = await renderOgImage({ ...input, pets: pets() });
    const right = { left: 700, top: 200, width: 400, height: 380 };
    expect(await colorsIn(png, right)).toContain('208,69,122');
    expect(await colorsIn(await renderOgImage(input), right)).toEqual([BG]);
  });

  it('draws a PNG at the same size', async () => {
    const { width, height } = await sharp(await renderOgImage({ ...input, pets: pets() })).metadata();
    expect({ width, height }).toEqual({ width: OG_WIDTH, height: OG_HEIGHT });
  });

  it('keeps a long title, the description and the pets inside the margins', async () => {
    const png = await renderOgImage({ ...longInput, pets: pets() });
    for (const region of margins) {
      expect(await colorsIn(png, region), JSON.stringify(region)).toEqual([BG]);
    }
  });
});
