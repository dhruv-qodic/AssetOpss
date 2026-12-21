import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  EmployeeAssetRequest,
  CreateEmployeeRequestInput,
  EmployeeRequestStatus,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import { useAssetStore } from './useAssetStore';
import { useMaintenanceStore } from './useMaintenanceStore';
import { useActivityStore } from './useActivityStore';
import { getInitials } from '@/utils/string';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

interface EmployeePortalState {
  requests: EmployeeAssetRequest[];
  isRequestModalOpen: boolean;
  selectedAssetForRequest: { id: string; name: string } | null;
  requestWorkflowMode: EmployeeRequestWorkflowMode;

  // Actions
  openRequestModal: (
    asset?: { id: string; name: string },
    initialMode?: EmployeeRequestWorkflowMode,
  ) => void;
  closeRequestModal: () => void;
  setRequestWorkflowMode: (mode: EmployeeRequestWorkflowMode) => void;
  createRequest: (
    input: CreateEmployeeRequestInput,
    employee: { id: string; name: string; email: string; employeeId?: string; department?: string },
  ) => EmployeeAssetRequest;
  updateRequestStatus: (requestId: string, status: EmployeeRequestStatus, notes?: string) => void;

  // Real-time Admin & Manager Lifecycle Actions
  markAsReviewed: (requestId: string, admin: { name: string; id?: string }, notes?: string) => void;
  markActionTaken: (
    requestId: string,
    admin: { name: string; id?: string },
    notes?: string,
  ) => void;
  markAsResolved: (requestId: string, admin: { name: string; id?: string }, notes?: string) => void;
  rejectRequest: (requestId: string, admin: { name: string; id?: string }, reason: string) => void;
  deleteRequest: (requestId: string) => void;

  getRequestsForEmployee: (email: string, employeeId?: string) => EmployeeAssetRequest[];
}

/**
 * @description: Zustand store managing employee asset requisitions, issue tickets, and lifecycle review actions
 */
