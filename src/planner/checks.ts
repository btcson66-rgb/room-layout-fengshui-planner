import type { Design, FurnitureItem, PlannerStrings, PlannerWarning, Room } from './types';

import { footprint } from './footprint.ts';

const WALKWAY_THRESHOLD_CM = 60;
const WALL_TOLERANCE_CM = 18;
export const TIGHT_GAP_CM = 45;
// Shared edges and inch conversions leave tiny overlaps that nobody would see on the plan.
const OVERLAP_TOLERANCE_CM = 1;
// Turning a piece about its centre can round it 0.05 cm past the wall.
const BOUNDS_TOLERANCE_CM = 0.1;
/** Closer than this, two pieces were pushed together on purpose; nobody plans to walk between them. */
const PUSHED_TOGETHER_CM = 5;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function boxFor(source: FurnitureItem): Box {
  const item=footprint(source);
  return {
    left: item.x,
    right: item.x + item.w,
    top: item.y,
    bottom: item.y + item.h,
  };
}

function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * A door is drawn swinging towards its lower edge at 0°. Handoffs and saved designs also place doors on
 * the bottom or side walls with that same rotation, so turn the swing round when most of it would land
 * outside the room.
 */
export function doorRotation(door: FurnitureItem, room: Pick<Room, 'w' | 'h'>): number {
  return opensInside(door, room) ? door.rotation : (door.rotation + 180) % 360;
}

function opensInside(door: FurnitureItem, room: Pick<Room, 'w' | 'h'>): boolean {
  const angle = (door.rotation * Math.PI) / 180;
  const reach = (door.h + door.w) / 2;
  const x = door.x + door.w / 2 - Math.sin(angle) * reach;
  const y = door.y + door.h / 2 + Math.cos(angle) * reach;
  return x >= 0 && y >= 0 && x <= room.w && y <= room.h;
}

/** The hinge sits at the end nearer the side wall, so the open door stands along that wall. */
export function doorHinge(door: FurnitureItem, rotation: number, room: Pick<Room, 'w' | 'h'>): 'left' | 'right' {
  const angle = (rotation * Math.PI) / 180;
  const toSideWall = (end: number): number => {
    const x = door.x + door.w / 2 + Math.cos(angle) * end;
    const y = door.y + door.h / 2 + Math.sin(angle) * end;
    // The nearest wall is the one that holds the door; the next one is the side wall.
    return [x, y, room.w - x, room.h - y].map(Math.abs).sort((a, b) => a - b)[1];
  };
  return toSideWall(door.w / 2) < toSideWall(-door.w / 2) - 0.5 ? 'right' : 'left';
}

function doorClearance(door: FurnitureItem, room: Room): Box {
  const rotation = doorRotation(door, room);
  const angle = (rotation * Math.PI) / 180;
  const depth = Math.max(door.h + door.w, 90);
  const shift = (depth - door.h) / 2;
  return boxFor({
    ...door,
    rotation,
    h: depth,
    x: door.x - Math.sin(angle) * shift,
    y: door.y - shift + Math.cos(angle) * shift,
  });
}

function isPassable(item: FurnitureItem): boolean {
  return item.type === 'window' || item.type === 'door' || item.type === 'mirror';
}

export function overlappingPair(design: Design): [FurnitureItem, FurnitureItem] | undefined {
  const blocks = design.items.filter((item) => !isPassable(item));
  for (const [index, a] of blocks.entries()) {
    const first = boxFor(a);
    const b = blocks.slice(index + 1).find((item) => {
      const second = boxFor(item);
      return Math.min(first.right, second.right) - Math.max(first.left, second.left) > OVERLAP_TOLERANCE_CM
        && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > OVERLAP_TOLERANCE_CM;
    });
    if (b) return [a, b];
  }
  return undefined;
}

