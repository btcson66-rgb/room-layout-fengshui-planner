/**
 * 文公尺查詢：長度 → 魯班尺（上排）與丁蘭尺（下排）的大字、小字、紅黑，以及附近的紅字範圍。
 *
 * 純計算，無 DOM。大字順序與小字依「臺灣宗教與民俗文化平臺」和中研院民族所館藏的記錄。
 * 一輪的長度取台灣捲尺常見的 42.9 公分（一尺四寸一分半）與 38.8 公分（一尺二寸八分）。
 */

export type RulerId = 'luban' | 'dinglan';
export type Unit = 'cm' | 'cun' | 'inch';
/** 門窗家具只看上排、牌位只看下排、神桌兩排都要紅字。 */
export type Use = 'home' | 'tablet' | 'altar';

export interface RulerCell { big: string; red: boolean; small: readonly string[] }
export interface Ruler { id: RulerId; name: string; row: string; cycle: number; otherCycle: number; cells: readonly RulerCell[] }

const cells = (reds: string, rows: Record<string, string>): RulerCell[] =>
  Object.entries(rows).map(([big, small]) => ({ big, red: reds.includes(big), small: small.split(' ') }));

export const RULERS: Record<RulerId, Ruler> = {
  luban: {
    id: 'luban', name: '魯班尺', row: '上排', cycle: 42.9, otherCycle: 42.7,
    cells: cells('財義官本', {
      財: '財德 寶庫 六合 迎福', 病: '退財 公事 牢執 孤寡', 離: '長庫 劫財 官鬼 失脫', 義: '添丁 益利 貴子 大吉',
      官: '順科 橫財 進益 富貴', 劫: '死別 退口 離鄉 財失', 害: '災至 死絕 病臨 口舌', 本: '財至 登科 進寶 興旺',
    }),
  },
  dinglan: {
    id: 'dinglan', name: '丁蘭尺', row: '下排', cycle: 38.8, otherCycle: 39,
    cells: cells('丁旺義官興財', {
      丁: '福星 及第 財旺 登科', 害: '口舌 病臨 死絕 災至', 旺: '天德 喜事 進寶 納福', 苦: '失脫 官鬼 劫財 無嗣', 義: '大吉 財旺 益利 天庫',
      官: '富貴 進寶 橫財 順科', 死: '離鄉 死別 退丁 失財', 興: '登科 貴子 添丁 興旺', 失: '孤寡 牢執 公事 退財', 財: '迎福 六合 進寶 財德',
    }),
  },
};

/** 1 台尺 ＝ 10/33 公尺，1 台寸是它的十分之一。 */
export const CM_PER: Record<Unit, number> = { cm: 1, cun: 100 / 33, inch: 2.54 };
export const UNIT_NAMES: Record<Unit, string> = { cm: '公分', cun: '台寸', inch: '英吋' };
export const toCm = (value: number, unit: Unit): number => value * CM_PER[unit];
/** 離大字界線 2 公釐以內就提醒。 */
export const CLOSE_CM = 0.2;
export const MAX_CM = 600;
const EPSILON = 1e-7;

export interface Reading { ruler: Ruler; big: string; small: string; red: boolean }

/** 剛好壓在界線上的長度算下一格，跟捲尺由左往右讀一樣。 */
export function readRuler(ruler: Ruler, cm: number, cycle = ruler.cycle): Reading {
  const count = ruler.cells.length;
  const slot = Math.floor(cm * count * 4 / cycle + EPSILON);
  const cell = ruler.cells[Math.floor(slot / 4) % count];
  return { ruler, big: cell.big, small: cell.small[slot % 4], red: cell.red };
}

/** 最近的大字界線：離多遠（公分），界線另一邊是哪個字。 */
export function nearestEdge(ruler: Ruler, cm: number): { gap: number; other: RulerCell } {
  const count = ruler.cells.length;
  const step = ruler.cycle / count;
  const edge = Math.max(1, Math.round(cm / step));
  const gap = cm - edge * step;
  return { gap: Math.abs(gap), other: ruler.cells[(gap >= -EPSILON ? edge - 1 : edge) % count] };
}

interface Span { start: number; end: number; bigs: string }
/** low、high 往內取到 0.1 公分，所以印出來的兩個端點都還是紅字。 */
export interface RedRange extends Span { low: number; high: number }

