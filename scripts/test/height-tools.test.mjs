import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeBedHeight, BED_DEFAULT, describeBedHeight, renderBedHeightSvg, validateBedHeight } from '../../src/scripts/bedHeight.ts';
import { analyzeWall, describeWall, renderWallSvg, tvSize, validateWall, WALL_DEFAULTS } from '../../src/scripts/wallHeight.ts';
import { describeComparison, describeRoom, feetInches, placedIn, planRoom, renderComparison, renderRoom, sidesFor, US_SPEC, validateSides } from '../../src/scripts/squareFeet.ts';
import { overlaps } from '../../src/scripts/pingRoom.ts';

const clean = (svg) => {
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|(?:width|height|r)="-/);
  assert.match(svg, /role="img" aria-label="[^"]+"/);
};
const near = (a, b, message) => assert.ok(Math.abs(a - b) < 0.051, `${message ?? ''} ${a} vs ${b}`);

test('bed surfaces match the worked examples in the mattress height article', () => {
  const surface = (frame, mattress) => analyzeBedHeight({ ...BED_DEFAULT, clearance: 0, frame, mattress }).surface;
  assert.deepEqual([surface(30, 25), surface(30, 35), surface(40, 35), surface(15, 35)], [58, 68, 78, 53]);
  assert.deepEqual(analyzeBedHeight({ ...BED_DEFAULT, knee: 47 }).target, [49, 52]);
  assert.equal(analyzeBedHeight({ ...BED_DEFAULT, frame: 27 }).headboard, 95); // 床面 55 → 床頭板 95
});

test('every frame and mattress the bed tool suggests really lands in the target', () => {
  for (let knee = 30; knee <= 60; knee += 3) for (let mattress = 5; mattress <= 45; mattress += 4) for (let frame = 0; frame <= 60; frame += 6) {
    const input = { ...BED_DEFAULT, knee, mattress, frame, clearance: Math.max(0, frame - 5), under: { label: '扁收納箱', height: 18 } };
    assert.equal(validateBedHeight(input), '');
    const result = analyzeBedHeight(input);
    const state = (change) => analyzeBedHeight({ ...input, clearance: 0, ...change }).state;
    for (const value of result.frameFor ?? []) assert.equal(state({ frame: value }), 'ok');
    for (const value of result.mattressFor ?? []) assert.equal(state({ mattress: value }), 'ok');
    assert.equal(result.underSpare, input.clearance - 19);
    clean(renderBedHeightSvg(result));
    for (const line of describeBedHeight(result)) assert.doesNotMatch(line.text, /NaN|undefined|null|\d\.\d{2}/);
  }
});

test('bed inputs that cannot exist are refused', () => {
  assert.match(validateBedHeight({ ...BED_DEFAULT, frame: NaN }), /數字/);
  assert.match(validateBedHeight({ ...BED_DEFAULT, clearance: 40 }), /床底淨高/);
  assert.match(validateBedHeight({ ...BED_DEFAULT, knee: 10 }), /膝窩/);
  assert.equal(validateBedHeight({ ...BED_DEFAULT, frame: 0, clearance: 0, under: null }), '');
});

test('clock heights match the wall clock article table', () => {
  for (const [width, bottom, top] of [[30, 155, 185], [40, 150, 190], [45, 147.5, 192.5]]) {
    const result = analyzeWall({ ...WALL_DEFAULTS.clock, width, ceiling: 240, below: 'seat', belowHeight: 85 });
    assert.deepEqual([result.center, result.bottom, result.top], [170, bottom, top]);
  }
  assert.equal(analyzeWall({ ...WALL_DEFAULTS.clock, width: 45, ceiling: 230 }).top <= 190, true);
});

test('mirror follows the half-height rule from the entryway mirror article', () => {
  const result = analyzeWall({ ...WALL_DEFAULTS.mirror, tallest: 170, shortest: 170, height: 85 });
  assert.deepEqual(result.mirrorNeed, { top: 165, bottom: 80, covers: true });
  assert.deepEqual([result.top, result.bottom], [165, 80]);
  assert.equal(analyzeWall({ ...WALL_DEFAULTS.mirror, tallest: 180, shortest: 155, height: 90 }).mirrorNeed.covers, false);
});

