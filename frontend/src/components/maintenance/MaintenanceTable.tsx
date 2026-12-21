import React from 'react';
import { useTranslation } from 'react-i18next';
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
import { Wrench, Calendar, AlertCircle } from 'lucide-react';
import type { MaintenanceTicket } from '@/types/maintenance';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { MaintenanceStatusBadge } from '@/components/maintenance/MaintenanceStatusBadge';
import { MaintenancePriorityBadge } from '@/components/maintenance/MaintenancePriorityBadge';
import { MaintenanceRowActions } from '@/components/maintenance/MaintenanceRowActions';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/utils/date';
import { useCurrency } from '@/hooks/useCurrency';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { MAINTENANCE_TABLE_CONSTANTS } from '@/components/maintenance/constants/MaintenanceTable.constants';
import { cn } from '@/lib/utils';

/**
 * Props interface for MaintenanceTable component
 * @property {MaintenanceTicket[]} tickets - Array of maintenance ticket records to display
 * @property {boolean} [isLoading=false] - Whether ticket data is currently being fetched
 * @property {string | null} [error=null] - Error message string if ticket retrieval failed
 * @property {() => void} [onRetry] - Callback invoked when the user requests to retry after an error
 * @property {() => void} [onClearFilters] - Callback invoked to reset filters from empty search state
 * @property {() => void} [onCreateTicket] - Callback invoked to open the ticket creation modal
 * @property {boolean} [isFiltered=false] - Whether filters are actively applied to the ticket list
 */
