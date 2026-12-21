import { z } from 'zod';
import { AUDIT_ENTITY_TYPE } from '../../constants/statuses';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const historyIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid history log ID format'),
});

export const listHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  category: z.enum(['all', 'asset', 'employee', 'allocation']).optional().default('all'),
  entityType: z
    .enum([
      'all',
      AUDIT_ENTITY_TYPE.ASSET,
      AUDIT_ENTITY_TYPE.EMPLOYEE,
      AUDIT_ENTITY_TYPE.ALLOCATION,
      AUDIT_ENTITY_TYPE.TICKET,
      AUDIT_ENTITY_TYPE.REQUEST,
      AUDIT_ENTITY_TYPE.PROFILE,
    ])
    .optional()
    .default('all'),
  actionType: z.string().trim().optional(),
  search: z.string().trim().optional(),
  sortOrder: z.enum(['newest', 'oldest']).optional().default('newest'),
});

export type ListHistoryQuery = z.infer<typeof listHistoryQuerySchema>;
