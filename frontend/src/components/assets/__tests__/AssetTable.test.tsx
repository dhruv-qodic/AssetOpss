import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AssetTable } from '@/components/assets/AssetTable';
import { useColumnVisibilityStore } from '@/store/useColumnVisibilityStore';
import { useThemeStore } from '@/store/useThemeStore';
import { useAssetStore } from '@/store/useAssetStore';
import type { Asset } from '@/types/asset';

const MOCK_TABLE_ASSETS: Asset[] = [
  {
    id: 'test-1',
    assetId: 'A1001',
    name: 'Dell Precision 5570',
    model: 'Precision 5570',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseCost: 1999,
    assignedTo: {
      id: 'emp-1',
      name: 'John Doe',
      department: 'Engineering',
    },
    serialNumber: 'SN-987654321',
    purchaseDate: '2023-01-15',
    warrantyExpiry: '2026-01-15',
    notes: 'Primary dev laptop',
    specifications: { RAM: '32GB', Storage: '1TB SSD' },
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: '2023-05-10T00:00:00Z',
  },
  {
    id: 'test-2',
    assetId: 'A1002',
    name: 'Apple iPhone 15 Pro',
    model: '15 Pro 256GB',
    category: 'Mobile',
    status: 'Available',
    location: 'New York Office',
    purchaseCost: 1099,
    assignedTo: null,
    serialNumber: 'SN-123456789',
    purchaseDate: '2023-09-20',
    warrantyExpiry: '2025-09-20',
    createdAt: '2023-09-20T00:00:00Z',
    updatedAt: '2023-09-20T00:00:00Z',
  },
];

