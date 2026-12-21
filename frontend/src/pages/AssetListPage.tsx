import { useDeferredValue, useEffect, useRef, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/hooks/useDebounce';
import { useAssetStore } from '@/store/useAssetStore';
import { useAssetFilterStore } from '@/store/useAssetFilterStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';
import AssetHeader from '@/components/assets/AssetHeader';
import AssetToolbar from '@/components/assets/AssetToolbar';
import AssetTable from '@/components/assets/AssetTable';
import AssetBulkActionBar from '@/components/assets/AssetBulkActionBar';
import AssetVisualizer from '@/components/assets/AssetVisualizer';
import AssetHierarchyView from '@/components/assets/AssetHierarchyView';
import { Pagination } from '@/components/common/Pagination';
import AssetQrModal from '@/components/assets/AssetQrModal';
import DeleteAssetModal from '@/components/assets/DeleteAssetModal';
import ImportAssetsModal from '@/components/assets/ImportAssetsModal';
import AssetKpiCards from '@/components/assets/AssetKpiCards';
import WarrantySummaryCards from '@/components/assets/WarrantySummaryCards';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  filtersToSearchParams,
  parseSearchParamsToFilters,
  hasAssetFilterParams,
} from '@/utils/assetFilterUrl';
import { ASSET_LIST_PAGE_CONSTANTS } from '@/pages/constants/AssetListPage.constants';

/**
 * @description: Asset list page component to display assets in a table, visualizer, or hierarchy format
 * @returns {JSX.Element} The rendered asset list page component
 */
