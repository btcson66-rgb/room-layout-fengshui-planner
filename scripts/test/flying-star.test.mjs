import assert from 'node:assert/strict';
import test from 'node:test';
import {
  annualCentre, annualStars, bearingToDirection, cellOf, DIRECTIONS, houseStudyPalace, palaceOf, placeDesk, planRoom, renderPlanSvg,
} from '../../src/scripts/flyingStar.ts';
import { plannerItems, summarizePlan } from '../../src/scripts/flyingStarSummary.ts';

const names = (year) => Object.fromEntries(Object.entries(annualStars(year)).map(([palace, star]) => [palace, star.number]));

test('annual charts match the published 2026 and 2027 charts', () => {
  assert.deepEqual(names(2026), { 中: 1, 西北: 2, 西: 3, 東北: 4, 南: 5, 北: 6, 西南: 7, 東: 8, 東南: 9 });
  assert.deepEqual(names(2027), { 中: 9, 西北: 1, 西: 2, 東北: 3, 南: 4, 北: 5, 西南: 6, 東: 7, 東南: 8 });
});

test('earlier years give the published annual study positions', () => {
  assert.equal(palaceOf(annualStars(2018), 4), '南');
  assert.equal(palaceOf(annualStars(2019), 4), '北');
  assert.equal(palaceOf(annualStars(2020), 4), '西南');
  assert.equal(annualCentre(2036), annualCentre(2027));
});

test('house study position matches the published table for all eight sittings', () => {
  assert.deepEqual(DIRECTIONS.map((sitting) => houseStudyPalace(sitting)), ['東北', '北', '西北', '中', '南', '西', '西南', '東']);
});

test('bearings map to the nearest direction and report the distance to the boundary', () => {
  assert.deepEqual(bearingToDirection(180), { direction: '南', degreesToBoundary: 22.5 });
  assert.equal(bearingToDirection(359).direction, '北');
  assert.equal(bearingToDirection(-10).direction, '北');
  assert.equal(bearingToDirection(200).degreesToBoundary, 2.5);
});

test('the plan is turned by the door direction, with the door at the bottom', () => {
  const south = planRoom({ year: 2027, widthCm: 360, depthCm: 420, door: 'left', facingDegrees: 180 });
  assert.equal(south.sitting, '北');
  assert.deepEqual([cellOf(south, '南').column, cellOf(south, '南').row], [1, 2]);
  assert.deepEqual([cellOf(south, '東南').column, cellOf(south, '東南').row], [2, 2]);
  assert.equal(south.cells.find((cell) => cell.isVisibleWealthCorner).palace, '東北');
  assert.equal(south.cells.find((cell) => cell.hasDoor).palace, '西南');

  const east = planRoom({ year: 2027, widthCm: 360, depthCm: 420, door: 'right', facingDegrees: 90 });
  assert.equal(east.sitting, '西');
  assert.deepEqual([cellOf(east, '南').column, cellOf(east, '南').row], [0, 1]);
  for (const facingDegrees of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const plan = planRoom({ year: 2027, widthCm: 300, depthCm: 300, door: 'center', facingDegrees });
    assert.equal(new Set(plan.cells.map((cell) => cell.palace)).size, 9);
    assert.equal(cellOf(plan, plan.facing).row, 2);
    assert.equal(plan.cells.filter((cell) => cell.isVisibleWealthCorner).length, 2);
  }
});

test('desk fit includes the chair and needs a wall in that cell', () => {
  const corner = { column: 0, row: 0 };
  assert.deepEqual(placeDesk({ ...corner, widthCm: 120, depthCm: 140 }), { widthCm: 120, depthCm: 60, onSideWall: false });
  assert.deepEqual(placeDesk({ ...corner, widthCm: 120, depthCm: 119 }), { widthCm: 100, depthCm: 60, onSideWall: true });
  assert.equal(placeDesk({ ...corner, widthCm: 100, depthCm: 100 }), null);
  assert.equal(placeDesk({ column: 0, row: 1, widthCm: 100, depthCm: 133 }), null);
  assert.equal(placeDesk({ column: 1, row: 1, widthCm: 300, depthCm: 300 }), null);
});

test('the text and the planner agree, and a desk never shares a cell with the door', () => {
  for (const widthCm of [150, 270, 300, 360, 500]) for (const depthCm of [150, 330, 420, 600]) for (const door of ['left', 'center', 'right']) {
    for (let facingDegrees = 0; facingDegrees < 360; facingDegrees += 45) for (const year of [2026, 2027]) {
      const plan = planRoom({ year, widthCm, depthCm, door, facingDegrees });
      const items = plannerItems(plan);
      const desk = items.find((item) => item.type === 'desk');
      assert.equal(Boolean(desk), summarizePlan(plan)[0].text.includes('靠牆放得下'));
      if (desk) assert.equal(plan.cells.find((cell) => cell.star.number === 4).hasDoor, false);
      for (const item of items) assert.ok(item.xCm >= 0 && item.yCm >= 0 && item.xCm + item.widthCm <= widthCm && item.yCm + item.depthCm <= depthCm);
    }
  }
});

test('the drawing carries the disclaimer and no unresolved values', () => {
  const svg = renderPlanSvg(planRoom({ year: 2027, widthCm: 360, depthCm: 420, door: 'left', facingDegrees: 180 }));
  assert.match(svg, /民俗參考，不保證結果/);
  assert.doesNotMatch(svg, /undefined|NaN/);
});
