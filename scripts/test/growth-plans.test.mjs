import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { redirects } from '../../src/data/redirects.mjs';
import { ARTICLES_PER_PAGE, brokenBold, computePlan, countArticles, isArticleRoute, MAX_NEW_PAGES, paginationRoutes, PLAN_ROOT, planBlockers, readCatalogue, readReleases } from '../lib/growth-plans.mjs';

const catalogue = readCatalogue();
const releases = readReleases();
const applied = new Set(releases.map((release) => release.id));
const waiting = catalogue.filter((plan) => !applied.has(plan.id) && !plan.runbook);

test('catalogue ids and letters are unique and every plan has its files', () => {
  assert.equal(new Set(catalogue.map((plan) => plan.id)).size, catalogue.length);
  assert.equal(new Set(catalogue.map((plan) => plan.letter)).size, catalogue.length);
  for (const plan of catalogue) {
    assert.ok(plan.title && plan.say, plan.id);
    assert.ok(fs.existsSync(plan.runbook ?? path.join(PLAN_ROOT, plan.id, 'plan.json')), plan.id);
    for (const id of plan.requires ?? []) assert.ok(catalogue.some((other) => other.id === id), `${plan.id} requires ${id}`);
  }
  // kind: 'tools' 是直接寫在程式碼裡的新工具，不走備用方案。
  for (const release of releases) assert.ok(release.kind === 'tools' || catalogue.some((plan) => plan.id === release.id), release.id);
});

// 之後有人改到方案要用的段落時，CI 會在這裡失敗，不會等到要上線那天才發現。
for (const entry of waiting) {
  test(`prepared plan ${entry.letter} still applies to the current tree`, () => {
    const { problems, addedRoutes, writes } = computePlan(entry.id, { date: entry.notBefore ?? '2027-01-01' });
    assert.deepEqual(problems, []);
    assert.ok(addedRoutes.length <= MAX_NEW_PAGES);
    const sources = new Set(redirects.map((redirect) => redirect.from));
    for (const route of addedRoutes) {
      assert.ok(!sources.has(route), `${route} is a redirect source`);
      const slug = route.split('/').at(-2);
      if (!isArticleRoute(route)) {
        // 工具頁：頁面檔在、其他檔案有連過來就好；內容由方案自己帶的測試檢查。
        const page = `src/pages${route.slice(0, -1)}.astro`;
        assert.ok(writes.get(page)?.includes(`'${route}'`), `${page} is missing its canonical path`);
        for (const hub of ['src/data/hubs.ts', 'src/pages/index.astro', 'public/llms.txt']) assert.ok(writes.get(hub)?.includes(route), `${hub} does not list ${route}`);
        continue;
      }
      const text = writes.get(`src/content/blog/${slug}.md`);
      const length = text.split(/^---\s*$/m).slice(2).join('').replace(/\s/g, '').length;
      assert.ok(length >= 1800, `${slug}: ${length} characters`);
      assert.deepEqual(brokenBold(text), [], slug);
      assert.ok(writes.get('src/data/contentQuality.mjs')?.includes(`'${slug}'`), `${slug} is not in the approved list`);
      assert.ok([...writes].some(([file, value]) => !file.endsWith(`${slug}.md`) && value.includes(`/zh/blog/${slug}/`)), `${slug} has no internal link`);
    }
  });
}

test('article counting ignores pagination and predicts the extra index page', () => {
  assert.match(fs.readFileSync('src/data/pagination.ts', 'utf8'), new RegExp(`BLOG_PAGE_SIZE = ${ARTICLES_PER_PAGE};`));
  assert.equal(isArticleRoute('/zh/blog/3/'), false);
  assert.equal(isArticleRoute('/zh/blog/5-ping-room/'), true);
  assert.equal(countArticles([{ addedRoutes: ['/zh/blog/a/', '/zh/blog/3/', '/zh/tool/'], removedRoutes: [] }]), 91);
  assert.deepEqual(paginationRoutes(118, 2), []);
  assert.deepEqual(paginationRoutes(119, 2), ['/zh/blog/3/']);
  assert.deepEqual(paginationRoutes(121, 2), []);
});

