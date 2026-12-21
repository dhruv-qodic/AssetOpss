import React, { useState } from 'react';
import { Plus, ArrowUpToLine, Layers2, Search, X, Download, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/common/PageHeader';
import { useAssetStore } from '@/store/useAssetStore';
import { useAssetFilterStore } from '@/store/useAssetFilterStore';
import { usePermission } from '@/hooks/usePermission';
import { validateSessionForAction } from '@/utils/session';
import { toast } from 'sonner';
import { exportAssetsToExcel } from '@/utils/assetExport';
import { exportAssetsApi } from '@/services/assetService';
import { getAccessToken } from '@/services/apiClient';
import type { Asset } from '@/types/asset';
import {
  ASSET_HEADER_TITLES,
  ASSET_HEADER_PLACEHOLDERS,
  ASSET_HEADER_ARIA,
  ASSET_HEADER_BUTTONS,
  ASSET_HEADER_MESSAGES,
  ASSET_HEADER_PERMISSIONS,
} from '@/components/assets/constants/AssetHeader.constants';

/**
 * Props for AssetHeader component
 * @property {Asset[]} [filteredAssets] - Optional pre-filtered assets to export
 * @property {Asset[]} [selectedAssets] - Optional pre-filtered selected assets to export
 */
export interface AssetHeaderProps {
  filteredAssets?: Asset[];
  selectedAssets?: Asset[];
}

/**
 * @description: Page header component for assets management with search input, import action, export action, and add asset trigger
 * @param {AssetHeaderProps} props - Component properties containing filteredAssets and selectedAssets overrides
 * @returns {JSX.Element} Asset header component JSX
 */
export const AssetHeader: React.FC<AssetHeaderProps> = ({ filteredAssets, selectedAssets }) => {
  const { t: translateAssets } = useTranslation('asset');
  const [isExporting, setIsExporting] = useState(false);
  const isExportingRef = React.useRef(false);
  const openAddModal = useAssetStore((state) => state.openAddModal);
  const openImportModal = useAssetStore((state) => state.openImportModal);
  const setPage = useAssetStore((state) => state.setPage);

  const selectedAssetIds = useAssetStore((state) => state.selectedAssetIds);
  const storeAssets = useAssetStore((state) => state.assets);

  const searchKeyword = useAssetFilterStore((state) => state.searchKeyword);
  const setSearchKeyword = useAssetFilterStore((state) => state.setSearchKeyword);

  const { hasPermission } = usePermission();
  const canCreate = hasPermission(ASSET_HEADER_PERMISSIONS.CREATE_ASSET);
  const canExport = hasPermission(ASSET_HEADER_PERMISSIONS.VIEW_ASSETS);

  const effectiveSelectedAssets = React.useMemo(() => {
    if (selectedAssets !== undefined) {
      return selectedAssets;
    }
    if (selectedAssetIds.length > 0) {
      const pool = storeAssets.length > 0 ? storeAssets : (filteredAssets ?? []);
      return pool.filter((asset) => selectedAssetIds.includes(asset.id));
    }
    return [];
  }, [selectedAssets, selectedAssetIds, storeAssets, filteredAssets]);

  const selectedCount = effectiveSelectedAssets.length;

  /**
   * @description: Handle search input change and reset pagination to page 1
   * @param {React.ChangeEvent<HTMLInputElement>} e - Change event from search text input
   * @returns {void}
   */
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchKeyword(e.target.value);
    setPage(1);
  };

  /**
   * @description: Clear the active search keyword and reset page to 1
   * @returns {void}
   */
  const handleClearSearch = () => {
    setSearchKeyword('');
    setPage(1);
  };

  /**
   * @description: Export assets to Excel (exports selected assets if any are selected, otherwise exports all filtered assets)
   * @returns {void}
   */
  const handleExport = async () => {
    if (!canExport) return;
    if (isExportingRef.current) return;

    if (!validateSessionForAction('export_assets')) {
      return;
    }

    isExportingRef.current = true;
    setIsExporting(true);
    try {
      const hasSelection = effectiveSelectedAssets.length > 0;
      let recordsToExport: Asset[];

      if (getAccessToken()) {
        if (hasSelection) {
          recordsToExport = await exportAssetsApi({
            ids: effectiveSelectedAssets.map((a) => a.id).join(','),
          });
        } else {
          const filterState = useAssetFilterStore.getState();
          recordsToExport = await exportAssetsApi({
            search: filterState.searchKeyword.trim() || undefined,
            status:
              filterState.selectedStatuses.length === 1
                ? filterState.selectedStatuses[0]
                : undefined,
            category:
              filterState.selectedCategories.length === 1
                ? filterState.selectedCategories[0]
                : undefined,
            warrantyFilter:
              filterState.warrantyFilter === 'expired'
                ? 'expired'
                : filterState.warrantyFilter
                  ? 'expiring_soon'
                  : undefined,
          });
        }
      } else {
        recordsToExport = hasSelection
          ? effectiveSelectedAssets
          : filteredAssets !== undefined
            ? filteredAssets
            : useAssetStore.getState().getFilteredAssets({
                searchKeyword: useAssetFilterStore.getState().searchKeyword,
              }).allFilteredAssets;
      }

      if (recordsToExport.length === 0) {
        toast.info(ASSET_HEADER_MESSAGES.NO_ASSETS_TO_EXPORT);
        return;
      }

      const result = exportAssetsToExcel(recordsToExport);

      if (result.success) {
        toast.success(ASSET_HEADER_MESSAGES.EXPORT_SUCCESS(result.count, result.filename));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : ASSET_HEADER_MESSAGES.EXPORT_FAILED;
      toast.error(msg);
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
    }
  };

  return (
    <PageHeader
      title={translateAssets('title', { defaultValue: ASSET_HEADER_TITLES.PAGE_TITLE })}
      subtitle={translateAssets('subtitle', { defaultValue: ASSET_HEADER_TITLES.PAGE_SUBTITLE })}
      icon={Layers2}
      className="sm:flex-col sm:items-stretch lg:flex-row lg:items-center"
      actionsClassName="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto"
    >
      {/* Asset Search Bar (as marked in reference) */}
      <div className="relative w-full sm:flex-1 sm:min-w-52 lg:flex-initial lg:w-80">
        <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <Input
          type="text"
          value={searchKeyword}
          onChange={handleSearchChange}
          placeholder={translateAssets('searchPlaceholder', {
            defaultValue: ASSET_HEADER_PLACEHOLDERS.SEARCH_KEYWORD,
          })}
          aria-label={ASSET_HEADER_ARIA.SEARCH_ASSETS}
          className="h-9.5 pl-9 pr-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 rounded-lg shadow-2xs focus-visible:ring-1 focus-visible:ring-primary"
        />
        {searchKeyword && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label={ASSET_HEADER_ARIA.CLEAR_SEARCH}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
        {canCreate && (
          <Button
            type="button"
            onClick={() => {
              if (validateSessionForAction('open_add_modal')) {
                openAddModal();
              }
            }}
            className="h-9.5 px-3 sm:px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-medium rounded-md shadow-xs shadow-primary/25 transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>
              {translateAssets('addAsset', { defaultValue: ASSET_HEADER_BUTTONS.ADD_ASSET })}
            </span>
          </Button>
        )}

        {canCreate && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (validateSessionForAction('open_import_modal')) {
                openImportModal();
              }
            }}
            className="h-9.5 px-3 sm:px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium rounded-md shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <ArrowUpToLine className="size-4 text-slate-500" />
            <span>
              {translateAssets('importAssets', { defaultValue: ASSET_HEADER_BUTTONS.IMPORT })}
            </span>
          </Button>
        )}

        {canExport && (
          <Button
            type="button"
            variant="outline"
            onClick={handleExport}
            disabled={isExporting}
            data-testid="header-export-btn"
            className="h-9.5 px-3 sm:px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium rounded-md shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            title={
              selectedCount > 0
                ? ASSET_HEADER_BUTTONS.EXPORT_SELECTED_TITLE(selectedCount)
                : ASSET_HEADER_BUTTONS.EXPORT_TITLE
            }
            aria-label={ASSET_HEADER_BUTTONS.EXPORT}
          >
            {isExporting ? (
              <Loader2 className="size-4 animate-spin text-slate-500" />
            ) : (
              <Download className="size-4 text-slate-500" />
            )}
            <span>
              {isExporting
                ? translateAssets('exporting', { defaultValue: ASSET_HEADER_BUTTONS.EXPORTING })
                : translateAssets('exportAssets', { defaultValue: ASSET_HEADER_BUTTONS.EXPORT })}
            </span>
          </Button>
        )}
      </div>
    </PageHeader>
  );
};

export default AssetHeader;
