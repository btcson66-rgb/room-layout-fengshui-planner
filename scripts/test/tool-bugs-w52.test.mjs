import assert from 'node:assert/strict';
import test from 'node:test';
import { closestGap, doorHinge, doorRotation, overlappingPair, runFengShuiChecks, runStructuralChecks } from '../../src/planner/checks.ts';
import { footprint, keepInside } from '../../src/planner/footprint.ts';
import { createQuickHandoff, handoffToPlannerDesign } from '../../src/planner/quick-handoff.ts';
import { roomExample, rooms } from '../../src/planner/roomExamples.ts';
import { defaultDesign, isEdited, templateDesigns } from '../../src/planner/templates.ts';
import { inputValue, roomSideCm, toCm } from '../../src/planner/units.ts';
import { approvedLayouts } from '../../src/small-space/approved-layouts.ts';
import { createPlannerHandoff, handoffToPlannerDesign as vaultDesign } from '../../src/small-space/handoff.ts';
import { matchPreview, previewChanges, PREVIEW_SAMPLE_IDS } from '../../src/small-space/previewMatch.ts';
import { beamErrorText } from '../../src/scripts/beamLayoutFix.ts';
import { deskDoorErrorText } from '../../src/scripts/deskDoorFix.ts';
import { rankStorageBeds } from '../../src/scripts/storageBedSelector.ts';
import { calculateFurnitureFit, cmToFeetInches, feetInchesToCm } from '../../src/us-seo/calculators.ts';

const strings = { warnings: { bounds: 'b', door: 'd', aisle: 'a', overlap: 'o', gap: 'g' }, fengShui: {} };
const labels = { bed: '床', door: '門', window: '窗', sofa: '沙發', desk: '桌', wardrobe: '櫃', diningTable: '餐桌', mirror: '鏡', custom: '家具' };
const item = (type, x, y, w, h, rotation = 0) => ({ id: `${type}-${x}-${y}`, type, x, y, w, h, rotation });
const room = (items, w = 300, h = 360) => ({ room: { w, h, unit: 'cm' }, items });
const ids = (design) => runStructuralChecks(design, strings).map((warning) => warning.id);
const notes = (design) => runFengShuiChecks(design, strings).map((note) => note.id);

// T1
const samples = PREVIEW_SAMPLE_IDS.map((id) => approvedLayouts.find((layout) => layout.id === id));
const preview = { width: 10, length: 12, unit: 'ft', bedId: 'us-twin', pieces: ['desk'], priority: 'work', locale: 'en' };
test('the matcher preview shows a sample for its default form, and for desk plus wardrobe', () => {
  assert.ok(samples.every(Boolean));
  assert.ok(matchPreview(samples, preview).length > 0);
  assert.ok(matchPreview(samples, { ...preview, pieces: ['desk', 'wardrobe'] }).length > 0);
});
test('every change suggested after a miss really leads to a sample', () => {
  const small = { ...preview, width: 9, bedId: 'us-queen', pieces: ['desk', 'wardrobe'] };
  assert.equal(matchPreview(samples, small).length, 0);
  assert.deepEqual(previewChanges(samples, small).drop, ['desk']);
  assert.ok(matchPreview(samples, { ...small, width: 10, length: 10 }).length > 0, 'a 10 ft square has a sample with desk and wardrobe');
  const king = { ...preview, bedId: 'us-king' };
  assert.equal(matchPreview(samples, king).length, 0);
  assert.equal(previewChanges(samples, king).bed.id, 'us-queen');
  assert.deepEqual(previewChanges(samples, { ...preview, width: 6, length: 6 }), { drop: [], bed: undefined });
});

