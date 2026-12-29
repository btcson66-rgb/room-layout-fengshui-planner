import { preview } from 'vite';
import { chromium } from 'playwright';
import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
import assert from 'node:assert/strict';
const server = await preview({ preview: { host: '127.0.0.1', port: 4966, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
try {
  for (const [lang, width] of [
    ['zh', 390],
    ['en', 1366],
  ]) {
    const base = 'http://127.0.0.1:4966/' + (lang === 'zh' ? '' : 'en/');
    const page = await browser.newPage({ viewport: { width, height: 890 }, hasTouch: width < 800 });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (e) => errors.push(e.message));
    const shot = async (label) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (process.env.RF_SCREENSHOTS)
        await page.screenshot({ path: process.env.RF_SCREENSHOTS + '/' + label + '-' + width + '.png' });
    };
    await page.goto(base);
    await page.waitForTimeout(900);
    await shot('start');
    await page.click('.start-trace');
    await page.locator('.trace-dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.goto(base);
    await page.click('[data-demo=walk]');
    await page.locator('.studio-stage.inside .room-walk[open] input:visible').waitFor();
    await page.waitForTimeout(400);
    await shot('trial');
    await page.goto(base);
    await page.click('[data-demo=cabinet]');
    await page.locator('.cabinet-test[open] output').filter({ hasText: '90°' }).waitFor();
    await page.waitForTimeout(400);
    await shot('opening');
    console.log(width, 'homepage to trace, walking tour and cabinet OK');
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
