import type { FurnitureItem } from './types';
export function footprint(item: FurnitureItem) {
  const radians = (item.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(radians)),
    s = Math.abs(Math.sin(radians));
  const w = Math.round((item.w * c + item.h * s) * 1000) / 1000,
    h = Math.round((item.w * s + item.h * c) * 1000) / 1000;
  return { ...item, w, h, x: item.x + (item.w - w) / 2, y: item.y + (item.h - h) / 2 };
}
