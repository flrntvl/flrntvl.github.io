import type { Lang } from '../i18n/ui';

const locales: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' };

/** "14 oct. 2026" / "14 Oct 2026". */
export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(locales[lang], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** "2026-10-14", for the datetime attribute. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "Ubuntu 26.04 et macOS 27" / "Ubuntu 26.04 and macOS 27". */
export function formatList(items: string[], lang: Lang): string {
  return new Intl.ListFormat(locales[lang], { style: 'long', type: 'conjunction' }).format(items);
}

/** Reading time in minutes: about 220 words a minute, code blocks counted apart at 40 lines a minute. */
export function readingTime(markdown = ''): number {
  const codeBlocks = markdown.match(/```[\s\S]*?```/g) ?? [];
  const codeLines = codeBlocks.reduce((lines, block) => lines + block.split('\n').length, 0);
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    // Images and HTML tags (videos…) are not read: their alt texts and attributes are not words to count.
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220 + codeLines / 40));
}

/** Replaces each {key} in a translated text with its value (empty if missing). */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}