export function AssetListPage() {
  const { t: translateAssets } = useTranslation(ASSET_LIST_PAGE_CONSTANTS.I18N_NAMESPACE);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isTransitionPending, startTransition] = useTransition();
  const { optimisticAssets, isPending: isOptimisticPending } = useOptimisticAssets();
  const filters = useAssetStore((state) => state.filters);
  const getFilteredAssets = useAssetStore((state) => state.getFilteredAssets);
  const isLoading = useAssetStore((state) => state.isLoading);
  const error = useAssetStore((state) => state.error);
  const fetchAssets = useAssetStore((state) => state.fetchAssets);
  const reloadAssets = useAssetStore((state) => state.reloadAssets);
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);
  const resetAssetStoreFilters = useAssetStore((state) => state.resetFilters);
  const openAddModal = useAssetStore((state) => state.openAddModal);
  const setPage = useAssetStore((state) => state.setPage);
  const viewMode = useAssetStore((state) => state.viewMode);
  const selectedAssetIds = useAssetStore((state) => state.selectedAssetIds);
  const clearSelectedAssets = useAssetStore((state) => state.clearSelectedAssets);

  // Subscribe to multi-facet filter store
  const searchKeyword = useAssetFilterStore((state) => state.searchKeyword);
  const selectedCategories = useAssetFilterStore((state) => state.selectedCategories);
  const selectedStatuses = useAssetFilterStore((state) => state.selectedStatuses);
  const selectedDepartments = useAssetFilterStore((state) => state.selectedDepartments);
  const costRange = useAssetFilterStore((state) => state.costRange);
  const warrantyFilter = useAssetFilterStore((state) => state.warrantyFilter);
  const setWarrantyFilter = useAssetFilterStore((state) => state.setWarrantyFilter);
  const setFilters = useAssetFilterStore((state) => state.setFilters);
  const resetFilterStore = useAssetFilterStore((state) => state.resetFilters);

  const isMountedRef = useRef(false);

  // Debounce search typing to reduce unnecessary recomputations
  const debouncedSearchKeyword = useDebounce(
    searchKeyword,
    ASSET_LIST_PAGE_CONSTANTS.DEBOUNCE_DELAY,
  );

  // Defer the filtered calculation to keep input responsive during heavy visualizer/table recalculations
  const deferredSearchKeyword = useDeferredValue(debouncedSearchKeyword);

  // Pending indicator when deferred value is lagging behind input value or transitioning
  const isFilteringPending =
    searchKeyword !== deferredSearchKeyword || isTransitionPending || isOptimisticPending;

  /**
   * @description: Resets both the UI facet filter store and the core asset store filters
   * @returns {void}
   */
  const handleClearFilters = () => {
    startTransition(() => {
      resetFilterStore();
      resetAssetStoreFilters();
    });
  };

  /**
   * @description: Handles page changes wrapped in React transition
   * @param {number} newPage - New target page
   * @returns {void}
   */
  const handlePageChange = (newPage: number) => {
    startTransition(() => {
      setPage(newPage);
    });
  };

  /**
   * @description: Clears multi-row selection on unmount (e.g. leaving the Assets page)
   */
  useEffect(() => {
    return () => {
      clearSelectedAssets();
    };
  }, [clearSelectedAssets]);

  /**
   * @description: Ensures multi-row selection is cleared when switching away from table or visualizer view mode
   */
  useEffect(() => {
    if (
      viewMode !== ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.TABLE &&
      viewMode !== ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.VIRTUALIZED
    ) {
      clearSelectedAssets();
    }
  }, [viewMode, clearSelectedAssets]);

  /**
   * @description: Hydrate store filters from URL search params on initial mount if query parameters exist
   */
  useEffect(() => {
    if (hasAssetFilterParams(searchParams)) {
      const parsedFilters = parseSearchParamsToFilters(searchParams);
      setFilters(parsedFilters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * @description: Fetch assets from backend API when authenticated as Admin or Manager
   */
  useEffect(() => {
    if (accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER')) {
      void fetchAssets();
    }
  }, [accessToken, userRole, fetchAssets]);

  /**
   * @description: Update search params when filters change
   */
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }

    const filterValues = {
      searchKeyword,
      selectedCategories,
      selectedStatuses,
      selectedDepartments,
      costRange,
      warrantyFilter,
    };

    const nextParams = filtersToSearchParams(filterValues);

    if (searchParams.toString() === nextParams.toString()) {
      return;
    }

    setSearchParams(nextParams, {
      replace: true,
      preventScrollReset: true,
    });
  }, [
    searchKeyword,
    selectedCategories,
    selectedStatuses,
    selectedDepartments,
    costRange,
    warrantyFilter,
    searchParams,
    setSearchParams,
  ]);

  /**
   * @description: Retrieves filtered assets matching active search keywords and applied facet filters
   * @returns {object} Filtered and paginated asset records with pagination metadata
   */
  const { allFilteredAssets, paginatedAssets, totalFiltered, totalPages, startIndex, endIndex } =
    getFilteredAssets({
      searchKeyword: deferredSearchKeyword,
      overrideAssets: optimisticAssets,
    });

  const showPagination =
    viewMode === ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.TABLE &&
    !isLoading &&
    !error &&
    totalFiltered > 0;

  const selectedAssets = optimisticAssets.filter((asset) => selectedAssetIds.includes(asset.id));

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-5 max-w-[1400px] mx-auto w-full">
      {/* 1. Page Header with Title and Action Buttons */}
      <AssetHeader filteredAssets={allFilteredAssets} selectedAssets={selectedAssets} />

      {/* 2. Main Content: KPIs, Data Toolbar, Table / Visualizer / Hierarchy, and Pagination */}
      <div className="w-full space-y-4">
        <WarrantySummaryCards
          assets={optimisticAssets}
          activeFilter={warrantyFilter}
          onViewEndingSoon={() => {
            startTransition(() => {
              setWarrantyFilter(ASSET_LIST_PAGE_CONSTANTS.WARRANTY_FILTERS.ENDING_SOON);
              setPage(ASSET_LIST_PAGE_CONSTANTS.PAGINATION.DEFAULT_PAGE);
            });
          }}
          onViewExpired={() => {
            startTransition(() => {
              setWarrantyFilter(ASSET_LIST_PAGE_CONSTANTS.WARRANTY_FILTERS.EXPIRED);
              setPage(ASSET_LIST_PAGE_CONSTANTS.PAGINATION.DEFAULT_PAGE);
            });
          }}
        />

        <AssetKpiCards
          assets={optimisticAssets}
          onViewActiveAllocations={() => {
            startTransition(() => {
              void navigate(ASSET_LIST_PAGE_CONSTANTS.ROUTES.ACTIVE_ALLOCATIONS);
            });
          }}
        />

        <AssetToolbar totalCount={totalFiltered} isPending={isFilteringPending} />

        {/* 3. Bulk Action Bar (Displayed when 1 or more assets are selected in Table or Visualizer View) */}
        {(viewMode === ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.TABLE ||
          viewMode === ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.VIRTUALIZED) &&
          selectedAssetIds.length > 0 && (
            <AssetBulkActionBar
              selectedCount={selectedAssetIds.length}
              onClearSelection={clearSelectedAssets}
              selectedAssets={selectedAssets}
            />
          )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          {viewMode === ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.TREE ? (
            <AssetHierarchyView
              assets={allFilteredAssets}
              isLoading={isLoading}
              isPending={isFilteringPending}
              error={error}
              onRetry={() => void reloadAssets()}
              onClearFilters={handleClearFilters}
              onAddAsset={openAddModal}
            />
          ) : viewMode === ASSET_LIST_PAGE_CONSTANTS.VIEW_MODES.VIRTUALIZED ? (
            <AssetVisualizer
              assets={allFilteredAssets}
              isLoading={isLoading}
              isPending={isFilteringPending}
              error={error}
              onRetry={() => void reloadAssets()}
              onClearFilters={handleClearFilters}
              onAddAsset={openAddModal}
            />
          ) : (
            <AssetTable
              assets={paginatedAssets}
              isLoading={isLoading}
              isPending={isFilteringPending}
              error={error}
              onRetry={() => void reloadAssets()}
              onClearFilters={handleClearFilters}
              onAddAsset={openAddModal}
            />
          )}

          {/* Pagination Footer (Only displayed in Paginated Table Mode) */}
          {showPagination && (
            <Pagination
              totalFiltered={totalFiltered}
              startIndex={startIndex}
              endIndex={endIndex}
              totalPages={totalPages}
              currentPage={filters.page}
              onPageChange={handlePageChange}
              isPending={isFilteringPending}
              entityLabel={translateAssets(ASSET_LIST_PAGE_CONSTANTS.PAGINATION.ENTITY_LABEL_KEY, {
                defaultValue: ASSET_LIST_PAGE_CONSTANTS.PAGINATION.DEFAULT_ENTITY_LABEL,
              })}
            />
          )}
        </div>
      </div>

      {/* Modals & Dialogs */}
      <AssetQrModal />
      <DeleteAssetModal />
      <ImportAssetsModal />
    </div>
  );
}

export default AssetListPage;
