import { clearanceClass, type ClearanceSeverity } from './clearance-policy.ts';
import type { LayoutRecord } from './types.ts';

/**
 * Plain-language dimension facts for the /layout-guides/ pages.
 *
 * Everything here is derived from the layout records themselves (room envelope,
 * furniture footprints, measured clearances) plus fixed unit constants. Nothing
 * is estimated or invented: the guides previously showed only the SVG and a
 * caption, which left each page with very little text that was not boilerplate.
 */

export const SQM_PER_PING = 3.3058;
export const SQFT_PER_SQM = 10.7639;

export type GuideLocale = 'zh' | 'en';

export interface GuideClearanceFact {
  label: string;
  mm: number;
  size: string;
  severity: ClearanceSeverity;
  severityLabel: string;
}

export interface GuideLayoutFacts {
  id: string;
  archetype: string;
  room: string;
  area: string;
  items: string;
  clearances: GuideClearanceFact[];
}

const itemLabels: Record<GuideLocale, Record<string, string>> = {
  zh: {
    bed: '床',
    nightstand: '床頭櫃',
    wardrobe: '衣櫃',
    desk: '書桌',
    chair: '椅子',
    dresser: '抽屜櫃',
    shelving: '層架',
    loveseat: '雙人沙發',
    sofa: '沙發',
    'dining-table': '餐桌',
    'storage-cabinet': '收納櫃',
  },
  en: {
    bed: 'Bed',
    nightstand: 'Nightstand',
    wardrobe: 'Wardrobe',
    desk: 'Desk',
    chair: 'Chair',
    dresser: 'Dresser',
    shelving: 'Shelving',
    loveseat: 'Loveseat',
    sofa: 'Sofa',
    'dining-table': 'Dining table',
    'storage-cabinet': 'Storage cabinet',
  },
};

const bedPresetLabels: Record<GuideLocale, Record<string, string>> = {
  zh: { 'us-queen': 'Queen', 'us-full': 'Full', 'us-twin': 'Twin', 'tw-5-ft': '台灣 5 尺', 'eu-single': '歐規單人' },
  en: { 'us-queen': 'Queen', 'us-full': 'Full', 'us-twin': 'Twin', 'tw-5-ft': 'Taiwan 5 ft', 'eu-single': 'EU single' },
};

export const clearanceLabels: Record<GuideLocale, Record<string, string>> = {
  zh: {
    'bed-side-mm': '床邊通道',
    'wardrobe-opening-mm': '衣櫃前方',
    'dresser-opening-mm': '抽屜櫃前方',
    'chair-pullback-mm': '椅子後退',
    'primary-route-mm': '主要動線',
    'studio-entry-mm': '進門直線距離',
  },
  en: {
    'bed-side-mm': 'Bed side',
    'wardrobe-opening-mm': 'In front of wardrobe',
    'dresser-opening-mm': 'In front of dresser',
    'chair-pullback-mm': 'Chair pull-back',
    'primary-route-mm': 'Main route',
    'studio-entry-mm': 'Straight in from the door',
  },
};

const severityLabels: Record<GuideLocale, Record<ClearanceSeverity, string>> = {
  zh: { comfortable: '寬鬆', practical: '堪用', tight: '偏緊', conflict: '衝突' },
  en: { comfortable: 'comfortable', practical: 'practical', tight: 'tight', conflict: 'conflict' },
};

export function describeArea(widthMm: number, lengthMm: number, locale: GuideLocale): string {
  const sqm = (widthMm * lengthMm) / 1_000_000;
  const sqft = sqm * SQFT_PER_SQM;
  if (locale === 'zh') return `${sqm.toFixed(2)} m²，約 ${(sqm / SQM_PER_PING).toFixed(2)} 坪，約 ${Math.round(sqft)} 平方呎`;
  return `${sqm.toFixed(2)} m², about ${Math.round(sqft)} sq ft (${(sqm / SQM_PER_PING).toFixed(2)} ping)`;
}

/** Feet and inches, e.g. "9 ft 10 in"; whole feet stay "10 ft". */
function feetInches(mm: number): string {
  const inches = Math.round(mm / 25.4);
  const rest = inches % 12;
  return rest === 0 ? `${inches / 12} ft` : `${Math.floor(inches / 12)} ft ${rest} in`;
}

/** Half-inch steps, so 750 mm reads 29.5 in and stays below the 30 in grade. */
const clearanceInches = (mm: number) => Math.round((mm / 25.4) * 2) / 2;

/** Room size in the reader's units: feet and inches first in English, centimetres in Chinese. */
export function roomSizeText(widthMm: number, lengthMm: number, locale: GuideLocale): string {
  if (locale === 'zh') return `${Math.round(widthMm / 10)} × ${Math.round(lengthMm / 10)} 公分`;
  const width = feetInches(widthMm);
  const length = feetInches(lengthMm);
  const bothWhole = !width.includes(' in') && !length.includes(' in');
  return `${bothWhole ? width.replace(' ft', '') : width} × ${length} (${widthMm} × ${lengthMm} mm)`;
}

export function describeGuideLayouts(layouts: LayoutRecord[], locale: GuideLocale): GuideLayoutFacts[] {
  return layouts.map((layout) => {
    const furniture = layout.furniture.filter((item) => item.type !== 'door' && item.type !== 'window');
    const names = furniture
      .map((item) => {
        const name = itemLabels[locale][item.type] ?? item.type;
        const preset = item.type === 'bed' && item.presetId ? bedPresetLabels[locale][item.presetId] : undefined;
        if (locale === 'zh') return `${preset ? `${name}（${preset}）` : name} ${Math.round(item.widthMm / 10)} × ${Math.round(item.depthMm / 10)}`;
        const label = preset ? `${preset} bed` : name;
        return `${label} ${Math.round(item.widthMm / 25.4)} × ${Math.round(item.depthMm / 25.4)} in (${item.widthMm} × ${item.depthMm} mm)`;
      });
    const items = [...new Set(names)]
      .map((name) => {
        const count = names.filter((entry) => entry === name).length;
        if (count === 1) return name;
        return locale === 'zh' ? `${name}（${count} 件）` : `${count} × ${name}`;
      })
      .join(locale === 'zh' ? '；' : '; ');
    const clearances = Object.entries(layout.clearances).map(([key, mm]) => {
      const severity = clearanceClass(mm);
      const size = locale === 'zh' ? `${Math.round(mm / 10)}` : `${clearanceInches(mm)} in (${mm} mm)`;
      return { label: clearanceLabels[locale][key] ?? key, mm, size, severity, severityLabel: severityLabels[locale][severity] };
    });
    return {
      id: layout.id,
      archetype: (locale === 'zh' ? layout.zh?.archetype : undefined) ?? layout.archetype ?? layout.id,
      room: roomSizeText(layout.roomWidthMm, layout.roomLengthMm, locale),
      area: describeArea(layout.roomWidthMm, layout.roomLengthMm, locale),
      items,
      clearances,
    };
  });
}
