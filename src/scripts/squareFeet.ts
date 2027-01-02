/**
 * Square feet visualizer: turns an area into a room drawn to scale, with U.S. furniture
 * placed by the same planner as the Chinese ping drawing. Pure math, no DOM.
 * Inputs are feet; the planner works in centimetres.
 */
import { planPing, renderPingSvg, type PingLayout, type RoomLabels, type RoomSpec } from './pingRoom.ts';

export const CM_PER_FT = 30.48;
const IN = 2.54;
/** Planning target for a walking path, not a building code. */
export const WALK_IN = 30;
export const PARKING_SQFT = 9 * 18;
export const SHAPES = [
  { key: 'square', label: 'Square', ratio: 1 },
  { key: '4:3', label: 'Slightly long (4:3)', ratio: 4 / 3 },
  { key: '3:2', label: 'Long (3:2)', ratio: 1.5 },
  { key: '2:1', label: 'Narrow (2:1)', ratio: 2 },
] as const;
export const MIN_SQFT = 30;
export const MAX_SQFT = 5000;
/** Above this, a plan with no inside walls stops looking like one room. */
const ONE_ROOM_SQFT = 550;

export const US_SPEC: RoomSpec = {
  walkway: WALK_IN * IN, door: 32 * IN, chairLabel: 'Chair', noBedLabel: 'bed',
  beds: [
    { label: 'Queen bed', wide: 60 * IN, long: 80 * IN, score: 16 },
    { label: 'Twin bed', wide: 38 * IN, long: 75 * IN, score: 8 },
  ],
  pieces: [
    { kind: 'wardrobe', label: 'Dresser', long: 60 * IN, deep: 20 * IN, front: WALK_IN * IN, score: 4, walls: ['right', 'left', 'top', 'bottom'] },
    { kind: 'desk', label: 'Desk', long: 48 * IN, deep: 24 * IN, front: 24 * IN, score: 2, walls: ['right', 'left', 'bottom', 'top'] },
    { kind: 'sofa', label: 'Sofa', long: 84 * IN, deep: 38 * IN, front: WALK_IN * IN, score: 1, walls: ['left', 'bottom', 'right', 'top'] },
  ],
};

/** Sides in feet for an area and a length-to-width ratio, rounded to the nearest inch. */
export function sidesFor(sqft: number, ratio: number): { width: number; length: number } {
  const width = Math.sqrt(sqft / ratio);
  return { width: Math.round(width * 12) / 12, length: Math.round(width * ratio * 12) / 12 };
}

export function feetInches(ft: number): string {
  const inches = Math.round(ft * 12);
  return inches % 12 ? `${Math.floor(inches / 12)} ft ${inches % 12} in` : `${inches / 12} ft`;
}

const LABELS: RoomLabels = {
  aria: (width, length) => `Room ${feetInches(width / CM_PER_FT)} wide by ${feetInches(length / CM_PER_FT)} long, drawn from above`,
  width: (cm) => feetInches(cm / CM_PER_FT),
  length: (cm) => feetInches(cm / CM_PER_FT),
  aisle: (cm) => `${Math.round(cm / IN)} in`,
  door: 'Door',
  grid: CM_PER_FT * 2,
  charWidth: 7,
  upright: false,
};

export function validateSides(width: number, length: number): string {
  if (![width, length].every(Number.isFinite)) return 'Enter a number in every box.';
  if (Math.min(width, length) < 3 || Math.max(width, length) > 150) return 'Keep each side between 3 and 150 feet.';
  const area = width * length;
  // Sides are rounded to the nearest inch or so, which can push an exact 5,000 slightly over.
  return area < MIN_SQFT - 1 || area > MAX_SQFT + 15 ? `Keep the area between ${MIN_SQFT} and ${MAX_SQFT.toLocaleString('en-US')} square feet.` : '';
}

export const planRoom = (width: number, length: number): PingLayout => planPing(width * CM_PER_FT, length * CM_PER_FT, US_SPEC);
export const renderRoom = (layout: PingLayout): string => renderPingSvg(layout, LABELS);

const list = (names: string[]) => (names.length > 2
  ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  : names.join(' and '));
const withArticle = (label: string) => `a ${label.toLowerCase()}`;
const round = (value: number, digits = 0) => Number(value.toFixed(digits)).toLocaleString('en-US');

