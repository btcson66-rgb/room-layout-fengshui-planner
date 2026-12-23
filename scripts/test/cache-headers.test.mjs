import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';

const text = await fs.readFile(new URL('../../dist/_headers', import.meta.url), 'utf8');
const paths = text.split(/\r?\n/).filter((line) => line.startsWith('/'));

test('only scripts, styles and pictures get a cache lifetime', () => {
  assert.deepEqual(paths, ['/_astro/*', '/studio-*.webp', '/room-previews/*', '/room-guides/*', '/images/*']);
  assert.equal(text.match(/^ {2}Cache-Control: public, max-age=\d+/gm).length, paths.length);
});
test('pages, sitemaps, robots, ads.txt and licence routes are never matched', () => {
  const rules = paths.map((path) => new RegExp(`^${path.replaceAll('.', '\\.').replace('*', '.*')}$`));
  for (const path of ['/', '/en/', '/zh/blog/', '/robots.txt', '/ads.txt', '/sitemap-0.xml', '/sitemap.txt', '/api/newsletter', '/en/layout-vault/', '/studio-apartment-layout/', '/en/studio-apartment-layout/', '/downloads/x.pdf']) {
    assert.ok(!rules.some((rule) => rule.test(path)), path);
  }
});
