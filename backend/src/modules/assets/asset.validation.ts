import { z } from 'zod';
import { ASSET_STATUS } from '../../constants/statuses';

const objectIdRegex = /^[a-f\d]{24}$/i;
export const ASSET_TAG_REGEX = /^AST-\d{4}$/;

export const assetIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid asset ID format'),
});

const ASSET_STATUS_VALUES = [
  ASSET_STATUS.AVAILABLE,
  ASSET_STATUS.ALLOCATED,
  ASSET_STATUS.MAINTENANCE,
  ASSET_STATUS.RETIRED,
] as const;

export const listAssetsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  status: z.string().trim().optional(),
  category: z.string().trim().optional(),
  location: z.string().trim().optional(),
  minCost: z.coerce.number().min(0).optional(),
  maxCost: z.coerce.number().min(0).optional(),
  warrantyFilter: z.enum(['all', 'active', 'expiring_soon', 'expired']).optional(),
  hasFilter: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((val) => val === true || val === 'true'),
  sortBy: z
    .enum([
      'recently_added',
      'name_asc',
      'name_desc',
      'asset_tag_asc',
      'asset_tag_desc',
      'purchase_date_desc',
    ])
    .optional()
    .default('recently_added'),
});

export const createAssetSchema = z.object({
  assetTag: z
    .string()
    .trim()
    .toUpperCase()
    .regex(ASSET_TAG_REGEX, 'Asset ID must follow the format AST-XXXX (e.g., AST-1234)')
    .optional(),
  name: z.string().trim().min(2, 'Asset name must be at least 2 characters'),
  category: z.string().trim().min(1, 'Category is required'),
  brand: z.string().trim().optional().default(''),
  model: z.string().trim().optional().default(''),
  serialNumber: z.string().trim().min(1, 'Serial number is required'),
  purchaseDate: z.coerce.date({ message: 'Valid purchase date is required' }),
  purchaseCost: z.coerce.number().min(0, 'Purchase cost cannot be negative').optional().default(0),
  warrantyExpiry: z.coerce.date().nullable().optional(),
  status: z.enum(ASSET_STATUS_VALUES).optional().default(ASSET_STATUS.AVAILABLE),
  condition: z.string().trim().optional().default('GOOD'),
  location: z.string().trim().min(1, 'Location is required'),
  image: z.string().trim().optional(),
  specifications: z.record(z.string(), z.string()).optional().default({}),
  notes: z.string().trim().optional().default(''),
});

export const updateAssetSchema = z
  .object({
    assetTag: z
      .string()
      .trim()
      .toUpperCase()
      .regex(ASSET_TAG_REGEX, 'Asset ID must follow the format AST-XXXX (e.g., AST-1234)')
      .optional(),
    name: z.string().trim().min(2).optional(),
    category: z.string().trim().min(1).optional(),
    brand: z.string().trim().optional(),
    model: z.string().trim().optional(),
    serialNumber: z.string().trim().min(1).optional(),
    purchaseDate: z.coerce.date().optional(),
    purchaseCost: z.coerce.number().min(0).optional(),
    warrantyExpiry: z.coerce.date().nullable().optional(),
    status: z.enum(ASSET_STATUS_VALUES).optional(),
    condition: z.string().trim().optional(),
    location: z.string().trim().min(1).optional(),
    image: z.string().trim().optional(),
    specifications: z.record(z.string(), z.string()).optional(),
    notes: z.string().trim().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one asset field must be provided for update',
  });

export const bulkCreateAssetsSchema = z.object({
  assets: z
    .array(createAssetSchema)
    .min(1, 'At least one asset record is required')
    .max(500, 'Cannot import more than 500 assets at once'),
});

export const exportAssetsQuerySchema = listAssetsQuerySchema
  .omit({ page: true, limit: true })
  .extend({
    ids: z.string().trim().optional(),
  });

export const bulkUpdateAssetStatusSchema = z.object({
  assetIds: z
    .array(z.string().regex(objectIdRegex, 'Each assetId must be a valid MongoDB ObjectId'))
    .min(1, 'At least one asset ID is required'),
  status: z.enum([ASSET_STATUS.AVAILABLE, ASSET_STATUS.RETIRED], {
    message: 'Bulk status update is strictly restricted to AVAILABLE or RETIRED',
  }),
});

export type ListAssetsQuery = z.infer<typeof listAssetsQuerySchema>;
export type ExportAssetsQuery = z.infer<typeof exportAssetsQuerySchema>;
export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type BulkCreateAssetsInput = z.infer<typeof bulkCreateAssetsSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type BulkUpdateAssetStatusInput = z.infer<typeof bulkUpdateAssetStatusSchema>;
