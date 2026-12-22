/**
 * 流年九宮（玄空飛星年盤）與房間平面的對應。
 *
 * 純計算，無 DOM。只處理「方位落在平面圖哪一格」與「那一格放得下什麼」，
 * 不判斷吉凶；星名旁的說明是坊間常見稱呼。
 */

export const DIRECTIONS = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'] as const;
export type Direction = (typeof DIRECTIONS)[number];
export type Palace = Direction | '中';
export type DoorPosition = 'left' | 'center' | 'right';

/** 飛星順序：入中的星先放中宮，其餘依序飛到這些方位。 */
const FLIGHT: readonly Palace[] = ['中', '西北', '西', '東北', '南', '北', '西南', '東', '東南'];

export interface Star {
  number: number;
  name: string;
  /** 坊間常見稱呼，只作民俗說明。 */
  folk: string;
  tone: 'wealth' | 'study' | 'quiet' | 'plain';
}

export const STARS: Readonly<Record<number, Star>> = {
  1: { number: 1, name: '一白', folk: '人緣', tone: 'plain' },
  2: { number: 2, name: '二黑', folk: '病符', tone: 'quiet' },
  3: { number: 3, name: '三碧', folk: '是非', tone: 'plain' },
  4: { number: 4, name: '四綠', folk: '文昌位', tone: 'study' },
  5: { number: 5, name: '五黃', folk: '宜靜', tone: 'quiet' },
  6: { number: 6, name: '六白', folk: '武曲', tone: 'plain' },
  7: { number: 7, name: '七赤', folk: '破軍', tone: 'plain' },
  8: { number: 8, name: '八白', folk: '流年財位', tone: 'wealth' },
  9: { number: 9, name: '九紫', folk: '喜慶', tone: 'plain' },
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** 該年入中的星：2026 年一白、2027 年九紫，逐年遞減，九年一輪。年度以立春為界。 */
export function annualCentre(year: number): number {
  return wrap(2026 - year, 9) + 1;
}

export function flyStars(centre: number): Record<Palace, Star> {
  return Object.fromEntries(
    FLIGHT.map((palace, step) => [palace, STARS[wrap(centre - 1 + step, 9) + 1]]),
  ) as Record<Palace, Star>;
}

export const annualStars = (year: number) => flyStars(annualCentre(year));

export function palaceOf(stars: Record<Palace, Star>, number: number): Palace {
  return FLIGHT.find((palace) => stars[palace].number === number)!;
}

/** 宅文昌：以房屋「坐」的方位所屬卦數入中，四綠落在哪裡。 */
const TRIGRAM: Readonly<Record<Direction, number>> = { 北: 1, 西南: 2, 東: 3, 東南: 4, 西北: 6, 西: 7, 東北: 8, 南: 9 };
export function houseStudyPalace(sitting: Direction): Palace {
  return palaceOf(flyStars(TRIGRAM[sitting]), 4);
}

export const opposite = (direction: Direction): Direction => DIRECTIONS[(DIRECTIONS.indexOf(direction) + 4) % 8];

export function bearingToDirection(bearing: number): { direction: Direction; degreesToBoundary: number } {
  const normalized = wrap(bearing, 360);
  const index = Math.round(normalized / 45);
  return {
    direction: DIRECTIONS[index % 8],
    degreesToBoundary: 22.5 - Math.abs(normalized - index * 45),
  };
}

export interface RoomInput {
  year: number;
  /** 門所在那面牆的長度。 */
  widthCm: number;
  /** 從門走到對面牆的距離。 */
  depthCm: number;
  /** 進門面向室內時，門開在左、中或右。 */
  door: DoorPosition;
  /** 站在門口面向屋外，指南針讀到的度數。 */
  facingDegrees: number;
}

/** 圖上位置，門永遠畫在下方。順序：由上方中央開始順時針，最後是中央。 */
const SLOTS = [
  { column: 1, row: 0, label: '最裡面那道牆的中段' },
  { column: 2, row: 0, label: '進門後的右前方角落' },
  { column: 2, row: 1, label: '右側牆中段' },
  { column: 2, row: 2, label: '門這側的右邊角落' },
  { column: 1, row: 2, label: '門這側的中段' },
  { column: 0, row: 2, label: '門這側的左邊角落' },
  { column: 0, row: 1, label: '左側牆中段' },
  { column: 0, row: 0, label: '進門後的左前方角落' },
] as const;

export interface Cell {
  palace: Palace;
  star: Star;
  column: number;
  row: number;
  label: string;
  widthCm: number;
  depthCm: number;
  hasDoor: boolean;
  isVisibleWealthCorner: boolean;
}

export interface RoomPlan {
  input: RoomInput;
  facing: Direction;
  sitting: Direction;
  /** 離兩個方位的交界還有幾度；太小代表量測誤差就會換方位。 */
  degreesToBoundary: number;
  cells: Cell[];
}

const DOOR_COLUMN: Record<DoorPosition, number> = { left: 0, center: 1, right: 2 };
/** 明財位：門開左看右前角，門開右看左前角，門置中則兩個前角都算。 */
const VISIBLE_WEALTH_COLUMNS: Record<DoorPosition, readonly number[]> = { left: [2], center: [0, 2], right: [0] };

export function planRoom(input: RoomInput): RoomPlan {
  const { direction: facing, degreesToBoundary } = bearingToDirection(input.facingDegrees);
  const sitting = opposite(facing);
  const top = DIRECTIONS.indexOf(sitting);
  const stars = annualStars(input.year);
  const cell = (palace: Palace, column: number, row: number, label: string): Cell => ({
    palace,
    star: stars[palace],
    column,
    row,
    label,
    widthCm: input.widthCm / 3,
    depthCm: input.depthCm / 3,
    hasDoor: row === 2 && column === DOOR_COLUMN[input.door],
    isVisibleWealthCorner: row === 0 && VISIBLE_WEALTH_COLUMNS[input.door].includes(column),
  });
  return {
    input,
    facing,
    sitting,
    degreesToBoundary,
    cells: [
      ...SLOTS.map((slot, index) => cell(DIRECTIONS[(top + index) % 8], slot.column, slot.row, slot.label)),
      cell('中', 1, 1, '房間中央'),
    ],
  };
}

export const cellOf = (plan: RoomPlan, palace: Palace): Cell => plan.cells.find((cell) => cell.palace === palace)!;

const DESKS = [[120, 60], [100, 60], [80, 50]] as const;
/** 椅子後退與坐下的深度。 */
export const CHAIR_DEPTH_CM = 60;

export interface DeskPlacement {
  widthCm: number;
  depthCm: number;
  /** 桌子長邊靠左或右牆；false 代表靠最裡面或門這側的牆。 */
  onSideWall: boolean;
}

/**
 * 這一格靠牆放得下的最大書桌（含椅子後退），放不下回傳 null。
 * 角落兩面牆都能靠；牆中段只能靠那一面；中央沒有牆，不建議放。
 */
export function placeDesk(cell: Pick<Cell, 'widthCm' | 'depthCm' | 'column' | 'row'>): DeskPlacement | null {
  for (const [width, depth] of DESKS) {
    const needed = depth + CHAIR_DEPTH_CM;
    if (cell.row !== 1 && width <= cell.widthCm && needed <= cell.depthCm) return { widthCm: width, depthCm: depth, onSideWall: false };
    if (cell.column !== 1 && width <= cell.depthCm && needed <= cell.widthCm) return { widthCm: width, depthCm: depth, onSideWall: true };
  }
  return null;
}

const TONES: Record<Star['tone'], { fill: string; ink: string }> = {
  wealth: { fill: '#f6e7bd', ink: '#5f4510' },
  study: { fill: '#d6e6ee', ink: '#1f4a58' },
  quiet: { fill: '#f1dfd9', ink: '#7a3226' },
  plain: { fill: '#ffffff', ink: '#283f39' },
};

/** 依比例繪製平面圖。所有輸入都是數字或列舉值，輸出可直接放進 innerHTML。 */
export function renderPlanSvg(plan: RoomPlan, idPrefix = 'flying-star'): string {
  const { widthCm: W, depthCm: D, year, door } = plan.input;
  const unit = Math.min(W, D * 1.1) / 100;
  const n = (value: number) => Math.round(value * 10) / 10;
  const side = 9 * unit;
  const head = 15 * unit;
  const foot = 19 * unit;
  const cw = W / 3;
  const cd = D / 3;
  const text = (x: number, y: number, size: number, fill: string, body: string, extra = '') =>
    `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" fill="${fill}" text-anchor="middle" ${extra}>${body}</text>`;

  const cells = plan.cells.map((cell) => {
    const x = cell.column * cw;
    const y = cell.row * cd;
    const tone = TONES[cell.star.tone];
    const cx = x + cw / 2;
    const cy = y + cd / 2;
    const corner = cell.isVisibleWealthCorner
      ? text(cx, cy + 12.6 * unit, 4.1 * unit, '#7a5a12', '★ 明財位', 'font-weight="700"')
      : '';
    return `<g><rect x="${n(x)}" y="${n(y)}" width="${n(cw)}" height="${n(cd)}" fill="${tone.fill}" stroke="#aebbb3" stroke-width="${n(0.4 * unit)}"/>`
      + text(cx, cy - 5.4 * unit, 5.6 * unit, tone.ink, cell.palace === '中' ? '中央' : cell.palace, 'font-weight="800"')
      + text(cx, cy + 1.4 * unit, 4.6 * unit, tone.ink, cell.star.name)
      + text(cx, cy + 7 * unit, 4.1 * unit, tone.ink, cell.star.folk, cell.star.tone === 'plain' ? '' : 'font-weight="700"')
      + corner + '</g>';
  }).join('');

  const doorWidth = Math.min(90, cw * 0.8);
  const doorX = door === 'left' ? cw * 0.1 : door === 'right' ? W - cw * 0.1 - doorWidth : (W - doorWidth) / 2;
  const doorShape = `<rect x="${n(doorX)}" y="${n(D - unit)}" width="${n(doorWidth)}" height="${n(2 * unit)}" fill="#fbf8ef"/>`
    + `<path d="M${n(doorX)} ${n(D)}V${n(D - doorWidth)}A${n(doorWidth)} ${n(doorWidth)} 0 0 1 ${n(doorX + doorWidth)} ${n(D)}" fill="none" stroke="#9b6a3c" stroke-opacity="0.5" stroke-width="${n(0.5 * unit)}" stroke-dasharray="${n(1.6 * unit)} ${n(1.2 * unit)}"/>`
    + text(doorX + doorWidth / 2, D + 5.4 * unit, 4.2 * unit, '#6b4a28', `門（朝${plan.facing}）`, 'font-weight="700"');

  const northAngle = -(DIRECTIONS.indexOf(plan.sitting) * 45);
  const r = 4.6 * unit;
  const compass = `<g transform="translate(${n(W - r)} ${n(-head / 2 - unit)}) rotate(${northAngle})">`
    + `<circle r="${n(r)}" fill="#fffcf6" stroke="#385046" stroke-width="${n(0.4 * unit)}"/>`
    + `<path d="M0 ${n(-r * 0.82)}L${n(r * 0.34)} ${n(r * 0.5)}L0 ${n(r * 0.22)}L${n(-r * 0.34)} ${n(r * 0.5)}Z" fill="#aa492b"/></g>`
    + `<text x="${n(W - 2 * r - 1.6 * unit)}" y="${n(-head / 2 + 0.6 * unit)}" font-size="${n(4 * unit)}" fill="#283f39" text-anchor="end">紅色指北</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-side)} ${n(-head)} ${n(W + side * 2)} ${n(D + head + foot)}" role="img" aria-labelledby="${idPrefix}-title ${idPrefix}-desc" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif">`
    + `<title id="${idPrefix}-title">${year} 年九宮方位平面圖，坐${plan.sitting}朝${plan.facing}</title>`
    + `<desc id="${idPrefix}-desc">${plan.cells.map((cell) => `${cell.label}：${cell.palace}${cell.star.name}`).join('；')}</desc>`
    + `<rect x="${n(-side)}" y="${n(-head)}" width="${n(W + side * 2)}" height="${n(D + head + foot)}" fill="#fbf8ef"/>`
    + `<text x="0" y="${n(-head / 2 + 0.8 * unit)}" font-size="${n(5.6 * unit)}" font-weight="800" fill="#283f39">${year} 九宮方位</text>`
    + compass + cells
    + `<rect width="${n(W)}" height="${n(D)}" fill="none" stroke="#283f39" stroke-width="${n(1.4 * unit)}"/>`
    + doorShape
    + text(W / 2, D + 13.4 * unit, 3.5 * unit, '#595f54', `${n(W)} × ${n(D)} 公分｜民俗參考，不保證結果｜roomfeng.win`)
    + '</svg>';
}
