import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), 'utf8');
const figures = {
  'mattress-height-three-options.svg': 'bedroom-mattress-height-feng-shui',
  'bed-head-outlet-section.svg': 'bedroom-bed-head-wall-power-outlet-feng-shui',
  'wardrobe-bed-aisle-section.svg': 'wardrobe-facing-bed-feng-shui',
  'bedroom-clock-head-wall-elevation.svg': 'clock-placement-feng-shui',
};

test('each bedroom diagram is labelled as a diagram and used by its article', () => {
  for (const [file, slug] of Object.entries(figures)) {
    const svg = read(`public/images/diagrams/${file}`);
    assert.match(svg, /示意圖・尺寸為文中算例，非實測/, `${file} must say it is a diagram, not a measurement`);
    assert.match(svg, /<title id="title">[^<]+<\/title>/);
    const article = read(`src/content/blog/${slug}.md`);
    assert.ok(article.includes(`(/images/diagrams/${file})`), `${slug} must show ${file}`);
    assert.match(article, new RegExp(`/images/diagrams/${file.replace('.', '\\.')}\\)\\n\\n[^\\n]*示意圖`), `${slug} must say in text that the figure is a diagram`);
  }
});

test('diagram numbers match the worked examples in the articles', () => {
  const mattress = read('src/content/blog/bedroom-mattress-height-feng-shui.md');
  for (const sum of ['30 + 25 + 3 = 58', '30 + 35 + 3', '15 + 35 + 3']) assert.ok(mattress.includes(sum), sum);
  const wardrobe = read('src/content/blog/wardrobe-facing-bed-feng-shui.md');
  for (const sum of ['270 − 60 − 152', '270 − 45 − 152', '270 − 60 − 135']) assert.ok(wardrobe.includes(sum), sum);
  const clock = read('src/content/blog/clock-placement-feng-shui.md');
  assert.ok(clock.includes('130 − 50 = 80'));
  assert.ok(clock.includes('160～180'));
  const outlet = read('src/content/blog/bedroom-bed-head-wall-power-outlet-feng-shui.md');
  assert.ok(outlet.includes('床頭與北牆之間有 10 公分的縫'));
  assert.ok(outlet.includes('床尾在 y = 215 公分'));
});
