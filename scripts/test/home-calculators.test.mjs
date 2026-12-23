import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeDeed, analyzeQuick, DEED_DEFAULT, describeDeed, describeQuick, renderShareSvg, validateDeed, validateQuick } from '../../src/scripts/floorShare.ts';
import { analyzeDehumidifier, DEHUMIDIFIER_DEFAULT, describeDehumidifier, renderDehumidifierSvg, sizeFor, validateDehumidifier } from '../../src/scripts/dehumidifier.ts';
import { analyzeRug, BEDS, BORDER, describeRug, renderRugSvg, RUG_DEFAULT, rugMargins, validateRug } from '../../src/scripts/rugSize.ts';

const clean = (svg) => {
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|(?:width|height|r)="-/);
  assert.match(svg, /role="img" aria-label="[^"]+"/);
};
const cleanLines = (lines) => { for (const line of lines) assert.doesNotMatch(line.text, /NaN|undefined|null|Infinity|\d\.\d{3}/, line.text); };
const near = (a, b, tolerance = 0.006) => assert.ok(Math.abs(a - b) <= tolerance, `${a} vs ${b}`);

test('the deed example adds up by hand', () => {
  const result = analyzeDeed(DEED_DEFAULT);
  // 9800 × 62 / 10000 = 60.76 m²; minus 25.4 parking = 35.36 m²
  near(result.common, 35.36 * 0.3025);
  near(result.main, 66.5 * 0.3025);
  near(result.ratio, 35.36 / (66.5 + 8.2 + 35.36) * 100);
  near(result.ratioWithParking, 60.76 / (66.5 + 8.2 + 60.76) * 100);
  near(result.perHome, 2150 / (110.06 * 0.3025));
  near(analyzeQuick(30, 33).inside, 20.1);
});

test('the ratio does not depend on the unit, and the two ways of asking agree', () => {
  for (const main of [10, 25, 60]) for (const sub of [0, 3]) for (const common of [5, 20]) for (const parking of [0, 4]) {
    const deed = { ...DEED_DEFAULT, main, sub, common, parking, shareTop: 1, shareBottom: 1 };
    assert.equal(validateDeed(deed), '');
    const [ping, metric] = ['ping', 'm2'].map((unit) => analyzeDeed({ ...deed, unit }));
    near(ping.ratio, metric.ratio);
    near(analyzeQuick(ping.home, ping.ratio).inside, ping.main + ping.sub);
    assert.ok(ping.ratioWithParking >= ping.ratio);
    clean(renderShareSvg(ping));
    cleanLines(describeDeed({ ...deed, unit: 'ping' }, ping));
  }
  clean(renderShareSvg({ main: 400, sub: 20, common: 300, parking: 90 }));
  cleanLines(describeQuick(27.35, 32.4));
});

