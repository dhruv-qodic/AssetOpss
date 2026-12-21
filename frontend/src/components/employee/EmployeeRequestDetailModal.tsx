import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Clock,
  CheckCircle2,
  XCircle,
  PackagePlus,
  Headphones,
  Wrench,
  RotateCcw,
  Sparkles,
  Calendar,
  User,
  Laptop,
  Check,
  Trash2,
} from 'lucide-react';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestType,
} from '@/types/employeePortal';
import { isRequestReviewed, isRequestActionTaken, isRequestResolved } from '@/types/employeePortal';
import { formatDate } from '@/utils/date';
import {
  EMPLOYEE_REQUEST_DETAIL_CONSTANTS,
  EMPLOYEE_REQUEST_DETAIL_STATUS_CONFIG,
  EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS,
  EMPLOYEE_REQUEST_DETAIL_WORKFLOW_MODES,
  EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES,
  EMPLOYEE_REQUEST_DETAIL_REQUEST_STATUSES,
} from '@/components/employee/constants/EmployeeRequestDetailModal.constants';

/**
 * Props for EmployeeRequestDetailModal component
 * @property {EmployeeAssetRequest | null} request - Request record to display in detail modal
 * @property {boolean} isOpen - Whether modal dialog is visible
 * @property {() => void} onClose - Callback invoked to dismiss modal
 * @property {(request: EmployeeAssetRequest) => void} [onDelete] - Optional callback to delete request
 */
export interface EmployeeRequestDetailModalProps {
  request: EmployeeAssetRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (request: EmployeeAssetRequest) => void;
}

/**
 * Resolves status badge configuration including icon component
 * @param {EmployeeRequestStatus} status - Request status
 * @returns {object} Status styling and icon configuration
 */
const getStatusConfig = (status: EmployeeRequestStatus) => {
  const config = EMPLOYEE_REQUEST_DETAIL_STATUS_CONFIG[status];
  const icon =
    config.iconName === EMPLOYEE_REQUEST_DETAIL_CONSTANTS.ICON_NAMES.CHECK_CIRCLE
      ? CheckCircle2
      : config.iconName === EMPLOYEE_REQUEST_DETAIL_CONSTANTS.ICON_NAMES.X_CIRCLE
        ? XCircle
        : Clock;
  return {
    label: config.label,
    className: config.className,
    icon,
  };
};

const getTypeConfig = (type: EmployeeRequestType) => {
  switch (type) {
    case EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.NEW_HARDWARE:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS.NEW_HARDWARE,
        icon: PackagePlus,
      };
    case EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.ACCESSORY:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS.ACCESSORY,
        icon: Headphones,
      };
    case EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.MAINTENANCE:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS.MAINTENANCE,
        icon: Wrench,
      };
    case EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.UPGRADE:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS.UPGRADE,
        icon: Sparkles,
      };
    case EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.EQUIPMENT_RETURN:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_TYPE_LABELS.EQUIPMENT_RETURN,
        icon: RotateCcw,
      };
    default:
      return {
        label: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.DEFAULT_TYPE_LABEL,
        icon: Laptop,
      };
  }
};

/**
 * @description: Displays step-by-step progress, timeline, and administrative resolution notes for an employee asset request
 * Reflects real-time statuses (Reviewed, Action Taken, Resolved) synced dynamically with Admins & Managers.
 */
