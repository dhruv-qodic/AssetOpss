import { describe, it, expect, beforeEach } from 'vitest';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { INITIAL_MAINTENANCE_TICKETS } from '@/mocks/seed/maintenance';
import { MOCK_ASSETS } from '@/mocks/seed/assets';
import { MAINTENANCE_STORAGE_KEY } from '@/constant/maintenance.constants';

describe('useMaintenanceStore', () => {
  beforeEach(() => {
    // Reset maintenance store and asset store before each test
    useMaintenanceStore.setState({
      tickets: [...INITIAL_MAINTENANCE_TICKETS],
      isLoading: false,
      error: null,
      selectedTicket: null,
      isCreateModalOpen: false,
      isDetailsModalOpen: false,
    });

    useAssetStore.setState({
      assets: [...MOCK_ASSETS],
    });
  });

  describe('Initial State', () => {
    it('should initialize with 0 tickets (no seed data) and default modal states', () => {
      const state = useMaintenanceStore.getState();
      expect(state.tickets.length).toBe(0);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.isCreateModalOpen).toBe(false);
      expect(state.isDetailsModalOpen).toBe(false);
      expect(state.selectedTicket).toBeNull();
    });
  });

  describe('Ticket Creation (createTicket / addTicket)', () => {
    it('should successfully create a new ticket with valid data and update asset status to Maintenance', () => {
      const store = useMaintenanceStore.getState();
      const initialCount = store.tickets.length;

      const assetBefore = useAssetStore.getState().getAssetById('ast_001');
      expect(assetBefore?.status).not.toBe('Maintenance');

      const newTicket = store.createTicket({
        assetId: 'ast_001',
        title: 'Thermal repaste and fan cleaning',
        description: 'Exhaust fan making rattling sound',
        dueDate: '2026-11-30',
        cost: 65,
        priority: 'High',
        status: 'Open',
        assignedTechnician: 'Alex Rivera',
      });

      expect(newTicket).not.toBeNull();
      expect(newTicket?.title).toBe('Thermal repaste and fan cleaning');
      expect(newTicket?.assetId).toBe('ast_001');
      expect(newTicket?.cost).toBe(65);
      expect(newTicket?.status).toBe('Open');
      expect(newTicket?.priority).toBe('High');
      expect(newTicket?.createdAt).toBeDefined();
      expect(newTicket?.updatedAt).toBeDefined();

      // State verification
      const updatedTickets = useMaintenanceStore.getState().tickets;
      expect(updatedTickets.length).toBe(initialCount + 1);
      expect(updatedTickets[0]).toEqual(newTicket);

      // Asset status verification
      const assetAfter = useAssetStore.getState().getAssetById('ast_001');
      expect(assetAfter?.status).toBe('Maintenance');
    });

    it('should automatically revert asset status back to previous status when ticket is cancelled', () => {
      const store = useMaintenanceStore.getState();
      const assetBefore = useAssetStore.getState().getAssetById('ast_001');
      const originalStatus = assetBefore?.status;

      const ticket = store.createTicket({
        assetId: 'ast_001',
        title: 'Screen flickering inspection',
        dueDate: '2026-11-20',
        status: 'Open',
      });

      expect(useAssetStore.getState().getAssetById('ast_001')?.status).toBe('Maintenance');

      // Cancel the ticket
      expect(ticket).toBeDefined();
      const cancelSuccess = store.cancelTicket(ticket?.id ?? '');
      expect(cancelSuccess).toBe(true);

      const assetAfterCancel = useAssetStore.getState().getAssetById('ast_001');
      expect(assetAfterCancel?.status).toBe(originalStatus);
    });

    it('should generate unique ticket IDs (format MNT-XXXX and internal mnt_)', () => {
      const store = useMaintenanceStore.getState();

      const ticket1 = store.createTicket({
        assetId: 'ast_001',
        title: 'Battery replacement test 1',
        dueDate: '2026-12-01',
      });

      const ticket2 = store.createTicket({
        assetId: 'ast_002',
        title: 'Screen replacement test 2',
        dueDate: '2026-12-02',
      });

      expect(ticket1?.ticketId).toMatch(/^MNT-\d+$/);
      expect(ticket2?.ticketId).toMatch(/^MNT-\d+$/);
      expect(ticket1?.ticketId).not.toBe(ticket2?.ticketId);

      expect(ticket1?.id).toMatch(/^mnt_/);
      expect(ticket2?.id).toMatch(/^mnt_/);
      expect(ticket1?.id).not.toBe(ticket2?.id);
    });

    it('should support the alias addTicket', () => {
      const store = useMaintenanceStore.getState();

      const created = store.addTicket({
        assetId: 'ast_003',
        title: 'Keyboard repair via addTicket',
        dueDate: '2026-11-28',
      });

      expect(created).not.toBeNull();
      expect(created?.title).toBe('Keyboard repair via addTicket');
      expect(useMaintenanceStore.getState().tickets[0]).toEqual(created);
    });

    it('should support all four ticket statuses: Open, In Progress, Completed, Cancelled', () => {
      const store = useMaintenanceStore.getState();
      const statuses = ['Open', 'In Progress', 'Completed', 'Cancelled'] as const;

      statuses.forEach((status, idx) => {
        const ticket = store.createTicket({
          assetId: `ast_00${idx + 1}`,
          title: `Ticket for status ${status}`,
          dueDate: '2026-12-15',
          status,
        });

        expect(ticket).not.toBeNull();
        expect(ticket?.status).toBe(status);
      });
    });

    it('should prevent creating duplicate active tickets for the exact same asset', () => {
      const store = useMaintenanceStore.getState();

      // Create first active ticket
      const first = store.createTicket({
        assetId: 'ast_001',
        title: 'Initial active repair',
        dueDate: '2026-12-15',
        status: 'Open',
      });
      expect(first).not.toBeNull();

      // Attempt to create second active ticket for same asset
      const duplicate = store.createTicket({
        assetId: 'ast_001',
        title: 'Duplicate repair attempt',
        dueDate: '2026-12-20',
        status: 'In Progress',
      });
      expect(duplicate).toBeNull();
      expect(useMaintenanceStore.getState().error).toContain('already been created for this asset');
    });

    it('should reject invalid ticket data and return null', () => {
      const store = useMaintenanceStore.getState();
      const initialCount = store.tickets.length;

      // 1. Missing title
      const res1 = store.createTicket({
        assetId: 'ast_001',
        title: '',
        dueDate: '2026-11-20',
      });
      expect(res1).toBeNull();
      expect(useMaintenanceStore.getState().error).toBeTruthy();

      // 2. Missing asset ID
      const res2 = store.createTicket({
        assetId: '',
        title: 'Valid title',
        dueDate: '2026-11-20',
      });
      expect(res2).toBeNull();

      // 3. Negative cost
      const res3 = store.createTicket({
        assetId: 'ast_001',
        title: 'Valid title',
        dueDate: '2026-11-20',
        cost: -100,
      });
      expect(res3).toBeNull();
      expect(useMaintenanceStore.getState().error).toContain('positive number or zero');

      // 4. Invalid status
      const invalidStatusTicket = {
        assetId: 'ast_001',
        title: 'Valid title',
        dueDate: '2026-11-20',
        status: 'InvalidStatus',
      };
      const res4 = store.createTicket(
        invalidStatusTicket as unknown as Parameters<typeof store.createTicket>[0],
      );
      expect(res4).toBeNull();

      // Ticket list should remain unchanged
      expect(useMaintenanceStore.getState().tickets.length).toBe(initialCount);
    });

    it('should integrate with asset store by auto-linking referenced asset details', () => {
      const store = useMaintenanceStore.getState();
      const targetAsset = MOCK_ASSETS[0]; // e.g. ast_001

      const ticket = store.createTicket({
        assetId: targetAsset.id,
        title: 'Asset linked repair',
        dueDate: '2026-11-25',
      });

      expect(ticket).not.toBeNull();
      expect(ticket?.assetId).toBe(targetAsset.id);
      expect(ticket?.assetName).toBe(targetAsset.name);
      expect(ticket?.assetCategory).toBe(targetAsset.category);
    });
  });

  describe('Ticket Retrieval Operations', () => {
    beforeEach(() => {
      const store = useMaintenanceStore.getState();
      store.createTicket({
        assetId: 'ast_001',
        title: 'Thermal repaste and fan cleaning',
        dueDate: '2026-11-30',
        status: 'Open',
      });
      store.createTicket({
        assetId: 'ast_002',
        title: 'DisplayPort capacitor noise',
        dueDate: '2026-10-10',
        status: 'In Progress',
      });
    });

    it('should retrieve a ticket by its internal id or display ticketId', () => {
      const store = useMaintenanceStore.getState();
      const sample = store.tickets[0];

      const byInternalId = store.getTicketById(sample.id);
      expect(byInternalId).toEqual(sample);

      const byTicketId = store.getTicketById(sample.ticketId);
      expect(byTicketId).toEqual(sample);

      const nonExistent = store.getTicketById('mnt_nonexistent');
      expect(nonExistent).toBeUndefined();
    });

    it('should retrieve all tickets linked to an asset ID', () => {
      const store = useMaintenanceStore.getState();
      const assetId = 'ast_001';

      const assetTickets = store.getTicketsByAssetId(assetId);
      expect(Array.isArray(assetTickets)).toBe(true);
      expect(assetTickets.every((t) => t.assetId === assetId)).toBe(true);
    });

    it('should retrieve all tickets via getAllTickets', () => {
      const store = useMaintenanceStore.getState();
      const all = store.getAllTickets();
      expect(all).toEqual(store.tickets);
    });

    it('should compute KPI summary stats correctly', () => {
      const store = useMaintenanceStore.getState();
      const stats = store.getStats();

      expect(typeof stats.open).toBe('number');
      expect(typeof stats.inProgress).toBe('number');
      expect(typeof stats.overdue).toBe('number');
      expect(typeof stats.completed).toBe('number');
      expect(stats.total).toBe(store.tickets.length);
    });

    it('should retrieve the corresponding Asset entity for a ticket', () => {
      const store = useMaintenanceStore.getState();
      const ticket = store.tickets.find((t) => t.assetId === 'ast_001');
      expect(ticket).toBeDefined();

      if (ticket) {
        const asset = store.getAssetForTicket(ticket.id);
        expect(asset).toBeDefined();
        expect(asset?.id).toBe('ast_001');
      }
    });
  });

  describe('Ticket Update (updateTicket)', () => {
    beforeEach(() => {
      const store = useMaintenanceStore.getState();
      store.createTicket({
        assetId: 'ast_001',
        title: 'Original Maintenance Title',
        cost: 200,
        status: 'Open',
        priority: 'Medium',
        dueDate: '2026-11-20',
      });
    });

    it('should update ticket fields and refresh updatedAt timestamp', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];
      const previousUpdatedAt = target.updatedAt;

      const success = store.updateTicket(target.id, {
        title: 'Updated Maintenance Title',
        cost: 350,
        status: 'Completed',
        priority: 'Critical',
      });

      expect(success).toBe(true);
      const updated = store.getTicketById(target.id);
      expect(updated?.title).toBe('Updated Maintenance Title');
      expect(updated?.cost).toBe(350);
      expect(updated?.status).toBe('Completed');
      expect(updated?.priority).toBe('Critical');
      expect(updated).toBeDefined();
      if (updated) {
        expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
          new Date(previousUpdatedAt).getTime(),
        );
      }
    });

    it('should update selectedTicket if currently selected in the store', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];
      store.setSelectedTicket(target);

      store.updateTicket(target.id, {
        title: 'Title Changed On Selected',
      });

      expect(useMaintenanceStore.getState().selectedTicket?.title).toBe(
        'Title Changed On Selected',
      );
    });

    it('should reject invalid update data and return false', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];

      // Negative cost rejected
      const failCost = store.updateTicket(target.id, {
        cost: -50,
      });
      expect(failCost).toBe(false);
      expect(useMaintenanceStore.getState().error).toBeTruthy();

      // Invalid status rejected
      const invalidStatusUpdate = {
        status: 'BogusStatus',
      };
      const failStatus = store.updateTicket(
        target.id,
        invalidStatusUpdate as unknown as Parameters<typeof store.updateTicket>[1],
      );
      expect(failStatus).toBe(false);
    });

    it('should return false when updating a non-existent ticket', () => {
      const store = useMaintenanceStore.getState();
      const success = store.updateTicket('non_existent_id', {
        title: 'New Title',
      });
      expect(success).toBe(false);
      expect(useMaintenanceStore.getState().error).toContain('Ticket not found');
    });

    it('should cancel a ticket using cancelTicket method', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets.find((t) => t.status === 'Open');
      expect(target).toBeDefined();

      if (target) {
        const success = store.cancelTicket(target.id);
        expect(success).toBe(true);
        const updated = store.getTicketById(target.id);
        expect(updated?.status).toBe('Cancelled');
      }
    });
  });

  describe('Ticket Deletion (deleteTicket)', () => {
    beforeEach(() => {
      const store = useMaintenanceStore.getState();
      store.createTicket({
        assetId: 'ast_001',
        title: 'Sample ticket to delete',
        dueDate: '2026-11-20',
        status: 'Open',
      });
    });

    it('should delete an existing ticket by ID', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];
      const initialCount = store.tickets.length;

      const success = store.deleteTicket(target.id);
      expect(success).toBe(true);
      expect(useMaintenanceStore.getState().tickets.length).toBe(initialCount - 1);
      expect(store.getTicketById(target.id)).toBeUndefined();
    });

    it('should clear selectedTicket if the deleted ticket was selected', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];
      store.setSelectedTicket(target);

      store.deleteTicket(target.id);
      expect(useMaintenanceStore.getState().selectedTicket).toBeNull();
    });

    it('should return false when deleting a non-existent ticket', () => {
      const store = useMaintenanceStore.getState();
      const success = store.deleteTicket('non_existent_id');
      expect(success).toBe(false);
      expect(useMaintenanceStore.getState().error).toContain('Ticket not found');
    });
  });

  describe('Modal UI State Actions', () => {
    it('should toggle create modal state', () => {
      const store = useMaintenanceStore.getState();
      expect(store.isCreateModalOpen).toBe(false);

      store.openCreateModal();
      expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);

      store.closeCreateModal();
      expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(false);
    });

    it('should toggle details modal state and manage selectedTicket', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];

      store.openDetailsModal(target);
      expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(true);
      expect(useMaintenanceStore.getState().selectedTicket).toEqual(target);

      store.closeDetailsModal();
      expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(false);
      expect(useMaintenanceStore.getState().selectedTicket).toBeNull();
    });

    it('should toggle delete modal state and manage ticketToDelete', () => {
      const store = useMaintenanceStore.getState();
      const target = store.tickets[0];

      store.openDeleteModal(target);
      expect(useMaintenanceStore.getState().isDeleteModalOpen).toBe(true);
      expect(useMaintenanceStore.getState().ticketToDelete).toEqual(target);

      store.closeDeleteModal();
      expect(useMaintenanceStore.getState().isDeleteModalOpen).toBe(false);
      expect(useMaintenanceStore.getState().ticketToDelete).toBeNull();
    });
  });

  describe('Integration with useAssetStore', () => {
    it('should allow useAssetStore to query tickets for an asset', () => {
      const maintenanceStore = useMaintenanceStore.getState();
      const assetStore = useAssetStore.getState();

      const createdTicket = maintenanceStore.createTicket({
        assetId: 'ast_001',
        title: 'AssetStore query integration test',
        dueDate: '2026-12-20',
      });

      expect(createdTicket).not.toBeNull();

      // Query from asset store
      const ticketsFromAssetStore = assetStore.getMaintenanceTickets('ast_001');
      expect(ticketsFromAssetStore.some((t) => t.id === createdTicket?.id)).toBe(true);
    });

    it('should preserve asset state consistency when maintenance tickets are manipulated', () => {
      const assetBefore = useAssetStore.getState().getAssetById('ast_002');
      const initialStatus = assetBefore?.status;

      // Perform maintenance store actions
      const ticket = useMaintenanceStore.getState().createTicket({
        assetId: 'ast_002',
        title: 'Non-destructive check',
        dueDate: '2026-11-20',
      });

      expect(useAssetStore.getState().getAssetById('ast_002')?.status).toBe('Maintenance');

      if (ticket) {
        useMaintenanceStore.getState().updateTicket(ticket.id, { status: 'In Progress' });
        useMaintenanceStore.getState().deleteTicket(ticket.id);
      }

      // Assert asset status reverts back to its previous status
      expect(useAssetStore.getState().getAssetById('ast_002')?.status).toBe(initialStatus);
    });
  });

  describe('Persistence Storage Key', () => {
    it('should use the configured persistence key', () => {
      expect(MAINTENANCE_STORAGE_KEY).toBe('assetops_maintenance_tickets_v1');
    });
  });
});
