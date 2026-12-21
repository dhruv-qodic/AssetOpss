import { z } from 'zod';
import { ASSET_STATUSES } from '@/constant/asset.constants';

/**
 * @description: Zod validation schema for creating and updating hardware asset records
 */
export const assetSchema = z
  .object({
    assetId: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, { message: 'Asset ID is required' })
      .regex(/^AST-\d{4}$/, {
        message: 'Asset ID must follow the format AST-XXXX (e.g., AST-1234)',
      }),
    name: z
      .string()
      .trim()
      .min(1, { message: 'Asset name is required' })
      .min(2, { message: 'Asset name must be at least 2 characters' }),
    model: z.string().trim().optional(),
    category: z
      .string({ error: 'Category is required' })
      .trim()
      .min(1, { message: 'Category is required' }),
    status: z
      .string({ error: 'Status is required' })
      .trim()
      .min(1, { message: 'Status is required' })
      .refine((val) => (ASSET_STATUSES as readonly string[]).includes(val), {
        message: 'Please select a valid status',
      }),
    location: z
      .string({ error: 'Location is required' })
      .trim()
      .min(1, { message: 'Location is required' }),
    serialNumber: z.string().trim().min(1, { message: 'Serial number is required' }),
    purchaseDate: z.string().min(1, { message: 'Purchase date is required' }),
    purchaseCost: z
      .number({ error: 'Purchase cost must be a valid number' })
      .min(0, { message: 'Purchase cost must be a positive number or zero' })
      .optional(),
    warrantyExpiry: z.string().optional(),
    notes: z.string().optional(),
    specifications: z.record(z.string(), z.string()).optional(),
  })
  .refine(
    (data) => {
      if (!data.purchaseDate || !data.warrantyExpiry || !data.warrantyExpiry.trim()) {
        return true;
      }
      const purchaseDateOnly = data.purchaseDate.trim().split('T')[0];
      const warrantyExpiryDateOnly = data.warrantyExpiry.trim().split('T')[0];
      return warrantyExpiryDateOnly >= purchaseDateOnly;
    },
    {
      message: 'Warranty date cannot be earlier than purchase date',
      path: ['warrantyExpiry'],
    },
  );

export type AssetFormData = z.infer<typeof assetSchema>;
