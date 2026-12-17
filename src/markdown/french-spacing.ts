/*
 * Plugin Sätteri (hast) : espaces insécables de la typographie française, contenus FR seulement.
 * Devant : ; ! ? » et après «, l'espace devient insécable (U+00A0), pour que la ponctuation
 * ne parte jamais seule à la ligne. On écrit le Markdown normalement, avec des espaces simples.
 * Le code (blocs, `code` en ligne, kbd) n'est jamais modifié.
 */
import type { Element, Parents, Text } from 'hast';

type Ctx = {
  fileURL: URL | undefined;
  parent: (node: Readonly<Text | Parents>) => Readonly<Parents> | undefined;
  indexOf: (node: Readonly<Text | Parents>) => number | undefined;
};

const NBSP = ' ';
const SKIP = new Set(['code', 'pre', 'kbd', 'samp', 'script', 'style']);

/** Opening or closing tag of an inline raw HTML node (`<kbd>`, `</kbd>`, `<KBD class="k">`). */
const RAW_TAG = /^<(\/?)([a-z][a-z0-9-]*)/i;

/** Langue du fichier de contenu : …/content/<collection>/en/… → en, sinon fr. */
const isEnglish = (ctx: Ctx) => ctx.fileURL?.pathname.includes('/en/') ?? false;

/**
 * Sätteri does not turn raw HTML written in Markdown into elements: in `<kbd>Ctrl :</kbd>`,
 * `<kbd>` and `</kbd>` are separate `raw` siblings of the text. True when a SKIP tag opened
 * by a preceding sibling of `node` is not closed yet.
 */
function afterOpenRawTag(node: Readonly<Text | Parents>, ctx: Ctx): boolean {
  const parent = ctx.parent(node);
  const index = ctx.indexOf(node);
  if (!parent || index === undefined) {
    return false;
  }
  let open = 0;
  for (const sibling of parent.children.slice(0, index)) {
    if (sibling.type !== 'raw') {
      continue;
    }
    const tag = RAW_TAG.exec(sibling.value);
    if (!tag || !SKIP.has(tag[2].toLowerCase())) {
      continue;
    }
    open = tag[1] ? Math.max(0, open - 1) : open + 1;
  }
  return open > 0;
}

/** Text inside a SKIP element, or inside a SKIP tag written as raw HTML, at any depth. */
function insideCode(node: Readonly<Text>, ctx: Ctx): boolean {
  for (let n: Readonly<Text | Parents> = node; ;) {
    if (afterOpenRawTag(n, ctx)) {
      return true;
    }
    const p = ctx.parent(n);
    if (!p || p.type !== 'element') {
      return false;
    }
    if (SKIP.has((p as Element).tagName)) {
      return true;
    }
    n = p;
  }
}

export function frenchSpacing() {
  return {
    name: 'site:french-spacing',
    text(node: Readonly<Text>, ctx: Ctx): Text | void {
      if (isEnglish(ctx) || !/[ \t][:;!?»]|«[ \t]/.test(node.value) || insideCode(node, ctx)) {
        return;
      }
      return {
        type: 'text',
        value: node.value.replace(/[ \t]+([:;!?»])/g, `${NBSP}$1`).replace(/«[ \t]+/g, `«${NBSP}`),
      };
    },
  };
}
