/**
 * 除濕機坪數計算：坪數 → 每天要除幾公升 → 買幾公升的機器、一天開幾小時、多少電費。
 *
 * 純計算，無 DOM。公式是經濟部標準檢驗局〈除濕機選購達人〉的「坪數 × 3.3 × 0.24」。
 * 額定除濕能力以 27°C、相對濕度 60% 為準；廣告上的 30°C、80% 數字先乘 0.6 再比。
 */

export const LITRES_PER_PING = 3.3 * 0.24;
/** 香港消費者委員會第 580 期同機兩種條件的標示，多落在 0.56 到 0.61。 */
export const HUMID_LABEL_FACTOR = 0.6;
/** 4 公斤乾衣、脫水後約留一半的水。 */
export const LAUNDRY_LITRES = 2;
/** 市面常見的額定除濕能力（公升／日，27°C、60%）。 */
export const SIZES = [6, 8, 10, 12, 14, 16, 18, 20, 25, 30] as const;

export interface DehumidifierInput {
  ping: number;
  /** 常開窗、一樓、地下室：往上抓一級。 */
  damp: boolean;
  laundry: boolean;
  /** 看中或家裡已有的機器。 */
  rated: number;
  label: 'standard' | 'humid';
  /** 能源因數值，公升／度。 */
  factor: number;
  tank: number;
  /** 每度電價，元。 */
  tariff: number;
}

export interface DehumidifierResult {
  /** 每天要除的水，公升。 */
  need: number;
  /** 建議的額定除濕能力；null 代表一台不夠。 */
  size: number | null;
  /** 換算成 27°C、60% 的除濕能力。 */
  capacity: number;
  coversPing: number;
  hours: number;
  /** 每天用電，度。 */
  energy: number;
  monthlyCost: number;
  tankHours: number;
}

export const DEHUMIDIFIER_DEFAULT: DehumidifierInput = {
  ping: 8, damp: false, laundry: false, rated: 12, label: 'standard', factor: 2.4, tank: 3, tariff: 3,
};

export function validateDehumidifier(input: DehumidifierInput): string {
  const { ping, rated, factor, tank, tariff } = input;
  if (![ping, rated, factor, tank, tariff].every(Number.isFinite)) return '每一格都要填數字。';
  if (ping < 1 || ping > 100) return '坪數請填 1 到 100。';
  if (rated < 1 || rated > 100) return '除濕能力請填每天 1 到 100 公升。';
  if (factor < 0.5 || factor > 6) return '能源因數值通常在 1 到 4 之間，請看機身或型錄。';
  if (tank < 0.5 || tank > 20) return '水箱請填 0.5 到 20 公升。';
  if (tariff < 0 || tariff > 20) return '每度電價請填 0 到 20 元。';
  return '';
}

export function sizeFor(need: number, stepUp: boolean): number | null {
  const index = SIZES.findIndex((size) => size >= need - 0.05);
  return index < 0 ? null : SIZES[index + (stepUp ? 1 : 0)] ?? null;
}

export function analyzeDehumidifier(input: DehumidifierInput): DehumidifierResult {
  const need = input.ping * LITRES_PER_PING + (input.laundry ? LAUNDRY_LITRES : 0);
  const capacity = input.rated * (input.label === 'humid' ? HUMID_LABEL_FACTOR : 1);
  const energy = need / input.factor;
  return {
    need, capacity, energy,
    size: sizeFor(need, input.damp),
    coversPing: capacity / LITRES_PER_PING,
    hours: need / capacity * 24,
    monthlyCost: energy * input.tariff * 30,
    tankHours: input.tank / (capacity / 24),
  };
}

const round = (value: number, digits = 1) => Number(value.toFixed(digits));