test('wall results stay inside the wall, clear of furniture, and agree with the nail height', () => {
  for (const base of Object.values(WALL_DEFAULTS)) for (const ceiling of [210, 240, 300]) for (const below of ['none', 'seat', 'cabinet']) for (const belowHeight of [45, 85, 120]) for (const size of [30, 60, 100]) {
    const input = { ...base, ceiling, below, belowHeight, width: size, height: size, inches: 30 + size / 2, hook: 4 };
    if (validateWall(input)) continue;
    const result = analyzeWall(input);
    near(result.top - result.bottom, result.height);
    assert.ok(result.center >= result.range[0] && result.center <= result.range[1]);
    assert.ok(result.bottom >= 0);
    if (!result.conflict) assert.ok(result.top <= ceiling + 0.1, JSON.stringify(input));
    if (below !== 'none' && base.kind !== 'mirror') assert.ok(result.bottom >= belowHeight - 0.1);
    if (result.nail !== null) near(result.nail, result.top - 4);
    if (base.kind === 'tv' && !result.conflict) assert.ok(result.angle <= 15.05);
    clean(renderWallSvg(result));
    for (const line of describeWall(result)) assert.doesNotMatch(line.text, /NaN|undefined|null|\d\.\d{2}/);
  }
});

test('TV size uses the 16:9 diagonal and bad wall inputs are refused', () => {
  const { width, height } = tvSize(55);
  near(Math.hypot(width, height), 55 * 2.54);
  assert.match(validateWall({ ...WALL_DEFAULTS.tv, inches: 5 }), /吋/);
  assert.match(validateWall({ ...WALL_DEFAULTS.mirror, tallest: 150, shortest: 170 }), /對調/);
  assert.match(validateWall({ ...WALL_DEFAULTS.picture, height: 230, ceiling: 240 }), /比牆面/);
  assert.match(validateWall({ ...WALL_DEFAULTS.clock, hook: 50 }), /掛點/);
});

test('square feet drawings keep furniture inside the room and the promised path', () => {
  for (let area = 40; area <= 1200; area += 43) for (const ratio of [1, 4 / 3, 1.5, 2]) {
    const { width, length } = sidesFor(area, ratio);
    assert.ok(Math.abs(width * length - area) / area < 0.03);
    if (validateSides(width, length)) continue;
    const layout = planRoom(width, length);
    for (const item of layout.items) {
      assert.ok(item.x >= -1e-6 && item.y >= -1e-6 && item.x + item.w <= layout.width + 1e-6 && item.y + item.h <= layout.length + 1e-6);
      for (const other of layout.items) if (other !== item) assert.ok(!overlaps(item, other), `${area} ${item.label} ${other.label}`);
    }
    if (layout.walkway) assert.ok(layout.walkway.cm >= US_SPEC.walkway - 1e-6);
    clean(renderRoom(layout));
    assert.doesNotMatch(renderRoom(layout) + JSON.stringify(describeRoom(width, length, layout)), /[\u4e00-\u9fff]|NaN|undefined/);
    clean(renderComparison(area, 300, ratio));
  }
});

test('square feet text states sides, parking spaces and comparisons correctly', () => {
  assert.equal(feetInches(11.5), '11 ft 6 in');
  assert.equal(feetInches(11.999), '12 ft');
  const { width, length } = sidesFor(500, 4 / 3);
  assert.deepEqual([feetInches(width), feetInches(length), feetInches(Math.sqrt(500))], ['19 ft 4 in', '25 ft 10 in', '22 ft 4 in']);
  assert.match(describeRoom(9, 18, planRoom(9, 18))[1].text, /size of one 9 × 18/);
  const big = sidesFor(1000, 4 / 3);
  assert.match(describeRoom(big.width, big.length, planRoom(big.width, big.length), 1000)[0].text, /is about 1,000 square feet/);
  assert.match(describeComparison(500, 1000), /500 square feet larger, or 2 times.*only 1\.41 times/);
  assert.deepEqual(placedIn(planRoom(10, 10)).slice(0, 1), ['Queen bed']);
  assert.match(validateSides(2, 20), /between 3/);
  assert.match(validateSides(3, 5), /area/);
});
