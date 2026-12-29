import type { Design } from './types';
import { footprint } from './footprint';

// Rebuild only on layout edits. Rotating the phone moves just one SVG group.
export function roomCompass(map: SVGSVGElement) {
  const ns = 'http://www.w3.org/2000/svg';
  const marker = document.createElementNS(ns, 'g');
  const arrow = document.createElementNS(ns, 'path');
  marker.append(arrow);
  arrow.setAttribute('fill','#a3421c');
  arrow.setAttribute('stroke','#fff');
  arrow.setAttribute('stroke-width','1.5');
  arrow.setAttribute('stroke-linejoin','round');
  arrow.setAttribute('d','M0 12 L-7 -6 L0 -3 L7 -6 Z');
  let scale = 1;
  return {
    update({room:{w,h},items}: Design) {
      scale = Math.max(w,h)/90;
      map.style.setProperty('--map-width', String(w / Math.max(w,h)));
      map.style.setProperty('--map-height', String(h / Math.max(w,h)));
      map.setAttribute('viewBox',`0 0 ${w} ${h}`);
      const route = map.querySelector('polyline');
      map.replaceChildren();
      for (const item of items) {
        const box = footprint(item);
        const rect = document.createElementNS(ns,'rect');
        rect.setAttribute('x', String(box.x));
        rect.setAttribute('y', String(box.y));
        rect.setAttribute('width', String(box.w));
        rect.setAttribute('height', String(box.h));
        rect.setAttribute('fill', item.type === 'door' ? '#b66c39' : item.type === 'window' ? '#809fb1' : '#91a89b');
        map.append(rect);
      }
      if (route) map.append(route);
      map.append(marker);
    },
    point(x: number,z: number,yaw: number) {
      marker.setAttribute('transform',`translate(${x} ${z}) rotate(${-yaw*180/Math.PI}) scale(${scale})`);
    },
  };
}
