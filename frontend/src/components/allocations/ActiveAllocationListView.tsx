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
import type { Asset } from '@/types/asset';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { AllocationRowActions } from '@/components/allocations/AllocationRowActions';
import { AllocationDetailsModal } from '@/components/allocations/AllocationDetailsModal';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import {
  ACTIVE_ALLOCATION_LIST_COLUMNS,
  ACTIVE_ALLOCATION_LIST_DEFAULTS,
  ACTIVE_ALLOCATION_LIST_ROUTES,
  ACTIVE_ALLOCATION_LIST_TEST_IDS,
  ACTIVE_ALLOCATION_LIST_TRANSLATIONS,
} from '@/components/allocations/constants/ActiveAllocationListView.constants';
import { formatDate } from '@/utils/date';
import { getInitials } from '@/utils/string';
import {
  getAllocationId,
  resolveAssignedEmployee,
  resolveEmployeeName,
  resolveDepartment,
  resolveEmployeeCode,
} from '@/utils/allocation';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

/**
 * Props for ActiveAllocationListView component
 * @property {Asset[]} allocations - Array of allocated asset entities
 * @property {boolean} [isPending] - Whether a filter or search transition is pending
 */
export interface ActiveAllocationsListViewProps {
  allocations: Asset[];
  isPending?: boolean;
}

/**
 * @description: Renders a dense tabular list view of currently active asset allocations
 * @param {ActiveAllocationsListViewProps} props - Component properties containing allocated assets and pending status
 * @returns {React.ReactElement} Active allocations list view table JSX
 */
