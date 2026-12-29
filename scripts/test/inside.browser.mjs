import { withoutLiveMeasurement } from '../lib/block-live-measurement.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { preview } from 'vite';

const server = await preview({preview:{host:'127.0.0.1',port:4961,strictPort:true}});
const browser = withoutLiveMeasurement(await chromium.launch({args:['--enable-unsafe-swiftshader']}));
const errors = [];
const base = 'http://127.0.0.1:4961';
try {
  for (const [width,lang] of [[390,'zh'], [768,'en'], [1366,'zh'], [320,'en']]) {
    const page = await browser.newPage({viewport:{width,height:850},hasTouch:width<1000});
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(12000);
    await page.goto(base + (lang==='en'?'/en/':'/'));
    if (width===1366) {
      await page.check('input[value=square5]');
      assert.match(await page.innerText('.room-width output'), /193/);
    }
    const overflow = () => page.evaluate(()=> document.documentElement.scrollWidth - innerWidth);
    assert.ok(await overflow()<=1);
    await page.click('.launch .button');
    const scene = page.locator('.studio-stage.inside canvas');
    await scene.waitFor();
    await page.waitForTimeout(500);
    assert.ok(await overflow()<=1);
    const bounds = await scene.boundingBox();
    assert.ok(bounds.y > 65 && bounds.y < 300, JSON.stringify(bounds));
    assert.match(page.url(),new RegExp(width===1366?'square5':lang==='en'?'queen10':'ping5'));
    if (process.env.RF_SCREENSHOTS) await page.screenshot({path:process.env.RF_SCREENSHOTS+'/inside-'+width+'.png'});
    const marker = page.locator('.room-compass g');
    const heading = () => marker.getAttribute('transform');
    const bed = () => page.locator('[data-id$="-bed"]').first().getAttribute('transform');
    const before = await heading(), original = await bed();
    await page.mouse.move(bounds.x+100,bounds.y+100);
    await page.mouse.down();
    await page.mouse.move(bounds.x+220,bounds.y+165,{steps:4});
    await page.mouse.up();
    assert.notEqual(await heading(),before);
    assert.equal(await bed(),original);
    const next = page.locator('.studio-tour button').first();
    await next.click();
    assert.notEqual((await heading()).split('rotate')[0],before.split('rotate')[0]);
    if (width===390) {
      await page.evaluate(()=>{DeviceOrientationEvent.requestPermission=async()=>'granted'});
      const motion = page.locator('.studio-tour button').last();
      await motion.click();
      const send = alpha=>page.evaluate(alpha=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha,beta:90,gamma:0})),alpha);
      const old = await heading();
      await send(355);
      await send(10);
      await page.waitForTimeout(300);
      assert.notEqual(await heading(),old);
      await motion.click();
      const frozen = await heading();
      await send(25);
      await page.waitForTimeout(250);
      assert.equal(await heading(),frozen);
      await page.evaluate(()=>{DeviceOrientationEvent.requestPermission=async()=>'denied'});
      await motion.click();
      assert.match(await page.innerText('.studio-stage p'), /滑動/);
      assert.equal(await motion.getAttribute('aria-pressed'),'false');
    }
    const map = page.locator('.studio-map');
    await map.click();
    assert.equal(await map.getAttribute('aria-expanded'),'true');
    await map.click();
    assert.equal(await map.getAttribute('aria-expanded'),'false');
    assert.match(await page.innerText('.studio-stage p'), /自選位置|Custom spot/);
    const fromMap = await heading();
    await scene.press('ArrowRight');
    assert.notEqual(await heading(),fromMap);
    const buttons = page.locator('.studio-switch button[aria-pressed]');
    await buttons.nth(1).click();
    await page.locator('.studio-stage:not(.inside) canvas').waitFor();
    await buttons.first().click();
    assert.equal(await bed(),original);
    await buttons.nth(2).click();
    await scene.waitFor();
    await page.close();
    console.log(lang,width,'OK');
  }
  // A fresh visitor can start from their own 2D plan, without loading a demo.
  const custom = await browser.newPage({viewport:{width:390,height:850},hasTouch:true});
  custom.setDefaultTimeout(10000);
  custom.on('pageerror',err=>errors.push(err.message));
  await custom.goto(base+'/zh/room-layout-planner/');
  const pieces = custom.locator('.planner-svg .planner-item');
  const count = await pieces.count();
  await custom.click('.planner-mobile-action[data-planner-open=furniture]');
  await custom.locator('[data-planner-panel=furniture] button').first().click();
  await custom.click('[data-planner-close]');
  assert.equal(await pieces.count(),count+1);
  await custom.locator('.studio-switch button').nth(2).click();
  await custom.locator('.studio-stage.inside canvas').waitFor();
  assert.equal(await custom.locator('.room-compass rect').count(),count+1);
  await custom.locator('.studio-switch button').first().click();
  assert.equal(await pieces.count(),count+1);
  await custom.close();
  console.log('Custom floor plan round trip OK');
  const fallback = await browser.newPage();
  fallback.setDefaultTimeout(10000);
  await fallback.addInitScript(()=>{
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args){
      return type.startsWith('webgl') ? null : original.call(this,type,...args);
    };
  });
  await fallback.goto(base+'/zh/room-layout-planner/?preset=ping5&view=inside');
  await fallback.locator('.studio-switch span').filter({hasText:'3D 無法載入'}).waitFor();
  assert.ok(await fallback.locator('.planner-svg').isVisible());
  assert.ok(await fallback.locator('[data-id=ping5-bed]').count());
  await fallback.close();
  console.log('WebGL fallback OK');
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server.httpServer.close();
}