test('the ping grid paints exactly the area it is given', () => {
  const svg = renderShareSvg({ main: 20.12, sub: 2.48, common: 10.7, parking: 7.68 });
  const painted = [...svg.matchAll(/<rect x="[\d.]+" y="\d+" width="([\d.]+)" height="29" fill="#/g)].reduce((sum, match) => sum + Number(match[1]) / 29, 0);
  near(painted, 40.98, 0.02);
});

test('impossible deeds are refused', () => {
  assert.match(validateDeed({ ...DEED_DEFAULT, parking: 70 }), /車位/);
  assert.match(validateDeed({ ...DEED_DEFAULT, shareTop: 2, shareBottom: 1 }), /權利範圍/);
  assert.match(validateDeed({ ...DEED_DEFAULT, shareTop: 1, shareBottom: 1 }), /1,000 坪/);
  assert.match(validateDeed({ ...DEED_DEFAULT, main: NaN }), /數字/);
  assert.match(validateDeed({ ...DEED_DEFAULT, parkingPrice: 9999 }), /車位價/);
  assert.match(validateQuick(30, 80), /公設比/);
});

test('dehumidifier sizes follow the BSMI example and step up for damp rooms', () => {
  near(analyzeDehumidifier({ ...DEHUMIDIFIER_DEFAULT, ping: 5 }).need, 3.96, 1e-9);
  assert.deepEqual([sizeFor(3.96, false), sizeFor(6.34, false), sizeFor(7.92, false), sizeFor(7.92, true), sizeFor(28, true), sizeFor(40, false)], [6, 8, 8, 10, null, null]);
  // 12 L at 27°C/60% covers about 15 ping, the figure manufacturers print for that size.
  assert.equal(Math.floor(analyzeDehumidifier({ ...DEHUMIDIFIER_DEFAULT, rated: 12 }).coversPing), 15);
});

test('dehumidifier running time, power and tank agree with each other', () => {
  for (const ping of [1, 8, 20, 60]) for (const rated of [6, 12, 30]) for (const label of ['standard', 'humid']) for (const flag of [false, true]) {
    const input = { ...DEHUMIDIFIER_DEFAULT, ping, rated, label, damp: flag, laundry: flag };
    assert.equal(validateDehumidifier(input), '');
    const result = analyzeDehumidifier(input);
    near(result.capacity / 24 * result.hours, result.need, 1e-9);
    near(result.energy * input.factor, result.need, 1e-9);
    if (result.size) assert.ok(result.size >= result.need - 0.051);
    clean(renderDehumidifierSvg(input, result));
    cleanLines(describeDehumidifier(input, result));
  }
  assert.match(validateDehumidifier({ ...DEHUMIDIFIER_DEFAULT, factor: 0 }), /能源因數/);
});

test('every suggested rug covers the furniture rule and leaves bare floor', () => {
  let found = 0;
  for (const roomAcross of [96, 120, 144, 192, 300]) for (const roomAlong of [96, 132, 168, 240]) for (const change of [
    { room: 'living' }, { room: 'living', allLegs: true }, ...BEDS.map((bed) => ({ room: 'bed', bed: bed.key })),
    { room: 'dining' }, { room: 'dining', tableLong: 48, roundTable: true }, { room: 'dining', tableLong: 96, tableWide: 42 },
  ]) {
    const input = { ...RUG_DEFAULT, roomAcross, roomAlong, ...change };
    if (validateRug(input)) continue;
    const result = analyzeRug(input);
    clean(renderRugSvg(input, result));
    cleanLines(describeRug(input, result));
    const rug = result.best ?? result.fallback;
    if (!rug) continue;
    const margin = rugMargins(input, result, rug);
    assert.ok(margin.wallSide >= BORDER && margin.wallEnd >= BORDER, JSON.stringify({ input, margin }));
    if (!result.best) continue;
    found++;
    if (input.room === 'dining') assert.ok(margin.side >= 24 && margin.end >= 24);
    if (input.room === 'bed') assert.ok(margin.side >= BEDS.find((bed) => bed.key === input.bed).side && margin.end >= 12);
    if (input.room === 'living') assert.ok(margin.side >= 6);
  }
  assert.ok(found > 60, String(found));
});

test('rug answers match the published examples', () => {
  const best = (change) => analyzeRug({ ...RUG_DEFAULT, roomAcross: 360, roomAlong: 360, ...change }).best.name;
  assert.equal(best({ room: 'bed', bed: 'queen' }), '8 × 10 ft');
  assert.equal(best({ room: 'bed', bed: 'king' }), '8 × 10 ft');
  assert.equal(best({ room: 'dining', tableLong: 72, tableWide: 40 }), '8 × 10 ft');
  assert.equal(best({ room: 'dining', tableLong: 84, tableWide: 40 }), '9 × 12 ft');
  assert.equal(analyzeRug({ ...RUG_DEFAULT, room: 'dining', roundTable: true, tableLong: 48 }).round, 96);
  assert.equal(analyzeRug({ ...RUG_DEFAULT, room: 'bed', roomAcross: 120, roomAlong: 120 }).best, null);
  assert.match(validateRug({ ...RUG_DEFAULT, sofaLong: 190 }), /sofa is longer/);
});
