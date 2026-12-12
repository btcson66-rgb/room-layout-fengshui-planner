import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const server = await preview({ preview: { host: '127.0.0.1', port: 4960, strictPort: true } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
const base = 'http://127.0.0.1:4960';
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 890 }, hasTouch: width === 390 });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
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
      await page.locator('.studio-switch button').last().click();
      const canvas = page.locator('.studio-stage canvas');
      await canvas.waitFor();
      await canvas.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(400);
      const pos = () => page.locator('[data-id=' + key + '-bed]').getAttribute('transform');
      const old = await pos();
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
