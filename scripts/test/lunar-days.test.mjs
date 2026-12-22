import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildDays } from '../generate-lunar-2027.mjs';
import { buildTasks, SEND_OFF_DAY } from '../../src/data/cleaningTasks.ts';
import {
  addDays, isDayOff, isYearBreaker, localToday, movingPlan, pickDays, planCleaning, toIcs, weekdayIndex, ZODIACS,
} from '../../src/scripts/lunarDays.ts';

const days = JSON.parse(readFileSync(new URL('../../src/data/lunar2027.json', import.meta.url), 'utf8'));
const at = (date) => days.find((day) => day.d === date);

test('committed data matches the generator and covers the whole year without gaps', () => {
  assert.deepEqual(days, buildDays());
  assert.equal(days.length, 365);
  days.forEach((day, index) => assert.equal(day.d, addDays('2027-01-01', index)));
  assert.ok(days.every((day) => ZODIACS.includes(day.c)));
});

test('new year dates follow the Taiwan calendar, not the ICU calendar', () => {
  assert.deepEqual([at('2027-02-05').m, at('2027-02-05').n], ['十二月', 29]);
  assert.deepEqual([at('2027-02-06').m, at('2027-02-06').n], ['正月', 1]);
  assert.deepEqual([at('2027-01-31').m, at('2027-01-31').n], ['十二月', 24]);
  assert.deepEqual([at('2027-06-09').m, at('2027-06-09').n], ['五月', 5]);
  assert.deepEqual([at('2027-09-15').m, at('2027-09-15').n], ['八月', 15]);
  assert.equal(at('2027-02-04').t, '立春');
});

test('days off add up to the 121 days announced for 2027', () => {
  assert.equal(days.filter((day) => isDayOff(day.d)).length, 121);
  assert.equal(weekdayIndex('2027-02-06'), 6);
});

test('clash zodiac and year-breaker days follow the day branch', () => {
  const opposite = { 子: '馬', 丑: '羊', 寅: '猴', 卯: '雞', 辰: '狗', 巳: '豬', 午: '鼠', 未: '牛', 申: '虎', 酉: '兔', 戌: '龍', 亥: '蛇' };
  for (const day of days) assert.equal(day.c, opposite[day.g[1]], day.d);
  assert.equal(isYearBreaker(at('2027-03-11')), true);
  assert.ok(days.filter((day) => day.d >= '2027-02-04' && isYearBreaker(day)).every((day) => day.c === '羊'));
});

test('filters combine and never return an excluded day', () => {
  const picked = pickDays(days, { action: 'R', from: '2027-02-10', dayOffOnly: true, avoidZodiacs: ['虎', '羊'], alsoBed: true, skipGhostMonth: true, skipYearBreaker: true });
  assert.ok(picked.length > 0);
  for (const day of picked) {
    assert.ok(day.d >= '2027-02-10' && day.y.includes('R') && day.y.includes('B') && isDayOff(day.d));
    assert.ok(!['虎', '羊'].includes(day.c) && day.m !== '七月' && !isYearBreaker(day));
  }
  assert.deepEqual(pickDays(days, { action: 'R', avoidZodiacs: ZODIACS }), []);
  assert.ok(days.every((day) => ![...day.y].some((code) => day.j.includes(code))), '同一天同一項不能又宜又忌');
});

test('moving countdown keeps its offsets across month and year ends', () => {
  const plan = movingPlan('2027-02-21');
  assert.equal(plan[0].date, '2027-01-22');
  assert.equal(plan.at(-2).date, '2027-02-21');
  assert.equal(movingPlan('2027-01-05')[0].date, '2026-12-06');
});

test('cleaning plan never exceeds a day, waits for send-off and accounts for every minute', () => {
  for (const dayOffMinutes of [60, 120, 180, 300]) for (const weekdayMinutes of [0, 30, 60, 120]) for (const start of ['2026-12-22', '2027-01-16', '2027-01-31', '2027-02-04']) {
    const tasks = buildTasks({ altar: 1, bedroom: 3 });
    const plan = planCleaning(tasks, { start, end: '2027-02-04', weekdayMinutes, dayOffMinutes });
    let placed = 0;
    for (const day of plan.days) {
      assert.ok(day.used <= day.capacity);
      assert.equal(day.used, day.slots.reduce((sum, slot) => sum + slot.minutes, 0));
      if (day.date < SEND_OFF_DAY) assert.ok(!day.slots.some((slot) => slot.taskId === 'altar'));
      placed += day.used;
    }
    assert.equal(placed + plan.leftover.reduce((sum, item) => sum + item.minutes, 0), plan.totalMinutes);
  }
});

test('entryway is always after the altar, and an altar that cannot fit does not block it', () => {
  const tasks = buildTasks({ altar: 1 });
  for (const weekdayMinutes of [0, 30, 60]) for (const dayOffMinutes of [60, 180, 300]) {
    const { days: planned } = planCleaning(tasks, { start: '2026-12-22', end: '2027-02-04', weekdayMinutes, dayOffMinutes });
    const order = planned.flatMap((day) => day.slots.map((slot) => slot.taskId));
    assert.ok(order.lastIndexOf('altar') >= 0 && order.lastIndexOf('altar') < order.indexOf('entry'));
  }
  const early = planCleaning(tasks, { start: '2027-01-16', end: '2027-01-30', weekdayMinutes: 0, dayOffMinutes: 300 });
  assert.deepEqual(early.leftover.map((item) => [item.name, item.tooEarly]), [['神桌', true]]);
});

test('calendar file uses CRLF, folds by bytes and ends all-day events on the next day', () => {
  const ics = toIcs([{ date: '2027-02-28', title: '測試, 逗號', text: '很長的說明'.repeat(30) }], '20261222T000000Z', 'move');
  assert.match(ics, /UID:move-20270228-0@roomfeng\.win/);
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.match(ics, /DTSTART;VALUE=DATE:20270228\r\nDTEND;VALUE=DATE:20270301/);
  assert.match(ics, /測試\\, 逗號/);
  assert.ok(ics.split('\r\n').every((line) => Buffer.byteLength(line) <= 75));
});

test('today uses the local clock', () => {
  assert.equal(localToday(new Date(2027, 0, 3, 1, 0)), '2027-01-03');
});
