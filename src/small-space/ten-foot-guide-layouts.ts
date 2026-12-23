import { approvedLayouts } from './approved-layouts.ts';
import { itemRect, validateLayoutGeometry } from './geometry.ts';
import { backWall, measureClearances } from './measure.ts';
import type { LayoutItem, LayoutRecord } from './types.ts';

// Guide-only adaptations of the reviewed 3 m square strategies. The original
// 3000 mm records remain the source for the separate 3 × 3 m guide and matcher.
const sourceIds = ['BR-SQ-001', 'BR-SQ-002', 'BR-SQ-003'];
const SIDE_MM = 3048;

/** Keep every piece on its wall and in its corner; pieces in mid-wall stay centred. */
function moveToTenFeet(item: LayoutItem, sourceMm: number): LayoutItem {
  const extra = SIDE_MM - sourceMm;
  const box = itemRect(item);
  const shift = (start: number, end: number): number => (end >= sourceMm - 1 ? extra : start <= 1 ? 0 : extra / 2);
  const wall = backWall(item);
  const alongX = wall === 'top' || wall === 'bottom';
  // A chair or nightstand moves with the wall behind it, not with the nearest corner.
  return {
    ...item,
    xMm: item.xMm + (alongX ? shift(box.left, box.right) : wall === 'right' ? extra : 0),
    yMm: item.yMm + (alongX ? (wall === 'bottom' ? extra : 0) : shift(box.top, box.bottom)),
  };
}

export const tenFootGuideLayouts: LayoutRecord[] = sourceIds.map((id) => {
  const source = approvedLayouts.find((layout) => layout.id === id);
  if (!source) throw new Error(`Missing source layout ${id}`);
  const chair = source.furniture.find((item) => item.type === 'chair');
  const desk = source.furniture.find((item) => item.type === 'desk');
  const furniture = source.furniture.map((item) => moveToTenFeet(item, source.roomWidthMm));
  if (chair && desk) {
    // The chair stays in front of its desk.
    const moved = furniture.find((item) => item.id === desk.id)!;
    furniture[source.furniture.indexOf(chair)] = { ...chair, xMm: chair.xMm + moved.xMm - desk.xMm, yMm: chair.yMm + moved.yMm - desk.yMm };
  }
  const layout: LayoutRecord = {
    ...source,
    id: `${id}-10FT`,
    version: '10ft-guide-2',
    roomWidthMm: SIDE_MM,
    roomLengthMm: SIDE_MM,
    areaMm2: SIDE_MM * SIDE_MM,
    qualityStatus: 'geometry-validated',
    furniture,
    clearances: measureClearances({ roomWidthMm: SIDE_MM, roomLengthMm: SIDE_MM, furniture }),
  };
  const validation = validateLayoutGeometry(layout);
  if (!validation.valid) throw new Error(`Invalid 10 ft guide layout ${layout.id}: ${validation.issues.map((issue) => issue.code).join(', ')}`);
  return layout;
});
