import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
const server = await preview({ preview: { host: '127.0.0.1', port: 4964, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
try {
  for (const [lang, width] of [
    ['zh', 390],
    ['en', 1366],
    ['zh', 320],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 870 }, hasTouch: width < 800 });
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(12000);
    await page.goto('http://127.0.0.1:4964/' + lang + '/room-layout-planner/');
    const fixture = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 600;
      c.height = 500;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 600, 500);
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#252939';
      ctx.strokeRect(60, 50, 480, 400);
      ctx.fillStyle = '#c40075';
      ctx.fillRect(130, 130, 120, 90);
      return c.toDataURL().split(',')[1];
    });
    await page.locator('[data-planner-open=room]:visible').first().click();
    await page.click('.trace-open');
    const upload = page.locator('.trace-dialog input[type=file]');
    await upload.setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('bad') });
    await page
      .locator('.trace-dialog [role=alert]')
      .filter({ hasText: /無法|Choose/ })
      .waitFor();
    await upload.setInputFiles({
      name: 'PRIVATE.png',
      mimeType: 'image/png',
      buffer: Buffer.from(fixture, 'base64'),
    });
    const canvas = page.locator('.trace-dialog canvas');
    await canvas.waitFor();
    const box = await canvas.boundingBox();
    await canvas.click({ position: { x: box.width * 0.1, y: box.height * 0.1 } });
    assert.ok(await page.isDisabled('.trace-apply'));
    await canvas.click({ position: { x: box.width * 0.9, y: box.height * 0.9 } });
    await page.fill('.trace-dialog input[type=number]', '480');
    if (process.env.RF_SCREENSHOTS)
      await page.screenshot({ path: process.env.RF_SCREENSHOTS + '/trace-' + width + '.png' });
    await page.click('.trace-apply');
    const image = page.locator('.planner-svg .trace-image');
    await image.waitFor();
    assert.equal(await image.getAttribute('width'), '480');
    const depth = Number(await image.getAttribute('height'));
    assert.ok(Math.abs(depth - 400) < 4, String(depth));
    await page.locator('.trace-bar input').fill('65');
    assert.equal(await image.getAttribute('opacity'), '0.65');
    await page.waitForTimeout(450);
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    assert.doesNotMatch(stored, /PRIVATE|blob:|data:image/);
    const exported = await page.evaluate(async () => {
      const original = XMLSerializer.prototype.serializeToString;
      let traced = false;
      XMLSerializer.prototype.serializeToString = function (node) {
        const result = original.call(this, node);
        if (result.includes('trace-image') || result.includes('blob:')) traced = true;
        return result;
      };
      try {
        const file = await window.__roomfengExportTest.png();
        return file.size > 100 && !traced;
      } finally {
        XMLSerializer.prototype.serializeToString = original;
      }
    });
    assert.ok(exported);
    await page.click('.room-send');
    assert.doesNotMatch(await page.inputValue('.room-share input'), /PRIVATE|blob:|data:image/);
    await page.keyboard.press('Escape');
    await page.click('.trace-bar button');
    await image.waitFor({ state: 'detached' });
    await page.close();
    console.log(lang, width, depth, 'OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
