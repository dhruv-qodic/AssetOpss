import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Check,
  CheckCircle2,
  XCircle,
  PackagePlus,
  Wrench,
  User,
  Laptop,
  AlertTriangle,
  Sparkles,
  PackageCheck,
} from 'lucide-react';
import type { EmployeeAssetRequest } from '@/types/employeePortal';
import {
  isRequestReviewed,
  isRequestActionTaken,
  isRequestResolved,
  hasMaintenanceTicketForRequest,
} from '@/types/employeePortal';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { formatDate } from '@/utils/date';
import { extractApiErrorMessage } from '@/services/apiClient';
import { toast } from 'sonner';
import {
  ADMIN_ACTION_TABS,
  type AdminActionTab,
  REQUEST_WORKFLOW_MODES,
  REQUEST_TYPES,
  REQUEST_STATUS_VALUES,
  ASSET_STATUS_VALUES,
  EMPLOYEE_CREATION_DEFAULTS,
  ACTOR_DEFAULTS,
  mapRequestPriorityToMaintenance,
  ADMIN_REQUEST_ACTION_MODAL_CONSTANTS,
} from '@/components/requests/constants/AdminRequestActionModal.constants';

/**
 * @description: Interface properties for AdminRequestActionModal component
 * @property {EmployeeAssetRequest | null} request - The employee asset requisition or issue report under review
 * @property {boolean} isOpen - Controls visibility state of action modal dialog
 * @property {() => void} onClose - Callback triggered to close modal
 */
