import assert from 'node:assert/strict';
import test from 'node:test';
import {
  describePing, overlaps, pingOf, planPing, presetSize, renderPingSvg, WALKWAY_CM, cautionPing,
} from '../../src/scripts/pingRoom.ts';

const SIZE = {
  雙人床: [152, 188], 單人床: [105, 188], 衣櫃: [60, 120], 書桌: [60, 120], 椅子: [60, 120], 三人沙發: [90, 210],
};
const placed = (layout) => layout.items.map((item) => item.label);
const layouts = [];
const add = (from, to, maxLength, step) => {
  for (let width = from; width <= to; width += step) {
    for (let length = 150; length <= maxLength; length += step) layouts.push([planPing(width, length), `${width}×${length}`]);
  }
};
// Every 7 cm where rooms are tight and items start to drop out, every 25 cm over the whole range.
add(150, 450, 600, 7);
add(150, 1000, 1200, 25);
const sweep = (check) => layouts.forEach(([layout, name]) => check(layout, name));

test('quick sizes are 3:4 rectangles rounded to 5 cm, except the existing 5 ping default', () => {
  assert.deepEqual([3, 5, 6, 8, 10, 15, 20, 50].map((ping) => Object.values(presetSize(ping))), [
    [275, 365], [330, 500], [385, 515], [445, 595], [500, 665], [610, 815], [705, 940], [1115, 1485],
  ]);
});

test('nothing overlaps, leaves the room, blocks the door or narrows the walkway, at any size', () => {
  sweep((layout, name) => {
    const { width, length, door, items, clear, walkway } = layout;
    assert.ok(door.x >= 0 && door.x + door.w <= width && door.y + door.h === length && door.w === 90 && door.h === 90, name);
    items.forEach((item, index) => {
      assert.deepEqual([item.w, item.h].sort((a, b) => a - b), SIZE[item.label], `${name} ${item.label} is to scale`);
      assert.ok(item.x >= 0 && item.y >= 0 && item.x + item.w <= width && item.y + item.h <= length, `${name} ${item.label} inside`);
      assert.ok(!overlaps(item, door), `${name} ${item.label} clear of the door`);
      for (const other of items.slice(index + 1)) assert.ok(!overlaps(item, other), `${name} ${item.label}/${other.label}`);
      for (const zone of clear) assert.ok(!overlaps(item, zone), `${name} ${item.label} keeps access free`);
    });
    const bed = items.find((item) => item.kind === 'bed');
    assert.equal(Boolean(bed), Boolean(walkway), name);
    if (!bed) return;
    assert.ok(walkway.cm >= WALKWAY_CM, `${name} walkway ${walkway.cm}`);
    // The reported walkway really is empty along the whole side of the bed, and no wider than that.
    const strip = (cm) => (bed.w === 188 ? { x: bed.x, y: bed.y + bed.h, w: bed.w, h: cm } : { x: bed.x + bed.w, y: bed.y, w: cm, h: bed.h });
    const hits = (cm) => items.some((item) => item !== bed && overlaps(item, strip(cm)))
      || strip(cm).x + strip(cm).w > width || strip(cm).y + strip(cm).h > length;
    assert.ok(!hits(walkway.cm), `${name} reported walkway is clear`);
    assert.ok(hits(walkway.cm + 1), `${name} reported walkway is the narrowest`);
  });
});

test('the desk always has its chair, and every item is either drawn or listed as not fitting', () => {
  sweep((layout, name) => {
    const labels = placed(layout);
    assert.equal(labels.includes('書桌'), labels.includes('椅子'), name);
    for (const label of ['衣櫃', '書桌', '三人沙發']) {
      assert.notEqual(labels.includes(label), layout.missing.includes(label), `${name} ${label}`);
    }
    assert.equal(labels.includes('雙人床'), !layout.missing.includes('雙人床') && !layout.missing.includes('床'), name);
  });
});

