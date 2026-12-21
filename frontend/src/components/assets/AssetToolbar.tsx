import React, { useState, useTransition } from 'react';
import { Zap, Table2, Columns3, FolderTree, X, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAssetStore } from '@/store/useAssetStore';
import { useAssetFilterStore } from '@/store/useAssetFilterStore';
import type { WarrantyExpiryFilter } from '@/utils/date';
import { cn } from '@/lib/utils';
import { Select } from '@/components/ui/select';
import ColumnVisibilityModal from '@/components/assets/ColumnVisibilityModal';
import AssetFilterDropdown from '@/components/assets/AssetFilterDropdown';
import {
  ASSET_TOOLBAR_LABELS,
  ASSET_TOOLBAR_TOOLTIPS,
} from '@/components/assets/constants/AssetToolbar.constants';

/**
 * Props for AssetToolbar component
 * @property {number} [totalCount] - Total number of filtered asset records
 * @property {boolean} [isPending] - Whether a background transition or filter action is pending
 */
export interface AssetToolbarProps {
  totalCount?: number;
  isPending?: boolean;
}

/**
 * @description: Toolbar for switching view modes (table, cards, tree), opening column visibility modal, and filtering assets
 * @param {AssetToolbarProps} props - Component properties containing totalCount and isPending indicator
 * @returns {JSX.Element} Toolbar controls bar JSX
 */