export interface AdminRequestActionModalProps {
  request: EmployeeAssetRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * @description: Interactive modal allowing Admins and Managers to review employee asset requests and issue reports,
 * take action with custom fulfillment/repair notes, and mark them resolved.
 * Every action updates the store in real time, synchronizing the employee's view immediately.
 * @param {AdminRequestActionModalProps} props - Component properties for admin request modal
 * @returns {JSX.Element | null} Admin request action modal dialog or null if closed
 */
export const AdminRequestActionModal: React.FC<AdminRequestActionModalProps> = ({
  request,
  isOpen,
  onClose,
}) => {
  const { t: translateRequest } = useTranslation('request');
  const { requests, markAsReviewed, markActionTaken, markAsResolved, rejectRequest } =
    useEmployeePortalStore();
  const currentUser = useAuthStore((state) => state.user);
  const maintenanceTickets = useMaintenanceStore((state) => state.tickets);
  const allAssets = useAssetStore((state) => state.assets);

  const [actionNotesInput, setActionNotesInput] = useState('');
  const [resolutionNotesInput, setResolutionNotesInput] = useState('');
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [showRejectPrompt, setShowRejectPrompt] = useState(false);
  const [activeActionTab, setActiveActionTab] = useState<AdminActionTab>(
    ADMIN_ACTION_TABS.OVERVIEW,
  );
  const [isUpdating, setIsUpdating] = useState(false);

  if (!request || !isOpen) return null;

  const liveRequest = requests.find((r) => r.id === request.id) || request;

  const adminActor = {
    name: currentUser?.name
      ? `${currentUser.name} (${currentUser.role})`
      : ACTOR_DEFAULTS.DEFAULT_TITLE,
    id: currentUser?.id,
  };

  const isReviewed = isRequestReviewed(liveRequest);
  const isActionTaken = isRequestActionTaken(liveRequest);
  const isResolved = isRequestResolved(liveRequest);
  const isRejected = liveRequest.status === REQUEST_STATUS_VALUES.REJECTED || liveRequest.isRejected;
  const isIssueReport =
    liveRequest.workflowMode === REQUEST_WORKFLOW_MODES.REPORT_ISSUE ||
    liveRequest.type === REQUEST_TYPES.MAINTENANCE;
  const hasMaintenanceTicket =
    isIssueReport && hasMaintenanceTicketForRequest(liveRequest, maintenanceTickets, allAssets);

  // Check whether the requested asset is currently allocated to the requesting employee
  const isRequestedAssetAllocatedToEmployee = (() => {
    if (isIssueReport) return true;
    const cleanEmail = liveRequest.employeeEmail?.trim().toLowerCase();
    const cleanEmpCode = liveRequest.employeeId?.trim().toLowerCase();
    const cleanEmpUserId = liveRequest.employeeUserId?.trim().toLowerCase();
    const cleanAssetId = liveRequest.assetId?.trim().toLowerCase();

    const matchingAssets = allAssets.filter((asset) => {
      if (asset.status !== 'Allocated' || !asset.assignedTo) return false;
      const assigned = asset.assignedTo;
      const matchesEmployee =
        (cleanEmpUserId && assigned.id?.trim().toLowerCase() === cleanEmpUserId) ||
        (cleanEmail && assigned.email?.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpCode && assigned.employeeId?.trim().toLowerCase() === cleanEmpCode);
      if (!matchesEmployee) return false;

      if (cleanAssetId) {
        return (
          asset.id.toLowerCase() === cleanAssetId ||
          asset.assetId.toLowerCase() === cleanAssetId
        );
      }
      return true;
    });

    return matchingAssets.length > 0;
  })();

  const canResolveRequest = isIssueReport || isRequestedAssetAllocatedToEmployee;

  /**
   * @description: Closes action modal, searches for matching target asset, and opens maintenance ticket creation dialog
   * @returns {void}
   */
  const handleCreateMaintenanceTicketClick = () => {
    onClose();

    const assetsList = useAssetStore.getState().assets;
    let targetAsset: (typeof assetsList)[0] | undefined;
    if (request.assetId) {
      const cleanAssetId = request.assetId.trim().toLowerCase();
      targetAsset = assetsList.find(
        (asset) =>
          asset.id.toLowerCase() === cleanAssetId || asset.assetId.toLowerCase() === cleanAssetId,
      );
    }
    if (!targetAsset && request.assetName) {
      const cleanAssetName = request.assetName.trim().toLowerCase();
      targetAsset = assetsList.find(
        (asset) =>
          asset.name.toLowerCase() === cleanAssetName ||
          cleanAssetName.startsWith(asset.name.toLowerCase()) ||
          asset.name.toLowerCase().startsWith(cleanAssetName),
      );
    }

    useMaintenanceStore.getState().openCreateModal(targetAsset?.id || request.assetId, {
      title: request.title,
      description: request.description,
      priority: mapRequestPriorityToMaintenance(request.priority),
      linkedRequestId: request.id,
    });
  };

  /**
   * @description: Marks request as reviewed in employee portal store and triggers maintenance ticket workflow if applicable
   * @returns {void}
   */
  const handleMarkReviewed = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      await markAsReviewed(
        liveRequest.id,
        adminActor,
        translateRequest('toasts.reviewNote', {
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.REVIEW_NOTE,
        }),
      );
      toast.success(
        translateRequest('toasts.reviewed', {
          requestId: liveRequest.requestId,
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.TOAST_REVIEWED(
            liveRequest.requestId,
          ),
        }),
      );

      if (
        liveRequest.workflowMode === REQUEST_WORKFLOW_MODES.REPORT_ISSUE ||
        liveRequest.type === REQUEST_TYPES.MAINTENANCE
      ) {
        handleCreateMaintenanceTicketClick();
      }
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to mark request as reviewed.'));
    } finally {
      setIsUpdating(false);
    }
  };

  /**
   * @description: Closes action modal and initiates asset allocation modal with prefilled hardware and employee
   * @returns {void}
   */
  const handleAllocateClick = () => {
    onClose();

    const assetsList = useAssetStore.getState().assets;
    let targetAsset: (typeof assetsList)[0] | undefined;
    if (request.assetId) {
      const cleanAssetId = request.assetId.trim().toLowerCase();
      targetAsset = assetsList.find(
        (asset) =>
          asset.id.toLowerCase() === cleanAssetId || asset.assetId.toLowerCase() === cleanAssetId,
      );
    }
    if (!targetAsset && request.assetName) {
      const cleanAssetName = request.assetName.trim().toLowerCase();
      targetAsset = assetsList.find(
        (asset) =>
          asset.name.toLowerCase() === cleanAssetName ||
          cleanAssetName.startsWith(asset.name.toLowerCase()) ||
          asset.name.toLowerCase().startsWith(cleanAssetName),
      );
    }

    if (!targetAsset) {
      targetAsset = assetsList.find((asset) => asset.status === ASSET_STATUS_VALUES.AVAILABLE);
    }

    const allEmployees = useEmployeeStore.getState().employees;
    let targetEmployee = allEmployees.find(
      (employee) =>
        (request.employeeEmail &&
          employee.email.toLowerCase() === request.employeeEmail.toLowerCase()) ||
        (request.employeeId &&
          (employee.id === request.employeeId ||
            employee.employeeId.toLowerCase() === request.employeeId.toLowerCase())) ||
        `${employee.firstName} ${employee.lastName}`.trim().toLowerCase() ===
          request.employeeName.trim().toLowerCase(),
    );

    if (!targetEmployee) {
      const nameParts = (request.employeeName || EMPLOYEE_CREATION_DEFAULTS.FALLBACK_NAME)
        .trim()
        .split(' ');
      const firstName = nameParts[0] || EMPLOYEE_CREATION_DEFAULTS.FALLBACK_FIRST_NAME;
      const lastName =
        nameParts.slice(1).join(' ') || EMPLOYEE_CREATION_DEFAULTS.FALLBACK_LAST_NAME;
      targetEmployee = {
        id:
          liveRequest.employeeUserId ||
          liveRequest.employeeId ||
          `${EMPLOYEE_CREATION_DEFAULTS.ID_PREFIX}${Date.now()}`,
        employeeId:
          liveRequest.employeeId || `${EMPLOYEE_CREATION_DEFAULTS.EMPLOYEE_ID_PREFIX}${Date.now()}`,
        firstName,
        lastName,
        email: request.employeeEmail || '',
        phone: '',
        department: request.department || EMPLOYEE_CREATION_DEFAULTS.FALLBACK_DEPARTMENT,
        position: EMPLOYEE_CREATION_DEFAULTS.FALLBACK_POSITION,
        type: EMPLOYEE_CREATION_DEFAULTS.FALLBACK_TYPE,
        location: EMPLOYEE_CREATION_DEFAULTS.FALLBACK_LOCATION,
        assignedAssets: [],
        status: EMPLOYEE_CREATION_DEFAULTS.FALLBACK_STATUS,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    useAssetStore.getState().openAllocateModal(targetAsset || null, targetEmployee, request.id);
  };

  /**
   * @description: Validates and logs technician action notes and updates stage in store
   * @param {React.SyntheticEvent} event - Form submit event
   * @returns {void}
   */
  const handleTakeAction = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (isUpdating) return;
    if (!actionNotesInput.trim()) {
      toast.error(
        translateRequest('toasts.errorSpecifyAction', {
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.ERROR_SPECIFY_ACTION,
        }),
      );
      return;
    }

    setIsUpdating(true);
    try {
      await markActionTaken(liveRequest.id, adminActor, actionNotesInput.trim());
      toast.success(
        translateRequest('toasts.actionLogged', {
          requestId: liveRequest.requestId,
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.TOAST_ACTION_LOGGED(
            liveRequest.requestId,
          ),
        }),
      );
      setActiveActionTab(ADMIN_ACTION_TABS.OVERVIEW);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to record action.'));
    } finally {
      setIsUpdating(false);
    }
  };

  /**
   * @description: Validates resolution notes, transitions request to Resolved status, and synchronizes real-time state
   * @param {React.SyntheticEvent} event - Form submit event
   * @returns {void}
   */
  const handleResolve = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (isUpdating) return;
    if (!canResolveRequest) {
      toast.error(
        'Cannot resolve this asset request until the requested asset is allocated to the requesting employee.',
      );
      return;
    }
    setIsUpdating(true);
    try {
      await markAsResolved(
        liveRequest.id,
        adminActor,
        resolutionNotesInput.trim() ||
          translateRequest('toasts.resolutionDefaultNote', {
            defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.RESOLUTION_DEFAULT_NOTE,
          }),
      );
      toast.success(
        translateRequest('toasts.resolved', {
          requestId: liveRequest.requestId,
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.TOAST_RESOLVED(
            liveRequest.requestId,
          ),
        }),
      );
      setActiveActionTab(ADMIN_ACTION_TABS.OVERVIEW);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to resolve request.'));
    } finally {
      setIsUpdating(false);
    }
  };

  /**
   * @description: Validates rejection reason, logs rejection status against request, and closes rejection prompt
   * @param {React.SyntheticEvent} event - Form submit event
   * @returns {void}
   */
  const handleReject = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (isUpdating) return;
    if (!rejectionReasonInput.trim()) {
      toast.error(
        translateRequest('toasts.errorRejectionReason', {
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.ERROR_REJECTION_REASON,
        }),
      );
      return;
    }

    setIsUpdating(true);
    try {
      await rejectRequest(liveRequest.id, adminActor, rejectionReasonInput.trim());
      toast.error(
        translateRequest('toasts.rejected', {
          requestId: liveRequest.requestId,
          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.MESSAGES.TOAST_REJECTED(
            liveRequest.requestId,
          ),
        }),
      );
      setShowRejectPrompt(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to reject request.'));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[650px] p-6 max-h-[92vh] overflow-y-auto text-left rounded-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-[#155DFC] dark:bg-blue-500/20 dark:text-blue-400">
                {request.workflowMode === REQUEST_WORKFLOW_MODES.NEW_ASSET ? (
                  <PackagePlus className="size-6" />
                ) : (
                  <Wrench className="size-6 text-amber-500" />
                )}
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
                  <span>{request.requestId}</span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-muted-foreground">
                    {request.workflowMode === REQUEST_WORKFLOW_MODES.NEW_ASSET
                      ? translateRequest('modal.badgeNewAsset', {
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.NEW_ASSET_BADGE,
                        })
                      : translateRequest('modal.badgeIssue', {
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.ISSUE_BADGE,
                        })}
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  {translateRequest('modal.submittedBy', {
                    name: request.employeeName,
                    dept: request.department,
                    priority: translateRequest(`priorities.${request.priority}`, {
                      defaultValue: request.priority,
                    }),
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.SUBMITTED_BY(
                      request.employeeName,
                      request.department,
                      request.priority,
                    ),
                  })}
                </DialogDescription>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {translateRequest(`statuses.${request.status}`, { defaultValue: request.status })}
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">
                {formatDate(request.createdAt)}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-3 text-xs">
          {/* Lifecycle Stepper with Status Indicators */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                {translateRequest('modal.stepperTitle', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.TITLE,
                })}
              </span>
              <span className="text-[11px] font-semibold text-foreground">
                {isResolved
                  ? translateRequest('modal.step3Title', {
                      defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STAGES.RESOLVED,
                    })
                  : isActionTaken
                    ? translateRequest('modal.step2Title', {
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STAGES.ACTION_TAKEN,
                      })
                    : isReviewed
                      ? translateRequest('modal.step1Title', {
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STAGES.REVIEWED,
                        })
                      : isRejected
                        ? translateRequest('modal.rejectedBannerTitle', {
                            defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STAGES.REJECTED,
                          })
                        : translateRequest('modal.step1Pending', {
                            defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STAGES.PENDING,
                          })}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Indicator 1: Reviewed */}
              <div
                className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                  isReviewed
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground'
                }`}
              >
                <div
                  className={`size-6 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    isReviewed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-muted-foreground'
                  }`}
                >
                  {isReviewed ? (
                    <Check className="size-3.5 stroke-[3]" />
                  ) : (
                    ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_1_NUMBER
                  )}
                </div>
                <p className="font-bold text-xs">
                  {translateRequest('modal.step1Title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_1_TITLE,
                  })}
                </p>
                <p className="text-[10px] opacity-80">
                  {isReviewed
                    ? translateRequest('modal.step1Checked', {
                        name: request.reviewedBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_1_CHECKED(
                          request.reviewedBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        ),
                      })
                    : translateRequest('modal.step1Pending', {
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_1_PENDING,
                      })}
                </p>
              </div>

              {/* Indicator 2: Action Taken */}
              <div
                className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                  isActionTaken
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground'
                }`}
              >
                <div
                  className={`size-6 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    isActionTaken
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-muted-foreground'
                  }`}
                >
                  {isActionTaken ? (
                    <Check className="size-3.5 stroke-[3]" />
                  ) : (
                    ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_2_NUMBER
                  )}
                </div>
                <p className="font-bold text-xs">
                  {translateRequest('modal.step2Title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_2_TITLE,
                  })}
                </p>
                <p className="text-[10px] opacity-80">
                  {isActionTaken
                    ? translateRequest('modal.step2Checked', {
                        name: request.actionTakenBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_2_CHECKED(
                          request.actionTakenBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        ),
                      })
                    : translateRequest('modal.step2Pending', {
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_2_PENDING,
                      })}
                </p>
              </div>

              {/* Indicator 3: Resolved */}
              <div
                className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                  isResolved
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground'
                }`}
              >
                <div
                  className={`size-6 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                    isResolved
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-muted-foreground'
                  }`}
                >
                  {isResolved ? (
                    <Check className="size-3.5 stroke-[3]" />
                  ) : (
                    ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_3_NUMBER
                  )}
                </div>
                <p className="font-bold text-xs">
                  {translateRequest('modal.step3Title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_3_TITLE,
                  })}
                </p>
                <p className="text-[10px] opacity-80">
                  {isResolved
                    ? translateRequest('modal.step3Checked', {
                        name: request.resolvedBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_3_CHECKED(
                          request.resolvedBy || ACTOR_DEFAULTS.FALLBACK_ADMIN,
                        ),
                      })
                    : translateRequest('modal.step3Pending', {
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.STEPPER.STEP_3_PENDING,
                      })}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Navigation Buttons */}
          {!isRejected && !isResolved && (
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveActionTab(ADMIN_ACTION_TABS.OVERVIEW)}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeActionTab === ADMIN_ACTION_TABS.OVERVIEW
                    ? 'bg-white dark:bg-slate-900 text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {translateRequest('modal.tabOverview', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.TABS.OVERVIEW,
                })}
              </button>

              <button
                type="button"
                onClick={() => setActiveActionTab(ADMIN_ACTION_TABS.ACTION)}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeActionTab === ADMIN_ACTION_TABS.ACTION
                    ? 'bg-[#155DFC] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {translateRequest('modal.tabAction', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.TABS.ACTION,
                })}
              </button>

              <button
                type="button"
                disabled={!canResolveRequest}
                onClick={() => canResolveRequest && setActiveActionTab(ADMIN_ACTION_TABS.RESOLVE)}
                title={
                  !canResolveRequest
                    ? 'Allocate the requested asset to the employee before resolving'
                    : undefined
                }
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                  !canResolveRequest
                    ? 'opacity-50 cursor-not-allowed text-muted-foreground'
                    : activeActionTab === ADMIN_ACTION_TABS.RESOLVE
                      ? 'bg-emerald-600 text-white shadow-xs cursor-pointer'
                      : 'text-muted-foreground hover:text-foreground cursor-pointer'
                }`}
              >
                {translateRequest('modal.tabResolve', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.TABS.RESOLVE,
                })}
              </button>
            </div>
          )}

          {/* ── Sub-panel: Request Details Overview ── */}
          {activeActionTab === ADMIN_ACTION_TABS.OVERVIEW && (
            <div className="space-y-3.5">
              {/* Subject & Description */}
              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-background space-y-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  {translateRequest('modal.subjectSection', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.SUBJECT_SECTION,
                  })}
                </span>
                <h4 className="text-sm font-bold text-foreground">{request.title}</h4>
                <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                  {request.description}
                </p>
              </div>

              {/* Requester & Asset Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <User className="size-3" />{' '}
                    {translateRequest('modal.requesterSection', {
                      defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.REQUESTER_SECTION,
                    })}
                  </span>
                  <p className="font-semibold text-foreground">{request.employeeName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {translateRequest('modal.departmentEmail', {
                      dept: request.department,
                      email: request.employeeEmail,
                      defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.DEPARTMENT_EMAIL(
                        request.department,
                        request.employeeEmail,
                      ),
                    })}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Laptop className="size-3" />{' '}
                    {translateRequest('modal.targetHardwareSection', {
                      defaultValue:
                        ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.TARGET_HARDWARE_SECTION,
                    })}
                  </span>
                  <p className="font-semibold text-foreground">
                    {request.assetName ||
                      translateRequest('modal.hardwareGeneral', {
                        defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.HARDWARE_GENERAL,
                      })}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {request.assetId
                      ? translateRequest('modal.assetIdPrefix', {
                          id: request.assetId,
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.ASSET_ID_PREFIX(
                            request.assetId,
                          ),
                        })
                      : translateRequest('modal.hardwareNotTied', {
                          defaultValue:
                            ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.HARDWARE_NOT_TIED,
                        })}
                  </p>
                </div>
              </div>

              {/* Status Notice for Completed / Closed Requests */}
              {isResolved && (
                <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-start gap-3">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div className="space-y-0.5 text-xs">
                    <p className="font-semibold text-emerald-900 dark:text-emerald-300">
                      {translateRequest('modal.resolvedBannerTitle', {
                        defaultValue:
                          ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.RESOLVED_BANNER_TITLE,
                      })}
                    </p>
                    {request.resolutionNotes && (
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        {request.resolutionNotes}
                      </p>
                    )}
                    {request.resolvedBy && (
                      <p className="text-muted-foreground text-[10px]">
                        {translateRequest('modal.resolvedBy', {
                          name: request.resolvedBy,
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.RESOLVED_BY(
                            request.resolvedBy,
                          ),
                        })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {isRejected && (
                <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/50 dark:bg-rose-950/20 flex items-start gap-3">
                  <XCircle className="size-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                  <div className="space-y-0.5 text-xs">
                    <p className="font-semibold text-rose-900 dark:text-rose-300">
                      {translateRequest('modal.rejectedBannerTitle', {
                        defaultValue:
                          ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.REJECTED_BANNER_TITLE,
                      })}
                    </p>
                    {request.rejectionReason && (
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        {translateRequest('modal.rejectionReason', {
                          reason: request.rejectionReason,
                          defaultValue:
                            ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.REJECTION_REASON(
                              request.rejectionReason,
                            ),
                        })}
                      </p>
                    )}
                    {request.rejectedBy && (
                      <p className="text-muted-foreground text-[10px]">
                        {translateRequest('modal.rejectedBy', {
                          name: request.rejectedBy,
                          defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.REJECTED_BY(
                            request.rejectedBy,
                          ),
                        })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Progress Actions (Only displayed when request is active) */}
              {!isResolved && !isRejected && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                    {translateRequest('modal.quickTriggersTitle', {
                      defaultValue:
                        ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.QUICK_TRIGGERS_TITLE,
                    })}
                  </span>

                  {!isIssueReport && !isRequestedAssetAllocatedToEmployee && (
                    <div className="p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>
                        Allocate the requested asset to {liveRequest.employeeName} before resolving this request.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {isIssueReport ? (
                      !hasMaintenanceTicket && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleCreateMaintenanceTicketClick}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs font-semibold"
                        >
                          <Wrench className="size-3.5" />
                          <span>
                            {translateRequest('modal.btnCreateMaintenance', {
                              defaultValue:
                                ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_CREATE_MAINTENANCE,
                            })}
                          </span>
                        </Button>
                      )
                    ) : isRequestedAssetAllocatedToEmployee ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
                        <PackageCheck className="size-3.5" />
                        <span>Asset Allocated</span>
                      </span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleAllocateClick}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs font-semibold"
                      >
                        <PackageCheck className="size-3.5" />
                        <span>
                          {translateRequest('modal.btnAllocateAsset', {
                            defaultValue:
                              ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_ALLOCATE_ASSET,
                          })}
                        </span>
                      </Button>
                    )}

                    {!isActionTaken && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setActiveActionTab(ADMIN_ACTION_TABS.ACTION)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Sparkles className="size-3.5" />
                        <span>
                          {translateRequest('modal.btnTakeAction', {
                            defaultValue:
                              ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_TAKE_ACTION,
                          })}
                        </span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      disabled={!canResolveRequest}
                      onClick={() => canResolveRequest && setActiveActionTab(ADMIN_ACTION_TABS.RESOLVE)}
                      title={
                        !canResolveRequest
                          ? 'Allocate the requested asset to the employee before resolving'
                          : undefined
                      }
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="size-3.5" />
                      <span>
                        {translateRequest('modal.btnMarkResolved', {
                          defaultValue:
                            ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_MARK_RESOLVED,
                        })}
                      </span>
                    </Button>

                    <div className="ml-auto flex items-center gap-2">
                      {!isReviewed && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleMarkReviewed}
                          className="bg-[#155DFC] hover:bg-[#0D4ECC] text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shadow-xs"
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>
                            {translateRequest('modal.btnAcceptReview', {
                              defaultValue:
                                ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_ACCEPT_REVIEW,
                            })}
                          </span>
                        </Button>
                      )}

                      {!isActionTaken && !hasMaintenanceTicket && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowRejectPrompt(true)}
                          className="text-xs h-8 px-3 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <XCircle className="size-3.5 mr-1" />
                          <span>
                            {translateRequest('modal.btnReject', {
                              defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_REJECT,
                            })}
                          </span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Sub-panel: Take Action ── */}
          {activeActionTab === ADMIN_ACTION_TABS.ACTION && (
            <form
              onSubmit={handleTakeAction}
              className="space-y-3.5 p-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-[#155DFC]" />
                <h4 className="text-xs font-bold text-foreground">
                  {translateRequest('modal.actionForm.title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.ACTION_FORM.TITLE,
                  })}
                </h4>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {translateRequest('modal.actionForm.description', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.ACTION_FORM.DESCRIPTION,
                })}
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  {translateRequest('modal.actionForm.label', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.ACTION_FORM.LABEL,
                  })}
                </label>
                <textarea
                  rows={3}
                  value={actionNotesInput}
                  onChange={(event) => setActionNotesInput(event.target.value)}
                  placeholder={translateRequest('modal.actionForm.placeholder', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.ACTION_FORM.PLACEHOLDER,
                  })}
                  className="w-full rounded-xl border border-slate-200/80 dark:border-slate-800 bg-background p-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#155DFC]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveActionTab(ADMIN_ACTION_TABS.OVERVIEW)}
                  className="text-xs h-8 px-3 cursor-pointer"
                >
                  {translateRequest('modal.btnCancel', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_CANCEL,
                  })}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-[#155DFC] hover:bg-[#0D4ECC] text-white text-xs h-8 px-4 cursor-pointer font-semibold shadow-xs"
                >
                  <Check className="size-3.5 mr-1" />
                  <span>
                    {translateRequest('modal.actionForm.confirmButton', {
                      defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.ACTION_FORM.CONFIRM_BUTTON,
                    })}
                  </span>
                </Button>
              </div>
            </form>
          )}

          {/* ── Sub-panel: Resolve Ticket ── */}
          {activeActionTab === ADMIN_ACTION_TABS.RESOLVE && (
            <form
              onSubmit={handleResolve}
              className="space-y-3.5 p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <h4 className="text-xs font-bold text-foreground">
                  {translateRequest('modal.resolveForm.title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.RESOLVE_FORM.TITLE,
                  })}
                </h4>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {translateRequest('modal.resolveForm.description', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.RESOLVE_FORM.DESCRIPTION,
                })}
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  {translateRequest('modal.resolveForm.label', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.RESOLVE_FORM.LABEL,
                  })}
                </label>
                <textarea
                  rows={3}
                  value={resolutionNotesInput}
                  onChange={(event) => setResolutionNotesInput(event.target.value)}
                  placeholder={translateRequest('modal.resolveForm.placeholder', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.RESOLVE_FORM.PLACEHOLDER,
                  })}
                  className="w-full rounded-xl border border-slate-200/80 dark:border-slate-800 bg-background p-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveActionTab(ADMIN_ACTION_TABS.OVERVIEW)}
                  className="text-xs h-8 px-3 cursor-pointer"
                >
                  {translateRequest('modal.btnCancel', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_CANCEL,
                  })}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-4 cursor-pointer font-semibold shadow-xs"
                >
                  <Check className="size-3.5 mr-1" />
                  <span>
                    {translateRequest('modal.resolveForm.confirmButton', {
                      defaultValue:
                        ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.RESOLVE_FORM.CONFIRM_BUTTON,
                    })}
                  </span>
                </Button>
              </div>
            </form>
          )}

          {/* ── Rejection Confirmation Dialog ── */}
          {showRejectPrompt && (
            <form
              onSubmit={handleReject}
              className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 space-y-3"
            >
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold">
                <AlertTriangle className="size-4" />
                <span>
                  {translateRequest('modal.rejectForm.title', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.REJECT_FORM.TITLE,
                  })}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {translateRequest('modal.rejectForm.description', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.REJECT_FORM.DESCRIPTION,
                })}
              </p>

              <Input
                type="text"
                value={rejectionReasonInput}
                onChange={(event) => setRejectionReasonInput(event.target.value)}
                placeholder={translateRequest('modal.rejectForm.placeholder', {
                  defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.REJECT_FORM.PLACEHOLDER,
                })}
                className="text-xs h-9 bg-background"
                required
              />

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRejectPrompt(false)}
                  className="text-xs h-8 px-3 cursor-pointer"
                >
                  {translateRequest('modal.btnCancel', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_CANCEL,
                  })}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs h-8 px-3 cursor-pointer font-semibold"
                >
                  {translateRequest('modal.rejectForm.confirmButton', {
                    defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.REJECT_FORM.CONFIRM_BUTTON,
                  })}
                </Button>
              </div>
            </form>
          )}
        </div>

        <DialogFooter className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-muted-foreground">
            {translateRequest('modal.footerNotice', {
              defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.FOOTER_NOTICE,
            })}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 cursor-pointer"
          >
            {translateRequest('modal.btnClose', {
              defaultValue: ADMIN_REQUEST_ACTION_MODAL_CONSTANTS.LABELS.BTN_CLOSE,
            })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
