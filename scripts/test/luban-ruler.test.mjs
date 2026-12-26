import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  analyzeRuler, CM_PER, describeCautions, describeRanges, describeUnits, MAX_CM, nearestEdge, readRuler, redRanges, renderTapeSvg,
  RULER_DEFAULT, RULERS, steadyRange, toCm, validateRuler,
} from '../../src/scripts/lubanRuler.ts';

const { luban, dinglan } = RULERS;
const ask = (length, more = {}) => ({ ...RULER_DEFAULT, length, ...more });
const upper = (cm, cycle) => readRuler(luban, cm, cycle);
const lower = (cm, cycle) => readRuler(dinglan, cm, cycle);
const near = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
/** 用讀字的函式逐公釐問，不經過範圍的程式。 */
const isRed = { home: (cm) => upper(cm).red, tablet: (cm) => lower(cm).red, altar: (cm) => upper(cm).red && lower(cm).red };
const clean = (svg) => {
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|(?:width|height|r)="-/);
  assert.match(svg, /role="img" aria-label="[^"]+"/);
};
const cleanLines = (lines) => { for (const line of lines) assert.doesNotMatch(line.title + line.text, /NaN|undefined|null|Infinity|\d\.\d{3}/, line.text); };

test('both rulers carry the published order, colours and small characters', () => {
  assert.equal(luban.cells.map((cell) => cell.big).join(''), '財病離義官劫害本');
  assert.equal(dinglan.cells.map((cell) => cell.big).join(''), '丁害旺苦義官死興失財');
  assert.equal(luban.cells.filter((cell) => cell.red).map((cell) => cell.big).join(''), '財義官本');
  assert.equal(dinglan.cells.filter((cell) => cell.red).map((cell) => cell.big).join(''), '丁旺義官興財');
  for (const ruler of [luban, dinglan]) for (const cell of ruler.cells) {
    assert.equal(cell.small.length, 4);
    for (const pair of cell.small) assert.equal([...pair].length, 2);
  }
});

test('every segment starts on its boundary and ends just before the next one', () => {
  for (const ruler of [luban, dinglan]) {
    const count = ruler.cells.length;
    const step = ruler.cycle / count / 4;
    for (let slot = 0; slot * step < MAX_CM; slot += 1) {
      const cell = ruler.cells[Math.floor(slot / 4) % count];
      for (const cm of [slot * step, (slot + 0.5) * step, (slot + 1) * step - 1e-4]) {
        const reading = readRuler(ruler, cm);
        assert.deepEqual([reading.big, reading.small, reading.red], [cell.big, cell.small[slot % 4], cell.red], `${ruler.name} ${cm}`);
      }
    }
  }
});

test('both ends of a cycle join up', () => {
  for (const turn of [0, 1, 6]) {
    const [a, b] = [turn * 42.9, turn * 38.8];
    assert.deepEqual([upper(a).small, upper(a + 42.89).small, upper(a + 42.9).small], ['財德', '興旺', '財德']);
    assert.deepEqual([upper(a + 42.89).big, upper(a + 42.9).big], ['本', '財']);
    assert.deepEqual([lower(b).small, lower(b + 38.79).small, lower(b + 38.8).small], ['福星', '財德', '福星']);
    assert.deepEqual([lower(b + 38.79).big, lower(b + 38.8).big], ['財', '丁']);
  }
});

test('Taiwanese cun and inches convert to centimetres', () => {
  near(toCm(33, 'cun'), 100);
  near(toCm(29.7, 'cun'), 90);
  near(toCm(10, 'inch'), 25.4);
  near(toCm(90, 'cm'), 90);
  assert.equal(describeUnits(90), '90 公分 ＝ 29.7 台寸 ＝ 35.43 英吋');
  for (const unit of Object.keys(CM_PER)) assert.deepEqual(analyzeRuler(ask(90 / CM_PER[unit], { unit })).readings.map((item) => item.small), ['迎福', '失脫']);
});

test('printed red ranges hold every red millimetre and nothing else', () => {
  for (const use of ['home', 'tablet', 'altar']) {
    const ranges = redRanges(use, 310);
    for (let mm = 1; mm <= 3000; mm += 1) {
      const cm = mm / 10;
      assert.equal(ranges.some((range) => range.low <= cm && cm <= range.high), isRed[use](cm), `${use} ${cm}`);
    }
  }
});

test('the nearest red sizes match a millimetre-by-millimetre search', () => {
  for (const use of ['home', 'tablet', 'altar']) for (let mm = 60; mm <= 3000; mm += 7) {
    const cm = mm / 10;
    const { current, below, above } = analyzeRuler(ask(cm, { use }));
    assert.equal(Boolean(current), isRed[use](cm), `${use} ${cm}`);
    let down = mm; while (down > 0 && isRed[use](down / 10)) down -= 1; while (down > 0 && !isRed[use](down / 10)) down -= 1;
    let up = mm; while (isRed[use](up / 10)) up += 1; while (!isRed[use](up / 10)) up += 1;
    if (down > 0) near(below.high, down / 10);
    near(above.low, up / 10);
  }
});

