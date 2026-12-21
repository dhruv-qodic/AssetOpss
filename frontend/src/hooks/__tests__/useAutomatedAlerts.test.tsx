import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useAutomatedAlerts } from '@/hooks/useAutomatedAlerts';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import type { Asset } from '@/types/asset';
import type { MaintenanceTicket } from '@/types/maintenance';

describe('useAutomatedAlerts hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
    useMaintenanceStore.setState({ tickets: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('runs on mount and logs alerts without discarding future redo stack', () => {
    // 1. User performs an action and undos it so future stack has 1 item
    const userAction = useActivityStore.getState().logActivity({
      title: 'Renamed Server A to Server B',
      entityName: 'Server A',
    });
    useActivityStore.getState().undo();

    expect(useActivityStore.getState().future).toHaveLength(1);
    expect(useActivityStore.getState().canRedo()).toBe(true);

    // 2. Asset with warranty expiring soon
    const expiringDate = new Date();
    expiringDate.setDate(expiringDate.getDate() + 5);
    const mockAsset: Asset = {
      id: 'ast-101',
      assetId: 'AST-101',
      name: 'MacBook Pro',
      category: 'Laptop',
      status: 'Allocated',
      location: 'Headquarters',
      assignedTo: null,
      serialNumber: 'SN-999',
      purchaseDate: '2023-01-01',
      purchaseCost: 2000,
      warrantyExpiry: expiringDate.toISOString().split('T')[0],
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
    };

    useAssetStore.setState({ assets: [mockAsset] });

    // 3. Render hook
    renderHook(() => useAutomatedAlerts());

    // 4. Verify alerts logged
    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBeGreaterThan(0);
    expect(activities[0].actionType).toBe('warranty_expiring_soon');

    // 5. CRITICAL: Redo stack is preserved!
    expect(useActivityStore.getState().future).toHaveLength(1);
    expect(useActivityStore.getState().future[0].id).toBe(userAction.id);
    expect(useActivityStore.getState().canRedo()).toBe(true);

    // 6. User can redo successfully
    expect(useActivityStore.getState().redo()).toBe(true);
    expect(useActivityStore.getState().future).toHaveLength(0);
  });

  it('supports interval check and preserves redo stack across intervals', () => {
    // 1. Setup undone action
    const userAction = useActivityStore.getState().logActivity({
      title: 'Updated Router Config',
      entityName: 'Core Router',
    });
    useActivityStore.getState().undo();

    expect(useActivityStore.getState().canRedo()).toBe(true);

    // 2. Render hook with 5000ms interval
    renderHook(() => useAutomatedAlerts({ intervalMs: 5000 }));

    // Advance timer past interval
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    // Redo capability remains intact
    expect(useActivityStore.getState().canRedo()).toBe(true);
    expect(useActivityStore.getState().future).toHaveLength(1);
    expect(useActivityStore.getState().future[0].id).toBe(userAction.id);
  });

  it('does not run alerts when enabled is false', () => {
    const overdueTicket: MaintenanceTicket = {
      id: 'mnt-test-1',
      ticketId: 'MNT-101',
      assetId: 'AST-101',
      assetName: 'Core Switch',
      title: 'Firmware Update',
      status: 'Open',
      priority: 'High',
      dueDate: '2020-01-01',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    };
    useMaintenanceStore.setState({ tickets: [overdueTicket] });

    renderHook(() => useAutomatedAlerts({ enabled: false }));

    expect(useActivityStore.getState().activities).toHaveLength(0);
  });
});
