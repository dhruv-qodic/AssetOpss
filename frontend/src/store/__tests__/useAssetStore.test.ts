import { describe, it, expect, beforeEach } from 'vitest';
import { useAssetStore } from '@/store/useAssetStore';
import { useActivityStore } from '@/store/useActivityStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { MOCK_ASSETS, generateAssetSeedData } from '@/mocks/seed/assets';

describe('store/useAssetStore', () => {
  beforeEach(() => {
    useAssetStore.setState({
      assets: [...MOCK_ASSETS],
      filters: {
        search: '',
        category: 'All',
        status: 'All',
        location: 'All',
        sortBy: 'recently_added',
        page: 1,
        pageSize: 5,
      },
      viewMode: 'table',
      selectedAsset: null,
      isAddModalOpen: false,
      isEditModalOpen: false,
      isDeleteModalOpen: false,
      isViewModalOpen: false,
      isImportModalOpen: false,
      isQrModalOpen: false,
    });
  });

  it('should initialize with mock seed assets', () => {
    const state = useAssetStore.getState();
    expect(state.assets.length).toBeGreaterThanOrEqual(500);
    expect(state.assets[0].assetId).toBe('A1001');
    expect(state.assets[0].name).toBe('Dell Laptop');
  });

  it('should generate requested number of asset seeds accurately', () => {
    const seeds = generateAssetSeedData(500);
    expect(seeds.length).toBe(500);
    expect(seeds[0].assetId).toBe('A1001');
    expect(seeds[499].assetId).toBe('A1500');
  });

  it('should filter 10,000 assets by search keyword', () => {
    useAssetStore.getState().setSearch('A1002');
    const { allFilteredAssets, totalFiltered } = useAssetStore.getState().getFilteredAssets();

    expect(totalFiltered).toBeGreaterThanOrEqual(1);
    expect(allFilteredAssets[0].assetId).toBe('A1002');
    expect(allFilteredAssets[0].name).toBe('iPhone 15');
  });

  it('should filter 10,000 assets by category', () => {
    useAssetStore.getState().setCategory('Laptop');
    const { allFilteredAssets } = useAssetStore.getState().getFilteredAssets();

    expect(allFilteredAssets.length).toBeGreaterThan(0);
    expect(allFilteredAssets.every((a) => a.category === 'Laptop')).toBe(true);
  });

  it('should filter assets by status', () => {
    useAssetStore.getState().setStatus('Allocated');
    const { allFilteredAssets } = useAssetStore.getState().getFilteredAssets();

    expect(allFilteredAssets.length).toBeGreaterThan(0);
    expect(allFilteredAssets.every((a) => a.status === 'Allocated')).toBe(true);
  });

  it('should toggle viewMode between table, virtualized, and tree', () => {
    expect(useAssetStore.getState().viewMode).toBe('table');
    useAssetStore.getState().setViewMode('virtualized');
    expect(useAssetStore.getState().viewMode).toBe('virtualized');
    useAssetStore.getState().setViewMode('tree');
    expect(useAssetStore.getState().viewMode).toBe('tree');
  });

  it('should add a new asset to 10,000 dataset', () => {
    const newAssetData = {
      assetId: 'A99999',
      name: 'Test Mechanical Keyboard',
      category: 'Accessories' as const,
      status: 'Available' as const,
      location: 'Headquarters',
      serialNumber: 'TEST-1234',
      purchaseDate: '2024-01-01',
    };

    useAssetStore.getState().addAsset(newAssetData);
    const state = useAssetStore.getState();

    const added = state.assets.find((a) => a.assetId === 'A99999');
    expect(added).toBeDefined();
    expect(added?.name).toBe('Test Mechanical Keyboard');
    expect(state.assets.length).toBeGreaterThanOrEqual(501);
  });

  it('should update an existing asset', () => {
    const assetToUpdate = useAssetStore.getState().assets[0];
    useAssetStore.getState().updateAsset(assetToUpdate.id, { name: 'Updated Laptop Name' });

    const updated = useAssetStore.getState().getAssetById(assetToUpdate.id);
    expect(updated?.name).toBe('Updated Laptop Name');
  });

  it('should delete an asset from 10,000 dataset', () => {
    const assetToDelete = useAssetStore.getState().assets[0];
    const initialCount = useAssetStore.getState().assets.length;

    useAssetStore.getState().deleteAsset(assetToDelete.id);
    const state = useAssetStore.getState();

    expect(state.assets.length).toBe(initialCount - 1);
    expect(state.assets.find((a) => a.id === assetToDelete.id)).toBeUndefined();
  });

  it('should allocate asset to employee', () => {
    const asset = useAssetStore.getState().assets[1]; // A1002 (Available)
    useAssetStore.getState().allocateAsset(asset.id, {
      id: 'emp_99',
      name: 'Alex Johnson',
      email: 'alex@company.com',
    });

    const updated = useAssetStore.getState().getAssetById(asset.id);
    expect(updated?.status).toBe('Allocated');
    expect(updated?.assignedTo?.name).toBe('Alex Johnson');
  });

  it('should deallocate asset from employee', () => {
    const asset = useAssetStore.getState().assets[0]; // A1001 (Allocated)
    useAssetStore.getState().deallocateAsset(asset.id);

    const updated = useAssetStore.getState().getAssetById(asset.id);
    expect(updated?.status).toBe('Available');
    expect(updated?.assignedTo).toBeNull();
  });

  it('should open and close QR modal correctly without closing view modal', () => {
    const asset = useAssetStore.getState().assets[0];
    useAssetStore.getState().openViewModal(asset);
    expect(useAssetStore.getState().isViewModalOpen).toBe(true);

    useAssetStore.getState().openQrModal(asset);
    expect(useAssetStore.getState().isQrModalOpen).toBe(true);
    expect(useAssetStore.getState().isViewModalOpen).toBe(true);
    expect(useAssetStore.getState().selectedAsset?.id).toBe(asset.id);

    useAssetStore.getState().closeQrModal();
    expect(useAssetStore.getState().isQrModalOpen).toBe(false);
    expect(useAssetStore.getState().isViewModalOpen).toBe(true);

    useAssetStore.getState().closeModals();
    expect(useAssetStore.getState().isViewModalOpen).toBe(false);
    expect(useAssetStore.getState().isQrModalOpen).toBe(false);
    expect(useAssetStore.getState().selectedAsset).toBeNull();
  });

  it('should update statuses of multiple assets via bulkUpdateStatus and record exactly one history entry', () => {
    useActivityStore.getState().clearActivities();
    const assets = useAssetStore.getState().assets.slice(0, 2);
    const assetIds = assets.map((a) => a.id);

    const success = useAssetStore.getState().bulkUpdateStatus(assetIds, 'Lost');
    expect(success).toBe(true);

    const updated1 = useAssetStore.getState().getAssetById(assetIds[0]);
    const updated2 = useAssetStore.getState().getAssetById(assetIds[1]);

    expect(updated1?.status).toBe('Lost');
    expect(updated2?.status).toBe('Lost');

    // Exactly ONE bulk history entry reporting 2 affected assets
    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBe(1);
    const bulkHistoryEntry = activities[0];
    expect(bulkHistoryEntry.actionType).toBe('asset_updated');
    expect(bulkHistoryEntry.title).toBe('2 Assets Status Updated to Lost');
    expect(bulkHistoryEntry.metadata?.['Affected Assets']).toBe(2);
  });

  it('bulkUpdateStatus should return false and not log history when no matching assets exist', () => {
    useActivityStore.getState().clearActivities();
    const success = useAssetStore.getState().bulkUpdateStatus(['non-existent-id'], 'Lost');
    expect(success).toBe(false);
    expect(useActivityStore.getState().activities.length).toBe(0);
  });

  describe('bulkRetireAssets', () => {
    it('retires three assets (both assigned and unassigned), clears assignees, clears selection, and records exactly one history entry', () => {
      useActivityStore.getState().clearActivities();

      // Setup 3 assets: 2 assigned to employees, 1 unassigned/available
      const customAssets = [
        {
          ...MOCK_ASSETS[0],
          id: 'test-retire-1',
          status: 'Allocated' as const,
          assignedTo: {
            id: 'emp-retire-1',
            name: 'Alice Smith',
            email: 'alice@assetops.com',
          },
          allocationHistory: [],
        },
        {
          ...MOCK_ASSETS[1],
          id: 'test-retire-2',
          status: 'Available' as const,
          assignedTo: null,
          allocationHistory: [],
        },
        {
          ...MOCK_ASSETS[2],
          id: 'test-retire-3',
          status: 'Allocated' as const,
          assignedTo: {
            id: 'emp-retire-2',
            name: 'Bob Jones',
            email: 'bob@assetops.com',
          },
          allocationHistory: [],
        },
      ];

      useAssetStore.setState({
        assets: customAssets,
        selectedAssetIds: ['test-retire-1', 'test-retire-2', 'test-retire-3'],
      });

      useEmployeeStore.setState({
        employees: [
          {
            id: 'emp-retire-1',
            employeeId: 'EMP-R1',
            firstName: 'Alice',
            lastName: 'Smith',
            email: 'alice@assetops.com',
            phone: '',
            department: 'IT',
            position: 'Engineer',
            status: 'active',
            type: 'full-time',
            location: 'HQ',
            avatar: '',
            assignedAssets: ['test-retire-1'],
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
          {
            id: 'emp-retire-2',
            employeeId: 'EMP-R2',
            firstName: 'Bob',
            lastName: 'Jones',
            email: 'bob@assetops.com',
            phone: '',
            department: 'Finance',
            position: 'Analyst',
            status: 'active',
            type: 'full-time',
            location: 'HQ',
            avatar: '',
            assignedAssets: ['test-retire-3'],
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
        ],
      });

      const initialActivityCount = useActivityStore.getState().activities.length;
      expect(initialActivityCount).toBe(0);

      const success = useAssetStore
        .getState()
        .bulkRetireAssets(['test-retire-1', 'test-retire-2', 'test-retire-3']);
      expect(success).toBe(true);

      const state = useAssetStore.getState();
      const a1 = state.getAssetById('test-retire-1');
      const a2 = state.getAssetById('test-retire-2');
      const a3 = state.getAssetById('test-retire-3');

      // 1. All 3 assets are marked Retired
      expect(a1?.status).toBe('Retired');
      expect(a2?.status).toBe('Retired');
      expect(a3?.status).toBe('Retired');

      // 2. Assigned assets have assignee information cleared
      expect(a1?.assignedTo).toBeNull();
      expect(a2?.assignedTo).toBeNull();
      expect(a3?.assignedTo).toBeNull();

      // 3. Employee store had assets unassigned
      const emp1 = useEmployeeStore.getState().employees.find((e) => e.id === 'emp-retire-1');
      const emp2 = useEmployeeStore.getState().employees.find((e) => e.id === 'emp-retire-2');
      expect(emp1?.assignedAssets).not.toContain('test-retire-1');
      expect(emp2?.assignedAssets).not.toContain('test-retire-3');

      // 4. Allocation history on previously assigned assets recorded deallocation
      expect(a1?.allocationHistory?.[0].action).toBe('Deallocated');
      expect(a3?.allocationHistory?.[0].action).toBe('Deallocated');

      // 5. Selection is cleared for the retired assets
      expect(state.selectedAssetIds).toEqual([]);

      // 6. Exactly ONE bulk history entry reporting 3 affected assets (no duplicate per-asset entries)
      const activities = useActivityStore.getState().activities;
      expect(activities.length).toBe(1);
      const bulkHistoryEntry = activities[0];
      expect(bulkHistoryEntry.actionType).toBe('asset_retired');
      expect(bulkHistoryEntry.title).toBe('3 Assets Retired');
      expect(bulkHistoryEntry.metadata?.['Affected Assets']).toBe(3);
    });

    it('returns false when no matching assets exist', () => {
      const success = useAssetStore.getState().bulkRetireAssets(['non-existent-id']);
      expect(success).toBe(false);
    });
  });

  describe('bulkDeallocateAssets', () => {
    it('deallocates multiple assets, unassigns employee allocations, resets selection, and creates one bulk history record', () => {
      useActivityStore.setState({ activities: [] });

      const customAssets = [
        {
          id: 'test-dealloc-1',
          assetId: 'AST-DA1',
          name: 'Dell Precision 5570',
          category: 'Laptop' as const,
          status: 'Allocated' as const,
          location: 'Headquarters',
          purchaseCost: 1800,
          assignedTo: {
            id: 'emp-bulk-da1',
            employeeId: 'EMP-DA1',
            name: 'Sarah Connor',
            email: 'sarah@skynet.com',
            department: 'Operations',
          },
          serialNumber: 'SN-DA1',
          purchaseDate: '2023-01-15',
          createdAt: '2023-01-15T00:00:00Z',
          updatedAt: '2023-01-15T00:00:00Z',
          allocationHistory: [],
        },
        {
          id: 'test-dealloc-2',
          assetId: 'AST-DA2',
          name: 'Apple MacBook Pro 16',
          category: 'Laptop' as const,
          status: 'Allocated' as const,
          location: 'San Francisco',
          purchaseCost: 2400,
          assignedTo: {
            id: 'emp-bulk-da2',
            employeeId: 'EMP-DA2',
            name: 'John Connor',
            email: 'john@resistance.com',
            department: 'Engineering',
          },
          serialNumber: 'SN-DA2',
          purchaseDate: '2023-03-20',
          createdAt: '2023-03-20T00:00:00Z',
          updatedAt: '2023-03-20T00:00:00Z',
          allocationHistory: [],
        },
      ];

      useAssetStore.setState({
        assets: customAssets,
        selectedAssetIds: ['test-dealloc-1', 'test-dealloc-2'],
      });

      const success = useAssetStore
        .getState()
        .bulkDeallocateAssets(['test-dealloc-1', 'test-dealloc-2']);

      expect(success).toBe(true);

      const assets = useAssetStore.getState().assets;
      const a1 = assets.find((a) => a.id === 'test-dealloc-1');
      const a2 = assets.find((a) => a.id === 'test-dealloc-2');

      expect(a1?.status).toBe('Available');
      expect(a1?.assignedTo).toBeNull();
      expect(a1?.allocationHistory?.[0].action).toBe('Deallocated');

      expect(a2?.status).toBe('Available');
      expect(a2?.assignedTo).toBeNull();
      expect(a2?.allocationHistory?.[0].action).toBe('Deallocated');

      expect(useAssetStore.getState().selectedAssetIds).toEqual([]);

      const activities = useActivityStore.getState().activities;
      expect(activities.length).toBe(1);
      const bulkHistoryEntry = activities[0];
      expect(bulkHistoryEntry.actionType).toBe('allocation_returned');
      expect(bulkHistoryEntry.title).toBe('2 Assets Returned to Inventory');
      expect(bulkHistoryEntry.metadata?.['Affected Assets']).toBe(2);
    });

    it('returns false when no matching assets exist', () => {
      const success = useAssetStore.getState().bulkDeallocateAssets(['non-existent-id']);
      expect(success).toBe(false);
    });
  });

  describe('bulkDeleteAssets', () => {
    it('permanently deletes multiple selected assets, unassigns employee allocations, resets selection, and creates one bulk history record', () => {
      useActivityStore.setState({ activities: [] });

      const customAssets = [
        {
          id: 'test-del-1',
          assetId: 'AST-D1',
          name: 'Dell Precision 5570',
          category: 'Laptop' as const,
          model: 'Precision 5570',
          serialNumber: 'SN-D1',
          status: 'Allocated' as const,
          location: 'HQ',
          purchaseDate: '2023-01-01',
          purchaseCost: 1500,
          createdAt: '2023-01-01',
          updatedAt: '2023-01-01',
          assignedTo: {
            id: 'emp-del-1',
            name: 'Alice Smith',
            email: 'alice@assetops.com',
          },
        },
        {
          id: 'test-del-2',
          assetId: 'AST-D2',
          name: 'MacBook Pro 16',
          category: 'Laptop' as const,
          model: 'M3 Pro',
          serialNumber: 'SN-D2',
          status: 'Available' as const,
          location: 'HQ',
          purchaseDate: '2023-01-01',
          purchaseCost: 2500,
          createdAt: '2023-01-01',
          updatedAt: '2023-01-01',
          assignedTo: null,
        },
        {
          id: 'test-del-3',
          assetId: 'AST-D3',
          name: 'Dell Monitor 27',
          category: 'Monitor' as const,
          model: 'U2723QE',
          serialNumber: 'SN-D3',
          status: 'Allocated' as const,
          location: 'Remote',
          purchaseDate: '2023-01-01',
          purchaseCost: 600,
          createdAt: '2023-01-01',
          updatedAt: '2023-01-01',
          assignedTo: {
            id: 'emp-del-2',
            name: 'Bob Jones',
            email: 'bob@assetops.com',
          },
        },
      ];

      useAssetStore.setState({
        assets: customAssets,
        selectedAsset: customAssets[0],
        selectedAssetIds: ['test-del-1', 'test-del-2', 'test-del-3'],
      });

      useEmployeeStore.setState({
        employees: [
          {
            id: 'emp-del-1',
            employeeId: 'EMP-D1',
            firstName: 'Alice',
            lastName: 'Smith',
            email: 'alice@assetops.com',
            phone: '',
            department: 'IT',
            position: 'Engineer',
            status: 'active',
            type: 'full-time',
            location: 'HQ',
            avatar: '',
            assignedAssets: ['test-del-1'],
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
          {
            id: 'emp-del-2',
            employeeId: 'EMP-D2',
            firstName: 'Bob',
            lastName: 'Jones',
            email: 'bob@assetops.com',
            phone: '',
            department: 'Finance',
            position: 'Analyst',
            status: 'active',
            type: 'full-time',
            location: 'HQ',
            avatar: '',
            assignedAssets: ['test-del-3'],
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
        ],
      });

      const success = useAssetStore
        .getState()
        .bulkDeleteAssets(['test-del-1', 'test-del-2', 'test-del-3']);
      expect(success).toBe(true);

      const state = useAssetStore.getState();
      // 1. Assets are removed from inventory
      expect(state.getAssetById('test-del-1')).toBeUndefined();
      expect(state.getAssetById('test-del-2')).toBeUndefined();
      expect(state.getAssetById('test-del-3')).toBeUndefined();
      expect(state.assets.length).toBe(0);

      // 2. Selected asset is cleared if it was one of the deleted assets
      expect(state.selectedAsset).toBeNull();

      // 3. Employee store had assets unassigned
      const emp1 = useEmployeeStore.getState().employees.find((e) => e.id === 'emp-del-1');
      const emp2 = useEmployeeStore.getState().employees.find((e) => e.id === 'emp-del-2');
      expect(emp1?.assignedAssets).not.toContain('test-del-1');
      expect(emp2?.assignedAssets).not.toContain('test-del-3');

      // 4. Selection is cleared for the deleted assets
      expect(state.selectedAssetIds).toEqual([]);

      // 5. Exactly ONE bulk history entry reporting 3 affected assets
      const activities = useActivityStore.getState().activities;
      expect(activities.length).toBe(1);
      const bulkHistoryEntry = activities[0];
      expect(bulkHistoryEntry.actionType).toBe('asset_deleted');
      expect(bulkHistoryEntry.title).toBe('3 Assets Deleted');
      expect(bulkHistoryEntry.metadata?.['Affected Assets']).toBe(3);
    });

    it('returns false and does not log activity when no matching assets exist', () => {
      useActivityStore.setState({ activities: [] });
      const success = useAssetStore.getState().bulkDeleteAssets(['non-existent-id']);
      expect(success).toBe(false);
      expect(useActivityStore.getState().activities.length).toBe(0);
    });
  });
});
