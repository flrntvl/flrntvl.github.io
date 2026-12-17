import { describe, expect, it } from 'vitest';

import {
  authorRef,
  blogPosting,
  breadcrumbList,
  personId,
  profilePage,
  serializeJsonLd,
  website,
} from '../../src/lib/structured-data';

const site = new URL('https://flrntvl.dev');

describe('authorRef', () => {
  it('points to the same person in both languages, with the About page of each', () => {
    expect(authorRef(site, 'fr')).toEqual({
      '@type': 'Person',
      '@id': 'https://flrntvl.dev/#person',
      name: 'Florent Val',
      url: 'https://flrntvl.dev/a-propos/',
    });
    expect(authorRef(site, 'en')['@id']).toBe(personId(site));
    expect(authorRef(site, 'en').url).toBe('https://flrntvl.dev/en/about/');
  });
});

describe('website', () => {
  it('names the site after its author', () => {
    expect(website(site, 'fr')).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Florent Val',
      alternateName: 'flrntvl.dev',
      url: 'https://flrntvl.dev/',
      author: { '@id': 'https://flrntvl.dev/#person' },
    });
  });
});

describe('profilePage', () => {
  it('describes the author and links their profiles elsewhere', () => {
    const page = profilePage(site, {
      url: 'https://flrntvl.dev/en/about/',
      lang: 'en',
      jobTitle: 'Software engineer',
      description: 'About me.',
      image: 'https://flrntvl.dev/_astro/avatar.webp',
    });
    expect(page).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://flrntvl.dev/en/about/',
      inLanguage: 'en',
      mainEntity: {
        '@type': 'Person',
        '@id': 'https://flrntvl.dev/#person',
        name: 'Florent Val',
        jobTitle: 'Software engineer',
        image: 'https://flrntvl.dev/_astro/avatar.webp',
        sameAs: [
          'https://github.com/flrntvl',
          'https://www.linkedin.com/in/florent-val',
          'https://x.com/flrntvl',
          'https://www.codewars.com/users/flrntvl',
          'https://www.hackerrank.com/profile/flrntvl',
          'https://exercism.org/profiles/flrntvl',
        ],
      },
    });
  });
});

describe('breadcrumbList', () => {
  it('numbers the items and leaves the URL out of the last one, the current page', () => {
    expect(
      breadcrumbList([{ name: 'Projects', url: 'https://flrntvl.dev/en/projects/' }, { name: 'Agent Pets' }]),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Projects', item: 'https://flrntvl.dev/en/projects/' },
        { '@type': 'ListItem', position: 2, name: 'Agent Pets' },
      ],
    });
  });
});

describe('blogPosting', () => {
  const input = {
    url: 'https://flrntvl.dev/articles/hello/',
    lang: 'fr' as const,
    headline: 'Hello',
    description: 'A first article.',
    published: new Date('2026-12-01T00:00:00Z'),
  };

  it('describes the article, its dates and its author', () => {
    expect(
      blogPosting(site, { ...input, modified: new Date('2026-12-10T00:00:00Z'), keywords: ['PHP', 'Symfony'] }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      mainEntityOfPage: 'https://flrntvl.dev/articles/hello/',
      url: 'https://flrntvl.dev/articles/hello/',
      inLanguage: 'fr',
      headline: 'Hello',
      description: 'A first article.',
      datePublished: '2026-12-01T00:00:00.000Z',
      dateModified: '2026-12-10T00:00:00.000Z',
      author: authorRef(site, 'fr'),
      keywords: 'PHP, Symfony',
    });
  });

  it('uses the publication date as the last change when there is none, and drops empty keywords', () => {
    const posting = blogPosting(site, input);
    expect(posting.dateModified).toBe('2026-12-01T00:00:00.000Z');
    expect(posting).not.toHaveProperty('keywords');
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so that content cannot close the script element', () => {
    const json = serializeJsonLd({ '@type': 'Thing', name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json).name).toBe('</script><script>alert(1)</script>');
  });
});
