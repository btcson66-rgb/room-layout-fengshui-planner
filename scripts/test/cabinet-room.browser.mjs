import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
const server = await preview({ preview: { host: '127.0.0.1', port: 4965, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
try {
  for (const [lang, width] of [
    ['zh', 390],
    ['en', 1366],
    ['zh', 320],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 875 }, hasTouch: width < 800 });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('http://127.0.0.1:4965/' + lang + '/room-layout-planner/?preset=ping5&view=3d');
    const test = page.locator('.cabinet-test');
    await test.locator('summary').click();
    const output = test.locator('output');
    await output.filter({ hasText: '90°' }).waitFor();
    assert.ok((await output.innerText()).includes(lang === 'zh' ? '69.7' : '27.4'));
    const shot = async (name) => {
      await page.waitForTimeout(250);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (process.env.RF_SCREENSHOTS)
        await page.screenshot({ path: process.env.RF_SCREENSHOTS + '/' + name + '-' + width + '.png' });
    };
    await shot('cabinet');
    await test.locator('input').fill('0');
    assert.ok((await output.innerText()).includes(lang === 'zh' ? '118.0' : '46.5'));
    await page.locator('[data-planner-open=furniture]:visible').first().click();
    const picker = page.locator('.size-library select');
    assert.equal(await picker.locator('option').count(), 15);
    await picker.selectOption('1');
    await shot('sizes');
    const before = await page.locator('.planner-item').count();
    await page.click('.size-library button');
    await page.locator('.planner-svg').waitFor();
    assert.equal(await page.locator('.planner-item').count(), before + 1);
    const rect = page.locator('.planner-item[aria-pressed=true] rect').first();
    assert.equal(await rect.getAttribute('width'), '152');
    assert.equal(await rect.getAttribute('height'), '188');
    await page.close();
    console.log(lang, width, 'OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
