import assert from 'node:assert/strict';
import test from 'node:test';
import { cpuSlowdownFor, judgeRetest, median, onlyPerfFailures, thresholdFailures } from '../lib/lighthouse-gate.mjs';

const run = (lcp, tbt, extra = {}) => {
  const entry = { scores: { accessibility: 100, 'best-practices': 100, seo: 100, ...extra.scores }, metrics: { lcp, tbt, cls: 0 }, benchmarkIndex: 2950, cpuSlowdown: 4 };
  entry.failures = thresholdFailures(entry);
  entry.pass = entry.failures.length === 0;
  return entry;
};

test('limits are unchanged: 2500 ms LCP, 200 ms TBT, 0.1 CLS, 95 points', () => {
  assert.deepEqual(run(2500, 200).failures, []);
  assert.equal(run(2501, 201).failures.length, 2);
  assert.equal(run(1000, 0, { scores: { seo: 94 } }).failures.length, 1);
});
test('only slow machines in mobile mode get a lower CPU slowdown', () => {
  assert.equal(cpuSlowdownFor('mobile', 2400), 3);
  assert.equal(cpuSlowdownFor('mobile', 3200), 4);
  assert.equal(cpuSlowdownFor('mobile', 4300), 4);
  assert.equal(cpuSlowdownFor('mobile', null), 4);
  assert.equal(cpuSlowdownFor('desktop', 2400), 4);
});
test('one bad run passes, a page that is really slow still fails', () => {
  const first = run(4380, 104);
  assert.equal(judgeRetest(first, [run(3517, 120), run(2325, 81), run(1400, 60), run(2200, 70), run(2300, 90)], 3.69).pass, true);
  const slow = judgeRetest(first, [run(2600, 80), run(2700, 80), run(2550, 80), run(2400, 80), run(2650, 80)], 3.69);
  assert.equal(slow.pass, false);
  assert.deepEqual(slow.failures, ['LCP 2600ms > 2500ms']);
  assert.equal(slow.attempts.length, 6);
});
test('a retest that crashed or lost points never turns into a pass', () => {
  const good = [run(1400, 60), run(1400, 60), run(1400, 60), run(1400, 60)];
  assert.equal(judgeRetest(run(3000, 0), [...good, { failures: ['Lighthouse execution failed: x'] }], 4).pass, false);
  assert.equal(judgeRetest(run(3000, 0), [...good, run(1400, 60, { scores: { seo: 90 } })], 4).pass, false);
});
test('score failures are not retested', () => {
  assert.equal(onlyPerfFailures(run(3000, 0)), true);
  assert.equal(onlyPerfFailures(run(3000, 0, { scores: { seo: 90 } })), false);
  assert.equal(onlyPerfFailures(run(1000, 0)), false);
  assert.equal(median([]), null);
});
