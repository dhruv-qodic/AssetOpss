import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AssetHeader } from '@/components/assets/AssetHeader';
import { useAssetStore } from '@/store/useAssetStore';
import { useAssetFilterStore, INITIAL_ASSET_FILTER_STATE } from '@/store/useAssetFilterStore';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';
import * as assetExportUtils from '@/utils/assetExport';
import type { Asset } from '@/types/asset';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('AssetHeader Component', () => {
  const testAssets: Asset[] = [
    {
      id: 'ast_1',
      assetId: 'A1001',
      name: 'MacBook Pro 16"',
      model: 'M2 Max',
      category: 'Laptop',
      status: 'Allocated',
      location: 'San Francisco',
      assignedTo: {
        id: 'emp_1',
        name: 'Alice Johnson',
        email: 'alice@company.com',
        department: 'Engineering',
      },
      serialNumber: 'SN-MBP-001',
      purchaseDate: '2023-01-15',
      purchaseCost: 3200,
      warrantyExpiry: '2026-01-15',
      notes: 'Lead engineer laptop',
      createdAt: '2023-01-15T00:00:00Z',
      updatedAt: '2023-01-15T00:00:00Z',
    },
    {
      id: 'ast_2',
      assetId: 'A1002',
      name: 'Dell Monitor 27"',
      model: 'UltraSharp U2723QE',
      category: 'Monitor',
      status: 'Available',
      location: 'New York',
      assignedTo: null,
      serialNumber: 'SN-DEL-002',
      purchaseDate: '2023-06-10',
      purchaseCost: 650,
      warrantyExpiry: '2026-06-10',
      notes: 'Stock monitor',
      createdAt: '2023-06-10T00:00:00Z',
      updatedAt: '2023-06-10T00:00:00Z',
    },
    {
      id: 'ast_3',
      assetId: 'A1003',
      name: 'iPhone 15 Pro',
      model: 'Pro Max',
      category: 'Mobile',
      status: 'Maintenance',
      location: 'London',
      assignedTo: {
        id: 'emp_2',
        name: 'Bob Smith',
        email: 'bob@company.com',
        department: 'Marketing',
      },
      serialNumber: 'SN-IPH-003',
      purchaseDate: '2023-11-20',
      purchaseCost: 1199,
      warrantyExpiry: '2025-11-20',
      notes: 'Screen repair underway',
      createdAt: '2023-11-20T00:00:00Z',
      updatedAt: '2023-11-20T00:00:00Z',
    },
    {
      id: 'ast_4',
      assetId: 'A1004',
      name: 'ThinkPad T14',
      model: 'Gen 4',
      category: 'Laptop',
      status: 'Retired',
      location: 'San Francisco',
      assignedTo: null,
      serialNumber: 'SN-THK-004',
      purchaseDate: '2021-03-05',
      purchaseCost: 1400,
      warrantyExpiry: '2024-03-05',
      notes: 'Decommissioned device',
      createdAt: '2021-03-05T00:00:00Z',
      updatedAt: '2021-03-05T00:00:00Z',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    useAssetFilterStore.setState({
      ...INITIAL_ASSET_FILTER_STATE,
    });
    useAssetStore.setState({
      assets: testAssets,
      filters: {
        search: '',
        category: 'All',
        status: 'All',
        location: 'All',
        sortBy: 'recently_added',
        page: 1,
        pageSize: 2, // Pagination is deliberately small to verify all matching records are exported
      },
      isAddModalOpen: false,
      isImportModalOpen: false,
      selectedAssetIds: [],
    });
    // Set default user role as admin with CREATE_ASSET permission
    useAuthStore.setState({
      user: {
        id: 'usr-1',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render page title and subtitle', () => {
    render(<AssetHeader />);

    expect(screen.getByRole('heading', { name: 'Assets Management' })).toBeInTheDocument();
    expect(screen.getByText("Manage your company's assets with ease")).toBeInTheDocument();
  });

  it('should render search bar and update searchKeyword in filter store on typing', () => {
    render(<AssetHeader />);

    const searchInput = screen.getByPlaceholderText('Search keyword...');
    expect(searchInput).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'MacBook' } });
    expect(useAssetFilterStore.getState().searchKeyword).toBe('MacBook');
    expect(useAssetStore.getState().filters.page).toBe(1);
  });

  it('should show clear button when searchKeyword is present and clear it on click', () => {
    useAssetFilterStore.setState({ searchKeyword: 'Dell' });
    render(<AssetHeader />);

    const clearButton = screen.getByRole('button', { name: 'Clear search' });
    expect(clearButton).toBeInTheDocument();

    fireEvent.click(clearButton);
    expect(useAssetFilterStore.getState().searchKeyword).toBe('');
    expect(useAssetStore.getState().filters.page).toBe(1);
  });

  it('should open Add Asset modal when Add Asset button is clicked', () => {
    render(<AssetHeader />);

    const addBtn = screen.getByRole('button', { name: /Add Asset/i });
    fireEvent.click(addBtn);

    expect(useAssetStore.getState().isAddModalOpen).toBe(true);
  });

  it('should open Import modal when Import button is clicked', () => {
    render(<AssetHeader />);

    const importBtn = screen.getByRole('button', { name: /Import/i });
    fireEvent.click(importBtn);

    expect(useAssetStore.getState().isImportModalOpen).toBe(true);
  });

  describe('Role-based Export and Action Permissions', () => {
    it('should allow ADMIN to see and use Export, Add Asset, and Import', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
      });

      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 4,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      render(<AssetHeader />);

      expect(screen.getByRole('button', { name: /Add Asset/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Import/i })).toBeInTheDocument();
      const exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toBeInTheDocument();

      fireEvent.click(exportBtn);
      expect(exportSpy).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 4 assets.');
    });

    it('should allow MANAGER to see and use Export, Add Asset, and Import', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
      });

      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 4,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      render(<AssetHeader />);

      expect(screen.getByRole('button', { name: /Add Asset/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Import/i })).toBeInTheDocument();
      const exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toBeInTheDocument();

      fireEvent.click(exportBtn);
      expect(exportSpy).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 4 assets.');
    });

    it('should allow VIEWER to access Export, but NOT access Import or Add Asset', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
      });

      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 4,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      render(<AssetHeader />);

      expect(screen.queryByRole('button', { name: /Add Asset/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Import/i })).not.toBeInTheDocument();
      const exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toBeInTheDocument();

      fireEvent.click(exportBtn);
      expect(exportSpy).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 4 assets.');
    });

    it('should ensure Export visibility is independent of create/edit/delete permissions', () => {
      // Role with VIEW_ASSETS but lacking CREATE_ASSET, EDIT_ASSET, and DELETE_ASSET
      useAuthStore.setState({
        user: {
          id: 'usr-viewer-only',
          name: 'View Only User',
          email: 'viewonly@assetops.com',
          role: 'VIEWER',
        },
      });

      render(<AssetHeader />);

      expect(screen.queryByRole('button', { name: /Add Asset/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Import/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Export/i })).toBeInTheDocument();
    });

    it('should hide Export button when user lacks VIEW_ASSETS permission', () => {
      useAuthStore.setState({
        user: undefined,
      });

      render(<AssetHeader />);

      expect(screen.queryByRole('button', { name: /Export/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Add Asset/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Import/i })).not.toBeInTheDocument();
    });
  });

  describe('Excel Export Functionality', () => {
    it('should export all assets when no filters are applied regardless of pagination page size', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 4,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(4);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 4 assets.');
    });

    it('should respect search keyword filter and export only matching records with accurate row count', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({ searchKeyword: 'MacBook' });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(1);
      expect(exportedAssets[0].assetId).toBe('A1001');
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should respect category filter and export only matching records with accurate row count', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 2,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({ selectedCategories: ['Laptop'] });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(2);
      expect(exportedAssets.map((a: Asset) => a.assetId)).toEqual(['A1001', 'A1004']);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 2 assets.');
    });

    it('should respect status filter and export only matching records with accurate row count', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({ selectedStatuses: ['Available'] });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(1);
      expect(exportedAssets[0].assetId).toBe('A1002');
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should respect department filter and export only matching records with accurate row count', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({ selectedDepartments: ['Engineering'] });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(1);
      expect(exportedAssets[0].assetId).toBe('A1001');
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should respect cost range filter and export only matching records with accurate row count', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 2,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({ costRange: { min: 1000, max: 2000 } });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(2);
      expect(exportedAssets.map((a: Asset) => a.assetId)).toEqual(['A1003', 'A1004']);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 2 assets.');
    });

    it('should respect multiple combined filters working together correctly', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetFilterStore.setState({
        selectedCategories: ['Laptop'],
        selectedStatuses: ['Allocated'],
        selectedDepartments: ['Engineering'],
        costRange: { min: 2000, max: 4000 },
        searchKeyword: 'MacBook',
      });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(1);
      expect(exportedAssets[0].assetId).toBe('A1001');
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should use pre-filtered assets when filteredAssets prop is passed', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      const explicitAssets = [testAssets[1]]; // Dell Monitor

      render(<AssetHeader filteredAssets={explicitAssets} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledWith(explicitAssets);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should display informational Sonner toast and not trigger download when no assets match filters', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel');

      useAssetFilterStore.setState({ searchKeyword: 'NonExistentAssetQueryXYZ' });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).not.toHaveBeenCalled();
      expect(toast.info).toHaveBeenCalledWith(
        'No assets to export. Clear or adjust your filters and try again.',
      );
      expect(toast.success).not.toHaveBeenCalled();
    });

    it('should display informational toast and not download when filteredAssets prop is empty array', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel');

      render(<AssetHeader filteredAssets={[]} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).not.toHaveBeenCalled();
      expect(toast.info).toHaveBeenCalledWith(
        'No assets to export. Clear or adjust your filters and try again.',
      );
      expect(toast.success).not.toHaveBeenCalled();
    });

    it('should gracefully handle export errors without displaying success notification', () => {
      vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockImplementation(() => {
        throw new Error('Disk write permission denied');
      });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(toast.error).toHaveBeenCalledWith('Disk write permission denied');
      expect(toast.success).not.toHaveBeenCalled();
      expect(screen.getByRole('heading', { name: 'Assets Management' })).toBeInTheDocument();
    });

    it('should not display success notification if export fails without throwing', () => {
      vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: false,
        count: 0,
        filename: '',
      });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(toast.success).not.toHaveBeenCalled();
    });

    it('should prevent duplicate concurrent exports while an export is in progress', () => {
      render(<AssetHeader />);
      const exportBtn = screen.getByRole('button', { name: /Export/i });

      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockImplementation(() => {
        // Attempt concurrent re-entrant click while export is actively executing
        fireEvent.click(exportBtn);
        return {
          success: true,
          count: 4,
          filename: 'AssetOps_Assets_2026-10-26.xlsx',
        };
      });

      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  describe('Selected Assets Export Functionality', () => {
    it('should export only selected assets when selectedAssets prop is passed', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 2,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      const selected = [testAssets[0], testAssets[2]]; // MacBook Pro and iPhone

      render(<AssetHeader selectedAssets={selected} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledWith(selected);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 2 assets.');
    });

    it('should export only selected assets when selected in store and selectedAssets prop is not passed', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetStore.setState({ selectedAssetIds: ['ast_2'] });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exportedAssets = exportSpy.mock.calls[0][0];
      expect(exportedAssets.length).toBe(1);
      expect(exportedAssets[0].id).toBe('ast_2');
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should preserve selected assets in store and not clear them after export', () => {
      vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 2,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetStore.setState({ selectedAssetIds: ['ast_1', 'ast_3'] });

      render(<AssetHeader />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(useAssetStore.getState().selectedAssetIds).toEqual(['ast_1', 'ast_3']);
    });

    it('should export all filtered assets when no assets are selected', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 4,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      useAssetStore.setState({ selectedAssetIds: [] });

      render(<AssetHeader selectedAssets={[]} filteredAssets={testAssets} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledWith(testAssets);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 4 assets.');
    });

    it('should allow VIEWER users to export selected assets', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
      });

      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 1,
        filename: 'AssetOps_Assets_2026-10-26.xlsx',
      });

      const selected = [testAssets[1]];

      render(<AssetHeader selectedAssets={selected} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toBeInTheDocument();

      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledWith(selected);
      expect(toast.success).toHaveBeenCalledWith('Successfully exported 1 asset.');
    });

    it('should update button title to reflect number of selected assets', () => {
      const { rerender } = render(<AssetHeader selectedAssets={[]} />);

      let exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toHaveAttribute('title', 'Export filtered assets to Excel');

      rerender(<AssetHeader selectedAssets={[testAssets[0], testAssets[1]]} />);

      exportBtn = screen.getByRole('button', { name: /Export/i });
      expect(exportBtn).toHaveAttribute('title', 'Export 2 selected assets to Excel');
    });

    it('should gracefully handle export errors when exporting selected assets without clearing selection', () => {
      vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockImplementation(() => {
        throw new Error('Export service error');
      });

      useAssetStore.setState({ selectedAssetIds: ['ast_1'] });

      render(<AssetHeader selectedAssets={[testAssets[0]]} />);

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(toast.error).toHaveBeenCalledWith('Export service error');
      expect(toast.success).not.toHaveBeenCalled();
      expect(useAssetStore.getState().selectedAssetIds).toEqual(['ast_1']);
    });
  });
});
