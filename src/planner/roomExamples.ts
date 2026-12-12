import type { Design, FurnitureType } from './types';

export const rooms = [
  ['ping3', '3 坪雅房', 248, 400],
  ['single', '3.5 坪單人房', 290, 400],
  ['ping4', '4 坪書房', 287, 460],
  ['ping5', '5 坪套房', 330, 500],
  ['ping6', '6 坪主臥', 347, 570],
  ['ping8', '8 坪長房', 400, 660],
] as const;

export function roomExample(key: string): Design | undefined {
  const spec = rooms.find(([id]) => id === key);
  if (!spec) return;
  const [, , w, h] = spec;
  const item = (type: FurnitureType, x: number, y: number, width: number, height: number) =>
    ({ id: key + '-' + type, type, x, y, w: width, h: height, rotation: 0 });
  return {
    room: { w, h, unit: 'cm' },
    items: [
      item('door', 0, 0, 80, 12),
      item('window', w - 140, 0, 120, 10),
      item('desk', w - 125, 20, 120, 60),
      item('bed', 0, h - 188, w >= 330 ? 152 : 100, 188),
      item('wardrobe', w - 60, h - 145, 60, 145),
      ...(w >= 347 ? [item('sofa', w - 85, 165, 85, 140)] : []),
    ],
  };
}
