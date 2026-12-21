import { create } from 'zustand';
import type {
  HistoryRecord,
  CreateActivityInput,
  HistoryCategory,
  HistoryActor,
} from '@/types/activity';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import {
  STORE_CONSTANTS,
  type ActivityBadgeVariant,
  type ActivityCategory,
  type ActivityEntityType,
} from '@/store/constants/useStoreConstant';
import { extractApiErrorMessage, getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import {
  fetchAllHistoryApi,
  markAllHistoryAsReadApi,
  markHistoryAsReadApi,
  type ListHistoryQueryParams,
} from '@/services/historyService';

const LEGACY_ACTIVITY_STORAGE_KEYS = [STORE_CONSTANTS.ACTIVITY.STORAGE_KEY, 'assetops_history'];

function clearLegacyActivityLocalStorage(): void {
  if (typeof window === 'undefined') return;
  for (const key of LEGACY_ACTIVITY_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }
}

clearLegacyActivityLocalStorage();

export interface HistoryKpiSummary {
  totalHistory: number;
  totalHistoryGrowth: string;
  assetActions: number;
  assetActionsRate: string;
  employeeActions: number;
  employeeActionsRate: string;
  allocationActions: number;
  allocationActionsRate: string;
  unreadCounts: {
    all: number;
    asset: number;
    employee: number;
    allocation: number;
  };
}

export interface LogActivityOptions {
  recordUndo?: boolean;
}

export interface ActivityStoreState {
  activities: HistoryRecord[];
  past: HistoryRecord[];
  present: HistoryRecord | null;
  future: HistoryRecord[];
  isLoading: boolean;
  hasFetched: boolean;
  error: string | null;

  fetchHistory: (params?: Omit<ListHistoryQueryParams, 'page' | 'limit'>) => Promise<HistoryRecord[]>;
  reloadHistory: () => Promise<void>;
  logActivity: (input: CreateActivityInput, options?: LogActivityOptions) => HistoryRecord;
  undo: () => boolean;
  redo: () => boolean;
  canUndo: () => boolean;
  canRedo: () => boolean;
  getUndoTarget: () => HistoryRecord | null;
  getRedoTarget: () => HistoryRecord | null;
  markAllAsRead: () => void;
  markAsRead: (id: string) => void;
  clearActivities: () => void;
  resetActivities: (seedWithMocks?: boolean) => void;
  getRecentActivities: (limit?: number) => HistoryRecord[];
  getKpiSummary: () => HistoryKpiSummary;
  getUnreadCount: (category?: HistoryCategory) => number;
}

import { formatRelativeTime } from '@/utils/date';
import { getInitials } from '@/utils/string';

export { formatRelativeTime };

/**
 * @description: Check if an activity record is an automated system alert (warranty or maintenance)
 * @param {HistoryRecord | CreateActivityInput | null} [record] - Record to check
 * @returns {boolean} True if system alert
 */
export function isSystemAlertRecord(record?: HistoryRecord | CreateActivityInput | null): boolean {
  if (!record) return false;
  return (
    record.metadata?.isWarningAlert === true ||
    record.metadata?.isWarrantyAlert === true ||
    record.metadata?.isMaintenanceAlert === true ||
    record.actionType === STORE_CONSTANTS.ACTIVITY.ALERT_ACTION_TYPES.WARRANTY_EXPIRING_SOON ||
    record.actionType === STORE_CONSTANTS.ACTIVITY.ALERT_ACTION_TYPES.WARRANTY_EXPIRED ||
    record.actionType === STORE_CONSTANTS.ACTIVITY.ALERT_ACTION_TYPES.MAINTENANCE_DUE
  );
}

/**
 * @description: Normalize actor data into standard HistoryActor representation
 * @param {string | Partial<HistoryActor>} [actor] - Raw actor string or object
 * @returns {HistoryActor} Normalized HistoryActor object
 */
function normalizeActor(actor?: string | Partial<HistoryActor>): HistoryActor {
  if (!actor) {
    return { ...STORE_CONSTANTS.ACTIVITY.DEFAULT_ACTOR };
  }
  if (typeof actor === 'string') {
    const initials = getInitials(actor);
    const emailName = actor.toLowerCase().replace(/[^a-z0-9]+/g, '.');
    return {
      name: actor,
      email: `${emailName}@${STORE_CONSTANTS.ACTIVITY.EMAIL_DOMAIN}`,
      role: actor.includes(STORE_CONSTANTS.ACTIVITY.ACTOR_ADMIN_KEYWORD)
        ? STORE_CONSTANTS.SHARED.ROLES.IT_ADMIN
        : STORE_CONSTANTS.SHARED.ROLES.STAFF,
      avatarInitials: initials,
    };
  }
  const name = actor.name || STORE_CONSTANTS.ACTIVITY.DEFAULT_ACTOR.name;
  return {
    name,
    email:
      actor.email ||
      `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${STORE_CONSTANTS.ACTIVITY.EMAIL_DOMAIN}`,
    role: actor.role || STORE_CONSTANTS.SHARED.ROLES.STAFF,
    avatarInitials: actor.avatarInitials || getInitials(name),
  };
}

/**
 * @description: Derive default category, badges, and action labels for an activity input
 * @param {CreateActivityInput} input - Activity creation input
 * @returns {object} Derived defaults including category, action, and statusBadge
 */
function deriveActivityDefaults(input: CreateActivityInput) {
  const typeKey = (
    input.actionType ||
    input.type ||
    STORE_CONSTANTS.ACTIVITY.DEFAULT_TYPE_KEY
  ).toLowerCase();
  const { CATEGORIES, ENTITY_TYPES, BADGE_VARIANTS } = STORE_CONSTANTS.SHARED;
  const { TYPE_KEYWORDS, LABELS } = STORE_CONSTANTS.ACTIVITY;

  let category: ActivityCategory;
  let action: string;
  let entityType: ActivityEntityType;
  let badgeLabel: string;
  let badgeVariant: ActivityBadgeVariant;

  if (
    typeKey.includes(TYPE_KEYWORDS.ALLOCAT) ||
    typeKey === TYPE_KEYWORDS.ASSIGNED ||
    typeKey === TYPE_KEYWORDS.RETURNED ||
    typeKey === TYPE_KEYWORDS.ALLOCATION_REALLOCATED
  ) {
    category = CATEGORIES.ALLOCATION;
    entityType = ENTITY_TYPES.ALLOCATION;
    if (typeKey.includes(TYPE_KEYWORDS.RETURN) || typeKey === TYPE_KEYWORDS.RETURNED) {
      action = LABELS.HARDWARE_RETURNED;
      badgeLabel = LABELS.RETURNED;
      badgeVariant = BADGE_VARIANTS.BLUE;
    } else if (typeKey.includes(TYPE_KEYWORDS.REALLOCAT)) {
      action = LABELS.HARDWARE_REALLOCATED;
      badgeLabel = LABELS.REALLOCATED;
      badgeVariant = BADGE_VARIANTS.INDIGO;
    } else {
      action = LABELS.HARDWARE_ALLOCATED;
      badgeLabel = LABELS.ALLOCATED;
      badgeVariant = BADGE_VARIANTS.INDIGO;
    }
  } else if (
    typeKey.startsWith(TYPE_KEYWORDS.EMPLOYEE_PREFIX) ||
    input.category === CATEGORIES.EMPLOYEE
  ) {
    category = CATEGORIES.EMPLOYEE;
    entityType = ENTITY_TYPES.EMPLOYEE;
    if (typeKey.includes(TYPE_KEYWORDS.CREATE) || typeKey.includes(TYPE_KEYWORDS.ONBOARD)) {
      action = LABELS.EMPLOYEE_ONBOARDED;
      badgeLabel = LABELS.ONBOARDED;
      badgeVariant = BADGE_VARIANTS.EMERALD;
    } else if (typeKey.includes(TYPE_KEYWORDS.DELETE) || typeKey.includes(TYPE_KEYWORDS.OFFBOARD)) {
      action = LABELS.EMPLOYEE_REMOVED;
      badgeLabel = LABELS.REMOVED;
      badgeVariant = BADGE_VARIANTS.ROSE;
    } else if (typeKey.includes(TYPE_KEYWORDS.TRANSFER)) {
      action = LABELS.DEPARTMENT_TRANSFER;
      badgeLabel = LABELS.TRANSFERRED;
      badgeVariant = BADGE_VARIANTS.PURPLE;
    } else {
      action = LABELS.PROFILE_UPDATED;
      badgeLabel = LABELS.UPDATED;
      badgeVariant = BADGE_VARIANTS.PURPLE;
    }
  } else {
    category = CATEGORIES.ASSET;
    entityType = ENTITY_TYPES.ASSET;
    if (typeKey.includes(TYPE_KEYWORDS.CREATE)) {
      action = LABELS.NEW_ASSET_ADDED;
      badgeLabel = LABELS.CREATED;
      badgeVariant = BADGE_VARIANTS.EMERALD;
    } else if (typeKey.includes(TYPE_KEYWORDS.DELETE)) {
      action = LABELS.ASSET_DELETED;
      badgeLabel = LABELS.DELETED;
      badgeVariant = BADGE_VARIANTS.ROSE;
    } else if (typeKey.includes(TYPE_KEYWORDS.RETIRE)) {
      action = LABELS.ASSET_DECOMMISSIONED;
      badgeLabel = LABELS.RETIRED;
      badgeVariant = BADGE_VARIANTS.ROSE;
    } else if (typeKey.includes(TYPE_KEYWORDS.MAINTEN)) {
      action = LABELS.MAINTENANCE_SCHEDULED;
      badgeLabel = LABELS.MAINTENANCE;
      badgeVariant = BADGE_VARIANTS.AMBER;
    } else if (typeKey.includes(TYPE_KEYWORDS.WARRANTY)) {
      if (typeKey.includes(TYPE_KEYWORDS.EXPIRED)) {
        action = LABELS.WARRANTY_EXPIRED;
        badgeLabel = LABELS.EXPIRED;
        badgeVariant = BADGE_VARIANTS.ROSE;
      } else {
        action = LABELS.WARRANTY_EXPIRING_SOON;
        badgeLabel = LABELS.EXPIRING_SOON;
        badgeVariant = BADGE_VARIANTS.AMBER;
      }
    } else {
      action = LABELS.SPECIFICATIONS_UPDATED;
      badgeLabel = LABELS.UPDATED;
      badgeVariant = BADGE_VARIANTS.SLATE;
    }
  }

  return {
    category: input.category || category,
    action: input.action || action,
    entityType: input.entityType || entityType,
    statusBadge: input.statusBadge || {
      label: badgeLabel,
      variant: badgeVariant,
    },
  };
}

/**
 * @description: In-memory Zustand store managing audit activity history via backend REST APIs, undo/redo stacks, and unread counts
 */
export const useActivityStore = create<ActivityStoreState>()((set, get) => ({
      activities: [],
      past: [],
      present: null,
      future: [],
      isLoading: false,
      hasFetched: false,
      error: null,

      fetchHistory: async (params) => {
        if (!getAccessToken()) {
          return get().activities;
        }

        set({ isLoading: true, error: null });
        try {
          const records = await fetchAllHistoryApi(params);
          set((state) => {
            const existingAlerts = state.activities.filter((act) => isSystemAlertRecord(act));
            const recordIds = new Set(records.map((r) => r.id));
            const mergedAlerts = existingAlerts.filter((a) => !recordIds.has(a.id));
            return {
              activities: [...mergedAlerts, ...records],
              isLoading: false,
              hasFetched: true,
              error: null,
            };
          });
          return get().activities;
        } catch (err) {
          const message = extractApiErrorMessage(err, 'Failed to fetch activity history.');
          set({ isLoading: false, error: message });
          return get().activities;
        }
      },

      reloadHistory: async () => {
        await get().fetchHistory();
      },

      logActivity: (input, options) => {
        const now = new Date().toISOString();
        const defaults = deriveActivityDefaults(input);
        const actionType = input.actionType || input.type || 'asset_updated';
        const actor = normalizeActor(input.actor);
        const relative = input.relativeTime || formatRelativeTime(input.timestamp || now);

        const generatedId =
          input.id ||
          `${STORE_CONSTANTS.ACTIVITY.ID_PREFIX}${Math.floor(STORE_CONSTANTS.ACTIVITY.ID_RANDOM_BASE + Math.random() * STORE_CONSTANTS.ACTIVITY.ID_RANDOM_RANGE)}`;

        const newActivity: HistoryRecord = {
          id: generatedId,
          logCode: input.logCode || generatedId.toUpperCase(),
          category: defaults.category,
          action: defaults.action,
          actionType: actionType,
          type: input.type || actionType,
          title: input.title,
          description: input.description || `${input.title} - ${input.entityName}`,
          entityName: input.entityName,
          entityId:
            input.entityId ||
            `${STORE_CONSTANTS.ACTIVITY.ENTITY_ID_PREFIX}${Math.floor(STORE_CONSTANTS.ACTIVITY.ID_RANDOM_BASE + Math.random() * STORE_CONSTANTS.ACTIVITY.ID_RANDOM_RANGE)}`,
          entityType: defaults.entityType,
          actor,
          department: input.department,
          location: input.location || STORE_CONSTANTS.SHARED.DEFAULT_LOCATION,
          timestamp: input.timestamp || now,
          relativeTime: relative,
          statusBadge: defaults.statusBadge,
          badge: input.badge || defaults.statusBadge.label,
          badgeClass: input.badgeClass,
          isUnread: input.isUnread !== undefined ? input.isUnread : true,
          metadata: input.metadata,
          revertPayload: input.revertPayload,
        };

        const state = get();
        // Determine whether this action should be recorded into undo/redo stacks
        const recordUndo =
          options?.recordUndo !== undefined
            ? options.recordUndo
            : !isSystemAlertRecord(input) && !isSystemAlertRecord(newActivity);

        if (recordUndo) {
          const newPast = state.present ? [...state.past, state.present] : state.past;
          set(() => ({
            activities: [newActivity, ...state.activities],
            past: newPast,
            present: newActivity,
            future: [], // Clear future on new action
          }));
        } else {
          // Segregated background alert: do not touch past, present, or future stacks
          set(() => ({
            activities: [newActivity, ...state.activities],
            past: state.past,
            present: state.present,
            future: state.future,
          }));
        }

        return newActivity;
      },

      undo: () => {
        const state = get();
        // Resolve target action to undo
        let target = state.present;
        let effectivePast = state.past;

        if (!target && effectivePast.length > 0) {
          target = effectivePast[effectivePast.length - 1];
          effectivePast = effectivePast.slice(0, -1);
        }

        // If still no target but activities exist, use the most recent undoable activity (only when not in undone state)
        if (!target && state.future.length === 0 && state.activities.length > 0) {
          const undoableActivities = state.activities.filter((act) => !isSystemAlertRecord(act));
          if (undoableActivities.length > 0) {
            target = undoableActivities[0];
            effectivePast = undoableActivities.slice(1).reverse();
          }
        }

        if (!target) return false;

        // 1. Revert application state
        if (target.revertPayload) {
          const { actionKind, assetId, employeeId, previousAsset } = target.revertPayload;
          const empStore = useEmployeeStore.getState();
          const targetAssetId = assetId ?? previousAsset?.id;

          if (actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.ALLOCATION) {
            if (previousAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === previousAsset.assetId
                    ? previousAsset
                    : assetItem,
                ),
              }));
            }
            if (employeeId && targetAssetId) {
              empStore.unassignAssetFromEmployee(employeeId, targetAssetId);
            }
          } else if (actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.DEALLOCATION) {
            if (previousAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === previousAsset.assetId
                    ? previousAsset
                    : assetItem,
                ),
              }));
            }
            if (employeeId && targetAssetId) {
              empStore.assignAssetToEmployee(employeeId, targetAssetId);
            }
          } else if (
            actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.STATUS_UPDATE ||
            actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.ASSET_UPDATE
          ) {
            if (previousAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === previousAsset.assetId
                    ? previousAsset
                    : assetItem,
                ),
              }));
            }
          }
        } else {
          // Fallback heuristic based on entityId / actionType
          const assetStore = useAssetStore.getState();
          const targetAsset = assetStore.assets.find(
            (assetItem) =>
              assetItem.assetId === target.entityId ||
              assetItem.id === target.entityId ||
              assetItem.name === target.entityName,
          );
          if (targetAsset) {
            if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ALLOCATION_ASSIGNED ||
              target.type === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_ALLOCATED
            ) {
              assetStore.deallocateAsset(targetAsset.id);
            } else if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ALLOCATION_RETURNED ||
              target.type === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_DEALLOCATED
            ) {
              if (target.actor.name) {
                assetStore.allocateAsset(targetAsset.id, {
                  id: `${STORE_CONSTANTS.ACTIVITY.EMP_ID_PREFIX}${target.actor.name.replace(/\s+/g, '')}`,
                  name: target.actor.name,
                  department: target.department || STORE_CONSTANTS.SHARED.OPERATIONS_DEPARTMENT,
                });
              }
            } else if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_MAINTENANCE
            ) {
              assetStore.updateAsset(targetAsset.id, {
                status:
                  targetAsset.status === STORE_CONSTANTS.SHARED.ASSET_STATUS.MAINTENANCE
                    ? STORE_CONSTANTS.SHARED.ASSET_STATUS.AVAILABLE
                    : STORE_CONSTANTS.SHARED.ASSET_STATUS.MAINTENANCE,
              });
            }
          }
        }

        // 2. Immutable state transition
        const newActivities = state.activities.filter(
          (activityItem) => activityItem.id !== target.id,
        );
        const newPresent =
          effectivePast.length > 0 ? effectivePast[effectivePast.length - 1] : null;
        const newPastFinal = effectivePast.length > 0 ? effectivePast.slice(0, -1) : [];
        const newFuture = [target, ...state.future];

        set({
          activities: newActivities,
          past: newPastFinal,
          present: newPresent,
          future: newFuture,
        });

        return true;
      },

      redo: () => {
        const state = get();
        if (state.future.length === 0) return false;

        const target = state.future[0];
        const nextFuture = state.future.slice(1);

        // 1. Re-apply actual state
        if (target.revertPayload) {
          const { actionKind, assetId, employeeId, updatedAsset } = target.revertPayload;
          const empStore = useEmployeeStore.getState();
          const targetAssetId = assetId ?? updatedAsset?.id;

          if (actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.ALLOCATION) {
            if (updatedAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === updatedAsset.assetId
                    ? updatedAsset
                    : assetItem,
                ),
              }));
            }
            if (employeeId && targetAssetId) {
              empStore.assignAssetToEmployee(employeeId, targetAssetId);
            }
          } else if (actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.DEALLOCATION) {
            if (updatedAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === updatedAsset.assetId
                    ? updatedAsset
                    : assetItem,
                ),
              }));
            }
            if (employeeId && targetAssetId) {
              empStore.unassignAssetFromEmployee(employeeId, targetAssetId);
            }
          } else if (
            actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.STATUS_UPDATE ||
            actionKind === STORE_CONSTANTS.ACTIVITY.REVERT_KINDS.ASSET_UPDATE
          ) {
            if (updatedAsset) {
              useAssetStore.setState((assetStoreState) => ({
                assets: assetStoreState.assets.map((assetItem) =>
                  assetItem.id === assetId || assetItem.assetId === updatedAsset.assetId
                    ? updatedAsset
                    : assetItem,
                ),
              }));
            }
          }
        } else {
          // Fallback heuristic
          const assetStore = useAssetStore.getState();
          const targetAsset = assetStore.assets.find(
            (assetItem) =>
              assetItem.assetId === target.entityId ||
              assetItem.id === target.entityId ||
              assetItem.name === target.entityName,
          );
          if (targetAsset) {
            if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ALLOCATION_ASSIGNED ||
              target.type === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_ALLOCATED
            ) {
              if (target.actor.name) {
                assetStore.allocateAsset(targetAsset.id, {
                  id: `${STORE_CONSTANTS.ACTIVITY.EMP_ID_PREFIX}${target.actor.name.replace(/\s+/g, '')}`,
                  name: target.actor.name,
                  department: target.department || STORE_CONSTANTS.SHARED.OPERATIONS_DEPARTMENT,
                });
              }
            } else if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ALLOCATION_RETURNED ||
              target.type === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_DEALLOCATED
            ) {
              assetStore.deallocateAsset(targetAsset.id);
            } else if (
              target.actionType === STORE_CONSTANTS.ACTIVITY.FALLBACK_TYPES.ASSET_MAINTENANCE
            ) {
              assetStore.updateAsset(targetAsset.id, {
                status: STORE_CONSTANTS.SHARED.ASSET_STATUS.MAINTENANCE,
              });
            }
          }
        }

        // 2. Add back to activities at top without duplicates, update past, present, future
        const newActivities = [
          target,
          ...state.activities.filter((activityItem) => activityItem.id !== target.id),
        ];
        const newPast = state.present ? [...state.past, state.present] : state.past;

        set({
          activities: newActivities,
          past: newPast,
          present: target,
          future: nextFuture,
        });

        return true;
      },

      canUndo: () => {
        const state = get();
        if (state.present !== null || state.past.length > 0) return true;
        if (state.future.length > 0) return false;
        return state.activities.some((act) => !isSystemAlertRecord(act));
      },

      canRedo: () => {
        return get().future.length > 0;
      },

      getUndoTarget: () => {
        const state = get();
        if (state.present) return state.present;
        if (state.past.length > 0) return state.past[state.past.length - 1];
        if (state.future.length === 0 && state.activities.length > 0) {
          const undoable = state.activities.find((act) => !isSystemAlertRecord(act));
          return undoable || null;
        }
        return null;
      },

      getRedoTarget: () => {
        const state = get();
        return state.future.length > 0 ? state.future[0] : null;
      },

      markAllAsRead: () => {
        set((state) => ({
          activities: state.activities.map((activityItem) =>
            activityItem.isUnread ? { ...activityItem, isUnread: false } : activityItem,
          ),
        }));

        if (getAccessToken()) {
          void markAllHistoryAsReadApi().catch(() => {
            // Keep optimistic read state; next fetch will reconcile
          });
        }
      },

      markAsRead: (id: string) => {
        set((state) => ({
          activities: state.activities.map((activityItem) =>
            activityItem.id === id ? { ...activityItem, isUnread: false } : activityItem,
          ),
        }));

        if (getAccessToken() && isMongoObjectId(id)) {
          void markHistoryAsReadApi(id).catch(() => {
            // Keep optimistic read state; next fetch will reconcile
          });
        }
      },

      clearActivities: () =>
        set({
          activities: [],
          past: [],
          present: null,
          future: [],
          hasFetched: false,
        }),

      resetActivities: () => {
        set({
          activities: [],
          past: [],
          present: null,
          future: [],
          hasFetched: false,
        });
      },

      getRecentActivities: (limit = STORE_CONSTANTS.ACTIVITY.DEFAULT_RECENT_LIMIT) => {
        return get().activities.slice(0, limit);
      },

      getKpiSummary: (): HistoryKpiSummary => {
        const activities = get().activities;
        const totalHistory = activities.length;
        const { CATEGORIES } = STORE_CONSTANTS.SHARED;
        const { KPI } = STORE_CONSTANTS.ACTIVITY;
        const assetActions = activities.filter(
          (activityItem) => activityItem.category === CATEGORIES.ASSET,
        ).length;
        const employeeActions = activities.filter(
          (activityItem) => activityItem.category === CATEGORIES.EMPLOYEE,
        ).length;
        const allocationActions = activities.filter(
          (activityItem) => activityItem.category === CATEGORIES.ALLOCATION,
        ).length;

        const unreadAll = activities.filter((activityItem) => activityItem.isUnread).length;
        const unreadAsset = activities.filter(
          (activityItem) => activityItem.category === CATEGORIES.ASSET && activityItem.isUnread,
        ).length;
        const unreadEmployee = activities.filter(
          (activityItem) => activityItem.category === CATEGORIES.EMPLOYEE && activityItem.isUnread,
        ).length;
        const unreadAllocation = activities.filter(
          (activityItem) =>
            activityItem.category === CATEGORIES.ALLOCATION && activityItem.isUnread,
        ).length;

        const assetRate =
          totalHistory > 0
            ? `${((assetActions / totalHistory) * KPI.PERCENT_MULTIPLIER).toFixed(KPI.DECIMAL_PLACES)}${KPI.RATE_SUFFIX}`
            : KPI.ZERO_RATE;
        const empRate =
          totalHistory > 0
            ? `${((employeeActions / totalHistory) * KPI.PERCENT_MULTIPLIER).toFixed(KPI.DECIMAL_PLACES)}${KPI.RATE_SUFFIX}`
            : KPI.ZERO_RATE;
        const allocRate =
          totalHistory > 0
            ? `${((allocationActions / totalHistory) * KPI.PERCENT_MULTIPLIER).toFixed(KPI.DECIMAL_PLACES)}${KPI.RATE_SUFFIX}`
            : KPI.ZERO_RATE;

        return {
          totalHistory,
          totalHistoryGrowth: totalHistory > 0 ? KPI.GROWTH_POSITIVE : KPI.GROWTH_ZERO,
          assetActions,
          assetActionsRate: assetRate,
          employeeActions,
          employeeActionsRate: empRate,
          allocationActions,
          allocationActionsRate: allocRate,
          unreadCounts: {
            all: unreadAll,
            asset: unreadAsset,
            employee: unreadEmployee,
            allocation: unreadAllocation,
          },
        };
      },

      getUnreadCount: (category = STORE_CONSTANTS.SHARED.CATEGORIES.ALL) => {
        const activities = get().activities;
        if (category === STORE_CONSTANTS.SHARED.CATEGORIES.ALL) {
          return activities.filter((activityItem) => activityItem.isUnread).length;
        }
        return activities.filter(
          (activityItem) => activityItem.category === category && activityItem.isUnread,
        ).length;
      },
    }));