test('a size limit lists every usable range, largest first, and none beyond it', () => {
  for (const use of ['home', 'tablet', 'altar']) for (const max of [1, 5.4, 60, 90, 95, 151.3, 300]) {
    const { usable, steady } = analyzeRuler(ask(100, { use, max }));
    for (let mm = 1; mm <= 3100; mm += 1) {
      const cm = mm / 10;
      assert.equal(usable.some((range) => range.low <= cm && cm <= range.high), cm <= max && isRed[use](cm), `${use} ${max} ${cm}`);
    }
    usable.forEach((range, index) => { if (index) assert.ok(range.high < usable[index - 1].low); });
    if (steady) assert.ok(steady.high <= max);
  }
  const inCun = analyzeRuler({ length: 29.7, unit: 'cun', use: 'home', max: 33 });
  near(inCun.maxCm, 100);
  assert.equal(inCun.usable[0].high, 91.1);
  assert.match(describeRanges(ask(90, { max: 95 }), analyzeRuler(ask(90, { max: 95 })))[0].text, /^由大到小是 80\.5 到 91\.1、59\.0 到 69\.7、/);
});

test('the cautious range stays red on the other common cycle and clear of the edges', () => {
  for (const use of ['home', 'tablet', 'altar']) for (const range of redRanges(use, 300)) {
    const steady = steadyRange(use, range);
    if (!steady) continue;
    assert.ok(steady.low >= range.low && steady.high <= range.high);
    for (const cm of [steady.low, steady.high]) {
      if (use !== 'tablet') assert.ok(upper(cm).red && upper(cm, 42.7).red, `${use} ${cm}`);
      if (use !== 'home') assert.ok(lower(cm).red && lower(cm, 39).red, `${use} ${cm}`);
      if (cm && use !== 'tablet' && nearestEdge(luban, cm).gap < 0.199) assert.ok(nearestEdge(luban, cm).other.red);
    }
  }
});

test('cautions appear within 2 mm of an edge or when another cycle changes the word', () => {
  assert.deepEqual(describeCautions(analyzeRuler(ask(90))), []);
  const [line] = describeCautions(analyzeRuler(ask(91)));
  assert.equal(line.text, '離「病」的界線只有 1.6 公釐，量的時候差一點就會變成黑字。用一輪 42.7 公分的尺量，會落在「病」，變成黑字。');
  for (let mm = 10; mm <= 3000; mm += 1) {
    const cm = mm / 10;
    const text = describeCautions(analyzeRuler(ask(cm))).filter((item) => item.title.startsWith('魯班尺')).map((item) => item.text).join('');
    const close = Math.min(...Array.from({ length: 60 }, (_, index) => Math.abs((index + 1) * 5.3625 - cm))) <= 0.2 + 1e-9;
    assert.equal(/界線/.test(text), close, `${cm} ${text}`);
    assert.equal(/會落在/.test(text), upper(cm).big !== upper(cm, 42.7).big, `${cm} ${text}`);
  }
});

test('drawings and sentences stay clean, and bad input is refused', () => {
  for (const use of ['home', 'tablet', 'altar']) for (const max of [Number.NaN, 1, 95]) for (const length of [1, 5.3625, 38.8, 42.9, 75, 90.123, 152, 299.97, 600]) {
    const input = ask(length, { use, max });
    assert.equal(validateRuler(input), '');
    const result = analyzeRuler(input);
    for (const reach of [undefined, 22]) clean(renderTapeSvg(result, reach));
    cleanLines(describeRanges(input, result));
    cleanLines(describeCautions(result));
  }
  assert.match(renderTapeSvg(analyzeRuler(ask(90))), /aria-label="捲尺停在 90 公分：魯班尺「財」迎福，紅字；丁蘭尺「苦」失脫，黑字"/);
  assert.match(validateRuler(ask(Number.NaN)), /長度/);
  assert.match(validateRuler(ask(0)), /1 到 600/);
  assert.match(validateRuler(ask(300, { unit: 'inch' })), /1 到 600/);
  assert.match(validateRuler(ask(90, { max: -2 })), /留空白/);
});

