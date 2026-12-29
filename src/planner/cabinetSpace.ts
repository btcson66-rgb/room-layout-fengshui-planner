import type { Design, FurnitureItem } from './types';
import { footprint } from './footprint.ts';

export const leaves = (width: number) => Math.max(2, Math.min(20, Math.round(width / 48)));
export const sideTurn = (item: FurnitureItem, width: number) =>
  item.h <= item.w ? 0 : item.x > width / 2 ? -90 : 90;

// The same rotation as the Three.js cabinet. Measure to the first opposing
// edge across the full front. Non-square orientations get no numeric claim.
export function cabinetSpace(design: Design, cabinet: FurnitureItem) {
  const { room } = design;
  const turn = sideTurn(cabinet, room.w);
  const face = (turn - cabinet.rotation) % 360;
  if (face % 90 !== 0) return null;
  const nx = Math.round(Math.sin((face * Math.PI) / 180)),
    nz = Math.round(Math.cos((face * Math.PI) / 180));
  const width = turn ? cabinet.h : cabinet.w;
  const depth = turn ? cabinet.w : cabinet.h;
  const x = cabinet.x + cabinet.w / 2 + (nx * depth) / 2,
    z = cabinet.y + cabinet.h / 2 + (nz * depth) / 2;
  let free = nx ? (nx > 0 ? room.w - x : x) : nz > 0 ? room.h - z : z;
  for (const item of design.items) {
    if (item === cabinet || ['window', 'door', 'mirror'].includes(item.type)) continue;
    const b = footprint(item);
    const dx = b.x + b.w / 2 - x,
      dz = b.y + b.h / 2 - z;
    const across = nx ? b.h : b.w;
    const along = nx ? b.w : b.h;
    if (Math.abs(dx * nz - dz * nx) >= (width + across) / 2) continue;
    const distance = dx * nx + dz * nz;
    if (distance + along / 2 > 0) free = Math.min(free, distance - along / 2);
  }
  const leaf = width / leaves(width);
  return { free: Math.max(0, free), leaf, remaining: free - leaf };
}