function redSpans(ruler: Ruler, to: number, cycle = ruler.cycle): Span[] {
  const step = cycle / ruler.cells.length;
  const spans: Span[] = [];
  for (let index = 0; index * step <= to; index += 1) {
    const cell = ruler.cells[index % ruler.cells.length];
    if (!cell.red) continue;
    const last = spans.at(-1);
    if (last && Math.abs(last.end - index * step) < EPSILON) { last.end = (index + 1) * step; last.bigs += cell.big; }
    else spans.push({ start: index * step, end: (index + 1) * step, bigs: cell.big });
  }
  return spans;
}

const overlap = (a: Span[], b: Span[]): Span[] => a.flatMap((one) => b
  .map((two) => ({ start: Math.max(one.start, two.start), end: Math.min(one.end, two.end), bigs: '' }))
  .filter((span) => span.end - span.start > EPSILON));

const toRange = (span: Span): RedRange => ({
  ...span, low: Math.ceil(span.start * 10 - 1e-6) / 10, high: (Math.ceil(span.end * 10 - 1e-6) - 1) / 10,
});

const rulersFor = (use: Use): Ruler[] => use === 'home' ? [RULERS.luban] : use === 'tablet' ? [RULERS.dinglan] : [RULERS.luban, RULERS.dinglan];

/** 從 0 到 to 公分，所有用得上的紅字範圍，由小到大。窄到放不下 0.1 公分的不列。 */
export function redRanges(use: Use, to: number): RedRange[] {
  return rulersFor(use).map((ruler) => redSpans(ruler, to)).reduce(overlap).map(toRange).filter((range) => range.low <= range.high && range.low <= to);
}

/** 換另一種常見的一輪長度也還是紅字，而且離界線 2 公釐以上的部分。 */
export function steadyRange(use: Use, range: RedRange): RedRange | undefined {
  const inner = (spans: Span[]) => spans.map((span) => ({ ...span, start: span.start && span.start + CLOSE_CM, end: span.end - CLOSE_CM })).filter((span) => span.end > span.start);
  return rulersFor(use)
    .flatMap((ruler) => [ruler.cycle, ruler.otherCycle].map((cycle) => inner(redSpans(ruler, range.end + 1, cycle))))
    .reduce(overlap, [range]).map(toRange).filter((item) => item.low <= item.high)
    .sort((a, b) => (b.high - b.low) - (a.high - a.low))[0];
}

export interface RulerInput { length: number; unit: Unit; use: Use; /** 最大能做到多少，單位同 unit；沒有限制是 NaN。 */ max: number }
export interface RulerResult {
  cm: number;
  readings: Reading[];
  /** 這個長度本身在紅字裡時，它所在的那一段。 */
  current?: RedRange;
  below?: RedRange;
  above?: RedRange;
  maxCm?: number;
  /** 有填上限時，放得下的紅字，由大到小。 */
  usable?: RedRange[];
  steady?: RedRange;
}

export const RULER_DEFAULT: RulerInput = { length: 90, unit: 'cm', use: 'home', max: Number.NaN };

export function validateRuler(input: RulerInput): string {
  const inside = (value: number) => { const cm = toCm(value, input.unit); return cm >= 1 && cm <= MAX_CM; };
  if (!Number.isFinite(input.length)) return '請填一個長度。';
  if (!inside(input.length)) return `長度換成公分後，要在 1 到 ${MAX_CM} 之間。`;
  if (!Number.isNaN(input.max) && !inside(input.max)) return `最大尺寸換成公分後，要在 1 到 ${MAX_CM} 之間；沒有限制就留空白。`;
  return '';
}

export function analyzeRuler(input: RulerInput): RulerResult {
  const { use } = input;
  const cm = toCm(input.length, input.unit);
  const maxCm = Number.isNaN(input.max) ? undefined : toCm(input.max, input.unit);
  const ranges = redRanges(use, cm + 100);
  const current = ranges.find((range) => range.start <= cm + EPSILON && cm + EPSILON < range.end);
  const below = ranges.filter((range) => range.end <= cm + EPSILON).at(-1);
  const above = ranges.find((range) => range.start > cm + EPSILON);
  const usable = maxCm === undefined ? undefined : redRanges(use, maxCm)
    .map((range) => ({ ...range, end: Math.min(range.end, maxCm + 1e-5), high: Math.min(range.high, Math.floor(maxCm * 10 + 1e-6) / 10) }))
    .filter((range) => range.low <= range.high).reverse();
  const nearer = below && above ? (cm - below.high <= above.low - cm ? below : above) : below ?? above;
  const target = usable ? usable[0] : current ?? nearer;
  return {
    cm, maxCm, usable, current, below, above, steady: target && steadyRange(use, target),
    readings: [RULERS.luban, RULERS.dinglan].map((ruler) => readRuler(ruler, cm)),
  };
}

