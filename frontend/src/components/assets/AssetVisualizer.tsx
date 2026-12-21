import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useVirtualizer } from '@tanstack/react-virtual';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { AssetRowActions } from '@/components/assets/AssetRowActions';
import type { Asset } from '@/types/asset';
import {
  AlertCircle,
  AlertTriangle,
  Loader2,
  MapPin,
  Package,
  PackageSearch,
  Zap,
} from 'lucide-react';
import LoadingState from '@/components/common/LoadingState';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import { cn } from '@/lib/utils';
import { ASSET_TABLE_MESSAGES } from '@/components/assets/constants/AssetTable.constants';
import {
  ASSET_VISUALIZER_TITLES,
  ASSET_VISUALIZER_COLUMNS,
} from '@/components/assets/constants/AssetVisualizer.constants';
import { useCurrency } from '@/hooks/useCurrency';
import { formatDate, getWarrantyStatus, toValidDate } from '@/utils/date';
import { useAssetStore } from '@/store/useAssetStore';

/**
 * Props for AssetVisualizer component
 * @property {Asset[]} assets - Array of hardware asset records to visualize
 * @property {boolean} [isLoading] - Whether initial loading state is active
 * @property {boolean} [isPending] - Whether a background transition or filter action is pending
 * @property {string | null} [error] - Error message string if data fetching failed
 * @property {() => void} [onRetry] - Callback to retry fetching assets
 * @property {() => void} [onClearFilters] - Callback to clear active filters when empty
 * @property {() => void} [onAddAsset] - Callback to open create asset modal
 */
export interface AssetVisualizerProps {
  assets: Asset[];
  isLoading?: boolean;
  isPending?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onAddAsset?: () => void;
}

const GRID_COLS =
  'grid-cols-[48px_120px_minmax(220px,1fr)_130px_120px_140px_110px_minmax(140px,1fr)_140px_80px]';

/**
 * @description: Virtualized multi-column asset list layout optimized for smooth rendering of large hardware fleets
 * @param {AssetVisualizerProps} props - Component properties containing assets list, pending state, and error handling
 * @returns {JSX.Element} Asset visualizer component JSX
 */
