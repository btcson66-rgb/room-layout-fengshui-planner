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
  const entry = /^entry-(zh|en)-(0|[1-9]|[1-5][0-9]|60)$/.exec(key);
  if (entry) {
    // Shared 10 × 12 ft diagram, drawn in inches with the entry on the top wall.
    const item = (type: FurnitureType, x: number, y: number, w: number, h: number, rotation = 0) =>
      ({ id: key + '-' + type, type, x: x * 2.54, y: y * 2.54, w: w * 2.54, h: h * 2.54, rotation });
    return {
      room: { w: 120 * 2.54, h: 144 * 2.54, unit: entry[1] === 'en' ? 'ft' : 'cm' },
      items: [
        item('door', 8, 0, 32, 4),
        item('desk', 72, 0, 48, 24),
        item('bed', Number(entry[2]), 64, 60, 80, 180),
      ],
    };
  }
  const studios: Record<string, [number, number]> = {
    queen10: [10, 10], studio300long: [12, 25], studio300wide: [15, 20],
    studio350: [14, 25], studio450: [15, 30],
  };
  if (Object.hasOwn(studios, key)) {
    const [width, length] = studios[key];
    const w = width * 30.48,
      h = length * 30.48;
    const fixture = (type: FurnitureType, x: number, y: number, a: number, b: number) => ({
      type,
      id: key + '-' + type,
      x,
      y,
      w: a,
      h: b,
      rotation: type === 'bed' && Math.abs(y + b - h) < 1 ? 180 : 0,
    });
    return {
      room: { w, h, unit: 'ft' },
      items: [
        fixture('window', w - 175, 0, 150, 10),
        fixture('door', 0, 0, 81.28, 10),
        fixture('bed', 0, width === 10 ? 101 : 112, 152.4, 203.2),
        fixture('desk', w - 128, 15, 121.92, 60.96),
        fixture('wardrobe', w - 60.96, 153, 60.96, 137.16),
        ...(width > 10
          ? [
              fixture('sofa', 10, h - 118, 193.04, 91.44),
              fixture('diningTable', w - 140, Math.max(340, h - 302), 121.92, 76.2),
            ]
          : []),
      ],
    };
  }
  const spec =
    key === 'square5' ? (['square5', '方形房', 405, 405] as const) : rooms.find(([id]) => id === key);
  if (!spec) return;
  const [, , w, h] = spec;
  const item = (type: FurnitureType, x: number, y: number, width: number, height: number) => ({
    id: key + '-' + type,
    type,
    x,
    y,
    w: width,
    h: height,
    rotation: type === 'bed' ? 180 : 0,
  });
  return {
    room: { w, h, unit: 'cm' },
    items: [
      item('door', 0, 0, 80, 12),
      item('window', w - 140, 0, 120, 10),
      item('desk', w - 125, 20, 120, 60),
      item('bed', 0, h - 188, w >= 330 ? 152 : 100, 188),
      item('wardrobe', w - 60, h - 145, 60, 145),
      ...(w >= 347 && key !== 'square5' ? [item('sofa', w - 85, 165, 85, 140)] : []),
    ],
  };
}