test('linePrefix replaces the whole line and needs exactly one match', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'growth-plan-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'growth-plans/p'), { recursive: true });
  fs.writeFileSync(path.join(root, 'a.txt'), 'title: old\nbody\nbody');
  const plan = (linePrefix) => fs.writeFileSync(path.join(root, 'growth-plans/p/plan.json'), JSON.stringify({ replacements: [{ file: 'a.txt', linePrefix, replace: 'title: new' }] }));
  plan('title: ');
  assert.equal(computePlan('p', { root, date: '2027-01-01' }).writes.get('a.txt'), 'title: new\nbody\nbody');
  plan('body');
  assert.match(computePlan('p', { root, date: '2027-01-01' }).problems.join(), /有 2 行/);
});

test('planBlockers covers date window, prerequisites and repeat runs', () => {
  const entry = { id: 'x', letter: 'X', notBefore: '2027-02-11', notAfter: '2027-03-01', requires: ['y'] };
  assert.equal(planBlockers(entry, [{ id: 'y' }], '2027-02-11').length, 0);
  assert.match(planBlockers(entry, [{ id: 'y' }], '2027-02-10')[0], /之前/);
  assert.match(planBlockers(entry, [{ id: 'y' }], '2027-03-02')[0], /過期/);
  assert.match(planBlockers(entry, [], '2027-02-11')[0], /先套用/);
  assert.match(planBlockers(entry, [{ id: 'y' }, { id: 'x' }], '2027-02-11')[0], /已經套用/);
});

test('computePlan rejects ambiguous anchors, existing targets and undeclared pages', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'growth-plan-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
  write('a.txt', 'one two two');
  write('src/content/blog/new.md', 'exists');
  write('growth-plans/p/files/src/content/blog/new.md', '{{DATE}}');
  write('growth-plans/p/plan.json', JSON.stringify({ replacements: [{ file: 'a.txt', find: 'two', replace: 'x' }] }));
  const bad = computePlan('p', { root, date: '2027-01-01' }).problems.join('\n');
  assert.match(bad, /已存在/);
  assert.match(bad, /找到 2 處/);
  assert.match(bad, /不一致/);
  fs.rmSync(path.join(root, 'src'), { recursive: true });
  write('growth-plans/p/plan.json', JSON.stringify({ addedRoutes: ['/zh/blog/new/'], replacements: [{ file: 'a.txt', find: 'one', replace: '$& {{DATE}}' }] }));
  const good = computePlan('p', { root, date: '2027-01-01' });
  assert.deepEqual(good.problems, []);
  assert.equal(good.writes.get('a.txt'), '$& 2027-01-01 two two');
  assert.equal(good.writes.get('src/content/blog/new.md'), '2027-01-01');
});

test('a tool-page plan keeps images byte for byte and moves the byline date', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'growth-plan-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, data) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), data); };
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0x00]);
  write('src/pages/zh/old.astro', '<ArticleByline lang="zh" datePublished="2026-06-28" dateModified="2026-12-24" />');
  write('growth-plans/p/files/public/a.png', png);
  write('growth-plans/p/files/src/pages/zh/new-tool.astro', "'{{DATE}}'");
  write('growth-plans/p/plan.json', JSON.stringify({ addedRoutes: ['/zh/new-tool/'], touch: ['src/pages/zh/old.astro'] }));
  const { problems, writes } = computePlan('p', { root, date: '2027-01-01' });
  assert.deepEqual(problems, []);
  assert.deepEqual(writes.get('public/a.png'), png);
  assert.equal(writes.get('src/pages/zh/old.astro'), '<ArticleByline lang="zh" datePublished="2026-06-28" dateModified="2027-01-01" />');
});

test('brokenBold finds bold text that Markdown would print as asterisks', () => {
  assert.deepEqual(brokenBold('**先量門。**再買'), ['先量門。']);
  assert.deepEqual(brokenBold('前面**「上聯」**在右'), ['「上聯」', ]);
  assert.deepEqual(brokenBold('**先量門**。再買\n- **電線**：檢查\n**結尾。**'), []);
});
