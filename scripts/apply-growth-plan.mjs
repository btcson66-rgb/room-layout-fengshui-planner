/**
 * 套用一個備用上線方案。
 *   node scripts/apply-growth-plan.mjs <id 或字母> [--check] [--date YYYY-MM-DD] [--offline]
 * --check 只檢查，不寫檔。套用後照 growth-plans/README.md 跑 build、preflight、開 PR。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { computePlan, countArticles, isArticleRoute, paginationRoutes, planBlockers, PLAN_ROOT, readCatalogue, readReleases } from './lib/growth-plans.mjs';
import { ROOMFENG_RELEASE_AUTHORITY } from './release-authority.mjs';
import { redirects } from '../src/data/redirects.mjs';

const args = process.argv.slice(2);
const option = (name) => { const index = args.indexOf(name); return index === -1 ? undefined : args[index + 1]; };
const dateOption = option('--date');
const name = args.find((arg) => !arg.startsWith('--') && arg !== dateOption);
const checkOnly = args.includes('--check');
const taipeiToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
const date = dateOption ?? taipeiToday;
const stop = (reasons) => { console.error(`沒有套用：\n- ${reasons.join('\n- ')}`); process.exit(1); };

if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) stop([`日期格式錯誤：${date}`]);
const catalogue = readCatalogue();
const entry = catalogue.find((plan) => plan.id === name || plan.letter === name?.toUpperCase());
if (!entry) stop([`沒有這個方案：${name ?? '（未指定）'}。可用：${catalogue.map((plan) => `${plan.letter}=${plan.id}`).join(', ')}`]);
if (entry.runbook) stop([`方案 ${entry.letter} 是操作手冊，請照 ${entry.runbook} 執行`]);

const releases = readReleases();
const result = computePlan(entry.id, { date });
const problems = [...planBlockers(entry, releases, date), ...result.problems];
const addedRoutes = [...result.addedRoutes, ...paginationRoutes(countArticles(releases), result.addedRoutes.filter(isArticleRoute).length)];
const redirected = new Set(redirects.map((redirect) => redirect.from));
for (const route of addedRoutes) if (redirected.has(route)) problems.push(`${route} 目前是轉址來源，會和新頁面衝突；先處理 redirects 或調整每頁篇數`);
if (!checkOnly && execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim()) problems.push('工作目錄有未提交的修改，先提交再套用');

const { buildPages, sitemapUrls } = ROOMFENG_RELEASE_AUTHORITY;
if (!args.includes('--offline')) {
  // 上一個方案還沒部署完就疊下一個，部署後的檢查會對不上。
  const response = await fetch('https://roomfeng.win/sitemap-0.xml', { signal: AbortSignal.timeout(30_000) });
  const live = ((await response.text()).match(/<loc>/g) ?? []).length;
  if (!response.ok || live !== sitemapUrls) problems.push(`線上 sitemap 是 ${live} 個網址，程式碼記錄 ${sitemapUrls}；先確認上一次部署完成`);
}
if (problems.length) stop(problems);

const files = [...result.writes.keys()];
if (checkOnly) {
  console.log(`方案 ${entry.letter}（${entry.id}）可以套用：${files.length} 個檔案，新增 ${result.addedRoutes.length} 頁`);
} else {
  for (const [file, text] of result.writes) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  releases.push({ id: entry.id, appliedOn: date, previousBuildPages: buildPages, previousSitemapUrls: sitemapUrls, addedRoutes, removedRoutes: [] });
  fs.writeFileSync(path.join(PLAN_ROOT, 'releases.json'), `${JSON.stringify(releases, null, 2)}\n`);
  console.log(`已套用方案 ${entry.letter}（${entry.id}）：\n- ${files.join('\n- ')}\n新增 ${result.addedRoutes.length} 頁；頁數 ${buildPages} → ${buildPages + addedRoutes.length}，sitemap ${sitemapUrls} → ${sitemapUrls + addedRoutes.length}`);
}
