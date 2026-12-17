/*
 * Which pages get a link preview image of their own (src/lib/og-image.ts), and what it shows:
 * every published article, cheatsheet and project, in both languages. Other pages use the
 * default image.
 *
 * A project is shared with its cover when the cover suits a link preview, with its pets
 * beside the title when it has an animated cover in the .codex-pet format, and with the
 * plain image (kind, title, description) otherwise.
 */
import type { ImageMetadata } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { relative } from 'node:path';
import { languages, type Lang } from '../i18n/ui';
import { useTranslations } from '../i18n/utils';
import { getArticles, getCheatsheets, getEntryPath, getProjects, type Collection } from './content';
import { MAX_PETS, PET_SHEET, coverFits, ogImagePath, type OgImageInput } from './og-image';

type Entry = CollectionEntry<Collection>;
type Project = CollectionEntry<'projects'>;

/**
 * Pets to draw from an animated cover: the sheets in the .codex-pet format, at most four.
 * The sheet's file comes from Astro's private `fsPath`: if a new Astro drops it, the
 * project falls back to the plain image (tests/e2e/social-meta.spec.ts notices).
 */
function petsOf(project: Project): OgImageInput['pets'] {
  const { columns, rows, cellWidth, cellHeight } = PET_SHEET;
  const pets = (project.data.coverSprites ?? []).flatMap(({ sheet, row }) => {
    const file = (sheet as ImageMetadata & { fsPath?: string }).fsPath;
    const isPetSheet = sheet.width === columns * cellWidth && sheet.height === rows * cellHeight;
    return file && isPetSheet ? [{ file: relative(process.cwd(), file), row }] : [];
  });
  return pets.length > 0 ? pets.slice(0, MAX_PETS) : undefined;
}

/** What the drawn image of an entry shows. */
export function ogInputOf(collection: Collection, entry: Entry): OgImageInput {
  const { lang, title, description } = entry.data;
  const t = useTranslations(lang);
  const kind =
    collection === 'cheatsheets'
      ? `${t('kind.cheatsheet')} · ${(entry as CollectionEntry<'cheatsheets'>).data.category}`
      : t(collection === 'articles' ? 'kind.article' : 'kind.project');
  const pets = collection === 'projects' ? petsOf(entry as Project) : undefined;
  return { kind, title, description, ...(pets && { pets }) };
}

/** The cover a project is shared with, if it suits a link preview. */
function sharedCover(collection: Collection, entry: Entry): ImageMetadata | undefined {
  const cover = collection === 'projects' ? (entry as Project).data.cover : undefined;
  return cover && coverFits(cover) ? cover : undefined;
}

/** The image an entry is shared with, as Base.astro takes it. */
export function ogImageOf(collection: Collection, entry: Entry): { src: ImageMetadata | string; alt: string } {
  const { title } = entry.data;
  const coverAlt = collection === 'projects' ? (entry as Project).data.coverAlt : undefined;
  const cover = sharedCover(collection, entry);
  if (cover) {
    return { src: cover, alt: coverAlt || title };
  }
  const input = ogInputOf(collection, entry);
  const alt = `${title} — ${input.kind}, flrntvl.dev`;
  return {
    src: ogImagePath(getEntryPath(collection, entry), input),
    alt: input.pets && coverAlt ? `${alt}. ${coverAlt}` : alt,
  };
}

/** Every image to draw: its served path and what it shows. */
export async function allOgImages(): Promise<{ path: string; input: OgImageInput }[]> {
  const lists: [Collection, (lang: Lang) => Promise<Entry[]>][] = [
    ['articles', getArticles],
    ['projects', getProjects],
    ['cheatsheets', getCheatsheets],
  ];
  const images = [];
  for (const lang of Object.keys(languages) as Lang[]) {
    for (const [collection, list] of lists) {
      for (const entry of await list(lang)) {
        const { src } = ogImageOf(collection, entry);
        if (typeof src === 'string') {
          images.push({ path: src, input: ogInputOf(collection, entry) });
        }
      }
    }
  }
  return images;
}
