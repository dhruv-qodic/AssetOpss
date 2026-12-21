import { describe, it, expect, beforeEach } from 'vitest';
import {
  syncSystemAlerts,
  checkWarrantyAlerts,
  checkMaintenanceAlerts,
} from '@/utils/systemAlerts';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import type { Asset } from '@/types/asset';
import type { MaintenanceTicket } from '@/types/maintenance';

const mockReferenceDate = new Date('2026-10-27T12:00:00Z');

const createMockAsset = (overrides: Partial<Asset> = {}): Asset => ({
  id: 'ast_test_1',
  assetId: 'AST-1001',
  name: 'ThinkPad X1 Carbon',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: null,
  serialNumber: 'SN-12345',
  purchaseDate: '2023-10-01',
  purchaseCost: 1500,
  warrantyExpiry: '2026-11-10', // 14 days from reference date (expiring soon)
  createdAt: '2023-10-01T00:00:00Z',
  updatedAt: '2023-10-01T00:00:00Z',
  ...overrides,
});

const createMockTicket = (overrides: Partial<MaintenanceTicket> = {}): MaintenanceTicket => ({
  id: 'mnt_test_1',
  ticketId: 'MNT-1001',
  assetId: 'AST-1001',
  assetName: 'ThinkPad X1 Carbon',
  title: 'Keyboard Replacement',
  status: 'Open',
  priority: 'High',
  dueDate: '2026-10-25', // 2 days in the past -> overdue
  createdAt: '2026-10-20T00:00:00Z',
  updatedAt: '2026-10-20T00:00:00Z',
  ...overrides,
});

