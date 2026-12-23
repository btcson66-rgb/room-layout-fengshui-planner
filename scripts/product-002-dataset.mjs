import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { validateLayoutGeometry } from '../src/small-space/geometry.ts';
import { CLEARANCE_POLICY, clearanceClass } from '../src/small-space/clearance-policy.ts';
import { validateStudioLayout } from '../src/small-space/studio.ts';
import { measureClearances } from '../src/small-space/measure.ts';
import { renderLayoutSvg } from '../src/small-space/renderer.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REVIEW_DIR = path.join(ROOT, 'docs', 'product-002', 'review');
const SVG_DIR = path.join(REVIEW_DIR, 'svg');
const REGISTRY = path.join(ROOT, 'src', 'small-space', 'approved-layouts.ts');

const now = '2026-12-23';
const VERSION = '1.1.0';
const UNIVERSAL = 'universal';

function item(id, type, xMm, yMm, widthMm, depthMm, options = {}) {
  return {
    id, type, xMm, yMm, widthMm, depthMm,
    rotationDeg: options.rotationDeg ?? 0,
    clearanceMm: options.clearanceMm ?? 0,
    ...(options.label ? { label: options.label } : {}),
    ...(options.presetId ? { presetId: options.presetId } : {}),
    ...(options.footprintBasis ? { footprintBasis: options.footprintBasis } : {}),
    ...(options.frameAllowanceMm !== undefined ? { frameAllowanceMm: options.frameAllowanceMm } : {}),
    ...(options.required !== undefined ? { required: options.required } : {}),
    ...(options.swingMm !== undefined ? { swingMm: options.swingMm } : {}),
  };
}

function bed(id, x, y, width, depth, presetId, options = {}) {
  return item(id, 'bed', x, y, width, depth, { presetId, footprintBasis: 'mattress', frameAllowanceMm: 0, required: true, ...options });
}

function desk(id, x, y, width = 1000, depth = 600, options = {}) {
  return item(id, 'desk', x, y, width, depth, { required: true, ...options });
}

function chair(id, x, y, options = {}) { return item(id, 'chair', x, y, 500, 500, options); }
function wardrobe(id, x, y, width = 900, depth = 600, options = {}) { return item(id, 'wardrobe', x, y, width, depth, options); }
function dresser(id, x, y, width = 800, depth = 450, options = {}) { return item(id, 'dresser', x, y, width, depth, options); }
function shelf(id, x, y, width = 700, depth = 300, options = {}) { return item(id, 'shelving', x, y, width, depth, options); }
function nightstand(id, x, y) { return item(id, 'nightstand', x, y, 450, 400); }
function sofa(id, x, y, width = 1800, depth = 850, options = {}) { return item(id, 'sofa', x, y, width, depth, options); }
function loveseat(id, x, y, options = {}) { return item(id, 'loveseat', x, y, 1500, 800, options); }
function dining(id, x, y, width = 1000, depth = 700, options = {}) { return item(id, 'dining-table', x, y, width, depth, options); }
function storage(id, x, y, width = 1000, depth = 600, options = {}) { return item(id, 'storage-cabinet', x, y, width, depth, options); }

function fixtures(widthMm, lengthMm, doorScenario = 'D1', windowScenario = 'W1') {
  const door = doorScenario === 'D2'
    ? item('door', 'door', 0, lengthMm - 850, 850, 100, { swingMm: 850, rotationDeg: 270 })
    : item('door', 'door', 0, lengthMm - 100, 850, 100, { swingMm: 850, rotationDeg: 180 });
  const window = windowScenario === 'W2'
    ? item('window', 'window', Math.round(widthMm * 0.62), 0, Math.min(1200, Math.round(widthMm * 0.28)), 80)
    : windowScenario === 'W3'
      ? null
      : item('window', 'window', Math.round(widthMm * 0.32), 0, Math.min(1200, Math.round(widthMm * 0.34)), 80);
  return [door, ...(window ? [window] : [])];
}

function base(id, family, name, widthMm, lengthMm, furniture, options = {}) {
  return {
    id, version: VERSION, family, archetype: name, roomWidthMm: widthMm, roomLengthMm: lengthMm,
    shape: options.shape ?? 'rectangle', areaMm2: widthMm * lengthMm, localeBasis: UNIVERSAL,
    furniture, zones: options.zones ?? ['sleep'], clearances: options.clearances ?? { 'bed-side-mm': 760 },
    targetUses: options.targetUses ?? ['sleep'], priorityTags: options.priorityTags ?? [], warnings: options.warnings ?? [],
    qualityStatus: 'generated', doorScenario: options.doorScenario ?? 'D1', windowScenario: options.windowScenario ?? 'W1',
    occupancy: options.occupancy ?? 'single', bestFor: options.bestFor, tradeOff: options.tradeOff,
    review: options.review ?? { functional: true, visual: true, distinctiveness: true },
    strategyKey: options.strategyKey ?? name,
    ...(options.zh ? { zh: options.zh } : {}),
  };
}

const WALL_ROTATION = { top: 0, right: 90, bottom: 180, left: 270 };

/** Rooms are drawn from data: every piece names the wall behind it and its distance along that wall. */
function room(widthMm, lengthMm, doorScenario, windowAt) {
  const against = (id, type, wall, along, width, depth, options = {}) => {
    const x = wall === 'left' ? 0 : wall === 'right' ? widthMm - depth : along;
    const y = wall === 'top' ? 0 : wall === 'bottom' ? lengthMm - depth : along;
    return item(id, type, x, y, width, depth, { rotationDeg: WALL_ROTATION[wall], ...options });
  };
  const seat = (id, of) => {
    // A 500 mm chair centred on the front edge of the desk.
    const rotated = of.rotationDeg % 180 !== 0;
    const w = rotated ? of.depthMm : of.widthMm;
    const h = rotated ? of.widthMm : of.depthMm;
    const centreX = of.xMm + (w - 500) / 2;
    const centreY = of.yMm + (h - 500) / 2;
    const spot = { 0: [centreX, of.yMm + h], 90: [of.xMm - 500, centreY], 180: [centreX, of.yMm - 500], 270: [of.xMm + w, centreY] }[of.rotationDeg];
    return item(id, 'chair', Math.round(spot[0]), Math.round(spot[1]), 500, 500, { rotationDeg: (of.rotationDeg + 180) % 360 });
  };
  const door = doorScenario === 'D2'
    ? against('door', 'door', 'left', lengthMm - 850, 850, 100, { swingMm: 850 })
    : against('door', 'door', 'bottom', 0, 850, 100, { swingMm: 850 });
  const [windowWall, windowStart, windowWidth] = windowAt;
  const window = against('window', 'window', windowWall, windowStart, windowWidth, 80);
  const beds = { 'us-twin': [990, 1905], 'us-full': [1372, 1905], 'us-queen': [1524, 2032], 'eu-single': [900, 2000], 'tw-5-ft': [1520, 1880] };
  return {
    fixtures: [door, window],
    bed: (presetId, wall, along) => against('bed', 'bed', wall, along, ...beds[presetId], { presetId, footprintBasis: 'mattress', frameAllowanceMm: 0, required: true }),
    desk: (wall, along, width, depth) => { const top = against('desk', 'desk', wall, along, width, depth, { required: true }); return [top, seat('chair', top)]; },
    put: against,
  };
}

