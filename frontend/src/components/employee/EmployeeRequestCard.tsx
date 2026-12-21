import React, { useState } from 'react';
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
  ArrowRight,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
} from '@/types/employeePortal';
import { RequestLifecycleIndicators } from '@/components/common/RequestLifecycleIndicators';
import {
  EMPLOYEE_REQUEST_CARD_CONSTANTS,
  EMPLOYEE_REQUEST_STATUS_BADGE_CONFIG,
  EMPLOYEE_REQUEST_TYPE_LABELS,
  EMPLOYEE_REQUEST_PRIORITY_BADGES,
  EMPLOYEE_REQUEST_CARD_TYPES,
  EMPLOYEE_REQUEST_CARD_WORKFLOW_MODES,
} from '@/components/employee/constants/EmployeeRequestCard.constants';

/**
 * Props for EmployeeRequestCard component
 * @property {EmployeeAssetRequest} request - Asset request or issue report record to display
 * @property {(request: EmployeeAssetRequest) => void} onViewDetails - Callback invoked to open request details
 * @property {(request: EmployeeAssetRequest) => void} [onDelete] - Optional callback to delete request
 */
export interface EmployeeRequestCardProps {
  request: EmployeeAssetRequest;
  onViewDetails: (request: EmployeeAssetRequest) => void;
  onDelete?: (request: EmployeeAssetRequest) => void;
}

/**
 * Resolves status badge styling configuration
 * @param {EmployeeRequestStatus} status - Lifecycle status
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
    case EMPLOYEE_REQUEST_CARD_TYPES.NEW_HARDWARE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.NEW_HARDWARE,
        icon: Laptop,
        color: 'text-primary',
      };
    case EMPLOYEE_REQUEST_CARD_TYPES.ACCESSORY:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.ACCESSORY,
        icon: Headphones,
        color: 'text-indigo-500',
      };
    case EMPLOYEE_REQUEST_CARD_TYPES.MAINTENANCE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.MAINTENANCE,
        icon: Wrench,
        color: 'text-amber-500',
      };
    case EMPLOYEE_REQUEST_CARD_TYPES.UPGRADE:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.UPGRADE,
        icon: Sparkles,
        color: 'text-purple-500',
      };
    case EMPLOYEE_REQUEST_CARD_TYPES.EQUIPMENT_RETURN:
      return {
        label: EMPLOYEE_REQUEST_TYPE_LABELS.EQUIPMENT_RETURN,
        icon: RotateCcw,
        color: 'text-emerald-500',
      };
    default:
      return {
        label: EMPLOYEE_REQUEST_CARD_CONSTANTS.DEFAULT_TYPE_LABEL,
        icon: PackagePlus,
        color: EMPLOYEE_REQUEST_CARD_CONSTANTS.DEFAULT_TYPE_COLOR,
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
 * @description: Grid card presentation of an employee request matching the design system
 */
export const EmployeeRequestCard: React.FC<EmployeeRequestCardProps> = ({
  request,
  onViewDetails,
  onDelete,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const statusConfig = getStatusBadge(request.status);
  const typeConfig = getTypeConfig(request.type);
  const TypeIcon = typeConfig.icon;

  const handleCopyId = (event: React.MouseEvent) => {
    event.stopPropagation();
    void navigator.clipboard.writeText(request.requestId);
    setIsCopied(true);
    toast.success(EMPLOYEE_REQUEST_CARD_CONSTANTS.COPY_SUCCESS(request.requestId));
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div
      onClick={() => onViewDetails(request)}
      className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between text-left hover:-translate-y-0.5 cursor-pointer"
    >
      <div>
        {/* Top Header: ID & Status */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold text-xs border border-slate-200/60 dark:border-slate-700/60">
              {request.requestId}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              title={EMPLOYEE_REQUEST_CARD_CONSTANTS.COPY_ID_TITLE}
              className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isCopied ? (
                <Check className="size-3.5 text-emerald-600" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusConfig.pillClass}`}
          >
            {statusConfig.isSolidDot ? (
              <span className={`size-1.5 rounded-full ${statusConfig.dotClass}`} />
            ) : (
              <span className={`size-2 rounded-full ${statusConfig.dotClass}`} />
            )}
            <span>{statusConfig.label}</span>
          </span>
        </div>

        {/* Type & Priority */}
        <div className="flex items-center justify-between gap-2 mt-3.5">
          <div className="flex items-center gap-1.5">
            <TypeIcon className={`size-4 ${typeConfig.color}`} />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {typeConfig.label}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getPriorityBadge(
              request.priority,
            )}`}
          >
            <AlertCircle className="size-3 fill-current text-current" />
            <span>{request.priority}</span>
          </span>
        </div>

        {/* Title & Description */}
        <div className="mt-3 space-y-1">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">
            {request.title}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {request.assetName ? `${request.assetName} - ` : ''}
            {request.description}
          </p>
        </div>

        {/* 4-node Lifecycle Progress Stepper */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <RequestLifecycleIndicators request={request} size="sm" variant="stepper" />
        </div>
      </div>

      {/* Footer: Date & Action */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="size-3.5 text-slate-400" />
          <span>{formatDisplayDate(request.createdAt)}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {onDelete && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(request);
              }}
              title={EMPLOYEE_REQUEST_CARD_CONSTANTS.DELETE_TITLE(
                request.workflowMode === EMPLOYEE_REQUEST_CARD_WORKFLOW_MODES.REPORT_ISSUE ||
                  request.type === EMPLOYEE_REQUEST_CARD_TYPES.MAINTENANCE,
                request.requestId,
              )}
              aria-label={EMPLOYEE_REQUEST_CARD_CONSTANTS.DELETE_TITLE(
                request.workflowMode === EMPLOYEE_REQUEST_CARD_WORKFLOW_MODES.REPORT_ISSUE ||
                  request.type === EMPLOYEE_REQUEST_CARD_TYPES.MAINTENANCE,
                request.requestId,
              )}
              className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:border-rose-800 transition-all cursor-pointer"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onViewDetails(request);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors group/btn cursor-pointer"
          >
            <span>{EMPLOYEE_REQUEST_CARD_CONSTANTS.VIEW_DETAILS}</span>
            <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
