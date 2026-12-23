/**
 * 公設比計算：主建物、附屬建物、共有部分、車位 → 公設比、室內坪數與扣車位單價。
 *
 * 純計算，無 DOM。公設比＝共有部分（扣車位）÷（主建物＋附屬建物＋共有部分扣車位）。
 * 內部一律用坪；權狀上的平方公尺先乘 0.3025。
 */

export const PING_PER_M2 = 0.3025;

export interface DeedInput {
  unit: 'm2' | 'ping';
  main: number;
  /** 陽台，以及舊建案登記的雨遮、露台。 */
  sub: number;
  /** 共有部分總面積，再乘權利範圍。 */
  common: number;
  shareTop: number;
  shareBottom: number;
  /** 已經含在共有部分裡的車位面積；車位有獨立權狀就填 0。 */
  parking: number;
  /** 總價與車位價，萬元；不知道就填 0。 */
  price: number;
  parkingPrice: number;
}

export interface FloorShare {
  /** 以下都是坪。 */
  main: number;
  sub: number;
  common: number;
  parking: number;
  /** 扣掉車位的房屋登記坪數。 */
  home: number;
  /** 公設比，百分比。 */
  ratio: number;
  /** 沒有先扣車位會算出的數字。 */
  ratioWithParking: number;
  mainRatio: number;
  perHome: number | null;
  perMain: number | null;
}

export const DEED_DEFAULT: DeedInput = {
  unit: 'm2', main: 66.5, sub: 8.2, common: 9800, shareTop: 62, shareBottom: 10000, parking: 25.4, price: 2400, parkingPrice: 250,
};
export const QUICK_DEFAULT = { total: 30, ratio: 33 };

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function validateDeed(input: DeedInput): string {
  const { main, sub, common, shareTop, shareBottom, parking, price, parkingPrice } = input;
  if (![main, sub, common, shareTop, shareBottom, parking, price, parkingPrice].every(Number.isFinite)) return '每一格都要填數字，沒有就填 0。';
  if ([sub, common, parking, price, parkingPrice].some((value) => value < 0)) return '面積和價格不能是負數。';
  if (main <= 0) return '主建物面積要大於 0。';
  if (shareTop <= 0 || shareBottom <= 0 || shareTop > shareBottom) return '權利範圍的分子要大於 0，而且不能超過分母。已經算好持分就填 1／1。';
  if (parking > common * shareTop / shareBottom + 0.005) return '車位面積比你持分後的共有部分還大。車位有獨立權狀時，這格請填 0。';
  if (parkingPrice > price) return '車位價不會比總價高。';
  const total = (main + sub + common * shareTop / shareBottom) * (input.unit === 'm2' ? PING_PER_M2 : 1);
  if (total > 1000) return '加起來超過 1,000 坪。請確認共有部分有乘上權利範圍，單位也選對。';
  return '';
}

export function analyzeDeed(input: DeedInput): FloorShare {
  const toPing = input.unit === 'm2' ? PING_PER_M2 : 1;
  const main = input.main * toPing;
  const sub = input.sub * toPing;
  const parking = input.parking * toPing;
  const common = Math.max(0, input.common * input.shareTop / input.shareBottom * toPing - parking);
  const home = main + sub + common;
  const homePrice = input.price - input.parkingPrice;
  return {
    main, sub, common, parking, home,
    ratio: common / home * 100,
    ratioWithParking: (common + parking) / (home + parking) * 100,
    mainRatio: main / home * 100,
    perHome: homePrice > 0 ? homePrice / home : null,
    perMain: homePrice > 0 ? homePrice / main : null,
  };
}

export function validateQuick(total: number, ratio: number): string {
  if (![total, ratio].every(Number.isFinite)) return '坪數和公設比都要填數字。';
  if (total < 1 || total > 1000) return '權狀坪數請填 1 到 1,000 坪。';
  if (ratio < 0 || ratio > 70) return '公設比請填 0 到 70。33% 就填 33。';
  return '';
}

/** 只知道權狀坪數與公設比時，能算出主建物加附屬建物的合計。 */
export function analyzeQuick(total: number, ratio: number): { common: number; inside: number } {
  const common = total * ratio / 100;
  return { common, inside: total - common };
}

export function describeQuick(total: number, ratio: number): Array<{ title: string; text: string }> {
  const { common, inside } = analyzeQuick(total, ratio);
  return [
    { title: '主建物＋陽台', text: `${total} ×（1 − ${ratio}%）＝ ${round(inside)} 坪，約 ${round(inside / PING_PER_M2, 1)} 平方公尺。` },
    { title: '公設', text: `${round(common)} 坪，是走道、電梯、大廳這些大家共用的面積。` },
    { title: '擺家具的面積會再少一點', text: `主建物含牆壁厚度，陽台也不能當房間用。假設陽台 2 坪，主建物約 ${round(Math.max(0, inside - 2), 1)} 坪。` },
  ];
}