// T4
const doors = {
  top: [item('door', 100, 0, 85, 12), item('wardrobe', 90, 30, 120, 60), item('wardrobe', 90, 200, 120, 60)],
  bottom: [item('door', 100, 348, 85, 12), item('wardrobe', 90, 270, 120, 60), item('wardrobe', 90, 100, 120, 60)],
  left: [item('door', -36.5, 150, 85, 12, 90), item('wardrobe', 20, 130, 120, 60), item('wardrobe', 130, 130, 120, 60)],
  right: [item('door', 251.5, 150, 85, 12, 90), item('wardrobe', 160, 130, 120, 60), item('wardrobe', 40, 130, 120, 60)],
};
test('a door on any wall swings into the room, whichever way round it was saved', () => {
  for (const [wall, [door, near, far]] of Object.entries(doors)) {
    for (const turn of [0, 180]) {
      const saved = { ...door, rotation: (door.rotation + turn) % 360 };
      assert.ok(ids(room([saved, near])).includes('door'), `${wall} +${turn}: near wardrobe blocks`);
      assert.ok(!ids(room([saved, far])).includes('door'), `${wall} +${turn}: far wardrobe is clear`);
      assert.equal(doorRotation(saved, { w: 300, h: 360 }), { top: 0, bottom: 180, left: 270, right: 90 }[wall]);
    }
  }
});
test('bottom-wall doors sent from another tool are checked inside the room', () => {
  const design = handoffToPlannerDesign(createQuickHandoff({
    source: 'test', roomWidthCm: 300, roomLengthCm: 360,
    items: [
      { id: 'door', type: 'door', label: '門', widthCm: 85, depthCm: 12, xCm: 20, yCm: 348 },
      { id: 'w', type: 'wardrobe', label: '衣櫃', widthCm: 120, depthCm: 60, xCm: 20, yCm: 260 },
    ],
  }));
  assert.ok(ids(design).includes('door'));
});
test('every Layout Vault plan opens in the planner with its door on the wall, opening inward and clear', () => {
  for (const layout of approvedLayouts) {
    const design = vaultDesign(createPlannerHandoff(layout, 'zh'));
    const door = design.items.find((entry) => entry.type === 'door');
    const box = footprint(door);
    assert.ok(Math.abs(box.x) < 0.2 || Math.abs(box.y + box.h - design.room.h) < 0.2, layout.id);
    assert.equal(doorRotation(door, design.room), door.rotation, layout.id);
    assert.ok(!ids(design).includes('door'), layout.id);
    for (const id of ['bounds', 'overlap', 'aisle']) assert.ok(!ids(design).includes(id), `${layout.id}: ${id}`);
    assert.ok(design.items.every((entry) => !/[a-z]/.test(entry.label)), layout.id);
  }
});
test('a door is hinged at the end nearer the side wall', () => {
  const size = { w: 300, h: 360 };
  assert.equal(doorHinge(item('door', 5, 348, 85, 12, 180), 180, size), 'right');
  assert.equal(doorHinge(item('door', 210, 348, 85, 12, 180), 180, size), 'left');
  assert.equal(doorHinge(item('door', 5, 0, 85, 12), 0, size), 'left');
  assert.equal(doorHinge(item('door', 210, 0, 85, 12), 0, size), 'right');
});
test('left-wall doors in the built-in rooms keep their downward swing', () => {
  for (const design of [defaultDesign(labels), ...Object.values(templateDesigns(labels)), ...rooms.map(([key]) => roomExample(key))]) {
    const door = design.items.find((entry) => entry.type === 'door');
    assert.equal(doorRotation(door, design.room), 0);
  }
});

// T5
test('zero clearance is a valid calculator input', () => {
  const mm = (value) => ({ value, unit: 'mm' });
  const fit = calculateFurnitureFit({ roomWidth: mm(3000), roomLength: mm(3000), furnitureWidth: mm(3000), furnitureDepth: mm(900), left: mm(0), right: mm(0), front: mm(900), back: mm(0) });
  assert.equal(fit.requestedClearanceFit, true);
});

// T7
test('a moved item stays inside the room, also when it is turned', () => {
  const bed = item('bed', 200, -40, 150, 200, 90);
  keepInside(bed, { w: 300, h: 360 });
  const box = footprint(bed);
  assert.deepEqual([box.x, box.y, box.w, box.h], [100, 0, 200, 150]);
});

// T11 and T12
test('a custom item starts at the same real size in every unit', () => {
  assert.equal(inputValue(80, 'cm', 1), 80);
  assert.equal(inputValue(80, 'm', 1), 0.8);
  assert.ok(Math.abs(toCm(inputValue(80, 'ft', 1), 'ft') - 80) < 2);
  assert.equal(inputValue(300, 'ft'), 9.84);
});
test('room sides are limited, and unusable values keep the previous size', () => {
  for (const value of [Number.NaN, 0, -5]) assert.equal(roomSideCm(value, 'cm', 320), 320);
  assert.equal(roomSideCm(50, 'cm', 320), 100);
  assert.equal(roomSideCm(99999, 'cm', 320), 2000);
  assert.equal(roomSideCm(3.2, 'm', 100), 320);
});

