/**
 * Rug size calculator: smallest standard rug that covers the furniture rule and still
 * leaves bare floor at the walls. Pure math, no DOM. All lengths are inches.
 *
 * "Across" runs along the wall behind the sofa or bed; "along" runs away from that wall.
 */

export type RugRoom = 'living' | 'bed' | 'dining';

export const RUGS = [
  [36, 60], [48, 72], [60, 96], [72, 108], [96, 120], [108, 144], [120, 168], [144, 180],
] as const;
export const ROUND_RUGS = [72, 96, 108, 120, 144] as const;
export const BEDS = [
  { key: 'twin', label: 'Twin', wide: 38, long: 75, side: 12 },
  { key: 'full', label: 'Full', wide: 54, long: 75, side: 12 },
  { key: 'queen', label: 'Queen', wide: 60, long: 80, side: 18 },
  { key: 'king', label: 'King', wide: 76, long: 80, side: 18 },
  { key: 'calking', label: 'California king', wide: 72, long: 84, side: 18 },
] as const;

/** Bare floor between the rug and the walls. */
export const BORDER = 12;
/** Room for a chair that is pulled out. */
export const CHAIR = 24;
/** The rug starts this far from the headboard wall, clear of the nightstands. */
export const NIGHTSTAND = 24;
const SOFA_SIDE = 6;
const LEGS_ON = 10;
const TABLE_GAP = 16;
const PAST_TABLE = 18;

export interface RugInput {
  room: RugRoom;
  /** Wall behind the sofa or bed, and the wall next to it. */
  roomAcross: number;
  roomAlong: number;
  sofaLong: number;
  sofaDeep: number;
  coffeeDeep: number;
  allLegs: boolean;
  bed: (typeof BEDS)[number]['key'];
  tableLong: number;
  tableWide: number;
  roundTable: boolean;
}

export const RUG_DEFAULT: RugInput = {
  room: 'living', roomAcross: 168, roomAlong: 144, sofaLong: 84, sofaDeep: 38, coffeeDeep: 24, allLegs: false,
  bed: 'queen', tableLong: 72, tableWide: 40, roundTable: false,
};

export interface Placed { across: number; along: number; name: string }
export interface RugResult {
  needAcross: number;
  needAlong: number;
  /** Distance from the wall behind the furniture to the near edge of the rug. */
  start: number;
  /** Largest rug the room takes with bare floor left at the walls. */
  maxAcross: number;
  maxAlong: number;
  best: Placed | null;
  /** Next standard size up that still fits the room. */
  bigger: Placed | null;
  /** When nothing covers the rule: the largest standard rug that fits the room. */
  fallback: Placed | null;
  round: number | null;
}

export const rugName = (short: number, long: number) => `${short / 12} × ${long / 12} ft`;

export function validateRug(input: RugInput): string {
  const { room, roomAcross, roomAlong, sofaLong, sofaDeep, coffeeDeep, tableLong, tableWide } = input;
  const used = room === 'living' ? [sofaLong, sofaDeep, coffeeDeep] : room === 'dining' ? [tableLong, input.roundTable ? tableLong : tableWide] : [];
  if (![roomAcross, roomAlong, ...used].every(Number.isFinite)) return 'Enter a number in every box.';
  if (Math.min(roomAcross, roomAlong) < 60 || Math.max(roomAcross, roomAlong) > 600) return 'Keep each room side between 5 and 50 feet.';
  if (room === 'living') {
    if (sofaLong < 40 || sofaLong > 200 || sofaDeep < 24 || sofaDeep > 72) return 'Keep the sofa between 40 and 200 inches long and 24 to 72 inches deep.';
    if (coffeeDeep < 0 || coffeeDeep > 60) return 'Keep the coffee table between 0 and 60 inches deep.';
    if (sofaLong > roomAcross) return 'The sofa is longer than the wall behind it. Check both numbers.';
    if (sofaDeep > roomAlong) return 'The sofa is deeper than the room. Check both numbers.';
  }
  if (room === 'bed') {
    const bed = BEDS.find((item) => item.key === input.bed)!;
    if (bed.wide > roomAcross || bed.long > roomAlong) return `A ${bed.label.toLowerCase()} bed does not fit those walls. Try swapping the two sides.`;
  }
  if (room === 'dining') {
    const wide = input.roundTable ? tableLong : tableWide;
    if (Math.min(tableLong, wide) < 24 || Math.max(tableLong, wide) > 200) return 'Keep the table between 24 and 200 inches on each side.';
    if (tableLong > roomAcross || wide > roomAlong) return 'The table is larger than the room. Try swapping the two sides.';
  }
  return '';
}