const WINDOW_SCENARIO = { top: 'W1', right: 'W2' };

function plan(id, family, name, size, doorScenario, windowAt, draw, options) {
  const [widthMm, lengthMm] = size;
  const kit = room(widthMm, lengthMm, doorScenario, windowAt);
  const furniture = [...kit.fixtures, ...draw(kit).flat()];
  const studio = options.occupancy === 'studio';
  return base(id, family, name, widthMm, lengthMm, furniture, {
    ...options, doorScenario, windowScenario: WINDOW_SCENARIO[windowAt[0]],
    clearances: measureClearances({ roomWidthMm: widthMm, roomLengthMm: lengthMm, furniture }, { studio }),
    ...(studio ? { shape: 'rectangle', zones: ['sleep', 'work', 'living', 'dining', 'storage-entry'] } : {}),
  });
}

function approvedPlans() {
  const rows = [];
  const add = (...args) => rows.push(plan(...args));

  // 01 Compact single 2400 x 3000
  add('BR-CS-001', 'compact-single-bedroom', 'Sleep-first Single + Open Floor', [2400, 3000], 'D1', ['top', 150, 780], (r) => [
    r.bed('us-twin', 'top', 1410), r.put('nightstand', 'nightstand', 'top', 960, 450, 400), r.put('shelf', 'shelving', 'bottom', 1750, 650, 300),
  ], {
    strategyKey: 'sleep-open-floor', targetUses: ['sleep', 'rest'], priorityTags: ['open-floor', 'open', 'circulation', 'sleep'],
    bestFor: 'one person who mainly sleeps here and wants the floor clear', tradeOff: 'You get out of bed on one side only, and there is no desk.',
    zh: { archetype: '單人床靠牆，中央留空', bestFor: '房間主要用來睡覺、想留空地的人', tradeOff: '床只有一側能上下，也沒有書桌。' },
  });
  add('BR-CS-002', 'compact-single-bedroom', 'Study-first Twin + Compact Desk', [2400, 3000], 'D1', ['top', 1500, 800], (r) => [
    r.bed('us-twin', 'top', 0), r.desk('top', 1650, 750, 550),
  ], {
    strategyKey: 'study-first', priorityTags: ['study', 'work', 'open', 'circulation'],
    bestFor: 'a student who needs a desk by the window', tradeOff: 'The desk narrows the gap beside the pillow, and there is no wardrobe.',
    zh: { archetype: '單人床＋窗邊小書桌', bestFor: '需要窗邊書桌的學生', tradeOff: '書桌讓床頭旁邊的空間變窄，也沒有放衣櫃。' },
  });
  add('BR-CS-003', 'compact-single-bedroom', 'Storage-wall Single + Dresser', [2400, 3000], 'D1', ['top', 690, 720], (r) => [
    r.bed('eu-single', 'top', 1500), r.put('wardrobe', 'wardrobe', 'left', 0, 800, 600), r.put('dresser', 'dresser', 'left', 850, 700, 400), r.put('shelf', 'shelving', 'bottom', 1850, 550, 300),
  ], {
    strategyKey: 'storage-wall', priorityTags: ['storage', 'rental'],
    bestFor: 'a renter who needs closed storage more than a desk', tradeOff: 'The dresser top is the only work surface.',
    zh: { archetype: '單人床＋一整面收納牆', bestFor: '比起書桌，更需要衣櫃的租屋族', tradeOff: '沒有書桌，只有斗櫃檯面能放筆電。' },
  });

  // 02 Compact single-plus 2700 x 3000
  add('BR-CSP-001', 'compact-single-plus-bedroom', 'Full Desk Single + Clear Entry', [2700, 3000], 'D1', ['top', 1800, 800], (r) => [
    r.bed('us-twin', 'top', 0), r.desk('top', 1700, 1000, 600), r.put('wardrobe', 'wardrobe', 'right', 2200, 800, 550),
  ], {
    strategyKey: 'full-desk', priorityTags: ['study', 'work', 'clear-entry', 'circulation'],
    bestFor: 'a student who needs a full-size desk and a wardrobe', tradeOff: 'The desk takes the window wall and narrows the gap beside the pillow.',
    zh: { archetype: '單人床＋標準書桌＋衣櫃', bestFor: '需要標準書桌和衣櫃的學生', tradeOff: '書桌佔用窗邊，床頭旁邊的空間因此變窄。' },
  });
  add('BR-CSP-002', 'compact-single-plus-bedroom', 'Larger Bed + Compact Desk', [2700, 3000], 'D1', ['top', 150, 1000], (r) => [
    r.bed('us-full', 'top', 1328), r.desk('top', 0, 700, 500), r.put('wardrobe', 'wardrobe', 'left', 1290, 750, 550),
  ], {
    strategyKey: 'larger-bed', priorityTags: ['sleep', 'largerBed', 'work', 'compact-work'],
    bestFor: 'one person who wants a wider bed and still needs a small desk', tradeOff: 'The desk is only 700 mm wide, and you get out of bed on one side.',
    zh: { archetype: '較寬的床＋小書桌＋衣櫃', bestFor: '想睡寬一點、又要一張小書桌的人', tradeOff: '書桌只有 70 公分寬，床也只有一側能上下。' },
  });
  add('BR-CSP-003', 'compact-single-plus-bedroom', 'Storage Wall + Open Centre', [2700, 3000], 'D1', ['top', 750, 850], (r) => [
    r.bed('us-twin', 'top', 1710), r.put('wardrobe', 'wardrobe', 'left', 0, 900, 600), r.put('dresser', 'dresser', 'left', 950, 800, 450), r.put('shelf', 'shelving', 'bottom', 1700, 1000, 300),
  ], {
    strategyKey: 'storage-open-centre', priorityTags: ['storage', 'open-centre', 'open', 'circulation'],
    bestFor: 'a renter with a lot of clothes who still wants open floor', tradeOff: 'There is no desk.',
    zh: { archetype: '收納靠左牆，中央留空', bestFor: '衣物多、又想留空地的租屋族', tradeOff: '沒有書桌。' },
  });

  // 03 Square small 3000 x 3000
  add('BR-SQ-001', 'square-small-bedroom', 'Bed-centred Queen + Side Access', [3000, 3000], 'D1', ['top', 900, 1200], (r) => [
    r.bed('us-queen', 'right', 738), r.put('nightstand-top', 'nightstand', 'right', 288, 450, 400), r.put('nightstand-bottom', 'nightstand', 'right', 2262, 450, 400), r.put('shelf', 'shelving', 'left', 0, 900, 300),
  ], {
    strategyKey: 'bed-centred', occupancy: 'couple', priorityTags: ['couple', 'largerBed', 'bed-centred'],
    bestFor: 'a couple who both want their own side of a queen bed', tradeOff: 'With both sides of the bed open, a full wardrobe and a desk no longer fit.',
    zh: { archetype: '雙人床置中，兩側可下床', bestFor: '兩個人都要有自己上下床位置的伴侶', tradeOff: '床的兩側都留空，就放不下大衣櫃和書桌。' },
  });
  add('BR-SQ-002', 'square-small-bedroom', 'Work-first Queen + Wall Desk', [3000, 3000], 'D2', ['top', 2150, 800], (r) => [
    r.bed('us-queen', 'top', 0), r.desk('top', 2150, 850, 550), r.put('wardrobe', 'wardrobe', 'right', 2200, 800, 500),
  ], {
    strategyKey: 'work-first', occupancy: 'couple', priorityTags: ['work', 'couple', 'largerBed'],
    bestFor: 'a couple who need a queen bed, a desk and a wardrobe in one room', tradeOff: 'The bed is against the wall, so the person inside climbs over the other.',
    warnings: ['Only one side of the bed is open.'],
    zh: { archetype: '書桌優先，雙人床靠一側', bestFor: '雙人床、書桌、衣櫃都要放的伴侶', tradeOff: '床靠牆，睡內側的人要從另一人身邊下床。' },
  });
  add('BR-SQ-003', 'square-small-bedroom', 'Open-centre Full + Flexible Desk', [3000, 3000], 'D1', ['top', 1450, 1200], (r) => [
    r.bed('us-full', 'right', 0), r.desk('bottom', 2300, 700, 500), r.put('wardrobe', 'wardrobe', 'top', 0, 900, 500),
  ], {
    strategyKey: 'open-centre', priorityTags: ['open-centre', 'open', 'flexible', 'flexibility', 'circulation', 'work'],
    bestFor: 'one person who wants the largest open area in the middle', tradeOff: 'The bed lies along the window wall and opens on one side only.',
    zh: { archetype: '中央留白，可移動書桌', bestFor: '想把房間中央留到最大的人', tradeOff: '床沿著窗邊的牆擺，只有一側能上下。' },
  });

  // 04 Narrow 2400 x 3600
  add('BR-N-001', 'narrow-bedroom', 'Long-wall Twin + Clear Route', [2400, 3600], 'D1', ['top', 700, 850], (r) => [
    r.bed('us-twin', 'bottom', 1410), r.put('wardrobe', 'wardrobe', 'left', 0, 800, 550), r.desk('top', 1600, 800, 500),
  ], {
    strategyKey: 'long-wall-bed', priorityTags: ['route', 'circulation', 'open', 'study', 'work'],
    bestFor: 'a narrow room that needs a straight walk from the door to the window', tradeOff: 'The bed is at the door end, so you see it first when the door opens.',
    zh: { archetype: '床靠長牆，走道直通窗邊', bestFor: '需要從門口直走到窗邊的狹長房間', tradeOff: '床在靠門的一端，開門先看到床。' },
  });
  add('BR-N-002', 'narrow-bedroom', 'End-wall Twin + Side Work Zone', [2400, 3600], 'D1', ['top', 750, 900], (r) => [
    r.bed('us-twin', 'left', 0), r.desk('right', 1800, 900, 550), r.put('wardrobe', 'wardrobe', 'right', 2850, 750, 550),
  ], {
    strategyKey: 'end-wall-bed', priorityTags: ['work', 'circulation', 'open'],
    bestFor: 'one person who wants the bed at the far end and the desk near the door', tradeOff: 'The bed lies under the window and opens on one side only.',
    zh: { archetype: '床放最裡面，書桌靠側牆', bestFor: '想把床放最裡面、書桌靠門口的人', tradeOff: '床在窗下，只有一側能上下。' },
  });
  add('BR-N-003', 'narrow-bedroom', 'Linear Storage + Work Nook', [2400, 3600], 'D2', ['top', 950, 800], (r) => [
    r.bed('eu-single', 'top', 0), r.put('wardrobe', 'wardrobe', 'right', 0, 900, 600), r.put('dresser', 'dresser', 'right', 950, 800, 450), r.desk('right', 2850, 700, 500),
  ], {
    strategyKey: 'linear-storage-work', priorityTags: ['storage', 'work', 'circulation'],
    bestFor: 'a renter who needs a wardrobe, a dresser and a small desk', tradeOff: 'The desk is by the door, away from the window light.',
    zh: { archetype: '衣櫃、斗櫃、書桌排成一排', bestFor: '衣櫃、斗櫃、小書桌都要放的租屋族', tradeOff: '書桌在門邊，離窗戶最遠。' },
  });

  // 05 Medium narrow 2700 x 3600
  add('BR-MN-001', 'medium-narrow-bedroom', 'Double-first + Stable Wardrobe Wall', [2700, 3600], 'D1', ['top', 750, 1200], (r) => [
    r.bed('us-queen', 'right', 760), r.put('nightstand-top', 'nightstand', 'right', 310, 450, 400), r.put('nightstand-bottom', 'nightstand', 'right', 2284, 450, 400), r.put('wardrobe', 'wardrobe', 'bottom', 1200, 1000, 550),
  ], {
    strategyKey: 'double-first', occupancy: 'couple', priorityTags: ['couple', 'largerBed', 'storage'],
    bestFor: 'a couple who want both sides of a queen bed and a wardrobe', tradeOff: 'The passage at the foot of the bed is the tightest point, and there is no desk.',
    zh: { archetype: '雙人床優先，衣櫃靠牆', bestFor: '床的兩側都要能下床、又要放衣櫃的伴侶', tradeOff: '床尾的走道最窄，也沒有放書桌。' },
  });
  add('BR-MN-002', 'medium-narrow-bedroom', 'Desk-first Queen + Side Route', [2700, 3600], 'D1', ['top', 1500, 1100], (r) => [
    r.bed('us-queen', 'bottom', 1176), r.desk('top', 1500, 1200, 600), r.put('wardrobe', 'wardrobe', 'left', 0, 900, 550),
  ], {
    strategyKey: 'desk-first', occupancy: 'couple', priorityTags: ['work', 'couple', 'largerBed', 'circulation'],
    bestFor: 'a couple who need a full desk by the window', tradeOff: 'The bed is against the wall next to the door and opens on one side only.',
    warnings: ['Only one side of the bed is open.'],
    zh: { archetype: '書桌優先，側邊留走道', bestFor: '需要窗邊大書桌的伴侶', tradeOff: '床靠門邊的牆，只有一側能上下。' },
  });
  add('BR-MN-003', 'medium-narrow-bedroom', 'Storage-first Double + Open Foot', [2700, 3600], 'D1', ['top', 600, 700], (r) => [
    r.bed('us-full', 'top', 1328), r.put('wardrobe', 'wardrobe', 'left', 0, 900, 550), r.put('dresser', 'dresser', 'left', 950, 800, 450), r.put('shelf', 'shelving', 'bottom', 2000, 700, 300),
  ], {
    strategyKey: 'storage-first', priorityTags: ['storage', 'open-route', 'open', 'circulation'],
    bestFor: 'a renter who wants storage on one wall and open floor past the bed', tradeOff: 'The bed is a full, not a queen, and there is no desk.',
    zh: { archetype: '收納優先，床尾留空', bestFor: '收納靠同一面牆、床尾想留空地的租屋族', tradeOff: '床比標準雙人床小一號，也沒有書桌。' },
  });

  // 06 3048 x 3658 (10x12 class)
  add('BR-1012-001', '10x12-bedroom', 'Queen + Desk with Light Route', [3048, 3658], 'D1', ['top', 1500, 1200], (r) => [
    r.bed('us-queen', 'right', 1360), r.put('nightstand', 'nightstand', 'right', 2884, 450, 400), r.desk('top', 2048, 1000, 600), r.put('wardrobe', 'wardrobe', 'left', 0, 750, 550),
  ], {
    strategyKey: 'queen-desk-light-route', occupancy: 'couple', priorityTags: ['work', 'couple', 'largerBed', 'circulation', 'light'],
    bestFor: 'a couple who want both sides of a queen bed, a desk and a wardrobe', tradeOff: 'The desk chair and the window side of the bed share the same strip of floor.',
    zh: { archetype: '雙人床兩側可下床，書桌靠窗', bestFor: '床兩側要能下床，書桌和衣櫃也要的伴侶', tradeOff: '書桌椅往後拉時，會用到靠窗那一側的床邊空間。' },
  });
  add('BR-1012-002', '10x12-bedroom', 'Queen + Wardrobe Wall', [3048, 3658], 'D2', ['right', 850, 1100], (r) => [
    r.bed('us-queen', 'top', 762), r.put('nightstand-left', 'nightstand', 'top', 312, 450, 400), r.put('nightstand-right', 'nightstand', 'top', 2286, 450, 400), r.put('wardrobe', 'wardrobe', 'bottom', 1048, 2000, 600),
  ], {
    strategyKey: 'queen-wardrobe-wall', occupancy: 'couple', priorityTags: ['storage', 'couple', 'largerBed', 'circulation'],
    bestFor: 'a couple who want all their clothes in one two-metre wardrobe', tradeOff: 'The wardrobe takes the wall where a desk would go.',
    zh: { archetype: '雙人床置中，床尾整面衣櫃', bestFor: '想把兩人衣物集中在一座兩公尺衣櫃的伴侶', tradeOff: '衣櫃佔掉原本能放書桌的牆。' },
  });
  add('BR-1012-003', '10x12-bedroom', 'Taiwan 5-ft + Desk + Wardrobe Balance', [3048, 3658], 'D2', ['top', 1540, 880], (r) => [
    r.bed('tw-5-ft', 'top', 0), r.desk('bottom', 1848, 1200, 600), r.put('wardrobe', 'wardrobe', 'right', 0, 1200, 600),
  ], {
    strategyKey: 'full-desk-wardrobe', priorityTags: ['work', 'storage', 'largerBed', 'circulation'],
    bestFor: 'one person who wants a wide bed, a full desk and a large wardrobe', tradeOff: 'The bed opens on one side only, and the desk faces a wall instead of the window.',
    zh: { archetype: '五尺床靠牆，大書桌＋大衣櫃', bestFor: '床、大書桌、大衣櫃都要的單人房', tradeOff: '床只有一側能上下，書桌也不在窗邊。' },
  });

  // 07 Medium 3000 x 4000
  add('BR-M-001', 'medium-bedroom', 'Couple-first Queen + Two Sides', [3000, 4000], 'D1', ['top', 900, 1200], (r) => [
    r.bed('us-queen', 'right', 900), r.put('nightstand-top', 'nightstand', 'right', 450, 450, 400), r.put('nightstand-bottom', 'nightstand', 'right', 2424, 450, 400), r.put('wardrobe', 'wardrobe', 'bottom', 1350, 1200, 600),
  ], {
    strategyKey: 'couple-two-sides', occupancy: 'couple', priorityTags: ['couple', 'largerBed', 'balanced-access', 'circulation'],
    bestFor: 'a couple who want generous space on both sides of the bed', tradeOff: 'There is no room left for a full desk.',
    zh: { archetype: '雙人床兩側都寬敞', bestFor: '床的兩側都想寬敞一點的伴侶', tradeOff: '剩下的空間放不下標準書桌。' },
  });
  add('BR-M-002', 'medium-bedroom', 'WFH Queen + Quiet Work Wall', [3000, 4000], 'D2', ['top', 1500, 1300], (r) => [
    r.bed('us-queen', 'right', 1500), r.put('nightstand', 'nightstand', 'right', 3024, 450, 400), r.desk('top', 1600, 1400, 600), r.put('wardrobe', 'wardrobe', 'left', 0, 800, 600),
  ], {
    strategyKey: 'wfh-quiet-wall', occupancy: 'couple', priorityTags: ['work', 'couple', 'largerBed', 'circulation'],
    bestFor: 'a couple who need a 1.4 m desk at the end away from the door', tradeOff: 'Whoever works at the desk sits right beside the bed.',
    zh: { archetype: '雙人床＋最裡面的工作牆', bestFor: '需要 140 公分書桌、又想離門遠一點的伴侶', tradeOff: '書桌緊鄰床邊，一人工作時會影響另一人休息。' },
  });
  add('BR-M-003', 'medium-bedroom', 'Storage/Open-space Balance', [3000, 4000], 'D2', ['top', 1450, 1200], (r) => [
    r.bed('us-full', 'right', 0), r.put('shelf', 'shelving', 'left', 0, 750, 300), r.put('dresser', 'dresser', 'bottom', 1250, 800, 450), r.put('wardrobe', 'wardrobe', 'bottom', 2100, 900, 600),
  ], {
    strategyKey: 'storage-open-balance', priorityTags: ['storage', 'open-floor', 'open', 'flexible', 'circulation'],
    bestFor: 'one person who wants two metres of open floor in the middle', tradeOff: 'The bed is a full, lies along the wall and opens on one side only.',
    zh: { archetype: '床與收納靠兩端，中央全空', bestFor: '想在中間留出兩公尺空地的人', tradeOff: '床比標準雙人床小一號，沿牆擺，只有一側能上下。' },
  });

  // 08 Wider 3300 x 3600
  add('BR-W-001', 'wider-bedroom', 'Balanced Couple Queen', [3300, 3600], 'D1', ['top', 1100, 1400], (r) => [
    r.bed('us-queen', 'right', 1080), r.put('nightstand-top', 'nightstand', 'right', 630, 450, 400), r.put('nightstand-bottom', 'nightstand', 'right', 2604, 450, 400), r.put('wardrobe', 'wardrobe', 'left', 0, 900, 550),
  ], {
    strategyKey: 'balanced-couple', occupancy: 'couple', priorityTags: ['couple', 'largerBed', 'balanced-access', 'open', 'circulation'],
    bestFor: 'a couple who want about a metre of space on each side of the bed', tradeOff: 'There is no desk; adding one would take one of those sides.',
    zh: { archetype: '雙人床置中，兩側約一公尺', bestFor: '床的兩側都想留約一公尺的伴侶', tradeOff: '沒有書桌；要加書桌，就得犧牲其中一側。' },
  });
  add('BR-W-002', 'wider-bedroom', 'Large Workstation + Queen', [3300, 3600], 'D2', ['top', 1800, 1300], (r) => [
    r.bed('us-queen', 'bottom', 1776), r.desk('top', 1700, 1600, 700), r.put('wardrobe', 'wardrobe', 'left', 0, 1200, 600),
  ], {
    strategyKey: 'large-workstation', occupancy: 'couple', priorityTags: ['work', 'couple', 'largerBed', 'open', 'circulation'],
    bestFor: 'someone who works from home at a 1.6 m desk', tradeOff: 'The desk takes the window wall, and the bed opens on one side only.',
    zh: { archetype: '160 公分大書桌＋雙人床', bestFor: '在家工作、需要 160 公分書桌的人', tradeOff: '書桌佔用窗邊的牆，床只有一側能上下。' },
  });
  add('BR-W-003', 'wider-bedroom', 'Storage-first Queen + Dresser Wall', [3300, 3600], 'D2', ['right', 900, 1200], (r) => [
    r.bed('us-queen', 'top', 888), r.put('nightstand-left', 'nightstand', 'top', 438, 450, 400), r.put('nightstand-right', 'nightstand', 'top', 2412, 450, 400), r.put('wardrobe', 'wardrobe', 'bottom', 1000, 1500, 600), r.put('dresser', 'dresser', 'bottom', 2550, 750, 450),
  ], {
    strategyKey: 'storage-first-queen', occupancy: 'couple', priorityTags: ['storage', 'couple', 'largerBed', 'circulation'],
    bestFor: 'a couple with a lot of clothes who still want both sides of the bed', tradeOff: 'The wall you face from the bed is full of storage, and there is no desk.',
    zh: { archetype: '雙人床置中，床尾整排收納', bestFor: '衣物多、床的兩側又都要能下床的伴侶', tradeOff: '躺在床上會正對整排櫃子，也沒有書桌。' },
  });

  // Two dining chairs at the ends of a table that stands against a wall.
  const diningEnds = (r, wall, along, width, depth) => {
    const table = r.put('dining', 'dining-table', wall, along, width, depth);
    const turned = wall === 'left' || wall === 'right';
    const w = turned ? depth : width;
    const h = turned ? width : depth;
    const mid = (span) => Math.round((span - 500) / 2);
    const chair = (id, x, y, rotationDeg) => item(id, 'chair', x, y, 500, 500, { rotationDeg });
    return turned
      ? [table, chair('dining-chair-1', table.xMm + mid(w), table.yMm - 500, 0), chair('dining-chair-2', table.xMm + mid(w), table.yMm + h, 180)]
      : [table, chair('dining-chair-1', table.xMm - 500, table.yMm + mid(h), 270), chair('dining-chair-2', table.xMm + w, table.yMm + mid(h), 90)];
  };

  // 09 Micro studio 5600 x 5000 (~28 m2)
  add('ST-MICRO-001', 'micro-studio', 'Open-space Micro Studio', [5600, 5000], 'D2', ['top', 2700, 1800], (r) => [
    r.bed('us-queen', 'top', 760), r.desk('top', 4400, 1200, 600), r.put('sofa', 'loveseat', 'right', 1900, 1500, 800), diningEnds(r, 'bottom', 3300, 1000, 700), r.put('storage', 'storage-cabinet', 'left', 3150, 900, 500),
  ], {
    strategyKey: 'open-space', occupancy: 'studio', targetUses: ['studio', 'hosting'], priorityTags: ['open-plan', 'open', 'hosting', 'dining'],
    bestFor: 'one person who wants the middle of the studio open', tradeOff: 'You can see the bed from the sofa and the door.',
    zh: { archetype: '家具靠牆，中央全開放', bestFor: '想把套房中央全部留空的人', tradeOff: '從沙發和門口都看得到床。' },
  });
  add('ST-MICRO-002', 'micro-studio', 'Work-first Micro Studio', [5600, 5000], 'D2', ['top', 300, 1900], (r) => [
    r.bed('us-queen', 'top', 3300), r.desk('top', 0, 1600, 700), r.put('sofa', 'sofa', 'bottom', 1500, 1900, 850), diningEnds(r, 'right', 3300, 900, 650), r.put('storage', 'storage-cabinet', 'left', 3150, 900, 500),
  ], {
    strategyKey: 'work-first', occupancy: 'studio', targetUses: ['studio', 'work'], priorityTags: ['work', 'zoning', 'open'],
    bestFor: 'someone who works from home and wants the desk by the window', tradeOff: 'Distance, not a partition, separates the desk from the bed.',
    zh: { archetype: '大書桌靠窗的套房', bestFor: '在家工作、想把書桌放窗邊的人', tradeOff: '書桌與床只靠距離分開，沒有隔屏。' },
  });
  add('ST-MICRO-003', 'micro-studio', 'Sleep-privacy Micro Studio', [5600, 5000], 'D2', ['top', 2750, 1600], (r) => [
    r.bed('us-queen', 'top', 0), item('divider', 'shelving', 2300, 0, 1800, 300, { rotationDeg: 270 }), r.desk('top', 4400, 1200, 600), r.put('sofa', 'sofa', 'right', 1900, 1900, 850), diningEnds(r, 'bottom', 3200, 900, 650), r.put('storage', 'storage-cabinet', 'left', 3150, 900, 500),
  ], {
    strategyKey: 'sleep-privacy', occupancy: 'studio', targetUses: ['studio', 'privacy'], priorityTags: ['privacy', 'zoning', 'work'],
    bestFor: 'someone who wants the bed out of sight from the sofa', tradeOff: 'The open shelf blocks some of the window light and does not block sound.',
    zh: { archetype: '用層架隔出睡眠區', bestFor: '不想從沙發看到床的人', tradeOff: '層架會擋掉一部分窗光，也不能隔音。' },
  });

  // 10 Small studio 6100 x 6100 (~37 m2)
  add('ST-SMALL-001', 'small-studio', 'Hosting-first Small Studio', [6100, 6100], 'D2', ['top', 3000, 2200], (r) => [
    r.bed('us-queen', 'top', 760), r.desk('left', 2850, 1000, 600), r.put('sofa', 'sofa', 'right', 900, 2000, 900),
    item('dining', 'dining-table', 3300, 4050, 1400, 800),
    ...[[3400, 3550, 0], [4100, 3550, 0], [3400, 4850, 180], [4100, 4850, 180]].map(([x, y, rotationDeg], index) => item(`dining-chair-${index + 1}`, 'chair', x, y, 500, 500, { rotationDeg })),
    r.put('storage', 'storage-cabinet', 'left', 4150, 900, 550),
  ], {
    strategyKey: 'hosting-first', occupancy: 'studio', targetUses: ['studio', 'hosting'], priorityTags: ['hosting', 'dining', 'open'],
    bestFor: 'someone who has friends over for dinner and needs a table for four', tradeOff: 'The bed is in full view, and the desk is only one metre wide.',
    zh: { archetype: '四人餐桌放中央的套房', bestFor: '常請朋友來吃飯、需要四人餐桌的人', tradeOff: '床沒有遮擋，書桌也只有一公尺寬。' },
  });
  add('ST-SMALL-002', 'small-studio', 'WFH-first Small Studio', [6100, 6100], 'D2', ['top', 300, 2200], (r) => [
    r.bed('us-queen', 'top', 3816), r.desk('top', 0, 1800, 700), r.put('bookshelf', 'shelving', 'left', 1700, 1200, 300), r.put('sofa', 'sofa', 'bottom', 1700, 1900, 850), diningEnds(r, 'right', 3700, 900, 650), r.put('storage', 'storage-cabinet', 'left', 4150, 900, 550),
  ], {
    strategyKey: 'wfh-first', occupancy: 'studio', targetUses: ['studio', 'work'], priorityTags: ['work', 'full-desk', 'open'],
    bestFor: 'someone who works from home at a 1.8 m desk with shelves within reach', tradeOff: 'The sofa sits near the entry, not by the window.',
    zh: { archetype: '180 公分書桌＋書架的套房', bestFor: '在家工作、需要大書桌和書架的人', tradeOff: '沙發靠近門口，不在窗邊。' },
  });
  add('ST-SMALL-003', 'small-studio', 'Storage-first Small Studio', [6100, 6100], 'D2', ['top', 2600, 2000], (r) => [
    r.bed('us-full', 'top', 760), r.desk('top', 3100, 1200, 600), r.put('wardrobe', 'wardrobe', 'right', 0, 1800, 600), r.put('storage-wall', 'storage-cabinet', 'right', 1850, 1200, 600), r.put('sofa', 'sofa', 'bottom', 1900, 1900, 850), diningEnds(r, 'right', 4000, 900, 650),
  ], {
    strategyKey: 'storage-first', occupancy: 'studio', targetUses: ['studio', 'storage'], priorityTags: ['storage', 'full-bed'],
    bestFor: 'someone who needs three metres of closed storage', tradeOff: 'The bed is a full, and the storage is across the room from the door.',
    zh: { archetype: '三公尺收納牆的套房', bestFor: '需要三公尺櫃子的人', tradeOff: '床比標準雙人床小一號，櫃子離門口也最遠。' },
  });
  return rows;
}

