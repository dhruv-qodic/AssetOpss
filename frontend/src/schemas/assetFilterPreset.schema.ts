import { z } from 'zod';

import { ASSET_STATUSES } from '@/constant/asset.constants';

import type { AssetStatus } from '@/types/asset';

const assetCategorySchema = z.string().min(1);

const assetStatusSchema = z.custom<AssetStatus>((value) =>
  ASSET_STATUSES.includes(value as AssetStatus),
);

const costRangeSchema = z.object({
  min: z.number().nullable(),
  max: z.number().nullable(),
});

const assetFilterValuesSchema = z.object({
  searchKeyword: z.string(),
  selectedCategories: z.array(assetCategorySchema),
  selectedStatuses: z.array(assetStatusSchema),
  selectedDepartments: z.array(z.string()),
  costRange: costRangeSchema,
  warrantyFilter: z.enum(['30-days', '60-days', '90-days', 'expired']).nullable().optional(),
});

const assetFilterPresetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  filters: assetFilterValuesSchema,
  createdAt: z.string(),
});

/**
 * @description: Zod validation schema for an array of saved asset filter presets
 */
export const assetFilterPresetsSchema = z.array(assetFilterPresetSchema);

export type AssetFilterPreset = z.infer<typeof assetFilterPresetSchema>;