export const AssetToolbar: React.FC<AssetToolbarProps> = ({ totalCount, isPending = false }) => {
  const { t: translateAssets } = useTranslation('asset');
  const viewMode = useAssetStore((state) => state.viewMode);
  const setViewMode = useAssetStore((state) => state.setViewMode);
  const setPage = useAssetStore((state) => state.setPage);
  const warrantyFilter = useAssetFilterStore((state) => state.warrantyFilter);
  const setWarrantyFilter = useAssetFilterStore((state) => state.setWarrantyFilter);
  const [isViewPending, startViewTransition] = useTransition();

  /**
   * @description: Handles changing active inventory view mode with React transitions
   * @param {'table' | 'virtualized' | 'tree'} mode - Target view mode
   * @returns {void}
   */
  const handleViewModeChange = (mode: 'table' | 'virtualized' | 'tree') => {
    startViewTransition(() => {
      setViewMode(mode);
    });
  };

  /**
   * @description: State for column visibility modal
   */
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);

  const isAnyPending = isPending || isViewPending;

  return (
    <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3.5 sm:px-4 py-2.5 shadow-xs">
      {/* Left: Results Info / Status + Active Warranty Badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {translateAssets('toolbar.assetRecords', {
            defaultValue: ASSET_TOOLBAR_LABELS.ASSET_RECORDS,
          })}
        </span>
        {typeof totalCount === 'number' && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {totalCount}{' '}
            {totalCount === 1
              ? translateAssets('toolbar.assetSingular', {
                  defaultValue: ASSET_TOOLBAR_LABELS.ASSET_SINGULAR,
                })
              : translateAssets('toolbar.assetsPlural', {
                  defaultValue: ASSET_TOOLBAR_LABELS.ASSETS_PLURAL,
                })}
          </span>
        )}
        {warrantyFilter && (
          <span
            data-testid="active-warranty-filter-badge"
            className={cn(
              'inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition-all animate-in fade-in',
              warrantyFilter === 'expired'
                ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50'
                : 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50',
            )}
          >
            <span>
              {warrantyFilter === '30-days' && 'Warranty: 30 Days'}
              {warrantyFilter === '60-days' && 'Warranty: 60 Days'}
              {warrantyFilter === '90-days' && 'Warranty: 90 Days'}
              {warrantyFilter === 'expired' && 'Warranty: Expired'}
            </span>
            <button
              type="button"
              onClick={() => {
                startViewTransition(() => {
                  setWarrantyFilter(null);
                  setPage(1);
                });
              }}
              className="p-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full cursor-pointer transition-colors"
              title="Clear warranty filter"
              aria-label="Clear warranty filter"
            >
              <X className="size-3" />
            </button>
          </span>
        )}
        {isAnyPending && (
          <span
            data-testid="asset-filtering-indicator"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 animate-pulse"
          >
            <span className="size-1.5 rounded-full bg-primary animate-ping" />
            <span>
              {translateAssets('toolbar.filtering', {
                defaultValue: ASSET_TOOLBAR_LABELS.FILTERING,
              })}
            </span>
          </span>
        )}
      </div>

      {/* Right: Actions (Warranty Quick Filter + Filter Popup + Columns + View Mode Switcher) */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full xl:w-auto xl:justify-end">
        {/* Quick Warranty Filter Select using project common UI */}
        <div className="w-[155px] sm:w-[175px] shrink-0">
          <Select
            data-testid="quick-warranty-filter-select"
            aria-label="Warranty Filter"
            value={warrantyFilter ?? 'all'}
            onValueChange={(val) => {
              startViewTransition(() => {
                setWarrantyFilter(val === 'all' ? null : (val as WarrantyExpiryFilter));
                setPage(1);
              });
            }}
            className={cn(
              'h-8.5 text-xs font-medium rounded-lg',
              warrantyFilter
                ? 'bg-blue-50/80 dark:bg-blue-950/60 border-primary text-primary dark:text-blue-400 font-semibold'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700',
            )}
            options={[
              {
                label: 'Warranty: All',
                value: 'all',
                icon: <Clock className="size-3 text-slate-400 shrink-0" />,
              },
              {
                label: 'Warranty: 30 Days',
                value: '30-days',
                icon: <Clock className="size-3 text-amber-500 shrink-0" />,
              },
              {
                label: 'Warranty: 60 Days',
                value: '60-days',
                icon: <Clock className="size-3 text-amber-500 shrink-0" />,
              },
              {
                label: 'Warranty: 90 Days',
                value: '90-days',
                icon: <Clock className="size-3 text-amber-500 shrink-0" />,
              },
              {
                label: 'Warranty: Expired',
                value: 'expired',
                icon: <Clock className="size-3 text-rose-500 shrink-0" />,
              },
            ]}
          />
        </div>

        {/* Filter Popup Trigger Button */}
        <AssetFilterDropdown />

        {/* Column Visibility Trigger Button */}
        {viewMode === 'table' && (
          <button
            type="button"
            onClick={() => setIsColumnModalOpen(true)}
            className="h-8.5 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-xs font-medium rounded-lg shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98] select-none"
            title={ASSET_TOOLBAR_TOOLTIPS.CONFIGURE_COLUMNS}
          >
            <Columns3 className="size-3.5 text-slate-500 dark:text-slate-400" />
            <span>
              {translateAssets('columnVisibility', {
                defaultValue: ASSET_TOOLBAR_LABELS.COLUMNS,
              })}
            </span>
          </button>
        )}

        {/* View Mode Switcher (Table | Visualizer | Hierarchy) */}
        <div className="flex items-center flex-wrap sm:flex-nowrap p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200/80 dark:border-slate-700/60 max-w-full">
          <button
            type="button"
            onClick={() => handleViewModeChange('table')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer select-none',
              viewMode === 'table'
                ? 'bg-primary text-primary-foreground shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
            )}
            title={ASSET_TOOLBAR_TOOLTIPS.STANDARD_TABLE_VIEW}
          >
            <Table2 className="size-3.5" />
            <span>
              {translateAssets('views.table', {
                defaultValue: ASSET_TOOLBAR_LABELS.VIEW_TABLE,
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleViewModeChange('virtualized')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer select-none',
              viewMode === 'virtualized'
                ? 'bg-primary text-primary-foreground shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
            )}
            title={ASSET_TOOLBAR_TOOLTIPS.VIRTUALIZED_GRID}
          >
            <Zap className="size-3.5" />
            <span>
              {translateAssets('views.visualizer', {
                defaultValue: ASSET_TOOLBAR_LABELS.VIEW_VISUALIZER,
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleViewModeChange('tree')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer select-none',
              viewMode === 'tree'
                ? 'bg-primary text-primary-foreground shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
            )}
            title={ASSET_TOOLBAR_TOOLTIPS.HIERARCHY_TREE}
          >
            <FolderTree className="size-3.5" />
            <span>
              {translateAssets('views.hierarchy', {
                defaultValue: ASSET_TOOLBAR_LABELS.VIEW_HIERARCHY,
              })}
            </span>
          </button>
        </div>
      </div>

      {/* Column Visibility Dialog */}
      <ColumnVisibilityModal
        isOpen={isColumnModalOpen}
        onClose={() => setIsColumnModalOpen(false)}
      />
    </div>
  );
};

export default AssetToolbar;
