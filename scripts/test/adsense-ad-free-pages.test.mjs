import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { isAdsenseAdFreePath } from '../../src/config/adsense-review.mjs';

const dist = new URL('../../dist/', import.meta.url);
const page = (route) => readFileSync(new URL(`.${route}index.html`, dist), 'utf8');
const loadsAds = (html) => html.includes('pagead2.googlesyndication.com');

test('navigation, contact and policy screens are ad-free', () => {
  for (const path of ['/about/', '/en/privacy/', '/zh/blog/', '/zh/blog/2/', '/zh/category/bedroom/', '/zh/category/feng-shui/2/']) {
    assert.ok(isAdsenseAdFreePath(path), path);
  }
  for (const path of ['/', '/en/', '/zh/blog/bed-size-room-guide/', '/zh/room-layout-planner/']) {
    assert.ok(!isAdsenseAdFreePath(path), path);
  }
});

test('built ad-free pages keep the verification meta but skip the ad loader', () => {
  assert.ok(existsSync(dist), 'run the build first');
  for (const route of ['/about/', '/contact/', '/privacy/', '/en/terms/', '/zh/blog/', '/zh/category/bedroom/']) {
    const html = page(route);
    assert.ok(!loadsAds(html), `${route} must not load adsbygoogle.js`);
    assert.match(html, /name="google-adsense-account"/, `${route} keeps the ownership meta`);
  }
  assert.ok(loadsAds(page('/')), 'home page still loads ads');
  assert.ok(loadsAds(page('/zh/blog/bed-size-room-guide/')), 'articles still load ads');
});
