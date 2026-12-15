/*
 * Link preview images of the content pages, drawn at build time (src/lib/og-image.ts):
 * /og/projets/agent-pets-<hash>.png… The list comes from src/lib/og-content.ts, the same
 * code the pages use to point to their image.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { allOgImages } from '../../lib/og-content';
import { renderOgImage, type OgImageInput } from '../../lib/og-image';

export const getStaticPaths = (async () =>
  (await allOgImages()).map(({ path, input }) => ({
    params: { image: path.replace(/^\/og\//, '').replace(/\.png$/, '') },
    props: { input },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ input: OgImageInput }> = async ({ props }) =>
  new Response(new Uint8Array(await renderOgImage(props.input)), { headers: { 'Content-Type': 'image/png' } });