export interface MaintenanceTableProps {
  tickets: MaintenanceTicket[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onCreateTicket?: () => void;
  isFiltered?: boolean;
}

/**
 * @description: Data table rendering maintenance repair tickets with associated device icons, statuses, and row actions
 * @param {MaintenanceTableProps} props - Component properties with tickets and action handlers
 * @returns {React.ReactElement} Maintenance tickets table component JSX
 */
export const MaintenanceTable: React.FC<MaintenanceTableProps> = ({
  tickets,
  isLoading = false,
  error = null,
  onRetry,
  onClearFilters,
  onCreateTicket,
  isFiltered = false,
}) => {
  const { t: translateMaintenance } = useTranslation(
    MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.NAMESPACE,
  );
  const { format } = useCurrency();
  const navigate = useSafeNavigate();
  const openDetailsModal = useMaintenanceStore((state) => state.openDetailsModal);
  const getDisplayAssetId = useMaintenanceStore((state) => state.getDisplayAssetId);
  const assets = useAssetStore((state) => state.assets);

  // 1. Loading State
  if (isLoading) {
    return (
      <LoadingState
        icon={Wrench}
        title={translateMaintenance(
          MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_LOADING_TITLE,
          {
            defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.LOADING_TITLE,
          },
        )}
        description={translateMaintenance(
          MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_LOADING_DESC,
          {
            defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.LOADING_DESC,
          },
        )}
        className="py-16"
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState
        title={translateMaintenance(
          MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_ERROR_TITLE,
          {
            defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.ERROR_TITLE,
          },
        )}
        message={error}
        onRetry={onRetry}
        className="py-16"
      />
    );
  }

  // 3. Empty State
  if (tickets.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title={
          isFiltered
            ? translateMaintenance(
                MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_EMPTY_FILTERED_TITLE,
                {
                  defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.EMPTY_FILTERED_TITLE,
                },
              )
            : translateMaintenance(
                MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_EMPTY_TITLE,
                {
                  defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.EMPTY_TITLE,
                },
              )
        }
        description={
          isFiltered
            ? translateMaintenance(
                MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_EMPTY_FILTERED_DESC,
                {
                  defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.EMPTY_FILTERED_DESC,
                },
              )
            : translateMaintenance(
                MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_EMPTY_DESC,
                {
                  defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.EMPTY_DESC,
                },
              )
        }
        secondaryActionLabel={
          isFiltered
            ? translateMaintenance(
                MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_CLEAR_FILTERS,
                {
                  defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.CLEAR_FILTERS,
                },
              )
            : undefined
        }
        onSecondaryAction={onClearFilters}
        actionLabel={translateMaintenance(
          MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.STATES_CREATE_ACTION,
          {
            defaultValue: MAINTENANCE_TABLE_CONSTANTS.STATES.CREATE_ACTION,
          },
        )}
        onAction={() => onCreateTicket?.()}
        className="py-16"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-50/60">
            {/* 1. Ticket ID */}
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pl-4">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_TICKET_ID, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.TICKET_ID,
              })}
            </TableHead>

            {/* 2. Asset */}
            <TableHead className="min-w-[190px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_ASSET, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.ASSET,
              })}
            </TableHead>

            {/* 3. Title */}
            <TableHead className="min-w-[240px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_TITLE, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.TITLE,
              })}
            </TableHead>

            {/* 4. Due Date */}
            <TableHead className="min-w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_DUE_DATE, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.DUE_DATE,
              })}
            </TableHead>

            {/* 5. Cost */}
            <TableHead className="w-[110px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm text-right">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_COST, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.COST,
              })}
            </TableHead>

            {/* 6. Status */}
            <TableHead className="w-[140px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_STATUS, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.STATUS,
              })}
            </TableHead>

            {/* 7. Actions */}
            <TableHead
              className={cn(
                'w-[80px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm text-right pr-4',
                STICKY_ACTION_HEADER_CLASS,
              )}
            >
              {translateMaintenance(MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_ACTIONS, {
                defaultValue: MAINTENANCE_TABLE_CONSTANTS.COLUMNS.ACTIONS,
              })}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {tickets.map((ticket) => {
            const isTicketOverdue =
              (ticket.status as string) === MAINTENANCE_TABLE_CONSTANTS.STATUSES.OVERDUE ||
              (ticket.status !== MAINTENANCE_TABLE_CONSTANTS.STATUSES.COMPLETED &&
                ticket.status !== MAINTENANCE_TABLE_CONSTANTS.STATUSES.CANCELLED &&
                new Date(ticket.dueDate).getTime() < Date.now());

            return (
              <TableRow
                key={ticket.id}
                className="group border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
              >
                {/* 1. Ticket ID */}
                <TableCell className="pl-4 py-3.5 align-middle">
                  <button
                    type="button"
                    onClick={() => openDetailsModal(ticket)}
                    className="font-mono text-xs font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    {ticket.ticketId}
                  </button>
                </TableCell>

                {/* 2. Asset */}
                <TableCell className="py-3.5 align-middle">
                  {(() => {
                    const matchedAsset = assets.find(
                      (asset) => asset.id === ticket.assetId || asset.assetId === ticket.assetId,
                    );
                    const displayAssetId =
                      matchedAsset?.assetId || ticket.assetDisplayId || getDisplayAssetId(ticket);

                    return (
                      <div className="flex items-center gap-3">
                        <AssetDeviceIcon
                          category={
                            ticket.assetCategory || MAINTENANCE_TABLE_CONSTANTS.FALLBACK_CATEGORY
                          }
                          name={ticket.assetName}
                        />
                        <div className="flex flex-col text-left min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              const targetId =
                                displayAssetId ||
                                matchedAsset?.assetId ||
                                matchedAsset?.id ||
                                ticket.assetId;
                              if (targetId) {
                                void navigate(
                                  MAINTENANCE_TABLE_CONSTANTS.ROUTES.ASSET_DETAILS(targetId),
                                );
                              }
                            }}
                            className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-tight truncate hover:text-primary transition-colors text-left cursor-pointer"
                          >
                            {ticket.assetName}
                          </button>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const targetId =
                                  displayAssetId ||
                                  matchedAsset?.assetId ||
                                  matchedAsset?.id ||
                                  ticket.assetId;
                                if (targetId) {
                                  void navigate(
                                    MAINTENANCE_TABLE_CONSTANTS.ROUTES.ASSET_DETAILS(targetId),
                                  );
                                }
                              }}
                              className="font-mono text-[10px] text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer"
                            >
                              {displayAssetId}
                            </button>
                            <span>{MAINTENANCE_TABLE_CONSTANTS.BULLET_SEPARATOR}</span>
                            <span>{ticket.assetCategory}</span>
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </TableCell>

                {/* 3. Title */}
                <TableCell className="py-3.5 align-middle">
                  <div className="flex flex-col text-left max-w-md">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openDetailsModal(ticket)}
                        className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-tight hover:text-primary transition-colors text-left line-clamp-1 cursor-pointer"
                      >
                        {ticket.title}
                      </button>
                      {ticket.priority && (
                        <MaintenancePriorityBadge priority={ticket.priority} className="shrink-0" />
                      )}
                    </div>
                    {ticket.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {ticket.description}
                      </p>
                    )}
                  </div>
                </TableCell>

                {/* 4. Due Date */}
                <TableCell className="py-3.5 align-middle">
                  <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <Calendar className="size-3.5 text-slate-400 shrink-0" />
                    <span
                      className={cn(
                        isTicketOverdue && 'text-rose-600 dark:text-rose-400 font-semibold',
                      )}
                    >
                      {formatDate(ticket.dueDate)}
                    </span>
                    {isTicketOverdue &&
                      ticket.status !== MAINTENANCE_TABLE_CONSTANTS.STATUSES.COMPLETED && (
                        <span
                          title={translateMaintenance(
                            MAINTENANCE_TABLE_CONSTANTS.TRANSLATIONS.KEYS.TABLE_OVERDUE_TOOLTIP,
                            {
                              defaultValue: MAINTENANCE_TABLE_CONSTANTS.OVERDUE_TOOLTIP,
                            },
                          )}
                        >
                          <AlertCircle className="size-3 text-rose-500 fill-rose-100 dark:fill-rose-950/50 shrink-0" />
                        </span>
                      )}
                  </div>
                </TableCell>

                {/* 5. Cost */}
                <TableCell className="py-3.5 align-middle text-right">
                  {ticket.cost != null && ticket.cost > 0 ? (
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-mono">
                      {format(ticket.cost)}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">
                      {MAINTENANCE_TABLE_CONSTANTS.FALLBACK_DASH}
                    </span>
                  )}
                </TableCell>

                {/* 6. Status */}
                <TableCell className="py-3.5 align-middle">
                  <MaintenanceStatusBadge
                    status={
                      isTicketOverdue ? MAINTENANCE_TABLE_CONSTANTS.STATUSES.OVERDUE : ticket.status
                    }
                  />
                </TableCell>

                {/* 7. Actions */}
                <TableCell
                  className={cn('py-3.5 pr-4 align-middle text-right', STICKY_ACTION_CELL_CLASS)}
                >
                  <MaintenanceRowActions ticket={ticket} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default MaintenanceTable;
