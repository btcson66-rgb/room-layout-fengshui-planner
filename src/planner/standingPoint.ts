import type { Design } from './types';
import { footprint } from './footprint';

// Pick the nearest clear standing spot to the entrance, centre or opposite end.
// Keep a margin even against rotated furniture. Never modify the floor plan.
export type Station = number | { left: number; top: number };
export function standingPoint({ room: { w, h }, items }: Design, index: Station) {
  const door = items.find(item => item.type === 'door');
  const dx = door ? door.x + door.w / 2 : w * .25;
  const dz = door ? door.y + door.h / 2 : 0;
  const tx = typeof index === "object" ? index.left * w : [dx, w / 2, w - dx][index];
  const tz = typeof index === "object" ? index.top * h : [dz, h / 2, h - dz][index];
  const boxes = items.filter(item => item.type !== 'window').map(footprint);
  let best: { x: number; z: number; yaw: number } | undefined;
  let score = Infinity;
  for (const pad of [23, 5]) {
    for (let i = 1; i < 41; i++) {
      const x = w * i / 41;
      if (x < pad || x > w - pad) continue;
      for (let j = 1; j < 41; j++) {
        const z = h * j / 41;
        const distance = Math.hypot(tx - x, tz - z);
        if (distance >= score || z < pad || z > h - pad) continue;
        if (boxes.some(b => x > b.x - pad && z > b.y - pad && x < b.x + b.w + pad && z < b.y + b.h + pad)) continue;
        score = distance;
        const yaw = Math.hypot(x-w/2,z-h/2) < 30
          ? Math.atan2(w/2-dx, h/2-dz) : Math.atan2(w/2-x, h/2-z);
        best = { x, z, yaw };
      }
    }
    if (best) return best;
  }
}
