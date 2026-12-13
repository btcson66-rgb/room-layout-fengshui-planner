import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';

const server = await preview({ preview: { host: '127.0.0.1', port: 4968, strictPort: true } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
  for (const width of [375, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width === 375 });
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(10000);
    async function open(path) {
      await page.goto('http://127.0.0.1:4968' + path);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://roomfeng.win' + path);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    async function checkScene(key) {
      await page.locator('.studio-stage canvas').waitFor();
      assert(page.url().includes('preset=' + key + '&view=3d'));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      return page.locator('[data-id="' + key + '-bed"]').getAttribute('transform');
    }
    for (const lang of ['zh','en']) {
      await open(lang === 'zh' ? '/zh/blog/bed-facing-door-feng-shui/' : '/en/bed-facing-door-feng-shui/');
      const section = page.locator('[data-entry-plan]');
      const slider = section.locator('input');
      await slider.press('Home');
      assert.equal(await section.locator('[data-band]').getAttribute('width'), '32');
      await section.locator('button').click();
      assert.equal(await slider.inputValue(), '40');
      assert.equal(await section.locator('[data-band]').getAttribute('width'), '0');
      if (process.env.RF_SCREENSHOTS) await section.screenshot({ path: process.env.RF_SCREENSHOTS + '/clear-' + lang + width + '.png' });
      await slider.press('End');
      assert.equal(await section.locator('[data-band]').getAttribute('width'), '0');
      await slider.press('ArrowLeft');
      assert.equal(await section.locator('[data-bed]').getAttribute('transform'), 'translate(59 64)');
      if (process.env.RF_SCREENSHOTS) await section.screenshot({ path: process.env.RF_SCREENSHOTS + '/door-' + lang + width + '.png' });
      await section.locator('a').click();
      const transform = await checkScene('entry-' + lang + '-59');
      assert.match(transform, /rotate\(180 226\.06/);
      console.log(width,lang,transform);
    }
    for (const [key, dimensions] of [['studio300long','12.00 ft × 25.00 ft'],['studio300wide','15.00 ft × 20.00 ft']]) {
      await open('/en/layout-guides/300-sq-ft-studio-layout/');
      await page.locator('a[href*="preset=' + key + '"]').click();
      await checkScene(key);
      const report = await page.locator('.planner-report-summary').first().textContent();
      assert(report.includes(dimensions) && report.includes('300.00 ft²'), report);
      console.log(width,key,report);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
