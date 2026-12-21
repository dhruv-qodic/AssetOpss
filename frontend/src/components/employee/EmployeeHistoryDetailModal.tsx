import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Clock,
  Building2,
  MapPin,
  Tag,
  Activity,
  Calendar,
  User,
  ArrowRight,
  Hash,
} from 'lucide-react';
import type { HistoryRecord } from '@/types/activity';
import { formatRelativeTime, formatDateTime } from '@/utils/date';
import { Button } from '@/components/ui/button';
import { EMPLOYEE_HISTORY_DETAIL_CONSTANTS } from '@/components/employee/constants/EmployeeHistoryDetailModal.constants';

/**
 * Props for EmployeeHistoryDetailModal component
 * @property {HistoryRecord | null} record - History activity record to display in detail modal
 * @property {boolean} isOpen - Whether detail modal is visible
 * @property {() => void} onClose - Callback invoked to dismiss modal
 */
export interface EmployeeHistoryDetailModalProps {
  record: HistoryRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * @description: Displays a modal dialog with complete audit details of an employee activity history event
 * @param {EmployeeHistoryDetailModalProps} props - Component properties
 * @returns {JSX.Element | null} Activity detail modal dialog JSX
 */
export const EmployeeHistoryDetailModal: React.FC<EmployeeHistoryDetailModalProps> = ({
  record,
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();

  if (!record) return null;

  const metadata = record.metadata || {};
  const hasMetadata = Object.keys(metadata).length > 0;
  const requestId = metadata.requestId ? String(metadata.requestId) : null;
  const workflowMode = metadata.workflowMode ? String(metadata.workflowMode) : null;
  const issueCategory = metadata.issueCategory ? String(metadata.issueCategory) : null;
  const priority = metadata.priority ? String(metadata.priority) : null;

  // Determine contextual navigation action
  const isRequestRelated =
    Boolean(requestId) ||
    Boolean(workflowMode) ||
    record.action.toLowerCase().includes(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.KEYWORDS.REQUEST) ||
    record.action.toLowerCase().includes(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.KEYWORDS.ISSUE);

  const isProfileRelated =
    record.category === EMPLOYEE_HISTORY_DETAIL_CONSTANTS.CATEGORIES.EMPLOYEE ||
    record.action.toLowerCase().includes(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.KEYWORDS.PROFILE);

  const isAssetRelated =
    record.category === EMPLOYEE_HISTORY_DETAIL_CONSTANTS.CATEGORIES.ALLOCATION ||
    record.entityType === EMPLOYEE_HISTORY_DETAIL_CONSTANTS.ENTITY_TYPES.ASSET ||
    record.actionType.includes(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.KEYWORDS.RETURN) ||
    record.actionType.includes(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.KEYWORDS.ALLOCAT);

  const handleContextNavigate = () => {
    onClose();
    if (isRequestRelated) {
      void navigate(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_PATHS.REQUESTS);
    } else if (isProfileRelated) {
      void navigate(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_PATHS.PROFILE);
    } else if (isAssetRelated) {
      void navigate(EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_PATHS.ASSETS);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-testid="employee-history-detail-modal"
        className="max-w-md sm:max-w-xl p-0 overflow-hidden rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-primary" />

        <div className="p-5 sm:p-6 space-y-5 text-left max-h-[85vh] overflow-y-auto custom-scrollbar">
          {/* Header */}
          <DialogHeader className="space-y-1.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-primary bg-primary/10 dark:bg-primary/20 px-2.5 py-0.5 rounded-lg border border-primary/20 dark:border-primary/30">
                {record.id}
              </span>
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="size-3.5 text-slate-400" />
                <span>{formatRelativeTime(record.timestamp)}</span>
              </span>
            </div>

            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-1 leading-snug">
              {record.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {record.description}
            </DialogDescription>
          </DialogHeader>

          {/* Core Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Target Hardware / Entity */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                <Tag className="size-3 text-slate-400" />
                <span>{EMPLOYEE_HISTORY_DETAIL_CONSTANTS.TARGET_HARDWARE}</span>
              </span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-sm">
                {record.entityName}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300">
                  {record.entityId}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                  {record.entityType}
                </span>
              </div>
            </div>

            {/* Action & Category */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                <Activity className="size-3 text-slate-400" />
                <span>{EMPLOYEE_HISTORY_DETAIL_CONSTANTS.ACTION_CATEGORY}</span>
              </span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                {record.action}
              </p>
              <div className="flex items-center gap-2">
                {record.statusBadge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
                    {record.statusBadge.label}
                  </span>
                )}
                <span className="text-[10px] text-slate-400 capitalize">
                  {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.CATEGORY_PREFIX}
                  {record.category}
                </span>
              </div>
            </div>

            {/* Performed By (Actor) */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                <User className="size-3 text-slate-400" />
                <span>{EMPLOYEE_HISTORY_DETAIL_CONSTANTS.PERFORMED_BY}</span>
              </span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                {record.actor.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {record.actor.email}
              </p>
              <span className="inline-block text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                {record.actor.role}
              </span>
            </div>

            {/* Exact Timestamp */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                <Calendar className="size-3 text-slate-400" />
                <span>{EMPLOYEE_HISTORY_DETAIL_CONSTANTS.EXACT_DATE_TIME}</span>
              </span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                {formatDateTime(record.timestamp)}
              </p>
              <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {record.department && (
                  <span className="flex items-center gap-1 truncate">
                    <Building2 className="size-3 text-slate-400" />
                    <span>{record.department}</span>
                  </span>
                )}
                {record.location && (
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="size-3 text-slate-400" />
                    <span>{record.location}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Metadata Section if present */}
          {hasMetadata && (
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Hash className="size-3.5 text-primary" />
                <span>{EMPLOYEE_HISTORY_DETAIL_CONSTANTS.ACTIVITY_METADATA}</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
                {requestId && (
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">
                      {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.REQUEST_ID}
                    </span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {requestId}
                    </span>
                  </div>
                )}
                {priority && (
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">
                      {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.PRIORITY}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">
                      {priority}
                    </span>
                  </div>
                )}
                {issueCategory && (
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">
                      {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.ISSUE_CATEGORY}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {issueCategory}
                    </span>
                  </div>
                )}
                {metadata['Serial Number'] && (
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">
                      {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.SERIAL_NUMBER}
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      {String(metadata['Serial Number'])}
                    </span>
                  </div>
                )}
                {metadata.status && (
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">
                      {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.STATUS}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {String(metadata.status)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="detail-modal-close-btn"
              className="text-xs font-semibold h-9 rounded-xl border-slate-200 dark:border-slate-800 cursor-pointer"
            >
              {EMPLOYEE_HISTORY_DETAIL_CONSTANTS.CLOSE_BUTTON}
            </Button>

            {(isRequestRelated || isAssetRelated || isProfileRelated) && (
              <Button
                type="button"
                onClick={handleContextNavigate}
                data-testid="detail-modal-context-btn"
                className="text-xs font-semibold h-9 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs gap-1.5 cursor-pointer"
              >
                <span>
                  {isRequestRelated
                    ? EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_REPORTS_REQUESTS
                    : isProfileRelated
                      ? EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_PROFILE
                      : EMPLOYEE_HISTORY_DETAIL_CONSTANTS.NAV_ASSETS}
                </span>
                <ArrowRight className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeHistoryDetailModal;
