import { describe, expect, it } from 'vitest';

import { socialMeta, type MetaTag, type SocialMetaInput } from '../../src/lib/social-meta';

const input: SocialMetaInput = {
  title: 'Agent Pets',
  description: 'Tiny animated companions.',
  url: 'https://flrntvl.dev/en/projects/agent-pets/',
  siteName: 'Florent Val',
  lang: 'en',
  translated: true,
  image: { url: 'https://flrntvl.dev/_astro/default.png', width: 1200, height: 630, alt: 'Florent Val' },
  twitterSite: '@flrntvl',
};

/** Content of each tag, by property or name. */
const tags = (meta: MetaTag[]) =>
  Object.fromEntries(meta.map((tag) => ['property' in tag ? tag.property : tag.name, tag.content]));

describe('socialMeta', () => {
  it('describes a page as a website with a large image card', () => {
    expect(tags(socialMeta(input))).toEqual({
      'og:type': 'website',
      'og:title': 'Agent Pets',
      'og:description': 'Tiny animated companions.',
      'og:url': 'https://flrntvl.dev/en/projects/agent-pets/',
      'og:site_name': 'Florent Val',
      'og:locale': 'en_US',
      'og:locale:alternate': 'fr_FR',
      'og:image': 'https://flrntvl.dev/_astro/default.png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': 'Florent Val',
      'twitter:card': 'summary_large_image',
      'twitter:site': '@flrntvl',
      'twitter:image:alt': 'Florent Val',
    });
  });

  it('uses property for OpenGraph tags and name for Twitter Card tags', () => {
    for (const tag of socialMeta(input)) {
      const key = 'property' in tag ? tag.property : tag.name;
      expect('property' in tag, key).toBe(!key.startsWith('twitter:'));
    }
  });

  it('gives a French page the French locale, and English as its alternate', () => {
    const meta = tags(socialMeta({ ...input, lang: 'fr' }));
    expect(meta['og:locale']).toBe('fr_FR');
    expect(meta['og:locale:alternate']).toBe('en_US');
  });

  it('has no alternate locale when the page is not translated', () => {
    expect(tags(socialMeta({ ...input, translated: false }))).not.toHaveProperty('og:locale:alternate');
  });

  it('describes an article with its publication date', () => {
    const meta = tags(socialMeta({ ...input, article: { published: new Date('2026-12-11') } }));
    expect(meta['og:type']).toBe('article');
    expect(meta['article:published_time']).toBe('2026-12-11T00:00:00.000Z');
    expect(meta).not.toHaveProperty('article:modified_time');
  });

  it('adds the modification date of an updated article', () => {
    const meta = tags(
      socialMeta({ ...input, article: { published: new Date('2026-12-11'), modified: new Date('2026-12-13') } }),
    );
    expect(meta['article:modified_time']).toBe('2026-12-13T00:00:00.000Z');
  });
});