export function analyzeRug(input: RugInput): RugResult {
  const { room, roomAcross, roomAlong } = input;
  let [needAcross, needAlong, start] = [0, 0, BORDER];
  if (room === 'living') {
    needAcross = input.sofaLong + 2 * SOFA_SIDE;
    const front = TABLE_GAP + input.coffeeDeep + PAST_TABLE;
    needAlong = input.allLegs ? SOFA_SIDE + input.sofaDeep + front : LEGS_ON + front;
    if (!input.allLegs) start = input.sofaDeep - LEGS_ON;
  } else if (room === 'bed') {
    const bed = BEDS.find((item) => item.key === input.bed)!;
    needAcross = bed.wide + 2 * bed.side;
    needAlong = bed.long - NIGHTSTAND + bed.side;
    start = NIGHTSTAND;
  } else {
    needAcross = input.tableLong + 2 * CHAIR;
    needAlong = (input.roundTable ? input.tableLong : input.tableWide) + 2 * CHAIR;
  }
  const maxAcross = roomAcross - 2 * BORDER;
  const maxAlong = roomAlong - start - BORDER;
  const options: Placed[] = RUGS.flatMap(([short, long]) => [
    { across: long, along: short, name: rugName(short, long) },
    { across: short, along: long, name: rugName(short, long) },
  ]);
  const inRoom = options.filter((rug) => rug.across <= maxAcross && rug.along <= maxAlong);
  const covers = inRoom.filter((rug) => rug.across >= needAcross && rug.along >= needAlong);
  const best = covers[0] ?? null;
  const area = (rug: Placed) => rug.across * rug.along;
  const least = (input.roundTable ? input.tableLong : 0) + 2 * CHAIR;
  return {
    needAcross, needAlong, start, maxAcross, maxAlong, best,
    bigger: best ? covers.find((rug) => area(rug) > area(best)) ?? null : null,
    // The rug that comes closest to the target in both directions, not simply the largest one.
    fallback: best ? null : [...inRoom].sort((a, b) => shortfall(a, needAcross, needAlong) - shortfall(b, needAcross, needAlong) || area(a) - area(b))[0] ?? null,
    round: room === 'dining' && input.roundTable ? ROUND_RUGS.find((size) => size >= least && size <= Math.min(maxAcross, maxAlong)) ?? null : null,
  };
}

const shortfall = (rug: Placed, across: number, along: number) => Math.max(0, across - rug.across) + Math.max(0, along - rug.along);

export function feetInches(inches: number): string {
  const whole = Math.round(inches);
  const [ft, rest] = [Math.floor(whole / 12), whole % 12];
  return !ft ? `${rest} in` : rest ? `${ft} ft ${rest} in` : `${ft} ft`;
}

/** Bare floor, or how far the rug runs past the furniture, for the rug that is drawn. */
export function rugMargins(input: RugInput, result: RugResult, rug: Placed) {
  const furniture = input.room === 'living' ? input.sofaLong
    : input.room === 'bed' ? BEDS.find((item) => item.key === input.bed)!.wide : input.tableLong;
  const bed = BEDS.find((item) => item.key === input.bed)!;
  const centred = input.room === 'dining';
  return {
    side: (rug.across - furniture) / 2,
    wallSide: (input.roomAcross - rug.across) / 2,
    wallEnd: centred ? (input.roomAlong - rug.along) / 2 : input.roomAlong - result.start - rug.along,
    end: input.room === 'bed' ? result.start + rug.along - bed.long
      : centred ? (rug.along - (input.roundTable ? input.tableLong : input.tableWide)) / 2 : null,
  };
}

