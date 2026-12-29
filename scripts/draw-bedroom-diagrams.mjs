// 臥室尺寸示意圖（立面與剖面）。所有數字都來自對應文章裡寫明的算例，
// 圖按公分等比例繪製，標成「示意圖」，不是現場實拍或實測。
// 用法：node scripts/draw-bedroom-diagrams.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'public', 'images', 'diagrams');
const C = { bg: '#f7f4eb', ink: '#33443b', text: '#26352e', muted: '#4a5c52', wood: '#e9d9c9', bed: '#c9d5ce', mat: '#dfe7e2', green: '#2f7d57', greenText: '#245b42', red: '#b54a46', redText: '#913835', brown: '#806d50' };
const F = 'font-family="sans-serif"';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (x, y, s, { size = 20, fill = C.text, anchor = 'start', weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" ${F} font-size="${size}" fill="${fill}" text-anchor="${anchor}"${weight !== 400 ? ` font-weight="${weight}"` : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}" stroke="${C.ink}" stroke-width="3"${extra}/>`;
const r = (v) => Math.round(v * 10) / 10;
// 垂直尺寸線：x 固定，從 y1 到 y2
const vdim = (x, y1, y2, label, { side = 'right', fill = C.muted } = {}) => {
  const lx = side === 'right' ? x + 10 : x - 10;
  return `<path d="M${r(x)} ${r(y1)}V${r(y2)}M${r(x - 8)} ${r(y1)}H${r(x + 8)}M${r(x - 8)} ${r(y2)}H${r(x + 8)}" stroke="${fill}" stroke-width="2.5"/>` +
    t(lx, (y1 + y2) / 2 + 7, label, { size: 18, fill, anchor: side === 'right' ? 'start' : 'end' });
};
const hdim = (y, x1, x2, label, { fill = C.muted, above = false, size = 18, weight = 400 } = {}) =>
  `<path d="M${r(x1)} ${r(y)}H${r(x2)}M${r(x1)} ${r(y - 8)}V${r(y + 8)}M${r(x2)} ${r(y - 8)}V${r(y + 8)}" stroke="${fill}" stroke-width="2.5"/>` +
  t((x1 + x2) / 2, above ? y - 12 : y + 26, label, { size, fill, anchor: 'middle', weight });
const svg = (w, h, title, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">${esc(desc)}</desc>
  <rect width="${w}" height="${h}" rx="24" fill="${C.bg}"/>
  ${body}
  ${t(w - 24, h - 16, '示意圖・尺寸為文中算例，非實測', { size: 15, fill: C.muted, anchor: 'end' })}
</svg>
`;

/* 1. 床面高度：三種方案的側視立面，1 公分 = 4 px */
function mattressHeights() {
  const s = 4, floor = 430, W = 960, H = 540;
  const band = [45, 55];
  const cases = [
    { name: '現況', frame: 30, mattress: 25, cover: 3, note: '30 + 25 + 3' },
    { name: '只換 35 公分床墊', frame: 30, mattress: 35, cover: 3, note: '30 + 35 + 3' },
    { name: '降到 15 公分床架', frame: 15, mattress: 35, cover: 3, note: '15 + 35 + 3' },
  ];
  let body = `<path d="M40 ${floor}H${W - 40}" stroke="${C.ink}" stroke-width="7"/>`;
  body += `<rect x="60" y="${floor - band[1] * s}" width="${W - 120}" height="${(band[1] - band[0]) * s}" fill="${C.green}" opacity=".13"/>`;
  body += `<path d="M60 ${floor - band[1] * s}H${W - 60}M60 ${floor - band[0] * s}H${W - 60}" stroke="${C.green}" stroke-width="2.5" stroke-dasharray="12 8"/>`;
  const knee = floor - 47 * s;
  body += `<path d="M60 ${knee}H${W - 60}" stroke="${C.brown}" stroke-width="2.5" stroke-dasharray="4 6"/>`;
  body += `<rect x="60" y="112" width="34" height="16" fill="${C.green}" opacity=".25" stroke="${C.green}" stroke-dasharray="6 4"/>`;
  body += t(104, 127, '綠帶：坐床緣雙腳平踩，多數成人 45～55 公分', { size: 18, fill: C.greenText, weight: 700 });
  body += `<path d="M60 152H94" stroke="${C.brown}" stroke-width="2.5" stroke-dasharray="4 6"/>`;
  body += t(104, 158, '點線：算例的膝窩高度 47 公分', { size: 17, fill: C.brown });
  const colW = 230, gap = 60, x0 = 90;
  cases.forEach((c, i) => {
    const x = x0 + i * (colW + gap), total = c.frame + c.mattress + c.cover;
    const yFrame = floor - c.frame * s, yMat = yFrame - c.mattress * s, yTop = floor - total * s;
    const ok = total >= band[0] && total <= band[1];
    body += rect(x, yFrame, 170, c.frame * s, C.wood);
    body += rect(x, yMat, 170, c.mattress * s, C.mat);
    body += `<rect x="${x}" y="${yTop}" width="170" height="${c.cover * s}" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`;
    body += t(x + 85, yFrame + c.frame * s / 2 + 7, `床架 ${c.frame}`, { size: 17, anchor: 'middle' });
    body += t(x + 85, yMat + c.mattress * s / 2 + 7, `床墊 ${c.mattress}`, { size: 17, anchor: 'middle' });
    body += vdim(x + 186, yTop, floor, `${total}`, { fill: ok ? C.greenText : C.redText });
    body += t(x + 100, 48, c.name, { size: 20, anchor: 'middle', weight: 700 });
    body += t(x + 100, 76, `${c.note} = ${total} 公分`, { size: 18, anchor: 'middle', fill: ok ? C.greenText : C.redText, weight: 700 });
  });
  body += t(W / 2, floor + 42, '保潔墊與床包約 3 公分，畫在床墊上方的白色薄層。床頭櫃面跟床墊上緣差 5 公分以內。', { size: 18, fill: C.muted, anchor: 'middle' });
  return svg(W, H, '換床墊前的床面高度立面圖', '同一間 270 × 330 公分臥室的三種組合，按公分等比例畫出：30 公分床架加 25 公分床墊與 3 公分床包是 58 公分；只換 35 公分床墊變 68 公分，高出 45 到 55 公分的範圍；床架降到 15 公分是 53 公分，落在範圍內。', body);
}

/* 2. 床頭插座：側視剖面，北牆在左，1 公分 = 3.2 px */
function bedHeadOutlet() {
  const s = 3.0, floor = 420, wallX = 150, W = 960, H = 520;
  const gap = 10, table = 40, bedLen = 205, tableH = 52, mattressTop = 55, frameH = 30, headboard = 95;
  const x = (cm) => wallX + cm * s, y = (cm) => floor - cm * s;
  let body = `<path d="M40 ${floor}H${W - 40}" stroke="${C.ink}" stroke-width="7"/>`;
  body += `<rect x="${wallX - 28}" y="70" width="28" height="${floor - 70}" fill="#d9d2c3" stroke="${C.ink}" stroke-width="4"/>`;
  body += t(wallX - 14, 60, '北牆', { size: 18, anchor: 'middle', weight: 700 });
  // 床：床頭板、床架、床墊
  body += rect(x(gap), y(headboard), 6 * s, headboard * s, C.wood);
  body += rect(x(gap + 6), y(frameH), (bedLen - 6) * s, frameH * s, C.wood);
  body += rect(x(gap + 6), y(mattressTop), (bedLen - 6) * s, (mattressTop - frameH) * s, C.mat);
  body += t(x(gap + 110), y(mattressTop) + 50, '雙人床（長 205）', { size: 19, anchor: 'middle' });
  // 床邊桌在床的旁邊（剖面上重疊在前景，用虛框表示）
  body += `<rect x="${r(x(gap))}" y="${r(y(tableH))}" width="${r(table * s)}" height="${r(tableH * s)}" fill="none" stroke="${C.brown}" stroke-width="3" stroke-dasharray="9 6"/>`;
  body += t(x(gap) + table * s / 2, y(tableH) + 24, '右側邊桌', { size: 16, fill: C.brown, anchor: 'middle' });
  body += t(x(gap) + table * s / 2, y(tableH) + 44, '40 深', { size: 16, fill: C.brown, anchor: 'middle' });
  // 插座與充電線
  const outletY = y(75);
  body += `<rect x="${wallX - 2}" y="${outletY - 14}" width="12" height="28" fill="#fff" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M${wallX + 12} ${outletY - 10}L${wallX + 70} ${outletY - 60}" stroke="${C.muted}" stroke-width="2"/>`;
  body += t(wallX + 76, outletY - 64, '插座（高度先量自己的）', { size: 17, fill: C.text });
  body += `<path d="M${wallX + 10} ${outletY}C${x(5)} ${outletY + 10} ${x(6)} ${y(tableH) - 12} ${x(18)} ${y(tableH) - 8}" fill="none" stroke="${C.green}" stroke-width="4"/>`;
  body += `<rect x="${r(x(16))}" y="${r(y(tableH) - 14)}" width="${r(16 * s)}" height="10" rx="3" fill="${C.green}"/>`;
  body += t(x(40), y(tableH) - 22, '← 手機放邊桌上充電', { size: 17, fill: C.greenText, weight: 700 });
  // 尺寸
  body += hdim(floor + 34, wallX, x(gap), '10 公分縫', { fill: C.greenText, size: 17, weight: 700 });
  body += hdim(floor + 34, x(gap), x(gap + bedLen), '床長 205（含床頭板），10 + 205 = 215', { size: 17 });
  body += vdim(x(gap + bedLen) + 20, y(mattressTop), floor, '床墊面 55', { fill: C.muted });
  body += t(W / 2 + 40, 104, '線只在牆和邊桌之間垂下', { size: 20, fill: C.greenText, weight: 700 });
  body += t(W / 2 + 40, 132, '不跨過床邊走道，也不夾在床頭板後面', { size: 18, fill: C.muted });
  body += t(W / 2 + 40, 160, '床頭留縫，擦牆角、檢查插頭都不用搬床', { size: 18, fill: C.muted });
  body += t(W / 2 + 40, 198, '虛線框的邊桌、插座和線都在床的右側，', { size: 17, fill: C.brown });
  body += t(W / 2 + 40, 222, '跟床頭板不在同一個平面，只是畫在前景重疊。', { size: 17, fill: C.brown });
  return svg(W, H, '床頭插座側視剖面圖', '300 × 330 公分臥室的選定方案，從東側看：床頭離北牆 10 公分，205 公分長的床尾落在 215 公分；右側 40 公分深的床邊桌靠牆，插座在桌子後方的牆面，充電線只在牆與桌子之間，手機放桌上充電。床墊面 55 公分是示意高度。', body);
}

/* 3. 衣櫃與床的走道：三種調整的橫剖面，1 公分 = 2.6 px */
function wardrobeAisle() {
  const s = 2.2, W = 960, H = 560, x0 = 70, roomW = 270;
  const rows = [
    { name: '原配置', wardrobe: 60, bed: 152 },
    { name: '換深 45 公分的淺櫃', wardrobe: 45, bed: 152 },
    { name: '床換 135 公分寬', wardrobe: 60, bed: 135 },
  ];
  let body = t(x0 - 14, 50, '從房門往內看的橫剖面（只比寬度，高度不按比例）', { size: 19, fill: C.muted });
  rows.forEach((row, i) => {
    const top = 90 + i * 150, h = 70, aisle = roomW - row.wardrobe - row.bed, ok = aisle >= 60;
    const xw = x0, xa = x0 + row.wardrobe * s, xb = x0 + roomW * s - row.bed * s, xe = x0 + roomW * s;
    body += `<path d="M${x0 - 14} ${top - 10}V${top + h}H${xe + 14}V${top - 10}" fill="none" stroke="${C.ink}" stroke-width="6"/>`;
    body += rect(xw, top, row.wardrobe * s, h, C.wood);
    body += t(xw + row.wardrobe * s / 2, top + h / 2 + 7, `衣櫃 ${row.wardrobe}`, { size: 17, anchor: 'middle' });
    body += `<rect x="${r(xa)}" y="${top}" width="${r(aisle * s)}" height="${h}" fill="${ok ? C.green : C.red}" opacity=".16"/>`;
    body += t((xa + xb) / 2, top + h / 2 + 7, `走道 ${aisle}`, { size: 18, anchor: 'middle', fill: ok ? C.greenText : C.redText, weight: 700 });
    body += rect(xb, top + 24, row.bed * s, h - 24, C.bed);
    body += t(xb + row.bed * s / 2, top + h / 2 + 18, `床 ${row.bed}`, { size: 17, anchor: 'middle' });
    body += t(xe + 34, top + 26, row.name, { size: 19, weight: 700 });
    body += t(xe + 34, top + 54, `270 − ${row.wardrobe} − ${row.bed} = ${aisle}`, { size: 18, fill: ok ? C.greenText : C.redText });
    body += t(xe + 34, top + 80, ok ? '達到 60 公分' : `比 60 公分少 ${60 - aisle}`, { size: 17, fill: C.muted });
  });
  body += hdim(H - 50, x0, x0 + roomW * s, '房間淨寬 270 公分', { size: 18 });
  return svg(W, H, '衣櫃與床之間走道的橫剖面圖', '270 公分寬臥室的三種配置，按寬度等比例畫出：60 公分深衣櫃配 152 公分床，走道 58 公分，比 60 公分少 2 公分；換成 45 公分深淺櫃，走道 73 公分；床換成 135 公分寬，走道 75 公分。', body);
}

/* 4. 床頭牆立面：時鐘 A 的位置，1 公分 = 2.4 px，牆寬 300 */
function clockHeadWall() {
  const s = 2.1, W = 960, H = 600, x0 = 120, floor = 540, wallW = 300;
  const x = (cm) => x0 + cm * s, y = (cm) => floor - cm * s;
  const bed = { x: 130, w: 152 }, headboard = 95, clock = { cx: 35, cy: 170, d: 30 };
  let body = `<path d="M40 ${floor}H${W - 40}" stroke="${C.ink}" stroke-width="7"/>`;
  body += `<rect x="${x0}" y="${y(220)}" width="${wallW * s}" height="${220 * s}" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`;
  body += t(x(wallW / 2), y(220) - 14, '北牆（床頭牆）立面，寬 300 公分', { size: 19, anchor: 'middle', weight: 700 });
  // 床頭正上方：先排除
  body += `<rect x="${r(x(bed.x))}" y="${r(y(220))}" width="${r(bed.w * s)}" height="${r((220 - headboard) * s)}" fill="${C.red}" opacity=".10"/>`;
  body += t(x(bed.x + bed.w / 2), y(190), '床頭正上方', { size: 19, fill: C.redText, anchor: 'middle', weight: 700 });
  body += t(x(bed.x + bed.w / 2), y(190) + 26, '不掛鐘與重物', { size: 18, fill: C.redText, anchor: 'middle' });
  body += rect(x(bed.x), y(headboard), bed.w * s, headboard * s, C.wood);
  body += t(x(bed.x + bed.w / 2), y(headboard / 2) + 7, '床頭板（雙人床 152 寬）', { size: 17, anchor: 'middle' });
  // 高度帶
  body += `<rect x="${x0}" y="${y(180)}" width="${(bed.x - 0) * s - 6}" height="${20 * s}" fill="${C.green}" opacity=".14"/>`;
  body += `<circle cx="${r(x(clock.cx))}" cy="${r(y(clock.cy))}" r="${r(clock.d / 2 * s)}" fill="#fff" stroke="${C.green}" stroke-width="5"/>`;
  body += `<path d="M${r(x(clock.cx))} ${r(y(clock.cy))}V${r(y(clock.cy) - 22)}M${r(x(clock.cx))} ${r(y(clock.cy))}L${r(x(clock.cx) + 14)} ${r(y(clock.cy) + 8)}" stroke="${C.green}" stroke-width="4" stroke-linecap="round"/>`;
  body += t(x(clock.cx), y(clock.cy) - clock.d / 2 * s - 12, 'A', { size: 22, fill: C.greenText, anchor: 'middle', weight: 700 });
  body += vdim(x0 - 16, y(clock.cy), floor, '中心 170', { side: 'left', fill: C.greenText });
  body += t(x(bed.x) - 14, y(180) - 8, '鐘面中心 160～180', { size: 16, fill: C.greenText, anchor: 'end' });
  body += hdim(y(clock.cy) + 70, x(clock.cx + clock.d / 2), x(bed.x), `離床頭板 ${bed.x - clock.cx - clock.d / 2}`, { fill: C.greenText, size: 17, weight: 700 });
  body += t(x(bed.x + bed.w / 2), y(headboard / 2) + 34, '高 95 公分（示意）', { size: 16, anchor: 'middle', fill: C.muted });
  body += t(x(wallW) + 34, y(150), '直徑 30 公分的鐘，', { size: 17, fill: C.muted });
  body += t(x(wallW) + 34, y(150) + 28, '靜音機芯；', { size: 17, fill: C.muted });
  body += t(x(wallW) + 34, y(150) + 56, '躺下時在頭的側後方', { size: 17, fill: C.muted });
  body += t(x(wallW) + 34, y(150) + 84, '看不到也不擋視線。', { size: 17, fill: C.muted });
  body += t(x(wallW) + 34, y(150) + 130, '牆面上緣是畫面邊界，', { size: 16, fill: C.muted });
  body += t(x(wallW) + 34, y(150) + 154, '不是天花板高度。', { size: 16, fill: C.muted });
  return svg(W, H, '臥室床頭牆時鐘位置立面圖', '300 × 360 公分臥室的北牆立面：152 公分寬的雙人床從離西牆 130 公分處開始，床頭正上方標示為不掛鐘的區域；A 位置的鐘掛在牆的西側，直徑 30 公分，中心離地 170 公分，鐘的邊緣離床頭板 80 公分。床頭板高 95 公分是示意值。', body);
}

await mkdir(OUT, { recursive: true });
const figures = {
  'mattress-height-three-options.svg': mattressHeights(),
  'bed-head-outlet-section.svg': bedHeadOutlet(),
  'wardrobe-bed-aisle-section.svg': wardrobeAisle(),
  'bedroom-clock-head-wall-elevation.svg': clockHeadWall(),
};
for (const [name, content] of Object.entries(figures)) await writeFile(path.join(OUT, name), content);
console.log(`wrote ${Object.keys(figures).length} diagrams to ${path.relative(process.cwd(), OUT)}`);
