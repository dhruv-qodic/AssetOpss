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
import {
  Calendar,
  Copy,
  Check,
  PackagePlus,
  Headphones,
  Wrench,
  RotateCcw,
  Sparkles,
  Laptop,
  AlertCircle,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Trash2,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
} from '@/types/employeePortal';
import { RequestLifecycleIndicators } from '@/components/common/RequestLifecycleIndicators';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  EMPLOYEE_REQUEST_STATUS_BADGE_CONFIG,
  EMPLOYEE_REQUEST_TYPE_LABELS,
  EMPLOYEE_REQUEST_PRIORITY_BADGES,
} from '@/components/employee/constants/EmployeeRequestCard.constants';
import {
  EMPLOYEE_REQUEST_TABLE_CONSTANTS,
  type RequestSortField,
  type SortDirection,
} from '@/components/employee/constants/EmployeeRequestTable.constants';

export type { RequestSortField, SortDirection };

/**
 * Props for EmployeeRequestTable component
 * @property {EmployeeAssetRequest[]} requests - Array of request records to display
 * @property {(request: EmployeeAssetRequest) => void} onViewDetails - Callback to view request detail modal
 * @property {(request: EmployeeAssetRequest) => void} [onDeleteRequest] - Optional callback to delete request
 * @property {RequestSortField | null} [sortField] - Currently sorted column field
 * @property {SortDirection} [sortDirection] - Sort direction ('asc' or 'desc')
 * @property {(field: RequestSortField) => void} [onSort] - Callback to toggle sorting on a column
 */
export interface EmployeeRequestTableProps {
  requests: EmployeeAssetRequest[];
  onViewDetails: (request: EmployeeAssetRequest) => void;
  onDeleteRequest?: (request: EmployeeAssetRequest) => void;
  sortField?: RequestSortField | null;
  sortDirection?: SortDirection;
  onSort?: (field: RequestSortField) => void;
}

/**
 * Resolves status badge styling configuration
 * @param {EmployeeRequestStatus} status - Request status
 * @returns {object} Badge styling configuration
 */
const getStatusBadge = (status: EmployeeRequestStatus) => {
  return EMPLOYEE_REQUEST_STATUS_BADGE_CONFIG[status];
};

/**
 * Resolves request type configuration including label and icon
 * @param {EmployeeRequestType} type - Request workflow type
 * @returns {object} Type styling configuration
 */
const getTypeConfig = (type: EmployeeRequestType) => {
  switch (type) {
    case EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.NEW_HARDWARE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.NEW_HARDWARE,
        icon: Laptop,
        color: 'text-primary',
      };
    case EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.ACCESSORY:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.ACCESSORY,
        icon: Headphones,
        color: 'text-indigo-500',
      };
    case EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.MAINTENANCE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.MAINTENANCE,
        icon: Wrench,
        color: 'text-amber-500',
      };
    case EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.UPGRADE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.UPGRADE,
        icon: Sparkles,
        color: 'text-purple-500',
      };
    case EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.EQUIPMENT_RETURN:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.EQUIPMENT_RETURN,
        icon: RotateCcw,
        color: 'text-emerald-500',
      };
    default:
      return {
        label: EMPLOYEE_REQUEST_TABLE_CONSTANTS.DEFAULT_TYPE.label,
        icon: PackagePlus,
        color: EMPLOYEE_REQUEST_TABLE_CONSTANTS.DEFAULT_TYPE.color,
      };
  }
};

const getPriorityBadge = (priority: EmployeeRequestPriority) => {
  return EMPLOYEE_REQUEST_PRIORITY_BADGES[priority];
};

const formatDisplayDate = (dateStr: string) => {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dateStr;
  }
};

/**
 * @description: Redesigned data table for Employee Reports & Requests featuring:
 * - Standardized, single-row, non-wrapping header titles with proper alignment and optional sorting
 * - Thinner, sleeker custom theme scrollbar styled to project theme colors
 * - Icon-only action buttons (View Details & Delete) with tooltips
 * - Full accessibility attributes (aria-labels and keyboard focus rings)
 */
