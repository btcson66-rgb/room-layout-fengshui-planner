import type { FurnitureType } from '../planner/types';
import type { SightlineInput } from '../scripts/doorSightline';

interface Preset {
  label: string;
  plannerType: FurnitureType;
  input: SightlineInput;
}

const bedroom = { roomWidth: 300, roomDepth: 360, doorLeft: 20, doorWidth: 85, hinge: 'left', swing: 'in', eyeHeight: 155 } as const;
const dining = { roomWidth: 300, roomDepth: 420, doorLeft: 60, doorWidth: 95, hinge: 'left', swing: 'in', eyeHeight: 155 } as const;
const kitchen = { roomWidth: 240, roomDepth: 300, doorLeft: 20, doorWidth: 80, hinge: 'left', swing: 'in', eyeHeight: 155 } as const;

/** 示意尺寸，讀者會改成自己家的數字。 */
export const SIGHTLINE_PRESETS: readonly Preset[] = [
  { label: '衣櫃', plannerType: 'wardrobe', input: { ...bedroom, item: { label: '衣櫃', x: 0, y: 150, width: 60, depth: 120, height: 200 } } },
  { label: '餐桌', plannerType: 'diningTable', input: { ...dining, item: { label: '餐桌', x: 80, y: 220, width: 120, depth: 75, height: 75 } } },
  { label: '床', plannerType: 'bed', input: { ...bedroom, item: { label: '床', x: 74, y: 172, width: 152, depth: 188, height: 50 } } },
  { label: '書桌', plannerType: 'desk', input: { ...bedroom, item: { label: '書桌', x: 60, y: 300, width: 120, depth: 60, height: 75 } } },
  { label: '爐台或水槽', plannerType: 'custom', input: { ...kitchen, item: { label: '爐台或水槽', x: 0, y: 240, width: 180, depth: 60, height: 85 } } },
  { label: '鏡子', plannerType: 'mirror', input: { ...bedroom, item: { label: '鏡子', x: 30, y: 355, width: 60, depth: 5, height: 170 } } },
];

export const SIGHTLINE_DEFAULT = SIGHTLINE_PRESETS[0].input;