function rejectedCandidates() {
  return [
    base('REJ-CS-001', 'compact-single-bedroom', 'Duplicate Sleep-first Variant', 2400, 3000, [...fixtures(2400, 3000), bed('bed', 985, 520, 990, 1905, 'us-twin'), nightstand('nightstand', 480, 520), shelf('shelf', 1600, 250, 650, 300)], { strategyKey: 'sleep-open-floor', review: { functional: true, visual: true, distinctiveness: false }, rejectionReason: 'duplicate candidate: same strategy and near-identical geometry as BR-CS-001' }),
    base('REJ-SQ-001', 'square-small-bedroom', 'Blocked Queen Door Swing', 3000, 3000, [...fixtures(3000, 3000), bed('bed', 150, 150, 1524, 2032, 'us-queen')], { strategyKey: 'door-conflict', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'door swing collision / bed placed in entry exclusion zone' }),
    base('REJ-N-001', 'narrow-bedroom', 'Unusable Chair Nook', 2400, 3600, [...fixtures(2400, 3600), bed('bed', 300, 1150, 990, 1905, 'us-twin'), desk('desk', 1450, 300, 800, 500), chair('chair', 1500, 700)], { strategyKey: 'unusable-chair', review: { functional: false, visual: true, distinctiveness: true }, rejectionReason: 'desk chair pull-back is blocked by bed clearance and has no usable exit' }),
    base('REJ-MN-001', 'medium-narrow-bedroom', 'Blocked Hinged Wardrobe', 2700, 3600, [...fixtures(2700, 3600), bed('bed', 200, 900, 1524, 1905, 'us-queen'), wardrobe('wardrobe', 1750, 850, 900, 600)], { strategyKey: 'blocked-wardrobe', occupancy: 'couple', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'wardrobe opening zone collides with the bed access route' }),
    base('REJ-1012-001', '10x12-bedroom', 'Overloaded Furniture Set', 3048, 3658, [...fixtures(3048, 3658), bed('bed', 150, 650, 1524, 2032, 'us-queen'), desk('desk', 1800, 650, 1100, 650), chair('chair', 1900, 1400), wardrobe('wardrobe', 1850, 1400, 900, 600), dresser('dresser', 900, 2900, 900, 500)], { strategyKey: 'overloaded', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'required access paths collapse when the requested furniture set is combined' }),
    base('REJ-M-001', 'medium-bedroom', 'Cosmetic Mirror of Couple Plan', 3000, 4000, [...fixtures(3000, 4000), bed('bed', 730, 750, 1524, 2032, 'us-queen'), nightstand('nightstand-left', 200, 800), nightstand('nightstand-right', 2370, 800), wardrobe('wardrobe', 1900, 3200, 850, 550)], { strategyKey: 'couple-two-sides', review: { functional: true, visual: true, distinctiveness: false }, rejectionReason: 'duplicate candidate: cosmetic coordinate shift does not create a new strategy' }),
    base('REJ-W-001', 'wider-bedroom', 'Wardrobe and Dresser Collision', 3300, 3600, [...fixtures(3300, 3600), bed('bed', 880, 650, 1524, 2032, 'us-queen'), wardrobe('wardrobe', 100, 250, 1000, 600), dresser('dresser', 900, 300, 850, 450)], { strategyKey: 'storage-collision', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'storage pieces overlap and their opening zones conflict' }),
    base('REJ-ST-001', 'micro-studio', 'Studio Without Entry Route', 5600, 5000, [...fixtures(5600, 5000, 'D2'), bed('bed', 100, 2100, 1524, 2032, 'us-queen'), sofa('sofa', 200, 2500, 1900, 850), desk('desk', 2300, 2400, 1000, 600), chair('chair', 2500, 3000), dining('dining', 3400, 2500), storage('storage', 4600, 2500)], { strategyKey: 'entry-blocked', shape: 'rectangle', occupancy: 'studio', zones: ['sleep', 'work', 'living', 'dining', 'storage-entry'], review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'furniture blocks the studio entry path and zone completeness is nominal only' }),
    base('REJ-ST-002', 'small-studio', 'Studio Furniture Pile', 6100, 6100, [...fixtures(6100, 6100, 'D2'), bed('bed', 200, 200, 1930, 2032, 'us-king'), sofa('sofa', 2200, 250, 2200, 1000), desk('desk', 200, 2500, 1600, 700), chair('chair', 900, 3300), dining('dining', 2200, 2600, 1400, 800), storage('storage', 4000, 2500, 1500, 700)], { strategyKey: 'overloaded-studio', shape: 'rectangle', occupancy: 'studio', zones: ['sleep', 'work', 'living', 'dining', 'storage-entry'], review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'too many large pieces for a legible route; technically close but not a believable small-space choice' }),
    base('REJ-CS-002', 'compact-single-bedroom', 'No Bedside Access', 2400, 3000, [...fixtures(2400, 3000), bed('bed', 1350, 500, 990, 1905, 'us-twin'), wardrobe('wardrobe', 300, 450, 800, 550)], { strategyKey: 'no-bed-access', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'bed is pinned against furniture on both practical access sides' }),
    base('REJ-CSP-001', 'compact-single-plus-bedroom', 'Desk Behind Wardrobe', 2700, 3000, [...fixtures(2700, 3000), bed('bed', 300, 600, 1372, 1905, 'us-full'), wardrobe('wardrobe', 1700, 400, 900, 600), desk('desk', 1750, 900, 900, 600), chair('chair', 1900, 1550)], { strategyKey: 'desk-blocked', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'wardrobe and desk compete for the same functional wall' }),
    base('REJ-SQ-002', 'square-small-bedroom', 'Queen with Cosmetic Bed Shift', 3000, 3000, [...fixtures(3000, 3000), bed('bed', 710, 510, 1524, 2032, 'us-queen'), nightstand('nightstand-left', 190, 600), nightstand('nightstand-right', 2380, 600), wardrobe('wardrobe', 1900, 2400, 900, 500)], { strategyKey: 'bed-centred', occupancy: 'couple', review: { functional: true, visual: true, distinctiveness: false }, rejectionReason: 'duplicate candidate: only a small bed translation from BR-SQ-001' }),
    base('REJ-1012-002', '10x12-bedroom', 'Desk Chair into Window', 3048, 3658, [...fixtures(3048, 3658, 'D2'), bed('bed', 250, 900, 1524, 2032, 'us-queen'), desk('desk', 1950, 100, 850, 600), chair('chair', 2100, 750), wardrobe('wardrobe', 250, 3100, 900, 500)], { strategyKey: 'chair-window-conflict', occupancy: 'couple', review: { functional: false, visual: false, distinctiveness: true }, rejectionReason: 'desk chair blocks window opening and has no practical pull-back' }),
    base('REJ-MICRO-001', 'micro-studio', 'Studio Duplicate Open Plan', 5600, 5000, [...fixtures(5600, 5000, 'D2', 'W2'), bed('bed', 350, 350, 1524, 2032, 'us-queen'), loveseat('sofa', 3500, 350), desk('desk', 350, 3300, 1000, 600), chair('chair', 1400, 3400), dining('dining', 3500, 3300, 1000, 700), storage('storage', 4700, 700, 600, 500)], { strategyKey: 'open-space', shape: 'rectangle', occupancy: 'studio', zones: ['sleep', 'work', 'living', 'dining', 'storage-entry'], review: { functional: true, visual: true, distinctiveness: false }, rejectionReason: 'duplicate candidate: same furniture topology as ST-MICRO-001' }),
    base('REJ-SMALL-001', 'small-studio', 'Studio Missing Sleep Privacy', 6100, 6100, [...fixtures(6100, 6100, 'D2'), bed('bed', 3800, 350, 1524, 2032, 'us-queen'), sofa('sofa', 350, 3800, 1900, 850), desk('desk', 350, 400, 1600, 700), chair('chair', 900, 1350), dining('dining', 3600, 3300, 900, 650), storage('storage', 5100, 350, 700, 550)], { strategyKey: 'wfh-first', shape: 'rectangle', occupancy: 'studio', zones: ['sleep', 'work', 'living', 'dining', 'storage-entry'], review: { functional: true, visual: true, distinctiveness: false }, rejectionReason: 'duplicate candidate: same topology as ST-SMALL-002 without a meaningful strategy change' }),
  ];
}