const tidy = (value: number, digits = 2) => Number(value.toFixed(digits));
const colour = (red: boolean) => red ? '紅字' : '黑字';
export const rangeText = (range: RedRange): string => `${range.low ? range.low.toFixed(1) : 0} 到 ${range.high.toFixed(1)}`;
const withBigs = (range: RedRange) => `${rangeText(range)} 公分${range.bigs ? `（${[...range.bigs].join('、')}）` : ''}`;

export const describeUnits = (cm: number): string =>
  (['cm', 'cun', 'inch'] as const).map((unit) => `${tidy(cm / CM_PER[unit])} ${UNIT_NAMES[unit]}`).join(' ＝ ');

/** 兩排各自要提醒的事：太靠近界線、換一種一輪長度就變字。沒有就不列。 */
export function describeCautions(result: RulerResult): Array<{ title: string; text: string }> {
  return result.readings.flatMap(({ ruler, big, small, red }) => {
    const notes: string[] = [];
    const { gap, other } = nearestEdge(ruler, result.cm);
    if (gap <= CLOSE_CM + EPSILON) {
      const far = tidy(gap * 10, 1);
      notes.push(`${far ? `離「${other.big}」的界線只有 ${far} 公釐` : `剛好壓在「${other.big}」的界線上`}，${other.red === red ? `兩邊都是${colour(red)}` : `量的時候差一點就會變成${colour(other.red)}`}。`);
    }
    const alternative = readRuler(ruler, result.cm, ruler.otherCycle);
    if (alternative.big !== big) notes.push(`用一輪 ${ruler.otherCycle} 公分的尺量，會落在「${alternative.big}」，${alternative.red === red ? '一樣是' : '變成'}${colour(alternative.red)}。`);
    else if (alternative.small !== small) notes.push(`用一輪 ${ruler.otherCycle} 公分的尺量，大字一樣，小字是「${alternative.small}」。`);
    return notes.length ? [{ title: `${ruler.name}（${ruler.row}）`, text: notes.join('') }] : [];
  });
}

export function describeRanges(input: RulerInput, result: RulerResult): Array<{ title: string; text: string }> {
  const { cm, maxCm, current, below, above, usable, steady } = result;
  const lines: Array<{ title: string; text: string }> = [];
  const fits = (range: RedRange) => maxCm === undefined || range.low <= maxCm + EPSILON;
  if (usable) {
    const shown = usable.slice(0, 6).map(rangeText);
    lines.push({
      title: `${tidy(maxCm!)} 公分以內放得下的紅字`,
      text: shown.length ? `由大到小是 ${shown.join('、')} 公分${usable.length > shown.length ? '，再小的請看下面的表' : ''}。` : '沒有，這個空間太小。',
    });
  }
  if (current) lines.push({ title: '現在這段紅字', text: `${withBigs(current)}。` });
  const move = (edge: number) => current ? '' : `，差 ${tidy(Math.abs(cm - edge))} 公分`;
  if (below) lines.push({ title: '往下最近的紅字', text: `${withBigs(below)}${move(below.high)}。` });
  if (above) lines.push({ title: '往上最近的紅字', text: fits(above) ? `${withBigs(above)}${move(above.low)}。` : `從 ${above.low.toFixed(1)} 公分開始，超過你能放的 ${tidy(maxCm!)} 公分。` });
  if (steady) {
    const others = rulersFor(input.use).map((ruler) => `${ruler.otherCycle} 公分`).join('、');
    lines.push({ title: '想保險一點', text: `取 ${rangeText(steady)} 公分。這一段離界線都有 2 公釐以上，用一輪 ${others}的尺量也是紅字。` });
  }
  return lines;
}

/** 捲尺圖：1 公分畫幾個單位。 */
export const TAPE_SCALE = 24;
const WIDTH = 340;
const REACH = WIDTH / 2 / TAPE_SCALE;
const [RED, PALE, AMBER] = ['#b3261e', '#ebe6d6', '#ffd98a'];

