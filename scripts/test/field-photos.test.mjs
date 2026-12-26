import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { BEDROOM_SCENE_IDS, FIELD_PHOTO_SCENES, FIELD_PHOTO_TARGET_PAGES } from '../../src/data/fieldPhotoScenes.mjs';
import { DATA_FILE, importPhotos, matchScenes, parseReadings, READINGS_FILE, template } from '../import-field-photos.mjs';

test('every scene points at an existing article and the target is reachable', () => {
  assert.equal(new Set(FIELD_PHOTO_SCENES.map((scene) => scene.id)).size, FIELD_PHOTO_SCENES.length);
  assert.ok(new Set(FIELD_PHOTO_SCENES.map((scene) => scene.slug)).size >= FIELD_PHOTO_TARGET_PAGES);
  for (const scene of FIELD_PHOTO_SCENES) assert.ok(fs.existsSync(`src/content/blog/${scene.slug}.md`), scene.slug);
});

test('one bedroom is enough to reach the target', () => {
  const pages = new Set(FIELD_PHOTO_SCENES.filter((scene) => BEDROOM_SCENE_IDS.includes(scene.id) && scene.readings.length).map((scene) => scene.slug));
  assert.ok(pages.size >= FIELD_PHOTO_TARGET_PAGES);
});

test('site photos need a caption instead of readings', () => {
  const { ready, problems } = matchScenes(['21-a.jpg'], new Map());
  assert.deepEqual(problems, []);
  assert.deepEqual(ready[0].readings, []);
  for (const scene of FIELD_PHOTO_SCENES) assert.equal(scene.readings.length === 0, Boolean(scene.caption && scene.alt), scene.id);
});

test('published photo entries have files, readings and descriptions', () => {
  for (const entry of JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))) {
    assert.ok((entry.readings.length || entry.caption) && entry.photos.length, entry.scene);
    for (const photo of entry.photos) assert.ok(photo.alt && fs.existsSync(`public${photo.src}`), photo.src);
  }
});

test('blank sheet parses to nothing, typos and unknown rows are reported', () => {
  assert.deepEqual(parseReadings(template()), { readings: new Map(), problems: [] });
  const { readings, problems } = parseReadings('場景,量哪裡,公分\n01 臥室時鐘,鐘面中心離地,165 公分\n01 臥室時鐘,床邊到時鐘,9999\n99 沒有,量哪裡,5');
  assert.deepEqual(readings.get('01'), [{ key: '鐘面中心離地', cm: 165 }]);
  assert.equal(problems.length, 2);
});

test('photos and readings must come in pairs', () => {
  const { ready, problems } = matchScenes(['01-a.jpg', '02-a.jpg', 'IMG_1.jpg', '03-a.HEIC'], new Map([['01', [{ key: 'x', cm: 1 }]], ['04', [{ key: 'x', cm: 1 }]]]));
  assert.deepEqual(ready.map((item) => item.scene.id), ['01']);
  assert.equal(problems.length, 4);
});

test('import strips location data, resizes, updates the article date and can be repeated', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'field-photo-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const inbox = path.join(root, 'inbox');
  const article = path.join(root, 'src/content/blog/clock-placement-feng-shui.md');
  for (const directory of [inbox, path.dirname(article), path.join(root, 'src/data')]) fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(article, '---\nupdated: "2026-01-01"\n---\nbody');
  fs.writeFileSync(path.join(root, DATA_FILE), '[]');
  fs.writeFileSync(path.join(inbox, READINGS_FILE), '場景,量哪裡,公分\n01 臥室時鐘,鐘面中心離地,165');
  await sharp({ create: { width: 2000, height: 1500, channels: 3, background: '#888' } }).withExif({ IFD0: { Copyright: 'home' }, IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer().then((photo) => fs.writeFileSync(path.join(inbox, '01-a.jpg'), photo));

  assert.equal((await importPhotos({ inbox, root, date: '2027-01-02', check: true })).pages, 1);
  assert.equal(fs.readFileSync(path.join(root, DATA_FILE), 'utf8'), '[]');
  for (const date of ['2027-01-02', '2027-01-03']) assert.deepEqual((await importPhotos({ inbox, root, date })).problems, []);
  const saved = JSON.parse(fs.readFileSync(path.join(root, DATA_FILE), 'utf8'));
  assert.equal(saved.length, 1);
  assert.match(saved[0].photos[0].alt, /165 公分/);
  const meta = await sharp(fs.readFileSync(path.join(root, 'public', saved[0].photos[0].src))).metadata();
  assert.equal(meta.width, 1200);
  assert.equal(meta.exif, undefined);
  assert.match(fs.readFileSync(article, 'utf8'), /updated: "2027-01-03"/);
});
