import { describe, it, expect, beforeEach } from 'vitest';
import {
  checkWarrantyAlerts,
  syncWarrantyAlerts,
  isWarrantyAlert,
  getAssociatedAssetId,
  createWarrantyAlert,
} from '@/utils/warrantyAlerts';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import type { Asset } from '@/types/asset';
import type { CreateActivityInput } from '@/types/activity';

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
  warrantyExpiry: '2026-11-10', // 14 days from reference date (expiring-soon)
  createdAt: '2023-10-01T00:00:00Z',
  updatedAt: '2023-10-01T00:00:00Z',
  ...overrides,
});

describe('warrantyAlerts utility', () => {
  beforeEach(() => {
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
  });

  describe('checkWarrantyAlerts', () => {
    it('should generate an upcoming warranty alert for asset expiring within 30 days', () => {
      const asset = createMockAsset({
        assetId: 'AST-SOON',
        name: 'Expiring Laptop',
        warrantyExpiry: '2026-11-15', // 19 days -> expiring-soon
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].actionType).toBe('warranty_expiring_soon');
      expect(alerts[0].title).toBe('Warranty Expiring Soon: Expiring Laptop');
      expect(alerts[0].entityName).toBe('Expiring Laptop (AST-SOON)');
      expect(alerts[0].entityId).toBe('AST-SOON');
      expect(alerts[0].metadata?.warrantyExpiry).toBe('2026-11-15');
      expect(alerts[0].metadata?.warrantyStatus).toBe('expiring-soon');
      expect(alerts[0].statusBadge?.variant).toBe('amber');
    });

    it('should generate an expired warranty alert for asset with date in the past', () => {
      const asset = createMockAsset({
        assetId: 'AST-EXPIRED',
        name: 'Old Monitor',
        warrantyExpiry: '2026-09-01', // Past date -> expired
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].actionType).toBe('warranty_expired');
      expect(alerts[0].title).toBe('Warranty Expired: Old Monitor');
      expect(alerts[0].entityName).toBe('Old Monitor (AST-EXPIRED)');
      expect(alerts[0].entityId).toBe('AST-EXPIRED');
      expect(alerts[0].metadata?.warrantyExpiry).toBe('2026-09-01');
      expect(alerts[0].metadata?.warrantyStatus).toBe('expired');
      expect(alerts[0].statusBadge?.variant).toBe('rose');
    });

    it('should exclude assets without warranty dates, with blanks, or with invalid dates', () => {
      const assets = [
        createMockAsset({ assetId: 'AST-NONE-1', warrantyExpiry: undefined }),
        createMockAsset({ assetId: 'AST-NONE-2', warrantyExpiry: null as unknown as string }),
        createMockAsset({ assetId: 'AST-NONE-3', warrantyExpiry: '' }),
        createMockAsset({ assetId: 'AST-NONE-4', warrantyExpiry: '   ' }),
        createMockAsset({ assetId: 'AST-NONE-5', warrantyExpiry: 'not-a-date' }),
      ];

      const alerts = checkWarrantyAlerts(assets, mockReferenceDate);
      expect(alerts).toHaveLength(0);
    });

    it('should exclude assets with active warranties (> 30 days remaining)', () => {
      const asset = createMockAsset({
        assetId: 'AST-ACTIVE',
        name: 'Brand New Laptop',
        warrantyExpiry: '2028-10-27', // Far in future -> active
      });

      const alerts = checkWarrantyAlerts([asset], mockReferenceDate);
      expect(alerts).toHaveLength(0);
    });
  });

  describe('syncWarrantyAlerts & duplicate prevention', () => {
    it('should log alerts to useActivityStore on sync', () => {
      const assets = [
        createMockAsset({ assetId: 'AST-1', warrantyExpiry: '2026-11-05' }), // expiring soon
        createMockAsset({ assetId: 'AST-2', warrantyExpiry: '2025-05-01' }), // expired
      ];

      const added = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(added).toHaveLength(2);

      const activities = useActivityStore.getState().activities;
      expect(activities).toHaveLength(2);
      expect(activities.some((a) => a.entityId === 'AST-1')).toBe(true);
      expect(activities.some((a) => a.entityId === 'AST-2')).toBe(true);
    });

    it('should prevent duplicate notifications when syncWarrantyAlerts is called multiple times', () => {
      const assets = [createMockAsset({ assetId: 'AST-1', warrantyExpiry: '2026-11-05' })];

      // First sync
      const firstSync = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(firstSync).toHaveLength(1);
      expect(useActivityStore.getState().activities).toHaveLength(1);

      // Second sync with identical data
      const secondSync = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(secondSync).toHaveLength(0); // No duplicates added
      expect(useActivityStore.getState().activities).toHaveLength(1); // Total count remains 1

      // Third sync with identical data
      const thirdSync = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(thirdSync).toHaveLength(0);
      expect(useActivityStore.getState().activities).toHaveLength(1);
    });

    it('should not duplicate alerts even if the existing alert has been marked as read', () => {
      const assets = [createMockAsset({ assetId: 'AST-1', warrantyExpiry: '2026-11-05' })];

      const added = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(added).toHaveLength(1);

      // User marks the alert as read
      useActivityStore.getState().markAllAsRead();
      expect(useActivityStore.getState().activities[0].isUnread).toBe(false);

      // Another sync occurs
      const subsequentSync = syncWarrantyAlerts(assets, mockReferenceDate);
      expect(subsequentSync).toHaveLength(0);
      expect(useActivityStore.getState().activities).toHaveLength(1);
      // Existing record stays read
      expect(useActivityStore.getState().activities[0].isUnread).toBe(false);
    });
  });

  describe('isWarrantyAlert and getAssociatedAssetId helpers', () => {
    it('should correctly identify warranty alert records', () => {
      const soonAlert = createWarrantyAlert(createMockAsset(), 'expiring-soon');
      const expiredAlert = createWarrantyAlert(createMockAsset(), 'expired');
      const standardActivity: CreateActivityInput = {
        title: 'New Hardware Added',
        entityName: 'Dell Monitor',
        actionType: 'asset_created',
      };

      expect(isWarrantyAlert(soonAlert)).toBe(true);
      expect(isWarrantyAlert(expiredAlert)).toBe(true);
      expect(isWarrantyAlert(standardActivity)).toBe(false);
      expect(isWarrantyAlert(null)).toBe(false);
    });

    it('should retrieve associated asset ID for navigation', () => {
      const alert = createWarrantyAlert(
        createMockAsset({ assetId: 'AST-NAV-99' }),
        'expiring-soon',
      );

      expect(getAssociatedAssetId(alert)).toBe('AST-NAV-99');
      expect(getAssociatedAssetId(null)).toBeUndefined();
    });
  });
});
