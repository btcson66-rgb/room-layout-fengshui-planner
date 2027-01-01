import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import subsetFont from 'subset-font';
import { importPaths, isChinesePage, kaiChars, loaderScript, readingText, scriptPaths, sharedChars, unicodeRange } from '../postbuild-kai-font.mjs';

const read = (rel) => readFileSync(new URL(`../../${rel}`, import.meta.url));

test('only Chinese text uses the Kai file; Latin and digits stay in Times New Roman', () => {
  assert.deepEqual([...kaiChars('2027 年 bed，100 × 60')], ['年', '，']);
});

test('drawings, styles and scripts are not counted as reading text', () => {
  const html = '<head><title>標</title></head><body><svg><text>床</text></svg><script>"櫃"</script><style>/* 門 */</style><p>走道</p></body>';
  assert.deepEqual([...kaiChars(readingText(html))], ['走', '道']);
});

test('language and scripts are read from the page', () => {
  assert.equal(isChinesePage('<!doctype html><html data-x lang="zh-Hant-TW">'), true);
  assert.equal(isChinesePage('<!doctype html><html lang="en">'), false);
  assert.deepEqual(scriptPaths('<script type="module" src="/_astro/a.js"></script><astro-island component-url="/_astro/b.js">'), ['/_astro/a.js', '/_astro/b.js']);
  assert.deepEqual(importPaths('import{a}from"./c.js";import("./d.js");', '/_astro/a.js'), ['/_astro/c.js', '/_astro/d.js']);
});

test('ranges are compact and the shared set needs half of the pages', () => {
  assert.equal(unicodeRange(new Set(['丁', '一', '床'])), 'U+4E00-4E01,U+5E8A');
  assert.deepEqual([...sharedChars([new Set('床門'), new Set('床'), new Set('櫃')])], ['床']);
});

test('the source font covers the site and stays out of public', async () => {
  const text = [...kaiChars(read('src/content/blog/new-year-bedding-change-guide.md').toString('utf8'))].join('');
  const font = await subsetFont(read('scripts/fonts/iansui-common.woff2'), text, { targetFormat: 'woff2' });
  assert.ok(font.length > text.length * 100, 'glyphs are present');
  assert.match(read('public/fonts/OFL.txt').toString('utf8'), /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('fonts load after the page, only without a local Kai font, and mark parts as they come into view', async () => {
  const code = loaderScript([['/_astro/a.woff2', 'U+4E00'], ['/_astro/b.woff2', 'U+5E74']]).replace(/<\/?script[^>]*>/g, '');
  const run = async (localKai, failing = '') => {
    const added = [];
    const asked = [];
    const marked = [];
    let onLoad;
    let onView;
    const part = (name, font) => ({ name, font, childNodes: [{ nodeType: 3, data: name }], children: [], setAttribute: (key, value) => marked.push(`${name} ${key}=${value}`) });
    const parts = [part('intro', '"Times New Roman", serif'), part('buttons', 'Arial'), part('end', '"Times New Roman", serif')];
    const contents = { childNodes: [], children: parts, offsetHeight: 0, display: 'contents' };
    const wrapper = { childNodes: [], children: [contents], offsetHeight: 9000 };
    const main = { childNodes: [], children: [wrapper], offsetHeight: 9000 };
    class FontFace {
      constructor(family, source) { this.source = source; }
      load() {
        if (this.source.startsWith('local')) return localKai ? Promise.resolve(this) : Promise.reject(new Error('no'));
        asked.push(this.source);
        return failing && this.source.includes(failing) ? Promise.reject(new Error('network')) : Promise.resolve(this);
      }
    }
    class IntersectionObserver { constructor(callback) { onView = callback; } observe() {} unobserve() {} }
    class MutationObserver { observe() {} }
    const document = { readyState: 'loading', fonts: { add: (font) => added.push(font.source) }, querySelectorAll: () => [main] };
    const on = (type, callback) => { if (type === 'load') onLoad = callback; };
    new Function('window', 'FontFace', 'IntersectionObserver', 'MutationObserver', 'getComputedStyle', 'document', 'addEventListener', code)(
      { FontFace, IntersectionObserver }, FontFace, IntersectionObserver, MutationObserver, (element) => ({ fontFamily: element.font, display: element.display }), document, on,
    );
    assert.equal(asked.length, 0, 'nothing loads before the page');
    onLoad();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.deepEqual(marked, [], 'no text changes before it comes near the screen');
    onView?.([{ isIntersecting: true, target: parts[0] }, { isIntersecting: true, target: parts[1] }, { isIntersecting: false, target: parts[2] }]);
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { asked: asked.length, added: added.length, marked };
  };
  assert.deepEqual(await run(false), { asked: 2, added: 2, marked: ['intro data-kai=text', 'buttons data-kai='] });
  assert.deepEqual(await run(true), { asked: 0, added: 0, marked: [] });
  assert.deepEqual(await run(false, 'b.woff2'), { asked: 2, added: 0, marked: [] }, 'never mixes two fonts when a file fails');
});

test('the reading stacks name Times New Roman once, and only marked parts use the web font', () => {
  const stacks = [...read('src/styles/atelier.css').toString('utf8').matchAll(/--serif:([^;]+);/g)].map((match) => match[1].split(',').map((name) => name.trim().replace(/'/g, '')));
  assert.deepEqual(stacks.map((stack) => stack.includes('RoomFeng Kai')), [false, true]);
  for (const stack of stacks) {
    assert.equal(stack[0], 'Times New Roman');
    assert.ok(!stack.includes('Times'), 'Times repeats the same font and makes Chrome skip a web font file');
  }
});
