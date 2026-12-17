/** Full name: in page titles and the footer, and the site's name in link previews and structured data. */
export const fullName = 'Florent Val';

export const repo = 'https://github.com/flrntvl/flrntvl.github.io';
export const repoBranch = 'main';

export const social = {
  github: { label: 'GitHub', handle: 'flrntvl', href: 'https://github.com/flrntvl' },
  linkedin: { label: 'LinkedIn', handle: 'florent-val', href: 'https://www.linkedin.com/in/florent-val' },
  x: { label: 'X (Twitter)', handle: '@flrntvl', href: 'https://x.com/flrntvl' },
  codewars: { label: 'Codewars', handle: 'flrntvl', href: 'https://www.codewars.com/users/flrntvl' },
  hackerrank: { label: 'HackerRank', handle: 'flrntvl', href: 'https://www.hackerrank.com/profile/flrntvl' },
  exercism: { label: 'Exercism', handle: 'flrntvl', href: 'https://exercism.org/profiles/flrntvl' },
};

/**
 * About page photo: the GitHub avatar, downloaded and optimized at build time.
 * Addressed by numeric user ID, so it stays valid if the username changes.
 */
export const avatarUrl = 'https://avatars.githubusercontent.com/u/351062461?v=4';

export const rssPath = { fr: '/rss.xml', en: '/en/rss.xml' } as const;
