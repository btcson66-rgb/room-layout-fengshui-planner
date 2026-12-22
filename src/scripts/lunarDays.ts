/**
 * 2027 丁未年的選日與大掃除排程。
 *
 * 純計算，無 DOM。日期一律用 YYYY-MM-DD 字串與 UTC 運算，避免時區讓日子前後差一天。
 * 宜忌只做篩選與標示，不判斷吉凶。
 */

export interface LunarDay {
  /** 國曆 YYYY-MM-DD */
  d: string;
  /** 農曆月、日（數字）、日（中文） */
  m: string;
  n: number;
  l: string;
  /** 日干支、建除十二神、當日沖的生肖 */
  g: string;
  o: string;
  c: string;
  /** 宜、忌的居家項目代碼 */
  y: string;
  j: string;
  /** 節氣 */
  t?: string;
}

export const ACTIONS = [
  { code: 'R', label: '入宅（入厝）' },
  { code: 'Y', label: '搬家（移徙）' },
  { code: 'B', label: '安床' },
  { code: 'K', label: '開工、開市' },
  { code: 'X', label: '修造（裝修）' },
  { code: 'D', label: '動土' },
] as const;
export type ActionCode = (typeof ACTIONS)[number]['code'];
export const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'] as const;

/** 平日放假的日子：行政院核定 116 年辦公日曆表（含補假）。週六、週日另外判斷。 */
const WEEKDAY_HOLIDAYS: Readonly<Record<string, string>> = {
  '2027-01-01': '元旦', '2027-02-04': '春節連假', '2027-02-05': '除夕', '2027-02-08': '春節連假',
  '2027-02-09': '春節連假', '2027-02-10': '春節連假', '2027-03-01': '228 補假', '2027-04-05': '清明節',
  '2027-04-06': '兒童節補假', '2027-04-30': '勞動節補假', '2027-06-09': '端午節', '2027-09-15': '中秋節',
  '2027-09-28': '教師節', '2027-10-11': '國慶日補假', '2027-10-25': '光復節', '2027-12-24': '行憲紀念日補假',
  '2027-12-31': '元旦補假',
};
export const LICHUN_2027 = '2027-02-04';
const DAY = 86_400_000;

const toTime = (date: string) => Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)));
export const addDays = (date: string, count: number) => new Date(toTime(date) + count * DAY).toISOString().slice(0, 10);
export const weekdayIndex = (date: string) => new Date(toTime(date)).getUTCDay();
export const weekdayName = (date: string) => '日一二三四五六'[weekdayIndex(date)];
export const holidayName = (date: string): string | undefined => WEEKDAY_HOLIDAYS[date];
export const isDayOff = (date: string) => weekdayIndex(date) % 6 === 0 || Boolean(holidayName(date));
export const shortDate = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
export const longDate = (date: string) => `${date.slice(0, 4) === '2027' ? '' : `${date.slice(0, 4)} 年 `}${Number(date.slice(5, 7))} 月 ${Number(date.slice(8, 10))} 日（${weekdayName(date)}）`;
export const lunarDate = (day: LunarDay) => `${day.m}${day.l}`;
/** 使用者當地的今天；不用 toISOString，免得台灣早上八點前變成昨天。 */
export const localToday = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/** 歲破日：日支沖太歲。立春前仍是丙午年（子日），立春後是丁未年（丑日）。 */
export const isYearBreaker = (day: LunarDay) => day.g[1] === (day.d < LICHUN_2027 ? '子' : '丑');
export const isGhostMonth = (day: LunarDay) => day.m === '七月';

export interface PickOptions {
  action: ActionCode;
  from?: string;
  /** 1–12；空值代表全部月份 */
  month?: number;
  dayOffOnly?: boolean;
  avoidZodiacs?: readonly string[];
  alsoBed?: boolean;
  skipGhostMonth?: boolean;
  skipYearBreaker?: boolean;
}

export function pickDays(days: readonly LunarDay[], options: PickOptions): LunarDay[] {
  return days.filter((day) => day.y.includes(options.action)
    && (!options.from || day.d >= options.from)
    && (!options.month || Number(day.d.slice(5, 7)) === options.month)
    && (!options.dayOffOnly || isDayOff(day.d))
    && !options.avoidZodiacs?.includes(day.c)
    && (!options.alsoBed || day.y.includes('B'))
    && !(options.skipGhostMonth && isGhostMonth(day))
    && !(options.skipYearBreaker && isYearBreaker(day)));
}

export interface PlanStep { date: string; title: string; text: string }