test('every number quoted in the page text agrees with the function', () => {
  const page = readFileSync(new URL('../../src/pages/zh/luban-ruler.astro', import.meta.url), 'utf8');
  const [, script, body] = page.split(/^---$/m);
  const prose = `${script.match(/const description = '[^']+'/)[0]}\n${script.match(/const faq = \[[\s\S]+?\n\];/)[0]}\n${body.split('<style>')[0]
    .replace(/<\/?[a-zA-Z][^<>]*?(?:=>[^<>]*)*>/g, '').replace(/\{[^{}]*\}/g, '')}`;
  const chi = (value) => toCm(value * 10, 'cun');
  const altar = [2.2, 2.9, 3.58, 4.2, 4.38, 5.1, 5.8, 6.3, 7].map(chi);
  const edge = (cells, cycle) => cells * cycle / 8;
  const claims = [
    ['300 公分內對照表', () => near(redRanges('home', 299).at(-1).high, 300.2)],
    ['300 公分以內', () => near(redRanges('home', 299).at(-1).high, 300.2)],
    ['5.3 公分以內也是「財」', () => { assert.equal(redRanges('home', 299)[0].high, 5.3); assert.equal(redRanges('home', 299)[0].bigs, '財'); }],
    ['150 公分左右', () => near(redRanges('tablet', 150).at(-1).high, 147.4)],
    ['90 × 210', () => {}],
    ['拿 90 去查', () => {}],
    ['3 尺 5 寸 8 在下排離「失」只有 1.6 公釐', () => { const { gap, other } = nearestEdge(dinglan, chi(3.58)); near(gap, 0.16, 0.005); assert.equal(other.big, '失'); }],
    ['至少 90 公分', () => {}],
    ['至少 80 公分（205.2.3）', () => {}],
    ['內側做 90 到 90.7 公分', () => { for (let mm = 900; mm <= 907; mm += 1) assert.ok(upper(mm / 10).red && upper(mm / 10, 42.7).red); assert.ok(!upper(90.8, 42.7).red); }],
    ['一輪 42.7 和 42.9 公分的尺', () => assert.deepEqual([luban.otherCycle, luban.cycle], [42.7, 42.9])],
    ['70 到 75 公分', () => { for (let mm = 700; mm <= 750; mm += 1) assert.equal(upper(mm / 10).big, '劫'); }],
    ['69.7 公分以下', () => assert.equal(analyzeRuler(ask(72)).below.high, 69.7)],
    ['80.5 公分以上', () => assert.equal(analyzeRuler(ask(72)).above.low, 80.5)],
    ['182 公分是黑字', () => assert.ok(!upper(182).red)],
    ['上排用 42.9 公分', () => assert.equal(luban.cycle, 42.9)],
    ['下排用 38.8 公分', () => assert.equal(dinglan.cycle, 38.8)],
    ['42.76 公分', () => {}],
    ['一尺四寸一分，約 42.7 公分', () => near(chi(1.41), 42.7, 0.05)],
    ['一尺四寸一分五釐，約 42.9 公分', () => near(chi(1.415), 42.9, 0.05)],
    ['一尺四寸四分，約 43.6 公分', () => near(chi(1.44), 43.6, 0.05)],
    ['每格一寸二分八，十格是 38.8 公分', () => near(chi(1.28), 38.8, 0.05)],
    ['39 公分', () => assert.equal(dinglan.otherCycle, 39)],
    ['每格一寸二分，十格只有 36.4 公分', () => near(chi(1.2), 36.4, 0.05)],
    ['一輪只差 0.2 公分', () => near(42.9 - 42.7, 0.2)],
    ['42.7 和 42.9 公分的尺，量到 90 公分時差 0.4 公分', () => near(edge(17, 42.9) - edge(17, 42.7), 0.4, 0.05)],
    ['量到 210 公分時差大約 1 公分', () => near(edge(39, 42.9) - edge(39, 42.7), 1, 0.05)],
  ];
  let rest = prose;
  for (const [phrase, check] of claims) {
    assert.ok(prose.includes(phrase), `the page no longer says: ${phrase}`);
    check();
    rest = rest.replaceAll(phrase, '');
  }
  assert.deepEqual(rest.match(/\d[\d.]*[^\d]{0,6}/g) ?? [], [], 'a number in the page text has no check');

  assert.match(prose, /九種都是兩排紅字/);
  assert.ok(altar.every((cm) => upper(cm).red && lower(cm).red));
  assert.match(prose, /上面九種神桌寬度會有四種變成黑字/);
  assert.equal(altar.filter((cm) => !lower(cm, chi(1.2)).red).length, 4);
  const read = (cm) => `${upper(cm).big}${upper(cm).small}${upper(cm).red ? '紅' : '黑'}`;
  assert.deepEqual([90, 210, 80, 200, 91, 105, 152, 182, 188, 70, 75].map(read), ['財迎福紅', '本財至紅', '害口舌黑', '劫退口黑', '財迎福紅', '義貴子紅', '官橫財紅', '病孤寡黑', '義添丁紅', '劫死別黑', '劫財失黑']);
});
