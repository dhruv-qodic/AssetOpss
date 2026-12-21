import React, { useState, useTransition } from 'react';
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
import { User, Laptop, Clock, Eye, Package } from 'lucide-react';
import type { HistoryRecord } from '@/types/activity';
import { useActivityStore } from '@/store/useActivityStore';
import { formatRelativeTime, formatDateTime } from '@/utils/date';
import { getActivityStyle } from '@/utils/activityStyles';
import { cn } from '@/lib/utils';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import HistoryDetailModal from '@/components/history/HistoryDetailModal';
import { Pagination } from '@/components/common/Pagination';
import EmptyState from '@/components/common/EmptyState';
import { HISTORY_TABLE_CONSTANTS } from '@/components/history/constants/HistoryTable.constants';

/**
 * Props for HistoryTable component
 * @property {HistoryRecord[]} records - Array of history log records to display in the table
 * @property {() => void} onClearFilters - Callback invoked to reset active filter selections
 * @property {boolean} [isPending] - Indicates if a concurrent filter transition is pending
 */
export interface HistoryTableProps {
  records: HistoryRecord[];
  onClearFilters: () => void;
  isPending?: boolean;
}

/**
 * @description: Resolves Tailwind CSS classes for action badge color variants
 * @param {string} variant - Color variant identifier
 * @returns {string} Tailwind CSS class name string
 */
const getBadgeClasses = (variant: string) => {
  switch (variant) {
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.EMERALD:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.emerald;
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.BLUE:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.blue;
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.INDIGO:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.indigo;
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.AMBER:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.amber;
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.ROSE:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.rose;
    case HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.PURPLE:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.purple;
    default:
      return HISTORY_TABLE_CONSTANTS.BADGE_CLASSES.slate;
  }
};

/**
 * @description: Paginated data table displaying audit logs with entity, user, category badge, and detail modal
 * @param {HistoryTableProps} props - Component properties for the history table
 * @returns {React.ReactElement} History table component JSX
 */
