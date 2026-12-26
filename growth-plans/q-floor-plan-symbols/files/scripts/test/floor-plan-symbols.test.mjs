import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PLAN_SYMBOLS, SYMBOL_CATEGORIES, searchEntries, sizeLines, symbolSvg } from '../../src/scripts/planSymbols.ts';
import { filterSymbols } from '../../src/scripts/symbolFilter.ts';
import * as plan from '../../src/scripts/samplePlan.ts';
import { symbolChartSvg, wrapLine } from '../../src/scripts/symbolChart.ts';

const find = (query, category) => filterSymbols(searchEntries, query, category).map((entry) => entry.id);
const boxesOverlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** 示範圖的兩扇門，鉸鏈都在掃過範圍的左下角。 */
const doorHits = ({ hinge, width }, item) => {
  const dx = Math.max(item.x - hinge.x, 0);
  const dy = Math.max(hinge.y - (item.y + item.h), 0);
  return item.x + item.w > hinge.x && item.y < hinge.y && Math.hypot(dx, dy) < width;
};
const cleanSvg = (svg) => {
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|null/);
  assert.doesNotMatch(svg, /(?: width| height| r| rx| ry)="-/);
};

test('every symbol has its own id, a drawing, an explanation and a site check', () => {
  assert.ok(PLAN_SYMBOLS.length >= 30);
  assert.equal(new Set(PLAN_SYMBOLS.map((symbol) => symbol.id)).size, PLAN_SYMBOLS.length);
  assert.equal(new Set(PLAN_SYMBOLS.map((symbol) => symbol.name)).size, PLAN_SYMBOLS.length);
  assert.equal(new Set(PLAN_SYMBOLS.map((symbol) => symbol.draw)).size, PLAN_SYMBOLS.length);
  for (const symbol of PLAN_SYMBOLS) {
    assert.match(symbol.id, /^[a-z-]+$/);
    assert.match(symbol.draw, /^<(?:rect|path|circle)/, symbol.id);
    cleanSvg(symbolSvg(symbol));
    assert.ok(symbol.tells.length >= 15 && symbol.check.length >= 10, symbol.id);
    assert.ok(!symbol.sizeNote || symbol.sizes, `${symbol.id} has a size note without a size`);
    for (const { href } of symbol.sources ?? []) assert.match(href, /^(?:https:\/\/|\/zh\/).+/);
  }
  for (const { id } of SYMBOL_CATEGORIES) assert.ok(PLAN_SYMBOLS.some((symbol) => symbol.category === id), id);
});

test('sizes are plausible centimetres and every size has a source or a note', () => {
  for (const symbol of PLAN_SYMBOLS.filter((item) => item.sizes)) {
    assert.ok(symbol.sources?.length || symbol.sizeNote, symbol.id);
    for (const { parts } of symbol.sizes) for (const [name, min, max] of parts) {
      assert.ok(min !== null || max !== null);
      if (min !== null && max !== null) assert.ok(min <= max, `${symbol.id} ${name}`);
      for (const value of [min, max]) if (value !== null) assert.ok(value >= 10 && value <= 260, `${symbol.id} ${name} ${value}`);
    }
  }
  const byId = Object.fromEntries(PLAN_SYMBOLS.map((symbol) => [symbol.id, sizeLines(symbol)]));
  assert.deepEqual(byId['double-bed'], ['雙人 5 尺：寬 152、長 188', '加大 6 尺：寬 182、長 188', '特大 6 × 7 尺：寬 182、長 212']);
  assert.deepEqual(byId.stairs, ['一般住宅：寬 75 以上、級高 20 以下、級深 21 以上']);
});

test('search finds symbols by the words people type', () => {
  assert.equal(find('').length, PLAN_SYMBOLS.length);
  assert.equal(find('平面圖符號').length, PLAN_SYMBOLS.length);
  assert.deepEqual(find('平面圖冰箱符號'), ['fridge']);
  assert.deepEqual(find('ref'), ['fridge']);
  assert.deepEqual(find('ＲＥＦ'), ['fridge']);
  assert.deepEqual(find('平面圖門的方向'), ['single-door']);
  assert.deepEqual(find('平面圖門畫法').slice(0, 5), ['single-door', 'double-door', 'sliding-door', 'folding-door', 'main-entrance']);
  assert.equal(find('平面圖窗戶符號').length, 5);
  assert.deepEqual(find('s'), ['switch']);
  assert.deepEqual(find('X'), ['elevator', 'tall-cabinet']);
  assert.deepEqual(find('柱子'), ['column']);
  assert.deepEqual(find('床'), ['single-bed', 'double-bed']);
  assert.deepEqual(find('洗手臺'), ['basin']);
  assert.deepEqual(find('冷氣 插座'), ['dedicated-socket']);
  assert.deepEqual(find('床', 'kitchen'), []);
  assert.deepEqual(find('游泳池'), []);
  assert.equal(find('', 'kitchen').length, PLAN_SYMBOLS.filter((symbol) => symbol.category === 'kitchen').length);
});

