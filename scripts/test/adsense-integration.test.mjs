import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';

import { isValidAdSenseSlot, resolveAdSenseSlot } from '../../src/config/adsense.mjs';
import { thresholdFailures } from '../lib/lighthouse-gate.mjs';

const adSlot = await fs.readFile(new URL('../../src/components/AdSlot.astro', import.meta.url), 'utf8');
const baseHead = await fs.readFile(new URL('../../src/components/BaseHead.astro', import.meta.url), 'utf8');
const lighthouse = await fs.readFile(new URL('../lighthouse-production.mjs', import.meta.url), 'utf8');

test('AdSlot waits for measurable viewport proximity and initializes exactly once', () => {
  assert.match(adSlot, /IntersectionObserver/);
  assert.match(adSlot, /ResizeObserver/);
  assert.match(adSlot, /requestIdleCallback/);
  assert.match(adSlot, /getBoundingClientRect\(\)\.width > 0/);
  assert.match(adSlot, /dataset\.adInitialized = 'true'/);
  assert.match(adSlot, /window\.adsbygoogle = window\.adsbygoogle \|\| \[\]\)\.push\(\{\}\)/);
  assert.match(adSlot, /duplicateInitializations/);
  assert.match(adSlot, /resolveAdSenseSlot/);
  assert.ok(adSlot.includes('if (!/^[0-9]+$/.test(slotId)) return;'), 'numeric validation must survive template literal rendering');
  assert.match(adSlot, /data-ad-placement=\{placement\}/);
  assert.doesNotMatch(adSlot, /adSlot\?: string/);
});

test('AdSense resolver rejects placement keys and publisher IDs but accepts numeric test slots', () => {
  assert.equal(resolveAdSenseSlot('en-home-mid'), null);
  assert.equal(resolveAdSenseSlot('en-home-mid', 'en-home-mid'), null);
  assert.equal(resolveAdSenseSlot('en-home-mid', 'ca-pub-9117672212804270'), null);
  assert.equal(resolveAdSenseSlot('test-placement', '1234567890'), '1234567890');
  assert.equal(isValidAdSenseSlot('1234567890'), true);
  assert.equal(isValidAdSenseSlot('1234abc'), false);
});

test('Planner pages defer the AdSense loader while preserving ownership meta', () => {
  assert.match(baseHead, /adsenseDeferred\?: boolean/);
  assert.match(baseHead, /google-adsense-account/);
  assert.match(baseHead, /window\.__roomfengLoadAdSense/);
  assert.match(baseHead, /adsenseDeferred \? '' : 'window\.__roomfengLoadAdSense\(\);'/);
});

test('Article pages never emit empty AdSense containers', async () => {
  const article = await fs.readFile(new URL('../../dist/zh/blog/bed-facing-door-feng-shui/index.html', import.meta.url), 'utf8');
  assert.match(adSlot, /\{adUnitSlot && adsenseClient && \(\s*<aside class="ad-slot"/);
  assert.doesNotMatch(article, /data-ad-configured="false"/);
  if (process.env.PUBLIC_ADSENSE_CLIENT || process.env.PUBLIC_ADSENSE_ID) {
    assert.match(article, /<meta name="google-adsense-account" content="ca-pub-9117672212804270">/);
  }
});

test('Lighthouse applies LCP and TBT thresholds to Planner entries', () => {
  const planner = (lcp, tbt) => thresholdFailures({
    planner: true,
    scores: { accessibility: 100, 'best-practices': 100, seo: 100 },
    metrics: { lcp, tbt, cls: 0 },
  });
  assert.deepEqual(planner(2500, 200), []);
  assert.deepEqual(planner(2501, 201), ['LCP 2501ms > 2500ms', 'TBT 201ms > 200ms']);
  assert.equal(planner(null, null).length, 2);
  assert.match(lighthouse, /entry\.failures = thresholdFailures\(entry\)/);
  assert.doesNotMatch(lighthouse, /if \(!entry\.planner\)/);
});
