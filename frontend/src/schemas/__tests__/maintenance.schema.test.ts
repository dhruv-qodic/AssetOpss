import { describe, it, expect } from 'vitest';
import {
  createMaintenanceTicketSchema,
  updateMaintenanceTicketSchema,
  maintenanceTicketSchema,
} from '@/schemas/maintenance.schema';

describe('maintenance.schema - Zod Validation', () => {
  describe('createMaintenanceTicketSchema', () => {
    it('should validate valid maintenance ticket input', () => {
      const validInput = {
        assetId: 'ast_001',
        title: 'Thermal paste replacement',
        description: 'CPU overheating under heavy load',
        dueDate: '2026-11-20',
        cost: 45.5,
        status: 'Open' as const,
        priority: 'High' as const,
        assignedTechnician: 'Alex Rivera',
      };

      const result = createMaintenanceTicketSchema.safeParse(validInput);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Thermal paste replacement');
        expect(result.data.status).toBe('Open');
        expect(result.data.cost).toBe(45.5);
      }
    });

    it('should apply default status Open when status is omitted', () => {
      const inputWithoutStatus = {
        assetId: 'ast_002',
        title: 'Keyboard repair',
        dueDate: '2026-11-25',
      };

      const result = createMaintenanceTicketSchema.safeParse(inputWithoutStatus);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.status).toBe('Open');
      }
    });

    it('should allow all four supported statuses: Open, In Progress, Completed, Cancelled', () => {
      const statuses = ['Open', 'In Progress', 'Completed', 'Cancelled'] as const;

      statuses.forEach((status) => {
        const result = createMaintenanceTicketSchema.safeParse({
          assetId: 'ast_001',
          title: `Ticket with ${status}`,
          dueDate: '2026-12-01',
          status,
        });
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.status).toBe(status);
        }
      });
    });

    it('should reject invalid statuses not in the four supported values', () => {
      const invalidStatuses = ['Overdue', 'Pending', 'Closed', 'Resolved', 'In Review', 'Draft'];

      invalidStatuses.forEach((status) => {
        const result = createMaintenanceTicketSchema.safeParse({
          assetId: 'ast_001',
          title: 'Test status rejection',
          dueDate: '2026-12-01',
          status,
        });
        expect(result.success).toBe(false);
      });
    });

    it('should fail validation when required fields are missing', () => {
      const invalidData = {
        assetId: '',
        title: '',
        dueDate: '',
      };

      const result = createMaintenanceTicketSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('assetId');
        expect(paths).toContain('title');
        expect(paths).toContain('dueDate');
      }
    });

    it('should validate cost: accepts 0 and positive numbers, rejects negative numbers', () => {
      const base = {
        assetId: 'ast_001',
        title: 'Screen test',
        dueDate: '2026-11-15',
      };

      // Valid cost: 0
      const resZero = createMaintenanceTicketSchema.safeParse({ ...base, cost: 0 });
      expect(resZero.success).toBe(true);

      // Valid cost: 150.99
      const resPositive = createMaintenanceTicketSchema.safeParse({ ...base, cost: 150.99 });
      expect(resPositive.success).toBe(true);

      // Valid cost: undefined (optional)
      const resUndefined = createMaintenanceTicketSchema.safeParse({ ...base, cost: undefined });
      expect(resUndefined.success).toBe(true);

      // Negative cost: rejected
      const resNegative = createMaintenanceTicketSchema.safeParse({ ...base, cost: -25 });
      expect(resNegative.success).toBe(false);
      if (!resNegative.success) {
        expect(resNegative.error.issues[0].message).toContain('positive number or zero');
      }

      // Invalid string cost
      const resNaN = createMaintenanceTicketSchema.safeParse({ ...base, cost: 'free' });
      expect(resNaN.success).toBe(false);
    });
  });

  describe('updateMaintenanceTicketSchema', () => {
    it('should allow partial updates with valid values', () => {
      const partialUpdate = {
        title: 'Updated Issue Title',
        cost: 200,
        status: 'Completed' as const,
      };

      const result = updateMaintenanceTicketSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Updated Issue Title');
        expect(result.data.status).toBe('Completed');
      }
    });

    it('should reject invalid status in update', () => {
      const result = updateMaintenanceTicketSchema.safeParse({
        status: 'NonExistentStatus',
      });
      expect(result.success).toBe(false);
    });

    it('should reject negative cost in update', () => {
      const result = updateMaintenanceTicketSchema.safeParse({
        cost: -10,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('maintenanceTicketSchema', () => {
    it('should validate complete maintenance ticket records', () => {
      const fullTicket = {
        id: 'mnt_001',
        ticketId: 'MNT-1001',
        assetId: 'ast_001',
        title: 'RAM Upgrade',
        description: 'Upgrade memory to 32GB',
        dueDate: '2026-11-20',
        cost: 120,
        status: 'Open' as const,
        priority: 'Medium' as const,
        assignedTechnician: 'Tech A',
        createdAt: '2026-10-25T10:00:00Z',
        updatedAt: '2026-10-25T10:00:00Z',
        assetName: 'Dell Laptop',
        assetCategory: 'Laptop',
      };

      const result = maintenanceTicketSchema.safeParse(fullTicket);
      expect(result.success).toBe(true);
    });

    it('should reject complete records missing timestamps or IDs', () => {
      const missingFields = {
        title: 'Incomplete Ticket',
        status: 'Open',
      };

      const result = maintenanceTicketSchema.safeParse(missingFields);
      expect(result.success).toBe(false);
    });
  });
});
