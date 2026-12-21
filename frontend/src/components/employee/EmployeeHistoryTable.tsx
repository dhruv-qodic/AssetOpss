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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Eye, Clock, Package } from 'lucide-react';
import type { HistoryRecord } from '@/types/activity';
import { useActivityStore } from '@/store/useActivityStore';
import { formatRelativeTime, formatDateTime } from '@/utils/date';
import { getActivityStyle } from '@/utils/activityStyles';
import { cn } from '@/lib/utils';
import { Pagination } from '@/components/common/Pagination';
import EmptyState from '@/components/common/EmptyState';
import { EMPLOYEE_HISTORY_CONSTANTS } from '@/components/employee/constants/EmployeeHistory.constants';
import EmployeeHistoryDetailModal from '@/components/employee/EmployeeHistoryDetailModal';

/**
 * Props for EmployeeHistoryTable component
 * @property {HistoryRecord[]} records - Array of activity records to render in the table
 * @property {() => void} onClearFilters - Callback invoked when empty state clear filter is clicked
 * @property {boolean} [isPending] - Whether a background transition or filter update is in progress
 */
export interface EmployeeHistoryTableProps {
  records: HistoryRecord[];
  onClearFilters: () => void;
  isPending?: boolean;
}

/**
 * @description: Resolves Tailwind CSS classes for action badge color variants
 * @param {string} variant: Color variant identifier
 * @returns {string} Tailwind CSS class name string
 */
const getBadgeClasses = (variant: string) => {
  switch (variant) {
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.EMERALD:
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60';
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.BLUE:
      return 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border border-primary/20 dark:border-primary/30';
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.INDIGO:
      return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60';
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.AMBER:
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60';
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.ROSE:
      return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60';
    case EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.PURPLE:
      return 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/60';
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60';
  }
};

/**
 * @description: Paginated data table displaying employee activity history logs with entity, action badge, and detail modal
 * @param {EmployeeHistoryTableProps} props - Component properties
 * @returns {JSX.Element} Employee history table component JSX
 */
