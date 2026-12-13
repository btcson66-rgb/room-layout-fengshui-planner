import { chromium } from 'playwright';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { verifyStudioImage } from './verify-studio-image.mjs';

const server = await preview({ preview: { host: '127.0.0.1', port: 4959, strictPort: true } });
const browser = await chromium.launch();
const origin = 'http://127.0.0.1:4959';
const aborted = { resourceType:'image', failure:'net::ERR_ABORTED', url:origin + '/studio-480.webp' };
try {
  for (const path of ['/', '/en/']) {
    const page = await browser.newPage({ viewport: { width:1440, height:900 } });
    await page.goto(origin + path);
    const check = (...errors) => verifyStudioImage(page, errors);
    const result = await check(aborted);
    assert.equal(result[0].proof.selected, origin + '/studio-768.webp');
    assert.equal(result[0].aborted, aborted);
    assert.deepEqual(await check(aborted, aborted), []);
    assert.deepEqual(await check({...aborted, failure:'net::ERR_FAILED'}), []);
    assert.deepEqual(await check({...aborted, resourceType:'script'}), []);
    assert.deepEqual(await check({...aborted, url:origin + '/other.webp'}), []);
    for (const status of [404, 200]) {
      await page.route(aborted.url, route => route.fulfill({status, contentType:'image/webp', body:'corrupt'}));
      assert.deepEqual(await check(aborted), []);
      await page.unroute(aborted.url);
    }
    await page.setViewportSize({width:390,height:844});
    await page.reload();
    assert.deepEqual(await check(aborted), []);
    await page.close();
    console.log(path, 'responsive image verification passed');
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
