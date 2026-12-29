import type { Design, FurnitureItem } from './types';
import { footprint } from './footprint.ts';
import { doorRotation } from './checks.ts';

export type WalkPoint = { x: number; z: number };
export type WalkResult = WalkPoint[] | 'door' | 'target' | 'width' | 'blocked' | 'entry' | 'size';

// A 5 cm, four-neighbour search like the structural check, but with parents
// and a start confined to the doorway. Use a square rather than a point so
// diagonal corner cutting and gaps narrower than the requested width fail.
export function walkPath(design: Design, target: FurnitureItem | undefined, width: number): WalkResult {
  const { room, items } = design;
  const door = items.find((i) => i.type === 'door');
  if (!door) return 'door';
  if (!target) return 'target';
  if (![45, 60, 75, 90].includes(width) || room.w > 2000 || room.h > 2000) return 'size';
  if (door.w < width) return 'width';
  const step = 5,
    half = width / 2;
  const cols = Math.floor((room.w - width) / step) + 1;
  const rows = Math.floor((room.h - width) / step) + 1;
  if (cols < 1 || rows < 1) return 'size';
  const parent = new Int32Array(rows * cols).fill(-1);
  const queue = new Int32Array(rows * cols);
  const position = (index: number) => ({
    x: half + (index % cols) * step,
    z: half + Math.floor(index / cols) * step,
  });
  for (const item of items) {
    if (['window', 'mirror', 'door'].includes(item.type)) continue;
    const b = footprint(item);
    const left = Math.max(0, Math.floor((b.x - width) / step) + 1);
    const right = Math.min(cols, Math.ceil((b.x + b.w) / step));
    const top = Math.max(0, Math.floor((b.y - width) / step) + 1);
    const bottom = Math.min(rows, Math.ceil((b.y + b.h) / step));
    if (left >= right) continue;
    for (let y = top; y < bottom; y++) parent.fill(-2, y * cols + left, y * cols + right);
  }
  const angle = (doorRotation(door, room) * Math.PI) / 180;
  const centerX = door.x + door.w / 2,
    centerZ = door.y + door.h / 2;
  const depth = half + door.h / 2;
  let count = 0;
  const visit = (x: number, y: number, prev: number) => {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = y * cols + x;
    if (parent[i] !== -1) return;
    parent[i] = prev;
    queue[count++] = i;
  };
  for (let offset = 0; offset <= (door.w - width) / 2; offset += step) {
    for (const side of [-1, 1]) {
      const x = centerX + Math.cos(angle) * offset * side - Math.sin(angle) * depth;
      const z = centerZ + Math.sin(angle) * offset * side + Math.cos(angle) * depth;
      visit(Math.round((x - half) / step), Math.round((z - half) / step), -3);
    }
  }
  if (!count) return 'entry';
  const goal = footprint(target);
  for (let at = 0; at < count; at++) {
    const i = queue[at],
      { x, z } = position(i);
    const dx = Math.max(goal.x - x, x - goal.x - goal.w);
    const dz = Math.max(goal.y - z, z - goal.y - goal.h);
    if ((dx <= 0 && dz < half + 15) || (dz <= 0 && dx < half + 15)) {
      const path: WalkPoint[] = [];
      for (let j = i; j >= 0; j = parent[j]) path.push(position(j));
      return path.reverse();
    }
    const col = i % cols,
      row = Math.floor(i / cols);
    visit(col, row + 1, i);
    visit(col, row - 1, i);
    visit(col + 1, row, i);
    visit(col - 1, row, i);
  }
  return 'blocked';
}
