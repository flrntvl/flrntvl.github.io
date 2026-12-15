/*
 * Link preview tags (OpenGraph and Twitter Card): what Slack, LinkedIn, X, iMessage…
 * show when a link to the site is shared. Rendered by src/layouts/Base.astro.
 */
import type { Lang } from '../i18n/ui';

/** OpenGraph locale of each language. */
export const ogLocales: Record<Lang, string> = { fr: 'fr_FR', en: 'en_US' };

export interface SocialImage {
  /** Absolute URL. */
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface SocialMetaInput {
  title: string;
  description: string;
  /** Absolute canonical URL of the page. */
  url: string;
  siteName: string;
  lang: Lang;
  /** The page exists in the other language (og:locale:alternate). */
  translated: boolean;
  image: SocialImage;
  /** X handle of the site, with its @. */
  twitterSite: string;
  /** Dates of an article: makes the page an og:type "article". */
  article?: { published: Date; modified?: Date };
}

/** One <meta>: OpenGraph tags use `property`, Twitter Card tags `name`. */
export type MetaTag = { property: string; content: string } | { name: string; content: string };

export function socialMeta(input: SocialMetaInput): MetaTag[] {
  const { title, description, url, siteName, lang, translated, image, twitterSite, article } = input;
  const otherLang: Lang = lang === 'fr' ? 'en' : 'fr';

  const og = (property: string, content: string): MetaTag => ({ property, content });
  const twitter = (name: string, content: string): MetaTag => ({ name, content });

  return [
    og('og:type', article ? 'article' : 'website'),
    og('og:title', title),
    og('og:description', description),
    og('og:url', url),
    og('og:site_name', siteName),
    og('og:locale', ogLocales[lang]),
    ...(translated ? [og('og:locale:alternate', ogLocales[otherLang])] : []),
    og('og:image', image.url),
    og('og:image:width', String(image.width)),
    og('og:image:height', String(image.height)),
    og('og:image:alt', image.alt),
    ...(article
      ? [
          og('article:published_time', article.published.toISOString()),
          ...(article.modified ? [og('article:modified_time', article.modified.toISOString())] : []),
        ]
      : []),
    // X reads og:* for the title, description and image; only the card type and the
    // image description have no OpenGraph fallback.
    twitter('twitter:card', 'summary_large_image'),
    twitter('twitter:site', twitterSite),
    twitter('twitter:image:alt', image.alt),
  ];
}
