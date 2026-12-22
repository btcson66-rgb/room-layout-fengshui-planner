// Pass/fail rules for the Lighthouse gate, kept apart from the runner so they can be tested.
//
// GitHub 的測試機速度差很多：2026-12-20～22 的 16 次部署，benchmarkIndex 中位數從 2420 到 4308，
// 同一批頁面的手機 TBT 中位數就從 179ms 變 56ms。Lighthouse 預設固定把 CPU 放慢 4 倍，
// 慢機器等於被放慢兩次。沒過時改用按機器速度校正的倍率重量，門檻不變。
export const LIMITS = { score: 95, lcpMs: 2500, cls: 0.1, tbtMs: 200 };
export const REFERENCE_BENCHMARK = 3200; // 上述 16 次部署的中位數
export const DEFAULT_CPU_SLOWDOWN = 4; // Lighthouse 手機預設
export const RETEST_RUNS = 5;
const PERF_METRICS = ['lcp', 'cls', 'tbt'];

export function thresholdFailures({ scores, metrics }) {
  const failures = [];
  for (const category of ['accessibility', 'best-practices', 'seo']) {
    if (scores[category] === null || scores[category] < LIMITS.score) failures.push(`${category} ${scores[category] ?? 'unavailable'} < ${LIMITS.score}`);
  }
  if (metrics.cls === null || metrics.cls > LIMITS.cls) failures.push(`CLS ${metrics.cls ?? 'unavailable'} > ${LIMITS.cls}`);
  if (metrics.lcp === null || metrics.lcp > LIMITS.lcpMs) failures.push(`LCP ${metrics.lcp ?? 'unavailable'}ms > ${LIMITS.lcpMs}ms`);
  if (metrics.tbt === null || metrics.tbt > LIMITS.tbtMs) failures.push(`TBT ${metrics.tbt ?? 'unavailable'}ms > ${LIMITS.tbtMs}ms`);
  return failures;
}

export function onlyPerfFailures(entry) {
  return Boolean(entry.metrics)
    && entry.failures.length > 0
    && entry.failures.every((failure) => /^(LCP|CLS|TBT) /.test(failure));
}

export function median(values) {
  const sorted = values.filter((value) => typeof value === 'number').sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
}

/** 只在手機模式、機器比基準慢時調低；快機器和讀不到速度時維持 4 倍。 */
export function cpuSlowdownFor(mode, benchmarkIndex) {
  if (mode !== 'mobile' || !(benchmarkIndex > 0) || benchmarkIndex >= REFERENCE_BENCHMARK) return DEFAULT_CPU_SLOWDOWN;
  return Math.round((DEFAULT_CPU_SLOWDOWN * benchmarkIndex / REFERENCE_BENCHMARK) * 100) / 100;
}

/** 用重量結果的中位數判定；分數類取最差的一次，任何一次沒量成就不算過。 */
export function judgeRetest(first, retests, cpuSlowdown) {
  const measured = retests.filter((entry) => entry.metrics);
  const entry = { ...first, metrics: { ...first.metrics } };
  for (const key of PERF_METRICS) entry.metrics[key] = median(measured.map((run) => run.metrics[key]));
  entry.failures = thresholdFailures(entry);
  for (const run of retests) entry.failures.push(...run.failures.filter((failure) => !/^(LCP|CLS|TBT) /.test(failure)));
  entry.pass = measured.length === retests.length && entry.failures.length === 0;
  entry.attempts = [first, ...retests].map((run) => ({ metrics: run.metrics, benchmarkIndex: run.benchmarkIndex, cpuSlowdown: run.cpuSlowdown, failures: run.failures }));
  entry.judgedOn = `median of ${measured.length} retests at ${cpuSlowdown}x CPU slowdown`;
  return entry;
}
