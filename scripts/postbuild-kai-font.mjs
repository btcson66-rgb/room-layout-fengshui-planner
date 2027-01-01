/**
 * Give phones a Kai font. Windows and macOS have one (標楷體, BiauKai); iPhone and Android do not.
 *
 * A full Chinese font is several megabytes, so after each build every Chinese page gets two small files:
 * the characters most pages share (cached between pages) and the rest of that page's own characters.
 * A short script in the page loads them after the page itself, so they never compete with the main picture,
 * and shows them together, so a line never mixes two fonts while loading. Browsers that already have a Kai
 * font download nothing.
 */
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import subsetFont from 'subset-font';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SOURCE = join(root, 'scripts/fonts/iansui-common.woff2');
const FAMILY = 'RoomFeng Kai';
const SHARED_FROM = 0.5;

const KAI = /[\u3001-\u3029\u3105-\u3129\u4e00-\u9fff\uff01-\uff5e]/g;

/** Chinese characters and full-width punctuation. Latin letters and digits stay in Times New Roman. */
export const kaiChars = (text) => new Set(text.match(KAI) ?? []);

/** Text a visitor can see in the Kai font: drawings keep their sans labels. */
export const readingText = (html) => html
  .slice(Math.max(0, html.indexOf('<body')))
  .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
  .replace(/<[^>]+>/g, ' ');

export const isChinesePage = (html) => /<html[^>]*\blang="zh/.test(html);

/** Scripts write results into the page, so their Chinese text counts too. */
export const scriptPaths = (html) => [...new Set([...html.matchAll(/(?:src|component-url|renderer-url)="(\/_astro\/[^"]+\.js)"/g)].map((match) => match[1]))];

export const importPaths = (code, from) => [...code.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+\.js)["']/g)]
  .map((match) => posix.join(posix.dirname(from), match[1]));

export const unicodeRange = (chars) => {
  const spans = [];
  for (const point of [...chars].map((char) => char.codePointAt(0)).sort((a, b) => a - b)) {
    const last = spans.at(-1);
    if (last && point === last[1] + 1) last[1] = point;
    else spans.push([point, point]);
  }
  const hex = (point) => point.toString(16).toUpperCase();
  return spans.map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(',');
};

/** Characters on at least half of the pages go into the shared file. */
export const sharedChars = (pages) => {
  const counts = new Map();
  for (const chars of pages) for (const char of chars) counts.set(char, (counts.get(char) ?? 0) + 1);
  return new Set([...counts].filter(([, count]) => count >= pages.length * SHARED_FROM).map(([char]) => char).sort());
};

/** Full and PostScript names of the Kai fonts that come before 'RoomFeng Kai' in --serif (src/styles/atelier.css). */
const LOCAL_KAI = ['DFKai-SB', '標楷體', 'BiauKaiTC-Regular', 'BiauKai', 'STKaitiTC-Regular'];

/** faces = [[url, unicodeRange], ...] */
export const loaderScript = (faces) => `<script data-kai-font>(function(){var f=${JSON.stringify(faces)};function go(){if(!window.FontFace||!Promise.any)return;Promise.any(${JSON.stringify(LOCAL_KAI)}.map(function(n){return new FontFace("kai-check",'local("'+n+'")').load()})).catch(function(){return Promise.all(f.map(function(x){return new FontFace("${FAMILY}","url("+x[0]+")",{unicodeRange:x[1]}).load()})).then(function(a){a.forEach(function(x){document.fonts.add(x)})})}).catch(function(){})}document.readyState==="complete"?go():addEventListener("load",go)})()</script>`;

async function main() {
  const source = await readFile(SOURCE);
  const scripts = new Map();
  const readScript = (path) => {
    if (!scripts.has(path)) scripts.set(path, readFile(join(dist, path), 'utf8').catch(() => ''));
    return scripts.get(path);
  };
  const scriptText = async (html) => {
    const queue = scriptPaths(html);
    const seen = new Set(queue);
    let text = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].filter((match) => !match[0].includes('ld+json')).map((match) => match[1]).join('');
    while (queue.length) {
      const path = queue.pop();
      const code = await readScript(path);
      text += code;
      for (const next of importPaths(code, path)) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
    return text;
  };

  const files = (await readdir(dist, { recursive: true })).filter((file) => file.endsWith('.html')).sort();
  const pages = [];
  for (const file of files) {
    const html = await readFile(join(dist, file), 'utf8');
    if (!isChinesePage(html) || html.includes('<script data-kai-font>')) continue;
    pages.push({ file, html, chars: kaiChars(readingText(html) + await scriptText(html)) });
  }
  if (!pages.length) throw new Error('postbuild-kai-font: no Chinese pages found in dist');

  await mkdir(join(dist, '_astro'), { recursive: true });
  const made = new Map();
  let bytes = 0;
  const cut = async (chars, label) => {
    const text = [...chars].sort().join('');
    if (!made.has(text)) {
      const font = await subsetFont(source, text, { targetFormat: 'woff2' });
      const url = `/_astro/kai-${label}.${createHash('sha256').update(font).digest('hex').slice(0, 10)}.woff2`;
      await writeFile(join(dist, url), font);
      bytes += font.length;
      made.set(text, { url, size: font.length });
    }
    return made.get(text);
  };

  const shared = sharedChars(pages.map((page) => page.chars));
  const common = await cut(shared, 'common');
  const weights = [];
  for (const page of pages) {
    const own = new Set([...page.chars].filter((char) => !shared.has(char)));
    const faces = [[common.url, unicodeRange(shared)]];
    let weight = common.size;
    if (own.size) {
      const font = await cut(own, 'page');
      faces.push([font.url, unicodeRange(own)]);
      weight += font.size;
    }
    weights.push(weight);
    await writeFile(join(dist, page.file), page.html.replace('</body>', () => `${loaderScript(faces)}</body>`));
  }
  weights.sort((a, b) => a - b);
  const kb = (value) => Math.round(value / 1024);
  console.log(`[postbuild-kai-font] ${pages.length} pages; shared file ${kb(common.size)} KB (${shared.size} characters); first visit median ${kb(weights[weights.length >> 1])} KB, largest ${kb(weights.at(-1))} KB; ${kb(bytes)} KB written`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
