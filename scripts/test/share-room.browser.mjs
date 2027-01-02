import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
import { writeFileSync } from 'node:fs';

const base = 'http://127.0.0.1:4962';
const server = await preview({ preview: { host: '127.0.0.1', port: 4962, strictPort: true } });
const browser = withoutLiveMeasurement(await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }));
const errors = [];
try {
  for (const [lang, preset, width] of [
    ['zh', 'ping5', 390],
    ['en', 'studio350', 320],
  ]) {
    const route = base + '/' + lang + '/room-layout-planner/';
    const sender = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    sender.setDefaultTimeout(12000);
    sender.on('pageerror', (e) => errors.push(e.message));
    await sender.goto(route + '?view=3d&preset=' + preset);
    await sender.locator('.studio-finish button').last().click();
    assert.equal(await sender.locator('.share-code canvas').count(), 0);
    await sender.click('.room-send');
    const qr = sender.locator('.share-code canvas');
    await qr.waitFor();
    const link = await sender.inputValue('.room-share input');
    assert.ok(link.startsWith(route + '#rf1='));
    assert.ok(!link.includes('preset='));
    const path = process.env.RF_SCREENSHOTS;
    if (path) {
      await qr.screenshot({ path: path + '/qr-' + lang + '.png' });
      await sender.screenshot({ path: path + '/share-' + lang + '.png' });
      writeFileSync(path + '/link-' + lang + '.txt', link);
    }
    await sender.keyboard.press('Escape');
    await sender.waitForFunction(() => !document.querySelector('.room-share input').value);
    const receiver = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: true });
    receiver.on('pageerror', (e) => errors.push(e.message));
    receiver.setDefaultTimeout(12000);
    const key = 'room-layout-planner:' + lang;
    const draft = JSON.stringify({ room: { w: 500, h: 300, unit: 'cm' }, items: [] });
    await receiver.addInitScript(
      ({ key, draft }) => {
        if (location.origin === 'http://127.0.0.1:4962' && !localStorage.getItem(key))
          localStorage.setItem(key, draft);
      },
      { key, draft },
    );
    const requests = [];
    receiver.on('request', (req) => requests.push(req.url()));
    await receiver.goto(link);
    await receiver.locator('.studio-stage.inside canvas').waitFor();
    await receiver.waitForTimeout(500);
    assert.equal(receiver.url(), route);
    assert.ok(requests.every((url) => !url.includes(link.split('#')[1])));
    assert.equal(await receiver.locator('.studio-finish button').last().getAttribute('aria-pressed'), 'true');
    assert.equal(await receiver.evaluate((k) => localStorage.getItem(k), key), draft);
    assert.equal(
      await receiver.locator('.room-compass rect').count(),
      await sender.locator('.planner-item').count(),
    );
    assert.ok(await receiver.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await receiver.locator('.studio-tour button').first().click();
    const scene = receiver.locator('.studio-stage canvas');
    await scene.press('ArrowLeft');
    await scene.press('ArrowUp');
    await receiver.locator('.studio-camera button').nth(3).click();
    const marker = page => page.locator('.room-compass g').evaluate(el =>
      Array.from(el.transform.baseVal).flatMap(t => [t.matrix.e, t.matrix.f, t.angle]));
    const expected = await marker(receiver);
    await receiver.click('.room-send');
    const cameraLink = await receiver.inputValue('.room-share input');
    assert.notEqual(cameraLink, link);
    await sender.goto(cameraLink);
    await sender.locator('.studio-stage.inside canvas').waitFor();
    const actual = await marker(sender);
    assert.ok(actual.length && actual.every((n,i) => Math.abs(n - expected[i]) < 0.04));
    await sender.click('.room-send');
    await sender.locator('.share-code canvas').waitFor();
    assert.equal(await sender.inputValue('.room-share input'), cameraLink);
    if (path) {
      await sender.screenshot({ path: path + '/camera-' + lang + '.png' });
      writeFileSync(path + '/camera-' + lang + '.txt', cameraLink);
    }
    await sender.click('.share-code');
    await sender.waitForFunction(() => document.querySelector('.share-code canvas').clientWidth > 350);
    if (path) await sender.screenshot({ path: path + '/large-' + lang + '.png' });
    await sender.click('.share-code');
    assert.equal(await sender.getAttribute('.share-code', 'aria-expanded'), 'false');
    await receiver.locator('.share-code canvas').waitFor();
    assert.ok(await receiver.locator('.room-share').evaluate((el) => el.scrollWidth <= el.clientWidth));
    assert.ok((await receiver.locator('.share-copy').boundingBox()).y < (await receiver.locator('.share-code').boundingBox()).y);
    if (path) await receiver.screenshot({ path: path + '/received-' + lang + '.png' });
    await receiver.keyboard.press('Escape');
    await receiver.goto('about:blank');
    await receiver.goto(route + '#rf1=0.0.1.1_9');
    await receiver.locator('#room-planner [role=alert]').first().waitFor();
    assert.equal(await receiver.evaluate((k) => localStorage.getItem(k), key), draft);
    await receiver.close();
    await sender.close();
    console.log(lang, 'OK', link.length);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
