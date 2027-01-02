import { test } from 'node:test';
import assert from 'node:assert/strict';
import { walkPath } from '../../src/planner/walkPath.ts';
import { encodeRoom, decodeRoom } from '../../src/planner/shareCodec.ts';
import { roomExample } from '../../src/planner/roomExamples.ts';

test('a shared room keeps geometry without retaining IDs and private labels', () => {
  for (const preset of ['single', 'ping5', 'square5', 'queen10', 'studio350', 'studio450']) {
    const design = roomExample(preset);
    design.items[0].label = 'Private name';
    const data = encodeRoom({ design, finish: 2 });
    assert.ok(data && !data.includes('Private') && !data.includes(preset));
    const decoded = decodeRoom(data);
    assert.equal(decoded.finish, 2);
    assert.equal(decoded.design.room.unit, design.room.unit);
    assert.equal(decoded.design.items.length, design.items.length);
    assert.equal(encodeRoom(decoded), data);
    for (const [i, item] of decoded.design.items.entries()) {
      const original = design.items[i];
      assert.equal(item.label, undefined);
      assert.notEqual(item.id, original.id);
      assert.equal(item.type, original.type);
      for (const key of ['x', 'y', 'w', 'h', 'rotation'])
        assert.ok(Math.abs(item[key] - original[key]) <= 0.005);
    }
  }
});

test('invalid sizes, field counts, furniture types and overlong payloads are rejected', () => {
  const design = roomExample('ping5');
  const data = encodeRoom({ design, finish: 0 });
  for (const s of [
    '',
    '0.0.0.0',
    data + '<',
    data + '_',
    data + '_9.1.1.1.1.1',
    data.repeat(60),
    data + '_-1.0.0.rs.rs.0',
    data + '_1.0.0.rs.rs.zzzz',
  ])
    assert.equal(decodeRoom(s), null);
  assert.equal(
    encodeRoom({ design: { ...design, items: Array(61).fill(design.items[0]) }, finish: 1 }),
    null,
  );
});

test('walking routes remain inside a 60 cm corridor, including tight turns', () => {
  const d = roomExample('ping5');
  const bed = d.items.find((i) => i.type === 'bed');
  const path = walkPath(d, bed, 60);
  assert.ok(Array.isArray(path) && path.length > 10);
  for (const [i, p] of path.entries()) {
    if (i) assert.equal(Math.abs(p.x - path[i - 1].x) + Math.abs(p.z - path[i - 1].z), 5);
    assert.ok(p.x >= 30 && p.x <= 300 && p.z >= 30 && p.z <= 470);
    for (const box of d.items.filter((i) => !['door', 'window'].includes(i.type)))
      assert.ok(
        p.x + 30 <= box.x || p.x - 30 >= box.x + box.w || p.z + 30 <= box.y || p.z - 30 >= box.y + box.h,
      );
  }
  assert.equal(walkPath(d, bed, 90), 'width');
  const barrier = { ...bed, x: 0, y: 210, w: 270, h: 45, rotation: 0, id: 'barrier' };
  d.items.push(barrier);
  assert.ok(Array.isArray(walkPath(d, bed, 60)));
  barrier.w++;
  assert.equal(walkPath(d, bed, 60), 'blocked');
  assert.ok(Array.isArray(walkPath(d, bed, 45)));
  barrier.y = 30;
  assert.equal(walkPath(d, bed, 60), 'entry');
  d.items = d.items.filter((i) => i.type !== 'door');
  assert.equal(walkPath(d, bed, 60), 'door');
});
import { cabinetSpace } from '../../src/planner/cabinetSpace.ts';

test('wardrobe leaf travel uses front-facing clearance, following rotation', () => {
  const d = roomExample('ping5');
  const cabinet = d.items.find((i) => i.type === 'wardrobe');
  const measured = cabinetSpace(d, cabinet);
  assert.equal(measured.free, 118);
  assert.equal(measured.leaf, 145 / 3);
  assert.ok(Math.abs(measured.remaining - 69.66667) < 0.001);
  cabinet.rotation = 180;
  assert.equal(cabinetSpace(d, cabinet).free, 0);
  cabinet.rotation = 45;
  assert.equal(cabinetSpace(d, cabinet), null);
  Object.assign(cabinet, { rotation: 0, w: 150, h: 60, x: 0, y: 225 });
  const blocked = cabinetSpace(d, cabinet);
  assert.equal(blocked.free, 27);
  assert.equal(blocked.remaining, -23);
});
test('virtual viewpoint round-trips with bounded camera fields and no other metadata', () => {
  const design = roomExample('ping5');
  const view = { x: 138.55, z: 67, yaw: Math.PI * 4 + 0.125, pitch: -0.4, fov: 64, label: 'PRIVATE' };
  const data = encodeRoom({ design, finish: 1, view });
  assert.ok(data && !data.includes('PRIVATE'));
  const decoded = decodeRoom(data);
  assert.deepEqual(decoded.view, { x: 138.55, z: 67, yaw: 0.125, pitch: -0.4, fov: 64 });
  assert.equal(encodeRoom(decoded), data);
  for (const bad of [{ x: -1 }, { z: 501 }, { pitch: 2 }, { fov: 100 }, { yaw: Infinity }])
    assert.equal(encodeRoom({ design, finish: 1, view: { ...view, ...bad } }), null);
  assert.equal(decodeRoom(encodeRoom({ design, finish: 0 })).view, undefined);
});