// T13
test('overlapping and very close furniture is reported, shared edges are not an overlap', () => {
  const bed = item('bed', 0, 0, 150, 200);
  assert.ok(ids(room([bed, item('wardrobe', 100, 50, 120, 60)])).includes('overlap'));
  assert.equal(overlappingPair(room([bed, item('desk', 150, 0, 120, 60)])), undefined);
  assert.ok(ids(room([bed, item('desk', 180, 0, 120, 60)])).includes('gap'));
  assert.deepEqual(ids(room([bed, item('desk', 210, 0, 90, 60)])), []);
  assert.ok(!ids(room([bed, item('desk', 150, 0, 60, 60)])).includes('gap'), 'pieces pushed together are not a tight gap');
  assert.equal(overlappingPair(room([bed, item('mirror', 20, 20, 50, 8)])), undefined);
});
test('the walkway note follows a walk from the door, not a straight strip', () => {
  const door = item('door', 0, 348, 85, 12, 180);
  const around = [item('bed', 0, 0, 150, 200), item('desk', 180, 0, 120, 60), item('wardrobe', 120, 300, 180, 60), item('custom', 230, 60, 70, 240)];
  assert.ok(!ids(room([door, ...around])).includes('aisle'), 'an open middle is not a narrow walkway');
  assert.ok(ids(room([door, item('bed', 0, 0, 150, 200), item('desk', 180, 0, 120, 60), item('custom', 0, 215, 260, 40), item('wardrobe', 180, 255, 120, 105)])).includes('aisle'), 'a blocked room is');
});
test('the check list and the closest-gap summary agree on the default room', () => {
  const design = defaultDesign(labels);
  assert.equal(closestGap(design).distance, 30);
  assert.ok(ids(design).includes('gap'));
});

// T14
test('only the pillow end of the bed counts as the headboard', () => {
  const head = (x, y, rotation) => !notes(room([item('bed', x, y, 150, 200, rotation)])).includes('fs-headboard-wall');
  assert.equal(head(75, 0, 0), true);
  assert.equal(head(75, 0, 180), false);
  assert.equal(head(75, 160, 180), true);
  assert.equal(head(0, 80, 0), false);
  assert.equal(head(25, 100, 270), true);
  assert.equal(head(25, 100, 90), false);
  assert.equal(head(125, 100, 90), true);
});

// T15
test('a template only counts as edited after a real change', () => {
  const untouched = [defaultDesign(labels), ...Object.values(templateDesigns(labels))];
  const design = structuredClone(untouched[1]);
  assert.equal(isEdited(design, untouched), false);
  design.items[2].x += 5;
  assert.equal(isEdited(design, untouched), true);
});

// T16
test('storage bed reasons name the ceiling or floor limit that failed', () => {
  const reason = (id, change) => rankStorageBeds({ roomLength: 400, roomWidth: 350, ceilingHeight: 270, userHeight: 165, needsDesk: false, shared: false, ...change }).results.find((bed) => bed.id === id);
  assert.match(reason('side-lift', { ceilingHeight: 185 }).reason, /天花板 185 公分/);
  assert.match(reason('top-lift', { ceilingHeight: 192 }).reason, /天花板 192 公分/);
  assert.match(reason('loft', { roomLength: 200, roomWidth: 200 }).reason, /排不下/);
  assert.match(reason('bunk', { roomLength: 200, roomWidth: 200, shared: true }).reason, /排不下/);
  for (const id of ['side-lift', 'top-lift', 'loft']) {
    const bed = reason(id, {});
    assert.equal(bed.feasible, true);
    assert.doesNotMatch(bed.reason, /低於|排不下/);
  }
});

// T17
test('unit switching converts and survives a round trip', () => {
  assert.equal(feetInchesToCm(10, 0), 304.8);
  assert.deepEqual(cmToFeetInches(304.8), { feet: 10, inches: 0 });
  for (const [feet, inches] of [[2, 8], [6, 6.5], [0, 30], [9, 11.9]]) {
    const back = cmToFeetInches(feetInchesToCm(feet, inches));
    assert.ok(Math.abs(back.feet * 12 + back.inches - feet * 12 - inches) < 0.06);
    assert.ok(back.inches < 12);
  }
});

// T19
test('error codes become sentences', () => {
  for (const code of ['beam:outside', 'beamDrop:ceiling', 'deskX:nonnegative', 'seatDepth:positive', 'door:span']) {
    assert.doesNotMatch(beamErrorText(code, 'zh'), /[a-z]{2}|undefined/);
    assert.doesNotMatch(beamErrorText(code, 'en'), /:|undefined/);
  }
  for (const code of ['desk:outside', 'window:outside', 'door:outside', 'circulationWidth:range', 'windowWidth:positive', 'doorOffset:nonnegative']) {
    assert.doesNotMatch(deskDoorErrorText(code), /[a-z]{2}|undefined/);
  }
});