const inches = (value: number) => `${Math.round(value)} in`;

function aroundText(room: RugRoom, side: number, end: number | null): string {
  if (room === 'dining') {
    const past = (value: number) => (value >= 0 ? `${inches(value)} past` : `${inches(-value)} short of`);
    return `The rug runs ${past(side)} each end of the table and ${past(end!)} each long side.${Math.min(side, end!) < CHAIR ? ' Chairs will catch the edge when they are pulled out.' : ''}`;
  }
  const sides = side >= 0 ? `The rug shows ${inches(side)} on each side` : `The rug stops ${inches(-side)} short on each side`;
  if (end === null) return `${sides} of the sofa.`;
  return `${sides} and ${end >= 0 ? `${inches(end)} past the foot` : `ends ${inches(-end)} before the foot`}.`;
}

export function describeRug(input: RugInput, result: RugResult): Array<{ title: string; text: string }> {
  const { best, bigger, fallback, needAcross, needAlong, maxAcross, maxAlong } = result;
  const lines: Array<{ title: string; text: string }> = [];
  const shown = best ?? fallback;
  const thing = input.room === 'living' ? 'sofa' : input.room === 'bed' ? 'bed' : 'table';
  if (best) lines.push({ title: 'Smallest rug that works', text: `${best.name}, with the ${best.across >= best.along ? 'long' : 'short'} side ${input.room === 'dining' ? 'along the table length' : `parallel to the ${input.room === 'bed' ? 'headboard' : 'sofa'}`}.` });
  else lines.push({
    title: 'No standard rug does both',
    text: `The furniture asks for at least ${feetInches(needAcross)} × ${feetInches(needAlong)}, and the room has space for up to ${feetInches(Math.max(0, maxAcross))} × ${feetInches(Math.max(0, maxAlong))} with ${BORDER} in of bare floor at the walls.${fallback ? ` The closest standard size that fits is ${fallback.name}.` : ' Skip the rug here, or use runners or a small mat.'}`,
  });
  if (input.roundTable && input.room === 'dining') lines.unshift({ title: 'Round rug', text: result.round ? `${result.round / 12} ft across.` : 'No standard round rug fits both the chairs and the room.' });
  if (shown) {
    const margin = rugMargins(input, result, shown);
    lines.push({ title: `Around the ${thing}`, text: aroundText(input.room, margin.side, margin.end) });
    lines.push({ title: 'Bare floor at the walls', text: `${inches(margin.wallSide)} left and right, ${inches(margin.wallEnd)} ${input.room === 'dining' ? 'at the other two walls' : 'at the far wall'}.` });
  }
  if (bigger) lines.push({ title: 'One size up', text: `${bigger.name} also fits this room.` });
  else if (best) lines.push({ title: 'One size up', text: `The next standard size would leave less than ${BORDER} in of bare floor at a wall.` });
  return lines;
}

