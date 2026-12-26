import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import {
  isLiveMeasurementUrl,
  LIGHTHOUSE_BLOCKED_URL_PATTERNS,
  LIGHTHOUSE_HOST_RESOLVER_RULES,
  withoutLiveMeasurement,
} from '../lib/block-live-measurement.mjs';

const blocked = [
  'https://www.google-analytics.com/g/collect?v=2&tid=G-X',
  'https://region1.google-analytics.com/g/collect?v=2',
  'https://analytics.google.com/g/collect?v=2',
  'https://stats.g.doubleclick.net/g/collect?v=2',
  'https://googleads.g.doubleclick.net/pagead/ads?client=ca-pub-1',
  'https://googleads.g.doubleclick.net/pagead/html/r20261201/r20190131/zrt_lookup_fy2021.html',
  'https://pagead2.googlesyndication.com/pagead/gen_204?id=1',
  'https://pagead2.googlesyndication.com/getconfig/sodar?sv=200',
  'https://ep1.adtrafficquality.google/getconfig/sodar?sv=200',
  'https://www.google.com/ads/ga-audiences?v=1',
  'https://www.google.com/g/collect?v=2&tid=G-X',
  'https://www.google.com.tw/g/collect?v=2&tid=G-X',
  'https://www.google.com/ccm/collect?en=page_view',
];
const allowed = [
  'https://roomfeng.win/',
  'https://roomfeng.win/pagead/ads',
  'https://www.googletagmanager.com/gtag/js?id=G-X',
  'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1',
  'https://pagead2.googlesyndication.com/pagead/managed/js/adsense/m202612010101/show_ads_impl_fy2021.js',
  'https://www.google.com/search?q=roomfeng',
  'data:text/plain,collect',
  'not a url',
];

const wildcard = (pattern) => new RegExp(`^${pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
const unresolvable = LIGHTHOUSE_HOST_RESOLVER_RULES.split(', ').map((rule) => wildcard(rule.match(/^MAP (\S+) ~NOTFOUND$/)[1]));
const hostOf = (url) => (URL.canParse(url) ? new URL(url).hostname : '');
const lighthouseBlocks = (url) => unresolvable.some((host) => host.test(hostOf(url)))
  || LIGHTHOUSE_BLOCKED_URL_PATTERNS.some((pattern) => wildcard(pattern).test(url));

test('visits and ad requests are blocked, loaders and first-party URLs are not', () => {
  for (const url of blocked) assert.equal(isLiveMeasurementUrl(url), true, url);
  for (const url of allowed) assert.equal(isLiveMeasurementUrl(url), false, url);
});

test('the Lighthouse flags follow the same rule', () => {
  for (const url of blocked) assert.equal(lighthouseBlocks(url), true, url);
  for (const url of allowed) assert.equal(lighthouseBlocks(url), false, url);
  const runner = readFileSync(new URL('../lighthouse-production.mjs', import.meta.url), 'utf8');
  assert.match(runner, /LIGHTHOUSE_BLOCKED_URL_PATTERNS\.map/);
  assert.match(runner, /--host-resolver-rules="\$\{LIGHTHOUSE_HOST_RESOLVER_RULES\}"/);
});

test('a wrapped browser covers pages and contexts opened later', async () => {
  const routed = [];
  const context = (name) => ({ name, route: async () => { routed.push(name); } });
  const browser = withoutLiveMeasurement({
    newContext: async () => context('context'),
    newPage: async () => ({ context: () => context('page') }),
  });
  await browser.newContext();
  await browser.newPage();
  await browser.newPage();
  assert.deepEqual(routed, ['context', 'page', 'page']);
});

test('every browser gate that CI runs wraps its browser', () => {
  const packageScripts = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).scripts;
  const workflowDirectory = new URL('../../.github/workflows/', import.meta.url);
  const gates = new Set();
  for (const name of readdirSync(workflowDirectory)) {
    const workflow = readFileSync(new URL(name, workflowDirectory), 'utf8');
    for (const [, script] of workflow.matchAll(/npm run ([\w:-]+)/g)) {
      const file = packageScripts[script]?.match(/scripts\/test\/[\w.-]+\.browser\.mjs/)?.[0];
      if (file) gates.add(file);
    }
  }
  assert.ok(gates.size >= 5, [...gates].join(', '));
  for (const file of gates) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    const launches = source.match(/chromium\.launch\(/g) ?? [];
    const wrapped = source.match(/withoutLiveMeasurement\(await chromium\.launch\(/g) ?? [];
    assert.ok(launches.length > 0 && launches.length === wrapped.length, `${file} must wrap chromium.launch()`);
  }
});
