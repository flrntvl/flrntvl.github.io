import { defaultLang, languages, routes, ui, type Lang, type RouteKey, type UiKey } from './ui';

/** /en/… → en, anything else → fr. */
export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first in languages ? (first as Lang) : defaultLang;
}

export function useTranslations(lang: Lang) {
  return (key: UiKey): string => ui[lang][key] ?? ui[defaultLang][key];
}

export function getPath(key: RouteKey, lang: Lang): string {
  return routes[key][lang];
}

/** Section a path belongs to: the most specific match, since every path also starts with the home's /. */
export function getRouteKey(pathname: string): RouteKey | undefined {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  let match: RouteKey | undefined;
  let matchLength = 0;
  for (const key of Object.keys(routes) as RouteKey[]) {
    for (const prefix of Object.values(routes[key])) {
      if (path.startsWith(prefix) && prefix.length > matchLength) {
        match = key;
        matchLength = prefix.length;
      }
    }
  }
  return match;
}

/**
 * Same page in another language: the matching section, with the same slug for a content
 * page. Content pages pass their own path instead, from getAlternate() (src/lib/content.ts),
 * which follows the translationKey.
 */
export function getAlternatePath(pathname: string, target: Lang): string {
  const key = getRouteKey(pathname);
  if (!key) {
    return routes.home[target];
  }

  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const current = Object.values(routes[key]).find((prefix) => path.startsWith(prefix)) ?? '';
  const rest = key === 'home' ? '' : path.slice(current.length);
  return routes[key][target] + rest;
}