describe('AssetTable Component', () => {
  beforeEach(() => {
    useColumnVisibilityStore.getState().resetToDefault();
  });

  it('should render default table headers and row data', () => {
    render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

    // Default visible columns: Asset ID, Name, Category, Status, Location, Cost, Assigned To, Warranty End, Actions
    expect(screen.getByRole('columnheader', { name: /asset id/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /name/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /category/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /status/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /location/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /cost/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /assigned to/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /warranty end/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /actions/i })).toBeInTheDocument();

    // Data verification
    expect(screen.getByText('A1001')).toBeInTheDocument();
    expect(screen.getByText('Dell Precision 5570')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('A1002')).toBeInTheDocument();
    expect(screen.getByText('Apple iPhone 15 Pro')).toBeInTheDocument();
  });

  it('should remove a column when clicking on its header', async () => {
    const user = userEvent.setup();
    render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

    // Location is initially visible
    const locationHeader = screen.getByRole('columnheader', { name: /location/i });
    expect(locationHeader).toBeInTheDocument();
    expect(screen.getByText('Headquarters')).toBeInTheDocument();

    // Click on Location header to hide/remove it
    await user.click(locationHeader);

    // Location header and data should no longer be rendered
    expect(screen.queryByRole('columnheader', { name: /location/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Headquarters')).not.toBeInTheDocument();

    // Zustand store should also reflect this change
    expect(useColumnVisibilityStore.getState().visibleColumnIds).not.toContain('location');
  });

  it('should render newly added columns when store visibleColumnIds updates', () => {
    // Add Serial Number and Warranty Expiry to visible columns
    useColumnVisibilityStore
      .getState()
      .setVisibleColumns(['assetId', 'serialNumber', 'warrantyExpiry']);

    render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

    expect(screen.getByRole('columnheader', { name: /serial number/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /warranty end/i })).toBeInTheDocument();
    expect(screen.getByText('SN-987654321')).toBeInTheDocument();
    expect(screen.getByText('SN-123456789')).toBeInTheDocument();
  });

  it('should format warranty end dates according to user preference and display dash for missing', () => {
    const testAssets: Asset[] = [
      {
        ...MOCK_TABLE_ASSETS[0],
        id: 'w-1',
        warrantyExpiry: '2026-10-30',
      },
      {
        ...MOCK_TABLE_ASSETS[1],
        id: 'w-2',
        warrantyExpiry: undefined,
      },
    ];

    const { rerender } = render(<AssetTable assets={testAssets} />);

    // Default format YYYY-MM-DD
    expect(screen.getByText('2026-10-30')).toBeInTheDocument();
    // Missing date displays dash —
    expect(screen.getByText('—')).toBeInTheDocument();

    // Change format in theme store
    act(() => {
      useThemeStore.setState({ dateFormat: 'DD/MM/YYYY' });
    });
    rerender(<AssetTable assets={testAssets} />);
    expect(screen.getByText('30/10/2026')).toBeInTheDocument();
  });

  it('should distinguish upcoming and expired warranty dates with subtle visual indicators', () => {
    // Current date is 2026-10-26 in test env or system
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    // Expired: 10 days ago
    const pastDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10);
    // Upcoming: 5 days from now
    const upcomingDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5);

    const testAssets: Asset[] = [
      {
        ...MOCK_TABLE_ASSETS[0],
        id: 'exp-1',
        warrantyExpiry: toIso(pastDate),
      },
      {
        ...MOCK_TABLE_ASSETS[1],
        id: 'up-1',
        warrantyExpiry: toIso(upcomingDate),
      },
    ];

    render(<AssetTable assets={testAssets} />);

    expect(screen.getByTestId('warranty-status-expired-exp-1')).toBeInTheDocument();
    expect(screen.getByTestId('warranty-status-upcoming-up-1')).toBeInTheDocument();
  });

  it('should display empty message when no columns are visible', () => {
    useColumnVisibilityStore.getState().clearAll();

    render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

    expect(screen.getByText(/no columns currently visible/i)).toBeInTheDocument();
  });

  it('should render loading state when isLoading is true', () => {
    render(<AssetTable assets={[]} isLoading={true} />);
    expect(screen.getByText(/loading assets\.\.\./i)).toBeInTheDocument();
  });

  it('should render error state with retry button', async () => {
    const user = userEvent.setup();
    const handleRetry = vi.fn();
    render(<AssetTable assets={[]} error="Network timeout error" onRetry={handleRetry} />);

    expect(screen.getByText(/failed to load assets/i)).toBeInTheDocument();
    expect(screen.getByText(/network timeout error/i)).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    await user.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  describe('Multi-Row Selection', () => {
    beforeEach(() => {
      useAssetStore.setState({ selectedAssetIds: [] });
    });

    it('should render header checkbox and individual row checkboxes', () => {
      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      expect(screen.getByTestId('asset-table-header-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('asset-row-checkbox-test-1')).toBeInTheDocument();
      expect(screen.getByTestId('asset-row-checkbox-test-2')).toBeInTheDocument();
    });

    it('should select and deselect an individual row when clicking its checkbox', async () => {
      const user = userEvent.setup();
      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      const row1Checkbox = screen.getByTestId('asset-row-checkbox-test-1');
      expect(row1Checkbox).not.toBeChecked();

      // Select row 1
      await user.click(row1Checkbox);
      expect(useAssetStore.getState().selectedAssetIds).toContain('test-1');

      // Deselect row 1
      await user.click(row1Checkbox);
      expect(useAssetStore.getState().selectedAssetIds).not.toContain('test-1');
    });

    it('should select all current page rows when header checkbox is clicked', async () => {
      const user = userEvent.setup();
      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      expect(headerCheckbox).not.toBeChecked();

      // Click header checkbox to select all current page rows
      await user.click(headerCheckbox);

      expect(useAssetStore.getState().selectedAssetIds).toEqual(['test-1', 'test-2']);
      expect(headerCheckbox).toBeChecked();
    });

    it('should deselect all current page rows when clicking header checkbox if all are selected', async () => {
      const user = userEvent.setup();
      useAssetStore.setState({ selectedAssetIds: ['test-1', 'test-2'] });

      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      expect(headerCheckbox).toBeChecked();

      // Click to deselect all
      await user.click(headerCheckbox);

      expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
      expect(headerCheckbox).not.toBeChecked();
    });

    it('should show indeterminate state on header checkbox when some rows are selected', () => {
      useAssetStore.setState({ selectedAssetIds: ['test-1'] });

      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      expect(headerCheckbox).not.toBeChecked();
      expect(headerCheckbox).toHaveProperty('indeterminate', true);
    });

    it('should support controlled selection props when provided by parent', async () => {
      const user = userEvent.setup();
      const handleToggle = vi.fn();
      const handleToggleAll = vi.fn();

      render(
        <AssetTable
          assets={MOCK_TABLE_ASSETS}
          selectedAssetIds={['test-2']}
          onToggleSelect={handleToggle}
          onToggleSelectAllCurrentPage={handleToggleAll}
        />,
      );

      const row2Checkbox = screen.getByTestId('asset-row-checkbox-test-2');
      expect(row2Checkbox).toBeChecked();

      const row1Checkbox = screen.getByTestId('asset-row-checkbox-test-1');
      expect(row1Checkbox).not.toBeChecked();

      await user.click(row1Checkbox);
      expect(handleToggle).toHaveBeenCalledWith('test-1');

      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      await user.click(headerCheckbox);
      expect(handleToggleAll).toHaveBeenCalledTimes(1);
    });

    it('should render Asset ID, Name, and Assigned To as interactive elements to navigate to details', async () => {
      const user = userEvent.setup();
      render(<AssetTable assets={MOCK_TABLE_ASSETS} />);

      const assetIdBtn = screen.getByRole('button', { name: 'A1001' });
      expect(assetIdBtn).toBeInTheDocument();
      expect(assetIdBtn).toHaveClass('font-mono');
      await user.click(assetIdBtn);

      const nameBtn = screen.getByRole('button', { name: 'Dell Precision 5570' });
      expect(nameBtn).toBeInTheDocument();
      await user.click(nameBtn);

      const empBtn = screen.getByRole('button', { name: 'John Doe' });
      expect(empBtn).toBeInTheDocument();
      await user.click(empBtn);
    });
  });
});
