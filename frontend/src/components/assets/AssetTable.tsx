import React, { useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  STICKY_ACTION_HEADER_CLASS,
  STICKY_ACTION_CELL_CLASS,
} from '@/components/ui/table';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { AssetRowActions } from '@/components/assets/AssetRowActions';
import { EmployeeAssetRowActions } from '@/components/employee/EmployeeAssetRowActions';
import { getAllocatedAssetStatus } from '@/utils/employeeAssetHelpers';
import type { Asset } from '@/types/asset';
import { AlertCircle, AlertTriangle, Columns3, MapPin, Package, PackageSearch } from 'lucide-react';
import LoadingState from '@/components/common/LoadingState';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { AVAILABLE_ASSET_COLUMNS, type ColumnDefinition } from '@/constant/asset.constants';
import { useColumnVisibilityStore } from '@/store/useColumnVisibilityStore';
import { useAssetStore } from '@/store/useAssetStore';
import {
  ASSET_TABLE_MESSAGES,
  ASSET_TABLE_MODES,
  ASSET_TABLE_TRANSLATIONS,
} from '@/components/assets/constants/AssetTable.constants';
import { formatDate, getWarrantyStatus, getWarrantyDurationLabel, toValidDate } from '@/utils/date';
import { useCurrency } from '@/hooks/useCurrency';
import { useThemeStore } from '@/store/useThemeStore';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';

/**
 * Props for AssetTable component
 * @property {Asset[]} assets - Array of asset records to display in the table
 * @property {boolean} [isLoading] - Whether initial table loading state is active
 * @property {boolean} [isPending] - Whether a background transition or filter action is pending
 * @property {string | null} [error] - Error message string if data fetching failed
 * @property {() => void} [onRetry] - Callback to retry fetching assets
 * @property {() => void} [onClearFilters] - Callback to clear active filters when empty
 * @property {() => void} [onAddAsset] - Callback to open create asset modal
 * @property {string[]} [selectedAssetIds] - Array of currently selected asset IDs
 * @property {(assetId: string) => void} [onToggleSelect] - Callback to toggle selection of a single asset
 * @property {() => void} [onToggleSelectAllCurrentPage] - Callback to toggle selection of all assets on current page
 * @property {'admin' | 'employee'} [mode] - Operating mode for table columns and row actions ('admin' or 'employee')
 * @property {(asset: Asset) => void} [onViewDetails] - Callback to view asset details (employee mode)
 * @property {(asset: Asset) => void} [onReturnAsset] - Callback to return an asset (employee mode)
 * @property {(asset: Asset) => void} [onReportIssue] - Callback to report an issue for an asset (employee mode)
 */
export interface AssetTableProps {
  assets: Asset[];
  isLoading?: boolean;
  isPending?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onAddAsset?: () => void;
  selectedAssetIds?: string[];
  onToggleSelect?: (assetId: string) => void;
  onToggleSelectAllCurrentPage?: () => void;
  mode?: 'admin' | 'employee';
  onViewDetails?: (asset: Asset) => void;
  onReturnAsset?: (asset: Asset) => void;
  onReportIssue?: (asset: Asset) => void;
}

/**
 * @description: Computes header cell class names and responsive column widths
 * @param {string} id - Column identifier
 * @param {number} index - Column index position
 * @param {number} total - Total number of columns rendered
 * @returns {string} Tailwind CSS class name string
 */
const getHeaderClasses = (id: string, index: number, total: number) => {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const alignRight = id === 'actions';

  return cn(
    'font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm cursor-pointer select-none transition-colors hover:text-rose-600 dark:hover:text-rose-400 group',
    isFirst && 'pl-2 sm:pl-3',
    isLast && 'pr-6',
    alignRight && 'text-right',
    id === 'assetId' && 'w-[120px]',
    id === 'name' && 'min-w-[200px]',
    id === 'category' && 'w-[130px]',
    id === 'status' && 'w-[130px]',
    id === 'location' && 'w-[130px]',
    id === 'purchaseCost' && 'w-[120px]',
    id === 'assignedTo' && 'min-w-[150px]',
    id === 'serialNumber' && 'w-[140px]',
    id === 'model' && 'w-[140px]',
    id === 'purchaseDate' && 'w-[130px]',
    id === 'warrantyExpiry' && 'min-w-[140px]',
    id === 'department' && 'w-[130px]',
    id === 'specifications' && 'min-w-[160px]',
    id === 'notes' && 'min-w-[160px]',
    id === 'createdAt' && 'w-[130px]',
    id === 'updatedAt' && 'w-[130px]',
    id === 'actions' && cn('w-[80px]', STICKY_ACTION_HEADER_CLASS),
  );
};