function functionalReview(layout) {
  const issues = [];
  const types = new Set(layout.furniture.map((item) => item.type));
  if (types.has('desk') && !types.has('chair')) issues.push('desk-without-chair');
  if (types.has('wardrobe') && (layout.clearances['wardrobe-opening-mm'] ?? 0) < 600) issues.push('wardrobe-opening');
  if (types.has('dresser') && (layout.clearances['dresser-opening-mm'] ?? 0) < 600) issues.push('dresser-opening');
  if (layout.occupancy === 'couple') {
    const bed = layout.furniture.find((item) => item.type === 'bed');
    if (!bed || bed.widthMm < 1372) issues.push('couple-bed-width');
    if ((layout.clearances['bed-side-mm'] ?? 0) < 600) issues.push('couple-bed-access');
  }
  if (layout.occupancy === 'studio') {
    for (const zone of ['sleep', 'work', 'living', 'dining', 'storage-entry']) if (!layout.zones.includes(zone)) issues.push(`missing-${zone}`);
    for (const type of ['bed', 'desk', 'chair', 'dining-table']) if (!types.has(type)) issues.push(`studio-missing-${type}`);
    if (!(types.has('sofa') || types.has('loveseat'))) issues.push('studio-missing-living-seat');
    if (!(types.has('storage-cabinet') || types.has('wardrobe'))) issues.push('studio-missing-storage');
    if ((layout.clearances['studio-entry-mm'] ?? 0) < 760) issues.push('studio-entry-route');
    issues.push(...validateStudioLayout(layout).issues.map((issue) => issue.code));
  }
  if (layout.review.functional === false) issues.push(layout.rejectionReason ?? 'manual-functional-review-fail');
  return { pass: issues.length === 0, issues };
}

