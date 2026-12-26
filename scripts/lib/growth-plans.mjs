// 備用上線方案（growth-plans/）的讀取、檢查與套用。
// 所有改動先在記憶體算完；任何一項不符就整批放棄，不會留下改到一半的檔案。
import fs from 'node:fs';
import path from 'node:path';

export const PLAN_ROOT = 'growth-plans';
/** 單次最多新增 3 頁（公司紅線）。 */
export const MAX_NEW_PAGES = 3;
const DATE_TOKEN = '{{DATE}}';
/** 圖片不能當文字讀寫，原樣複製。 */
const BINARY = /\.(?:png|jpe?g|webp|avif|pdf|zip)$/i;
/** 2026-12-22 建立方案機制時的文章數，與 src/data/pagination.ts 的每頁篇數。 */
export const BASELINE_ARTICLES = 90;
export const ARTICLES_PER_PAGE = 60;

/** 文章網址；/zh/blog/3/ 這種分頁不算文章。 */
export const isArticleRoute = (route) => /^\/zh\/blog\/(?!\d+\/$)[^/]+\/$/.test(route);
export const countArticles = (releases) => BASELINE_ARTICLES
  + releases.flatMap((release) => release.addedRoutes).filter(isArticleRoute).length
  - releases.flatMap((release) => release.removedRoutes).filter(isArticleRoute).length;

/** 文章數跨過每頁上限時，索引會自己多出分頁，也要算進頁數與 sitemap。 */
export function paginationRoutes(before, added) {
  const pages = (count) => Math.max(1, Math.ceil(count / ARTICLES_PER_PAGE));
  const routes = [];
  for (let page = pages(before) + 1; page <= pages(before + added); page += 1) routes.push(`/zh/blog/${page}/`);
  return routes;
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const toLf = (text) => text.replace(/\r\n/g, '\n');

export const readReleases = (root = process.cwd()) => readJson(path.join(root, PLAN_ROOT, 'releases.json'));
export const readCatalogue = (root = process.cwd()) => readJson(path.join(root, PLAN_ROOT, 'plans.json')).plans;
export const readPlan = (id, root = process.cwd()) => readJson(path.join(root, PLAN_ROOT, id, 'plan.json'));

export function listFiles(directory, base = directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  }).sort();
}

/** 日期範圍、前置方案、是否已套用。回傳不能套用的原因；空陣列代表可以。 */
export function planBlockers(entry, releases, date) {
  const applied = new Set(releases.map((release) => release.id));
  const reasons = [];
  if (applied.has(entry.id)) reasons.push(`方案 ${entry.letter} 已經套用過`);
  if (entry.notBefore && date < entry.notBefore) reasons.push(`${entry.notBefore} 之前不要套用`);
  if (entry.notAfter && date > entry.notAfter) reasons.push(`已過 ${entry.notAfter}，內容過期`);
  for (const id of entry.requires ?? []) if (!applied.has(id)) reasons.push(`要先套用 ${id}`);
  return reasons;
}

const routeOf = (file) => {
  const article = file.match(/^src\/content\/blog\/(.+)\.md$/);
  if (article) return `/zh/blog/${article[1]}/`;
  const page = file.match(/^src\/pages\/(zh|en)\/([^/[\]]+)\.astro$/);
  return page ? `/${page[1]}/${page[2]}/` : undefined;
};

/** 算出方案會寫入的檔案。problems 不為空時不得寫入。 */
export function computePlan(id, { root = process.cwd(), date }) {
  const problems = [];
  const plan = readPlan(id, root);
  const writes = new Map();
  const load = (file) => {
    if (writes.has(file)) return writes.get(file);
    const full = path.join(root, file);
    if (!fs.existsSync(full)) { problems.push(`找不到檔案 ${file}`); return undefined; }
    return toLf(fs.readFileSync(full, 'utf8'));
  };

  const source = path.join(root, PLAN_ROOT, id, 'files');
  const added = listFiles(source);
  for (const file of added) {
    if (fs.existsSync(path.join(root, file))) problems.push(`目標檔案已存在：${file}`);
    const full = path.join(source, file);
    writes.set(file, BINARY.test(file) ? fs.readFileSync(full) : toLf(fs.readFileSync(full, 'utf8')).replaceAll(DATE_TOKEN, date));
  }

  for (const { file, find, linePrefix, replace } of plan.replacements ?? []) {
    const text = load(file);
    if (text === undefined) continue;
    // linePrefix：換掉整行。標題可能先被別的方案改過，不能要求原文一字不差。
    if (linePrefix) {
      const lines = text.split('\n');
      const hits = lines.flatMap((line, index) => (line.startsWith(linePrefix) ? [index] : []));
      if (hits.length !== 1) { problems.push(`${file} 有 ${hits.length} 行以「${linePrefix}」開頭，必須剛好 1 行`); continue; }
      lines[hits[0]] = replace.replaceAll(DATE_TOKEN, date);
      writes.set(file, lines.join('\n'));
      continue;
    }
    const count = text.split(find).length - 1;
    if (count !== 1) { problems.push(`${file} 找到 ${count} 處「${find.slice(0, 40)}」，必須剛好 1 處`); continue; }
    writes.set(file, text.replace(find, () => replace.replaceAll(DATE_TOKEN, date)));
  }

  for (const file of plan.touch ?? []) {
    const text = load(file);
    if (text === undefined) continue;
    // 文章的日期在 frontmatter，工具頁的在 <ArticleByline dateModified="…">。
    const [pattern, value] = file.endsWith('.astro')
      ? [/(<ArticleByline[^>]*dateModified=")\d{4}-\d{2}-\d{2}"/, `$1${date}"`]
      : [/^updated: "?\d{4}-\d{2}-\d{2}"?$/m, `updated: "${date}"`];
    if (!pattern.test(text)) { problems.push(`${file} 沒有更新日期`); continue; }
    writes.set(file, text.replace(pattern, value));
  }

  const addedRoutes = plan.addedRoutes ?? [];
  const fileRoutes = added.map(routeOf).filter(Boolean).sort();
  if (JSON.stringify([...addedRoutes].sort()) !== JSON.stringify(fileRoutes)) problems.push(`addedRoutes 與 files 內的文章不一致：${fileRoutes.join(', ')}`);
  if (addedRoutes.length > MAX_NEW_PAGES) problems.push(`一次最多新增 ${MAX_NEW_PAGES} 頁`);
  for (const [file, text] of writes) if (text.includes(DATE_TOKEN)) problems.push(`${file} 還有未替換的日期`);
  if (writes.size === 0) problems.push('方案沒有任何改動');
  return { plan, writes, addedRoutes, problems };
}

/** 「**重點。**後面接字」這種寫法 Markdown 不會變粗體，星號會直接露在頁面上。標點要放到 ** 外面。 */
export function brokenBold(markdown) {
  return markdown.split('\n').flatMap((line) => {
    const parts = line.split('**');
    if (parts.length % 2 === 0) return [line];
    return parts.filter((part, index) => index % 2 === 1 && part
      && ((/[\p{P}\p{S}]$/u.test(part) && /^[^\s\p{P}\p{S}]/u.test(parts[index + 1]))
        || (/^[\p{P}\p{S}]/u.test(part) && /[^\s\p{P}\p{S}]$/u.test(parts[index - 1]))));
  });
}
