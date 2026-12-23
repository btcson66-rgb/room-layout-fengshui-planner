import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import { brandMark } from '../../src/data/brandMark.mjs';

const file = (name) => readFileSync(new URL(`../../public/${name}`, import.meta.url));

test('the favicon and the header use the same drawing', () => {
  assert.ok(file('favicon.svg').toString('utf8').includes(brandMark()));
  assert.match(readFileSync(new URL('../../src/components/Header.astro', import.meta.url), 'utf8'), /set:html=\{brandMark\(\)\}/);
});

test('icon files have the sizes browsers, phones and search engines expect', async () => {
  const ico = file('favicon.ico');
  assert.equal(ico.readUInt16LE(2), 1);
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
    const entry = 6 + 16 * index;
    const png = ico.subarray(ico.readUInt32LE(entry + 12), ico.readUInt32LE(entry + 12) + ico.readUInt32LE(entry + 8));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), ico[entry]);
    return ico[entry];
  });
  assert.deepEqual(sizes, [16, 32, 48]);
  const apple = await sharp(file('apple-touch-icon.png')).metadata();
  assert.deepEqual([apple.width, apple.height], [180, 180]);
  const share = await sharp(file('og-image.png')).metadata();
  assert.deepEqual([share.width, share.height], [1200, 630]);
});
