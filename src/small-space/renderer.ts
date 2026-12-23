import { itemRect } from './geometry.ts';
import { backWall } from './measure.ts';
import type { LayoutItem, LayoutRecord } from './types.ts';

export type LayoutRenderMode = 'simple' | 'measurements';

const itemFill: Record<string, string> = {
  bed: '#c9d9ce',
  desk: '#ead3bd',
  wardrobe: '#d9cfbb',
  dresser: '#dfd0c4',
  shelving: '#d8d2c0',
  'storage-cabinet': '#d8d2c0',
  chair: '#ead9c7',
  sofa: '#cbdbe1',
  loveseat: '#cbdbe1',
  'dining-table': '#e6d9ae',
  nightstand: '#d8d2c0',
  custom: '#deddd7',
};

const itemLabel: Record<string, string> = {
  bed: 'Bed', desk: 'Desk', wardrobe: 'Wardrobe', dresser: 'Dresser', shelving: 'Shelving',
  'storage-cabinet': 'Storage', chair: 'Chair', sofa: 'Sofa', loveseat: 'Loveseat',
  'dining-table': 'Dining', nightstand: 'Nightstand', custom: 'Item', door: 'Door', window: 'Window',
};

const itemLabelZh: Record<string, string> = {
  bed: '床', desk: '書桌', wardrobe: '衣櫃', dresser: '斗櫃', shelving: '層架',
  'storage-cabinet': '收納櫃', chair: '椅子', sofa: '沙發', loveseat: '雙人沙發',
  'dining-table': '餐桌', nightstand: '床頭櫃', custom: '家具', door: '門', window: '窗',
};

/** Width of a text in units of its font size. */
function textEms(text: string): number {
  return [...text].reduce((sum, character) => sum + (character.charCodeAt(0) > 0x2e7f ? 1 : 0.6), 0);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));
}

function line(x1: number, y1: number, x2: number, y2: number, stroke: string, width: number): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
}

/** The leaf stands open against the nearest side wall; the dashed arc is the floor it sweeps. */
function renderDoor(item: LayoutItem, layout: LayoutRecord, label: string): string {
  const box = itemRect(item);
  const wall = backWall(item);
  const swing = item.swingMm ?? item.widthMm;
  const flat = wall === 'top' || wall === 'bottom';
  const edge = { top: 0, left: 0, right: layout.roomWidthMm, bottom: layout.roomLengthMm }[wall];
  const inward = wall === 'top' || wall === 'left' ? 1 : -1;
  const [start, end, length] = flat ? [box.left, box.right, layout.roomWidthMm] : [box.top, box.bottom, layout.roomLengthMm];
  const hinge = start <= length - end ? start : end;
  const latch = hinge === start ? end : start;
  const at = (along: number, out: number): [number, number] => flat ? [along, edge + out * inward] : [edge + out * inward, along];
  const [hingeX, hingeY] = at(hinge, 0);
  const [latchX, latchY] = at(latch, 0);
  const [leafX, leafY] = at(hinge, swing);
  const sweep = (latchX - hingeX) * (leafY - hingeY) - (latchY - hingeY) * (leafX - hingeX) > 0 ? 1 : 0;
  return `<g class="rf-layout-fixture">${line(hingeX, hingeY, latchX, latchY, '#fbfaf6', 26)}${line(hingeX, hingeY, leafX, leafY, '#b86b3d', 34)}<path d="M ${latchX} ${latchY} A ${swing} ${swing} 0 0 ${sweep} ${leafX} ${leafY}" fill="none" stroke="#b86b3d" stroke-width="9" stroke-dasharray="36 26"/><title>${label}</title></g>`;
}

