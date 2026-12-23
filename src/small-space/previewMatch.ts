import { FURNITURE_PRESETS } from './furniture-presets.ts';
import { matchLayouts } from './matcher.ts';
import { BED_PRESETS, findBedPreset, type BedPreset } from './presets.ts';
import type { FurnitureType, LayoutMatch, LayoutRecord, LayoutUnit, SizeMm } from './types.ts';

/** The free preview ships these layouts only, so every claim on the page must hold for this list. */
export const PREVIEW_SAMPLE_IDS = ['BR-SQ-002', 'BR-1012-001', 'BR-MN-001', 'BR-N-001', 'ST-MICRO-001', 'ST-SMALL-001'];

export type PreviewPiece = 'desk' | 'wardrobe';
export interface PreviewRequest {
  width: number;
  length: number;
  unit: LayoutUnit;
  bedId: string;
  pieces: PreviewPiece[];
  priority: string;
  locale: 'en' | 'zh';
}

function compactSize(presetId: string): SizeMm {
  const { widthMm, depthMm } = FURNITURE_PRESETS.find((item) => item.id === presetId)!;
  return { widthMm, depthMm };
}

// The sample bedrooms use compact pieces, the same default as the full Layout Vault.
export const PREVIEW_PIECE_SIZES: Record<PreviewPiece, SizeMm> = {
  desk: compactSize('desk-compact'),
  wardrobe: compactSize('wardrobe-compact-hinged'),
};

export function matchPreview(layouts: LayoutRecord[], request: PreviewRequest): LayoutMatch[] {
  const bed = findBedPreset(request.bedId);
  const furnitureSizesMm: Partial<Record<FurnitureType, SizeMm>> = {};
  request.pieces.forEach((piece) => { furnitureSizesMm[piece] = PREVIEW_PIECE_SIZES[piece]; });
  return matchLayouts(layouts, {
    width: request.width, length: request.length, unit: request.unit, shape: 'rectangle', occupancy: 'single',
    requiredFurniture: ['bed', ...request.pieces], priorities: [request.priority],
    locale: request.locale === 'en' ? 'en-US' : 'zh-TW', bedWidthMm: bed?.widthMm, bedDepthMm: bed?.depthMm, furnitureSizesMm,
  });
}

export interface PreviewChanges { drop: PreviewPiece[]; bed?: BedPreset }

/** Single changes that really lead to a sample in this list; empty when only a larger room would. */
export function previewChanges(layouts: LayoutRecord[], request: PreviewRequest): PreviewChanges {
  const drop = request.pieces.filter((piece) => matchPreview(layouts, { ...request, pieces: request.pieces.filter((other) => other !== piece) }).length > 0);
  const current = findBedPreset(request.bedId);
  const bed = BED_PRESETS
    .filter((candidate) => candidate.region === current?.region && candidate.widthMm < current.widthMm)
    .sort((a, b) => b.widthMm - a.widthMm)
    .find((candidate) => matchPreview(layouts, { ...request, bedId: candidate.id }).length > 0);
  return { drop, bed };
}