// Only compare facing edges with a shared projection. A gap is not a pathfinding result.
export function closestGap(design: Design) {
  const blocks = design.items.filter((item) => !isPassable(item)).map(footprint);
  let nearest: { distance: number; a: FurnitureItem; b: FurnitureItem } | undefined;
  blocks.forEach((a, i) => {
    for (const b of blocks.slice(i + 1)) {
      const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
      const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
      if (dx >= 0 && dy >= 0) continue;
      if (Math.max(dx, dy) > -OVERLAP_TOLERANCE_CM && Math.max(dx, dy) <= PUSHED_TOGETHER_CM) continue;
      const distance = Math.max(0, dx, dy);
      if (!nearest || distance < nearest.distance) nearest = { distance, a, b };
    }
  });
  return nearest;
}

/** Can someone 60 cm wide walk from the door to each main piece? Walks a 5 cm grid. */
function mainPiecesReachable(design: Design, door: FurnitureItem): boolean {
  const STEP = 5;
  const NEXT_TO_CM = 15;
  const { w, h } = design.room;
  const cols = Math.floor((w - WALKWAY_THRESHOLD_CM) / STEP) + 1;
  const rows = Math.floor((h - WALKWAY_THRESHOLD_CM) / STEP) + 1;
  if (cols < 1 || rows < 1) return false;
  const body = (col: number, row: number): Box => ({
    left: col * STEP, right: col * STEP + WALKWAY_THRESHOLD_CM, top: row * STEP, bottom: row * STEP + WALKWAY_THRESHOLD_CM,
  });
  const blocks = design.items.filter((item) => !isPassable(item)).map(boxFor);
  const seen = new Set<number>();
  const visit = (col: number, row: number): void => {
    if (col < 0 || row < 0 || col >= cols || row >= rows || seen.has(row * cols + col)) return;
    if (!blocks.some((block) => overlaps(body(col, row), block))) seen.add(row * cols + col);
  };
  const start = doorClearance(door, design.room);
  for (let row = 0; row < rows; row += 1) for (let col = 0; col < cols; col += 1) if (overlaps(body(col, row), start)) visit(col, row);
  // A Set also walks the entries added while it is being read.
  for (const index of seen) {
    const col = index % cols;
    const row = (index - col) / cols;
    visit(col + 1, row); visit(col - 1, row); visit(col, row + 1); visit(col, row - 1);
  }
  const reached = [...seen].map((index) => body(index % cols, Math.floor(index / cols)));
  return design.items.filter((item) => ['bed', 'desk', 'wardrobe', 'sofa'].includes(item.type)).every((item) => {
    const box = boxFor(item);
    const near = { left: box.left - NEXT_TO_CM, right: box.right + NEXT_TO_CM, top: box.top - NEXT_TO_CM, bottom: box.bottom + NEXT_TO_CM };
    return reached.some((spot) => overlaps(spot, near));
  });
}

function sortedGaps(items: FurnitureItem[], roomSize: number, axis: 'x' | 'y'): number[] {
  const segments = items
    .filter((item) => !isPassable(item))
    .map(footprint)
    .map((item) => (axis === 'x' ? [item.x, item.x + item.w] : [item.y, item.y + item.h]))
    .sort((a, b) => a[0] - b[0]);
  const gaps: number[] = [];
  let cursor = 0;
  for (const [start, end] of segments) {
    gaps.push(Math.max(0, start - cursor));
    cursor = Math.max(cursor, end);
  }
  gaps.push(Math.max(0, roomSize - cursor));
  return gaps;
}