/** Independent check: walk a 5 cm grid with a body of `size` cm from the doorway. A 60 cm gap always admits 55. */
function reaches(layout, target, size) {
  const { width, length, door, items } = layout;
  const ok = (x, y) => x >= 0 && y >= 0 && x + size <= width && y + size <= length
    && !items.some((item) => item.kind !== 'chair' && overlaps(item, { x, y, w: size, h: size }));
  const start = [Math.ceil(door.x / 5) * 5, Math.floor((length - size) / 5) * 5];
  const queue = [start];
  const seen = new Set([start.join()]);
  while (queue.length) {
    const [x, y] = queue.pop();
    if (overlaps({ x, y, w: size, h: size }, target)) return true;
    for (const [dx, dy] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
      const next = [x + dx, y + dy];
      if (!seen.has(next.join()) && ok(...next)) { seen.add(next.join()); queue.push(next); }
    }
  }
  return false;
}

test('a person can walk from the door to the bed, wardrobe, chair and sofa', () => {
  const blocked = [];
  layouts.filter((_, index) => index % 3 === 0).forEach(([layout, name]) => {
    const chair = layout.items.find((item) => item.kind === 'chair');
    for (const target of [...layout.clear, ...(chair ? [chair] : [])]) {
      if (!reaches(layout, target, 55)) blocked.push(`${name} ${JSON.stringify(target)}`);
    }
  });
  assert.deepEqual(blocked, []);
});

test('a single bed is only used when a double does not fit', () => {
  assert.ok(placed(planPing(275, 365)).includes('雙人床'));
  const narrow = planPing(170, 380);
  assert.ok(placed(narrow).includes('單人床'));
  assert.ok(narrow.missing.includes('雙人床'));
  assert.ok(planPing(150, 150).missing.includes('床'));
});

test('the sentence states the fit and the walkway', () => {
  assert.match(describePing(planPing(275, 365)), /^275 × 365 公分（約 3 坪）放得下雙人床、衣櫃和書桌，床邊最窄的走道 63 公分。照這樣擺，三人沙發放不下。$/);
  assert.match(describePing(planPing(330, 500)), /約 5 坪.*三人沙發，床邊最窄的走道 118 公分。$/);
  assert.match(describePing(planPing(500, 665)), /約 10 坪/);
  assert.match(describePing(planPing(170, 380)), /放得下單人床和衣櫃.*雙人床擺不進去，改畫單人床。/);
  assert.match(describePing(planPing(80, 500)), /放不下床/);
});

test('the whole-home note appears only above 15 ping, the shape note only for corridors', () => {
  assert.equal(cautionPing(500, 665), '');
  assert.match(cautionPing(705, 940), /^20 坪通常是一整戶/);
  assert.ok(pingOf(610, 815) > 15);
  // Typing only the area keeps the width, so 50 ping becomes a 330 × 5008 corridor.
  assert.match(cautionPing(330, 5008), /很狹長/);
  assert.doesNotMatch(cautionPing(705, 940), /很狹長/);
});

test('the drawing is to scale, deterministic and free of unresolved values', () => {
  for (const [width, length] of [[275, 365], [330, 500], [705, 940], [170, 380], [80, 500], [330, 5008], [9000, 150]]) {
    const layout = planPing(width, length);
    const svg = renderPingSvg(layout);
    assert.equal(svg, renderPingSvg(planPing(width, length)));
    assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
    assert.ok(svg.length < 6000, `${width}×${length}: ${svg.length}`);
  }
  const svg = renderPingSvg(planPing(330, 500));
  const [, roomW, roomH] = svg.match(/<rect width="([\d.]+)" height="([\d.]+)" fill="#fff"/).map(Number);
  const [, bedW, bedH] = svg.match(/<rect x="0" y="0" width="([\d.]+)" height="([\d.]+)"/).map(Number);
  assert.ok(Math.abs(roomW / roomH - 330 / 500) < 0.002);
  assert.ok(Math.abs(bedW / roomW - 152 / 330) < 0.002);
  assert.ok(Math.abs(bedH / roomH - 188 / 500) < 0.002);
});