export const EmployeeRequestDetailModal: React.FC<EmployeeRequestDetailModalProps> = ({
  request,
  isOpen,
  onClose,
  onDelete,
}) => {
  if (!request || !isOpen) return null;

  const statusConfig = getStatusConfig(request.status);
  const StatusIcon = statusConfig.icon;
  const typeConfig = getTypeConfig(request.type);
  const TypeIcon = typeConfig.icon;

  const isReviewed = isRequestReviewed(request);
  const isActionTaken = isRequestActionTaken(request);
  const isResolved = isRequestResolved(request);
  const isRejected =
    request.status === EMPLOYEE_REQUEST_DETAIL_REQUEST_STATUSES.REJECTED || request.isRejected;

  const LIFECYCLE_STEPS = [
    {
      title: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.SUBMITTED.title,
      desc: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.SUBMITTED.desc,
      isDone: true,
      timestamp: request.createdAt,
      actor: request.employeeName,
    },
    {
      title: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.REVIEWED.title,
      desc: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.REVIEWED.desc,
      isDone: isReviewed,
      timestamp: request.reviewedAt,
      actor: request.reviewedBy,
      notes: request.reviewNotes,
    },
    {
      title: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.ACTION_TAKEN.title,
      desc: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.ACTION_TAKEN.desc,
      isDone: isActionTaken,
      timestamp: request.actionTakenAt,
      actor: request.actionTakenBy,
      notes: request.actionNotes,
    },
    {
      title: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.RESOLVED.title,
      desc: EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STEPS.RESOLVED.desc,
      isDone: isResolved,
      timestamp: request.resolvedAt,
      actor: request.resolvedBy,
      notes: request.resolutionNotes,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[620px] p-6 max-h-[90vh] overflow-y-auto text-left rounded-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
                <TypeIcon className="size-6" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-foreground">
                  {request.requestId}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {typeConfig.label} • Priority: {request.priority}
                  {request.workflowMode === EMPLOYEE_REQUEST_DETAIL_WORKFLOW_MODES.NEW_ASSET
                    ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.WORKFLOW_MODE.NEW_ASSET
                    : EMPLOYEE_REQUEST_DETAIL_CONSTANTS.WORKFLOW_MODE.ALLOCATED_ASSET}
                </DialogDescription>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.className}`}
            >
              <StatusIcon className="size-3.5" />
              {statusConfig.label}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-3 text-xs">
          {/* Real-time Step Progress Tracker */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LIFECYCLE_HEADER}
              </span>
              <span className="text-[11px] font-semibold text-foreground">
                {isResolved
                  ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STATUS_MESSAGES.RESOLVED
                  : isActionTaken
                    ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STATUS_MESSAGES.ACTION_TAKEN
                    : isReviewed
                      ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STATUS_MESSAGES.REVIEWED
                      : isRejected
                        ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STATUS_MESSAGES.REJECTED
                        : EMPLOYEE_REQUEST_DETAIL_CONSTANTS.STATUS_MESSAGES.PENDING}
              </span>
            </div>

            {isRejected ? (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2 font-bold text-xs">
                  <XCircle className="size-4" />
                  <span>{EMPLOYEE_REQUEST_DETAIL_CONSTANTS.REJECTED_BANNER}</span>
                </div>
                {request.rejectionReason && (
                  <p className="mt-1 text-xs opacity-90">{request.rejectionReason}</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 relative">
                {LIFECYCLE_STEPS.map((step, idx) => {
                  return (
                    <div key={step.title} className="text-center space-y-1.5">
                      <div
                        className={`size-8 rounded-full flex items-center justify-center mx-auto text-xs font-bold transition-all ${
                          step.isDone
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-muted text-muted-foreground border border-border/80'
                        }`}
                      >
                        {step.isDone ? <Check className="size-4 stroke-[3]" /> : idx + 1}
                      </div>
                      <div>
                        <p
                          className={`text-[11px] font-bold ${
                            step.isDone ? 'text-foreground' : 'text-muted-foreground'
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-[9.5px] text-muted-foreground hidden sm:block">
                          {step.desc}
                        </p>
                        {step.timestamp && step.isDone && (
                          <p className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {new Date(step.timestamp).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="space-y-1.5 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-background">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.SUBJECT_DETAILS}
            </span>
            <h4 className="text-sm font-bold text-foreground">{request.title}</h4>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1 whitespace-pre-line">
              {request.description}
            </p>
          </div>

          {/* Requester & Asset Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <User className="size-3" /> {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.REQUESTER}
              </span>
              <p className="font-semibold text-foreground">{request.employeeName}</p>
              <p className="text-[11px] text-muted-foreground">
                {request.department} Department • {request.employeeEmail}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Laptop className="size-3" />{' '}
                {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.TARGET_HARDWARE}
              </span>
              <p className="font-semibold text-foreground">
                {request.assetName ||
                  EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.DEFAULT_TARGET_HARDWARE}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {request.assetId
                  ? EMPLOYEE_REQUEST_DETAIL_CONSTANTS.ASSET_TAG_PREFIX(request.assetId)
                  : EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.UNTIED_HARDWARE}
              </p>
            </div>
          </div>

          {/* Dates & Last Update */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />{' '}
              {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.SUBMITTED_LABEL}{' '}
              {formatDate(request.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" />{' '}
              {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.LAST_UPDATED_LABEL}{' '}
              {formatDate(request.updatedAt)}
            </span>
          </div>

          {/* IT Activity Notes Log */}
          {(request.reviewNotes || request.actionNotes || request.resolutionNotes) && (
            <div className="p-3.5 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 dark:border-primary/30 space-y-2">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.ADMIN_NOTES_HEADER}
              </span>

              {request.reviewNotes && (
                <div className="text-xs">
                  <span className="font-bold text-foreground">
                    {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.REVIEW_NOTES_LABEL}{' '}
                  </span>
                  <span className="text-muted-foreground">{request.reviewNotes}</span>
                  {request.reviewedBy && (
                    <span className="text-[10px] text-primary ml-1">
                      {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.AUTHOR_FORMAT(request.reviewedBy)}
                    </span>
                  )}
                </div>
              )}

              {request.actionNotes && (
                <div className="text-xs">
                  <span className="font-bold text-foreground">
                    {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.ACTION_TAKEN_LABEL}{' '}
                  </span>
                  <span className="text-muted-foreground">{request.actionNotes}</span>
                  {request.actionTakenBy && (
                    <span className="text-[10px] text-primary ml-1">
                      {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.AUTHOR_FORMAT(request.actionTakenBy)}
                    </span>
                  )}
                </div>
              )}

              {request.resolutionNotes && (
                <div className="text-xs">
                  <span className="font-bold text-foreground">
                    {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.RESOLUTION_SUMMARY_LABEL}{' '}
                  </span>
                  <span className="text-muted-foreground">{request.resolutionNotes}</span>
                  {request.resolvedBy && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 ml-1">
                      {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.AUTHOR_FORMAT(request.resolvedBy)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between sm:justify-between w-full">
          {onDelete ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onDelete(request)}
              className="text-xs h-9 text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/30 gap-1.5 cursor-pointer mr-auto"
            >
              <Trash2 className="size-3.5" />
              <span>
                {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.DELETE_BUTTON(
                  request.workflowMode === EMPLOYEE_REQUEST_DETAIL_WORKFLOW_MODES.REPORT_ISSUE ||
                    request.type === EMPLOYEE_REQUEST_DETAIL_REQUEST_TYPES.MAINTENANCE,
                )}
              </span>
            </Button>
          ) : (
            <div />
          )}
          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="text-xs h-9 bg-slate-800 hover:bg-slate-900 text-white cursor-pointer ml-auto"
          >
            {EMPLOYEE_REQUEST_DETAIL_CONSTANTS.LABELS.CLOSE_DETAILS}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
