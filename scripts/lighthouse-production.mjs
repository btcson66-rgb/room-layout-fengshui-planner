import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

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

function thresholdFailures(entry) {
  const failures = [];
  for (const category of ['accessibility', 'best-practices', 'seo']) {
    if (entry.scores[category] === null || entry.scores[category] < 95) failures.push(`${category} ${entry.scores[category] ?? 'unavailable'} < 95`);
  }
  if (entry.metrics.cls === null || entry.metrics.cls > 0.1) failures.push(`CLS ${entry.metrics.cls ?? 'unavailable'} > 0.1`);
  if (entry.metrics.lcp === null || entry.metrics.lcp > 2500) failures.push(`LCP ${entry.metrics.lcp ?? 'unavailable'}ms > 2500ms`);
  if (entry.metrics.tbt === null || entry.metrics.tbt > 200) failures.push(`TBT ${entry.metrics.tbt ?? 'unavailable'}ms > 200ms`);
  return failures;
}

function buildEntry(report, pathname, url, mode, warning) {
  const entry = {
    origin,
    mode,
    url,
    path: pathname,
    planner: plannerPaths.has(pathname),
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

async function runOnce(pathname, mode, reportPath) {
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
      '--only-categories=performance,accessibility,best-practices,seo',
      '--skip-audits=third-party-cookies,errors-in-console,inspector-issues',
      '--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage',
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

// 2026-12-11：lab 的 TBT／LCP 在 runner 上會隨機擺動（12-06 首頁手機 TBT 208ms、12-08
// 三頁 TBT 216～275ms 與一頁 LCP 2751ms，同一個 commit 其他次都過），一次量測就判紅，
// 部署平均幾天就紅一次。Lighthouse 官方建議以多次量測的中位數判讀，所以：
// 只有效能指標（LCP／CLS／TBT）沒過時，同一頁再量兩次，用三次的中位數判門檻。
// 無障礙／最佳做法／SEO 分數是決定性的，不重量；中位數仍超標就照樣讓 job 變紅。
const PERF_METRICS = ['lcp', 'cls', 'tbt'];
const EXTRA_RUNS_ON_PERF_FAILURE = 2;

function onlyPerfFailures(entry) {
  return Boolean(entry.metrics)
    && entry.failures.length > 0
    && entry.failures.every((failure) => /^(LCP|CLS|TBT) /.test(failure));
}

function median(values) {
  const sorted = values.filter((value) => typeof value === 'number').sort((a, b) => a - b);
  if (!sorted.length) return null;
  return sorted[Math.floor(sorted.length / 2)];
}

// 2026-12-18：排程（每 6 小時）重跑的是同一個 commit，12-14～12-18 的紅燈全是手機 lab LCP
// 2500～2740ms 這種貼著門檻的擺動，同一個 commit 其他次都過，取三次中位數仍會偶發超標。
// ROOMFENG_LIGHTHOUSE_PERF_ADVISORY=1 時（只在 schedule 觸發時設定），LCP／CLS／TBT 的超標
// 改記成 perfWarnings 並在 job 上打 warning，不讓 job 變紅；無障礙／最佳做法／SEO 分數照樣擋。
// push 到 main 的部署不設這個變數，效能門檻維持原樣。
const perfAdvisory = process.env.ROOMFENG_LIGHTHOUSE_PERF_ADVISORY === '1';

function applyPerfAdvisory(entry) {
  if (!perfAdvisory || entry.pass || !onlyPerfFailures(entry)) return entry;
  console.log(`::warning title=Lighthouse lab metric (advisory)::${entry.mode} ${entry.path} ${entry.failures.join('; ')}`);
  return { ...entry, perfWarnings: entry.failures, failures: [], pass: true };
}

for (const mode of modes) {
  for (const pathname of urls) {
    const reportPath = path.join(evidenceDir, `${slug(pathname)}-${mode}.json`);
    const first = await runOnce(pathname, mode, reportPath);
    if (first.pass || !onlyPerfFailures(first)) {
      results.push(applyPerfAdvisory(first));
      continue;
    }
    const attempts = [first];
    for (let extra = 1; extra <= EXTRA_RUNS_ON_PERF_FAILURE; extra += 1) {
      const retryPath = path.join(evidenceDir, `${slug(pathname)}-${mode}-retry${extra}.json`);
      const retry = await runOnce(pathname, mode, retryPath);
      if (retry.metrics) attempts.push(retry);
    }
    const entry = { ...first, metrics: { ...first.metrics } };
    for (const key of PERF_METRICS) entry.metrics[key] = median(attempts.map((attempt) => attempt.metrics[key]));
    entry.attempts = attempts.map((attempt) => ({ metrics: attempt.metrics, failures: attempt.failures }));
    entry.failures = thresholdFailures(entry);
    entry.pass = entry.failures.length === 0;
    entry.judgedOn = `median of ${attempts.length} runs`;
    results.push(applyPerfAdvisory(entry));
  }
}

const summary = {
  origin,
  modes,
  generatedAt: new Date().toISOString(),
  thresholds: {
    contentScores: 95,
    plannerScores: 95,
    lcpMs: 2500,
    cls: 0.1,
    tbtMs: 200,
    perfMetricsJudgedOn: 'one run; median of 3 runs when LCP, CLS or TBT misses',
    skippedExternalAudits: ['third-party-cookies', 'errors-in-console', 'inspector-issues'],
    perfMetricsAdvisory: perfAdvisory,
  },
  results,
  perfWarnings: results.filter((result) => result.perfWarnings).map((result) => ({ mode: result.mode, path: result.path, warnings: result.perfWarnings })),
  pass: results.length === urls.length * modes.length && results.every((result) => result.pass),
};
await fs.writeFile(path.join(evidenceDir, 'lighthouse-summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
process.exitCode = summary.pass ? 0 : 1;
