import { z } from 'zod';
import {
  ASSET_REQUEST_PRIORITIES,
  ASSET_REQUEST_TYPES,
  ASSET_REQUEST_WORKFLOW_MODES,
} from '../../models/AssetRequest.model';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const requestIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid request ID format'),
});

export const createRequestSchema = z.object({
  type: z.enum(ASSET_REQUEST_TYPES).optional().default('NEW_HARDWARE'),
  workflowMode: z.enum(ASSET_REQUEST_WORKFLOW_MODES).optional().default('NEW_ASSET'),
  issueCategory: z.string().trim().max(100).optional().default(''),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  assetId: z.string().trim().optional(),
  assetName: z.string().trim().max(200).optional(),
  priority: z.enum(ASSET_REQUEST_PRIORITIES).optional().default('MEDIUM'),
});

export const listRequestsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  status: z.string().trim().optional(),
  workflowMode: z.string().trim().optional(),
  priority: z.string().trim().optional(),
  type: z.string().trim().optional(),
  search: z.string().trim().optional(),
});

export const requestNotesBodySchema = z.object({
  notes: z.string().trim().max(1000).optional().default(''),
});

export const rejectRequestBodySchema = z.object({
  reason: z.string().trim().min(3, 'Rejection reason must be at least 3 characters').max(1000),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type ListRequestsQuery = z.infer<typeof listRequestsQuerySchema>;
