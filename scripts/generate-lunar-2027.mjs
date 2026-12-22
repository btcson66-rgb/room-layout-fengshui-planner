/**
 * 產生 src/data/lunar2027.json：2027 年全年 365 天。
 *
 * 用法：node scripts/generate-lunar-2027.mjs
 *
 * 不用瀏覽器或 Node 內建的農曆：2027 年 2 月的朔是 2/6 23:56（UTC+8），
 * 離午夜只差約 4 分鐘，ICU 會算成 2/7，整個正月都會差一天。
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import lunar from 'lunar-javascript';

const DAY = 86_400_000;
const MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const ZODIAC = { 鼠: '鼠', 牛: '牛', 虎: '虎', 兔: '兔', 龙: '龍', 蛇: '蛇', 马: '馬', 羊: '羊', 猴: '猴', 鸡: '雞', 狗: '狗', 猪: '豬' };
const OFFICER = { 满: '滿', 执: '執', 开: '開', 闭: '閉' };
const TERMS = {
  立春: '立春', 雨水: '雨水', 惊蛰: '驚蟄', 春分: '春分', 清明: '清明', 谷雨: '穀雨', 立夏: '立夏', 小满: '小滿',
  芒种: '芒種', 夏至: '夏至', 小暑: '小暑', 大暑: '大暑', 立秋: '立秋', 处暑: '處暑', 白露: '白露', 秋分: '秋分',
  寒露: '寒露', 霜降: '霜降', 立冬: '立冬', 小雪: '小雪', 大雪: '大雪', 冬至: '冬至', 小寒: '小寒', 大寒: '大寒',
};
/** 只留跟居家有關的項目，代碼給前端篩選用。 */
export const ACTIONS = { 入宅: 'R', 移徙: 'Y', 安床: 'B', 开市: 'K', 动土: 'D', 修造: 'X', 扫舍: 'S', 祭祀: 'J' };

const codes = (list) => list.map((item) => ACTIONS[item]).filter(Boolean).sort().join('');

export function buildDays() {
  const days = [];
  for (let time = Date.UTC(2027, 0, 1); time <= Date.UTC(2027, 11, 31); time += DAY) {
    const date = new Date(time);
    const day = lunar.Solar.fromYmd(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()).getLunar();
    const officer = day.getZhiXing();
    const term = day.getJieQi();
    if (term && !TERMS[term]) throw new Error(`未知節氣 ${term}`);
    days.push({
      d: date.toISOString().slice(0, 10),
      m: MONTHS[Math.abs(day.getMonth()) - 1],
      n: day.getDay(),
      l: day.getDayInChinese(),
      g: day.getDayInGanZhi(),
      o: OFFICER[officer] ?? officer,
      c: ZODIAC[day.getDayChongShengXiao()],
      y: codes(day.getDayYi()),
      j: codes(day.getDayJi()),
      ...(term ? { t: TERMS[term] } : {}),
    });
  }
  return days;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const days = buildDays();
  writeFileSync(new URL('../src/data/lunar2027.json', import.meta.url), `[\n${days.map((day) => JSON.stringify(day)).join(',\n')}\n]\n`);
  console.log(`lunar2027.json：${days.length} 天`);
}