const MOVING_STEPS: readonly [number, string, string][] = [
  [-30, '量路線、約搬家公司', '量新家大門、電梯門和轉角。長沙發、床墊與衣櫃先確認搬得進去，再下訂車輛。'],
  [-21, '決定哪些不搬', '把搬不進或放不下的大件列出來，向清潔隊預約清運，或安排轉送。'],
  [-14, '畫新家家具位置', '先放床、衣櫃和書桌，確認門片與走道，再開始打包少用的物品。'],
  [-7, '確認社區規定', '問管理室能搬運的時段、電梯保護與停車位置，同時確認水電、瓦斯和網路。'],
  [-1, '冰箱清空、隨身物分開', '冰箱依說明書斷電除霜。證件、藥品、充電器和床單裝成一袋，不上貨車。'],
  [0, '先定床，再搬箱子', '床與衣櫃先就位，箱子靠牆疊，留一條能走到廁所和大門的路。'],
  [1, '檢查門片與走道', '每扇門和抽屜開到底一次，卡到就趁家人還有空先移家具。'],
];

export const movingPlan = (moveDate: string): PlanStep[] => MOVING_STEPS.map(([offset, title, text]) => ({ date: addDays(moveDate, offset), title, text }));

export interface CleaningTask {
  id: string;
  name: string;
  minutes: number;
  text: string;
  /** 最早可開始的日子，例如送神後才清神桌。 */
  notBefore?: string;
  /** 要等這項做完才開始，例如玄關等神桌。 */
  after?: string;
}
export interface CleaningSlot { taskId: string; name: string; minutes: number; text: string; part?: string }
export interface CleaningDay { date: string; capacity: number; used: number; slots: CleaningSlot[] }
export interface CleaningPlan { days: CleaningDay[]; leftover: { name: string; minutes: number; tooEarly: boolean }[]; totalMinutes: number }

/** 少於這個時間就不拆出來，免得為了 10 分鐘把工具拿出來一次。 */
const MIN_SLICE = 30;

/** 依清單順序填入每天可用時間；放不下的工作拆到下一天。 */
export function planCleaning(tasks: readonly CleaningTask[], options: { start: string; end: string; weekdayMinutes: number; dayOffMinutes: number }): CleaningPlan {
  const queue = tasks.filter((task) => task.minutes > 0).map((task) => ({ ...task, left: task.minutes, part: 0 }));
  const days: CleaningDay[] = [];
  // 期限內根本不能開始的工作，不要拖住排在它後面的。
  const tooEarly = (task: CleaningTask) => Boolean(task.notBefore && task.notBefore > options.end);
  const waiting = (task: CleaningTask) => queue.some((other) => other.id === task.after && other.left > 0 && !tooEarly(other));
  for (let date = options.start; date <= options.end; date = addDays(date, 1)) {
    const capacity = isDayOff(date) ? options.dayOffMinutes : options.weekdayMinutes;
    const day: CleaningDay = { date, capacity, used: 0, slots: [] };
    for (const task of queue) {
      const room = capacity - day.used;
      if (room <= 0) break;
      if (task.left === 0 || (task.notBefore && date < task.notBefore) || waiting(task)) continue;
      const slice = Math.min(task.left, room);
      const rest = task.left - slice;
      if (slice < task.left && slice < MIN_SLICE) continue;
      // 別留下不到半小時的尾巴給另一天。
      const minutes = rest > 0 && rest < MIN_SLICE && slice - (MIN_SLICE - rest) >= MIN_SLICE ? slice - (MIN_SLICE - rest) : slice;
      task.left -= minutes;
      task.part += 1;
      day.used += minutes;
      day.slots.push({ taskId: task.id, name: task.name, minutes, text: task.text, ...(task.left > 0 || task.part > 1 ? { part: `第 ${task.part} 次` } : {}) });
    }
    if (day.slots.length) days.push(day);
  }
  return {
    days,
    leftover: queue.filter((task) => task.left > 0).map((task) => ({ name: task.name, minutes: task.left, tooEarly: tooEarly(task) })),
    totalMinutes: queue.reduce((sum, task) => sum + task.minutes, 0),
  };
}

export const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} 小時` : '', rest || !hours ? `${rest} 分鐘` : ''].filter(Boolean).join(' ');
};

const escapeIcs = (text: string) => text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545：每行最多 75 位元組，超過要折行；不能切在中文字中間。 */
function foldIcs(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 73) {
      lines.push(current);
      current = ' ';
      size = 1;
    }
    current += char;
    size += bytes;
  }
  return [...lines, current].join('\r\n');
}

/** 全天行程；DTEND 依規格是隔天。 */
export function toIcs(steps: readonly PlanStep[], stamp: string, kind: 'move' | 'clean'): string {
  const compact = (date: string) => date.replaceAll('-', '');
  return `${[
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RoomFeng//Lunar Planner//ZH', 'CALSCALE:GREGORIAN',
    ...steps.flatMap((step, index) => [
      'BEGIN:VEVENT', `UID:${kind}-${compact(step.date)}-${index}@roomfeng.win`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(step.date)}`, `DTEND;VALUE=DATE:${compact(addDays(step.date, 1))}`,
      `SUMMARY:${escapeIcs(step.title)}`, `DESCRIPTION:${escapeIcs(step.text)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].map(foldIcs).join('\r\n')}\r\n`;
}

export function downloadIcs(steps: readonly PlanStep[], filename: string, kind: 'move' | 'clean') {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const url = URL.createObjectURL(new Blob([toIcs(steps, stamp, kind)], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