export const AssetVisualizer: React.FC<AssetVisualizerProps> = ({
  assets,
  isLoading = false,
  isPending = false,
  error = null,
  onRetry,
  onClearFilters,
  onAddAsset,
}) => {
  const { t: translateAssets } = useTranslation('asset');
  const { format } = useCurrency();
  const parentRef = useRef<HTMLDivElement>(null);
  const [openRowId, setOpenRowId] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  const selectedAssetIds = useAssetStore((state) => state.selectedAssetIds);
  const toggleSelectAsset = useAssetStore((state) => state.toggleSelectAsset);
  const toggleSelectAllPage = useAssetStore((state) => state.toggleSelectAllPage);

  const allAssetIds = React.useMemo(() => assets.map((asset) => asset.id), [assets]);

  const isAllSelected = React.useMemo(() => {
    if (allAssetIds.length === 0) return false;
    return allAssetIds.every((id) => selectedAssetIds.includes(id));
  }, [allAssetIds, selectedAssetIds]);

  const isSomeSelected = React.useMemo(() => {
    return allAssetIds.some((id) => selectedAssetIds.includes(id));
  }, [allAssetIds, selectedAssetIds]);

  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = isSomeSelected && !isAllSelected;
    }
  }, [isSomeSelected, isAllSelected]);

  const handleToggleSelectAll = () => {
    toggleSelectAllPage(allAssetIds);
  };

  /**
   * @description: Virtualizer instance to render only visible list rows in DOM
   * @returns {Virtualizer<HTMLDivElement, Element>} Virtualizer instance for rows
   */
  const rowVirtualizer = useVirtualizer({
    count: assets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56, // row height in px
    overscan: 10,
  });

  /**
   * @description: Renders formatted warranty expiry cell with status indicator
   * @param {Asset} asset - The hardware asset record
   * @returns {JSX.Element} Formatted warranty expiry indicator
   */
  const renderWarrantyExpiryCell = (asset: Asset) => {
    const rawDate = asset.warrantyExpiry?.trim();
    if (!rawDate) {
      return <span className="text-slate-400 font-normal">—</span>;
    }

    const validDate = toValidDate(rawDate);
    if (!validDate) {
      return (
        <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm whitespace-nowrap">
          {formatDate(rawDate, '—')}
        </span>
      );
    }

    const formattedDate = formatDate(validDate, '—');
    const status = getWarrantyStatus(validDate);

    if (status === 'expiring-soon') {
      return (
        <span
          data-testid={`visualizer-warranty-upcoming-${asset.id}`}
          className="flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400 text-xs sm:text-sm whitespace-nowrap"
        >
          <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
          <span>{formattedDate}</span>
        </span>
      );
    }

    if (status === 'expired') {
      return (
        <span
          data-testid={`visualizer-warranty-expired-${asset.id}`}
          className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400 text-xs sm:text-sm whitespace-nowrap"
        >
          <AlertCircle className="size-3.5 text-rose-500 shrink-0" />
          <span>{formattedDate}</span>
        </span>
      );
    }

    return (
      <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm whitespace-nowrap">
        {formattedDate}
      </span>
    );
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <LoadingState
        icon={Package}
        title={ASSET_TABLE_MESSAGES.LOADING_TITLE}
        description={ASSET_TABLE_MESSAGES.LOADING_DESCRIPTION}
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState title={ASSET_TABLE_MESSAGES.ERROR_TITLE} message={error} onRetry={onRetry} />
    );
  }

  // 3. Empty State
  if (assets.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={ASSET_TABLE_MESSAGES.EMPTY_TITLE}
        description={ASSET_TABLE_MESSAGES.EMPTY_DESCRIPTION}
        secondaryActionLabel={onClearFilters ? ASSET_TABLE_MESSAGES.CLEAR_FILTERS : undefined}
        onSecondaryAction={onClearFilters}
        actionLabel={onAddAsset ? ASSET_TABLE_MESSAGES.ADD_ASSET : undefined}
        onAction={onAddAsset}
      />
    );
  }

  return (
    <div className="flex flex-col h-full select-none">
      {/* Visualizer Status Header Banner */}
      <div className="flex items-center justify-between px-6 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Zap className="size-4 text-amber-500 fill-amber-500" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {translateAssets('visualizer.engineActive', {
              defaultValue: ASSET_VISUALIZER_TITLES.ENGINE_ACTIVE,
            })}
          </span>
          <span className="text-slate-400">•</span>
          <span>
            {translateAssets('visualizer.engineSubtitle', {
              defaultValue: ASSET_VISUALIZER_TITLES.ENGINE_SUBTITLE,
            })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isPending && (
            <div
              data-testid="visualizer-pending-indicator"
              className="flex items-center gap-1.5 font-mono text-[11px] bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-medium"
            >
              <Loader2 className="size-3 animate-spin text-primary" />
              <span>
                {translateAssets('toolbar.filtering', {
                  defaultValue: ASSET_VISUALIZER_TITLES.FILTERING,
                })}
              </span>
            </div>
          )}
          <div className="font-mono text-[11px] bg-slate-200/70 dark:bg-slate-700/60 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">
            {translateAssets('visualizer.itemsVirtualized', {
              count: assets.length,
              defaultValue: `${assets.length.toLocaleString()} ${ASSET_VISUALIZER_TITLES.ITEMS_VIRTUALIZED_SUFFIX}`,
            })}
          </div>
          {selectedAssetIds.length > 0 ? (
            <div className="font-mono text-[11px] bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 px-2 py-0.5 rounded font-medium">
              {selectedAssetIds.length}{' '}
              {selectedAssetIds.length === 1 ? 'row selected' : 'rows selected'}
            </div>
          ) : selectedRowId ? (
            <div className="font-mono text-[11px] bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 px-2 py-0.5 rounded font-medium">
              {ASSET_VISUALIZER_TITLES.ROW_SELECTED}
            </div>
          ) : null}
        </div>
      </div>

      {/* Unified Table Scroll Container */}
      <div
        ref={parentRef}
        className={cn(
          'h-[600px] overflow-auto relative scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 transition-opacity duration-150',
          isPending && 'opacity-65',
        )}
      >
        <div className="w-full min-w-[1320px]">
          {/* Sticky Table Header */}
          <div
            className={`sticky top-0 z-20 grid ${GRID_COLS} items-center border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 py-3.5 px-6 select-none shadow-xs`}
          >
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                ref={headerCheckboxRef}
                checked={isAllSelected}
                onChange={handleToggleSelectAll}
                aria-label={
                  isAllSelected
                    ? translateAssets('bulkActions.deselectAllCurrentPage', {
                        defaultValue: 'Deselect all',
                      })
                    : translateAssets('bulkActions.selectAllCurrentPage', {
                        defaultValue: 'Select all',
                      })
                }
                data-testid="visualizer-header-checkbox"
                className="size-4 rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500/20 focus:ring-offset-0 cursor-pointer accent-rose-600 transition-colors"
              />
            </div>
            <div>
              {translateAssets('columns.assetId', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.ASSET_ID,
              })}
            </div>
            <div>
              {translateAssets('columns.name', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.NAME,
              })}
            </div>
            <div>
              {translateAssets('columns.category', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.CATEGORY,
              })}
            </div>
            <div>
              {translateAssets('columns.status', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.STATUS,
              })}
            </div>
            <div>
              {translateAssets('columns.location', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.LOCATION,
              })}
            </div>
            <div>
              {translateAssets('columns.purchaseCost', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.COST,
              })}
            </div>
            <div>
              {translateAssets('columns.assignedTo', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.ASSIGNED_TO,
              })}
            </div>
            <div>
              {translateAssets('columns.warrantyExpiry', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.WARRANTY_EXPIRY,
              })}
            </div>
            <div className="text-right">
              {translateAssets('columns.actions', {
                defaultValue: ASSET_VISUALIZER_COLUMNS.ACTIONS,
              })}
            </div>
          </div>

          {/* Virtualized List View Container */}
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const asset = assets[virtualRow.index];
              const isRowOpen = openRowId === asset.id;
              const isStoreSelected = selectedAssetIds.includes(asset.id);
              const isSelected = selectedRowId === asset.id || isStoreSelected;

              return (
                <div
                  key={asset.id}
                  data-index={virtualRow.index}
                  data-selected={isSelected}
                  aria-selected={isSelected}
                  onClick={() => setSelectedRowId((prev) => (prev === asset.id ? null : asset.id))}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                    zIndex: isRowOpen ? 50 : 1,
                  }}
                  className={`grid ${GRID_COLS} items-center px-6 border-b border-slate-100 dark:border-slate-800/60 transition-colors group text-xs sm:text-sm cursor-pointer select-none ${
                    isStoreSelected
                      ? 'bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 font-medium'
                      : isSelected
                        ? 'bg-blue-50/90 dark:bg-blue-950/50 hover:bg-blue-100/90 dark:hover:bg-blue-900/60 border-l-4 border-l-blue-600 dark:border-l-blue-400 font-medium'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {/* Row Checkbox */}
                  <div
                    className="flex items-center justify-center"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isStoreSelected}
                      onChange={() => toggleSelectAsset(asset.id)}
                      aria-label={`Select ${asset.name}`}
                      data-testid={`visualizer-checkbox-${asset.id}`}
                      className="size-4 rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500/20 focus:ring-offset-0 cursor-pointer accent-rose-600 transition-colors"
                    />
                  </div>
                  {/* Asset ID */}
                  <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {asset.assetId}
                  </div>

                  {/* Name + Icon + Model */}
                  <div className="flex items-center gap-3 pr-2 min-w-0">
                    <AssetDeviceIcon category={asset.category} name={asset.name} />
                    <div className="flex flex-col text-left min-w-0 truncate">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                        {asset.name}
                      </span>
                      {asset.model && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight truncate">
                          {asset.model}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="text-slate-600 dark:text-slate-300 truncate">
                    {translateAssets(`categories.${asset.category}`, {
                      defaultValue: asset.category,
                    })}
                  </div>

                  {/* Status */}
                  <div>
                    <AssetStatusBadge status={asset.status} />
                  </div>

                  {/* Location */}
                  <div className="truncate">
                    {asset.location ? (
                      <span className="font-medium text-slate-800 dark:text-slate-200 flex gap-1 items-center">
                        <MapPin className="size-3.5 text-slate-400 shrink-0" />
                        {translateAssets(`locations.${asset.location}`, {
                          defaultValue: asset.location,
                        })}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">-</span>
                    )}
                  </div>

                  {/* Cost */}
                  <div className="truncate text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">
                    {asset.purchaseCost != null ? format(asset.purchaseCost) : '-'}
                  </div>

                  {/* Assigned To */}
                  <div className="text-slate-700 dark:text-slate-300 truncate pr-2">
                    {asset.assignedTo ? (
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {asset.assignedTo.name}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">-</span>
                    )}
                  </div>

                  {/* Warranty Expiry */}
                  <div className="truncate">{renderWarrantyExpiryCell(asset)}</div>

                  {/* Actions */}
                  <div className="text-right" onClick={(event) => event.stopPropagation()}>
                    <AssetRowActions
                      asset={asset}
                      onOpenChange={(isOpen) => setOpenRowId(isOpen ? asset.id : null)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetVisualizer;
