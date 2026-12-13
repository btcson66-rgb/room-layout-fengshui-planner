import { chromium } from 'playwright';
import { preview } from 'vite';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const server = await preview({ preview: { host: '127.0.0.1', port: 4961, strictPort: true } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  mkdirSync('public/room-previews', { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1.5 });
  for (const preset of [
    'ping3',
    'single',
    'ping4',
    'ping5',
    'ping6',
    'ping8',
    'living',
    'studio350',
    'studio450',
    'queen10',
  ]) {
    await page.goto(
      'http://127.0.0.1:4961/' +
        (preset.startsWith('studio') || preset === 'queen10' ? 'en' : 'zh') +
        '/room-layout-planner/?preset=' +
        preset +
        '&view=3d',
    );
    const canvas = page.locator('.studio-stage canvas');
    await canvas.waitFor({ timeout: 9000 });
    await page.addStyleTag({ content: '.studio-stage canvas{width:640px;height:520px}' });
    await page.waitForTimeout(350);
    const frame = await canvas.screenshot();
    await sharp(frame)
      .resize(640, 520)
      .webp({ quality: 88 })
      .toFile('public/room-previews/' + preset + '.webp');
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
