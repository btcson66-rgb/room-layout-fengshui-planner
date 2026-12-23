import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BRAND, brandMark } from '../src/data/brandMark.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicDir = join(root, 'public');

const primary = BRAND.green;
const paper = '#f7f5f0';
const surface = '#ffffff';
const muted = '#646158';
const fontStack = 'Microsoft JhengHei, Segoe UI, Arial, sans-serif';

const iconSvg = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${brandMark(radius)}</svg>\n`;

/** Classic .ico container holding one PNG per size. */
function toIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${primary}"/>
  <rect x="70" y="70" width="1060" height="490" rx="28" fill="${paper}"/>
  <svg x="742" y="122" width="292" height="292" viewBox="0 0 64 64">${brandMark()}</svg>
  <text x="120" y="198" fill="${primary}" font-family="Georgia, serif" font-size="84" font-weight="700">RoomFeng</text>
  <text x="124" y="286" fill="${primary}" font-family="${fontStack}" font-size="42" font-weight="700">房間規劃與風水格局參考</text>
  <text x="124" y="358" fill="${muted}" font-family="${fontStack}" font-size="30">拖拉家具、檢查尺寸動線、匯出平面圖</text>
  <text x="124" y="408" fill="${muted}" font-family="${fontStack}" font-size="30">民俗說法僅作空間舒適度參考</text>
  <rect x="124" y="462" width="250" height="58" rx="8" fill="${primary}"/>
  <text x="249" y="500" text-anchor="middle" fill="${surface}" font-family="${fontStack}" font-size="26" font-weight="700">免費線上工具</text>
</svg>
`;

await mkdir(publicDir, { recursive: true });
const rounded = iconSvg(14);
const render = (svg, size) => sharp(Buffer.from(svg), { density: 72 * Math.max(1, size / 16) }).resize(size, size).png().toBuffer();
await writeFile(join(publicDir, 'favicon.svg'), rounded, 'utf8');
await writeFile(join(publicDir, 'favicon.ico'), toIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await render(rounded, size) })))));
// iOS rounds the corners itself, and transparent corners would turn black.
await writeFile(join(publicDir, 'apple-touch-icon.png'), await render(iconSvg(0), 180));
await sharp(Buffer.from(ogSvg)).png().toFile(join(publicDir, 'og-image.png'));
