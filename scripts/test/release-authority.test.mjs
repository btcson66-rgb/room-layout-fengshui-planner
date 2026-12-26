import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deriveGrowthAuthority, GROWTH_AUTHORITY, GROWTH_BASELINE, RETIRED_NOINDEX_PAGES, ROOMFENG_RELEASE_AUTHORITY } from '../release-authority.mjs';
import { CONTENT_CLEANUP_TRANSITION } from '../content-cleanup-transition.mjs';
import { adsenseReviewNoindexPaths } from '../../src/config/adsense-review.mjs';

test('current release authority records the demand consolidation and preserves prior transitions', () => {
  assert.deepEqual(ROOMFENG_RELEASE_AUTHORITY, {
    contentCleanup001: CONTENT_CLEANUP_TRANSITION,
    buildPages: GROWTH_BASELINE.buildPages + GROWTH_AUTHORITY.addedRoutes.length - GROWTH_AUTHORITY.removedRoutes.length - RETIRED_NOINDEX_PAGES.length,
    sitemapUrls: GROWTH_BASELINE.sitemapUrls + GROWTH_AUTHORITY.addedRoutes.length - GROWTH_AUTHORITY.removedRoutes.length,
    lunarYear2027: {
      previousBuildPages: 189,
      previousSitemapUrls: 159,
      addedRoutes: ['/zh/lunar-moving-date-picker/', '/zh/lunar-new-year-cleaning-planner/'],
      removedRoutes: [],
    },
    doorwaySightline001: {
      previousBuildPages: 188,
      previousSitemapUrls: 158,
      addedRoutes: ['/zh/doorway-sightline-check/'],
      removedRoutes: [],
    },
    yearlyDirection001: {
      previousBuildPages: 186,
      previousSitemapUrls: 156,
      addedRoutes: ['/zh/blog/wealth-corner-study-corner-feng-shui/', '/zh/flying-star-floor-plan/'],
      removedRoutes: [],
    },
    adsenseLowValue002: {
      previousBuildPages: 189,
      previousSitemapUrls: 159,
      addedRoutes: [],
      removedRoutes: ['/zh/blog/bathroom-washbasin-overflow-hole-cleaning-feng-shui/', '/zh/blog/bedroom-hair-straightener-cleaning-feng-shui/', '/zh/blog/living-room-projector-lens-cleaning-feng-shui/'],
    },
    adsenseReviewWeek1: {
      previousSitemapUrls: 178,
      addedRoutes: [],
      removedRoutes: [...RETIRED_NOINDEX_PAGES, ...adsenseReviewNoindexPaths],
    },
    usAnswerPages002: {
      previousBuildPages: 525,
      previousSitemapUrls: 515,
      addedRoutes: ['/en/how-big-is-300-square-feet/', '/en/king-bed-in-10x12-room/', '/en/queen-bed-in-10x10-room/'],
      removedRoutes: [],
    },
    categoryHubs001: {
      previousBuildPages: 524,
      previousSitemapUrls: 514,
      addedRoutes: ['/zh/category/bathroom/', '/zh/category/entryway/', '/zh/category/kitchen/', '/zh/category/living-room/2/'],
      removedPaginationRoutes: ['/zh/category/feng-shui/4/', '/zh/category/feng-shui/5/', '/zh/category/feng-shui/6/'],
    },
    demandConsolidation001: {
      previousBuildPages: 1428,
      redirectedBlogArticles: 904,
    },
    searchDemandPrune001: {
      previousBuildPages: 1464,
      previousSitemapUrls: 1454,
      heldBlogArticles: 904,
      removedPaginationRoutes: 36,
    },
    productionRepair001: {
      previousBuildPages: 1458,
      previousSitemapUrls: 1448,
      addedRoutes: ['/en/about/', '/en/privacy/', '/en/terms/', '/en/contact/', '/en/disclaimer/', '/en/changelog/'],
    },
    transition: {
      previousBuildPages: 1457,
      previousSitemapUrls: 1447,
      addedRoute: '/en/contractor-margin-guard/',
      sourcePullRequest: 103,
      baselineCorrectionPullRequest: 104,
    },
  });
});

test('growth releases chain page counts from the 2026-12-22 baseline', () => {
  assert.deepEqual(GROWTH_BASELINE, { buildPages: 191, sitemapUrls: 161 });
  assert.deepEqual(deriveGrowthAuthority([]), { buildPages: 191, sitemapUrls: 161, addedRoutes: [], removedRoutes: [], lastRouteRelease: undefined });
  const pages = { id: 'pages', previousBuildPages: 191, previousSitemapUrls: 161, addedRoutes: ['/a/', '/b/'], removedRoutes: [] };
  const copyOnly = { id: 'copy', previousBuildPages: 193, previousSitemapUrls: 163, addedRoutes: [], removedRoutes: [] };
  const current = deriveGrowthAuthority([pages, copyOnly]);
  assert.equal(current.sitemapUrls, 163);
  assert.equal(current.lastRouteRelease, pages);
  assert.throws(() => deriveGrowthAuthority([copyOnly]), /接不上/);
});