test('sample plan: rooms add up, objects stay in their room and do not overlap', () => {
  const { FLAT, ROOMS, ITEMS, COLUMN, HOB, HOOD, SINK } = plan;
  assert.equal(ROOMS.living.w + 10 + ROOMS.bedroom.w, FLAT.w);
  assert.equal(ROOMS.bedroom.h + 10 + ROOMS.bathroom.h, FLAT.h);
  const within = (inner, outer) => inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
  const items = Object.entries({ ...ITEMS, column: COLUMN });
  for (const [name, item] of items) assert.equal(Object.values(ROOMS).filter((room) => within(item, room)).length, 1, name);
  for (const [i, [nameA, a]] of items.entries()) for (const [nameB, b] of items.slice(i + 1)) assert.ok(!boxesOverlap(a, b), `${nameA} overlaps ${nameB}`);
  assert.ok(within(HOB, ITEMS.counter) && within(SINK, ITEMS.counter) && within(HOOD, ITEMS.counter));
  assert.ok(!boxesOverlap(HOB, SINK));
});

test('sample plan: only the fridge is in the way of a door', () => {
  const { ITEMS, COLUMN, MAIN_DOOR, BEDROOM_DOOR, BATH_DOOR, ROOMS, maxOpenAngle } = plan;
  assert.deepEqual(Object.keys(ITEMS).filter((name) => doorHits(MAIN_DOOR, ITEMS[name])), ['fridge']);
  assert.equal(maxOpenAngle(MAIN_DOOR, { ...ITEMS.fridge, y: ITEMS.fridge.y - plan.NUMBERS.moveFridge }), 90);
  const bedroom = [ITEMS.bed, ITEMS.wardrobe, COLUMN];
  assert.ok(bedroom.every((item) => !doorHits(BEDROOM_DOOR, item)));
  // 拉門往上滑的那段牆，不能碰到臥室的門
  assert.ok(BATH_DOOR.from - BATH_DOOR.panel >= BEDROOM_DOOR.hinge.y);
  assert.ok(BATH_DOOR.panel > BATH_DOOR.to - BATH_DOOR.from);
  assert.ok(BATH_DOOR.from >= ITEMS.washer.y + ITEMS.washer.h && BATH_DOOR.to <= ROOMS.bathroom.y + ROOMS.bathroom.h);
});

test('sample plan notes use the numbers from the drawing', () => {
  assert.deepEqual(plan.NUMBERS, { doorAngle: 51, doorGap: 70, moveFridge: 20, bedRight: 68, besideColumn: 18, bedToWardrobe: 67, windowOpen: 90, kitchenAisle: 80, washerToWall: 110 });
  assert.equal(plan.PLAN_NOTES.length, 9);
  const svg = plan.samplePlanSvg();
  cleanSvg(svg);
  for (const { at: [x, y] } of plan.PLAN_NOTES) assert.ok(x > 0 && x < plan.FLAT.w && y > 0 && y < plan.FLAT.h);
  // 編號不能互相蓋住
  for (const [i, a] of plan.PLAN_NOTES.entries()) for (const b of plan.PLAN_NOTES.slice(i + 1)) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 44);
});

test('the download chart is generated from the current symbol data', () => {
  const svg = symbolChartSvg();
  cleanSvg(svg);
  for (const symbol of PLAN_SYMBOLS) assert.ok(svg.includes(`>${symbol.name}</text>`), symbol.name);
  assert.equal(readFileSync('public/downloads/roomfeng-floor-plan-symbols.svg', 'utf8'), svg, '重跑 scripts/draw-plan-symbol-chart.mjs');
  assert.deepEqual(wrapLine('一般住宅：寬 75 以上、級高 20 以下、級深 21 以上'), ['一般住宅：寬 75 以上', '級高 20 以下、級深 21 以上']);
});