/** 以輸入值為中心的一段捲尺。reach 是左右各畫幾公分，滑動時要多畫一些。輸出只有固定字串與數字。 */
export function renderTapeSvg(result: RulerResult, reach = REACH): string {
  const { cm, readings } = result;
  const n = (value: number) => Math.round(value * 10) / 10;
  const x = (value: number) => n(WIDTH / 2 + (value - cm) * TAPE_SCALE);
  const [from, to] = [Math.max(0, cm - reach), cm + reach];
  const [left, right] = [x(from), x(to)];

  const ticks: string[] = [];
  let numbers = '';
  for (let mm = Math.ceil(from * 10); mm <= to * 10; mm += 1) {
    ticks.push(`M${x(mm / 10)} 38v${mm % 10 === 0 ? 14 : mm % 5 === 0 ? 10 : 6}`);
    if (mm % 20 !== 0 || mm === 0) continue;
    const half = String(mm / 10).length * 4.2;
    const at = x(mm / 10);
    if (at - half > 0 && at + half < WIDTH || Math.abs(at - WIDTH / 2) > WIDTH / 2 + half) numbers += `<text x="${at}" y="65">${mm / 10}</text>`;
  }

  let fills = '';
  let words = '';
  let marks = '';
  readings.forEach(({ ruler }, index) => {
    const top = index === 0 ? 90 : 180;
    const step = ruler.cycle / ruler.cells.length;
    const now = Math.floor(cm * 4 / step + EPSILON);
    for (let big = Math.floor(from / step); big * step < to; big += 1) {
      const cell = ruler.cells[big % ruler.cells.length];
      const paper = cell.red ? '#fbe7e3' : '#fffdf6';
      const [a, b] = [Math.max(left, x(big * step)), Math.min(right, x((big + 1) * step))];
      fills += `<rect x="${a}" y="${top}" width="${n(b - a)}" height="30" fill="${cell.red ? RED : PALE}"/><rect x="${a}" y="${top + 30}" width="${n(b - a)}" height="40" fill="${paper}"/>`;
      marks += `M${x(big * step)} ${top}v70`;
      // 大字放在看得見的那一段中間；露出太少就不寫。
      const visible = b > 0 && a < WIDTH ? [Math.max(a, 0), Math.min(b, WIDTH)] : [a, b];
      if (visible[1] - visible[0] >= 30) words += `<text x="${n((visible[0] + visible[1]) / 2)}" y="${top + 23}" font-size="22" fill="${cell.red ? '#fff' : '#222'}" stroke="${cell.red ? RED : PALE}">${cell.big}</text>`;
      cell.small.forEach((pair, position) => {
        const slot = big * 4 + position;
        const middle = x((slot + 0.5) * step / 4);
        marks += `M${x(slot * step / 4)} ${top + 30}v40`;
        if (slot === now) fills += `<rect x="${n(middle - step * TAPE_SCALE / 8)}" y="${top + 30}" width="${n(step * TAPE_SCALE / 4)}" height="40" fill="${AMBER}"/>`;
        const cut = Math.min(Math.abs(middle), Math.abs(middle - WIDTH)) < 8;
        if (middle > left && middle < right && !cut) words += `<text x="${middle}" y="${top + 46}" fill="${cell.red ? '#9b1c14' : '#222'}" stroke="${slot === now ? AMBER : paper}">${pair[0]}<tspan x="${middle}" dy="17">${pair[1]}</tspan></text>`;
      });
    }
  });

  const label = `${tidy(cm)} 公分`;
  const pill = 24 + label.length * 9;
  const spoken = readings.map(({ ruler, big, small, red }) => `${ruler.name}「${big}」${small}，${colour(red)}`).join('；');
  const bands = readings.map(({ ruler }, index) => `<rect y="${index === 0 ? 70 : 160}" width="${WIDTH}" height="20" fill="#24463b"/><text x="8" y="${index === 0 ? 85 : 175}" fill="#fff" text-anchor="start">${ruler.row}　${ruler.name}</text>`).join('');
  return `<svg viewBox="0 0 ${WIDTH} 252" role="img" aria-label="捲尺停在 ${label}：${spoken}" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#222">`
    + `<g data-slide><rect x="${left}" y="38" width="${n(right - left)}" height="212" fill="#fffdf6"/><path d="${ticks.join('')}" stroke="#24463b"/>${numbers}${fills}<path d="${marks}" stroke="#8a8371" stroke-width=".8"/></g>`
    + `${bands}<path d="M170 70V250" stroke="#e08a1e" stroke-width="2"/>`
    // 字的描邊用格子底色，指針經過時字還是看得清楚。
    + `<g data-slide stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</g>`
    + `<path d="M0 38H${WIDTH}M0 250H${WIDTH}" stroke="#24463b" stroke-width="1.5"/><rect x="${n(170 - pill / 2)}" y="1" width="${pill}" height="27" rx="13.5" fill="#16483f"/><path d="M162 27h16l-8 12z" fill="#16483f"/><text x="170" y="20" font-size="16" fill="#fff">${label}</text></svg>`;
}