export const useEmployeePortalStore = create<EmployeePortalState>()(
  persist(
    (set, get) => ({
      requests: [],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE,

      openRequestModal: (asset, initialMode) => {
        const mode =
          initialMode ||
          (asset
            ? STORE_CONSTANTS.EMPLOYEE_PORTAL.WORKFLOW_MODES.REPORT_ISSUE
            : STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE);
        set({
          isRequestModalOpen: true,
          selectedAssetForRequest: asset || null,
          requestWorkflowMode: mode,
        });
      },

      closeRequestModal: () =>
        set({
          isRequestModalOpen: false,
          selectedAssetForRequest: null,
          requestWorkflowMode: STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE,
        }),

      setRequestWorkflowMode: (mode) => set({ requestWorkflowMode: mode }),

      createRequest: (input, employee) => {
        const count = get().requests.length + STORE_CONSTANTS.EMPLOYEE_PORTAL.REQUEST_ID_OFFSET;
        const now = new Date().toISOString();

        const newRequest: EmployeeAssetRequest = {
          id: `${STORE_CONSTANTS.EMPLOYEE_PORTAL.ID_PREFIX}${crypto.randomUUID()}`,
          requestId: `${STORE_CONSTANTS.EMPLOYEE_PORTAL.REQUEST_ID_PREFIX}${count}`,
          employeeId: employee.employeeId || employee.id,
          employeeName: employee.name,
          employeeEmail: employee.email,
          department: employee.department || STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_DEPARTMENT,
          type: input.type,
          workflowMode: input.workflowMode || STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_WORKFLOW_MODE,
          issueCategory: input.issueCategory,
          title: input.title.trim(),
          description: input.description.trim(),
          assetId: input.assetId,
          assetName: input.assetName,
          priority: input.priority || STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_PRIORITY,
          status: STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_STATUS,
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          requests: [newRequest, ...state.requests],
          isRequestModalOpen: false,
          selectedAssetForRequest: null,
        }));

        try {
          const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
          const isIssueReport =
            newRequest.workflowMode === EMPLOYEE_PORTAL.WORKFLOW_MODES.REPORT_ISSUE ||
            newRequest.type === EMPLOYEE_PORTAL.REQUEST_TYPES.MAINTENANCE;
          const initials = getInitials(employee.name);

          if (isIssueReport) {
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_MAINTENANCE,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_MAINTENANCE,
              action: EMPLOYEE_PORTAL.ACTIVITY.ISSUE_REPORTED,
              title: EMPLOYEE_PORTAL.MESSAGES.ISSUE_TITLE(newRequest.title),
              description: EMPLOYEE_PORTAL.MESSAGES.ISSUE_DESCRIPTION(
                newRequest.requestId,
                newRequest.assetName,
                newRequest.issueCategory || EMPLOYEE_PORTAL.DEFAULT_DEPARTMENT,
                newRequest.priority,
              ),
              entityName: newRequest.assetName || EMPLOYEE_PORTAL.ACTIVITY.HARDWARE_ISSUE,
              entityId: newRequest.assetId || newRequest.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: employee.name,
                email: employee.email,
                role: SHARED.ROLES.EMPLOYEE,
                avatarInitials: initials,
              },
              department: employee.department || EMPLOYEE_PORTAL.DEFAULT_DEPARTMENT,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.ISSUE_REPORTED,
                variant: SHARED.BADGE_VARIANTS.AMBER,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.ISSUE_REPORTED,
              badgeClass: SHARED.BADGE_CLASSES.AMBER,
              isUnread: true,
              metadata: {
                requestId: newRequest.requestId,
                workflowMode: EMPLOYEE_PORTAL.WORKFLOW_MODES.REPORT_ISSUE,
                issueCategory: newRequest.issueCategory || EMPLOYEE_PORTAL.DEFAULT_DEPARTMENT,
                priority: newRequest.priority,
                employeeId: employee.employeeId || employee.id,
                employeeEmail: employee.email,
                assetId: newRequest.assetId || '',
                assetName: newRequest.assetName || '',
              },
            });
          } else {
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_CREATED,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_CREATED,
              action: EMPLOYEE_PORTAL.ACTIVITY.ASSET_REQUESTED,
              title: EMPLOYEE_PORTAL.MESSAGES.REQUEST_TITLE(
                newRequest.assetName || newRequest.title,
              ),
              description: EMPLOYEE_PORTAL.MESSAGES.REQUEST_DESCRIPTION(
                newRequest.requestId,
                newRequest.assetName || newRequest.title,
                newRequest.priority,
              ),
              entityName: newRequest.assetName || newRequest.title,
              entityId: newRequest.assetId || newRequest.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: employee.name,
                email: employee.email,
                role: SHARED.ROLES.EMPLOYEE,
                avatarInitials: initials,
              },
              department: employee.department || EMPLOYEE_PORTAL.DEFAULT_DEPARTMENT,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.REQUESTED,
                variant: SHARED.BADGE_VARIANTS.BLUE,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.REQUESTED,
              badgeClass: SHARED.BADGE_CLASSES.BLUE,
              isUnread: true,
              metadata: {
                requestId: newRequest.requestId,
                workflowMode: EMPLOYEE_PORTAL.WORKFLOW_MODES.NEW_ASSET,
                priority: newRequest.priority,
                employeeId: employee.employeeId || employee.id,
                employeeEmail: employee.email,
                assetId: newRequest.assetId || '',
                assetName: newRequest.assetName || '',
              },
            });
          }
        } catch {
          // Gracefully continue even if activity logging fails
        }

        return newRequest;
      },

      updateRequestStatus: (requestId, status, notes) => {
        const now = new Date().toISOString();
        set((state) => ({
          requests: state.requests.map((requestItem) => {
            if (requestItem.id !== requestId && requestItem.requestId !== requestId)
              return requestItem;

            const { STATUSES } = STORE_CONSTANTS.EMPLOYEE_PORTAL;
            const isResolvedStatus = status === STATUSES.RESOLVED || status === STATUSES.COMPLETED;
            const isActionStatus =
              status === STATUSES.ACTION_TAKEN || status === STATUSES.IN_PROGRESS;
            const isReviewedStatus = status === STATUSES.REVIEWED || status === STATUSES.APPROVED;

            return {
              ...requestItem,
              status,
              isReviewed:
                isReviewedStatus || isActionStatus || isResolvedStatus
                  ? true
                  : requestItem.isReviewed,
              isActionTaken: isActionStatus || isResolvedStatus ? true : requestItem.isActionTaken,
              isResolved: isResolvedStatus ? true : requestItem.isResolved,
              resolutionNotes: notes || requestItem.resolutionNotes,
              updatedAt: now,
            };
          }),
        }));
      },

      markAsReviewed: (requestId, admin, notes) => {
        const now = new Date().toISOString();
        const currentTarget = get().requests.find(
          (r) => r.id === requestId || r.requestId === requestId,
        );
        set((state) => ({
          requests: state.requests.map((requestItem) => {
            if (requestItem.id !== requestId && requestItem.requestId !== requestId)
              return requestItem;

            return {
              ...requestItem,
              isReviewed: true,
              reviewedAt: requestItem.reviewedAt || now,
              reviewedBy: admin.name,
              reviewNotes: notes || requestItem.reviewNotes,
              // Only advance status if currently pending
              status:
                requestItem.status === STORE_CONSTANTS.EMPLOYEE_PORTAL.STATUSES.PENDING
                  ? STORE_CONSTANTS.EMPLOYEE_PORTAL.STATUSES.REVIEWED
                  : requestItem.status,
              updatedAt: now,
            };
          }),
        }));

        if (currentTarget) {
          try {
            const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_UPDATED,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_UPDATED,
              action: EMPLOYEE_PORTAL.ACTIVITY.REQUEST_REVIEWED,
              title: EMPLOYEE_PORTAL.MESSAGES.REVIEWED_TITLE(currentTarget.requestId),
              description: EMPLOYEE_PORTAL.MESSAGES.REVIEWED_DESCRIPTION(
                currentTarget.requestId,
                currentTarget.assetName || currentTarget.title,
                admin.name,
              ),
              entityName: currentTarget.assetName || currentTarget.title,
              entityId: currentTarget.assetId || currentTarget.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: admin.name,
                email: `${admin.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${SHARED.EMAIL_DOMAIN}`,
                role: SHARED.ROLES.IT_ADMIN,
                avatarInitials: getInitials(admin.name),
              },
              department: currentTarget.department,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.REVIEWED,
                variant: SHARED.BADGE_VARIANTS.INDIGO,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.REVIEWED,
              badgeClass: SHARED.BADGE_CLASSES.INDIGO,
              isUnread: true,
              metadata: {
                requestId: currentTarget.requestId,
                employeeId: currentTarget.employeeId,
                employeeEmail: currentTarget.employeeEmail,
                status: EMPLOYEE_PORTAL.STATUSES.REVIEWED,
              },
            });
          } catch {
            // activity logging is non-blocking
          }
        }
      },

      markActionTaken: (requestId, admin, notes) => {
        const now = new Date().toISOString();
        const currentTarget = get().requests.find(
          (r) => r.id === requestId || r.requestId === requestId,
        );
        set((state) => ({
          requests: state.requests.map((requestItem) => {
            if (requestItem.id !== requestId && requestItem.requestId !== requestId)
              return requestItem;

            return {
              ...requestItem,
              isReviewed: true,
              reviewedAt: requestItem.reviewedAt || now,
              reviewedBy: requestItem.reviewedBy || admin.name,
              isActionTaken: true,
              actionTakenAt: now,
              actionTakenBy: admin.name,
              actionNotes: notes || requestItem.actionNotes,
              status: STORE_CONSTANTS.EMPLOYEE_PORTAL.STATUSES.ACTION_TAKEN,
              updatedAt: now,
            };
          }),
        }));

        if (currentTarget) {
          try {
            const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_UPDATED,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_UPDATED,
              action: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TAKEN,
              title: EMPLOYEE_PORTAL.MESSAGES.ACTION_TAKEN_TITLE(currentTarget.requestId),
              description: EMPLOYEE_PORTAL.MESSAGES.ACTION_TAKEN_DESCRIPTION(
                currentTarget.requestId,
                currentTarget.assetName || currentTarget.title,
                admin.name,
              ),
              entityName: currentTarget.assetName || currentTarget.title,
              entityId: currentTarget.assetId || currentTarget.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: admin.name,
                email: `${admin.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${SHARED.EMAIL_DOMAIN}`,
                role: SHARED.ROLES.IT_ADMIN,
                avatarInitials: getInitials(admin.name),
              },
              department: currentTarget.department,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TAKEN,
                variant: SHARED.BADGE_VARIANTS.BLUE,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TAKEN,
              badgeClass: SHARED.BADGE_CLASSES.BLUE,
              isUnread: true,
              metadata: {
                requestId: currentTarget.requestId,
                employeeId: currentTarget.employeeId,
                employeeEmail: currentTarget.employeeEmail,
                status: EMPLOYEE_PORTAL.STATUSES.ACTION_TAKEN,
              },
            });
          } catch {
            // activity logging is non-blocking
          }
        }
      },

      markAsResolved: (requestId, admin, notes) => {
        const now = new Date().toISOString();
        const currentTarget = get().requests.find(
          (r) => r.id === requestId || r.requestId === requestId,
        );
        set((state) => ({
          requests: state.requests.map((requestItem) => {
            if (requestItem.id !== requestId && requestItem.requestId !== requestId)
              return requestItem;

            return {
              ...requestItem,
              isReviewed: true,
              reviewedAt: requestItem.reviewedAt || now,
              reviewedBy: requestItem.reviewedBy || admin.name,
              isActionTaken: true,
              actionTakenAt: requestItem.actionTakenAt || now,
              actionTakenBy: requestItem.actionTakenBy || admin.name,
              isResolved: true,
              resolvedAt: now,
              resolvedBy: admin.name,
              resolutionNotes:
                notes ||
                requestItem.resolutionNotes ||
                STORE_CONSTANTS.EMPLOYEE_PORTAL.DEFAULT_RESOLUTION_NOTE,
              status: STORE_CONSTANTS.EMPLOYEE_PORTAL.STATUSES.RESOLVED,
              updatedAt: now,
            };
          }),
        }));

        if (currentTarget) {
          try {
            const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_UPDATED,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_UPDATED,
              action: EMPLOYEE_PORTAL.ACTIVITY.REQUEST_RESOLVED,
              title: EMPLOYEE_PORTAL.MESSAGES.RESOLVED_TITLE(currentTarget.requestId),
              description: EMPLOYEE_PORTAL.MESSAGES.RESOLVED_DESCRIPTION(
                currentTarget.requestId,
                currentTarget.assetName || currentTarget.title,
                admin.name,
              ),
              entityName: currentTarget.assetName || currentTarget.title,
              entityId: currentTarget.assetId || currentTarget.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: admin.name,
                email: `${admin.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${SHARED.EMAIL_DOMAIN}`,
                role: SHARED.ROLES.IT_ADMIN,
                avatarInitials: getInitials(admin.name),
              },
              department: currentTarget.department,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.RESOLVED,
                variant: SHARED.BADGE_VARIANTS.EMERALD,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.RESOLVED,
              badgeClass: SHARED.BADGE_CLASSES.EMERALD,
              isUnread: true,
              metadata: {
                requestId: currentTarget.requestId,
                employeeId: currentTarget.employeeId,
                employeeEmail: currentTarget.employeeEmail,
                status: EMPLOYEE_PORTAL.STATUSES.RESOLVED,
              },
            });
          } catch {
            // activity logging is non-blocking
          }
        }
      },

      rejectRequest: (requestId, admin, reason) => {
        const now = new Date().toISOString();
        const currentTarget = get().requests.find(
          (r) => r.id === requestId || r.requestId === requestId,
        );
        set((state) => ({
          requests: state.requests.map((requestItem) => {
            if (requestItem.id !== requestId && requestItem.requestId !== requestId)
              return requestItem;

            return {
              ...requestItem,
              isRejected: true,
              rejectedAt: now,
              rejectedBy: admin.name,
              rejectionReason: reason,
              status: STORE_CONSTANTS.EMPLOYEE_PORTAL.STATUSES.REJECTED,
              resolutionNotes: STORE_CONSTANTS.EMPLOYEE_PORTAL.MESSAGES.REJECTED_NOTES(reason),
              updatedAt: now,
            };
          }),
        }));

        if (currentTarget) {
          try {
            const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
            useActivityStore.getState().logActivity({
              type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_UPDATED,
              category: SHARED.CATEGORIES.ASSET,
              actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_UPDATED,
              action: EMPLOYEE_PORTAL.ACTIVITY.REQUEST_REJECTED,
              title: EMPLOYEE_PORTAL.MESSAGES.REJECTED_TITLE(currentTarget.requestId),
              description: EMPLOYEE_PORTAL.MESSAGES.REJECTED_DESCRIPTION(
                currentTarget.requestId,
                currentTarget.assetName || currentTarget.title,
                admin.name,
                reason,
              ),
              entityName: currentTarget.assetName || currentTarget.title,
              entityId: currentTarget.assetId || currentTarget.requestId,
              entityType: SHARED.ENTITY_TYPES.ASSET,
              actor: {
                name: admin.name,
                email: `${admin.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${SHARED.EMAIL_DOMAIN}`,
                role: SHARED.ROLES.IT_ADMIN,
                avatarInitials: getInitials(admin.name),
              },
              department: currentTarget.department,
              location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
              statusBadge: {
                label: EMPLOYEE_PORTAL.ACTIVITY.REJECTED,
                variant: SHARED.BADGE_VARIANTS.ROSE,
              },
              badge: EMPLOYEE_PORTAL.ACTIVITY.REJECTED,
              badgeClass: SHARED.BADGE_CLASSES.ROSE,
              isUnread: true,
              metadata: {
                requestId: currentTarget.requestId,
                employeeId: currentTarget.employeeId,
                employeeEmail: currentTarget.employeeEmail,
                status: EMPLOYEE_PORTAL.STATUSES.REJECTED,
              },
            });
          } catch {
            // activity logging is non-blocking
          }
        }
      },

      deleteRequest: (requestId) => {
        const currentRequests = get().requests;
        const target = currentRequests.find(
          (requestItem) => requestItem.id === requestId || requestItem.requestId === requestId,
        );
        if (!target) return;

        // 1. Remove from requests list and clear active asset selection if matching
        set((state) => ({
          requests: state.requests.filter(
            (requestItem) =>
              requestItem.id !== target.id && requestItem.requestId !== target.requestId,
          ),
          selectedAssetForRequest:
            state.selectedAssetForRequest?.id === target.assetId
              ? null
              : state.selectedAssetForRequest,
        }));

        try {
          const { SHARED, EMPLOYEE_PORTAL } = STORE_CONSTANTS;
          useActivityStore.getState().logActivity({
            type: EMPLOYEE_PORTAL.ACTIVITY.TYPE_DELETED,
            category: SHARED.CATEGORIES.ASSET,
            actionType: EMPLOYEE_PORTAL.ACTIVITY.ACTION_TYPE_DELETED,
            action: EMPLOYEE_PORTAL.ACTIVITY.REQUEST_CANCELLED,
            title: EMPLOYEE_PORTAL.MESSAGES.CANCELLED_TITLE(target.requestId),
            description: EMPLOYEE_PORTAL.MESSAGES.CANCELLED_DESCRIPTION(
              target.requestId,
              target.title,
            ),
            entityName: target.assetName || target.title,
            entityId: target.requestId,
            entityType: SHARED.ENTITY_TYPES.ASSET,
            actor: {
              name: target.employeeName,
              email: target.employeeEmail,
              role: SHARED.ROLES.EMPLOYEE,
              avatarInitials: getInitials(target.employeeName),
            },
            department: target.department,
            location: EMPLOYEE_PORTAL.DEFAULT_LOCATION,
            statusBadge: {
              label: EMPLOYEE_PORTAL.ACTIVITY.CANCELLED,
              variant: SHARED.BADGE_VARIANTS.ROSE,
            },
            badge: EMPLOYEE_PORTAL.ACTIVITY.CANCELLED,
            badgeClass: SHARED.BADGE_CLASSES.ROSE,
            isUnread: true,
            metadata: {
              requestId: target.requestId,
              employeeId: target.employeeId,
              employeeEmail: target.employeeEmail,
              status: EMPLOYEE_PORTAL.STATUSES.CANCELLED,
            },
          });
        } catch {
          // activity logging is non-blocking
        }

        // 2. Clear any active allocation link in useAssetStore if pointing to this request
        try {
          const assetState = useAssetStore.getState();
          if (
            assetState.linkedRequestIdForAllocation === target.id ||
            assetState.linkedRequestIdForAllocation === target.requestId
          ) {
            useAssetStore.setState({ linkedRequestIdForAllocation: null });
          }
        } catch {
          // ignore
        }

        // 3. Clear any active maintenance modal link & delete linked maintenance tickets in useMaintenanceStore
        try {
          const mntState = useMaintenanceStore.getState();
          if (
            mntState.linkedRequestIdForMaintenance === target.id ||
            mntState.linkedRequestIdForMaintenance === target.requestId
          ) {
            useMaintenanceStore.setState({ linkedRequestIdForMaintenance: null });
          }

          // Delete any maintenance tickets created for or linked to this issue report
          const linkedTickets = mntState.tickets.filter((ticket) => {
            if (
              ticket.linkedRequestId &&
              (ticket.linkedRequestId === target.id || ticket.linkedRequestId === target.requestId)
            ) {
              return true;
            }
            if (target.actionNotes && target.actionNotes.includes(ticket.ticketId)) {
              return true;
            }
            return false;
          });

          linkedTickets.forEach((ticket) => {
            mntState.deleteTicket(ticket.id);
          });
        } catch {
          // ignore
        }
      },

      getRequestsForEmployee: (email, employeeId) => {
        const cleanEmail = email.trim().toLowerCase();
        const cleanId = employeeId?.trim().toLowerCase();

        return get().requests.filter((requestItem) => {
          const matchEmail =
            cleanEmail && requestItem.employeeEmail.trim().toLowerCase() === cleanEmail;
          const matchId = cleanId && requestItem.employeeId.trim().toLowerCase() === cleanId;
          return Boolean(matchEmail || matchId);
        });
      },
    }),
    {
      name: STORE_CONSTANTS.EMPLOYEE_PORTAL.STORAGE_KEY,
      partialize: (state) => ({
        requests: state.requests.filter(
          (requestItem) =>
            !(STORE_CONSTANTS.EMPLOYEE_PORTAL.SEED_REQUEST_IDS as readonly string[]).includes(
              requestItem.id,
            ),
        ),
      }),
      version: STORE_CONSTANTS.EMPLOYEE_PORTAL.PERSIST_VERSION,
      migrate: (persistedState: unknown) => {
        if (
          typeof persistedState === 'object' &&
          persistedState !== null &&
          STORE_CONSTANTS.EMPLOYEE_PORTAL.PERSIST_KEY_REQUESTS in persistedState &&
          Array.isArray((persistedState as { requests?: unknown }).requests)
        ) {
          const state = persistedState as { requests: EmployeeAssetRequest[] };
          return {
            ...state,
            requests: state.requests.filter(
              (requestItem) =>
                !(STORE_CONSTANTS.EMPLOYEE_PORTAL.SEED_REQUEST_IDS as readonly string[]).includes(
                  requestItem.id,
                ),
            ),
          };
        }
        return { requests: [] };
      },
    },
  ),
);
