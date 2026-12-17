/*
 * Shiki theme whose colors are the site's CSS variables:
 * code follows the light and dark themes automatically.
 */
import type { ThemeRegistration } from 'shiki';

export const siteTheme: ThemeRegistration = {
  name: 'site',
  type: 'light',
  colors: {
    'editor.foreground': 'var(--fg)',
    'editor.background': 'transparent',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--muted)', fontStyle: 'italic' },
    },
    {
      scope: ['string', 'string.quoted', 'string.unquoted.heredoc', 'markup.inline.raw'],
      settings: { foreground: 'var(--c-str)' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'variable.other.constant',
        'entity.other.attribute-name',
        'support.constant',
      ],
      settings: { foreground: 'var(--c-num)' },
    },
    {
      scope: [
        'keyword',
        'storage',
        'storage.type',
        'storage.modifier',
        'entity.name.tag',
        'support.type.property-name',
        'meta.attribute',
        'punctuation.definition.attribute',
        'entity.name.function.attribute',
        'support.type.primitive',
        'keyword.type',
      ],
      settings: { foreground: 'var(--c-kw)' },
    },
    {
      // Shell: commands and arguments in the text color (not as strings).
      scope: ['string.unquoted.argument.shell', 'entity.name.command.shell', 'support.function.builtin.shell'],
      settings: { foreground: 'var(--fg)' },
    },
  ],
};
