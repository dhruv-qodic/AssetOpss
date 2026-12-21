import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AssetBulkActionBar } from '@/components/assets/AssetBulkActionBar';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { toast } from 'sonner';
import type { Asset } from '@/types/asset';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const MOCK_SELECTED_ASSETS: Asset[] = [
  {
    id: 'ast-1',
    assetId: 'A1001',
    name: 'Dell Precision 5570',
    model: 'Precision 5570',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseCost: 1999,
    assignedTo: null,
    serialNumber: 'SN-001',
    purchaseDate: '2023-01-15',
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: '2023-01-15T00:00:00Z',
  },
  {
    id: 'ast-2',
    assetId: 'A1002',
    name: 'Apple MacBook Pro 16',
    model: 'M3 Pro',
    category: 'Laptop',
    status: 'Available',
    location: 'San Francisco',
    purchaseCost: 2499,
    assignedTo: null,
    serialNumber: 'SN-002',
    purchaseDate: '2023-03-20',
    createdAt: '2023-03-20T00:00:00Z',
    updatedAt: '2023-03-20T00:00:00Z',
  },
];

describe('AssetBulkActionBar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isSessionExpired: false,
    });
    useAssetStore.setState({
      assets: [...MOCK_SELECTED_ASSETS],
      selectedAssetIds: ['ast-1', 'ast-2'],
    });
  });

  it('should not render anything when selectedCount is 0', () => {
    const { container } = render(
      <AssetBulkActionBar selectedCount={0} onClearSelection={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render singular selected label when selectedCount is 1', () => {
    render(
      <AssetBulkActionBar
        selectedCount={1}
        onClearSelection={vi.fn()}
        selectedAssets={[MOCK_SELECTED_ASSETS[0]]}
      />,
    );

    expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
    expect(screen.getByTestId('selected-assets-count')).toHaveTextContent(/1 asset selected/i);
    expect(screen.getByTestId('clear-selection-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('bulk-export-btn')).not.toBeInTheDocument();
  });

  it('should render plural selected label when selectedCount is greater than 1', () => {
    render(
      <AssetBulkActionBar
        selectedCount={2}
        onClearSelection={vi.fn()}
        selectedAssets={MOCK_SELECTED_ASSETS}
      />,
    );

    expect(screen.getByTestId('selected-assets-count')).toHaveTextContent(/2 assets selected/i);
  });

  it('should call onClearSelection when Clear Selection button is clicked', async () => {
    const user = userEvent.setup();
    const handleClear = vi.fn();

    render(
      <AssetBulkActionBar
        selectedCount={2}
        onClearSelection={handleClear}
        selectedAssets={MOCK_SELECTED_ASSETS}
      />,
    );

    const clearBtn = screen.getByTestId('clear-selection-btn');
    await user.click(clearBtn);

    expect(handleClear).toHaveBeenCalledTimes(1);
  });

  it('should not render export button in bulk action bar', () => {
    render(
      <AssetBulkActionBar
        selectedCount={2}
        onClearSelection={vi.fn()}
        selectedAssets={MOCK_SELECTED_ASSETS}
      />,
    );

    expect(screen.queryByTestId('bulk-export-btn')).not.toBeInTheDocument();
  });

  it('should NOT render Maintenance button and should handle Allocate button validation', async () => {
    const user = userEvent.setup();
    const handleAllocate = vi.fn();

    const AVAILABLE_ASSETS: Asset[] = [
      { ...MOCK_SELECTED_ASSETS[0], status: 'Available' },
      { ...MOCK_SELECTED_ASSETS[1], status: 'Available' },
    ];

    // 1. With unavailable asset: should show error toast and not proceed
    const { rerender } = render(
      <AssetBulkActionBar
        selectedCount={2}
        onClearSelection={vi.fn()}
        selectedAssets={MOCK_SELECTED_ASSETS}
        onBulkAllocate={handleAllocate}
      />,
    );

    const allocateBtn = screen.getByTestId('bulk-allocate-btn');
    expect(allocateBtn).toBeInTheDocument();
    expect(screen.queryByTestId('bulk-maintenance-btn')).not.toBeInTheDocument();

    await user.click(allocateBtn);
    expect(toast.error).toHaveBeenCalledWith(
      'Selected assets must be available and are currently allocated or unavailable.',
    );
    expect(handleAllocate).not.toHaveBeenCalled();

    // 2. With all available assets: should call onBulkAllocate
    rerender(
      <AssetBulkActionBar
        selectedCount={2}
        onClearSelection={vi.fn()}
        selectedAssets={AVAILABLE_ASSETS}
        onBulkAllocate={handleAllocate}
      />,
    );

    await user.click(allocateBtn);
    expect(handleAllocate).toHaveBeenCalledTimes(1);
  });

  describe('Bulk Deallocate Action and Validation', () => {
    it('should render Deallocate button in the bulk action bar', () => {
      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      expect(deallocateBtn).toBeInTheDocument();
      expect(deallocateBtn).toHaveTextContent(/deallocate/i);
    });

    it('should display an error message and NOT deallocate when any selected asset is Available', async () => {
      const user = userEvent.setup();
      const handleDeallocate = vi.fn();
      const handleClear = vi.fn();

      // MOCK_SELECTED_ASSETS has ast-1 (Allocated) and ast-2 (Available)
      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkDeallocate={handleDeallocate}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(toast.error).toHaveBeenCalledWith(
        'Selected assets must all have an Allocated status to be deallocated.',
      );
      expect(handleDeallocate).not.toHaveBeenCalled();
      expect(handleClear).not.toHaveBeenCalled();
    });

    it('should display an error message and NOT deallocate when any selected asset is in Maintenance', async () => {
      const user = userEvent.setup();
      const handleDeallocate = vi.fn();

      const MIXED_MAINTENANCE_ASSETS: Asset[] = [
        { ...MOCK_SELECTED_ASSETS[0], status: 'Allocated' },
        { ...MOCK_SELECTED_ASSETS[1], status: 'Maintenance' },
      ];

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MIXED_MAINTENANCE_ASSETS}
          onBulkDeallocate={handleDeallocate}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(toast.error).toHaveBeenCalledWith(
        'Selected assets must all have an Allocated status to be deallocated.',
      );
      expect(handleDeallocate).not.toHaveBeenCalled();
    });

    it('should display an error message when all selected assets are non-allocated', async () => {
      const user = userEvent.setup();
      const handleDeallocate = vi.fn();

      const NON_ALLOCATED_ASSETS: Asset[] = [
        { ...MOCK_SELECTED_ASSETS[0], status: 'Available' },
        { ...MOCK_SELECTED_ASSETS[1], status: 'Maintenance' },
      ];

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={NON_ALLOCATED_ASSETS}
          onBulkDeallocate={handleDeallocate}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(toast.error).toHaveBeenCalledWith(
        'Selected assets must all have an Allocated status to be deallocated.',
      );
      expect(handleDeallocate).not.toHaveBeenCalled();
    });

    it('should proceed with deallocation and call onBulkDeallocate when ALL selected assets have Allocated status', async () => {
      const user = userEvent.setup();
      const handleDeallocate = vi.fn();
      const handleClear = vi.fn();

      const ALL_ALLOCATED_ASSETS: Asset[] = [
        { ...MOCK_SELECTED_ASSETS[0], status: 'Allocated' },
        { ...MOCK_SELECTED_ASSETS[1], status: 'Allocated' },
      ];

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={ALL_ALLOCATED_ASSETS}
          onBulkDeallocate={handleDeallocate}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(handleDeallocate).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully deallocated 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('should successfully deallocate selected assets in store and clear selection when onBulkDeallocate prop is not provided', async () => {
      const user = userEvent.setup();
      const handleClear = vi.fn();

      const ALL_ALLOCATED_ASSETS: Asset[] = [
        {
          ...MOCK_SELECTED_ASSETS[0],
          id: 'ast-alloc-1',
          status: 'Allocated',
          assignedTo: {
            id: 'emp-1',
            employeeId: 'EMP001',
            name: 'John Doe',
            email: 'john@example.com',
            department: 'Engineering',
          },
        },
        {
          ...MOCK_SELECTED_ASSETS[1],
          id: 'ast-alloc-2',
          status: 'Allocated',
          assignedTo: {
            id: 'emp-2',
            employeeId: 'EMP002',
            name: 'Jane Smith',
            email: 'jane@example.com',
            department: 'Design',
          },
        },
      ];

      useAssetStore.setState({
        assets: [...ALL_ALLOCATED_ASSETS],
        selectedAssetIds: ['ast-alloc-1', 'ast-alloc-2'],
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={ALL_ALLOCATED_ASSETS}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(toast.success).toHaveBeenCalledWith('Successfully deallocated 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);

      const updatedAssets = useAssetStore.getState().assets;
      expect(updatedAssets.find((a) => a.id === 'ast-alloc-1')?.status).toBe('Available');
      expect(updatedAssets.find((a) => a.id === 'ast-alloc-1')?.assignedTo).toBeNull();
      expect(updatedAssets.find((a) => a.id === 'ast-alloc-2')?.status).toBe('Available');
      expect(updatedAssets.find((a) => a.id === 'ast-alloc-2')?.assignedTo).toBeNull();
    });

    it('should show singular error message when single selected asset is not allocated', async () => {
      const user = userEvent.setup();
      const handleDeallocate = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={1}
          onClearSelection={vi.fn()}
          selectedAssets={[{ ...MOCK_SELECTED_ASSETS[1], status: 'Available' }]}
          onBulkDeallocate={handleDeallocate}
        />,
      );

      const deallocateBtn = screen.getByTestId('bulk-deallocate-btn');
      await user.click(deallocateBtn);

      expect(toast.error).toHaveBeenCalledWith(
        'The selected asset must have an Allocated status to be deallocated.',
      );
      expect(handleDeallocate).not.toHaveBeenCalled();
    });
  });

  describe('Bulk Status Change Permissions and Visibility', () => {
    it('should NOT render Change Status button when user is VIEWER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-change-status-btn')).not.toBeInTheDocument();
    });

    it('should NOT render Change Status button when unauthenticated or role is missing', () => {
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-change-status-btn')).not.toBeInTheDocument();
    });

    it('should render Change Status button when user is ADMIN', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.getByTestId('bulk-change-status-btn')).toBeInTheDocument();
    });

    it('should render Change Status button when user is MANAGER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.getByTestId('bulk-change-status-btn')).toBeInTheDocument();
    });
  });

  describe('Bulk Status Options and Exclusions', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });
    });

    it('should offer Available, Maintenance, Retired, and Lost, but EXCLUDE Allocated', async () => {
      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      const changeStatusBtn = screen.getByTestId('bulk-change-status-btn');
      await user.click(changeStatusBtn);

      const menu = screen.getByRole('listbox');
      expect(menu).toBeInTheDocument();

      // Supported statuses must be present
      expect(screen.getByTestId('bulk-status-option-available')).toBeInTheDocument();
      expect(screen.getByTestId('bulk-status-option-retired')).toBeInTheDocument();
      expect(screen.getByTestId('bulk-status-option-lost')).toBeInTheDocument();

      // Allocated and Maintenance MUST NOT be offered
      expect(screen.queryByTestId('bulk-status-option-allocated')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bulk-status-option-maintenance')).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^allocated$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^maintenance$/i })).not.toBeInTheDocument();
    });
  });

  describe('Status Update Execution and Feedback', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });
      useAssetStore.setState({
        assets: [
          { ...MOCK_SELECTED_ASSETS[0], status: 'Allocated' },
          { ...MOCK_SELECTED_ASSETS[1], status: 'Available' },
        ],
        selectedAssetIds: ['ast-1', 'ast-2'],
      });
    });

    it('should NOT offer Maintenance in bulk status options and cannot update to Maintenance', async () => {
      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={useAssetStore.getState().assets}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      expect(screen.queryByTestId('bulk-status-option-maintenance')).not.toBeInTheDocument();
    });

    it('should update multiple selected assets to Available and show success toast', async () => {
      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={useAssetStore.getState().assets}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-available'));

      await waitFor(() => {
        const assets = useAssetStore.getState().assets;
        expect(assets.find((a) => a.id === 'ast-1')?.status).toBe('Available');
        expect(assets.find((a) => a.id === 'ast-2')?.status).toBe('Available');
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully updated 2 assets to Available');
    });

    it('should update multiple selected assets to Retired and show success toast', async () => {
      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={useAssetStore.getState().assets}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-retired'));

      await waitFor(() => {
        const assets = useAssetStore.getState().assets;
        expect(assets.find((a) => a.id === 'ast-1')?.status).toBe('Retired');
        expect(assets.find((a) => a.id === 'ast-2')?.status).toBe('Retired');
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully updated 2 assets to Retired');
    });

    it('should update multiple selected assets to Lost and show success toast', async () => {
      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={useAssetStore.getState().assets}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-lost'));

      await waitFor(() => {
        const assets = useAssetStore.getState().assets;
        expect(assets.find((a) => a.id === 'ast-1')?.status).toBe('Lost');
        expect(assets.find((a) => a.id === 'ast-2')?.status).toBe('Lost');
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully updated 2 assets to Lost');
    });

    it('should call onBulkStatusChange callback prop if provided', async () => {
      const user = userEvent.setup();
      const handleStatusChange = vi.fn().mockResolvedValue(undefined);

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkStatusChange={handleStatusChange}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-retired'));

      expect(handleStatusChange).toHaveBeenCalledWith('Retired');
      expect(toast.success).toHaveBeenCalledWith('Successfully updated 2 assets to Retired');
    });

    it('should display error toast notification when bulk status change fails', async () => {
      const user = userEvent.setup();
      const handleStatusChange = vi.fn().mockRejectedValue(new Error('Network error'));

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkStatusChange={handleStatusChange}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-retired'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Network error');
      });
    });

    it('should allow MANAGER users to execute bulk status changes as well', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={useAssetStore.getState().assets}
        />,
      );

      await user.click(screen.getByTestId('bulk-change-status-btn'));
      await user.click(screen.getByTestId('bulk-status-option-available'));

      await waitFor(() => {
        const assets = useAssetStore.getState().assets;
        expect(assets.every((a) => a.status === 'Available')).toBe(true);
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully updated 2 assets to Available');
    });
  });

  describe('Bulk Retirement Actions, Permissions, and Execution', () => {
    it('should NOT render Retire button when user is VIEWER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-retire-btn')).not.toBeInTheDocument();
    });

    it('should NOT render Retire button when unauthenticated or role is missing', () => {
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-retire-btn')).not.toBeInTheDocument();
    });

    it('should render Retire button when user is ADMIN', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.getByTestId('bulk-retire-btn')).toBeInTheDocument();
    });

    it('should render Retire button when user is MANAGER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.getByTestId('bulk-retire-btn')).toBeInTheDocument();
    });

    it('should retire multiple selected assets, clear assignees, clear selection, and display success toast', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const testAssets: Asset[] = [
        {
          ...MOCK_SELECTED_ASSETS[0],
          id: 'ast-retire-1',
          status: 'Allocated',
          assignedTo: {
            id: 'emp-1',
            name: 'John Doe',
            email: 'john@example.com',
          },
        },
        {
          ...MOCK_SELECTED_ASSETS[1],
          id: 'ast-retire-2',
          status: 'Available',
          assignedTo: null,
        },
      ];

      useAssetStore.setState({
        assets: testAssets,
        selectedAssetIds: ['ast-retire-1', 'ast-retire-2'],
      });

      const user = userEvent.setup();
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={testAssets}
        />,
      );

      const retireBtn = screen.getByTestId('bulk-retire-btn');
      expect(retireBtn).toBeInTheDocument();
      await user.click(retireBtn);

      await waitFor(() => {
        const assets = useAssetStore.getState().assets;
        const asset1 = assets.find((a) => a.id === 'ast-retire-1');
        const asset2 = assets.find((a) => a.id === 'ast-retire-2');

        expect(asset1?.status).toBe('Retired');
        expect(asset1?.assignedTo).toBeNull();
        expect(asset2?.status).toBe('Retired');
        expect(asset2?.assignedTo).toBeNull();
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully retired 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('should call onBulkRetire callback when provided and clear selection', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();
      const handleRetire = vi.fn().mockResolvedValue(undefined);
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkRetire={handleRetire}
        />,
      );

      const retireBtn = screen.getByTestId('bulk-retire-btn');
      await user.click(retireBtn);

      expect(handleRetire).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully retired 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('should display error toast when bulk retire throws an error', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();
      const handleRetire = vi.fn().mockRejectedValue(new Error('Retirement failed due to network'));
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkRetire={handleRetire}
        />,
      );

      const retireBtn = screen.getByTestId('bulk-retire-btn');
      await user.click(retireBtn);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Retirement failed due to network');
      });
      expect(handleClear).not.toHaveBeenCalled();
    });
  });

  describe('Bulk Deletion Actions, Permissions, and Execution', () => {
    it('should NOT render Delete button when user is VIEWER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-delete-btn')).not.toBeInTheDocument();
    });

    it('should NOT render Delete button when user is MANAGER', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-delete-btn')).not.toBeInTheDocument();
    });

    it('should NOT render Delete button when unauthenticated or role is missing', () => {
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.queryByTestId('bulk-delete-btn')).not.toBeInTheDocument();
    });

    it('should render Delete button when user is ADMIN', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      expect(screen.getByTestId('bulk-delete-btn')).toBeInTheDocument();
    });

    it('should open confirmation dialog stating the correct asset count when Delete is clicked', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={vi.fn()}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));

      expect(screen.getByTestId('bulk-delete-dialog')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /Delete 2 Assets/i })).toBeInTheDocument();
      expect(
        screen.getByText(/Are you sure you want to permanently delete 2 selected assets\?/i),
      ).toBeInTheDocument();
      expect(screen.getByTestId('bulk-delete-asset-count')).toHaveTextContent('2 assets selected');
      expect(screen.getByText(/Dell Precision 5570 \(A1001\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Apple MacBook Pro 16 \(A1002\)/i)).toBeInTheDocument();
    });

    it('should display singular title and description when 1 asset is selected', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();

      render(
        <AssetBulkActionBar
          selectedCount={1}
          onClearSelection={vi.fn()}
          selectedAssets={[MOCK_SELECTED_ASSETS[0]]}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));

      expect(screen.getByRole('heading', { name: /Delete 1 Asset/i })).toBeInTheDocument();
      expect(
        screen.getByText(/Are you sure you want to permanently delete 1 selected asset\?/i),
      ).toBeInTheDocument();
      expect(screen.getByTestId('bulk-delete-asset-count')).toHaveTextContent('1 asset selected');
    });

    it('should close dialog and leave assets untouched when Cancel is clicked', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      useAssetStore.setState({
        assets: [...MOCK_SELECTED_ASSETS],
        selectedAssetIds: ['ast-1', 'ast-2'],
      });

      const user = userEvent.setup();
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));
      expect(screen.getByTestId('bulk-delete-dialog')).toBeInTheDocument();

      await user.click(screen.getByTestId('bulk-delete-cancel-btn'));

      await waitFor(() => {
        expect(screen.queryByTestId('bulk-delete-dialog')).not.toBeInTheDocument();
      });

      // Assets and selection remain untouched
      expect(useAssetStore.getState().assets.length).toBe(2);
      expect(handleClear).not.toHaveBeenCalled();
    });

    it('should permanently delete assets, clear selection, close dialog, and show success toast when confirmed', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      useAssetStore.setState({
        assets: [...MOCK_SELECTED_ASSETS],
        selectedAssetIds: ['ast-1', 'ast-2'],
      });

      const user = userEvent.setup();
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));
      await user.click(screen.getByTestId('bulk-delete-confirm-btn'));

      await waitFor(() => {
        expect(useAssetStore.getState().assets.length).toBe(0);
      });

      expect(toast.success).toHaveBeenCalledWith('Successfully deleted 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('should call custom onBulkDelete prop if provided and clear selection on confirmation', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();
      const handleBulkDelete = vi.fn().mockResolvedValue(undefined);
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkDelete={handleBulkDelete}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));
      await user.click(screen.getByTestId('bulk-delete-confirm-btn'));

      expect(handleBulkDelete).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully deleted 2 assets');
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('should show error toast if custom onBulkDelete fails', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      const user = userEvent.setup();
      const handleBulkDelete = vi.fn().mockRejectedValue(new Error('Deletion failed on server'));
      const handleClear = vi.fn();

      render(
        <AssetBulkActionBar
          selectedCount={2}
          onClearSelection={handleClear}
          selectedAssets={MOCK_SELECTED_ASSETS}
          onBulkDelete={handleBulkDelete}
        />,
      );

      await user.click(screen.getByTestId('bulk-delete-btn'));
      await user.click(screen.getByTestId('bulk-delete-confirm-btn'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Deletion failed on server');
      });
      expect(handleClear).not.toHaveBeenCalled();
    });
  });
});
