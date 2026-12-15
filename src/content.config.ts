/*
 * Content Collections : articles, projets et cheatsheets.
 * Un dossier par langue (fr/, en/) ; les traductions d'un même contenu
 * partagent la même translationKey.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['fr', 'en']);

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    lang,
    translationKey: z.string(),
    tags: z.array(z.string()).default([]),
    level: z.enum(['debutant', 'intermediaire', 'avance']),
    prerequisites: z.string().optional(),
    history: z
      .array(z.object({ date: z.coerce.date(), note: z.string() }))
      .default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      lang,
      translationKey: z.string(),
      stack: z.array(z.string()),
      status: z.string(),
      year: z.number().int(),
      // Dates of the page itself (written, last updated), not of the project: `year` says when it was built.
      date: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      role: z.string().optional(),
      hosting: z.string().optional(),
      repo: z.url().optional(),
      url: z.url().optional(),
      // Shown at the top of the page, and used as the link preview image when it is at least
      // 1200 × 630 and close to that shape (rules in DESIGN.md, Link preview image).
      cover: image().optional(),
      // Animated cover drawn from .codex-pet sprite sheets (src/components/content/SpriteCover.astro),
      // shown instead of `cover`. `coverAlt` describes it. The first four pets are drawn in the
      // link preview image.
      coverSprites: z
        .array(
          z.object({
            sheet: image(),
            row: z.number().int().min(0).max(8),
            frames: z.number().int().min(1).max(8),
            duration: z.number().positive(), // one loop, in ms
            caption: z.string(),
          }),
        )
        .optional(),
      coverAlt: z.string().optional(),
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

export const cheatsheetCategories = ['Shell', 'Git', 'Symfony', 'Laravel', 'Docker'] as const;

const cheatsheets = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/cheatsheets' }),
  schema: z.object({
    title: z.string(), // la tâche, ex. « Connaître la date du dernier redémarrage »
    command: z.string().optional(), // si une même commande vaut pour tous les OS, ex. « last reboot »
    description: z.string(),
    lang,
    translationKey: z.string(),
    category: z.enum(cheatsheetCategories),
    os: z.object({
      linux: z.boolean(),
      macos: z.boolean(),
      windows: z.boolean(),
    }),
    date: z.coerce.date(), // first publication
    updated: z.coerce.date().optional(), // last change of the content
    testedOn: z.array(z.string()).default([]),
    verifiedAt: z.coerce.date().optional(), // when the commands were last tested
    destructive: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    seeAlso: z.array(z.string()).default([]), // translationKey d'autres fiches
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles, projects, cheatsheets };
