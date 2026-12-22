import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { LIGHTHOUSE_BLOCKED_URL_PATTERNS, LIGHTHOUSE_HOST_RESOLVER_RULES } from './lib/block-live-measurement.mjs';
import { cpuSlowdownFor, judgeRetest, LIMITS, onlyPerfFailures, REFERENCE_BENCHMARK, RETEST_RUNS, thresholdFailures } from './lib/lighthouse-gate.mjs';

const execFileAsync = promisify(execFile);
const origin = process.env.ROOMFENG_LIGHTHOUSE_ORIGIN ?? 'https://roomfeng.win';
const modes = (process.env.ROOMFENG_LIGHTHOUSE_MODES ?? 'desktop,mobile')
  .split(',')
  .map((mode) => mode.trim())
  .filter((mode) => mode === 'desktop' || mode === 'mobile');
if (modes.length === 0) throw new Error('ROOMFENG_LIGHTHOUSE_MODES must contain desktop and/or mobile');

const urls = [
  '/',
  '/en/',
  '/zh/room-layout-planner/',
  '/en/room-layout-planner/',
  '/zh/furniture-fit-checker/',
  '/en/furniture-fit-checker/',
  '/en/small-bedroom-layout-planner/',
  '/en/studio-apartment-layout/',
  '/en/layout-guides/10x10-bedroom-layout/',
];
const plannerPaths = new Set(['/zh/room-layout-planner/', '/en/room-layout-planner/']);

function score(report, category) {
  const value = report.categories?.[category]?.score;
  return typeof value === 'number' ? Math.round(value * 100) : null;
}

function metric(report, id) {
  const value = report.audits?.[id]?.numericValue;
  return typeof value === 'number' ? Math.round(value * 100) / 100 : null;
}

function slug(urlPath) {
  return urlPath === '/' ? 'home' : urlPath.replace(/^\/+|\/+$/g, '').replaceAll('/', '--');
}

function buildEntry(report, pathname, url, mode, warning) {
  const { benchmarkIndex } = report.environment ?? {};
  const entry = {
    origin,
    mode,
    url,
    path: pathname,
    planner: plannerPaths.has(pathname),
    benchmarkIndex: benchmarkIndex ?? null,
    cpuSlowdown: report.configSettings?.throttling?.cpuSlowdownMultiplier ?? null,
    scores: {
      performance: score(report, 'performance'),
      accessibility: score(report, 'accessibility'),
      'best-practices': score(report, 'best-practices'),
      seo: score(report, 'seo'),
    },
    metrics: {
      lcp: metric(report, 'largest-contentful-paint'),
      cls: metric(report, 'cumulative-layout-shift'),
      tbt: metric(report, 'total-blocking-time'),
      fcp: metric(report, 'first-contentful-paint'),
    },
  };
  if (warning) entry.executionWarning = warning;
  entry.failures = thresholdFailures(entry);
  entry.pass = entry.failures.length === 0;
  return entry;
}

const evidenceDir = path.resolve(process.env.ROOMFENG_LIGHTHOUSE_DIR ?? 'docs/uiux/evidence/hardening-003/lighthouse');
await fs.mkdir(evidenceDir, { recursive: true });
const lighthouseCli = path.resolve('node_modules/lighthouse/cli/index.js');
const results = [];

async function runOnce(pathname, mode, reportPath, cpuSlowdown) {
  const url = `${origin}${pathname}`;
  const modeArgs = mode === 'mobile'
    ? ['--form-factor=mobile', '--screenEmulation.mobile', '--screenEmulation.width=390', '--screenEmulation.height=844', '--screenEmulation.deviceScaleFactor=1']
    : ['--preset=desktop'];
  try {
    await execFileAsync(process.execPath, [lighthouseCli,
      url,
      '--output=json',
      `--output-path=${reportPath}`,
      ...modeArgs,
      ...(cpuSlowdown ? [`--throttling.cpuSlowdownMultiplier=${cpuSlowdown}`] : []),
      '--only-categories=performance,accessibility,best-practices,seo',
      '--skip-audits=third-party-cookies,errors-in-console,inspector-issues',
      `--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage --host-resolver-rules="${LIGHTHOUSE_HOST_RESOLVER_RULES}"`,
      ...LIGHTHOUSE_BLOCKED_URL_PATTERNS.map((pattern) => `--blocked-url-patterns=${pattern}`),
      '--quiet',
    ], { windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    const report = JSON.parse(await fs.readFile(reportPath, 'utf8'));
    return buildEntry(report, pathname, url, mode);
  } catch (error) {
    try {
      const report = JSON.parse(await fs.readFile(reportPath, 'utf8'));
      return buildEntry(report, pathname, url, mode, `Lighthouse process cleanup warning: ${error.message.split('\n')[0]}`);
    } catch {
      return { origin, mode, url, path: pathname, planner: plannerPaths.has(pathname), pass: false, failures: [`Lighthouse execution failed: ${error.message}`] };
    }
  }
}

// 2026-12-11：lab 的 TBT／LCP 在 runner 上會隨機擺動，一次量測就判紅，部署平均幾天就紅一次。
// 只有效能指標（LCP／CLS／TBT）沒過時，同一頁再量 5 次，用中位數判門檻；慢機器校正 CPU 倍率。
// 首次失敗的那次不算進中位數，否則等於先扣一票：`/en/` 單次約四分之一會超過 LCP 門檻（廣告程式
// 與 LCP 圖片誰先載入完，lab 推估就差約 900ms），舊的「連首次共三次」約有 12% 會誤判紅燈。
// 無障礙／最佳做法／SEO 分數是決定性的，不重量；中位數仍超標就照樣讓 job 變紅。
for (const mode of modes) {
  for (const pathname of urls) {
    const reportPath = path.join(evidenceDir, `${slug(pathname)}-${mode}.json`);
    const first = await runOnce(pathname, mode, reportPath);
    if (first.pass || !onlyPerfFailures(first)) {
      results.push(first);
      continue;
    }
    const cpuSlowdown = mode === 'mobile' ? cpuSlowdownFor(mode, first.benchmarkIndex) : undefined;
    const retests = [];
    for (let run = 1; run <= RETEST_RUNS; run += 1) {
      retests.push(await runOnce(pathname, mode, path.join(evidenceDir, `${slug(pathname)}-${mode}-retry${run}.json`), cpuSlowdown));
    }
    results.push(judgeRetest(first, retests, cpuSlowdown ?? first.cpuSlowdown));
  }
}

const summary = {
  origin,
  modes,
  generatedAt: new Date().toISOString(),
  thresholds: {
    contentScores: LIMITS.score,
    plannerScores: LIMITS.score,
    lcpMs: LIMITS.lcpMs,
    cls: LIMITS.cls,
    tbtMs: LIMITS.tbtMs,
    perfMetricsJudgedOn: `one run; median of ${RETEST_RUNS} retests when LCP, CLS or TBT misses`,
    referenceBenchmark: REFERENCE_BENCHMARK,
    skippedExternalAudits: ['third-party-cookies', 'errors-in-console', 'inspector-issues'],
  },
  results,
  pass: results.length === urls.length * modes.length && results.every((result) => result.pass),
};
await fs.writeFile(path.join(evidenceDir, 'lighthouse-summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
process.exitCode = summary.pass ? 0 : 1;
