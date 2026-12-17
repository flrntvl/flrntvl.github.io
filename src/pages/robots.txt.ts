/*
 * Nothing is disallowed: the pages not to index (404, missing translation) already carry
 * <meta name="robots" content="noindex">.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    throw new Error('`site` doit être défini dans astro.config.mjs pour générer robots.txt.');
  }
  const body = `User-agent: *
Allow: /

Sitemap: ${new URL('/sitemap.xml', site).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
