import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { CURRENT_TRANSITION, GROWTH_AUTHORITY, ROOMFENG_RELEASE_AUTHORITY } from './release-authority.mjs';

const origin = process.env.ROOMFENG_SEO_ORIGIN ?? 'https://roomfeng.win';
const evidenceDir = path.resolve(process.env.ROOMFENG_SEO_EVIDENCE_DIR ?? 'docs/uiux/evidence/hardening-003/seo');
const expectedSitemapUrlCount = ROOMFENG_RELEASE_AUTHORITY.sitemapUrls;
const pendingRepair = ROOMFENG_RELEASE_AUTHORITY.productionRepair001;
// The transition currently in flight: production still serves the previous release until this one deploys.
const pendingTransition = CURRENT_TRANSITION;
// The 2026-12-15 cleanup is live: its removed articles must not come back.
const adsenseLowValue = ROOMFENG_RELEASE_AUTHORITY.adsenseLowValue002;
// AdSense Week 1 is already live: its noindexed routes stay out of the sitemap in both states.
const adsenseWeek1 = ROOMFENG_RELEASE_AUTHORITY.adsenseReviewWeek1;
const contentCleanup = ROOMFENG_RELEASE_AUTHORITY.contentCleanup001;
// Earlier transitions that are already deployed; their routes must stay in the sitemap.
const deployedTransition = ROOMFENG_RELEASE_AUTHORITY.categoryHubs001;
const requireDeployed = process.env.ROOMFENG_SEO_REQUIRE_DEPLOYED === '1';
const representatives = [
  { path: '/', canonical: '/', sitemap: true },
  { path: '/en/', canonical: '/en/', sitemap: true },
  { path: '/zh/', canonical: '/', sitemap: false, redirect: true },
  { path: '/zh/room-layout-planner/', canonical: '/zh/room-layout-planner/', sitemap: true },
  { path: '/en/room-layout-planner/', canonical: '/en/room-layout-planner/', sitemap: true },
  { path: '/zh/furniture-fit-checker/', canonical: '/zh/furniture-fit-checker/', sitemap: true },
  { path: '/en/furniture-fit-checker/', canonical: '/en/furniture-fit-checker/', sitemap: true },
  { path: '/zh/small-bedroom-layout/', canonical: '/zh/small-bedroom-layout/', sitemap: true },
  { path: '/en/small-bedroom-layout-planner/', canonical: '/en/small-bedroom-layout-planner/', sitemap: true },
  { path: '/zh/studio-apartment-layout/', canonical: '/zh/studio-apartment-layout/', sitemap: true },
  { path: '/en/studio-apartment-layout/', canonical: '/en/studio-apartment-layout/', sitemap: true },
  { path: '/zh/layout-guides/3x3m-bedroom-layout/', canonical: '/zh/layout-guides/3x3m-bedroom-layout/', sitemap: true },
  { path: '/en/layout-guides/10x10-bedroom-layout/', canonical: '/en/layout-guides/10x10-bedroom-layout/', sitemap: true, hreflang: ['en', 'x-default'] },
  { path: '/zh/moving-new-home-os/', canonical: '/zh/moving-new-home-os/', sitemap: true, deployedHreflang: [] },
  { path: '/en/moving-new-home-os/', canonical: '/en/moving-new-home-os/', sitemap: true, deployedHreflang: [], deployedNoindex: true },
];

