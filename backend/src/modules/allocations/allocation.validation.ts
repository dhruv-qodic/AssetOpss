import { z } from 'zod';
import { ALLOCATION_STATUS } from '../../constants/statuses';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const allocationIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid allocation ID format'),
});

export const allocationAssetIdParamSchema = z.object({
  assetId: z.string().regex(objectIdRegex, 'Invalid asset ID format'),
});

export const listAllocationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.string().trim().optional(),
  employeeId: z.string().regex(objectIdRegex, 'Invalid employee ID format').optional(),
  assetId: z.string().regex(objectIdRegex, 'Invalid asset ID format').optional(),
  search: z.string().trim().optional(),
});

export const myAllocationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum([
      'all',
      ALLOCATION_STATUS.ACTIVE,
      ALLOCATION_STATUS.RETURN_REQUESTED,
      ALLOCATION_STATUS.COMPLETED,
    ])
    .optional()
    .default(ALLOCATION_STATUS.ACTIVE),
});

export const checkInAllocationSchema = z.object({
  assetId: z.string().regex(objectIdRegex, 'Valid assetId (MongoDB ObjectId) is required'),
  employeeId: z.string().regex(objectIdRegex, 'Valid employeeId (MongoDB ObjectId) is required'),
  expectedReturnDate: z.coerce.date().nullable().optional(),
  notes: z.string().trim().max(500).optional().default(''),
});

export const checkOutAllocationSchema = z.object({
  notes: z.string().trim().max(500).optional(),
});

export const bulkCheckOutSchema = z.object({
  assetIds: z
    .array(z.string().regex(objectIdRegex, 'Each assetId must be a valid MongoDB ObjectId'))
    .min(1, 'At least one asset ID is required'),
  notes: z.string().trim().max(500).optional(),
});

export type ListAllocationsQuery = z.infer<typeof listAllocationsQuerySchema>;
export type MyAllocationsQuery = z.infer<typeof myAllocationsQuerySchema>;
export type CheckInAllocationInput = z.infer<typeof checkInAllocationSchema>;
export type CheckOutAllocationInput = z.infer<typeof checkOutAllocationSchema>;
export type BulkCheckOutInput = z.infer<typeof bulkCheckOutSchema>;