// --- Fine-grained Zustand Selectors ---
/**
 * @description: Selector determining if undo action is available
 * @param {ActivityStoreState} state - Activity store state
 * @returns {boolean} True if an undoable action exists
 */
export const selectCanUndo = (state: ActivityStoreState): boolean => {
  if (state.present !== null || state.past.length > 0) return true;
  if (state.future.length > 0) return false;
  return state.activities.some((act) => !isSystemAlertRecord(act));
};

/**
 * @description: Selector determining if redo action is available
 * @param {ActivityStoreState} state - Activity store state
 * @returns {boolean} True if a redoable action exists
 */
export const selectCanRedo = (state: ActivityStoreState): boolean => state.future.length > 0;

/**
 * @description: Selector computing total number of undoable actions
 * @param {ActivityStoreState} state - Activity store state
 * @returns {number} Total count of undoable records
 */
export const selectUndoCount = (state: ActivityStoreState): number => {
  if (state.present !== null || state.past.length > 0) {
    return state.past.length + (state.present ? 1 : 0);
  }
  if (state.future.length > 0) return 0;
  return state.activities.filter((act) => !isSystemAlertRecord(act)).length;
};

/**
 * @description: Selector computing total number of redoable actions
 * @param {ActivityStoreState} state - Activity store state
 * @returns {number} Count of redo actions
 */
export const selectRedoCount = (state: ActivityStoreState): number => state.future.length;

/**
 * @description: Selector computing total number of undone actions in future stack
 * @param {ActivityStoreState} state - Activity store state
 * @returns {number} Count of undone actions
 */
export const selectUndoneCount = (state: ActivityStoreState): number => state.future.length;

/**
 * @description: Selector retrieving the present active action
 * @param {ActivityStoreState} state - Activity store state
 * @returns {HistoryRecord | null} Present action record or null
 */
export const selectPresentAction = (state: ActivityStoreState): HistoryRecord | null => {
  if (state.present) return state.present;
  if (state.past.length > 0) return state.past[state.past.length - 1];
  if (state.future.length === 0 && state.activities.length > 0) {
    const undoable = state.activities.find((act) => !isSystemAlertRecord(act));
    return undoable || null;
  }
  return null;
};

/**
 * @description: Selector retrieving the next action in the redo stack
 * @param {ActivityStoreState} state - Activity store state
 * @returns {HistoryRecord | null} Next redo action record or null
 */
export const selectNextRedoAction = (state: ActivityStoreState): HistoryRecord | null =>
  state.future.length > 0 ? state.future[0] : null;