const failures = [];
const check = (name, pass, detail) => {
  if (!pass) failures.push({ name, detail });
};
const absolute = (pathname) => new URL(pathname, origin).toString();
const canonicalFrom = (html) => html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? '';
const robotsFrom = (html) => html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? '';
const titleFrom = (html) => html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';
const descriptionFrom = (html) => html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? '';
const hreflangFrom = (html) => [...html.matchAll(/<link\s+[^>]*rel=["']alternate["'][^>]*hreflang=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]).sort();
const jsonLdCount = (html) => (html.match(/<script\s+type=["']application\/ld\+json["']/gi) ?? []).length;
const h1Count = (html) => (html.match(/<h1\b/gi) ?? []).length;
const internalAnchorCount = (html) => [...html.matchAll(/<a\s+[^>]*href=["'](\/[^"'#?]*)/gi)].filter((match) => match[1] !== '/').length;

async function fetchText(pathname) {
  const started = Date.now();
  const response = await fetch(absolute(pathname), { redirect: 'manual' });
  const text = await response.text();
  return { status: response.status, text, location: response.headers.get('location') ?? '', durationMs: Date.now() - started };
}

await fs.mkdir(evidenceDir, { recursive: true });
const robots = await fetchText('/robots.txt');
check('robots status', robots.status === 200, robots.status);
check('robots references sitemap index', /Sitemap:\s*https:\/\/roomfeng\.win\/sitemap-index\.xml/i.test(robots.text), robots.text);
check('robots references child sitemap', /Sitemap:\s*https:\/\/roomfeng\.win\/sitemap-0\.xml/i.test(robots.text), robots.text);

const sitemapIndex = await fetchText('/sitemap-index.xml');
const childSitemap = await fetchText('/sitemap-0.xml');
check('sitemap index status', sitemapIndex.status === 200, sitemapIndex.status);
check('child sitemap status', childSitemap.status === 200, childSitemap.status);
check('sitemap index has child', /<loc>https:\/\/roomfeng\.win\/sitemap-0\.xml<\/loc>/i.test(sitemapIndex.text), sitemapIndex.text);
const sitemapUrls = [...childSitemap.text.matchAll(/<loc>(https:\/\/roomfeng\.win[^<]*)<\/loc>/gi)].map((match) => match[1]);
const uniqueSitemapUrls = [...new Set(sitemapUrls)];
check('sitemap has no duplicate URLs', sitemapUrls.length === uniqueSitemapUrls.length, `${sitemapUrls.length} total`);
const sitemapSet = new Set(uniqueSitemapUrls);
const toUrl = (route) => `https://roomfeng.win${route}`;
const removedInCleanup = new Set([...contentCleanup.removedRoutes, ...adsenseWeek1.removedRoutes, ...adsenseLowValue.removedRoutes, ...pendingTransition.removedRoutes]);
const pendingUrls = [...pendingRepair.addedRoutes, ...deployedTransition.addedRoutes, ...ROOMFENG_RELEASE_AUTHORITY.usAnswerPages002.addedRoutes, ...contentCleanup.addedRoutes, ...ROOMFENG_RELEASE_AUTHORITY.yearlyDirection001.addedRoutes, ...ROOMFENG_RELEASE_AUTHORITY.doorwaySightline001.addedRoutes, ...ROOMFENG_RELEASE_AUTHORITY.lunarYear2027.addedRoutes, ...GROWTH_AUTHORITY.addedRoutes]
  .filter((route) => !removedInCleanup.has(route)).map(toUrl);
const isDeployed = uniqueSitemapUrls.length === expectedSitemapUrlCount;
const isPreDeploy = uniqueSitemapUrls.length === pendingTransition.previousSitemapUrls;
check('sitemap count matches deployed or exact pre-deploy authority', isDeployed || isPreDeploy, `${uniqueSitemapUrls.length} vs ${pendingTransition.previousSitemapUrls}/${expectedSitemapUrlCount}`);
check('post-deploy gate requires deployed sitemap', !requireDeployed || isDeployed, `${uniqueSitemapUrls.length} vs ${expectedSitemapUrlCount}`);
if (isDeployed) {
  for (const url of pendingUrls) check(`deployed sitemap includes ${url}`, sitemapSet.has(url), url);
  for (const route of [...adsenseWeek1.removedRoutes, ...adsenseLowValue.removedRoutes, ...pendingTransition.removedRoutes]) {
    const url = toUrl(route);
    check(`deployed sitemap excludes ${url}`, !sitemapSet.has(url), url);
  }
} else if (isPreDeploy) {
  const candidateXml = await fs.readFile(path.resolve('dist/sitemap-0.xml'), 'utf8');
  const candidateUrls = [...candidateXml.matchAll(/<loc>(https:\/\/roomfeng\.win[^<]*)<\/loc>/gi)].map((match) => match[1]);
  const candidateSet = new Set(candidateUrls);
  const added = [...candidateSet].filter((url) => !sitemapSet.has(url)).sort();
  const removed = [...sitemapSet].filter((url) => !candidateSet.has(url)).sort();
  check('candidate sitemap count', candidateSet.size === expectedSitemapUrlCount && candidateUrls.length === candidateSet.size, `${candidateUrls.length} vs ${expectedSitemapUrlCount}`);
  const expectedAdded = pendingTransition.addedRoutes.map(toUrl).sort();
  const expectedRemoved = pendingTransition.removedRoutes.map(toUrl).sort();
  check('pre-deploy candidate adds exactly the registered routes', JSON.stringify(added) === JSON.stringify(expectedAdded), added.slice(0, 10));
  check('pre-deploy candidate removes exactly the registered routes', JSON.stringify(removed) === JSON.stringify(expectedRemoved), removed.slice(0, 10));
}

// Week 1 hreflang/noindex expectations hold whether or not the pending transition has deployed.
const week1Deployed = isDeployed || isPreDeploy;
const representative = [];
for (const entry of representatives) {
  const result = await fetchText(entry.path);
  const canonicalExpected = absolute(entry.canonical);
  const canonical = canonicalFrom(result.text);
  const hreflang = hreflangFrom(result.text);
  const hreflangExpected = (week1Deployed ? entry.deployedHreflang : undefined) ?? entry.hreflang ?? ['en', 'x-default', 'zh'];
  const noindexExpected = week1Deployed && entry.deployedNoindex === true;
  const isRedirectAlias = entry.redirect === true;
  const record = {
    path: entry.path,
    status: result.status,
    location: result.location,
    titlePresent: titleFrom(result.text).trim().length > 0,
    descriptionPresent: descriptionFrom(result.text).trim().length >= 24,
    canonical,
    canonicalExpected,
    canonicalPass: canonical === canonicalExpected,
    robots: robotsFrom(result.text),
    indexable: !/\bnoindex\b/i.test(robotsFrom(result.text)),
    hreflang,
    hreflangExpected,
    hreflangPass: JSON.stringify(hreflang) === JSON.stringify(hreflangExpected),
    jsonLdCount: jsonLdCount(result.text),
    h1Count: h1Count(result.text),
    internalAnchorCount: internalAnchorCount(result.text),
    inSitemap: sitemapSet.has(absolute(entry.path)),
    sitemapExpected: entry.sitemap && !noindexExpected,
    durationMs: result.durationMs,
  };
  record.pass = isRedirectAlias
    ? [301, 302, 307, 308].includes(result.status) && new URL(result.location, origin).toString() === absolute(entry.canonical) && !record.inSitemap
    : result.status === 200
      && record.titlePresent
      && record.descriptionPresent
      && record.canonicalPass
      && record.indexable === !noindexExpected
      && record.hreflangPass
      && record.jsonLdCount > 0
      && record.h1Count === 1
      && record.internalAnchorCount > 0
      && record.inSitemap === record.sitemapExpected;
  if (!record.pass) check(`representative ${entry.path}`, false, record);
  representative.push(record);
}

const sitemapXmlAlias = await fetchText('/sitemap.xml');
check('legacy sitemap alias remains absent', sitemapXmlAlias.status === 404, sitemapXmlAlias.status);

if (week1Deployed) {
  for (const route of pendingRepair.addedRoutes) {
    const result = await fetchText(route);
    check(`deployed trust route ${route}`, result.status === 200 && canonicalFrom(result.text) === absolute(route)
      && !/\bnoindex\b/i.test(robotsFrom(result.text))
      && JSON.stringify(hreflangFrom(result.text)) === JSON.stringify(['en', 'x-default', 'zh']),
    { status: result.status, canonical: canonicalFrom(result.text), hreflang: hreflangFrom(result.text) });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  source: origin,
  expectedSitemapUrlCount,
  sitemapUrlCount: uniqueSitemapUrls.length,
  releaseState: isDeployed ? 'DEPLOYED' : isPreDeploy ? 'PRE_DEPLOY_EXACT_REGISTERED_DELTA' : 'UNEXPECTED',
  requireDeployed,
  sitemapIndexStatus: sitemapIndex.status,
  childSitemapStatus: childSitemap.status,
  robotsStatus: robots.status,
  legacySitemapAliasStatus: sitemapXmlAlias.status,
  representative,
  failures,
  pass: failures.length === 0,
};
await fs.writeFile(path.join(evidenceDir, 'seo-parity.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.pass ? 0 : 1;
