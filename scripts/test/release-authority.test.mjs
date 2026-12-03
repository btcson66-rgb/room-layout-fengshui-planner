import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROOMFENG_RELEASE_AUTHORITY } from '../release-authority.mjs';
import { CONTENT_CLEANUP_TRANSITION } from '../content-cleanup-transition.mjs';

test('current release authority records the demand consolidation and preserves prior transitions', () => {
  assert.deepEqual(ROOMFENG_RELEASE_AUTHORITY, {
    contentCleanup001: CONTENT_CLEANUP_TRANSITION,
    buildPages: 189,
    sitemapUrls: 178,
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
  assert.equal(previousSitemapUrls - removedRoutes.length + addedRoutes.length, ROOMFENG_RELEASE_AUTHORITY.sitemapUrls);
  assert.ok(addedRoutes.every((route) => !removedRoutes.includes(route)));
});
