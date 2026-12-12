import type { Design, FurnitureItem, PlannerStrings } from './types';
import { runFengShuiChecks, runStructuralChecks } from './checks';
import './quickTools.css';

import { footprint } from './footprint';

// Only compare facing edges with a shared projection. A gap is not a pathfinding result.
export function closestGap(design: Design) {
  const blocks = design.items.filter((i) => !['window', 'door', 'mirror'].includes(i.type)).map(footprint);
  let nearest: { distance: number; a: FurnitureItem; b: FurnitureItem } | undefined;
  blocks.forEach((a, i) => {
    for (const b of blocks.slice(i + 1)) {
      const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
      const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
      if (dx >= 0 && dy >= 0) continue;
      const distance = Math.floor(Math.max(0, dx, dy));
      if (!nearest || distance < nearest.distance) nearest = { distance, a, b };
    }
  });
  return nearest;
}

export function quickTools(
  svg: SVGSVGElement,
  strings: PlannerStrings,
  state: { design: Design; selectedId: string | null },
  refresh: () => void,
  png: (anchor: HTMLElement) => void,
) {
  const bar = document.createElement('div');
  bar.className = 'rf-quick';
  bar.innerHTML = `<div class="rf-summary" aria-live="polite"></div>
    <div class="rf-buttons"><button data-move="png" type="button">匯出 PNG</button>
    <span>點選家具後可微調 5 cm</span></div>
    <details><summary>檢查方法與調整建議</summary>
    量相對家具邊緣最小間距，未滿 45 cm 建議挪開，45 至 59 cm 再量，60 cm 起仍需實走。貼齊的家具也會計入。門口按開門區估算，另請實測櫃門與樑線。
    <div class="rf-measure">
      <label>櫃前淨深 cm<input type="number" min="0" inputmode="decimal" /></label>
      <label>門片寬 cm<input type="number" min="1" inputmode="decimal" /></label>
      <label>床與樑投影<select><option>尚未核對</option><option>有重疊</option><option>已避開</option></select></label>
    </div>
    <output aria-live="polite">現場複核平開門，量衣櫃正面到障礙物的距離。</output>
    <p><a href="/zh/blog/wardrobe-facing-bed-feng-shui/">櫃前留多少</a> · <a href="/zh/blog/beam-over-desk-bed-layout/">核對樑線</a> · <a href="/zh/blog/bed-facing-door-feng-shui/">床對門調整</a></p></details>`;
  svg.after(bar);
  const [depth, leaf] = bar.querySelectorAll('input');
  const beam = bar.querySelector('select')!;
  bar.addEventListener('input', () => {
    const free = Math.floor(depth.valueAsNumber - leaf.valueAsNumber);
    const clearance =
      depth.valueAsNumber >= 0 && leaf.valueAsNumber > 0
        ? free < 0
          ? '櫃門可能打不開，試移開前方家具。'
          : '櫃門打開後還剩 ' + free + ' cm，另留站立空間。'
        : '請量櫃前淨深與門片寬度。';
    bar.querySelector('output')!.value =
      clearance + (beam.selectedIndex === 1 ? '床與樑線重疊，可試移床再核對。' : '');
  });
  const buttons = bar.querySelector('.rf-buttons')!;
  const hint = bar.querySelector('span')!;
  const summary = bar.querySelector<HTMLElement>('.rf-summary')!;
  const actions = [
    ['left', '←', '左移'],
    ['right', '→', '右移'],
    ['up', '↑', '上移'],
    ['down', '↓', '下移'],
    ['rotate', '轉 90°', '旋轉 90 度'],
    ['size', '尺寸', '切換常用尺寸'],
    ['delete', '刪除', '刪除選取家具'],
  ];
  for (const [id, label, name] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.move = id;
    button.setAttribute('aria-label', name + (name.endsWith('移') ? ' 5 公分' : ''));
    buttons.append(button);
  }
  const sizes: Record<string, number[][]> = {
    bed: [
      [100, 188],
      [152, 188],
      [182, 188],
    ],
    desk: [
      [100, 50],
      [120, 60],
    ],
    wardrobe: [
      [120, 60],
      [150, 60],
    ],
    sofa: [
      [160, 85],
      [200, 90],
    ],
    diningTable: [
      [120, 75],
      [150, 90],
    ],
  };
  const selected = () => state.design.items.find((i) => i.id === state.selectedId);
  buttons.addEventListener('click', (event) => {
    const action = (event.target as HTMLElement).dataset.move;
    if (action === 'png') return png(bar);
    const item = selected();
    if (!item || !action) return;
    if (action === 'rotate') item.rotation = (item.rotation + 90) % 360;
    if (action === 'delete') {
      state.design.items = state.design.items.filter((i) => i !== item);
      state.selectedId = null;
    }
    if (action === 'size' && sizes[item.type]) {
      const list = sizes[item.type];
      const index = list.findIndex(([w, h]) => item.w === w && item.h === h);
      [item.w, item.h] = list[(index + 1) % list.length];
    }
    if (action === 'left') item.x -= 5;
    if (action === 'right') item.x += 5;
    if (action === 'up') item.y -= 5;
    if (action === 'down') item.y += 5;
    const box = footprint(item);
    item.x += Math.max(0, Math.min(state.design.room.w - box.w, box.x)) - box.x;
    item.y += Math.max(0, Math.min(state.design.room.h - box.h, box.y)) - box.y;
    refresh();
  });
  return () => {
    const item = selected();
    const gap = closestGap(state.design);
    const alerts = runStructuralChecks(state.design, strings);
    const blocked = alerts.some((a) => a.id === 'door');
    const outside = alerts.some((a) => a.id === 'bounds');
    const door = state.design.items.some((i) => i.type === 'door');
    const notes = runFengShuiChecks(state.design, strings);
    const status =
      outside || blocked || (gap && gap.distance < 45)
        ? '需調整'
        : !gap || gap.distance < 60
          ? '待確認'
          : '間距達 60 cm';
    const gapText = gap
      ? strings.furniture[gap.a.type] + ' ↔ ' + strings.furniture[gap.b.type] + ' ' + gap.distance + ' cm'
      : '尚無相對家具';
    const parts = [status, gapText, door ? (blocked ? '移開門口家具' : '門口未見遮擋') : '未放門'];
    if (outside) parts.push('家具超出邊界');
    if (notes.some((a) => a.id === 'fs-bed-door')) parts.push('核對床與門');
    if (notes.some((a) => a.id === 'fs-mirror-bed')) parts.push('核對鏡面反射');
    summary.dataset.status = status;
    summary.textContent = parts.join(' · ');
    hint.textContent = item
      ? strings.furniture[item.type] + ' ' + item.w + '×' + item.h + ' cm · 每次移 5 cm'
      : '點選家具後可微調 5 cm';
    buttons.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.hidden = b.dataset.move !== 'png' && (!item || (b.dataset.move === 'size' && !sizes[item.type]));
    });
  };
}
