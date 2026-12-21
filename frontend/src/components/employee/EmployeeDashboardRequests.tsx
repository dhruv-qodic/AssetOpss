import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus, ChevronRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestType,
  EmployeeRequestPriority,
} from '@/types/employeePortal';
import { formatDate } from '@/utils/date';
import { DeleteRequestConfirmModal } from '@/components/employee/DeleteRequestConfirmModal';
import { EmployeeRequestDetailModal } from '@/components/employee/EmployeeRequestDetailModal';
import {
  EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS,
  EMPLOYEE_DASHBOARD_REQUEST_STATUS_CONFIG,
  EMPLOYEE_DASHBOARD_REQUEST_TYPE_CONFIG,
  EMPLOYEE_DASHBOARD_REQUEST_PRIORITY_BADGES,
} from '@/components/employee/constants/EmployeeDashboardRequests.constants';

/**
 * Resolves styling configuration for request status badge
 * @param {EmployeeRequestStatus} status - Status of the asset request
 * @returns {object} Badge styling configuration
 */
const getStatusBadge = (status: EmployeeRequestStatus) => {
  return EMPLOYEE_DASHBOARD_REQUEST_STATUS_CONFIG[status];
};

/**
 * Resolves icon and label configuration for request type
 * @param {EmployeeRequestType} type - Request workflow type
 * @returns {object} Type styling configuration
 */
const getTypeConfig = (type: EmployeeRequestType) => {
  return EMPLOYEE_DASHBOARD_REQUEST_TYPE_CONFIG[type];
};

/**
 * Resolves badge styling configuration for request priority
 * @param {EmployeeRequestPriority} priority - Request priority level
 * @returns {object} Priority badge configuration
 */
const getPriorityBadge = (priority: EmployeeRequestPriority) => {
  return EMPLOYEE_DASHBOARD_REQUEST_PRIORITY_BADGES[priority];
};

/**
 * @description: Displays the employee's submitted asset requests in a row-wise layout.
 * Features a fixed maximum height showing up to 4 rows with internal scrolling for > 4 items,
 * matching the exact height and layout of the Assigned Assets card.
 * @returns {JSX.Element} Asset requests card
 */
export const EmployeeDashboardRequests: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const requests = useEmployeePortalStore((state) => state.requests);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);
  const deleteRequest = useEmployeePortalStore((state) => state.deleteRequest);

  const [requestToDelete, setRequestToDelete] = useState<EmployeeAssetRequest | null>(null);
  const [selectedRequestForDetails, setSelectedRequestForDetails] =
    useState<EmployeeAssetRequest | null>(null);

  const userRequests = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email.trim().toLowerCase();
    const cleanEmpId = user.employeeId?.trim().toLowerCase();
    return requests
      .filter(
        (request) =>
          (cleanEmail && request.employeeEmail.trim().toLowerCase() === cleanEmail) ||
          (cleanEmpId && request.employeeId.trim().toLowerCase() === cleanEmpId) ||
          request.employeeName.trim().toLowerCase() === user.name.trim().toLowerCase(),
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [requests, user]);

  const handleConfirmDelete = () => {
    if (!requestToDelete) return;
    const targetRequest = requestToDelete;
    deleteRequest(targetRequest.id);
    const isIssue =
      targetRequest.workflowMode ===
        EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
      targetRequest.type === EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.REQUEST_TYPES.MAINTENANCE;
    toast.success(
      EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.DELETE_SUCCESS_TOAST(isIssue, targetRequest.requestId),
    );
    setRequestToDelete(null);
    if (selectedRequestForDetails?.id === targetRequest.id) {
      setSelectedRequestForDetails(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs text-left space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <ClipboardList className="size-4 sm:size-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>{EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.TITLE}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                {userRequests.length}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.SUBTITLE}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openRequestModal(
                undefined,
                EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.NEW_ASSET,
              )
            }
            className="hidden sm:inline-flex bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-7 sm:h-8 px-2.5 sm:px-3 gap-1 cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.NEW_REQUEST_BUTTON}</span>
          </Button>

          <Link
            to={EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.VIEW_ALL_PATH}
            className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1 group transition-colors"
          >
            <span>{EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.VIEW_ALL}</span>
            <ChevronRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Row-wise Requests List or Empty State */}
      {userRequests.length === 0 ? (
        <div className="py-8 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <ClipboardList className="size-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.EMPTY_TITLE}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xs mx-auto">
              {EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.EMPTY_DESCRIPTION}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openRequestModal(
                undefined,
                EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.NEW_ASSET,
              )
            }
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.CREATE_FIRST_BUTTON}</span>
          </Button>
        </div>
      ) : (
        <div className="max-h-[310px] overflow-y-auto pr-1.5 space-y-2.5">
          {userRequests.map((req) => {
            const statusConfig = getStatusBadge(req.status);
            const StatusIcon = statusConfig.icon;
            const typeConfig = getTypeConfig(req.type);
            const TypeIcon = typeConfig.icon;

            return (
              <div
                key={req.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedRequestForDetails(req)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedRequestForDetails(req);
                  }
                }}
                className="group h-[68px] flex items-center justify-between p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-amber-50/40 dark:hover:bg-slate-800/80 hover:border-amber-400/40 dark:hover:border-amber-500/30 transition-all cursor-pointer select-none"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 mr-3">
                  <div
                    className={`size-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                      req.workflowMode ===
                        EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
                      req.type === EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.REQUEST_TYPES.MAINTENANCE
                        ? 'bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'
                        : 'bg-primary/10 dark:bg-primary/20 text-primary'
                    }`}
                  >
                    <TypeIcon className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {req.title}
                      </h4>
                    </div>
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1.5">
                      <span className="font-mono font-medium">{req.requestId}</span>
                      <span>•</span>
                      <span>{formatDate(req.createdAt)}</span>
                      {req.assetName && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-[120px]">{req.assetName}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${getPriorityBadge(
                      req.priority,
                    )}`}
                  >
                    {req.priority}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusConfig.className}`}
                  >
                    <StatusIcon className="size-2.5" />
                    <span>{statusConfig.label}</span>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRequestToDelete(req);
                    }}
                    title={EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.DELETE_ARIA_LABEL(
                      req.workflowMode ===
                        EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
                        req.type ===
                          EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.REQUEST_TYPES.MAINTENANCE,
                      req.requestId,
                    )}
                    aria-label={EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.DELETE_ARIA_LABEL(
                      req.workflowMode ===
                        EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
                        req.type ===
                          EMPLOYEE_DASHBOARD_REQUESTS_CONSTANTS.REQUEST_TYPES.MAINTENANCE,
                      req.requestId,
                    )}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>

                  <ChevronRight className="size-4 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-transform ml-0.5" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      <EmployeeRequestDetailModal
        request={selectedRequestForDetails}
        isOpen={Boolean(selectedRequestForDetails)}
        onClose={() => setSelectedRequestForDetails(null)}
        onDelete={(targetReq) => {
          setSelectedRequestForDetails(null);
          setRequestToDelete(targetReq);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteRequestConfirmModal
        isOpen={Boolean(requestToDelete)}
        request={requestToDelete}
        onClose={() => setRequestToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
