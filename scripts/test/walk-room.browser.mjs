import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
const server = await preview({ preview: { host: '127.0.0.1', port: 4963, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
try {
  for (const [lang, width, preset] of [
    ['zh', 390, 'ping5'],
    ['en', 320, 'studio350'],
    ['zh', 1366, 'square5'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 870 }, hasTouch: width < 800 });
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(12000);
    await page.goto('http://127.0.0.1:4963/' + lang + '/room-layout-planner/?preset=' + preset);
    const walk = page.locator('.room-walk');
    await walk.locator('summary').click();
    await walk
      .locator('select')
      .first()
      .selectOption(preset + '-bed');
    const range = walk.locator('input');
    await range.waitFor();
    assert.equal(await page.locator('.walk-layer polyline').count(), 2);
    await page
      .locator('.studio-switch')
      .evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(250);
    const capture = async (name) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      if (process.env.RF_SCREENSHOTS)
        await page.screenshot({ path: process.env.RF_SCREENSHOTS + '/' + name + '-' + width + '.png' });
    };
    await capture('route');
    await walk.locator('select').last().selectOption('90');
    await range.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.walk-layer').count(), 0);
    await walk.locator('select').last().selectOption('60');
    await range.waitFor();
    await page.locator('.studio-switch button').nth(2).click();
    await page.locator('.studio-stage.inside canvas').waitFor();
    await page.waitForTimeout(400);
    const marker = () => page.locator('.room-compass g').getAttribute('transform');
    const initial = await marker();
    await range.press('End');
    assert.notEqual(await marker(), initial);
    await page.waitForTimeout(200);
    await capture('walk');
    await page.locator('.studio-switch button').first().click();
    await walk.locator('summary').click();
    await page.locator('.walk-layer').waitFor({ state: 'detached' });
    console.log(lang, width, 'OK');
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
