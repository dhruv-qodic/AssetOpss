import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AssetListPage from '@/pages/AssetListPage';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetFilterStore, INITIAL_ASSET_FILTER_STATE } from '@/store/useAssetFilterStore';
import { MOCK_ASSETS } from '@/mocks/seed/assets';
import * as assetExportUtils from '@/utils/assetExport';

vi.mock('@tanstack/react-virtual', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-virtual')>();
  return {
    ...actual,
    useVirtualizer: ({ count }: { count: number }) => ({
      getTotalSize: () => count * 56,
      getVirtualItems: () =>
        Array.from({ length: Math.min(count, 15) }, (_, index) => ({
          index,
          start: index * 56,
          size: 56,
          key: index,
        })),
    }),
  };
});

const renderAssetListPage = (initialEntries?: string[]) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AssetListPage />
    </MemoryRouter>,
  );
};

describe('AssetListPage Component with Multi-Facet Filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({
      assets: [...MOCK_ASSETS],
      isLoading: false,
      error: null,
      viewMode: 'table',
      filters: {
        search: '',
        category: 'All',
        status: 'All',
        location: 'All',
        sortBy: 'recently_added',
        page: 1,
        pageSize: 10,
      },
    });

    useAssetFilterStore.setState({
      ...INITIAL_ASSET_FILTER_STATE,
    });
  });
  afterEach(() => {
    console.log('[T200] afterEach in test file');
  });

  it('should render Asset List page header, search bar, and filter trigger', () => {
    renderAssetListPage();

    expect(screen.getByText('Assets Management')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search keyword...')).toBeInTheDocument();

    const filterButton = screen.getByRole('button', { name: /filter/i });
    expect(filterButton).toBeInTheDocument();

    // Open filter dropdown to verify facet categories
    fireEvent.click(filterButton);
    const filterPanel = screen.getByRole('dialog', { name: /filters/i });
    expect(filterPanel).toBeInTheDocument();
    expect(within(filterPanel).getByText('Category')).toBeInTheDocument();
    expect(within(filterPanel).getByText('Status')).toBeInTheDocument();
    expect(within(filterPanel).getByText('Department')).toBeInTheDocument();
    expect(within(filterPanel).getByText('Cost Range')).toBeInTheDocument();
  });

  it('should filter asset records when typing in search keyword', async () => {
    renderAssetListPage();

    const searchInput = screen.getByPlaceholderText('Search keyword...');

    fireEvent.change(searchInput, {
      target: { value: 'iPhone 15' },
    });

    // Pending indicator appears while search is debouncing/deferred.
    expect(screen.getByTestId('asset-filtering-indicator')).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.queryByText('Dell Laptop')).not.toBeInTheDocument();
        expect(screen.getAllByText(/iPhone 15/i).length).toBeGreaterThan(0);

        expect(screen.queryByTestId('asset-filtering-indicator')).not.toBeInTheDocument();
      },
      { timeout: 2500 },
    );
  });

  it('should filter assets when selecting category checkbox inside filter popup', () => {
    renderAssetListPage();

    const filterButton = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterButton);

    const laptopCheckbox = screen.getByRole('checkbox', {
      name: 'Laptop',
    });

    fireEvent.click(laptopCheckbox);

    expect(useAssetFilterStore.getState().selectedCategories).toContain('Laptop');

    const { allFilteredAssets } = useAssetStore.getState().getFilteredAssets();

    expect(allFilteredAssets.length).toBeGreaterThan(0);

    expect(allFilteredAssets.every((asset) => asset.category === 'Laptop')).toBe(true);
  });

  it('should show empty state when filters yield no matches and allow clearing', async () => {
    renderAssetListPage();

    const searchInput = screen.getByPlaceholderText('Search keyword...');

    fireEvent.change(searchInput, {
      target: {
        value: 'non_existing_random_xyz_asset_query_123',
      },
    });

    await waitFor(
      () => {
        expect(screen.getByText('No assets found')).toBeInTheDocument();
      },
      { timeout: 1500 },
    );

    const clearButton = screen.getByRole('button', {
      name: /clear filters/i,
    });

    expect(clearButton).toBeInTheDocument();

    fireEvent.click(clearButton);

    expect(useAssetFilterStore.getState().searchKeyword).toBe('');

    await waitFor(() => {
      expect(screen.queryByText('No assets found')).not.toBeInTheDocument();
    });
  });

  it('should clear all filters when reset button is clicked in Filter Popup', () => {
    renderAssetListPage();

    const searchInput = screen.getByPlaceholderText('Search keyword...');

    fireEvent.change(searchInput, {
      target: { value: 'Laptop' },
    });

    const filterButton = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterButton);

    const resetButton = screen.getByRole('button', {
      name: 'Reset all filters',
    });

    expect(resetButton).toBeInTheDocument();

    fireEvent.click(resetButton);

    expect(useAssetFilterStore.getState().searchKeyword).toBe('');
  });

  it('should render pending indicator in visualizer mode when filtering is deferred', async () => {
    useAssetStore.setState({
      viewMode: 'virtualized',
    });

    renderAssetListPage();

    const searchInput = screen.getByPlaceholderText('Search keyword...');

    fireEvent.change(searchInput, {
      target: { value: 'MacBook' },
    });

    expect(screen.getByTestId('visualizer-pending-indicator')).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.queryByTestId('visualizer-pending-indicator')).not.toBeInTheDocument();
      },
      { timeout: 2500 },
    );
  });

  it('should switch between Table, Visualizer, and Hierarchy views correctly', () => {
    console.log('[T200] Step 1: before render');
    renderAssetListPage();
    console.log('[T200] Step 2: after render');

    // Default is Table
    expect(screen.getByTitle('Configure Column Visibility')).toBeInTheDocument();
    console.log('[T200] Step 3: checked table view');

    // Switch to Visualizer
    const visualizerTab = screen.getByRole('button', { name: /visualizer/i });
    fireEvent.click(visualizerTab);
    console.log('[T200] Step 4: clicked visualizer tab');
    expect(useAssetStore.getState().viewMode).toBe('virtualized');
    expect(screen.getByText('Visualizer Engine Active')).toBeInTheDocument();
    console.log('[T200] Step 5: checked visualizer');

    // Switch to Hierarchy
    const hierarchyTab = screen.getByRole('button', { name: /hierarchy/i });
    fireEvent.click(hierarchyTab);
    console.log('[T200] Step 6: clicked hierarchy tab');
    expect(useAssetStore.getState().viewMode).toBe('tree');
    expect(screen.getByText('Asset Hierarchy Tree')).toBeInTheDocument();
    console.log('[T200] Step 7: checked hierarchy');
  });

  it('should render warranty summary cards and warranty end column in table', () => {
    renderAssetListPage();

    // Summary cards
    expect(screen.getByTestId('warranty-ending-soon-card')).toBeInTheDocument();
    expect(screen.getByText('Warranty Ending Soon')).toBeInTheDocument();
    expect(screen.getByTestId('warranty-expired-card')).toBeInTheDocument();
    expect(screen.getByText('Warranty Expired')).toBeInTheDocument();

    // Table column
    expect(screen.getByRole('columnheader', { name: /warranty end/i })).toBeInTheDocument();
  });

  it('should apply 30-day warranty filter when clicking Ending Soon card', () => {
    renderAssetListPage();

    const endingSoonCard = screen.getByTestId('warranty-ending-soon-card');
    fireEvent.click(endingSoonCard);

    expect(useAssetFilterStore.getState().warrantyFilter).toBe('30-days');
    expect(screen.getByTestId('active-warranty-filter-badge')).toHaveTextContent(
      'Warranty: 30 Days',
    );
    expect(screen.getByTestId('quick-warranty-filter-select')).toHaveTextContent(
      'Warranty: 30 Days',
    );
  });

  it('should apply expired warranty filter when clicking Expired card', () => {
    renderAssetListPage();

    const expiredCard = screen.getByTestId('warranty-expired-card');
    fireEvent.click(expiredCard);

    expect(useAssetFilterStore.getState().warrantyFilter).toBe('expired');
    expect(screen.getByTestId('active-warranty-filter-badge')).toHaveTextContent(
      'Warranty: Expired',
    );
    expect(screen.getByTestId('quick-warranty-filter-select')).toHaveTextContent(
      'Warranty: Expired',
    );
  });

  it('should allow changing warranty filter via quick Select dropdown', () => {
    renderAssetListPage();

    const warrantyCombobox = screen.getByTestId('quick-warranty-filter-select');
    fireEvent.click(warrantyCombobox);

    const option60 = screen.getByRole('option', { name: /Warranty: 60 Days/i });
    fireEvent.click(option60);

    expect(useAssetFilterStore.getState().warrantyFilter).toBe('60-days');
    expect(screen.getByTestId('active-warranty-filter-badge')).toHaveTextContent(
      'Warranty: 60 Days',
    );
  });

  it('should clear warranty filter from active badge without removing other filters', () => {
    useAssetFilterStore.setState({
      selectedCategories: ['Laptop'],
    });

    renderAssetListPage();

    // Click Ending Soon card to apply 30-day filter
    const endingSoonCard = screen.getByTestId('warranty-ending-soon-card');
    fireEvent.click(endingSoonCard);

    expect(useAssetFilterStore.getState().warrantyFilter).toBe('30-days');
    expect(useAssetFilterStore.getState().selectedCategories).toContain('Laptop');

    // Click clear button on active warranty badge
    const clearButton = screen.getByRole('button', { name: /clear warranty filter/i });
    fireEvent.click(clearButton);

    expect(useAssetFilterStore.getState().warrantyFilter).toBeNull();
    expect(useAssetFilterStore.getState().selectedCategories).toEqual(['Laptop']);
    expect(screen.queryByTestId('active-warranty-filter-badge')).not.toBeInTheDocument();
  });

  describe('Multi-Row Selection on AssetListPage', () => {
    beforeEach(() => {
      useAssetStore.setState({
        viewMode: 'table',
        selectedAssetIds: [],
        filters: {
          search: '',
          category: 'All',
          status: 'All',
          location: 'All',
          sortBy: 'recently_added',
          page: 1,
          pageSize: 5,
        },
      });
    });

    it('should display bulk action bar with immediate count update when rows are selected', () => {
      renderAssetListPage();

      expect(screen.queryByTestId('asset-bulk-action-bar')).not.toBeInTheDocument();

      const firstAsset = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
      expect(screen.getByTestId('selected-assets-count')).toHaveTextContent(/1 asset selected/i);
    });

    it('should remove all selections and hide bulk action bar when clicking Clear Selection', () => {
      renderAssetListPage();

      const firstAsset = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();

      const clearBtn = screen.getByTestId('clear-selection-btn');
      fireEvent.click(clearBtn);

      expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
      expect(screen.queryByTestId('asset-bulk-action-bar')).not.toBeInTheDocument();
    });

    it('should select only current page assets when clicking header checkbox', () => {
      renderAssetListPage();

      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      fireEvent.click(headerCheckbox);

      const state = useAssetStore.getState();
      const { paginatedAssets } = state.getFilteredAssets();

      // Only the 5 assets on page 1 should be selected
      expect(state.selectedAssetIds).toHaveLength(paginatedAssets.length);
      expect(state.selectedAssetIds).toEqual(paginatedAssets.map((a) => a.id));
    });

    it('should not accidentally select assets on next page during pagination', () => {
      renderAssetListPage();

      // Select first asset on page 1
      const firstAssetPage1 = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAssetPage1.id}`);
      fireEvent.click(checkbox);

      expect(useAssetStore.getState().selectedAssetIds).toEqual([firstAssetPage1.id]);

      // Navigate to page 2
      const page2Button = screen.getByRole('button', { name: '2' });
      fireEvent.click(page2Button);

      // On page 2, header checkbox should not be checked
      const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');
      expect(headerCheckbox).not.toBeChecked();

      // Selected assets should still only contain page 1's selected asset
      expect(useAssetStore.getState().selectedAssetIds).toEqual([firstAssetPage1.id]);
    });

    it('should clear selection when navigating away / component unmounts', () => {
      const { unmount } = renderAssetListPage();

      const firstAsset = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(useAssetStore.getState().selectedAssetIds).toEqual([firstAsset.id]);

      // Unmount simulating navigation away from AssetListPage
      unmount();

      expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
    });

    it('should clear selection when switching view mode away to hierarchy', async () => {
      renderAssetListPage();

      const firstAsset = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(useAssetStore.getState().selectedAssetIds).toEqual([firstAsset.id]);

      // Switch to hierarchy view via tab button
      const hierarchyTab = screen.getByRole('button', { name: /hierarchy/i });
      fireEvent.click(hierarchyTab);

      await waitFor(() => {
        expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
        expect(screen.queryByTestId('asset-bulk-action-bar')).not.toBeInTheDocument();
      });
    });

    it('should display bulk action bar in visualizer mode when assets are selected', async () => {
      renderAssetListPage();

      // Switch to visualizer view
      const visualizerTab = screen.getByRole('button', { name: /visualizer/i });
      fireEvent.click(visualizerTab);

      const { allFilteredAssets } = useAssetStore.getState().getFilteredAssets();
      const firstAsset = allFilteredAssets[0];
      const checkbox = await screen.findByTestId(`visualizer-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(useAssetStore.getState().selectedAssetIds).toContain(firstAsset.id);
      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
    });

    it('should allow selection for VIEWER role without restriction', () => {
      renderAssetListPage();

      const firstAsset = useAssetStore.getState().getFilteredAssets().paginatedAssets[0];
      const checkbox = screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`);
      fireEvent.click(checkbox);

      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
      expect(screen.getByTestId('selected-assets-count')).toHaveTextContent(/1 asset selected/i);
    });

    it('should allow ADMIN to change status of multiple selected assets and reflect immediately in table', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];
      const secondAsset = paginated[1];

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));
      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${secondAsset.id}`));

      expect(screen.getByTestId('bulk-change-status-btn')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('bulk-change-status-btn'));
      const retiredOption = screen.getByTestId('bulk-status-option-retired');
      expect(retiredOption).toBeInTheDocument();

      fireEvent.click(retiredOption);

      await waitFor(() => {
        const updatedAssets = useAssetStore.getState().assets;
        expect(updatedAssets.find((a) => a.id === firstAsset.id)?.status).toBe('Retired');
        expect(updatedAssets.find((a) => a.id === secondAsset.id)?.status).toBe('Retired');
      });
    });

    it('should NOT allow VIEWER to see Change Status action in bulk bar', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-viewer',
          name: 'Viewer User',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));

      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
      expect(screen.queryByTestId('bulk-change-status-btn')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bulk-retire-btn')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bulk-delete-btn')).not.toBeInTheDocument();
    });

    it('should NOT allow MANAGER to see Delete action in bulk bar', () => {
      useAuthStore.setState({
        user: {
          id: 'usr-mgr',
          name: 'Manager User',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));

      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
      expect(screen.getByTestId('bulk-change-status-btn')).toBeInTheDocument();
      expect(screen.getByTestId('bulk-retire-btn')).toBeInTheDocument();
      expect(screen.queryByTestId('bulk-delete-btn')).not.toBeInTheDocument();
    });

    it('should allow ADMIN to retire multiple selected assets in bulk and clear selection', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];
      const secondAsset = paginated[1];

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));
      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${secondAsset.id}`));

      const retireBtn = screen.getByTestId('bulk-retire-btn');
      expect(retireBtn).toBeInTheDocument();

      fireEvent.click(retireBtn);

      await waitFor(() => {
        const updatedAssets = useAssetStore.getState().assets;
        expect(updatedAssets.find((a) => a.id === firstAsset.id)?.status).toBe('Retired');
        expect(updatedAssets.find((a) => a.id === secondAsset.id)?.status).toBe('Retired');
        expect(updatedAssets.find((a) => a.id === firstAsset.id)?.assignedTo).toBeNull();
        expect(updatedAssets.find((a) => a.id === secondAsset.id)?.assignedTo).toBeNull();
      });

      // Confirm selection is cleared
      await waitFor(() => {
        expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
      });
    });

    it('should allow ADMIN to delete multiple selected assets in bulk via confirmation dialog and clear selection', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];
      const secondAsset = paginated[1];
      const initialTotal = useAssetStore.getState().assets.length;

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));
      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${secondAsset.id}`));

      const deleteBtn = screen.getByTestId('bulk-delete-btn');
      expect(deleteBtn).toBeInTheDocument();

      fireEvent.click(deleteBtn);

      // Verify confirmation dialog opens with correct count
      expect(screen.getByTestId('bulk-delete-dialog')).toBeInTheDocument();
      expect(screen.getByTestId('bulk-delete-asset-count')).toHaveTextContent('2 assets selected');

      // Click confirm button
      fireEvent.click(screen.getByTestId('bulk-delete-confirm-btn'));

      await waitFor(() => {
        const updatedAssets = useAssetStore.getState().assets;
        expect(updatedAssets.length).toBe(initialTotal - 2);
        expect(updatedAssets.find((a) => a.id === firstAsset.id)).toBeUndefined();
        expect(updatedAssets.find((a) => a.id === secondAsset.id)).toBeUndefined();
      });

      // Confirm selection is cleared
      await waitFor(() => {
        expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
      });
    });

    it('should cancel bulk deletion and keep assets unchanged when dialog is cancelled', async () => {
      useAuthStore.setState({
        user: {
          id: 'usr-admin',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const firstAsset = paginated[0];
      const initialTotal = useAssetStore.getState().assets.length;

      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${firstAsset.id}`));

      const deleteBtn = screen.getByTestId('bulk-delete-btn');
      expect(deleteBtn).toBeInTheDocument();

      fireEvent.click(deleteBtn);
      expect(screen.getByTestId('bulk-delete-dialog')).toBeInTheDocument();

      // Cancel deletion
      fireEvent.click(screen.getByTestId('bulk-delete-cancel-btn'));

      await waitFor(() => {
        expect(screen.queryByTestId('bulk-delete-dialog')).not.toBeInTheDocument();
      });

      // Assets remain unchanged
      expect(useAssetStore.getState().assets.length).toBe(initialTotal);
      expect(useAssetStore.getState().selectedAssetIds).toEqual([firstAsset.id]);
    });
  });

  describe('Header Asset Export with Row Selection', () => {
    it('should export all filtered assets when no assets are selected in table', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: MOCK_ASSETS.length,
        filename: 'AssetOps_Assets.xlsx',
      });

      renderAssetListPage();

      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exported = exportSpy.mock.calls[0][0];
      expect(exported.length).toBe(MOCK_ASSETS.length);
    });

    it('should export only selected assets when rows are selected, without bulk action bar export button and preserving selection', () => {
      const exportSpy = vi.spyOn(assetExportUtils, 'exportAssetsToExcel').mockReturnValue({
        success: true,
        count: 2,
        filename: 'AssetOps_Assets.xlsx',
      });

      renderAssetListPage();

      const paginated = useAssetStore.getState().getFilteredAssets().paginatedAssets;
      const asset1 = paginated[0];
      const asset2 = paginated[1];

      // Select two assets in table
      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${asset1.id}`));
      fireEvent.click(screen.getByTestId(`asset-row-checkbox-${asset2.id}`));

      // Bulk action bar should be visible but without Export Selected button
      expect(screen.getByTestId('asset-bulk-action-bar')).toBeInTheDocument();
      expect(screen.queryByTestId('bulk-export-btn')).not.toBeInTheDocument();

      // Click the page header export button
      const exportBtn = screen.getByRole('button', { name: /Export/i });
      fireEvent.click(exportBtn);

      expect(exportSpy).toHaveBeenCalledTimes(1);
      const exported = exportSpy.mock.calls[0][0];
      expect(exported.length).toBe(2);
      expect(exported.map((a: { id: string }) => a.id)).toEqual([asset1.id, asset2.id]);

      // Selection must remain intact after export
      expect(useAssetStore.getState().selectedAssetIds).toEqual([asset1.id, asset2.id]);
    });
  });

  describe('URL Query String Parsing and Hydration on Initial Mount', () => {
    it('should hydrate store filters from incoming URL parameters and retain query string', async () => {
      renderAssetListPage(['/assets?status=In+Stock&category=Hardware']);

      await waitFor(() => {
        const filterState = useAssetFilterStore.getState();
        expect(filterState.selectedStatuses).toEqual(['In Stock']);
        expect(filterState.selectedCategories).toEqual(['Hardware']);
      });
    });

    it('should hydrate search keyword from URL search param on mount and filter assets', async () => {
      renderAssetListPage(['/assets?search=iPhone%2015']);

      await waitFor(() => {
        expect(useAssetFilterStore.getState().searchKeyword).toBe('iPhone 15');
        expect(screen.queryByText('Dell Laptop')).not.toBeInTheDocument();
        expect(screen.getAllByText(/iPhone 15/i).length).toBeGreaterThan(0);
      });
    });

    it('should keep default empty filter state when mounting without query parameters', () => {
      renderAssetListPage(['/assets']);

      const filterState = useAssetFilterStore.getState();
      expect(filterState.searchKeyword).toBe('');
      expect(filterState.selectedCategories).toEqual([]);
      expect(filterState.selectedStatuses).toEqual([]);
      expect(filterState.costRange).toEqual({ min: null, max: null });
      expect(filterState.warrantyFilter).toBeNull();
    });

    it('should navigate to Active Allocations page when clicking the View All Active Assets button in Active Allocations card', async () => {
      render(
        <MemoryRouter initialEntries={['/assets']}>
          <Routes>
            <Route path="/assets" element={<AssetListPage />} />
            <Route
              path="/allocations/active"
              element={
                <div data-testid="active-allocations-page-target">
                  Active Allocations Page Content
                </div>
              }
            />
          </Routes>
        </MemoryRouter>,
      );

      const viewAllActiveButton = screen.getByRole('button', { name: /view all active assets/i });
      expect(viewAllActiveButton).toBeInTheDocument();

      fireEvent.click(viewAllActiveButton);

      await waitFor(() => {
        expect(screen.getByTestId('active-allocations-page-target')).toBeInTheDocument();
      });
    });
  });
});