export function runStructuralChecks(design: Design, strings: PlannerStrings): PlannerWarning[] {
  const warnings: PlannerWarning[] = [];
  const bounds = design.items.filter((item) => {
    const box = boxFor(item);
    return box.left < -BOUNDS_TOLERANCE_CM || box.top < -BOUNDS_TOLERANCE_CM || box.right > design.room.w + BOUNDS_TOLERANCE_CM || box.bottom > design.room.h + BOUNDS_TOLERANCE_CM;
  });
  if (bounds.length > 0) {
    warnings.push({ id: 'bounds', severity: 'warn', message: strings.warnings.bounds });
  }

  const gap = closestGap(design);
  if (overlappingPair(design)) {
    warnings.push({ id: 'overlap', severity: 'warn', message: strings.warnings.overlap });
  } else if (gap && gap.distance < TIGHT_GAP_CM) {
    warnings.push({ id: 'gap', severity: 'info', message: strings.warnings.gap });
  }

  const door = design.items.find((item) => item.type === 'door');
  if (door) {
    const zone = doorClearance(door, design.room);
    const blocked = design.items.some((item) => item.id !== door.id && item.type !== 'window' && overlaps(zone, boxFor(item)));
    if (blocked) {
      warnings.push({ id: 'door', severity: 'warn', message: strings.warnings.door });
    }
  }

  const xGaps = sortedGaps(design.items, design.room.w, 'x');
  const yGaps = sortedGaps(design.items, design.room.h, 'y');
  const bestGap = Math.max(...xGaps, ...yGaps);
  // Furniture on every wall leaves no straight strip across the room, yet the middle can still be wide open.
  const narrow = bestGap < WALKWAY_THRESHOLD_CM && !(door && mainPiecesReachable(design, door));
  if (narrow || (door && warnings.some((warning) => warning.id === 'door'))) {
    warnings.push({ id: 'aisle', severity: 'info', message: strings.warnings.aisle });
  }

  return warnings;
}

export function runFengShuiChecks(design: Design, strings: PlannerStrings): PlannerWarning[] {
  const notes: PlannerWarning[] = [];
  const bed = design.items.find((item) => item.type === 'bed');
  const door = design.items.find((item) => item.type === 'door');
  const mirror = design.items.find((item) => item.type === 'mirror');
  const desk = design.items.find((item) => item.type === 'desk');

  if (bed && door) {
    const alignedX = Math.abs((bed.x + bed.w / 2) - (door.x + door.w / 2)) < Math.max(bed.w, door.w) / 2;
    const alignedY = Math.abs((bed.y + bed.h / 2) - (door.y + door.h / 2)) < Math.max(bed.h, door.h) / 2;
    if (alignedX || alignedY) {
      notes.push({ id: 'fs-bed-door', severity: 'info', message: strings.fengShui.bedFacingDoor });
    }
  }

  if (bed && mirror) {
    const alignedX = Math.abs((bed.x + bed.w / 2) - (mirror.x + mirror.w / 2)) < bed.w / 2;
    const alignedY = Math.abs((bed.y + bed.h / 2) - (mirror.y + mirror.h / 2)) < bed.h / 2;
    if (alignedX || alignedY) {
      notes.push({ id: 'fs-mirror-bed', severity: 'info', message: strings.fengShui.mirrorFacingBed });
    }
  }

  if (desk) {
    const { left, top, right, bottom } = boxFor(desk);
    const nearWall = Math.min(left, top, design.room.w - right, design.room.h - bottom) < WALL_TOLERANCE_CM;
    if (!nearWall) {
      notes.push({ id: 'fs-desk-support', severity: 'info', message: strings.fengShui.deskNoSupport });
    }
  }

  if (door) {
    const zone = doorClearance(door, design.room);
    const blocked = design.items.some((item) => item.id !== door.id && item.type !== 'window' && overlaps(zone, boxFor(item)));
    if (blocked) {
      notes.push({ id: 'fs-doorway-blocked', severity: 'info', message: strings.fengShui.doorwayBlocked });
    }
  }

  if (bed) {
    // The pillow end is the top edge at 0°, then right, bottom and left for each quarter turn.
    const { left, top, right, bottom } = boxFor(bed);
    const quarter = ((Math.round(bed.rotation / 90) % 4) + 4) % 4;
    const headAgainstWall = [top, design.room.w - right, design.room.h - bottom, left][quarter] < WALL_TOLERANCE_CM;
    if (!headAgainstWall) {
      notes.push({ id: 'fs-headboard-wall', severity: 'info', message: strings.fengShui.headboardNoWall });
    }
  }

  return notes;
}