function renderWindow(item: LayoutItem, layout: LayoutRecord, label: string): string {
  const box = itemRect(item);
  const wall = backWall(item);
  const edge = { top: 0, left: 0, right: layout.roomWidthMm, bottom: layout.roomLengthMm }[wall];
  const pane = (width: number, stroke: string): string => wall === 'top' || wall === 'bottom'
    ? line(box.left, edge, box.right, edge, stroke, width)
    : line(edge, box.top, edge, box.bottom, stroke, width);
  return `<g class="rf-layout-fixture">${pane(64, '#1d5168')}${pane(30, '#d5e6ec')}<title>${label}</title></g>`;
}

function renderPillows(item: LayoutItem): string {
  const box = itemRect(item);
  const count = item.widthMm >= 1300 ? 2 : 1;
  const gap = 60;
  const depth = 340;
  const width = (item.widthMm - gap * (count + 1)) / count;
  return Array.from({ length: count }, (_, index) => {
    const along = gap + index * (width + gap);
    const [x, y, w, h] = {
      top: [box.left + along, box.top + gap, width, depth],
      bottom: [box.left + along, box.bottom - gap - depth, width, depth],
      left: [box.left + gap, box.top + along, depth, width],
      right: [box.right - gap - depth, box.top + along, depth, width],
    }[backWall(item)];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="40" fill="#ffffff" stroke="#8fa294" stroke-width="7"/>`;
  }).join('');
}

function renderItem(item: LayoutItem, layout: LayoutRecord, mode: LayoutRenderMode, locale: 'en' | 'zh'): string {
  const labels = locale === 'zh' ? itemLabelZh : itemLabel;
  const text = item.label ?? labels[item.type] ?? item.type;
  const label = escapeHtml(text);
  if (item.type === 'door') return renderDoor(item, layout, label);
  if (item.type === 'window') return renderWindow(item, layout, label);

  const box = itemRect(item);
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  const largest = Math.max(layout.roomWidthMm, layout.roomLengthMm) * 0.044;
  let lines = mode === 'measurements' ? [text, `${item.widthMm} × ${item.depthMm}`] : [text];
  // Tall, narrow pieces read better with the name along them.
  const fit = (across: number, down: number): number => Math.min(largest, (across * 0.9) / Math.max(...lines.map(textEms)), (down * 0.8) / (lines.length * 1.15));
  // A size nobody can read is noise; small pieces keep their name only.
  if (Math.max(fit(width, height), fit(height, width)) < largest * 0.5) lines = [text];
  const upright = fit(width, height);
  const turned = fit(height, width);
  const sideways = item.type !== 'bed' && turned > upright * 1.25;
  const fontSize = Math.round(sideways ? turned : upright);
  // A bed keeps its name off the pillows.
  const shift = item.type === 'bed' ? { top: [0, 200], bottom: [0, -200], left: [200, 0], right: [-200, 0] }[backWall(item)] : [0, 0];
  const centreX = Math.round(box.left + width / 2 + shift[0]);
  const centreY = Math.round(box.top + height / 2 + shift[1]);
  const spans = lines.map((entry, index) => `<text x="${centreX}" y="${Math.round(centreY + fontSize * (0.35 + 1.15 * (index - (lines.length - 1) / 2)))}" text-anchor="middle" class="rf-layout-label" style="font-size:${fontSize}px">${escapeHtml(entry)}</text>`).join('');
  return `<g class="rf-layout-item"><rect x="${box.left}" y="${box.top}" width="${width}" height="${height}" rx="22" fill="${itemFill[item.type] ?? itemFill.custom}" stroke="#4a554c" stroke-width="10"/>${item.type === 'bed' ? renderPillows(item) : ''}<g${sideways ? ` transform="rotate(-90 ${centreX} ${centreY})"` : ''}>${spans}</g><title>${label}, ${item.widthMm} ${locale === 'zh' ? '×' : 'by'} ${item.depthMm} ${locale === 'zh' ? '公釐' : 'millimetres'}</title></g>`;
}

const wallNames = {
  en: { top: 'top', right: 'right', bottom: 'bottom', left: 'left' },
  zh: { top: '上方', right: '右側', bottom: '下方', left: '左側' },
};

/** The openings the plan was drawn with. */
export function openingNote(layout: LayoutRecord, locale: 'en' | 'zh' = 'en'): string {
  const wall = (type: 'door' | 'window'): string => {
    const item = layout.furniture.find((entry) => entry.type === type);
    return item ? wallNames[locale][backWall(item)] : '';
  };
  return locale === 'zh'
    ? `門開在${wall('door')}牆、靠左下角，向房內開。窗在${wall('window')}牆。圖上的虛線弧是門片掃過的範圍，沒有放家具。`
    : `The door is in the ${wall('door')} wall by the bottom-left corner and opens into the room. The window is in the ${wall('window')} wall. The dashed arc is the floor the door sweeps, and it is kept clear.`;
}

/** Where the main pieces stand, for people who cannot see the drawing. */
export function layoutTextSummary(layout: LayoutRecord, locale: 'en' | 'zh' = 'en'): string {
  const wall = (type: LayoutItem['type']): string | undefined => {
    const item = layout.furniture.find((entry) => entry.type === type);
    return item && wallNames[locale][backWall(item)];
  };
  const [bed, desk, wardrobe, door] = [wall('bed'), wall('desk'), wall('wardrobe'), wall('door')];
  if (locale === 'zh') {
    return [door && `門在${door}牆，向房內開`, bed && `床頭靠${bed}牆`, desk && `書桌靠${desk}牆`, wardrobe && `衣櫃靠${wardrobe}牆`].filter(Boolean).join('，') || '家具依比例配置於房間內';
  }
  const text = [door && `door in the ${door} wall, opening into the room`, bed && `head of the bed on the ${bed} wall`, desk && `desk on the ${desk} wall`, wardrobe && `wardrobe on the ${wardrobe} wall`].filter(Boolean).join(', ') || 'furniture is arranged to scale within the room';
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

const standaloneStyle = '<style>text{font-family:"Noto Sans TC","Microsoft JhengHei",Arial,sans-serif;fill:#26352f}</style>';

export function renderLayoutSvg(layout: LayoutRecord, options: { mode?: LayoutRenderMode; locale?: 'en' | 'zh'; labelledBy?: string; standalone?: boolean } = {}): string {
  const mode = options.mode ?? 'simple';
  const locale = options.locale ?? 'en';
  const width = layout.roomWidthMm;
  const height = layout.roomLengthMm;
  const pad = Math.max(80, Math.round(Math.min(width, height) * 0.055));
  const foot = mode === 'measurements' ? pad * 2 : pad;
  const title = escapeHtml((locale === 'zh' ? layout.zh?.archetype : undefined) ?? layout.archetype ?? layout.id);
  const description = escapeHtml(layoutTextSummary(layout, locale));
  const dimensions = mode === 'measurements'
    ? `<text x="${width / 2}" y="${height + pad * 1.35}" text-anchor="middle" class="rf-layout-dimension" style="font-size:${Math.round(Math.max(width, height) * 0.038)}px">${width} × ${height} mm</text>`
    : '';
  // Openings are drawn last, so a desk under the window does not hide it.
  const order = (item: LayoutItem): number => (item.type === 'door' || item.type === 'window' ? 1 : 0);
  const items = [...layout.furniture].sort((a, b) => order(a) - order(b)).map((item) => renderItem(item, layout, mode, locale)).join('');
  const naming = options.standalone ? ' xmlns="http://www.w3.org/2000/svg" width="800"' : ` aria-labelledby="${options.labelledBy ?? ''}"`;
  return `<svg class="rf-layout-svg" viewBox="${-pad} ${-pad} ${width + pad * 2} ${height + pad + foot}" role="img"${naming}><title>${title}</title><desc>${description}</desc>${options.standalone ? standaloneStyle : ''}<rect x="0" y="0" width="${width}" height="${height}" fill="#fbfaf6" stroke="#26352f" stroke-width="18"/>${items}${dimensions}</svg>`;
}

export { escapeHtml };