export const ActiveAllocationListView: React.FC<ActiveAllocationsListViewProps> = ({
  allocations,
  isPending = false,
}) => {
  const { t: translateAllocations } = useTranslation(
    ACTIVE_ALLOCATION_LIST_TRANSLATIONS.NAMESPACES.ALLOCATION,
  );
  const { t: translateEmployees } = useTranslation(
    ACTIVE_ALLOCATION_LIST_TRANSLATIONS.NAMESPACES.EMPLOYEE,
  );
  const { t: translateAssets } = useTranslation(
    ACTIVE_ALLOCATION_LIST_TRANSLATIONS.NAMESPACES.ASSET,
  );
  const employees = useEmployeeStore((state) => state.employees);
  const navigate = useSafeNavigate();

  const [selectedAllocation, setSelectedAllocation] = useState<{
    asset: Asset;
    allocationId: string;
  } | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  /**
   * @description: Open allocation details modal for selected asset and allocation
   * @param {Asset} asset - The allocated asset
   * @param {string} allocationId - The allocation identifier
   * @returns {void}
   */
  const handleOpenDetails = (asset: Asset, allocationId: string) => {
    setSelectedAllocation({ asset, allocationId });
    setIsDetailsOpen(true);
  };

  return (
    <div
      className={cn(
        'overflow-x-auto select-none transition-opacity duration-150',
        isPending && 'opacity-65',
      )}
      data-testid={ACTIVE_ALLOCATION_LIST_TEST_IDS.VIEW}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-transparent hover:bg-transparent">
            <TableHead className="w-[120px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pl-4">
              {translateAllocations(
                ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_ALLOCATION_ID,
                {
                  defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.ALLOCATION_ID,
                },
              )}
            </TableHead>
            <TableHead className="min-w-[170px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_ASSET, {
                defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.ASSET,
              })}
            </TableHead>
            <TableHead className="min-w-[170px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(
                ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_ASSIGNED_EMPLOYEE,
                {
                  defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.ASSIGNED_EMPLOYEE,
                },
              )}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_DEPARTMENT, {
                defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.DEPARTMENT,
              })}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_LOCATION, {
                defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.LOCATION,
              })}
            </TableHead>
            <TableHead className="w-[110px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_STATUS, {
                defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.STATUS,
              })}
            </TableHead>
            <TableHead className="w-[120px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateAllocations(
                ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_ALLOCATED_DATE,
                {
                  defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.ALLOCATED_DATE,
                },
              )}
            </TableHead>
            <TableHead
              className={cn(
                'w-[70px] text-right font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pr-4',
                STICKY_ACTION_HEADER_CLASS,
              )}
            >
              {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.COLUMNS_ACTIONS, {
                defaultValue: ACTIVE_ALLOCATION_LIST_COLUMNS.ACTIONS,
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
              ACTIVE_ALLOCATION_LIST_DEFAULTS.EMPLOYEE_NAME,
            );
            const department = resolveDepartment(
              asset,
              assignedEmp,
              ACTIVE_ALLOCATION_LIST_DEFAULTS.DEPARTMENT,
            );
            const employeeCode = resolveEmployeeCode(
              asset,
              assignedEmp,
              ACTIVE_ALLOCATION_LIST_DEFAULTS.EMPLOYEE_CODE,
            );
            const allocatedDate = formatDate(
              asset.assignedTo?.assignedDate || asset.createdAt,
              ACTIVE_ALLOCATION_LIST_DEFAULTS.DATE,
            );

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

                {/* Asset Name & Tag */}
                <TableCell className="text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <AssetDeviceIcon category={asset.category} name={asset.name} />
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          void navigate(
                            `${ACTIVE_ALLOCATION_LIST_ROUTES.ASSETS}/${asset.assetId || asset.id}`,
                          )
                        }
                        className="font-bold text-slate-900 dark:text-white hover:text-primary transition-colors text-left cursor-pointer block"
                      >
                        {asset.name}
                      </button>
                      <div className="text-[11px] text-slate-400">
                        <button
                          type="button"
                          onClick={() =>
                            void navigate(
                              `${ACTIVE_ALLOCATION_LIST_ROUTES.ASSETS}/${asset.assetId || asset.id}`,
                            )
                          }
                          className="font-mono hover:text-primary hover:underline"
                        >
                          {asset.assetId}
                        </button>
                        {asset.model ? ` • ${asset.model}` : ''}
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Assigned Employee with Initials Fallback (No External Avatars) */}
                <TableCell className="text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-primary text-primary-foreground shadow-2xs">
                      {getInitials(employeeName)}
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          const targetId =
                            assignedEmp?.employeeId ||
                            assignedEmp?.id ||
                            asset.assignedTo?.employeeId ||
                            asset.assignedTo?.id ||
                            employeeCode;
                          if (targetId) {
                            void navigate(`${ACTIVE_ALLOCATION_LIST_ROUTES.EMPLOYEES}/${targetId}`);
                          }
                        }}
                        className="font-semibold text-slate-800 dark:text-slate-200 hover:text-primary transition-colors text-left cursor-pointer block"
                      >
                        {employeeName}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const targetId =
                            assignedEmp?.employeeId ||
                            assignedEmp?.id ||
                            asset.assignedTo?.employeeId ||
                            asset.assignedTo?.id ||
                            employeeCode;
                          if (targetId) {
                            void navigate(`${ACTIVE_ALLOCATION_LIST_ROUTES.EMPLOYEES}/${targetId}`);
                          }
                        }}
                        className="text-[11px] text-slate-400 font-mono hover:text-primary hover:underline block text-left cursor-pointer"
                      >
                        {employeeCode}
                      </button>
                    </div>
                  </div>
                </TableCell>

                {/* Department */}
                <TableCell className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                    {translateEmployees(
                      `${ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.DEPARTMENTS_PREFIX}${department}`,
                      { defaultValue: department },
                    )}
                  </span>
                </TableCell>

                {/* Location */}
                <TableCell className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
                  {translateAssets(
                    `${ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.LOCATIONS_PREFIX}${asset.location}`,
                    { defaultValue: asset.location },
                  )}
                </TableCell>

                {/* Status Badge */}
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/50">
                    <span className="size-1.5 rounded-full bg-emerald-500 mr-1.5" />
                    {translateAllocations(ACTIVE_ALLOCATION_LIST_TRANSLATIONS.KEYS.STATUS_ACTIVE, {
                      defaultValue: ACTIVE_ALLOCATION_LIST_DEFAULTS.STATUS_ACTIVE,
                    })}
                  </span>
                </TableCell>

                {/* Allocated Date */}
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

export const ActiveAllocationsListView = ActiveAllocationListView;
export default ActiveAllocationListView;
