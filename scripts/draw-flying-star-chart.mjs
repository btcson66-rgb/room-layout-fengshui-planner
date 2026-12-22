// 產生 public/images/ 的流年九宮圖（1200 × 1200）。每年立春前改年份重跑：
//   node scripts/draw-flying-star-chart.mjs 2027
import { chromium } from 'playwright';
import sharp from 'sharp';
import { annualStars } from '../src/scripts/flyingStar.ts';

const year = Number(process.argv[2]);
if (!Number.isInteger(year) || year < 2026 || year > 2100) throw new Error('usage: node scripts/draw-flying-star-chart.mjs <year>');
const stars = annualStars(year);
const grid = ['西北', '北', '東北', '西', '中', '東', '西南', '南', '東南'];
const tones = { wealth: '#f6e7bd', study: '#d6e6ee', quiet: '#f1dfd9', plain: '#fffdf8' };
const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:1200px;padding:56px 70px;background:#fbf8ef;color:#283f39;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif}
h1{font-size:64px;line-height:1.2}p{font-size:29px;margin-top:10px;color:#4f584f}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:26px}
.c{height:272px;border:3px solid #7d8d83;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.d{font-size:56px;font-weight:800;line-height:1.15}.n{font-size:44px;margin-top:4px}.f{font-size:34px;margin-top:6px;font-weight:700}
.t{display:flex;justify-content:space-between;font-size:27px;margin-top:20px;color:#4f584f}</style>
<h1>${year} 年九宮飛星方位圖</h1><p>上方為北｜國曆 ${year} 年立春後適用｜站在房屋中心點對方位</p>
<div class="g">${grid.map((p) => `<div class="c" style="background:${tones[stars[p].tone]}"><div class="d">${p === '中' ? '中央' : p}</div><div class="n">${stars[p].name}</div><div class="f">${stars[p].folk}</div></div>`).join('')}</div>
<div class="t"><span>民俗參考，不保證任何結果</span><span>roomfeng.win</span></div>`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
  await page.setContent(html);
  const png = await page.screenshot();
  await sharp(png).webp({ quality: 86 }).toFile(`public/images/${year}-flying-star-nine-palace-chart.webp`);
} finally {
  await browser.close();
}
