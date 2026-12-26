/**
 * 把老闆拍的實拍照片與捲尺數字放上對應的文章。
 *   node scripts/import-field-photos.mjs <資料夾> --template   產生空白數字表
 *   node scripts/import-field-photos.mjs <資料夾> --check      只檢查，不寫檔
 *   node scripts/import-field-photos.mjs <資料夾> [--date YYYY-MM-DD]
 * 資料夾放在 repo 外面：這個 repo 是公開的，原始照片帶有拍攝地點。
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { FIELD_PHOTO_SCENES, FIELD_PHOTO_TARGET_PAGES } from '../src/data/fieldPhotoScenes.mjs';

export const READINGS_FILE = '數字.csv';
export const DATA_FILE = 'src/data/fieldPhotos.json';
const PHOTO_DIR = 'public/field-photos';
const MIN_WIDTH = 640;
const byId = new Map(FIELD_PHOTO_SCENES.map((scene) => [scene.id, scene]));

/** 給老闆填的空白表；加 BOM，Excel 才不會亂碼。 */
export const template = () => `\uFEFF${['場景,量哪裡,公分', ...FIELD_PHOTO_SCENES.flatMap((scene) => scene.readings.map(({ key }) => `${scene.id} ${scene.title},${key},`))].join('\r\n')}\r\n`;

/** 沒填的欄位略過；超出合理範圍的當成打錯。 */
export function parseReadings(csv) {
  const readings = new Map();
  const problems = [];
  csv.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, index) => {
    const [name = '', key = '', value = ''] = line.split(',').map((cell) => cell.trim());
    if (index === 0 || !value) return;
    const spec = byId.get(name.slice(0, 2))?.readings.find((reading) => reading.key === key);
    const cm = Number(value.replace(/\s*(公分|cm)$/i, ''));
    if (!spec) problems.push(`第 ${index + 1} 行對不到場景：${name}／${key}`);
    else if (!(cm >= spec.min && cm <= spec.max)) problems.push(`${name}「${key}」填了 ${value}，應該在 ${spec.min} 到 ${spec.max} 公分之間`);
    else readings.set(name.slice(0, 2), [...(readings.get(name.slice(0, 2)) ?? []), { key, cm }]);
  });
  return { readings, problems };
}

/** 照片與數字都有的場景才上頁。 */
export function matchScenes(names, readings) {
  const photos = new Map();
  const problems = [];
  for (const name of [...names].sort()) {
    const [, id, letter, type] = name.match(/^(\d{2})-([a-c])\.(jpe?g|png|webp|heic|heif)$/i) ?? [];
    if (!byId.has(id)) problems.push(`檔名看不懂：${name}（要像 01-a.jpg）`);
    else if (/^hei/i.test(type)) problems.push(`${name} 是 iPhone 的 HEIC 格式，請先轉成 JPG`);
    else photos.set(id, [...(photos.get(id) ?? []), { name, letter: letter.toLowerCase() }]);
  }
  const needsReadings = (id) => byId.get(id).readings.length > 0;
  for (const id of photos.keys()) if (needsReadings(id) && !readings.has(id)) problems.push(`${id} 有照片，沒有填數字`);
  for (const id of readings.keys()) if (!photos.has(id)) problems.push(`${id} 有數字，沒有照片`);
  return { ready: [...photos].filter(([id]) => readings.has(id) || !needsReadings(id)).map(([id, files]) => ({ scene: byId.get(id), files, readings: readings.get(id) ?? [] })), problems };
}

/** 工地場景的 alt 可以是一句話，或照檔名字母分開寫。 */
export const altText = (scene, readings, letter = 'a') => scene.alt?.[letter] ?? scene.alt ?? `${scene.title}實拍，捲尺量到${readings.map(({ key, cm }) => `${key} ${cm} 公分`).join('、')}`;

export async function importPhotos({ inbox, root = process.cwd(), date, check = false }) {
  const { readings, problems } = parseReadings(fs.readFileSync(path.join(inbox, READINGS_FILE), 'utf8'));
  const matched = matchScenes(fs.readdirSync(inbox).filter((name) => /\.(jpe?g|png|webp|heic|heif)$/i.test(name)), readings);
  problems.push(...matched.problems);
  const entries = [];
  const images = [];
  for (const { scene, files, readings: values } of matched.ready) {
    const photos = [];
    for (const { name, letter } of files) {
      const { data, info } = await sharp(fs.readFileSync(path.join(inbox, name))).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      if (info.width < MIN_WIDTH) { problems.push(`${name} 只有 ${info.width} 像素寬，至少要 ${MIN_WIDTH}`); continue; }
      const file = `${scene.slug}-${letter}.webp`;
      images.push({ file, data });
      photos.push({ src: `/field-photos/${file}`, width: info.width, height: info.height, alt: altText(scene, values, letter) });
    }
    if (photos.length) entries.push({ scene: scene.id, slug: scene.slug, title: scene.title, ...(scene.caption && { caption: scene.caption }), measuredOn: date, readings: values, photos });
  }
  const dataPath = path.join(root, DATA_FILE);
  const kept = JSON.parse(fs.readFileSync(dataPath, 'utf8')).filter((old) => !entries.some((entry) => entry.scene === old.scene));
  const all = [...kept, ...entries].sort((a, b) => a.scene.localeCompare(b.scene));
  if (!check && !problems.length) {
    fs.mkdirSync(path.join(root, PHOTO_DIR), { recursive: true });
    for (const { file, data } of images) fs.writeFileSync(path.join(root, PHOTO_DIR, file), data);
    fs.writeFileSync(dataPath, `${JSON.stringify(all, null, 2)}\n`);
    for (const { slug } of entries) {
      const article = path.join(root, `src/content/blog/${slug}.md`);
      fs.writeFileSync(article, fs.readFileSync(article, 'utf8').replace(/^updated: .*$/m, `updated: "${date}"`));
    }
  }
  return { entries, problems, pages: new Set(all.map((entry) => entry.slug)).size };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [inbox, ...flags] = process.argv.slice(2);
  const date = flags.includes('--date') ? flags[flags.indexOf('--date') + 1] : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  if (!inbox || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.error('用法：node scripts/import-field-photos.mjs <資料夾> [--template|--check] [--date YYYY-MM-DD]'); process.exit(1); }
  if (flags.includes('--template')) {
    fs.mkdirSync(inbox, { recursive: true });
    fs.writeFileSync(path.join(inbox, READINGS_FILE), template(), { flag: 'wx' });
    console.log(`已建立 ${path.join(inbox, READINGS_FILE)}`);
  } else {
    const check = flags.includes('--check');
    const { entries, problems, pages } = await importPhotos({ inbox, date, check });
    if (problems.length) { console.error(`沒有寫入：\n- ${problems.join('\n- ')}`); process.exit(1); }
    console.log(`${check ? '檢查通過' : '已放上'}：${entries.map((entry) => `${entry.scene} ${entry.title}`).join('、')}\n有實拍的頁面 ${pages}／${FIELD_PHOTO_TARGET_PAGES}`);
  }
}
