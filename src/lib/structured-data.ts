/*
 * Structured data (JSON-LD, schema.org): what search engines read to know who writes the
 * site and how its pages fit together. Rendered by src/layouts/Base.astro.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/search-gallery
 */
import { fullName, social } from '../config';
import { routes, type Lang } from '../i18n/ui';

/** One JSON-LD object. */
export type JsonLd = { '@context'?: string; '@type': string } & Record<string, unknown>;

const context = 'https://schema.org';

/**
 * Identifier of the site's author, the same on every page and in both languages:
 * search engines then know every mention is one person.
 */
export const personId = (site: URL) => new URL('/#person', site).href;

/** The author, as a reference from another object (a page, an article). */
export function authorRef(site: URL, lang: Lang): JsonLd {
  return { '@type': 'Person', '@id': personId(site), name: fullName, url: new URL(routes.about[lang], site).href };
}

/** The site itself, on the home page: the name Google shows above the link. */
export function website(site: URL, lang: Lang): JsonLd {
  return {
    '@context': context,
    '@type': 'WebSite',
    name: fullName,
    alternateName: site.hostname,
    url: new URL('/', site).href,
    inLanguage: ['fr', 'en'],
    author: authorRef(site, lang),
  };
}

export interface ProfileInput {
  /** Absolute URL of the About page. */
  url: string;
  lang: Lang;
  jobTitle: string;
  description: string;
  /** Absolute URL of the photo. */
  image: string;
}

/**
 * The About page: a profile page about the author. `sameAs` lists the author's profiles
 * elsewhere, so that search engines tie them to this site.
 */
export function profilePage(site: URL, input: ProfileInput): JsonLd {
  const { url, lang, jobTitle, description, image } = input;
  return {
    '@context': context,
    '@type': 'ProfilePage',
    url,
    inLanguage: lang,
    mainEntity: {
      ...authorRef(site, lang),
      jobTitle,
      description,
      image,
      sameAs: Object.values(social).map(({ href }) => href),
    },
  };
}

/**
 * Where a page sits in the site, from its section down to the page itself. Every item
 * but the last (the current page) has an absolute URL.
 */
export function breadcrumbList(items: { name: string; url?: string }[]): JsonLd {
  return {
    '@context': context,
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, url }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      ...(url && i < items.length - 1 ? { item: url } : {}),
    })),
  };
}

export interface PostingInput {
  /** Absolute canonical URL. */
  url: string;
  lang: Lang;
  headline: string;
  description: string;
  published: Date;
  modified?: Date;
  keywords?: string[];
}

/** An article of the blog. */
export function blogPosting(site: URL, input: PostingInput): JsonLd {
  const { url, lang, headline, description, published, modified, keywords = [] } = input;
  return {
    '@context': context,
    '@type': 'BlogPosting',
    mainEntityOfPage: url,
    url,
    inLanguage: lang,
    headline,
    description,
    datePublished: published.toISOString(),
    dateModified: (modified ?? published).toISOString(),
    author: authorRef(site, lang),
    ...(keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
  };
}

/**
 * JSON for a <script type="application/ld+json">: "<" is escaped so that no text from
 * the content can close the script element.
 */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, '\\u003c');