export const EmployeeRequestTable: React.FC<EmployeeRequestTableProps> = ({
  requests,
  onViewDetails,
  onDeleteRequest,
  sortField,
  sortDirection,
  onSort,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyId = (event: React.MouseEvent, id: string) => {
    event.stopPropagation();
    void navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(EMPLOYEE_REQUEST_TABLE_CONSTANTS.COPY.SUCCESS(id));
    setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2000);
  };

  const renderSortIndicator = (field: RequestSortField) => {
    if (sortField !== field) {
      return (
        <ArrowUpDown className="size-3 text-slate-400 group-hover/th:text-primary transition-colors shrink-0" />
      );
    }
    return sortDirection === 'asc' ? (
      <ChevronUp className="size-3 text-primary shrink-0" />
    ) : (
      <ChevronDown className="size-3 text-primary shrink-0" />
    );
  };

  return (
    <TooltipProvider delay={150}>
      <div className="overflow-x-auto theme-scrollbar select-none transition-opacity duration-150">
        <Table className="w-full border-collapse">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC]/95 dark:bg-slate-900/90 hover:bg-[#F8FAFC]/95">
              {/* 1. REQUEST ID */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[130px] text-left">
                {onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort('requestId')}
                    className="group/th flex items-center gap-1.5 cursor-pointer select-none hover:text-primary transition-colors font-bold uppercase tracking-wider"
                  >
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.REQUEST_ID}</span>
                    {renderSortIndicator('requestId')}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 select-none font-bold uppercase tracking-wider">
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.REQUEST_ID}</span>
                  </div>
                )}
              </TableHead>

              {/* 2. TYPE */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[140px] text-left">
                <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.TYPE}</span>
              </TableHead>

              {/* 3. SUBJECT & DESCRIPTION */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[260px] text-left">
                <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.SUBJECT_DESCRIPTION}</span>
              </TableHead>

              {/* 4. PRIORITY */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[120px] text-left">
                {onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort('priority')}
                    className="group/th flex items-center gap-1.5 cursor-pointer select-none hover:text-primary transition-colors font-bold uppercase tracking-wider"
                  >
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.PRIORITY}</span>
                    {renderSortIndicator('priority')}
                  </button>
                ) : (
                  <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.PRIORITY}</span>
                )}
              </TableHead>

              {/* 5. LIFECYCLE PROGRESS */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[220px] text-left">
                <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.LIFECYCLE_PROGRESS}</span>
              </TableHead>

              {/* 6. STATUS */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[140px] text-left">
                {onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort('status')}
                    className="group/th flex items-center gap-1.5 cursor-pointer select-none hover:text-primary transition-colors font-bold uppercase tracking-wider"
                  >
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.STATUS}</span>
                    {renderSortIndicator('status')}
                  </button>
                ) : (
                  <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.STATUS}</span>
                )}
              </TableHead>

              {/* 7. CREATED DATE */}
              <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[140px] text-left">
                {onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort('createdAt')}
                    className="group/th flex items-center gap-1.5 cursor-pointer select-none hover:text-primary transition-colors font-bold uppercase tracking-wider"
                  >
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.CREATED_DATE}</span>
                    {renderSortIndicator('createdAt')}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 select-none font-bold uppercase tracking-wider">
                    <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.CREATED_DATE}</span>
                  </div>
                )}
              </TableHead>

              {/* 8. ACTIONS */}
              <TableHead
                className={cn(
                  'py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs sm:text-sm select-none uppercase tracking-wider whitespace-nowrap min-w-[110px] text-right',
                  STICKY_ACTION_HEADER_CLASS,
                )}
              >
                <span>{EMPLOYEE_REQUEST_TABLE_CONSTANTS.HEADERS.ACTIONS}</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {requests.map((req) => {
              const statusConfig = getStatusBadge(req.status);
              const typeConfig = getTypeConfig(req.type);
              const TypeIcon = typeConfig.icon;
              const isCopied = copiedId === req.requestId;
              const isIssue =
                req.workflowMode === EMPLOYEE_REQUEST_TABLE_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
                req.type === EMPLOYEE_REQUEST_TABLE_CONSTANTS.REQUEST_TYPES.MAINTENANCE;

              return (
                <TableRow
                  key={req.id}
                  onClick={() => onViewDetails(req)}
                  className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-800/60"
                >
                  {/* 1. Request ID with Copy Button */}
                  <TableCell className="py-3.5 px-4 whitespace-nowrap text-left">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-primary font-mono font-bold text-xs border border-slate-200/60 dark:border-slate-700/60">
                        {req.requestId}
                      </span>
                      <Tooltip>
                        <TooltipTrigger
                          type="button"
                          onClick={(event) => handleCopyId(event, req.requestId)}
                          aria-label={EMPLOYEE_REQUEST_TABLE_CONSTANTS.COPY.ARIA(req.requestId)}
                          className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="size-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          {isCopied
                            ? EMPLOYEE_REQUEST_TABLE_CONSTANTS.COPY.COPIED_TOOLTIP
                            : EMPLOYEE_REQUEST_TABLE_CONSTANTS.COPY.TOOLTIP}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>

                  {/* 2. Type */}
                  <TableCell className="py-3.5 px-4 whitespace-nowrap text-left">
                    <div className="flex items-center gap-2">
                      <TypeIcon className={cn('size-4 shrink-0', typeConfig.color)} />
                      <span className="font-medium text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                        {typeConfig.label}
                      </span>
                    </div>
                  </TableCell>

                  {/* 3. Subject & Description */}
                  <TableCell className="py-3.5 px-4 max-w-xs sm:max-w-md text-left">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-primary transition-colors truncate text-xs sm:text-sm">
                        {req.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {req.assetName ? `${req.assetName} - ` : ''}
                        {req.description}
                      </p>
                    </div>
                  </TableCell>

                  {/* 4. Priority */}
                  <TableCell className="py-3.5 px-4 whitespace-nowrap text-left">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border',
                        getPriorityBadge(req.priority),
                      )}
                    >
                      <AlertCircle className="size-3 fill-current text-current" />
                      <span>{req.priority}</span>
                    </span>
                  </TableCell>

                  {/* 5. Lifecycle Progress Stepper */}
                  <TableCell className="py-3.5 px-4 min-w-[220px] text-left">
                    <RequestLifecycleIndicators request={req} size="sm" variant="stepper" />
                  </TableCell>

                  {/* 6. Status */}
                  <TableCell className="py-3.5 px-4 whitespace-nowrap text-left">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
                        statusConfig.pillClass,
                      )}
                    >
                      {statusConfig.isSolidDot ? (
                        <span
                          className={cn('size-1.5 rounded-full shrink-0', statusConfig.dotClass)}
                        />
                      ) : (
                        <span
                          className={cn('size-2 rounded-full shrink-0', statusConfig.dotClass)}
                        />
                      )}
                      <span>{statusConfig.label}</span>
                    </span>
                  </TableCell>

                  {/* 7. Created Date */}
                  <TableCell className="py-3.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300 text-xs text-left">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-slate-400 shrink-0" />
                      <span>{formatDisplayDate(req.createdAt)}</span>
                    </div>
                  </TableCell>

                  {/* 8. Action Buttons (Icon-Only with Tooltips) */}
                  <TableCell
                    className={cn(
                      'py-3.5 px-4 text-right whitespace-nowrap',
                      STICKY_ACTION_CELL_CLASS,
                    )}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View Details Action Button */}
                      <Tooltip>
                        <TooltipTrigger
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onViewDetails(req);
                          }}
                          aria-label={EMPLOYEE_REQUEST_TABLE_CONSTANTS.ACTIONS.VIEW_DETAILS_ARIA(
                            req.requestId,
                          )}
                          className="size-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-primary hover:border-primary/50 hover:bg-primary/10 dark:hover:bg-slate-700/80 dark:hover:text-primary transition-all shadow-2xs flex items-center justify-center cursor-pointer group/view focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <Eye className="size-4 transition-transform group-hover/view:scale-110" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs font-medium shadow-md">
                          {EMPLOYEE_REQUEST_TABLE_CONSTANTS.ACTIONS.VIEW_DETAILS_TOOLTIP}
                        </TooltipContent>
                      </Tooltip>

                      {/* Delete Action Button */}
                      {onDeleteRequest && (
                        <Tooltip>
                          <TooltipTrigger
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onDeleteRequest(req);
                            }}
                            aria-label={EMPLOYEE_REQUEST_TABLE_CONSTANTS.ACTIONS.DELETE_ARIA(
                              isIssue,
                              req.requestId,
                            )}
                            className="size-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:border-rose-800 dark:hover:text-rose-400 transition-all cursor-pointer shadow-2xs flex items-center justify-center group/del focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            <Trash2 className="size-3.5 transition-transform group-hover/del:scale-110" />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs font-medium shadow-md">
                            {EMPLOYEE_REQUEST_TABLE_CONSTANTS.ACTIONS.DELETE_TOOLTIP(isIssue)}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
};

export default EmployeeRequestTable;