/** Names of the furniture that was placed, chairs left out. */
export const placedIn = (layout: PingLayout) => layout.items.filter((item) => item.kind !== 'chair').map((item) => item.label);

/** `area` is the number the visitor asked for; the sides are rounded to the inch, so their product can be off by one. */
export function describeRoom(width: number, length: number, layout: PingLayout, area = width * length): Array<{ title: string; text: string }> {
  const placed = placedIn(layout);
  const missing = layout.missing.filter((name) => name !== 'bed' && name !== 'Queen bed');
  const lines = [
    { title: 'Size', text: `${feetInches(width)} × ${feetInches(length)} is ${Math.abs(width * length - area) < 0.05 ? '' : 'about '}${round(area)} square feet (${round(area * 0.09290304, 1)} m²).` },
    { title: 'Compared with a parking space', text: round(area / PARKING_SQFT, 1) === '1' ? 'About the size of one 9 × 18 ft stall.' : `About ${round(area / PARKING_SQFT, 1)} times a 9 × 18 ft stall.` },
  ];
  if (!placed.length) lines.push({ title: 'What fits', text: `No bed, dresser, desk or sofa fits with a ${WALK_IN}-inch path.` });
  else {
    lines.push({
      title: 'What fits in this drawing',
      text: `${list(placed.map(withArticle)).replace(/^a/, 'A')}${layout.walkway ? `, with ${Math.floor(layout.walkway.cm / IN + 1e-6)} inches beside the bed` : ''}.`
        + (layout.missing.includes('Queen bed') ? ' A queen bed does not fit with the path, so a twin is shown.' : '')
        + (layout.missing.includes('bed') ? ` There is no room for a bed with a ${WALK_IN}-inch path beside it.` : '')
        + (missing.length ? ` There was no spot left for ${list(missing.map(withArticle))}.` : ''),
    });
  }
  if (area > ONE_ROOM_SQFT) lines.push({ title: 'Keep in mind', text: 'A home this size normally has inside walls, a kitchen and a bathroom. The drawing leaves them out so you can judge the outline.' });
  if (Math.max(width, length) / Math.min(width, length) >= 3) lines.push({ title: 'Shape', text: 'This is a very narrow shape. Check both sides if that is not what you measured.' });
  return lines;
}

/** Two areas as outlines from the same corner, same scale and same shape. */
export function renderComparison(first: number, second: number, ratio: number): string {
  const n = (value: number) => Math.round(value * 10) / 10;
  const [big, small] = [Math.max(first, second), Math.min(first, second)].map((area) => ({ area, ...sidesFor(area, ratio) }));
  const s = Math.min(250 / big.length, 200 / big.width);
  const shape = (room: typeof big, fill: string) => `<rect x="10" y="${n(210 - room.width * s)}" width="${n(room.length * s)}" height="${n(room.width * s)}" fill="${fill}" stroke="#24463b" stroke-width="2"/>`;
  const text = (x: number, y: number, body: string) => `<text x="${n(x)}" y="${n(y)}">${body}</text>`;
  const same = big.area === small.area;
  const room = !same && (big.width - small.width) * s >= 17;
  return `<svg viewBox="0 0 270 ${room || same ? 218 : 236}" role="img" aria-label="${round(small.area)} square feet drawn inside ${round(big.area)} square feet at the same scale" font-size="12" font-weight="600" fill="#16483f">`
    + shape(big, '#fff') + (same ? '' : shape(small, '#cfe3d8'))
    + text(17, 210 - big.width * s + 14, `${round(big.area)} sq ft`)
    + (same ? '' : room ? (small.width * s >= 17 ? text(17, 210 - small.width * s + 14, `${round(small.area)} sq ft`) : '') : text(12, 229, `Shaded: ${round(small.area)} sq ft`))
    + '</svg>';
}

export function describeComparison(first: number, second: number): string {
  if (Math.abs(first - second) < 0.5) return 'Both areas are the same size.';
  const [big, small] = [Math.max(first, second), Math.min(first, second)];
  return `${round(big)} square feet is ${round(big - small)} square feet larger, or ${round(big / small, 2)} times the size of ${round(small)} square feet. The sides are only ${round(Math.sqrt(big / small), 2)} times as long.`;
}
