import { z } from 'zod';
import { PRIORITY_LEVELS, TICKET_STATUS } from '../../constants/statuses';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const ticketIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid maintenance ticket ID format'),
});

const TICKET_STATUS_VALUES = [
  TICKET_STATUS.OPEN,
  TICKET_STATUS.IN_PROGRESS,
  TICKET_STATUS.COMPLETED,
  TICKET_STATUS.CANCELLED,
  TICKET_STATUS.RESOLVED,
  TICKET_STATUS.CLOSED,
] as const;

const PRIORITY_VALUES = [
  PRIORITY_LEVELS.LOW,
  PRIORITY_LEVELS.MEDIUM,
  PRIORITY_LEVELS.HIGH,
  PRIORITY_LEVELS.URGENT,
  PRIORITY_LEVELS.CRITICAL,
] as const;

export const listTicketsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().trim().optional(),
  priority: z.string().trim().optional(),
  assetId: z.string().regex(objectIdRegex, 'Invalid asset ID format').optional(),
  search: z.string().trim().optional(),
});

export const createTicketSchema = z.object({
  assetId: z.string().regex(objectIdRegex, 'Valid assetId (MongoDB ObjectId) is required'),
  issueTitle: z.string().trim().min(2, 'Issue title must be at least 2 characters'),
  description: z.string().trim().max(2000).optional().default(''),
  priority: z.enum(PRIORITY_VALUES).optional().default(PRIORITY_LEVELS.MEDIUM),
  assignedTech: z.string().trim().max(200).optional().default(''),
  dueDate: z.coerce.date().nullable().optional(),
  repairCost: z.coerce.number().min(0, 'Repair cost cannot be negative').optional().default(0),
  linkedRequestId: z.string().trim().nullable().optional(),
});

export const updateTicketSchema = z
  .object({
    issueTitle: z.string().trim().min(2).optional(),
    description: z.string().trim().max(2000).optional(),
    priority: z.enum(PRIORITY_VALUES).optional(),
    status: z.enum(TICKET_STATUS_VALUES).optional(),
    assignedTech: z.string().trim().max(200).optional(),
    dueDate: z.coerce.date().nullable().optional(),
    repairCost: z.coerce.number().min(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;
export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