describe('systemAlerts utility', () => {
  beforeEach(() => {
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
    useMaintenanceStore.setState({ tickets: [] });
  });

  describe('Rule 1: Warranty ending soon', () => {
    it('creates a notification for an asset expiring within 30 days naming the asset and how many days remain', () => {
      // 10 days remaining from 2026-10-27 is 2026-11-06
      const asset = createMockAsset({
        assetId: 'AST-EXP-10',
        name: 'Executive MacBook',
        warrantyExpiry: '2026-11-06',
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].actionType).toBe('warranty_expiring_soon');
      expect(alerts[0].title).toBe('Warranty Ending Soon: Executive MacBook');
      // Must name the asset and how many days remain
      expect(alerts[0].description).toContain('Executive MacBook');
      expect(alerts[0].description).toContain('10 days remain');
      expect(alerts[0].metadata?.daysRemaining).toBe(10);
    });

    it('creates a notification for an asset expiring today (0 days remain)', () => {
      const asset = createMockAsset({
        assetId: 'AST-EXP-TODAY',
        name: 'Dell Precision',
        warrantyExpiry: '2026-10-27',
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].actionType).toBe('warranty_expiring_soon');
      expect(alerts[0].description).toContain('Dell Precision');
      expect(alerts[0].description).toContain('0 days remain');
    });

    it('does not generate warranty ending soon alert if warranty is more than 30 days away', () => {
      const asset = createMockAsset({
        assetId: 'AST-FAR',
        warrantyExpiry: '2027-10-27',
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(0);
    });
  });

  describe('Rule 2: Warranty already expired', () => {
    it('creates a notification for an asset whose warranty date is in the past', () => {
      const asset = createMockAsset({
        assetId: 'AST-EXPIRED',
        name: 'Legacy Server',
        warrantyExpiry: '2026-09-01',
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].actionType).toBe('warranty_expired');
      expect(alerts[0].title).toBe('Warranty Expired: Legacy Server');
      expect(alerts[0].description).toContain('Legacy Server');
      expect(alerts[0].description).toContain('expired on');
    });
  });

  describe('Rule 3: Maintenance due', () => {
    it('creates an alert for an Open ticket due today, overdue, or due within 7 days, naming ticket and asset', () => {
      const overdueTicket = createMockTicket({
        ticketId: 'MNT-OVERDUE-1',
        assetId: 'AST-1001',
        assetName: 'ThinkPad X1 Carbon',
        status: 'Open',
        dueDate: '2026-10-25', // Overdue
      });

      const dueTodayTicket = createMockTicket({
        ticketId: 'MNT-TODAY-1',
        assetId: 'AST-1002',
        assetName: 'Studio Display',
        status: 'In Progress',
        dueDate: '2026-10-27', // Due today
      });

      const dueSoonTicket = createMockTicket({
        ticketId: 'MNT-SOON-1',
        assetId: 'AST-1003',
        assetName: 'Core Router',
        status: 'Open',
        dueDate: '2026-11-02', // 6 days in future (<= 7 days)
      });

      const tickets = [overdueTicket, dueTodayTicket, dueSoonTicket];
      const alerts = checkMaintenanceAlerts(tickets, [], mockReferenceDate);

      expect(alerts).toHaveLength(3);
      // Names ticket and asset
      expect(alerts[0].title).toContain('MNT-OVERDUE-1');
      expect(alerts[0].title).toContain('ThinkPad X1 Carbon');
      expect(alerts[0].description).toContain('MNT-OVERDUE-1');
      expect(alerts[0].description).toContain('ThinkPad X1 Carbon');

      expect(alerts[1].title).toContain('MNT-TODAY-1');
      expect(alerts[1].title).toContain('Studio Display');
      expect(alerts[1].description).toContain('due today');

      expect(alerts[2].title).toContain('MNT-SOON-1');
      expect(alerts[2].title).toContain('Core Router');
      expect(alerts[2].description).toContain('due in 6 days');
    });

    it('does not generate a new notification for a Completed or Cancelled maintenance ticket', () => {
      const completedTicket = createMockTicket({
        ticketId: 'MNT-COMPLETED',
        status: 'Completed',
        dueDate: '2026-10-25',
      });
      const cancelledTicket = createMockTicket({
        ticketId: 'MNT-CANCELLED',
        status: 'Cancelled',
        dueDate: '2026-10-25',
      });

      const alerts = checkMaintenanceAlerts(
        [completedTicket, cancelledTicket],
        [],
        mockReferenceDate,
      );
      expect(alerts).toHaveLength(0);
    });
  });

  describe('Acceptance Criteria & Duplicate Prevention', () => {
    it('Workspace with one asset expiring in 10 days shows one item, and reload still shows one not two', () => {
      const asset = createMockAsset({
        assetId: 'AST-EXP-10',
        name: 'Engineering MacBook',
        warrantyExpiry: '2026-11-06', // exactly 10 days
      });

      // Initial load
      const firstSync = syncSystemAlerts({
        assets: [asset],
        tickets: [],
        referenceDate: mockReferenceDate,
      });

      expect(firstSync).toHaveLength(1);
      expect(useActivityStore.getState().activities).toHaveLength(1);
      expect(useActivityStore.getState().activities[0].title).toContain('Engineering MacBook');

      // Reload / refresh: still one, not two
      const reloadSync = syncSystemAlerts({
        assets: [asset],
        tickets: [],
        referenceDate: mockReferenceDate,
      });

      expect(reloadSync).toHaveLength(0);
      expect(useActivityStore.getState().activities).toHaveLength(1);
    });

    it('Completed maintenance ticket does not generate a new due notification on the next load', () => {
      const activeTicket = createMockTicket({
        ticketId: 'MNT-AC-1',
        status: 'Open',
        dueDate: '2026-10-25',
      });

      // First sync when active
      const firstSync = syncSystemAlerts({
        assets: [],
        tickets: [activeTicket],
        referenceDate: mockReferenceDate,
      });
      expect(firstSync).toHaveLength(1);
      expect(useActivityStore.getState().activities).toHaveLength(1);

      // Ticket is completed in maintenance store
      const completedTicket = { ...activeTicket, status: 'Completed' as const };

      // Next load
      const nextLoad = syncSystemAlerts({
        assets: [],
        tickets: [completedTicket],
        referenceDate: mockReferenceDate,
      });
      expect(nextLoad).toHaveLength(0);
      // No duplicate added
      expect(useActivityStore.getState().activities).toHaveLength(1);
    });

    it('syncSystemAlerts does not corrupt or wipe existing user undo/redo future stack', () => {
      // 1. User records an action and undos it
      const userAct = useActivityStore.getState().logActivity({
        title: 'Asset Model Updated',
        entityName: 'Lenovo ThinkPad',
      });
      useActivityStore.getState().undo();
      expect(useActivityStore.getState().future).toHaveLength(1);
      expect(useActivityStore.getState().canRedo()).toBe(true);

      // 2. Alert is detected and synced
      const expiringAsset = createMockAsset({
        assetId: 'AST-EXP-5',
        name: 'Expiring Monitor',
        warrantyExpiry: '2026-11-01',
      });

      const synced = syncSystemAlerts({
        assets: [expiringAsset],
        tickets: [],
        referenceDate: mockReferenceDate,
      });

      expect(synced).toHaveLength(1);

      // 3. Verify user's redo stack was NOT cleared
      expect(useActivityStore.getState().future).toHaveLength(1);
      expect(useActivityStore.getState().future[0].id).toBe(userAct.id);
      expect(useActivityStore.getState().canRedo()).toBe(true);

      // 4. Verify user can redo successfully
      expect(useActivityStore.getState().redo()).toBe(true);
      expect(useActivityStore.getState().future).toHaveLength(0);
    });
  });
});
