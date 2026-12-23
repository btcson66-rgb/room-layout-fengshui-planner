import { doorSwingRect, itemRect, type Rect } from './geometry.ts';
import type { LayoutItem, LayoutRecord } from './types.ts';

/**
 * Clearances are measured on the drawing, never typed in. Every figure is rounded down to 10 mm,
 * so the published number is never larger than the gap on the plan.
 *
 * - bed side: free strip beside the bed, over its whole length. A bed that is open on both sides
 *   reports the narrower one. Nightstands and pushed-in chairs do not count.
 * - wardrobe / dresser: free depth in front of the doors or drawers, over their full width.
 * - chair pull-back: free depth behind the desk edge, over the width of the chair.
 * - main route: the narrowest point on the best walk from the door to the bed, the desk chair and
 *   the storage fronts, with chairs pushed in.
 * - studio entry: free depth straight ahead of the open doorway.
 */

type Room = Pick<LayoutRecord, 'roomWidthMm' | 'roomLengthMm' | 'furniture'>;
type Side = 'top' | 'right' | 'bottom' | 'left';

const CLOSED_SIDE_MM = 450;
const SIDES: Side[] = ['top', 'right', 'bottom', 'left'];
const FRONT_OF: Record<LayoutItem['rotationDeg'], Side> = { 0: 'bottom', 90: 'left', 180: 'top', 270: 'right' };
const BACK_WALL: Record<LayoutItem['rotationDeg'], Side> = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' };

const down10 = (value: number): number => Math.floor((value + 0.001) / 10) * 10;
const isFixture = (item: LayoutItem): boolean => item.type === 'door' || item.type === 'window';

/** The wall an item stands against: headboard, desk edge or cabinet back. */
export function backWall(item: Pick<LayoutItem, 'rotationDeg'>): Side {
  return BACK_WALL[item.rotationDeg];
}

/** Distance from one edge of `from` to the first obstacle, or to the wall. */
function freeDepth(room: Room, from: Rect, side: Side, obstacles: Rect[]): number {
  const vertical = side === 'top' || side === 'bottom';
  const hits = obstacles.filter((other) => vertical
    ? other.left < from.right - 1 && other.right > from.left + 1
    : other.top < from.bottom - 1 && other.bottom > from.top + 1);
  const wall = { top: from.top, left: from.left, right: room.roomWidthMm - from.right, bottom: room.roomLengthMm - from.bottom }[side];
  const gaps = hits.map((other) => ({
    top: from.top - other.bottom, left: from.left - other.right, right: other.left - from.right, bottom: other.top - from.bottom,
  })[side]).filter((gap) => gap >= -1);
  return Math.max(0, Math.min(wall, ...gaps));
}

function rectsOf(room: Room, skip: (item: LayoutItem) => boolean): Rect[] {
  return room.furniture.filter((item) => !isFixture(item) && !skip(item)).map((item) => itemRect(item));
}

export function bedSides(room: Room): number[] {
  const bed = room.furniture.find((item) => item.type === 'bed');
  if (!bed) return [];
  const obstacles = rectsOf(room, (item) => item === bed || item.type === 'nightstand' || item.type === 'chair');
  const sides: Side[] = bed.rotationDeg % 180 === 0 ? ['left', 'right'] : ['top', 'bottom'];
  return sides.map((side) => freeDepth(room, itemRect(bed), side, obstacles));
}

function frontDepth(room: Room, item: LayoutItem): number {
  return freeDepth(room, itemRect(item), FRONT_OF[item.rotationDeg], rectsOf(room, (other) => other === item));
}

function deskChair(room: Room): { desk: LayoutItem; chair: LayoutItem } | null {
  const desk = room.furniture.find((item) => item.type === 'desk');
  const chair = room.furniture.find((item) => item.type === 'chair');
  return desk && chair ? { desk, chair } : null;
}

function chairPullback(room: Room): number | null {
  const pair = deskChair(room);
  if (!pair) return null;
  const { desk, chair } = pair;
  const edge = itemRect(desk);
  const seat = itemRect(chair);
  const vertical = desk.rotationDeg % 180 === 0;
  const span: Rect = vertical ? { ...edge, left: seat.left, right: seat.right } : { ...edge, top: seat.top, bottom: seat.bottom };
  return freeDepth(room, span, FRONT_OF[desk.rotationDeg], rectsOf(room, (item) => item === desk || item === chair));
}

