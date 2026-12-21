import { z } from 'zod';

/**
 * @description: Zod validation schema for creating a new equipment maintenance ticket
 */
export const createMaintenanceTicketSchema = z.object({
  assetId: z.string().trim().min(1, { message: 'Asset ID is required' }),
  title: z.string().trim().min(1, { message: 'Title is required' }),
  description: z.string().trim().optional(),
  dueDate: z.string().trim().min(1, { message: 'Due date is required' }),
  cost: z
    .number({ error: 'Cost must be a valid number' })
    .min(0, { message: 'Cost must be a positive number or zero' })
    .optional(),
  status: z
    .enum(['Open', 'In Progress', 'Completed', 'Cancelled'], {
      error: 'Status must be one of: Open, In Progress, Completed, Cancelled',
    })
    .default('Open'),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  assignedTechnician: z.string().trim().optional(),
  previousAssetStatus: z
    .enum(['Allocated', 'Available', 'Maintenance', 'Retired', 'Lost'])
    .optional(),
  assetName: z.string().trim().optional(),
  assetCategory: z.string().trim().optional(),
  assetLocation: z.string().trim().optional(),
  assetDisplayId: z.string().trim().optional(),
  linkedRequestId: z.string().trim().optional(),
});

/**
 * @description: Zod validation schema for updating an existing maintenance ticket record
 */
export const updateMaintenanceTicketSchema = z.object({
  assetId: z.string().trim().min(1, { message: 'Asset ID cannot be empty' }).optional(),
  title: z.string().trim().min(1, { message: 'Title cannot be empty' }).optional(),
  description: z.string().trim().optional(),
  dueDate: z.string().trim().min(1, { message: 'Due date cannot be empty' }).optional(),
  cost: z
    .number({ error: 'Cost must be a valid number' })
    .min(0, { message: 'Cost must be a positive number or zero' })
    .optional(),
  status: z
    .enum(['Open', 'In Progress', 'Completed', 'Cancelled'], {
      error: 'Status must be one of: Open, In Progress, Completed, Cancelled',
    })
    .optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  assignedTechnician: z.string().trim().optional(),
  assetName: z.string().trim().optional(),
  assetCategory: z.string().trim().optional(),
  assetLocation: z.string().trim().optional(),
  assetDisplayId: z.string().trim().optional(),
  linkedRequestId: z.string().trim().optional(),
});

/**
 * @description: Zod validation schema representing a full maintenance ticket entity
 */
export const maintenanceTicketSchema = z.object({
  id: z.string().min(1, { message: 'ID is required' }),
  ticketId: z.string().min(1, { message: 'Ticket ID is required' }),
  assetId: z.string().min(1, { message: 'Asset ID is required' }),
  title: z.string().min(1, { message: 'Title is required' }),
  description: z.string().optional(),
  dueDate: z.string().min(1, { message: 'Due date is required' }),
  cost: z.number().min(0, { message: 'Cost must be a positive number or zero' }).optional(),
  status: z.enum(['Open', 'In Progress', 'Completed', 'Cancelled'], {
    error: 'Status must be one of: Open, In Progress, Completed, Cancelled',
  }),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  assignedTechnician: z.string().optional(),
  previousAssetStatus: z
    .enum(['Allocated', 'Available', 'Maintenance', 'Retired', 'Lost'])
    .optional(),
  createdAt: z.string().min(1, { message: 'Created timestamp is required' }),
  updatedAt: z.string().min(1, { message: 'Updated timestamp is required' }),
  assetName: z.string().optional(),
  assetCategory: z.string().optional(),
  assetLocation: z.string().optional(),
  assetDisplayId: z.string().optional(),
  linkedRequestId: z.string().optional(),
});

export type CreateMaintenanceTicketFormData = z.infer<typeof createMaintenanceTicketSchema>;
export type UpdateMaintenanceTicketFormData = z.infer<typeof updateMaintenanceTicketSchema>;
export type MaintenanceTicketData = z.infer<typeof maintenanceTicketSchema>;
