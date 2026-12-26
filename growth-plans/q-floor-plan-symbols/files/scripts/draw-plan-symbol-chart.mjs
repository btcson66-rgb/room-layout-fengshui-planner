/** 產生可下載的平面圖符號表。改過 src/scripts/planSymbols.ts 之後要重跑：node --experimental-strip-types scripts/draw-plan-symbol-chart.mjs */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { CHART_SIZE, symbolChartSvg } from '../src/scripts/symbolChart.ts';

const svg = symbolChartSvg();
writeFileSync(new URL('../public/downloads/roomfeng-floor-plan-symbols.svg', import.meta.url), svg);
// A4 直式，每英寸 300 點
await sharp(Buffer.from(svg), { density: 144 }).resize({ width: CHART_SIZE.w * 2 }).png({ palette: true, colours: 32, compressionLevel: 9 }).toFile('public/downloads/roomfeng-floor-plan-symbols.png');