/** Widest circle that can travel from the doorway to every place you use. */
function routeWidth(room: Room, stepMm: number): number {
  const cols = Math.floor(room.roomWidthMm / stepMm) + 1;
  const rows = Math.floor(room.roomLengthMm / stepMm) + 1;
  const obstacles = rectsOf(room, () => false);
  const reach = new Float64Array(cols * rows);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = col * stepMm;
      const y = row * stepMm;
      let free = Math.min(x, y, room.roomWidthMm - x, room.roomLengthMm - y);
      for (const other of obstacles) {
        const dx = Math.max(other.left - x, 0, x - other.right);
        const dy = Math.max(other.top - y, 0, y - other.bottom);
        const distance = dx === 0 ? dy : dy === 0 ? dx : Math.hypot(dx, dy);
        if (distance < free) free = distance;
      }
      reach[row * cols + col] = Math.max(0, free);
    }
  }

  const door = room.furniture.find((item) => item.type === 'door');
  const start = door && doorSwingRect(door);
  if (!start) return 0;
  // Best-first spread from the swing area; `best` is the narrowest point on the widest way there.
  const best = new Float64Array(cols * rows);
  const buckets: number[][] = [];
  const push = (index: number, value: number): void => {
    if (value <= best[index]) return;
    best[index] = value;
    (buckets[Math.floor(value / stepMm)] ??= []).push(index);
  };
  const inside = (area: Rect, visit: (index: number) => void): void => {
    for (let row = Math.max(0, Math.ceil(area.top / stepMm)); row <= Math.min(rows - 1, Math.floor(area.bottom / stepMm)); row += 1) {
      for (let col = Math.max(0, Math.ceil(area.left / stepMm)); col <= Math.min(cols - 1, Math.floor(area.right / stepMm)); col += 1) visit(row * cols + col);
    }
  };
  inside(start, (index) => push(index, reach[index]));
  for (let level = buckets.length - 1; level >= 0; level -= 1) {
    const bucket = buckets[level];
    while (bucket?.length) {
      const index = bucket.pop()!;
      const col = index % cols;
      const row = (index - col) / cols;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nextCol = col + dx;
        const nextRow = row + dy;
        if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) continue;
        const next = nextRow * cols + nextCol;
        push(next, Math.min(best[index], reach[next]));
      }
    }
  }

  const widest: number[] = [];
  const visit = (item: LayoutItem, side: Side): void => {
    const edge = itemRect(item);
    const depth = 450;
    const zone: Rect = {
      top: { left: edge.left, right: edge.right, top: edge.top - depth, bottom: edge.top },
      bottom: { left: edge.left, right: edge.right, top: edge.bottom, bottom: edge.bottom + depth },
      left: { left: edge.left - depth, right: edge.left, top: edge.top, bottom: edge.bottom },
      right: { left: edge.right, right: edge.right + depth, top: edge.top, bottom: edge.bottom },
    }[side];
    let value = 0;
    inside(zone, (index) => { if (best[index] > value) value = best[index]; });
    widest.push(value);
  };
  const bed = room.furniture.find((item) => item.type === 'bed');
  if (bed) {
    const sides: Side[] = bed.rotationDeg % 180 === 0 ? ['left', 'right'] : ['top', 'bottom'];
    bedSides(room).forEach((gap, index) => { if (gap >= CLOSED_SIDE_MM) visit(bed, sides[index]); });
  }
  for (const item of room.furniture) if (['wardrobe', 'dresser', 'storage-cabinet'].includes(item.type)) visit(item, FRONT_OF[item.rotationDeg]);
  const pair = deskChair(room);
  if (pair) {
    // You reach the desk once you can stand on one side of its chair.
    const before = widest.length;
    for (const side of SIDES.filter((side) => side !== backWall(pair.desk))) visit(pair.chair, side);
    widest.push(Math.max(...widest.splice(before)));
  }
  return widest.length ? Math.min(...widest) * 2 : 0;
}

export function measureClearances(room: Room, options: { studio?: boolean } = {}): Record<string, number> {
  const result: Record<string, number> = {};
  const open = bedSides(room).filter((gap) => gap >= CLOSED_SIDE_MM);
  if (open.length) result['bed-side-mm'] = down10(Math.min(...open));
  const pullback = chairPullback(room);
  if (pullback !== null) result['chair-pullback-mm'] = down10(pullback);
  for (const type of ['wardrobe', 'dresser'] as const) {
    const depths = room.furniture.filter((item) => item.type === type).map((item) => frontDepth(room, item));
    if (depths.length) result[`${type}-opening-mm`] = down10(Math.min(...depths));
  }
  result['primary-route-mm'] = down10(routeWidth(room, options.studio ? 20 : 10));
  if (options.studio) {
    const door = room.furniture.find((item) => item.type === 'door');
    if (door) result['studio-entry-mm'] = down10(frontDepth(room, door));
  }
  return result;
}

/** How many long sides of the bed you can get out of. */
export function openBedSides(room: Room): number {
  return bedSides(room).filter((gap) => gap >= CLOSED_SIDE_MM).length;
}