function strategySignature(layout) {
  return layout.furniture.filter((item) => !['door', 'window'].includes(item.type)).map((item) => `${item.type}:${item.rotationDeg}:${Math.round(item.xMm / 100)}:${Math.round(item.yMm / 100)}`).join('|');
}

function distinctivenessReview(layout, familySeen) {
  const sig = strategySignature(layout);
  if (familySeen.has(sig) || layout.review.distinctiveness === false) return { pass: false, reason: layout.rejectionReason ?? 'duplicate candidate' };
  familySeen.add(sig);
  return { pass: true, reason: null };
}

function visualReview(layout) {
  // Manual review decisions are authored in the candidate spec; this function only
  // records the review result and the questions used by the reviewer.
  const questions = [
    'bed legible', 'route legible', 'desk usable', 'wardrobe usable', 'scale plausible',
    'no dead-end', 'meaningfully different', 'human choice', '搬家具時可照做', 'no algorithmic artefact',
  ];
  return { pass: layout.review.visual !== false, questions, reviewer: 'product-002-redraw-review', reviewedOn: now };
}

function escapeXml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** The drawing on the site, as a file that opens on its own. */
function renderSvg(layout) {
  return renderLayoutSvg(layout, { mode: 'measurements', standalone: true });
}

function renderContactSheet(layouts, title) {
  const cols = 5;
  const cellW = 420;
  const cellH = 520;
  const rows = Math.ceil(layouts.length / cols);
  const cells = layouts.map((layout, index) => {
    const x = (index % cols) * cellW;
    const y = Math.floor(index / cols) * cellH + 40;
    const drawing = renderLayoutSvg(layout, { mode: 'measurements', standalone: true })
      .replace(' width="800"', ` x="${x + 15}" y="${y + 56}" width="${cellW - 30}" height="${cellH - 70}"`);
    return `<rect x="${x + 6}" y="${y}" width="${cellW - 12}" height="${cellH - 10}" rx="8" fill="#fffdf9" stroke="#d8d1c4"/><text x="${x + 18}" y="${y + 24}" font-size="14" font-weight="700">${escapeXml(layout.id)} · ${escapeXml(layout.archetype)}</text><text x="${x + 18}" y="${y + 44}" font-size="11">${escapeXml(Object.entries(layout.clearances).map(([key, value]) => `${key.replace(/-mm$/, '')} ${value}`).join(' · '))}</text>${drawing}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cellW}" height="${rows * cellH + 40}"><rect width="100%" height="100%" fill="#f1eee7"/><text x="18" y="26" font-size="18" font-weight="700">${escapeXml(title)}</text>${cells}</svg>`;
}

async function main() {
  await mkdir(SVG_DIR, { recursive: true });
  const candidates = [...approvedPlans(), ...rejectedCandidates()];
  const familySeen = new Map();
  const processed = [];
  const rejected = [];
  for (const candidate of candidates) {
    const validation = validateLayoutGeometry(candidate);
    const familySet = familySeen.get(candidate.family) ?? new Set();
    familySeen.set(candidate.family, familySet);
    const functional = functionalReview(candidate);
    const distinctiveness = distinctivenessReview(candidate, familySet);
    const visual = visualReview(candidate);
    const status = !validation.valid ? 'rejected' : !functional.pass ? 'rejected' : !visual.pass ? 'rejected' : !distinctiveness.pass ? 'rejected' : 'approved';
    const result = { ...candidate, areaMm2: candidate.roomWidthMm * candidate.roomLengthMm, qualityStatus: status, layoutDistinctiveness: distinctiveness.pass ? 1 : 0, clearanceClassification: Object.fromEntries(Object.entries(candidate.clearances).map(([key, value]) => [key, clearanceClass(value)])), validation, functionalReview: functional, visualReview: visual, distinctivenessReview: distinctiveness, validatedOn: now };
    processed.push(result);
    const rejectionReason = candidate.rejectionReason || validation.issues.map((issue) => issue.code).join(', ') || functional.issues.join(', ') || distinctiveness.reason || 'review failed';
    if (status === 'rejected') rejected.push({ id: candidate.id, family: candidate.family, reason: rejectionReason, validation, functionalReview: functional, visualReview: visual, distinctivenessReview: distinctiveness });
    await writeFile(path.join(SVG_DIR, `${candidate.id}.svg`), renderSvg(result), 'utf8');
  }
  const approved = processed.filter((layout) => layout.qualityStatus === 'approved');
  // Every authored plan must pass; a plan that fails is a drawing to fix, not one to drop quietly.
  const failed = approvedPlans().filter((plan) => !approved.some((layout) => layout.id === plan.id));
  if (failed.length) {
    for (const { id } of failed) console.error(id, JSON.stringify(rejected.find((row) => row.id === id)));
    process.exitCode = 1;
  } else {
    await writeFile(REGISTRY, `// Generated by scripts/product-002-dataset.mjs. Do not edit manually.\nimport type { LayoutRecord } from './types';\n\nexport const approvedLayouts = ${JSON.stringify(approved, null, 2)} as unknown as LayoutRecord[];\n`, 'utf8');
  }
  const candidateSummary = { generatedOn: now, version: VERSION, candidateCount: processed.length, approvedCount: approved.length, rejectedCount: rejected.length, clearancePolicy: CLEARANCE_POLICY, familyCounts: Object.fromEntries([...new Set(processed.map((layout) => layout.family))].map((family) => [family, { candidates: processed.filter((layout) => layout.family === family).length, approved: approved.filter((layout) => layout.family === family).length }])), rejectedReasons: rejected.reduce((map, row) => { const key = row.reason.split(':')[0]; map[key] = (map[key] ?? 0) + 1; return map; }, {}) };
  await writeFile(path.join(REVIEW_DIR, 'candidate-layouts.json'), JSON.stringify(processed, null, 2), 'utf8');
  await writeFile(path.join(REVIEW_DIR, 'approved-layouts.json'), JSON.stringify(approved, null, 2), 'utf8');
  await writeFile(path.join(REVIEW_DIR, 'rejected-layouts.json'), JSON.stringify(rejected, null, 2), 'utf8');
  await writeFile(path.join(REVIEW_DIR, 'validation-report.json'), JSON.stringify(candidateSummary, null, 2), 'utf8');
  const candidateSheet = renderContactSheet(processed, 'PRODUCT-002 Candidate Layout Review');
  const approvedSheet = renderContactSheet(approved, 'PRODUCT-002 Approved Layout Review');
  await writeFile(path.join(REVIEW_DIR, 'candidate-contact-sheet.svg'), candidateSheet, 'utf8');
  await writeFile(path.join(REVIEW_DIR, 'approved-contact-sheet.svg'), approvedSheet, 'utf8');
  await sharp(Buffer.from(candidateSheet)).png().toFile(path.join(REVIEW_DIR, 'candidate-contact-sheet.png'));
  await sharp(Buffer.from(approvedSheet)).png().toFile(path.join(REVIEW_DIR, 'approved-contact-sheet.png'));
  console.log(JSON.stringify(candidateSummary, null, 2));
}

await main();
