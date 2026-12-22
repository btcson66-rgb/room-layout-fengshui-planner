/** 產生 2027 過年日期表與入厝假日圖。用法：node --experimental-strip-types scripts/draw-lunar-2027-images.mjs */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { isDayOff, pickDays, shortDate, weekdayName } from '../src/scripts/lunarDays.ts';

const days = JSON.parse(readFileSync(new URL('../src/data/lunar2027.json', import.meta.url), 'utf8'));
const FONT = "'Microsoft JhengHei','Noto Sans TC',sans-serif";
const text = (x, y, size, value, { fill = '#202824', weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`;
const page = (title, note, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200"><rect width="1200" height="1200" fill="#f4f5f2"/><rect x="0" y="0" width="1200" height="170" fill="#385046"/>${text(60, 108, 60, title, { fill: '#fffdf7', weight: 700 })}${body}${text(60, 1160, 26, note, { fill: '#5f6c65' })}</svg>`;
const save = (svg, name) => sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(`public/images/${name}`);

const rows = [
  ['2027-01-23', '尾牙'], ['2027-01-31', '送神', '這天之後清神桌'], ['2027-02-04', '立春', '連假第一天'], ['2027-02-05', '除夕', '沒有年三十'], ['2027-02-06', '初一'],
  ['2027-02-09', '初四接神'], ['2027-02-10', '初五', '連假最後一天'], ['2027-02-14', '初九天公生'], ['2027-02-20', '元宵節'],
];
const main = new Set(['2027-01-31', '2027-02-05', '2027-02-06']);
const calendar = rows.map(([date, name, note = ''], index) => {
  const y = 192 + index * 102;
  const day = days.find((item) => item.d === date);
  return `<rect x="60" y="${y}" width="1080" height="92" fill="${main.has(date) ? '#dfe9e3' : '#ffffff'}"/>${text(90, y + 60, 44, `${shortDate(date)}（${weekdayName(date)}）`, { weight: 700 })}${text(370, y + 60, 40, name, { weight: 700 })}${text(720, y + 58, 28, note, { fill: '#5f6c65' })}${text(1110, y + 58, 28, `${day.m}${day.l}`, { fill: '#5f6c65', anchor: 'end' })}`;
}).join('');

const picks = pickDays(days, { action: 'R', dayOffOnly: true });
const months = Array.from({ length: 12 }, (_, index) => index + 1);
const moving = months.map((month, index) => {
  const x = 60 + (index % 3) * 365;
  const y = 192 + Math.floor(index / 3) * 235;
  const list = picks.filter((day) => Number(day.d.slice(5, 7)) === month && isDayOff(day.d));
  return `<rect x="${x}" y="${y}" width="350" height="222" fill="#ffffff"/>${text(x + 20, y + 44, 32, `${month} 月`, { weight: 700, fill: '#385046' })}${list.map((day, row) => text(x + 20 + (row >= 5 ? 170 : 0), y + 84 + (row % 5) * 31, 26, `${shortDate(day.d)}（${weekdayName(day.d)}）沖${day.c}`)).join('')}`;
}).join('');
if (months.some((month) => picks.filter((day) => Number(day.d.slice(5, 7)) === month).length > 5)) console.warn('有月份超過 5 天，檢查排版');

await Promise.all([
  save(page('2027 過年日期表', 'roomfeng.win　放假日依行政院核定 116 年辦公日曆表', calendar), '2027-lunar-new-year-dates.webp'),
  save(page('2027 入厝吉日：週末與國定假日', 'roomfeng.win　民俗參考，各家農民曆略有不同；沖＝當日相沖生肖', moving), '2027-moving-weekend-dates.webp'),
]);
