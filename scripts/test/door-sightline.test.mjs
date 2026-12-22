import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeSightline, describeSightline, renderSightlineSvg, validateSightline } from '../../src/scripts/doorSightline.ts';

const base = {
  roomWidth: 300, roomDepth: 360, doorLeft: 20, doorWidth: 85, hinge: 'left', swing: 'in', eyeHeight: 155,
  item: { label: '衣櫃', x: 0, y: 150, width: 60, depth: 120, height: 200 },
};
const run = (change = {}, item = {}) => analyzeSightline({ ...base, ...change, item: { ...base.item, ...item } });

test('overlap and shifts use the door opening', () => {
  const result = run();
  assert.equal(result.overlap, 40);
  assert.equal(result.shiftLeft, null);
  assert.equal(result.shiftRight, 105);
  assert.equal(run({}, { x: 105 }).overlap, 0);
  assert.equal(run({}, { x: 105 }).shiftRight, null);
  assert.equal(run({}, { x: 150, width: 60 }).overlap, 0);
});

test('the door leaf only hits furniture inside its quarter circle', () => {
  assert.equal(run().doorHitsItem, false);
  assert.equal(run({}, { y: 60 }).doorHitsItem, true);
  assert.equal(run({ swing: 'out' }, { y: 60 }).doorHitsItem, false);
  assert.equal(run({ hinge: 'right' }, { y: 80, width: 25 }).doorHitsItem, false);
});

test('every sight line from the doorway to the furniture meets the screen, and it is tall enough', () => {
  for (const x of [0, 40, 100, 170]) for (const y of [130, 200, 230]) for (const height of [50, 75, 155, 200]) {
    const { screen, input } = run({}, { x, y, height });
    assert.ok(screen, `${x},${y}`);
    assert.ok(screen.left >= 0 && screen.left + screen.width <= input.roomWidth + 1e-9);
    for (const eye of [40, 62.5, 85]) for (const cx of [x, x + 60]) for (const cy of [y, y + 120]) {
      const at = eye + ((cx - eye) * screen.distance) / cy;
      assert.ok(at >= screen.left - 1e-6 && at <= screen.left + screen.width + 1e-6, `${x},${y},${eye},${cx},${cy}`);
      assert.ok(155 + ((height - 155) * screen.distance) / cy <= screen.height + 1e-6);
    }
  }
});

test('no screen is suggested when it cannot stand between the door swing and the furniture', () => {
  assert.equal(run({}, { y: 100 }).screen, null);
  assert.match(describeSightline(run({}, { y: 100 })).at(-1).text, /放不下/);
});

test('invalid rooms are explained and drawings have no unresolved values', () => {
  assert.equal(validateSightline(base), '');
  assert.match(validateSightline({ ...base, doorLeft: 250 }), /門超出/);
  assert.match(validateSightline({ ...base, item: { ...base.item, x: 280 } }), /家具超出/);
  assert.match(validateSightline({ ...base, roomWidth: Number.NaN }), /數字/);
  for (const swing of ['in', 'out']) for (const hinge of ['left', 'right']) {
    assert.doesNotMatch(renderSightlineSvg(run({ swing, hinge })), /undefined|NaN/);
  }
});