export const EmployeeHistoryTable: React.FC<EmployeeHistoryTableProps> = ({
  records,
  onClearFilters,
  isPending = false,
}) => {
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = EMPLOYEE_HISTORY_CONSTANTS.PAGINATION.PAGE_SIZE;
  const totalFiltered = records.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = totalFiltered === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalFiltered);

  const paginatedRecords = records.slice((safePage - 1) * pageSize, safePage * pageSize);

  /**
   * @description: Opens the audit detail modal for a selected history record and marks it as read
   * @param {HistoryRecord} record: History item to view
   * @returns {void}
   */
  const handleOpenDetail = (record: HistoryRecord) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
    if (record.isUnread) {
      useActivityStore.getState().markAsRead(record.id);
    }
  };

  if (records.length === 0) {
    return (
      <div
        data-testid="employee-history-empty"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
      >
        <EmptyState
          icon={Package}
          title={EMPLOYEE_HISTORY_CONSTANTS.EMPTY_STATE.TITLE}
          description={EMPLOYEE_HISTORY_CONSTANTS.EMPTY_STATE.DESCRIPTION}
          actionLabel={EMPLOYEE_HISTORY_CONSTANTS.EMPTY_STATE.ACTION_LABEL}
          onAction={onClearFilters}
        />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-4 text-left" data-testid="employee-history-table">
        {/* Table Container */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div
            className={cn(
              'overflow-x-auto select-none custom-scrollbar transition-opacity duration-150',
              isPending && 'opacity-65',
            )}
          >
            <Table>
              <TableHeader>
                <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50/50">
                  <TableHead className="w-[110px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pl-4">
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.LOG_ID}
                  </TableHead>
                  <TableHead className="min-w-[260px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.ACTION_EVENT}
                  </TableHead>
                  <TableHead className="min-w-[180px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.TARGET_ENTITY}
                  </TableHead>
                  <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.CATEGORY}
                  </TableHead>
                  <TableHead className="w-[140px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.TIMESTAMP}
                  </TableHead>
                  <TableHead
                    className={cn(
                      'w-[80px] text-right font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pr-4',
                      STICKY_ACTION_HEADER_CLASS,
                    )}
                  >
                    {EMPLOYEE_HISTORY_CONSTANTS.HEADERS.ACTIONS}
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedRecords.map((item) => {
                  const actionIcon = getActivityStyle(item.actionType);
                  const ActionIcon = actionIcon.icon;
                  const badgeVariant =
                    item.statusBadge?.variant || EMPLOYEE_HISTORY_CONSTANTS.BADGE_VARIANTS.SLATE;
                  const badgeLabel =
                    item.statusBadge?.label ||
                    item.badge ||
                    item.action ||
                    EMPLOYEE_HISTORY_CONSTANTS.TABLE.DEFAULT_BADGE;
                  const badgeClass = getBadgeClasses(badgeVariant);

                  return (
                    <TableRow
                      key={item.id}
                      onClick={() => handleOpenDetail(item)}
                      className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60 cursor-pointer"
                      data-testid={`employee-history-row-${item.id}`}
                    >
                      {/* Log ID */}
                      <TableCell className="pl-4 align-middle">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleOpenDetail(item);
                          }}
                          className="font-mono text-xs sm:text-sm font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                        >
                          {item.id}
                        </button>
                      </TableCell>

                      {/* Action & Event Description */}
                      <TableCell className="text-xs sm:text-sm">
                        <div className="flex items-start gap-3 py-0.5">
                          <div
                            className={cn(
                              'p-2 rounded-xl shrink-0 mt-0.5 group-hover:scale-105 transition-transform',
                              actionIcon.bg,
                            )}
                          >
                            <ActionIcon className="size-4" />
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-slate-900 dark:text-white truncate">
                                {item.title}
                              </p>
                              <span
                                className={cn(
                                  'text-[10px] font-semibold px-2 py-0.2 rounded-full shrink-0',
                                  badgeClass,
                                )}
                              >
                                {badgeLabel}
                              </span>
                              {item.isUnread && (
                                <span
                                  title={EMPLOYEE_HISTORY_CONSTANTS.TABLE.UNREAD_TOOLTIP}
                                  className="size-2 rounded-full bg-primary animate-pulse shrink-0"
                                />
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Target Entity */}
                      <TableCell className="text-xs sm:text-sm align-middle">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {item.entityName}
                          </p>
                          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 block">
                            {item.entityId}
                          </span>
                        </div>
                      </TableCell>

                      {/* Category */}
                      <TableCell className="text-xs align-middle">
                        <span className="capitalize font-medium text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                          {item.category === EMPLOYEE_HISTORY_CONSTANTS.CATEGORIES.ASSET
                            ? EMPLOYEE_HISTORY_CONSTANTS.TABLE.CATEGORY_ASSET
                            : item.category === EMPLOYEE_HISTORY_CONSTANTS.CATEGORIES.ALLOCATION
                              ? EMPLOYEE_HISTORY_CONSTANTS.TABLE.CATEGORY_CUSTODY
                              : EMPLOYEE_HISTORY_CONSTANTS.TABLE.CATEGORY_PROFILE}
                        </span>
                      </TableCell>

                      {/* Date & Time */}
                      <TableCell className="text-xs text-slate-500 dark:text-slate-400 align-middle">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <div className="flex items-center gap-1.5 cursor-help">
                                <Clock className="size-3 text-slate-400 shrink-0" />
                                <span className="truncate">
                                  {formatRelativeTime(item.timestamp)}
                                </span>
                              </div>
                            }
                          />
                          <TooltipContent side="top">
                            <p className="text-xs">{formatDateTime(item.timestamp)}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>

                      {/* Details Action Button */}
                      <TableCell
                        className={cn('text-right pr-4 align-middle', STICKY_ACTION_CELL_CLASS)}
                      >
                        <Tooltip>
                          <TooltipTrigger
                            type="button"
                            data-testid={`view-detail-btn-${item.id}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleOpenDetail(item);
                            }}
                            className="size-8 inline-flex items-center justify-center rounded-lg hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer text-slate-500"
                            aria-label={EMPLOYEE_HISTORY_CONSTANTS.TABLE.VIEW_DETAILS_ARIA(item.id)}
                          >
                            <Eye className="size-4" />
                          </TooltipTrigger>
                          <TooltipContent side="left">
                            <p className="text-xs">
                              {EMPLOYEE_HISTORY_CONSTANTS.TABLE.VIEW_DETAILS_TOOLTIP}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Pagination */}
        {totalFiltered > pageSize && (
          <div className="pt-2">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalFiltered={totalFiltered}
              startIndex={startIndex}
              endIndex={endIndex}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        )}

        {/* Detail Modal */}
        <EmployeeHistoryDetailModal
          record={selectedRecord}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRecord(null);
          }}
        />
      </div>
    </TooltipProvider>
  );
};

export default EmployeeHistoryTable;
