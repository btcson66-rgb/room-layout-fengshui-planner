import { ROOMFENG_RELEASE_AUTHORITY } from './release-authority.mjs';

export const textSitemap = 'https://roomfeng.win/sitemap.txt';

// The XML URL set is the sole source of truth. Never include alternates or image loc tags.
export function makeTextSitemap(children, expected = ROOMFENG_RELEASE_AUTHORITY.sitemapUrls) {
  const urls = new Set();
  for (const xml of children) {
    const blocks = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)];
    if (!blocks.length || blocks.length !== (xml.match(/<url>/g) ?? []).length) throw Error('Missing sitemap loc');
    for (const [, loc] of blocks) {
      const url = new URL(loc);
      if (url.origin !== 'https://roomfeng.win' || loc !== url.origin + url.pathname ||
          !loc.endsWith('/') || /\s/.test(loc) || urls.has(loc)) throw Error('Invalid or duplicate sitemap URL: ' + loc);
      urls.add(loc);
    }
  }
  if (urls.size !== expected) throw Error('Unexpected sitemap count: ' + urls.size);
  return [...urls].sort().join('\n') + '\n';
}

export async function verifyTextSitemap(expected, request = fetch) {
  const response = await request(textSitemap, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (response.status !== 200 || !/^text\/plain(?:;|$)/i.test(response.headers.get('content-type') ?? '') ||
      await response.text() !== expected) throw Error('Public sitemap.txt failed status, MIME or URL parity check');
}