test('post-deploy SEO parity cannot accept the pre-deploy sitemap count', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/deploy-cloudflare-pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /- name: Run post-deploy production SEO parity gate[\s\S]{0,180}ROOMFENG_SEO_REQUIRE_DEPLOYED: '1'/);
});

test('content cleanup registers an exact Chinese-only sitemap transition', () => {
  const { addedRoutes, removedRoutes, previousSitemapUrls } = CONTENT_CLEANUP_TRANSITION;
  assert.equal(previousSitemapUrls, 518);
  assert.deepEqual(addedRoutes, ['/zh/blog/balcony-layout-guide/']);
  assert.equal(removedRoutes.length, 341);
  assert.equal(new Set(removedRoutes).size, removedRoutes.length);
  assert.ok(removedRoutes.every((route) => route.startsWith('/zh/')));
  assert.ok(removedRoutes.includes('/zh/category/faq/'));
  assert.ok(removedRoutes.includes('/zh/category/tutorial/'));
  assert.ok(removedRoutes.includes('/zh/small-space-layout-vault/'));
  assert.equal(previousSitemapUrls - removedRoutes.length + addedRoutes.length, ROOMFENG_RELEASE_AUTHORITY.adsenseReviewWeek1.previousSitemapUrls);
  assert.ok(addedRoutes.every((route) => !removedRoutes.includes(route)));
});

test('AdSense Week 1 keeps held documents and preserves the remaining search surface', () => {
  const { adsenseReviewWeek1, adsenseLowValue002, yearlyDirection001, doorwaySightline001, lunarYear2027, sitemapUrls } = ROOMFENG_RELEASE_AUTHORITY;
  assert.equal(adsenseReviewWeek1.removedRoutes.length, 19);
  assert.equal(new Set(adsenseReviewWeek1.removedRoutes).size, 19);
  assert.equal(adsenseReviewWeek1.previousSitemapUrls - adsenseReviewWeek1.removedRoutes.length, adsenseLowValue002.previousSitemapUrls);
  assert.equal(adsenseLowValue002.previousSitemapUrls - adsenseLowValue002.removedRoutes.length + adsenseLowValue002.addedRoutes.length, yearlyDirection001.previousSitemapUrls);
  assert.equal(yearlyDirection001.previousSitemapUrls - yearlyDirection001.removedRoutes.length + yearlyDirection001.addedRoutes.length, doorwaySightline001.previousSitemapUrls);
  assert.equal(doorwaySightline001.previousSitemapUrls - doorwaySightline001.removedRoutes.length + doorwaySightline001.addedRoutes.length, lunarYear2027.previousSitemapUrls);
  assert.equal(lunarYear2027.previousSitemapUrls - lunarYear2027.removedRoutes.length + lunarYear2027.addedRoutes.length, GROWTH_BASELINE.sitemapUrls);

  const site = 'https://roomfeng.win';
  const dist = new URL('../../dist/', import.meta.url);
  const markup = (route) => readFileSync(new URL(`.${route}index.html`, dist), 'utf8');
  const sitemap = readFileSync(new URL('sitemap-0.xml', dist), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.equal(urls.length, sitemapUrls);
  const robotsNoindex = /<meta\b[^>]*name="robots"[^>]*content="[^"]*\bnoindex\b/i;

  for (const route of adsenseReviewNoindexPaths) {
    const html = markup(route);
    assert.match(html, robotsNoindex, route);
    assert.ok(html.includes(`rel="canonical" href="${site}${route}"`), route);
    assert.doesNotMatch(html, /hreflang=|google-adsense-account|pagead\/js\/adsbygoogle\.js/, route);
    assert.ok(!urls.includes(site + route), route);
  }
  for (const route of [
    '/en/', '/en/room-layout-planner/', '/en/furniture-fit-checker/', '/en/furniture-fit-calculator/',
    '/en/bed-room-fit-calculator/', '/en/couch-fit-through-door-calculator/', '/en/room-size-layout-templates/',
    '/en/moving-furniture-size-check/', '/en/about/', '/en/contact/', '/en/privacy/', '/en/terms/',
    '/en/disclaimer/', '/en/changelog/', '/en/layout-guides/10x12-bedroom-queen-desk/',
  ]) {
    assert.ok(urls.includes(site + route), route);
    assert.doesNotMatch(markup(route), robotsNoindex, route);
  }
  for (const url of urls) {
    const route = new URL(url).pathname;
    const head = markup(route).match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] ?? '';
    for (const [, href] of head.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g)) {
      const target = new URL(href);
      assert.equal(target.origin, site, `${route} → ${href}`);
      assert.doesNotMatch(markup(target.pathname), robotsNoindex, `${route} → ${href}`);
    }
  }
  for (const route of ['/en/beam-layout-fix-check/', '/en/room-size-layout-templates/']) {
    assert.doesNotMatch(markup(route), /href="\/en\/contractor-margin-guard\//, route);
  }
});
