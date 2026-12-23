import assert from 'node:assert/strict';
import test from 'node:test';
import { approvedLayouts } from '../../src/small-space/approved-layouts.ts';
import { itemRect, validateLayoutGeometry } from '../../src/small-space/geometry.ts';
import { backWall, measureClearances } from '../../src/small-space/measure.ts';
import { matchLayouts } from '../../src/small-space/matcher.ts';
import { renderLayoutSvg } from '../../src/small-space/renderer.ts';
import { tenFootGuideLayouts } from '../../src/small-space/ten-foot-guide-layouts.ts';

const plans = [...approvedLayouts, ...tenFootGuideLayouts];
const onWall = (item, layout) => {
  const box = itemRect(item);
  return { top: box.top, left: box.left, right: layout.roomWidthMm - box.right, bottom: layout.roomLengthMm - box.bottom }[backWall(item)];
};

test('every plan is free of overlaps, with the door opening into the room', () => {
  assert.equal(approvedLayouts.length, 30);
  for (const layout of plans) assert.deepEqual(validateLayoutGeometry(layout).issues, [], layout.id);
});

test('beds, desks and storage stand with their back to a wall', () => {
  // A room divider and a dining table may stand free.
  for (const layout of plans) {
    for (const item of layout.furniture) {
      if (['bed', 'desk', 'wardrobe', 'dresser', 'nightstand', 'storage-cabinet', 'sofa', 'loveseat'].includes(item.type)) {
        assert.ok(Math.abs(onWall(item, layout)) <= 1, `${layout.id}: ${item.id} is ${onWall(item, layout)} mm off its wall`);
      }
    }
  }
});

test('the published clearances are the ones measured on the drawing', () => {
  for (const layout of plans) {
    assert.deepEqual(layout.clearances, measureClearances(layout, { studio: layout.id.startsWith('ST-') }), layout.id);
    for (const [key, value] of Object.entries(layout.clearances)) assert.ok(value >= 600, `${layout.id} ${key} ${value}`);
  }
});

test('every plan has its own Chinese name and notes', () => {
  assert.equal(new Set(approvedLayouts.map((layout) => layout.zh.archetype)).size, 30);
  for (const layout of approvedLayouts) assert.ok(layout.zh.bestFor && layout.zh.tradeOff, layout.id);
});

test('the drawing puts a turned bed where the data says it is', () => {
  const layout = approvedLayouts.find((entry) => entry.id === 'BR-1012-001');
  const box = itemRect(layout.furniture.find((item) => item.type === 'bed'));
  assert.match(renderLayoutSvg(layout), new RegExp(`<rect x="${box.left}" y="${box.top}" width="${box.right - box.left}" height="${box.bottom - box.top}"`));
});

test('the matcher counts measured gaps', () => {
  const [match] = matchLayouts(approvedLayouts.filter((layout) => layout.id === 'BR-1012-003'), {
    width: 10, length: 12, unit: 'ft', shape: 'rectangle', occupancy: 'single', requiredFurniture: ['bed'], priorities: ['circulation'], locale: 'en-US',
  });
  assert.ok(match.whyItMatches.includes('Every measured gap is at least 750 mm.'));
});
