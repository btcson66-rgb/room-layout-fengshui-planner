import type { FurnitureItem, Room } from './types';
export function footprint(item: FurnitureItem) {
  const radians = (item.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(radians)),
    s = Math.abs(Math.sin(radians));
  const w = Math.round((item.w * c + item.h * s) * 1000) / 1000,
    h = Math.round((item.w * s + item.h * c) * 1000) / 1000;
  return { ...item, w, h, x: item.x + (item.w - w) / 2, y: item.y + (item.h - h) / 2 };
}

/** Slide an item back so its rotated outline stays within the room. */
export function keepInside(item: FurnitureItem, room: Pick<Room, 'w' | 'h'>): void {
  const box = footprint(item);
  item.x += Math.max(0, Math.min(room.w - box.w, box.x)) - box.x;
  item.y += Math.max(0, Math.min(room.h - box.h, box.y)) - box.y;
}
