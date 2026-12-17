// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';

import { codeBlocks } from './src/markdown/code-blocks.ts';
import { siteTheme } from './src/markdown/shiki-theme.ts';
import { footnotes } from './src/markdown/footnotes.ts';
import { frenchSpacing } from './src/markdown/french-spacing.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://flrntvl.dev',
  output: 'static',
  // Remote images allowed (downloaded and optimized at build time): the GitHub avatar.
  image: {
    domains: ['avatars.githubusercontent.com'],
  },
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en'],
    routing: {
      // FR at the root (/articles/), EN under /en/ (/en/articles/)
      prefixDefaultLocale: false,
    },
  },
  // Self-hosted fonts: downloaded from Fontsource at build time, served from the site.
  // Only the latin subset and the weights used by the design are kept.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Newsreader',
      cssVariable: '--font-newsreader',
      weights: [400],
      styles: ['italic'],
      subsets: ['latin'],
      fallbacks: ['serif'],
    },
  ],
  markdown: {
    // Footnotes [^…]: translated labels, visible "Notes" heading.
    // French content: non-breaking spaces before : ; ! ? » and after «.
    processor: satteri({ hastPlugins: [footnotes(), frenchSpacing()] }),
    // ```mermaid blocks are drawn client-side, not highlighted.
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
    shikiConfig: {
      theme: siteTheme,
      transformers: [codeBlocks()],
    },
  },
  integrations: [mdx()],
});
