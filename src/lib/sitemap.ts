/*
 * XML sitemap, generated without a dependency. Endpoint: src/pages/sitemap.xml.ts (listed
 * in robots.txt).
 *
 * Lists the sections and the published contents of both languages, with their hreflang
 * alternates. The "only available in …" pages and the 404 are left out: they are noindex.
 */
import type { CollectionEntry } from 'astro:content';
import { defaultLang, languages, routes, type Lang } from '../i18n/ui';
import { getArticles, getCheatsheets, getEntryPath, getProjects, type Collection } from './content';

/** A page and its version in each language (paths from the site root). */
interface Page {
  versions: Partial<Record<Lang, string>>;
  lastmod?: Partial<Record<Lang, Date>>;
}

const langs = Object.keys(languages) as Lang[];

const escapeXml = (text: string) =>
  text.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

/** Last change of an entry: its update date, else its publication date (optional for projects). */
function lastmodOf(entry: CollectionEntry<Collection>): Date | undefined {
  return entry.data.updated ?? entry.data.date;
}

/** Contents of a collection, grouped by translation (same translationKey). */
async function contentPages(
  collection: Collection,
  list: (lang: Lang) => Promise<CollectionEntry<Collection>[]>,
): Promise<Page[]> {
  const pages = new Map<string, Page>();
  for (const lang of langs) {
    for (const entry of await list(lang)) {
      const page = pages.get(entry.data.translationKey) ?? { versions: {}, lastmod: {} };
      page.versions[lang] = getEntryPath(collection, entry);
      page.lastmod![lang] = lastmodOf(entry);
      pages.set(entry.data.translationKey, page);
    }
  }
  return [...pages.values()];
}

export async function sitemapResponse(site: URL | undefined): Promise<Response> {
  if (!site) {
    throw new Error('`site` doit être défini dans astro.config.mjs pour générer le sitemap.');
  }
  const url = (path: string) => escapeXml(new URL(path, site).href);

  const pages: Page[] = [
    ...Object.values(routes).map((paths) => ({ versions: { ...paths } })),
    ...(await contentPages('articles', getArticles)),
    ...(await contentPages('projects', getProjects)),
    ...(await contentPages('cheatsheets', getCheatsheets)),
  ];

  const entries = pages.flatMap(({ versions, lastmod }) => {
    const available = langs.filter((lang) => versions[lang]);
    const alternates =
      available.length > 1
        ? [
            ...available.map(
              (lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(versions[lang]!)}" />`,
            ),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(versions[defaultLang] ?? versions[available[0]]!)}" />`,
          ]
        : [];

    return available.map((lang) => {
      const date = lastmod?.[lang];
      return [
        '  <url>',
        `    <loc>${url(versions[lang]!)}</loc>`,
        ...(date ? [`    <lastmod>${date.toISOString().slice(0, 10)}</lastmod>`] : []),
        ...alternates,
        '  </url>',
      ].join('\n');
    });
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
