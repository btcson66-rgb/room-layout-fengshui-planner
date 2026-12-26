/** 可以下載列印的一頁符號表（A4 直式），內容全部來自 planSymbols。 */
import { INK, PAPER, rect, text } from './planDrawing.ts';
import { PLAN_SYMBOLS, sizeLines } from './planSymbols.ts';

export const CHART_SIZE = { w: 1240, h: 1754 };
const COLUMNS = 5;
const CELL = { w: 236, h: 190 };
const START = { x: 30, y: 128 };
const GREEN = '#204e42';
const MUTED = '#515e58';

const widthOf = (value: string): number => [...value].reduce((sum, char) => sum + (char.charCodeAt(0) > 0x2fff ? 1 : 0.56), 0);
/** 太長就在「：」或「、」後面換行。 */
export function wrapLine(value: string, max = 16.5): string[] {
  const lines = [''];
  for (const piece of value.split(/(?<=[：、])/)) {
    if (lines.at(-1) && widthOf(lines.at(-1) + piece) > max) lines.push('');
    lines[lines.length - 1] += piece;
  }
  return lines.map((line) => line.replace(/、$/, ''));
}

export function symbolChartSvg(): string {
  const cells = PLAN_SYMBOLS.map((symbol, index) => {
    const x = START.x + (index % COLUMNS) * CELL.w;
    const y = START.y + Math.floor(index / COLUMNS) * CELL.h;
    const lines = sizeLines(symbol).flatMap((line) => wrapLine(line));
    return `<g transform="translate(${x} ${y})">${rect(3, 3, CELL.w - 6, CELL.h - 6, { stroke: '#d7d5ca', width: 1 })}<g transform="translate(${(CELL.w - 120) / 2} 8)">${symbol.draw}</g>${text(CELL.w / 2, 122, 20, symbol.name, { weight: 700 })}${lines.map((line, row) => text(CELL.w / 2, 141 + row * 16, 14, line, { fill: MUTED })).join('')}</g>`;
  }).join('');
  const spare = START.x + (PLAN_SYMBOLS.length % COLUMNS) * CELL.w;
  const lastRow = START.y + Math.floor(PLAN_SYMBOLS.length / COLUMNS) * CELL.h;
  const scale = `<g transform="translate(${spare} ${lastRow})">${rect(3, 3, CELL.w * 2 - 6, CELL.h - 6, { fill: '#e2ebe4', stroke: '#e2ebe4' })}${text(24, 40, 20, '紙上 1 公釐是實際幾公分', { weight: 700, anchor: 'start' })}${['1/50 的圖：5 公分', '1/100 的圖：10 公分', '1/200 的圖：20 公分'].map((line, row) => text(24, 74 + row * 26, 18, line, { anchor: 'start' })).join('')}${text(24, 160, 15, '縮放過的圖不能這樣量，改看圖上標的數字。', { anchor: 'start', fill: MUTED })}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CHART_SIZE.w} ${CHART_SIZE.h}" width="${CHART_SIZE.w}" height="${CHART_SIZE.h}"><title>平面圖符號對照表</title><rect width="${CHART_SIZE.w}" height="${CHART_SIZE.h}" fill="${PAPER}"/><rect width="${CHART_SIZE.w}" height="104" fill="${GREEN}"/>${text(36, 68, 44, '平面圖符號對照表', { fill: PAPER, weight: 700, anchor: 'start' })}${text(CHART_SIZE.w - 36, 48, 18, '每家公司的畫法不同，以你那張圖上的圖例為準', { fill: PAPER, anchor: 'end' })}${text(CHART_SIZE.w - 36, 76, 18, '尺寸是常見的公分數，買東西前要現場量', { fill: PAPER, anchor: 'end' })}${cells}${scale}${text(36, 1722, 18, '各符號怎麼看、到現場要檢查什麼：roomfeng.win/zh/floor-plan-symbols/', { fill: INK, anchor: 'start' })}</svg>`;
}