export function describeDehumidifier(input: DehumidifierInput, result: DehumidifierResult): Array<{ title: string; text: string }> {
  const { need, size, capacity, coversPing, hours, energy, monthlyCost, tankHours } = result;
  const extras = [input.laundry ? `晾衣加 ${LAUNDRY_LITRES} 公升` : '', input.damp ? '潮濕環境再往上抓一級' : ''].filter(Boolean);
  const lines = [
    { title: '每天要除', text: `${input.ping} × 3.3 × 0.24${input.laundry ? ` ＋ ${LAUNDRY_LITRES}` : ''} ＝ ${round(need)} 公升。` },
    {
      title: '建議買',
      text: size ? `額定 ${size} 公升以上的機器${extras.length ? `（${extras.join('、')}）` : ''}。看 27°C、60% 的標示。`
        : `需要的量超過家用常見的 ${SIZES.at(-1)} 公升，改成兩個空間各放一台。`,
    },
    {
      title: '你填的機器',
      text: `${input.label === 'humid' ? `30°C、80% 標 ${input.rated} 公升，換成 27°C、60% 約 ${round(capacity)} 公升，` : `${input.rated} 公升，`}一般環境大約夠用 ${round(coversPing)} 坪。${hours > 24 ? '在你的空間整天開也不夠。' : `在你的空間一天約開 ${round(hours)} 小時。`}`,
    },
  ];
  if (hours <= 24) {
    lines.push({ title: '用電', text: `一天約 ${round(energy)} 度，30 天約 ${Math.round(monthlyCost).toLocaleString('zh-TW')} 元（每度 ${input.tariff} 元）。` });
    lines.push({ title: '水箱', text: `${input.tank} 公升的水箱連續開 ${round(tankHours)} 小時會滿${tankHours < hours ? '，每天要倒不只一次，可以考慮接排水管。' : '，一天倒一次就夠。'}` });
  }
  return lines;
}

/** 刻度圖：每天需要的公升數、建議級距與填入的機器。輸出只有固定字串與數字。 */
export function renderDehumidifierSvg(input: DehumidifierInput, result: DehumidifierResult): string {
  const n = (value: number) => Math.round(value * 10) / 10;
  const { need, size, capacity } = result;
  const max = Math.max(20, Math.ceil(Math.max(need, size ?? 0, capacity) * 1.1 / 10) * 10);
  const [left, right] = [16, 304];
  const x = (litres: number) => n(left + (right - left) * litres / max);
  const enough = capacity >= need;
  const step = max > 60 ? 20 : max > 30 ? 10 : 5;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => index * step)
    .map((value) => `<path d="M${x(value)} 172v6" stroke="#24463b"/><text x="${x(value)}" y="192" font-size="11" text-anchor="middle">${value}</text>`).join('');
  const bar = (y: number, litres: number, fill: string, label: string) =>
    `<text x="${left}" y="${y - 6}" stroke="#fbf8ef" stroke-width="5" paint-order="stroke">${label}</text><rect x="${left}" y="${y}" width="${n(x(litres) - left)}" height="22" rx="3" fill="${fill}"/>`;
  return `<svg viewBox="0 0 320 214" role="img" aria-label="每天要除 ${round(need)} 公升，${size ? `建議 ${size} 公升以上` : '一台不夠'}；你填的機器約 ${round(capacity)} 公升" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="13" font-weight="600" fill="#16483f">`
    + '<rect width="320" height="214" fill="#fbf8ef"/>'
    + `<path d="M${x(need)} 48V172" stroke="#24608a" stroke-width="1.5" stroke-dasharray="4 3"/>`
    + bar(26, need, '#7fb3d5', `每天要除 ${round(need)} 公升`)
    + (size ? bar(78, size, '#58a07e', `建議買 ${size} 公升以上`) : '<text x="16" y="92">家用機一台不夠，分兩台</text>')
    + bar(130, capacity, enough ? '#c9d8b6' : '#eba48a', `你填的機器 ${round(capacity)} 公升${enough ? '' : '（不夠）'}`)
    + `<path d="M${left} 172H${right}" stroke="#24463b" stroke-width="1.5"/>${ticks}`
    + '<text x="304" y="208" font-size="11" text-anchor="end">公升／天（27°C、60%）</text></svg>';
}
