import type { Design, FurnitureType, Unit } from './types';

// v1 is an allow-list, in cm to 0.01 cm. Never encode names, free text, IDs,
// other layouts or storage keys. Keep the type and unit orders stable.
const kinds: FurnitureType[] = [
  'bed',
  'desk',
  'wardrobe',
  'sofa',
  'diningTable',
  'door',
  'window',
  'mirror',
  'custom',
];
const units: Unit[] = ['cm', 'm', 'ft'];
export type Viewpoint = { x: number; z: number; yaw: number; pitch: number; fov: number };
export type SharedRoom = { design: Design; finish: number; view?: Viewpoint };
const field = (value: number) => Math.round(value * 100).toString(36);

export function encodeRoom({ design: { room, items }, finish, view }: SharedRoom) {
  if (items.length > 60) return null;
  const fields = [units.indexOf(room.unit), finish, field(room.w), field(room.h)];
  // Optional virtual camera, angles in milliradians. Never store raw device readings.
  if (view) {
    const yaw = Math.abs(view.yaw) <= 3.142 ? view.yaw : Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw));
    fields.push(field(view.x), field(view.z), field(yaw * 10), field(view.pitch * 10), field(view.fov));
  }
  const header = fields.join('.');
  const pieces = items.map((i) =>
    [kinds.indexOf(i.type), ...[i.x, i.y, i.w, i.h, i.rotation].map(field)].join('.'),
  );
  const payload = [header, ...pieces].join('_');
  return decodeRoom(payload) ? payload : null;
}

export function decodeRoom(payload: string): SharedRoom | null {
  if (!payload || payload.length > 1750 || !/^[0-9a-z._-]+$/.test(payload)) return null;
  const [first, ...pieces] = payload.split('_');
  const header = first.split('.');
  if (pieces.length > 60 || ![4, 9].includes(header.length) || !/^[0-2]$/.test(header[0]) || !/^[0-2]$/.test(header[1]))
    return null;
  const parse = (v: string) => (/^-?[0-9a-z]{1,5}$/.test(v) ? parseInt(v, 36) / 100 : NaN);
  const w = parse(header[2]),
    h = parse(header[3]);
  if (![w, h].every((n) => n >= 100 && n <= 2000)) return null;
  const design: Design = { room: { w, h, unit: units[Number(header[0])] }, items: [] };
  for (const row of pieces) {
    const values = row.split('.');
    if (values.length !== 6 || !/^[0-8]$/.test(values[0])) return null;
    const [x, y, width, depth, rotation] = values.slice(1).map(parse);
    if (
      ![x, y].every((n) => Math.abs(n) <= 4000) ||
      ![width, depth].every((n) => n >= 1 && n <= 2000) ||
      !(Math.abs(rotation) <= 360)
    )
      return null;
    design.items.push({
      id: 'shared-' + design.items.length,
      type: kinds[Number(values[0])],
      x,
      y,
      w: width,
      h: depth,
      rotation,
    });
  }
  const shared: SharedRoom = { design, finish: Number(header[1]) };
  if (header.length === 9) {
    const [x, z, turn, tilt, fov] = header.slice(4).map(parse);
    if (!(x >= 1 && x <= w - 1 && z >= 1 && z <= h - 1 &&
        Math.abs(turn) <= 31.42 && Math.abs(tilt) <= 14.8 && fov >= 40 && fov <= 96)) return null;
    shared.view = { x, z, yaw: turn / 10, pitch: tilt / 10, fov };
  }
  return shared;
}