/** Room from above, furniture and rug to scale. Only fixed words and validated numbers reach the markup. */
export function renderRugSvg(input: RugInput, result: RugResult): string {
  const { roomAcross, roomAlong, room } = input;
  const s = Math.min(270 / roomAcross, 300 / roomAlong);
  const [w, h] = [roomAcross * s, roomAlong * s];
  const [left, top] = [(330 - w) / 2, 30];
  const n = (value: number) => Math.round(value * 10) / 10;
  const box = (x: number, y: number, bw: number, bh: number, fill: string, extra = '') =>
    `<rect x="${n(left + x * s)}" y="${n(top + y * s)}" width="${n(bw * s)}" height="${n(bh * s)}" fill="${fill}" stroke="#24463b" stroke-width="1.2"${extra}/>`;
  const text = (x: number, y: number, body: string, extra = '') => `<text x="${n(x)}" y="${n(y)}"${extra}>${body}</text>`;
  const middle = roomAcross / 2;
  const rug = result.best ?? result.fallback;
  let body = '';
  if (rug) {
    const y = room === 'dining' ? (roomAlong - rug.along) / 2 : result.start;
    body += box(middle - rug.across / 2, y, rug.across, rug.along, result.best ? '#f0d9b5' : '#f3c4b0', ' stroke-dasharray="5 3"');
    // Below the rug when the bed leaves no room for the name on it.
    const short = room === 'bed' && (y + rug.along - BEDS.find((item) => item.key === input.bed)!.long) * s < 20;
    const labelY = top + (y + rug.along) * s + (short ? 15 : -7);
    body += `<g font-size="13" fill="#6b3f12">${text(left + middle * s, labelY, rug.name)}</g>`;
  }
  if (room === 'living') {
    const sofaY = input.allLegs ? BORDER + SOFA_SIDE : 0;
    body += box(middle - input.sofaLong / 2, sofaY, input.sofaLong, input.sofaDeep, '#cfe3d8', ' rx="4"')
      + text(left + middle * s, top + (sofaY + input.sofaDeep / 2) * s + 4, 'Sofa');
    const tableY = sofaY + input.sofaDeep + TABLE_GAP;
    if (input.coffeeDeep >= 6 && tableY + input.coffeeDeep <= roomAlong) body += box(middle - Math.min(48, input.sofaLong * 0.6) / 2, tableY, Math.min(48, input.sofaLong * 0.6), input.coffeeDeep, '#e3e9d6');
  } else if (room === 'bed') {
    const bed = BEDS.find((item) => item.key === input.bed)!;
    for (const x of [middle - bed.wide / 2 - 22, middle + bed.wide / 2 + 2]) if (x >= 0 && x + 20 <= roomAcross) body += box(x, 0, 20, 18, '#e3e9d6');
    body += box(middle - bed.wide / 2, 0, bed.wide, bed.long, '#cfe3d8', ' rx="4"') + text(left + middle * s, top + bed.long * s * 0.45, bed.label.replace('California', 'Cal'));
  } else {
    const wide = input.roundTable ? input.tableLong : input.tableWide;
    const centre = roomAlong / 2;
    if (input.roundTable && result.round) {
      const radius = result.round / 2 * s;
      body += `<circle cx="${n(left + middle * s)}" cy="${n(top + centre * s)}" r="${n(radius)}" fill="none" stroke="#9a5b1f" stroke-width="1.5"/>`
        + `<g fill="#6b3f12">${text(left + middle * s, top + centre * s - radius + 16, `${result.round / 12} ft round`)}</g>`;
    }
    body += input.roundTable
      ? `<circle cx="${n(left + middle * s)}" cy="${n(top + centre * s)}" r="${n(wide / 2 * s)}" fill="#cfe3d8" stroke="#24463b" stroke-width="1.2"/>`
      : box(middle - input.tableLong / 2, centre - wide / 2, input.tableLong, wide, '#cfe3d8', ' rx="4"');
    body += text(left + middle * s, top + centre * s + 4, 'Table');
  }
  return `<svg viewBox="0 0 330 ${n(top + h + 14)}" role="img" aria-label="Room ${feetInches(roomAcross)} by ${feetInches(roomAlong)} from above${rug ? ` with a ${rug.name.replace('×', 'by')} rug` : ', no rug fits'}" font-size="12" font-weight="600" text-anchor="middle" fill="#16483f">`
    + `<rect x="${n(left)}" y="${top}" width="${n(w)}" height="${n(h)}" fill="#fff" stroke="#24463b" stroke-width="3"/>${body}`
    + text(165, 18, feetInches(roomAcross))
    + `<text transform="translate(${n(left - 9)} ${n(top + h / 2)}) rotate(-90)">${feetInches(roomAlong)}</text></svg>`;
}
