import { isLiveMeasurementUrl, withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const server = await preview({ preview: { host: '127.0.0.1', port: 4960, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
const base = 'http://127.0.0.1:4960';
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 890 }, hasTouch: width === 390 });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() !== 'error') return;
      // Only ignore requests deliberately blocked by our analytics/ad test guard.
      if (e.text().includes('ERR_BLOCKED_BY_CLIENT') && isLiveMeasurementUrl(e.location().url)) return;
      errors.push(e.text());
    });
    page.setDefaultTimeout(6000);
    const visit = async (path) => {
      await page.goto(base + path);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
    };
    await visit('/zh/blog/');
    await page.locator('#library-query').fill('衣櫃');
    assert((await page.locator('.library-search li:visible').count()) > 0);
    await visit('/zh/blog/tiny-room-layout-under-5-ping/');
    if (width === 390) {
      await page.locator('.compare-controls button').last().click();
      assert((await page.locator('.try a').getAttribute('href')).includes('square5'));
    }
    await visit('/zh/blog/ping-size-conversion-guide/');
    await page.locator('[data-converter] input[name=width]').fill('80');
    await page.locator('[data-open-measured]').click();
    assert((await page.locator('[data-converter] output').innerText()).includes('100'));
    await page.locator('[data-converter] input[name=width]').fill('385');
    await page.locator('[data-converter] input[name=length]').fill('450');
    await page.locator('[data-open-measured]').click();
    await page.waitForURL('**/?preset=measured#room-planner');
    await page.locator('.studio-switch').waitFor();
    assert((await page.locator('.planner-report-summary').first().textContent()).includes('385 cm × 450 cm'));
    for (const [key, route] of [
      ['ping5', 'zh'],
      ['studio350', 'en'],
    ]) {
      await visit('/' + route + '/room-layout-planner/?preset=' + key);
      await page.locator('.studio-switch button').first().waitFor();
      assert(
        !(await page.evaluate(() =>
          performance.getEntriesByType('resource').some((r) => r.name.includes('roomModel.')),
        )),
      );
      await page.locator('.studio-switch button').nth(1).click();
      const canvas = page.locator('.studio-stage canvas');
      await canvas.waitFor();
      await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(400);
      const pos = () => page.locator('[data-id=' + key + '-bed]').getAttribute('transform');
      const old = await pos();
      const compare = page.locator('.studio-compare button');
      await compare.first().click();
      const finishes = page.locator('.studio-finish button');
      await finishes.last().click();
      assert.equal(await finishes.last().getAttribute('aria-pressed'), 'true');
      assert.equal(await pos(), old);
      if (route === 'en') {
        assert((await page.locator('.planner-report-summary').first().textContent()).includes('14.00 ft × 25.00 ft'));
      }
      await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const bounds = await canvas.boundingBox();
      const { x, y, width: w, height: h } = bounds;
      let selected = false;
      for (let row = 2; row < 10 && !selected; row++) {
        for (let col = 2; col < 9 && !selected; col++) {
          const mx = x + (w * col) / 10,
            my = y + (h * row) / 10;
          await page.mouse.move(mx, my);
          await page.mouse.down();
          selected =
            (await page.locator('[data-id=' + key + '-bed]').getAttribute('aria-pressed')) === 'true';
          if (selected) await page.mouse.move(mx + 24, my - 14, { steps: 3 });
          await page.mouse.up();
        }
      }
      assert(selected, 'bed not selectable');
      assert.notEqual(await pos(), old);
      if (route === 'en') {
        await page.locator('.studio-us-size input').first().fill('54');
        await page.locator('.studio-us-size button').first().click();
        assert((await page.locator('.studio-switch span').innerText()).includes('54″'));
      }
      const edited = await pos();
      await compare.nth(1).click();
      assert.equal(await pos(), old);
      await compare.nth(2).click();
      assert.equal(await pos(), edited);
      await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(450);
      if (process.env.RF_SCREENSHOTS) await page.screenshot({path: process.env.RF_SCREENSHOTS + '/' + key + '-' + width + '.png'});
      const pixels = await page.evaluate(async () => {
        const img = await createImageBitmap(await window.__roomfengExportTest.png());
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 170, c.width, c.height - 300).data;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] < 220) count++;
        return count;
      });
      assert(pixels > 5000);
      const moved = await pos();
      await page.locator('.studio-switch button').first().click();
      assert.equal(await pos(), moved);
      const lib = page.locator('.room-library');
      await lib.locator('summary').click();
      await lib.locator('input').fill('<test> ' + key);
      await lib.locator('.room-name button').click();
      assert.equal(await lib.locator('strong').first().textContent(), '<test> ' + key);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.reload();
      await lib.locator('summary').click();
      const row = lib.locator('li').first();
      page.once('dialog', d => d.accept());
      await row.locator('button').first().click();
      assert.equal(await pos(), moved);
      assert.equal(await finishes.last().getAttribute('aria-pressed'), 'true');
      await compare.nth(1).click();
      assert.equal(await pos(), old);
      assert.equal(await finishes.first().getAttribute('aria-pressed'), 'true');
      await compare.nth(2).click();
      assert.equal(await pos(), moved);
      await lib.locator('summary').click();
      page.once('dialog', d => d.dismiss());
      await row.locator('button').last().click();
      assert.equal(await lib.locator('li').count(), 1);
      page.once('dialog', d => d.accept());
      await row.locator('button').last().click();
      assert.equal(await lib.locator('li').count(), 0);
      console.log(width, key, old, moved, 'PNG nonwhite pixels', pixels);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log(errors.slice(0, 4));
  await browser.close();
  server.httpServer.close();
}