/**
 * @description: Computes table body cell padding and alignment class names
 * @param {string} id - Column identifier
 * @param {number} index - Column index position
 * @param {number} total - Total number of columns rendered
 * @param {boolean} [isSelected] - Whether the row is selected
 * @returns {string} Tailwind CSS class name string
 */
const getCellClasses = (id: string, index: number, total: number, isSelected = false) => {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isActions = id === 'actions';

  return cn(
    isFirst && 'pl-2 sm:pl-3',
    isLast && 'pr-6',
    isActions && 'text-right',
    isActions && STICKY_ACTION_CELL_CLASS,
    isActions &&
      isSelected &&
      'bg-rose-50 dark:bg-rose-950 group-hover:bg-rose-50 dark:group-hover:bg-rose-950',
  );
};

/**
 * @description: Asset table component to display assets in a table format
 * @param {AssetTableProps} props - Component properties containing assets list, pagination, and action handlers
 * @returns {JSX.Element} Asset table component JSX
 */
export const AssetTable: React.FC<AssetTableProps> = ({
  assets,
  isLoading = false,
  isPending = false,
  error = null,
  onRetry,
  onClearFilters,
  onAddAsset,
  selectedAssetIds: propsSelectedAssetIds,
  onToggleSelect: propsOnToggleSelect,
  onToggleSelectAllCurrentPage: propsOnToggleSelectAllCurrentPage,
  mode = ASSET_TABLE_MODES.ADMIN,
  onViewDetails,
  onReturnAsset,
  onReportIssue,
}) => {
  const navigate = useSafeNavigate();
  const { t: translateAssets } = useTranslation(ASSET_TABLE_TRANSLATIONS.NAMESPACE);
  const { visibleColumnIds, removeColumn } = useColumnVisibilityStore();
  const { format } = useCurrency();
  useThemeStore((state) => state.dateFormat);

  const storeSelectedAssetIds = useAssetStore((state) => state.selectedAssetIds);
  const storeToggleSelect = useAssetStore((state) => state.toggleSelectAsset);
  const storeToggleSelectAllPage = useAssetStore((state) => state.toggleSelectAllPage);

  const [localSelectedIds, setLocalSelectedIds] = useState<string[]>([]);
  const selectedAssetIds = useMemo(
    () =>
      propsSelectedAssetIds ??
      (mode === ASSET_TABLE_MODES.EMPLOYEE ? localSelectedIds : storeSelectedAssetIds),
    [propsSelectedAssetIds, mode, localSelectedIds, storeSelectedAssetIds],
  );

  const currentPageAssetIds = useMemo(() => assets.map((asset) => asset.id), [assets]);

  const isAllCurrentPageSelected = useMemo(() => {
    if (currentPageAssetIds.length === 0) return false;
    return currentPageAssetIds.every((id) => selectedAssetIds.includes(id));
  }, [currentPageAssetIds, selectedAssetIds]);

  const isSomeCurrentPageSelected = useMemo(() => {
    return currentPageAssetIds.some((id) => selectedAssetIds.includes(id));
  }, [currentPageAssetIds, selectedAssetIds]);

  const headerCheckboxRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate =
        isSomeCurrentPageSelected && !isAllCurrentPageSelected;
    }
  }, [isSomeCurrentPageSelected, isAllCurrentPageSelected]);

  const handleToggleSelect = (assetId: string) => {
    if (propsOnToggleSelect) {
      propsOnToggleSelect(assetId);
    } else if (mode === ASSET_TABLE_MODES.EMPLOYEE) {
      setLocalSelectedIds((prev) =>
        prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId],
      );
    } else {
      storeToggleSelect(assetId);
    }
  };

  const handleToggleSelectAll = () => {
    if (propsOnToggleSelectAllCurrentPage) {
      propsOnToggleSelectAllCurrentPage();
    } else if (mode === ASSET_TABLE_MODES.EMPLOYEE) {
      setLocalSelectedIds((prev) =>
        isAllCurrentPageSelected
          ? prev.filter((id) => !currentPageAssetIds.includes(id))
          : Array.from(new Set([...prev, ...currentPageAssetIds])),
      );
    } else {
      storeToggleSelectAllPage(currentPageAssetIds);
    }
  };

  const EMPLOYEE_COLUMNS = useMemo(
    () => [
      'assetId',
      'name',
      'category',
      'status',
      'location',
      'purchaseCost',
      'assignedTo',
      'warrantyExpiry',
      'actions',
    ],
    [],
  );

  /**
   * @description: Resolves visible column definitions from column visibility store.
   * @returns {ColumnDefinition[]} Array of active column definitions.
   */
  const visibleColumns = useMemo(() => {
    if (mode === ASSET_TABLE_MODES.EMPLOYEE) {
      return EMPLOYEE_COLUMNS.map((id) =>
        AVAILABLE_ASSET_COLUMNS.find((col) => col.id === id),
      ).filter((col): col is ColumnDefinition => Boolean(col));
    }
    return visibleColumnIds
      .map((id) => AVAILABLE_ASSET_COLUMNS.find((col) => col.id === id))
      .filter((col): col is ColumnDefinition => Boolean(col));
  }, [mode, visibleColumnIds, EMPLOYEE_COLUMNS]);

  // 1. Loading State
  if (isLoading) {
    return (
      <LoadingState
        icon={Package}
        title={translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.LOADING_TITLE, {
          defaultValue: ASSET_TABLE_MESSAGES.LOADING_TITLE,
        })}
        description={translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.LOADING_DESCRIPTION, {
          defaultValue: ASSET_TABLE_MESSAGES.LOADING_DESCRIPTION,
        })}
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState
        title={translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.ERROR_TITLE, {
          defaultValue: ASSET_TABLE_MESSAGES.ERROR_TITLE,
        })}
        message={error}
        onRetry={onRetry}
      />
    );
  }

  // 3. Empty State
  if (assets.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_TITLE, {
          defaultValue: ASSET_TABLE_MESSAGES.EMPTY_TITLE,
        })}
        description={translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_DESCRIPTION, {
          defaultValue: ASSET_TABLE_MESSAGES.EMPTY_DESCRIPTION,
        })}
        secondaryActionLabel={
          onClearFilters
            ? translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_CLEAR_FILTERS, {
                defaultValue: ASSET_TABLE_MESSAGES.CLEAR_FILTERS,
              })
            : undefined
        }
        onSecondaryAction={onClearFilters}
        actionLabel={
          onAddAsset
            ? translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.ADD_ASSET, {
                defaultValue: ASSET_TABLE_MESSAGES.ADD_ASSET,
              })
            : undefined
        }
        onAction={onAddAsset}
      />
    );
  }

  /**
   * @description: Renders formatted cell content for a specified column definition and asset record.
   * @param {string} colId - Column identifier.
   * @param {Asset} asset - Asset data item.
   * @returns {React.ReactNode} React node representing cell content.
   */
  const renderCellContent = (colId: string, asset: Asset) => {
    switch (colId) {
      case 'assetId':
        return (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              if (mode === ASSET_TABLE_MODES.EMPLOYEE && onViewDetails) {
                onViewDetails(asset);
              } else {
                void navigate(`/assets/${asset.assetId || asset.id}`);
              }
            }}
            className="font-mono text-xs sm:text-sm font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            {asset.assetId}
          </button>
        );

      case 'name':
        return (
          <div className="flex items-center gap-3">
            <AssetDeviceIcon category={asset.category} name={asset.name} />
            <div className="flex flex-col text-left">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  if (mode === ASSET_TABLE_MODES.EMPLOYEE && onViewDetails) {
                    onViewDetails(asset);
                  } else {
                    void navigate(`/assets/${asset.assetId || asset.id}`);
                  }
                }}
                className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-tight hover:text-primary transition-colors text-left cursor-pointer"
              >
                {asset.name}
              </button>
              {asset.model && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                  {asset.model}
                </span>
              )}
            </div>
          </div>
        );

      case 'category':
        return (
          <span className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
            {translateAssets(
              `${ASSET_TABLE_TRANSLATIONS.KEYS.CATEGORIES_PREFIX}${asset.category}`,
              {
                defaultValue: asset.category,
              },
            )}
          </span>
        );

      case 'status': {
        if (mode === ASSET_TABLE_MODES.EMPLOYEE) {
          const displayStatus = getAllocatedAssetStatus(asset);
          const isMaintenance = asset.status === 'Maintenance';
          return (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 font-medium text-xs px-3 py-1 rounded-full whitespace-nowrap transition-colors select-none',
                isMaintenance
                  ? 'bg-[#FEF6E6] text-[#E08A1E] dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/80'
                  : 'bg-[#EBF9F1] text-[#1FA653] dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/80',
              )}
            >
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  isMaintenance ? 'bg-[#E08A1E]' : 'bg-[#1FA653]',
                )}
              />
              <span>{displayStatus}</span>
            </span>
          );
        }
        return <AssetStatusBadge status={asset.status} />;
      }

      case 'location':
        return asset.location ? (
          <span className="font-medium text-slate-800 dark:text-slate-200 flex gap-2 items-center text-xs sm:text-sm">
            <MapPin className="size-3.5 text-slate-400 shrink-0" />
            {translateAssets(`${ASSET_TABLE_TRANSLATIONS.KEYS.LOCATIONS_PREFIX}${asset.location}`, {
              defaultValue: asset.location,
            })}
          </span>
        ) : (
          <span className="text-slate-400 font-normal">-</span>
        );

      case 'purchaseCost':
        return asset.purchaseCost != null ? (
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
            {format(asset.purchaseCost)}
          </span>
        ) : (
          <span className="text-slate-400 font-normal">-</span>
        );

      case 'assignedTo':
        return asset.assignedTo ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              const targetEmpId = asset.assignedTo?.employeeId || asset.assignedTo?.id;
              if (targetEmpId) {
                void navigate(`/employees/${targetEmpId}`);
              }
            }}
            className="font-medium text-slate-800 dark:text-slate-200 text-xs sm:text-sm hover:text-primary hover:underline transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            {asset.assignedTo.name}
          </button>
        ) : (
          <span className="text-slate-400 font-normal">-</span>
        );

      case 'serialNumber':
        return (
          <span className="font-mono text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
            {asset.serialNumber || '-'}
          </span>
        );

      case 'model':
        return (
          <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
            {asset.model || '-'}
          </span>
        );

      case 'purchaseDate':
        return (
          <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm whitespace-nowrap">
            {formatDate(asset.purchaseDate)}
          </span>
        );

      case 'warrantyExpiry': {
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
        const duration = getWarrantyDurationLabel(asset.purchaseDate, validDate);

        if (status === 'expiring-soon') {
          return (
            <div className="flex flex-col items-start gap-0.5">
              <span
                data-testid={`warranty-status-upcoming-${asset.id}`}
                className="flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400 text-xs sm:text-sm whitespace-nowrap"
              >
                <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
                <span>{formattedDate}</span>
              </span>
              {duration && (
                <span className="text-[10.5px] font-medium text-amber-600/80 dark:text-amber-400/80 pl-5">
                  {duration}
                </span>
              )}
            </div>
          );
        }

        if (status === 'expired') {
          return (
            <div className="flex flex-col items-start gap-0.5">
              <span
                data-testid={`warranty-status-expired-${asset.id}`}
                className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400 text-xs sm:text-sm whitespace-nowrap"
              >
                <AlertCircle className="size-3.5 text-rose-500 shrink-0" />
                <span>{formattedDate}</span>
              </span>
              {duration && (
                <span className="text-[10.5px] font-medium text-rose-600/80 dark:text-rose-400/80 pl-5">
                  {duration}
                </span>
              )}
            </div>
          );
        }

        return (
          <div className="flex flex-col items-start gap-0.5">
            <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm whitespace-nowrap">
              {formattedDate}
            </span>
            {duration && (
              <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500">
                {duration}
              </span>
            )}
          </div>
        );
      }

      case 'department':
        return (
          <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
            {asset.assignedTo?.department || '-'}
          </span>
        );

      case 'specifications': {
        const specs = asset.specifications;
        if (specs && Object.keys(specs).length > 0) {
          const specString = Object.entries(specs)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
          return (
            <span
              className="text-slate-600 dark:text-slate-300 text-xs truncate max-w-[200px] inline-block"
              title={specString}
            >
              {specString}
            </span>
          );
        }
        return <span className="text-slate-400 font-normal">-</span>;
      }

      case 'notes':
        return asset.notes ? (
          <span
            className="text-slate-600 dark:text-slate-300 text-xs truncate max-w-[180px] inline-block"
            title={asset.notes}
          >
            {asset.notes}
          </span>
        ) : (
          <span className="text-slate-400 font-normal">-</span>
        );

      case 'createdAt':
        return (
          <span className="text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
            {formatDate(asset.createdAt)}
          </span>
        );

      case 'updatedAt':
        return (
          <span className="text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
            {formatDate(asset.updatedAt)}
          </span>
        );

      case 'actions':
        if (mode === ASSET_TABLE_MODES.EMPLOYEE) {
          return (
            <EmployeeAssetRowActions
              asset={asset}
              onViewDetails={onViewDetails}
              onReturnAsset={onReturnAsset}
              onReportIssue={onReportIssue}
            />
          );
        }
        return <AssetRowActions asset={asset} />;

      default:
        return <span className="text-slate-400 font-normal">-</span>;
    }
  };

  return (
    <div
      className={cn('overflow-x-auto transition-opacity duration-150', isPending && 'opacity-65')}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC]/90 dark:bg-slate-900/80">
            {visibleColumns.length > 0 && (
              <TableHead className="w-[48px] px-3 sm:px-4 pl-4 sm:pl-6 text-center select-none">
                <input
                  type="checkbox"
                  ref={headerCheckboxRef}
                  checked={isAllCurrentPageSelected}
                  onChange={handleToggleSelectAll}
                  aria-label={
                    isAllCurrentPageSelected
                      ? translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.BULK_DESELECT_ALL_PAGE, {
                          defaultValue: ASSET_TABLE_MESSAGES.DESELECT_ALL_PAGE_ARIA,
                        })
                      : translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.BULK_SELECT_ALL_PAGE, {
                          defaultValue: ASSET_TABLE_MESSAGES.SELECT_ALL_PAGE_ARIA,
                        })
                  }
                  data-testid="asset-table-header-checkbox"
                  className="size-4 rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500/20 focus:ring-offset-0 cursor-pointer accent-rose-600 transition-colors"
                />
              </TableHead>
            )}
            {visibleColumns.map((col, idx) => {
              const rawLabel =
                mode === ASSET_TABLE_MODES.EMPLOYEE && col.id === 'name'
                  ? 'Equipment & Model'
                  : translateAssets(`${ASSET_TABLE_TRANSLATIONS.KEYS.COLUMNS_PREFIX}${col.id}`, {
                      defaultValue: col.label,
                    });
              return (
                <TableHead
                  key={col.id}
                  onClick={() => {
                    if (mode !== ASSET_TABLE_MODES.EMPLOYEE) {
                      removeColumn(col.id);
                    }
                  }}
                  className={getHeaderClasses(col.id, idx, visibleColumns.length)}
                  title={
                    mode === ASSET_TABLE_MODES.EMPLOYEE
                      ? rawLabel
                      : ASSET_TABLE_MESSAGES.HIDE_COLUMN_TITLE(col.label)
                  }
                >
                  <span className="uppercase">{rawLabel}</span>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {visibleColumns.length === 0 ? (
            <TableRow>
              <TableCell colSpan={1} className="py-12 text-center text-slate-500">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Columns3 className="size-6 text-slate-400" />
                  <p className="text-sm font-medium">{ASSET_TABLE_MESSAGES.NO_COLUMNS_TITLE}</p>
                  <p className="text-xs text-slate-400">
                    {ASSET_TABLE_MESSAGES.NO_COLUMNS_DESCRIPTION}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            assets.map((asset) => {
              const isSelected = selectedAssetIds.includes(asset.id);
              return (
                <TableRow
                  key={asset.id}
                  data-state={isSelected ? 'selected' : undefined}
                  className={cn(
                    'group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors',
                    isSelected &&
                      'bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50/60 dark:hover:bg-rose-950/30',
                  )}
                >
                  <TableCell
                    className="w-[48px] px-3 sm:px-4 pl-4 sm:pl-6 text-center"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(asset.id)}
                      aria-label={
                        isSelected
                          ? translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.BULK_DESELECT_ROW, {
                              defaultValue: ASSET_TABLE_MESSAGES.DESELECT_ROW_ARIA(asset.name),
                              name: asset.name,
                            })
                          : translateAssets(ASSET_TABLE_TRANSLATIONS.KEYS.BULK_SELECT_ROW, {
                              defaultValue: ASSET_TABLE_MESSAGES.SELECT_ROW_ARIA(asset.name),
                              name: asset.name,
                            })
                      }
                      data-testid={`asset-row-checkbox-${asset.id}`}
                      className="size-4 rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500/20 focus:ring-offset-0 cursor-pointer accent-rose-600 transition-colors"
                    />
                  </TableCell>
                  {visibleColumns.map((col, idx) => (
                    <TableCell
                      key={col.id}
                      className={getCellClasses(col.id, idx, visibleColumns.length, isSelected)}
                    >
                      {renderCellContent(col.id, asset)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AssetTable;