export const HistoryTable: React.FC<HistoryTableProps> = ({
  records,
  onClearFilters,
  isPending = false,
}) => {
  const { t: translateHistory } = useTranslation(HISTORY_TABLE_CONSTANTS.I18N_NAMESPACES.HISTORY);
  const { t: translateEmployees } = useTranslation(
    HISTORY_TABLE_CONSTANTS.I18N_NAMESPACES.EMPLOYEE,
  );
  const { t: translateAssets } = useTranslation(HISTORY_TABLE_CONSTANTS.I18N_NAMESPACES.ASSET);
  const navigate = useSafeNavigate();

  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPagePending, startPageTransition] = useTransition();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = HISTORY_TABLE_CONSTANTS.PAGINATION.PAGE_SIZE;
  const totalFiltered = records.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = totalFiltered === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalFiltered);

  const paginatedRecords = records.slice((safePage - 1) * pageSize, safePage * pageSize);

  /**
   * @description: Handles page transition when navigating between pagination pages
   * @param {number} newPage - Target page index number
   * @returns {void}
   */
  const handlePageChange = (newPage: number) => {
    startPageTransition(() => {
      setCurrentPage(newPage);
    });
  };

  /**
   * @description: Opens the audit detail modal for a selected history record and marks it as read
   * @param {HistoryRecord} record - History item to view
   * @returns {void}
   */
  const handleOpenDetail = (record: HistoryRecord) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
    if (record.isUnread) {
      useActivityStore.getState().markAsRead(record.id);
    }
  };

  /**
   * @description: Navigates to the corresponding asset or employee detail page for the given history record
   * @param {HistoryRecord} item - History log record targeted for navigation
   * @param {React.MouseEvent} event - Synthetic mouse click event to stop propagation
   * @returns {void}
   */
  const handleNavigateToEntity = (item: HistoryRecord, event: React.MouseEvent) => {
    event.stopPropagation();
    if (
      item.entityType === HISTORY_TABLE_CONSTANTS.LABELS.ENTITY_TYPE_ASSET ||
      item.category === HISTORY_TABLE_CONSTANTS.CATEGORIES.ASSET
    ) {
      void navigate(`${HISTORY_TABLE_CONSTANTS.ROUTES.ASSETS}/${item.entityId}`);
    } else {
      void navigate(`${HISTORY_TABLE_CONSTANTS.ROUTES.EMPLOYEES}/${item.entityId}`);
    }
  };

  if (records.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <EmptyState
          icon={Package}
          title={translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.EMPTY_TITLE, {
            defaultValue: HISTORY_TABLE_CONSTANTS.EMPTY_STATE.TITLE,
          })}
          description={translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.EMPTY_DESCRIPTION, {
            defaultValue: HISTORY_TABLE_CONSTANTS.EMPTY_STATE.DESCRIPTION,
          })}
          actionLabel={translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.CLEAR_FILTERS, {
            defaultValue: HISTORY_TABLE_CONSTANTS.EMPTY_STATE.ACTION_LABEL,
          })}
          onAction={onClearFilters}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div
          className={cn(
            'overflow-x-auto select-none custom-scrollbar transition-opacity duration-150',
            (isPending || isPagePending) && 'opacity-65',
          )}
          data-testid={HISTORY_TABLE_CONSTANTS.TEST_IDS.TABLE_CONTAINER}
        >
          <Table>
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50/50">
                <TableHead className="w-[110px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pl-4">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_LOG_ID, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.LOG_ID,
                  })}
                </TableHead>
                <TableHead className="min-w-[260px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_ACTION, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.ACTION_EVENT,
                  })}
                </TableHead>
                <TableHead className="min-w-[180px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_ENTITY, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.TARGET_ENTITY,
                  })}
                </TableHead>
                <TableHead className="w-[140px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_DEPARTMENT, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.DEPARTMENT,
                  })}
                </TableHead>
                <TableHead className="min-w-[160px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_ACTOR, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.EXECUTED_BY,
                  })}
                </TableHead>
                <TableHead className="w-[140px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_TIMESTAMP, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.TIMESTAMP,
                  })}
                </TableHead>
                <TableHead
                  className={cn(
                    'w-[80px] text-right font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm pr-4',
                    STICKY_ACTION_HEADER_CLASS,
                  )}
                >
                  {translateHistory(HISTORY_TABLE_CONSTANTS.I18N_KEYS.COLUMNS_ACTIONS, {
                    defaultValue: HISTORY_TABLE_CONSTANTS.HEADERS.DETAILS,
                  })}
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedRecords.map((item) => {
                const actionIcon = getActivityStyle(item.actionType);
                const ActionIcon = actionIcon.icon;
                const badgeVariant =
                  item.statusBadge?.variant || HISTORY_TABLE_CONSTANTS.BADGE_VARIANTS.SLATE;
                const rawBadgeLabel =
                  item.statusBadge?.label ||
                  item.badge ||
                  item.action ||
                  HISTORY_TABLE_CONSTANTS.LABELS.DEFAULT_BADGE;
                const badgeLabel = translateHistory(
                  `${HISTORY_TABLE_CONSTANTS.I18N_KEYS.ACTIONS_MAP_PREFIX}${rawBadgeLabel.toLowerCase()}`,
                  {
                    defaultValue: rawBadgeLabel,
                  },
                );
                const badgeClass = getBadgeClasses(badgeVariant);

                const actorName = item.actor.name;
                const actorRole = item.actor.role;
                const actorRoleDisplay = translateHistory(
                  `${HISTORY_TABLE_CONSTANTS.I18N_KEYS.ACTOR_ROLES_PREFIX}${actorRole}`,
                  {
                    defaultValue: actorRole,
                  },
                );
                const actorInitials = item.actor.avatarInitials;

                const departmentDisplay = item.department
                  ? translateEmployees(
                      `${HISTORY_TABLE_CONSTANTS.I18N_KEYS.DEPARTMENTS_PREFIX}${item.department}`,
                      {
                        defaultValue: translateAssets(
                          `${HISTORY_TABLE_CONSTANTS.I18N_KEYS.LOCATIONS_PREFIX}${item.department}`,
                          {
                            defaultValue: item.department,
                          },
                        ),
                      },
                    )
                  : null;

                return (
                  <TableRow
                    key={item.id}
                    onClick={() => handleOpenDetail(item)}
                    className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60 cursor-pointer"
                  >
                    {/* Log ID */}
                    <TableCell className="pl-4 align-middle">
                      <button
                        type="button"
                        data-testid={`${HISTORY_TABLE_CONSTANTS.TEST_IDS.LOG_ID_PREFIX}${item.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenDetail(item);
                        }}
                        className="font-mono text-xs sm:text-sm font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                      >
                        {item.logCode || item.id}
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
                                title={HISTORY_TABLE_CONSTANTS.LABELS.UNREAD_TITLE}
                                className="size-2 rounded-full bg-blue-500 animate-pulse shrink-0"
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
                    <TableCell className="text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        {item.entityType === HISTORY_TABLE_CONSTANTS.LABELS.ENTITY_TYPE_ASSET ? (
                          <Laptop className="size-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <User className="size-3.5 text-slate-400 shrink-0" />
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={(event) => handleNavigateToEntity(item, event)}
                            className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px] hover:text-primary transition-colors text-left cursor-pointer block"
                          >
                            {item.entityName}
                          </button>
                          <button
                            type="button"
                            onClick={(event) => handleNavigateToEntity(item, event)}
                            className="text-[10px] font-mono text-slate-400 hover:text-primary hover:underline block text-left cursor-pointer"
                          >
                            {item.entityId}
                          </button>
                        </div>
                      </div>
                    </TableCell>

                    {/* Department */}
                    <TableCell className="text-slate-600 dark:text-slate-400 text-xs">
                      {departmentDisplay ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                          {departmentDisplay}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">
                          {HISTORY_TABLE_CONSTANTS.LABELS.DEFAULT_DEPARTMENT}
                        </span>
                      )}
                    </TableCell>

                    {/* Executed By (Actor) */}
                    <TableCell className="text-xs">
                      <div className="flex items-center gap-2">
                        <div className="size-7 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                          {actorInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {actorName}
                          </p>
                          <span className="text-[10px] text-slate-400 truncate block">
                            {actorRoleDisplay}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Timestamp */}
                    <TableCell className="text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
                      <div
                        className="flex items-center gap-1.5"
                        title={formatDateTime(item.timestamp)}
                      >
                        <Clock className="size-3 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>
                    </TableCell>

                    {/* Details Action Button */}
                    <TableCell className={cn('text-right pr-4', STICKY_ACTION_CELL_CLASS)}>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenDetail(item);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                        title={translateHistory(
                          HISTORY_TABLE_CONSTANTS.I18N_KEYS.ACTIONS_VIEW_DETAILS,
                          {
                            defaultValue: HISTORY_TABLE_CONSTANTS.LABELS.VIEW_DETAILS_TITLE,
                          },
                        )}
                        aria-label={HISTORY_TABLE_CONSTANTS.ARIA_LABELS.viewDetailsForLog(item.id)}
                      >
                        <Eye className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {totalFiltered > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4">
          <Pagination
            totalFiltered={totalFiltered}
            startIndex={startIndex}
            endIndex={endIndex}
            totalPages={totalPages}
            currentPage={safePage}
            onPageChange={handlePageChange}
            isPending={isPending || isPagePending}
            entityLabel={translateHistory(
              HISTORY_TABLE_CONSTANTS.I18N_KEYS.PAGINATION_HISTORY_LOGS,
              {
                defaultValue: HISTORY_TABLE_CONSTANTS.LABELS.ENTITY_LABEL,
              },
            )}
          />
        </div>
      )}

      {/* Detail Modal */}
      <HistoryDetailModal
        record={selectedRecord}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedRecord(null);
        }}
      />
    </div>
  );
};

export default HistoryTable;