export function describeDeed(input: DeedInput, result: FloorShare): Array<{ title: string; text: string }> {
  const lines = [
    { title: '公設比', text: `${round(result.common)} ÷ ${round(result.home)} ＝ ${round(result.ratio, 1)}%${result.parking ? '，車位已經扣掉' : ''}。` },
    { title: '室內', text: `主建物 ${round(result.main)} 坪${result.sub ? `，加上附屬建物是 ${round(result.main + result.sub)} 坪` : ''}。主建物占房屋登記面積 ${round(result.mainRatio, 1)}%。` },
  ];
  if (result.parking) {
    const gap = round(result.ratioWithParking - result.ratio, 1);
    lines.push({ title: '沒扣車位會算成', text: `${round(result.ratioWithParking, 1)}%，${gap > 0 ? `多了 ${gap} 個百分點` : '差不多'}。比較建案時，兩邊都要先扣車位。` });
  }
  if (result.perHome !== null && result.perMain !== null) {
    lines.push({ title: '扣車位單價', text: `每坪 ${round(result.perHome, 1)} 萬元（權狀坪）；只看主建物，每坪 ${round(result.perMain, 1)} 萬元。` });
  } else if (input.price > 0) lines.push({ title: '單價', text: '總價扣掉車位價後是 0，請再確認兩個價格。' });
  return lines;
}

const COLORS = [
  { key: 'main', label: '主建物', fill: '#2f7a5f' },
  { key: 'sub', label: '附屬建物', fill: '#9cc9b0' },
  { key: 'common', label: '公設', fill: '#e0b36a' },
  { key: 'parking', label: '車位', fill: '#a9b4c4' },
] as const;

type Shares = { main: number; sub: number; common: number; parking: number };

/** 方格圖：一格 1 坪（面積大時一格代表多坪），照順序塗色。輸出只有固定字串與數字。 */
export function renderShareSvg(shares: Shares, mainLabel = '主建物'): string {
  const parts = COLORS.map((color) => ({ ...color, label: color.key === 'main' ? mainLabel : color.label, size: shares[color.key] })).filter((part) => part.size > 0.004);
  const total = parts.reduce((sum, part) => sum + part.size, 0);
  const perCell = [1, 2, 5, 10].find((size) => total / size <= 100) ?? 10;
  const n = (value: number) => Math.round(value * 100) / 100;
  const COLS = 10;
  const CELL = 29;
  const [left, top] = [15, 12];
  const cells = Math.ceil(total / perCell - 1e-9);
  const rows = Math.ceil(cells / COLS);
  let body = '';
  let from = 0;
  for (const part of parts) {
    const to = from + part.size / perCell;
    for (let cell = Math.floor(from + 1e-9); cell < to - 1e-9; cell++) {
      const start = Math.max(from, cell) - cell;
      const width = Math.min(to, cell + 1) - cell - start;
      body += `<rect x="${n(left + (cell % COLS + start) * CELL)}" y="${top + Math.floor(cell / COLS) * CELL}" width="${n(width * CELL)}" height="${CELL}" fill="${part.fill}"/>`;
    }
    from = to;
  }
  for (let cell = 0; cell < cells; cell++) body += `<rect x="${left + cell % COLS * CELL}" y="${top + Math.floor(cell / COLS) * CELL}" width="${CELL}" height="${CELL}" fill="none" stroke="#fffdf7" stroke-width="2"/>`;
  const legendTop = top + rows * CELL + 20;
  const legend = parts.map((part, index) => {
    const [x, y] = [left + index % 2 * 150, legendTop + Math.floor(index / 2) * 22];
    return `<rect x="${x}" y="${y - 11}" width="13" height="13" fill="${part.fill}"/><text x="${x + 19}" y="${y}">${part.label} ${round(part.size)} 坪</text>`;
  }).join('');
  const height = legendTop + Math.ceil(parts.length / 2) * 22;
  return `<svg viewBox="0 0 320 ${height + 14}" role="img" aria-label="方格圖，一格 ${perCell} 坪：${parts.map((part) => `${part.label} ${round(part.size)} 坪`).join('、')}" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="13" font-weight="600" fill="#16483f">`
    + `<rect width="320" height="${height + 14}" fill="#fbf8ef"/>${body}${legend}<text x="${left}" y="${height + 6}" font-size="12">一格＝${perCell} 坪</text></svg>`;
}
