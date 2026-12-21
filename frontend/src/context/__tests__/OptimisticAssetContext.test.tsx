import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React from 'react';
import {
  OptimisticAssetProvider,
  useOptimisticAssets,
  optimisticAssetReducer,
} from '../OptimisticAssetContext';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset, AssignedEmployee } from '@/types/asset';

const mockBaseAsset: Asset = {
  id: 'ast_opt_1',
  assetId: 'AST-OPT-01',
  name: 'MacBook Pro 16 M3',
  category: 'Laptop',
  model: 'A2485',
  serialNumber: 'SN-OPT-001',
  status: 'Available',
  location: 'San Francisco',
  purchaseCost: 2500,
  purchaseDate: '2024-01-01',
  warrantyExpiry: '2027-01-01',
  assignedTo: null,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockAllocatedAsset: Asset = {
  id: 'ast_opt_2',
  assetId: 'AST-OPT-02',
  name: 'Dell UltraSharp 27',
  category: 'Monitor',
  model: 'U2723QE',
  serialNumber: 'SN-OPT-002',
  status: 'Allocated',
  location: 'New York',
  purchaseCost: 650,
  purchaseDate: '2024-02-01',
  warrantyExpiry: '2027-02-01',
  assignedTo: {
    id: 'emp_opt_1',
    name: 'Alex Rivera',
    email: 'alex@assetops.com',
    department: 'Engineering',
  },
  createdAt: '2024-02-01T00:00:00Z',
  updatedAt: '2024-02-01T00:00:00Z',
};

const mockEmployeeData: AssignedEmployee = {
  id: 'emp_opt_2',
  name: 'Emma Watson',
  employeeId: 'EMP-002',
  email: 'emma@assetops.com',
  department: 'Design',
  position: 'Product Designer',
};

describe('optimisticAssetReducer pure function', () => {
  const initialAssets: Asset[] = [{ ...mockBaseAsset }, { ...mockAllocatedAsset }];

  it('optimistically allocates an asset', () => {
    const result = optimisticAssetReducer(initialAssets, {
      type: 'allocate',
      assetId: mockBaseAsset.id,
      employee: mockEmployeeData,
    });

    const allocated = result.find((a) => a.id === mockBaseAsset.id);
    expect(allocated?.status).toBe('Allocated');
    expect(allocated?.assignedTo?.name).toBe('Emma Watson');
    expect(allocated?.assignedTo?.department).toBe('Design');
  });

  it('optimistically deallocates an asset', () => {
    const result = optimisticAssetReducer(initialAssets, {
      type: 'deallocate',
      assetId: mockAllocatedAsset.id,
    });

    const deallocated = result.find((a) => a.id === mockAllocatedAsset.id);
    expect(deallocated?.status).toBe('Available');
    expect(deallocated?.assignedTo).toBeNull();
  });

  it('optimistically toggles maintenance status', () => {
    // Available -> Maintenance
    const maintenanceResult = optimisticAssetReducer(initialAssets, {
      type: 'maintenance',
      assetId: mockBaseAsset.id,
    });
    const underMaintenance = maintenanceResult.find((a) => a.id === mockBaseAsset.id);
    expect(underMaintenance?.status).toBe('Maintenance');

    // Maintenance -> Available
    const backToAvailable = optimisticAssetReducer(maintenanceResult, {
      type: 'maintenance',
      assetId: mockBaseAsset.id,
    });
    const availableAgain = backToAvailable.find((a) => a.id === mockBaseAsset.id);
    expect(availableAgain?.status).toBe('Available');
  });

  it('optimistically deletes an asset', () => {
    const result = optimisticAssetReducer(initialAssets, {
      type: 'delete',
      assetId: mockBaseAsset.id,
    });

    expect(result.some((a) => a.id === mockBaseAsset.id)).toBe(false);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe(mockAllocatedAsset.id);
  });

  it('optimistically updates statuses for multiple assets via bulkStatusChange', () => {
    const result = optimisticAssetReducer(initialAssets, {
      type: 'bulkStatusChange',
      assetIds: [mockBaseAsset.id, mockAllocatedAsset.id],
      status: 'Retired',
    });

    expect(result.find((a) => a.id === mockBaseAsset.id)?.status).toBe('Retired');
    expect(result.find((a) => a.id === mockAllocatedAsset.id)?.status).toBe('Retired');
  });

  it('optimistically retires multiple assets and clears assignees via bulkRetire', () => {
    const result = optimisticAssetReducer(initialAssets, {
      type: 'bulkRetire',
      assetIds: [mockBaseAsset.id, mockAllocatedAsset.id],
    });

    const retired1 = result.find((a) => a.id === mockBaseAsset.id);
    const retired2 = result.find((a) => a.id === mockAllocatedAsset.id);

    expect(retired1?.status).toBe('Retired');
    expect(retired1?.assignedTo).toBeNull();
    expect(retired2?.status).toBe('Retired');
    expect(retired2?.assignedTo).toBeNull();
  });
});

describe('OptimisticAssetProvider and useOptimisticAssets Hook', () => {
  beforeEach(() => {
    useAssetStore.setState({
      assets: [{ ...mockBaseAsset }, { ...mockAllocatedAsset }],
      isLoading: false,
      error: null,
    });
    useEmployeeStore.setState({
      employees: [
        {
          id: 'emp_opt_1',
          employeeId: 'EMP-001',
          firstName: 'Alex',
          lastName: 'Rivera',
          email: 'alex@assetops.com',
          phone: '+1 555-0100',
          department: 'Engineering',
          position: 'Engineer',
          status: 'active',
          type: 'full-time',
          location: 'San Francisco',
          assignedAssets: ['ast_opt_2'],
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
      ],
    });
  });

  const TestConsumer: React.FC = () => {
    const {
      optimisticAssets,
      optimisticAllocate,
      optimisticDeallocate,
      optimisticToggleMaintenance,
      optimisticDelete,
      optimisticBulkUpdateStatus,
      optimisticBulkRetire,
      isPending,
    } = useOptimisticAssets();

    return (
      <div>
        <span data-testid="is-pending">{String(isPending)}</span>
        <span data-testid="asset-count">{optimisticAssets.length}</span>
        <button
          type="button"
          data-testid="btn-bulk-status-lost"
          onClick={() => void optimisticBulkUpdateStatus(['ast_opt_1', 'ast_opt_2'], 'Lost')}
        >
          Bulk Status Lost
        </button>
        <button
          type="button"
          data-testid="btn-bulk-retire"
          onClick={() => void optimisticBulkRetire(['ast_opt_1', 'ast_opt_2'])}
        >
          Bulk Retire
        </button>
        {optimisticAssets.map((asset) => (
          <div key={asset.id} data-testid={`asset-${asset.id}`}>
            <span data-testid={`status-${asset.id}`}>{asset.status}</span>
            <span data-testid={`assigned-${asset.id}`}>
              {asset.assignedTo?.name || 'Unassigned'}
            </span>
            <button
              type="button"
              data-testid={`btn-allocate-${asset.id}`}
              onClick={() => void optimisticAllocate(asset.id, mockEmployeeData)}
            >
              Allocate
            </button>
            <button
              type="button"
              data-testid={`btn-deallocate-${asset.id}`}
              onClick={() => void optimisticDeallocate(asset.id, asset.assignedTo?.id)}
            >
              Deallocate
            </button>
            <button
              type="button"
              data-testid={`btn-maintenance-${asset.id}`}
              onClick={() => void optimisticToggleMaintenance(asset.id)}
            >
              Toggle Maintenance
            </button>
            <button
              type="button"
              data-testid={`btn-delete-${asset.id}`}
              onClick={() => void optimisticDelete(asset.id, asset.assignedTo?.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    );
  };

  it('renders initial assets correctly through OptimisticAssetProvider', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    expect(screen.getByTestId('asset-count')).toHaveTextContent('2');
    expect(screen.getByTestId('status-ast_opt_1')).toHaveTextContent('Available');
    expect(screen.getByTestId('status-ast_opt_2')).toHaveTextContent('Allocated');
  });

  it('immediately updates UI on allocation and keeps store updated', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const allocateBtn = screen.getByTestId('btn-allocate-ast_opt_1');
    act(() => {
      allocateBtn.click();
    });

    expect(screen.getByTestId('status-ast_opt_1')).toHaveTextContent('Allocated');
    expect(screen.getByTestId('assigned-ast_opt_1')).toHaveTextContent('Emma Watson');
  });

  it('immediately updates UI on deallocation', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const deallocateBtn = screen.getByTestId('btn-deallocate-ast_opt_2');
    act(() => {
      deallocateBtn.click();
    });

    expect(screen.getByTestId('status-ast_opt_2')).toHaveTextContent('Available');
    expect(screen.getByTestId('assigned-ast_opt_2')).toHaveTextContent('Unassigned');
  });

  it('immediately updates UI on maintenance toggle', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const maintenanceBtn = screen.getByTestId('btn-maintenance-ast_opt_1');
    act(() => {
      maintenanceBtn.click();
    });

    expect(screen.getByTestId('status-ast_opt_1')).toHaveTextContent('Maintenance');
  });

  it('immediately removes asset from UI on deletion', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const deleteBtn = screen.getByTestId('btn-delete-ast_opt_1');
    act(() => {
      deleteBtn.click();
    });

    expect(screen.getByTestId('asset-count')).toHaveTextContent('1');
    expect(screen.queryByTestId('asset-ast_opt_1')).not.toBeInTheDocument();
  });

  it('immediately updates status for multiple assets using optimisticBulkUpdateStatus', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const bulkBtn = screen.getByTestId('btn-bulk-status-lost');
    act(() => {
      bulkBtn.click();
    });

    expect(screen.getByTestId('status-ast_opt_1')).toHaveTextContent('Lost');
    expect(screen.getByTestId('status-ast_opt_2')).toHaveTextContent('Lost');
  });

  it('immediately marks assets Retired and clears assignees using optimisticBulkRetire', () => {
    render(
      <OptimisticAssetProvider>
        <TestConsumer />
      </OptimisticAssetProvider>,
    );

    const retireBtn = screen.getByTestId('btn-bulk-retire');
    act(() => {
      retireBtn.click();
    });

    expect(screen.getByTestId('status-ast_opt_1')).toHaveTextContent('Retired');
    expect(screen.getByTestId('status-ast_opt_2')).toHaveTextContent('Retired');
    expect(screen.getByTestId('assigned-ast_opt_2')).toHaveTextContent('Unassigned');
  });

  it('falls back gracefully to direct store access when rendered outside provider', () => {
    render(<TestConsumer />);
    expect(screen.getByTestId('asset-count')).toHaveTextContent('2');
    expect(screen.getByTestId('is-pending')).toHaveTextContent('false');
  });
});
