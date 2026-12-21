import React, { useState } from 'react';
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
import { useTranslation } from 'react-i18next';
import type { Asset } from '@/types/asset';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { AllocationRowActions } from '@/components/allocations/AllocationRowActions';
import { AllocationDetailsModal } from '@/components/allocations/AllocationDetailsModal';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { formatDate } from '@/utils/date';
import {
  getAllocationId,
  resolveAssignedEmployee,
  resolveEmployeeName,
  resolveDepartment,
} from '@/utils/allocation';
import { Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import LoadingState from '@/components/common/LoadingState';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import {
  ALLOCATION_TABLE_STATES,
  ALLOCATION_TABLE_COLUMNS,
  ALLOCATION_STATUS_LABELS,
  ALLOCATION_TABLE_DEFAULTS,
  ALLOCATION_TABLE_ASSET_STATUS,
  ALLOCATION_TABLE_EMP_STATUS,
  ALLOCATION_TABLE_ROUTES,
  ALLOCATION_TABLE_TRANSLATIONS,
} from '@/components/allocations/constants/AllocationTable.constants';

/**
 * Props for AllocationTable component
 * @property {Asset[]} allocations - List of allocated asset entities
 * @property {boolean} [isLoading] - Loading state flag
 * @property {boolean} [isPending] - Pending filter transition flag
 * @property {string | null} [error] - Error message or null
 * @property {() => void} [onRetry] - Retry callback on error
 * @property {() => void} [onClearFilters] - Callback to clear active filters
 * @property {() => void} [onNewAllocation] - Callback to trigger new allocation creation
 */
interface AllocationTableProps {
  allocations: Asset[];
  isLoading?: boolean;
  isPending?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onNewAllocation?: () => void;
}

/**
 * @description: Renders a tabular data view of asset allocations with state handling for loading, error, and empty results
 * @param {AllocationTableProps} props - Component properties containing allocations array and handler callbacks
 * @returns {React.ReactElement} Allocation table component JSX
 */
export const AllocationTable: React.FC<AllocationTableProps> = ({
  allocations,
  isLoading = false,
  isPending = false,
  error = null,
  onRetry,
  onClearFilters,
  onNewAllocation,
}) => {
  const { t: translateAllocations } = useTranslation(
    ALLOCATION_TABLE_TRANSLATIONS.NAMESPACES.ALLOCATION,
  );
  const { t: translateEmployees } = useTranslation(
    ALLOCATION_TABLE_TRANSLATIONS.NAMESPACES.EMPLOYEE,
  );
  const employees = useEmployeeStore((state) => state.employees);
  const navigate = useSafeNavigate();

  const [selectedAllocation, setSelectedAllocation] = useState<{
    asset: Asset;
    allocationId: string;
  } | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  /**
   * @description: Opens details dialog for a specific asset allocation
   * @param {Asset} asset - Target asset
   * @param {string} allocationId - Target allocation identifier
   * @returns {void}
   */
  const handleOpenDetails = (asset: Asset, allocationId: string) => {
    setSelectedAllocation({ asset, allocationId });
    setIsDetailsOpen(true);
  };

  // 1. Loading State (with asset-related icon integrated into loader)
  if (isLoading) {
    return (
      <LoadingState
        icon={Layers}
        title={translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.LOADING_TITLE, {
          defaultValue: ALLOCATION_TABLE_STATES.LOADING_TITLE,
        })}
        description={translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.LOADING_DESCRIPTION, {
          defaultValue: ALLOCATION_TABLE_STATES.LOADING_DESC,
        })}
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState
        title={translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.ERROR_TITLE, {
          defaultValue: ALLOCATION_TABLE_STATES.ERROR_TITLE,
        })}
        message={error}
        onRetry={onRetry}
      />
    );
  }

  // 3. Empty State
  if (allocations.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title={translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.EMPTY_TITLE, {
          defaultValue: ALLOCATION_TABLE_STATES.EMPTY_TITLE,
        })}
        description={translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.EMPTY_DESCRIPTION, {
          defaultValue: ALLOCATION_TABLE_STATES.EMPTY_DESC,
        })}
        secondaryActionLabel={
          onClearFilters
            ? translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.FILTERS_CLEAR_FILTERS, {
                defaultValue: ALLOCATION_TABLE_STATES.CLEAR_FILTERS_ACTION,
              })
            : undefined
        }
        onSecondaryAction={onClearFilters}
        actionLabel={
          onNewAllocation
            ? translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.NEW_ALLOCATION_BUTTON, {
                defaultValue: ALLOCATION_TABLE_STATES.NEW_ALLOCATION_ACTION,
              })
            : undefined
        }
        onAction={onNewAllocation}
      />
    );
  }

  return (
    <div
      className={cn('overflow-x-auto transition-opacity duration-150', isPending && 'opacity-65')}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-transparent hover:bg-transparent">
            <TableHead className="w-[120px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pl-4">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_ALLOCATION_ID, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.ALLOCATION_ID,
              })}
            </TableHead>
            <TableHead className="min-w-[150px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_ASSET, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.ASSET,
              })}
            </TableHead>
            <TableHead className="min-w-[150px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_EMPLOYEE, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.EMPLOYEE,
              })}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_DEPARTMENT, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.DEPARTMENT,
              })}
            </TableHead>
            <TableHead className="w-[110px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_STATUS, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.STATUS,
              })}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_ALLOCATED_DATE, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.ALLOCATED_ON,
              })}
            </TableHead>
            <TableHead
              className={cn(
                'w-[70px] text-right font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pr-4',
                STICKY_ACTION_HEADER_CLASS,
              )}
            >
              {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.COLUMNS_ACTIONS, {
                defaultValue: ALLOCATION_TABLE_COLUMNS.ACTIONS,
              })}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {allocations.map((asset, idx) => {
            const allocationId = getAllocationId(asset, idx);
            const assignedEmp = resolveAssignedEmployee(asset, employees);
            const employeeName = resolveEmployeeName(
              asset,
              assignedEmp,
              ALLOCATION_TABLE_DEFAULTS.EMPLOYEE,
            );
            const department = resolveDepartment(
              asset,
              assignedEmp,
              ALLOCATION_TABLE_DEFAULTS.DEPARTMENT,
            );
            const allocatedDate = formatDate(
              asset.assignedTo?.assignedDate || asset.createdAt,
              ALLOCATION_TABLE_DEFAULTS.DATE,
            );

            /**
             * Resolves and renders the status badge component dynamically matching asset and employee statuses
             * @returns {React.ReactElement} Status badge element
             */
            const getStatusBadge = () => {
              if (asset.status === ALLOCATION_TABLE_ASSET_STATUS.AVAILABLE || !asset.assignedTo) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_RETURNED, {
                      defaultValue: ALLOCATION_STATUS_LABELS.RETURNED,
                    })}
                  </span>
                );
              }

              if (asset.status === ALLOCATION_TABLE_ASSET_STATUS.MAINTENANCE) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_MAINTENANCE, {
                      defaultValue: ALLOCATION_STATUS_LABELS.MAINTENANCE,
                    })}
                  </span>
                );
              }

              if (asset.status === ALLOCATION_TABLE_ASSET_STATUS.RETIRED) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_RETIRED, {
                      defaultValue: ALLOCATION_STATUS_LABELS.RETIRED,
                    })}
                  </span>
                );
              }

              // When asset is allocated, check the assigned employee's live status
              const empStatus = assignedEmp?.status.toLowerCase();
              if (empStatus === ALLOCATION_TABLE_EMP_STATUS.INACTIVE) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_INACTIVE, {
                      defaultValue: ALLOCATION_STATUS_LABELS.INACTIVE,
                    })}
                  </span>
                );
              }

              if (empStatus === ALLOCATION_TABLE_EMP_STATUS.TERMINATED) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-950/60 dark:text-red-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_TERMINATED, {
                      defaultValue: ALLOCATION_STATUS_LABELS.TERMINATED,
                    })}
                  </span>
                );
              }

              if (empStatus === ALLOCATION_TABLE_EMP_STATUS.ON_LEAVE) {
                return (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_ON_LEAVE, {
                      defaultValue: ALLOCATION_STATUS_LABELS.ON_LEAVE,
                    })}
                  </span>
                );
              }

              return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.STATUS_ACTIVE, {
                    defaultValue: ALLOCATION_STATUS_LABELS.ACTIVE,
                  })}
                </span>
              );
            };

            const displayEmployeeName =
              !asset.assignedTo || employeeName === ALLOCATION_TABLE_DEFAULTS.EMPLOYEE
                ? translateAllocations(ALLOCATION_TABLE_TRANSLATIONS.KEYS.TABLE_UNASSIGNED, {
                    defaultValue: ALLOCATION_TABLE_DEFAULTS.EMPLOYEE,
                  })
                : employeeName;

            const displayDepartment =
              department && department !== ALLOCATION_TABLE_DEFAULTS.DEPARTMENT
                ? translateEmployees(
                    `${ALLOCATION_TABLE_TRANSLATIONS.KEYS.DEPARTMENTS_PREFIX}${department}`,
                    {
                      defaultValue: department,
                    },
                  )
                : department;

            return (
              <TableRow
                key={asset.id}
                className="group hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60"
              >
                {/* Allocation ID */}
                <TableCell className="pl-4 align-middle">
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(asset, allocationId)}
                    className="font-mono text-xs sm:text-sm font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    {allocationId}
                  </button>
                </TableCell>

                {/* Asset */}
                <TableCell className="align-middle">
                  <button
                    type="button"
                    onClick={() =>
                      void navigate(
                        `${ALLOCATION_TABLE_ROUTES.ASSETS}/${asset.assetId || asset.id}`,
                      )
                    }
                    className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-tight hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {asset.name}
                  </button>
                </TableCell>

                {/* Employee */}
                <TableCell className="align-middle">
                  {assignedEmp || asset.assignedTo ? (
                    <button
                      type="button"
                      onClick={() => {
                        const targetId =
                          assignedEmp?.employeeId ||
                          assignedEmp?.id ||
                          asset.assignedTo?.employeeId ||
                          asset.assignedTo?.id;
                        if (targetId) {
                          void navigate(`${ALLOCATION_TABLE_ROUTES.EMPLOYEES}/${targetId}`);
                        }
                      }}
                      className="font-medium text-slate-800 dark:text-slate-200 text-xs sm:text-sm hover:text-primary hover:underline transition-colors text-left cursor-pointer"
                    >
                      {displayEmployeeName}
                    </button>
                  ) : (
                    <span className="font-medium text-slate-500 text-xs sm:text-sm">
                      {displayEmployeeName}
                    </span>
                  )}
                </TableCell>

                {/* Department */}
                <TableCell className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
                  {displayDepartment}
                </TableCell>

                {/* Status Badge (Synced with Employee Status) */}
                <TableCell>{getStatusBadge()}</TableCell>

                {/* Allocated On */}
                <TableCell className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm whitespace-nowrap">
                  {allocatedDate}
                </TableCell>

                {/* Actions */}
                <TableCell className={cn('text-right pr-4', STICKY_ACTION_CELL_CLASS)}>
                  <AllocationRowActions asset={asset} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* Allocation Details Modal */}
      <AllocationDetailsModal
        asset={selectedAllocation?.asset ?? null}
        allocationId={selectedAllocation?.allocationId}
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedAllocation(null);
        }}
      />
    </div>
  );
};

export default AllocationTable;
