import { AVAILABLE_ASSET_COLUMNS } from '@/constant/asset.constants';
import {
  DASHBOARD_CARDS,
  DASHBOARD_WIDGETS,
  type DashboardTimeRange,
} from '@/constant/dashboard.constants';
import { MAINTENANCE_STORAGE_KEY } from '@/constant/maintenance.constants';
import type { AssetFilterPreset } from '@/schemas/assetFilterPreset.schema';
import type { ActiveAllocationFilterStateValues } from '@/store/useActiveAllocationFilterStore';
import type { AssetFilterStateValues } from '@/store/useAssetFilterStore';
import type {
  ResolvedTheme,
  SupportedCurrency,
  SupportedDateFormat,
  Theme,
} from '@/store/useThemeStore';

/**
 * @description: Default initial state for multi-facet asset inventory filters
 */
export const INITIAL_ASSET_FILTER_STATE: AssetFilterStateValues = {
  searchKeyword: '',
  selectedCategories: [],
  selectedStatuses: [],
  selectedDepartments: [],
  costRange: {
    min: null,
    max: null,
  },
  warrantyFilter: null,
};

/**
 * @description: Default initial state for active allocation filters
 */
export const INITIAL_ACTIVE_ALLOCATION_FILTER_STATE: ActiveAllocationFilterStateValues = {
  searchKeyword: '',
  selectedCategories: [],
  selectedDepartments: [],
  selectedLocations: [],
  costRange: {
    min: null,
    max: null,
  },
};

/**
 * @description: Default visible asset table column IDs
 */
export const DEFAULT_VISIBLE_COLUMN_IDS: string[] = AVAILABLE_ASSET_COLUMNS.filter(
  (column) => column.defaultVisible,
).map((column) => column.id);

/**
 * @description: Default visible dashboard KPI card IDs
 */
export const DEFAULT_VISIBLE_CARD_IDS: string[] = DASHBOARD_CARDS.filter(
  (card) => card.defaultVisible,
).map((card) => card.id);

/**
 * @description: Default visible dashboard analytics widget IDs
 */
export const DEFAULT_VISIBLE_WIDGET_IDS: string[] = DASHBOARD_WIDGETS.filter(
  (widget) => widget.defaultVisible,
).map((widget) => widget.id);

/**
 * @description: Centralized constants for all Zustand stores in src/store
 */
export const STORE_CONSTANTS = {
  SHARED: {
    ALL_FILTER: 'All',
    DEFAULT_LOCATION: 'Headquarters',
    DEFAULT_DEPARTMENT: 'General',
    OPERATIONS_DEPARTMENT: 'Operations',
    IT_DEPARTMENT: 'IT',
    IT_OPERATIONS_DEPARTMENT: 'IT Operations',
    HR_DEPARTMENT: 'HR',
    EMAIL_DOMAIN: 'assetops.com',
    ROLES: {
      IT_ADMIN: 'IT Administrator',
      STAFF: 'Staff Member',
      EMPLOYEE: 'Employee',
      HR_LEAD: 'HR Lead',
    },
    ACTORS: {
      ADMIN_USER: 'Admin User',
      IT_OPERATIONS: 'IT Operations',
      IT_HARDWARE_LAB: 'IT Hardware Lab',
      HR_OPERATIONS: 'HR Operations',
      STAFF_MEMBER: 'Staff Member',
      INVENTORY_CUSTODIAN: 'Inventory Custodian',
      STAFF_FALLBACK: 'Staff',
      STAFF_DIRECTORATE: 'Staff Directorate',
      HR_OBJECT: {
        name: 'HR Operations',
        email: 'hr@assetops.com',
        role: 'HR Lead',
        avatarInitials: 'HR',
      },
      IT_OBJECT: {
        name: 'IT Operations',
        email: 'operations@assetops.com',
        role: 'IT Administrator',
        avatarInitials: 'IT',
      },
    },
    BADGE_CLASSES: {
      EMERALD: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      AMBER: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      BLUE: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      SKY: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
      INDIGO: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      ROSE: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
      SLATE: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    BADGE_VARIANTS: {
      EMERALD: 'emerald',
      BLUE: 'blue',
      INDIGO: 'indigo',
      AMBER: 'amber',
      ROSE: 'rose',
      PURPLE: 'purple',
      SLATE: 'slate',
    },
    ENTITY_TYPES: {
      ASSET: 'Asset',
      EMPLOYEE: 'Employee',
      ALLOCATION: 'Allocation',
    },
    CATEGORIES: {
      ASSET: 'asset',
      EMPLOYEE: 'employee',
      ALLOCATION: 'allocation',
      ALL: 'all',
    },
    ASSET_STATUS: {
      AVAILABLE: 'Available',
      ALLOCATED: 'Allocated',
      MAINTENANCE: 'Maintenance',
      RETIRED: 'Retired',
      LOST: 'Lost',
    },
    SESSION_ACTIONS: {
      CREATE_ASSET: 'create_asset',
      UPDATE_ASSET: 'update_asset',
      DELETE_ASSET: 'delete_asset',
      ALLOCATE_ASSET: 'allocate_asset',
      DEALLOCATE_ASSET: 'deallocate_asset',
      BULK_ADD_ASSETS: 'bulk_add_assets',
      RETIRE_ASSET: 'retire_asset',
      BULK_DELETE_ASSETS: 'bulk_delete_assets',
      CREATE_EMPLOYEE: 'create_employee',
      UPDATE_EMPLOYEE: 'update_employee',
      DELETE_EMPLOYEE: 'delete_employee',
    },
  },

  ASSET_FILTER_PRESET: {
    STORAGE_KEY: 'asset-filter-presets',
    DEFAULT_PRESETS: [] as readonly AssetFilterPreset[],
    ERRORS: {
      INVALID_PRESETS: 'Invalid asset filter presets:',
    },
  },

  ASSET_FILTER: {
    INITIAL_STATE: INITIAL_ASSET_FILTER_STATE,
    ALL_VALUE: 'All',
    DEPARTMENT_ALIASES: {
      HR: 'hr',
      HUMAN_RESOURCES: 'human resources',
      IT: 'it',
      IT_ADMINISTRATION: 'it administration',
      IT_SUPPORT: 'it support',
    },
  },

  ACTIVE_ALLOCATION_FILTER: {
    INITIAL_STATE: INITIAL_ACTIVE_ALLOCATION_FILTER_STATE,
    ALLOCATED_STATUS: 'Allocated',
  },

  COLUMN_VISIBILITY: {
    STORAGE_KEY: 'assetops_asset_columns_visibility',
    DEFAULT_VISIBLE_COLUMN_IDS,
  },

  COMMAND_PALETTE: {
    DEFAULT_IS_OPEN: false,
  },

  CATEGORY: {
    STORAGE_KEY: 'assetops_categories_store_v1',
    ID_PREFIX: 'cat-',
  },

  DEPARTMENT: {
    STORAGE_KEY: 'assetops_departments_store_v1',
    ID_PREFIX: 'dept-',
    ALL_FILTER: 'All',
  },

  LOCATION: {
    STORAGE_KEY: 'assetops_locations_store_v1',
    ID_PREFIX: 'loc-',
    ALL_FILTER: 'All',
  },

  DASHBOARD: {
    STORAGE_KEY: 'assetops_dashboard_preferences_v1',
    DEFAULT_VISIBLE_CARD_IDS,
    DEFAULT_VISIBLE_WIDGET_IDS,
    DEFAULT_TIME_RANGE: 'Last 30 Days' as DashboardTimeRange,
    DEFAULT_LOCATION: 'All',
    DEFAULT_IS_CUSTOMIZATION_OPEN: false,
  },

  THEME: {
    STORAGE_KEY: 'assetops_theme_store',
    CURRENCY_STORAGE_KEY: 'assetops_currency',
    DATE_FORMAT_STORAGE_KEY: 'assetops_date_format',
    LANGUAGE_STORAGE_KEY: 'assetops_language',
    DEFAULT_THEME: 'system' as Theme,
    DEFAULT_RESOLVED_THEME: 'light' as ResolvedTheme,
    LIGHT_THEME: 'light',
    DARK_THEME: 'dark',
    SYSTEM_THEME: 'system',
    DARK_CLASS: 'dark',
    DEFAULT_CURRENCY: 'USD' as SupportedCurrency,
    DEFAULT_DATE_FORMAT: 'YYYY-MM-DD' as SupportedDateFormat,
    VALID_CURRENCIES: ['USD', 'INR', 'EUR', 'GBP'] as const,
    VALID_DATE_FORMATS: [
      'YYYY-MM-DD',
      'DD/MM/YYYY',
      'MM/DD/YYYY',
      'DD-MM-YYYY',
      'MMM d, yyyy',
      'd MMM yyyy',
      'MMMM d, yyyy',
    ] as const satisfies readonly SupportedDateFormat[],
    DARK_MODE_MEDIA_QUERY: '(prefers-color-scheme: dark)',
    THEME_COLOR_ATTRIBUTE: 'data-theme-color',
    MEDIA_CHANGE_EVENT: 'change',
  },

  AUTH: {
    STORAGE_KEY: 'assetops_auth_store',
    LOGIN_DELAY_MS: 500,
    EMPLOYEE_LOGIN_DELAY_MS: 350,
    REGISTER_DELAY_MS: 400,
    MIN_SESSION_TIMEOUT_MS: 1000,
    SESSION_EXPIRED_EVENT: 'assetops:session-expired',
    SESSION_EXPIRED_VALUE: 'true',
    EMPLOYEE_ROLE: 'EMPLOYEE',
    ID_PREFIXES: {
      EMPLOYEE_USER: 'emp_',
      REGISTERED_USER: 'usr_',
    },
    ERRORS: {
      INVALID_CREDENTIALS: 'Invalid email address or password. Please try again.',
      EMPLOYEE_NOT_FOUND:
        'No employee account found in system. Please verify your details or contact your administrator.',
      EMAIL_EXISTS: 'An account with this email already exists.',
    },
  },

  EMPLOYEE_PORTAL: {
    STORAGE_KEY: 'assetops_employee_portal_v3',
    PERSIST_VERSION: 3,
    PERSIST_KEY_REQUESTS: 'requests',
    SEED_REQUEST_IDS: ['req_001', 'req_002', 'req_003', 'req_004'] as const,
    REQUEST_ID_PREFIX: 'REQ-',
    ID_PREFIX: 'req_',
    REQUEST_ID_OFFSET: 1001,
    DEFAULT_WORKFLOW_MODE: 'NEW_ASSET',
    DEFAULT_PRIORITY: 'MEDIUM',
    DEFAULT_STATUS: 'PENDING',
    DEFAULT_DEPARTMENT: 'General',
    DEFAULT_LOCATION: 'Headquarters',
    DEFAULT_RESOLUTION_NOTE: 'Request completed and resolved.',
    WORKFLOW_MODES: {
      NEW_ASSET: 'NEW_ASSET',
      REPORT_ISSUE: 'REPORT_ISSUE',
    },
    REQUEST_TYPES: {
      MAINTENANCE: 'MAINTENANCE',
    },
    STATUSES: {
      PENDING: 'PENDING',
      REVIEWED: 'REVIEWED',
      APPROVED: 'APPROVED',
      ACTION_TAKEN: 'ACTION_TAKEN',
      IN_PROGRESS: 'IN_PROGRESS',
      RESOLVED: 'RESOLVED',
      COMPLETED: 'COMPLETED',
      REJECTED: 'REJECTED',
      CANCELLED: 'CANCELLED',
    },
    ACTIVITY: {
      TYPE_MAINTENANCE: 'maintenance',
      TYPE_CREATED: 'asset_created',
      TYPE_UPDATED: 'asset_updated',
      TYPE_DELETED: 'asset_deleted',
      ACTION_TYPE_MAINTENANCE: 'maintenance',
      ACTION_TYPE_CREATED: 'created',
      ACTION_TYPE_UPDATED: 'updated',
      ACTION_TYPE_DELETED: 'deleted',
      ISSUE_REPORTED: 'Issue Reported',
      ASSET_REQUESTED: 'Asset Requested',
      REQUESTED: 'Requested',
      REQUEST_REVIEWED: 'Request Reviewed',
      REVIEWED: 'Reviewed',
      ACTION_TAKEN: 'Action Taken',
      REQUEST_RESOLVED: 'Request Resolved',
      RESOLVED: 'Resolved',
      REQUEST_REJECTED: 'Request Rejected',
      REJECTED: 'Rejected',
      REQUEST_CANCELLED: 'Request Cancelled',
      CANCELLED: 'Cancelled',
      HARDWARE_ISSUE: 'Hardware Issue',
    },
    MESSAGES: {
      ISSUE_TITLE: (title: string): string => `Issue Reported: ${title}`,
      ISSUE_DESCRIPTION: (
        requestId: string,
        assetName: string | undefined,
        category: string,
        priority: string,
      ): string =>
        `Reported issue ${requestId} on ${assetName || 'hardware'}. Category: ${category}. Priority: ${priority}.`,
      REQUEST_TITLE: (name: string): string => `Requested ${name}`,
      REQUEST_DESCRIPTION: (requestId: string, name: string, priority: string): string =>
        `Employee requisition ${requestId} submitted for ${name}. Priority: ${priority}.`,
      REVIEWED_TITLE: (requestId: string): string => `Request ${requestId} Reviewed`,
      REVIEWED_DESCRIPTION: (requestId: string, name: string, adminName: string): string =>
        `Request ${requestId} for ${name} was reviewed by ${adminName}.`,
      ACTION_TAKEN_TITLE: (requestId: string): string => `Action Taken on ${requestId}`,
      ACTION_TAKEN_DESCRIPTION: (requestId: string, name: string, adminName: string): string =>
        `Action initiated for ${requestId} (${name}) by ${adminName}.`,
      RESOLVED_TITLE: (requestId: string): string => `Request ${requestId} Resolved`,
      RESOLVED_DESCRIPTION: (requestId: string, name: string, adminName: string): string =>
        `Request ${requestId} for ${name} was resolved by ${adminName}.`,
      REJECTED_TITLE: (requestId: string): string => `Request ${requestId} Rejected`,
      REJECTED_DESCRIPTION: (
        requestId: string,
        name: string,
        adminName: string,
        reason: string,
      ): string =>
        `Request ${requestId} for ${name} was rejected by ${adminName}. Reason: ${reason}.`,
      REJECTED_NOTES: (reason: string): string => `Rejected: ${reason}`,
      CANCELLED_TITLE: (requestId: string): string => `Cancelled ${requestId}`,
      CANCELLED_DESCRIPTION: (requestId: string, title: string): string =>
        `Cancelled requisition ${requestId}: ${title}.`,
    },
  },

  ACTIVITY: {
    STORAGE_KEY: 'assetops_history_activities_v3',
    EMAIL_DOMAIN: 'assetops.com',
    ID_PREFIX: 'HIST-',
    ENTITY_ID_PREFIX: 'ENT-',
    EMP_ID_PREFIX: 'EMP-',
    ID_RANDOM_BASE: 1000,
    ID_RANDOM_RANGE: 9000,
    DEFAULT_RECENT_LIMIT: 5,
    ACTOR_ADMIN_KEYWORD: 'Admin',
    DEFAULT_TYPE_KEY: 'asset_updated',
    DEFAULT_ACTOR: {
      name: 'IT Operations',
      email: 'operations@assetops.com',
      role: 'IT Administrator',
      avatarInitials: 'IT',
    },
    ALERT_ACTION_TYPES: {
      WARRANTY_EXPIRING_SOON: 'warranty_expiring_soon',
      WARRANTY_EXPIRED: 'warranty_expired',
      MAINTENANCE_DUE: 'maintenance_due',
    },
    TYPE_KEYWORDS: {
      ALLOCAT: 'allocat',
      ASSIGNED: 'assigned',
      RETURNED: 'returned',
      RETURN: 'return',
      REALLOCAT: 'reallocat',
      ALLOCATION_REALLOCATED: 'allocation_reallocated',
      EMPLOYEE_PREFIX: 'employee_',
      CREATE: 'create',
      ONBOARD: 'onboard',
      DELETE: 'delete',
      OFFBOARD: 'offboard',
      TRANSFER: 'transfer',
      RETIRE: 'retire',
      MAINTEN: 'mainten',
      WARRANTY: 'warranty',
      EXPIRED: 'expired',
    },
    REVERT_KINDS: {
      ALLOCATION: 'allocation',
      DEALLOCATION: 'deallocation',
      STATUS_UPDATE: 'status_update',
      ASSET_UPDATE: 'asset_update',
    },
    FALLBACK_TYPES: {
      ALLOCATION_ASSIGNED: 'allocation_assigned',
      ASSET_ALLOCATED: 'asset_allocated',
      ALLOCATION_RETURNED: 'allocation_returned',
      ASSET_DEALLOCATED: 'asset_deallocated',
      ASSET_MAINTENANCE: 'asset_maintenance',
    },
    LABELS: {
      HARDWARE_RETURNED: 'Hardware Returned',
      RETURNED: 'Returned',
      HARDWARE_REALLOCATED: 'Hardware Reallocated',
      REALLOCATED: 'Reallocated',
      HARDWARE_ALLOCATED: 'Hardware Allocated',
      ALLOCATED: 'Allocated',
      EMPLOYEE_ONBOARDED: 'Employee Onboarded',
      ONBOARDED: 'Onboarded',
      EMPLOYEE_REMOVED: 'Employee Removed',
      REMOVED: 'Removed',
      DEPARTMENT_TRANSFER: 'Department Transfer',
      TRANSFERRED: 'Transferred',
      PROFILE_UPDATED: 'Profile Updated',
      UPDATED: 'Updated',
      NEW_ASSET_ADDED: 'New Asset Added',
      CREATED: 'Created',
      ASSET_DELETED: 'Asset Deleted',
      DELETED: 'Deleted',
      ASSET_DECOMMISSIONED: 'Asset Decommissioned',
      RETIRED: 'Retired',
      MAINTENANCE_SCHEDULED: 'Maintenance Scheduled',
      MAINTENANCE: 'Maintenance',
      WARRANTY_EXPIRED: 'Warranty Expired',
      EXPIRED: 'Expired',
      WARRANTY_EXPIRING_SOON: 'Warranty Expiring Soon',
      EXPIRING_SOON: 'Expiring Soon',
      SPECIFICATIONS_UPDATED: 'Specifications Updated',
    },
    KPI: {
      ZERO_RATE: '0.0% of total logs',
      RATE_SUFFIX: '% of total logs',
      GROWTH_POSITIVE: '+14.2% this month',
      GROWTH_ZERO: '0.0% this month',
      DECIMAL_PLACES: 1,
      PERCENT_MULTIPLIER: 100,
    },
  },

  ASSET: {
    STORAGE_KEY: 'assetops_assets_store_v1',
    PERSIST_VERSION: 2,
    RELOAD_DELAY_MS: 300,
    VIEW_MODES: {
      VIRTUALIZED: 'virtualized',
      TABLE: 'table',
      TREE: 'tree',
    },
    DEFAULT_VIEW_MODE: 'table',
    ID_PREFIX: 'ast_',
    HIST_ID_PREFIX: 'hist_',
    HIST_CURRENT_SUFFIX: '_current',
    NOT_AVAILABLE: 'N/A',
    RETIRE_NOTE: 'Deallocated due to asset retirement',
    BULK_ID_PREFIXES: {
      ADD: 'BULK-',
      MAINTENANCE: 'BULK-MAINTENANCE-',
      STATUS: 'BULK-STATUS-',
      DEALLOCATE: 'BULK-DEALLOCATE-',
      RETIRE: 'BULK-RETIRE-',
      DELETE: 'BULK-DELETE-',
    },
    ALLOCATION_ACTIONS: {
      ALLOCATED: 'Allocated',
      DEALLOCATED: 'Deallocated',
    },
    ACTION_TYPES: {
      CREATED: 'asset_created',
      UPDATED: 'asset_updated',
      MAINTENANCE: 'asset_maintenance',
      DELETED: 'asset_deleted',
      ALLOCATED: 'asset_allocated',
      ALLOCATION_ASSIGNED: 'allocation_assigned',
      DEALLOCATED: 'asset_deallocated',
      ALLOCATION_RETURNED: 'allocation_returned',
      RETIRED: 'asset_retired',
    },
    ACTIVITY_ACTIONS: {
      NEW_ASSET_ADDED: 'New Asset Added',
      MAINTENANCE_SCHEDULED: 'Maintenance Scheduled',
      SPECIFICATIONS_UPDATED: 'Specifications Updated',
      ASSET_DELETED: 'Asset Deleted',
      HARDWARE_ALLOCATED: 'Hardware Allocated',
      HARDWARE_RETURNED: 'Hardware Returned',
      STATUS_UPDATED: 'Status Updated',
      ASSET_DECOMMISSIONED: 'Asset Decommissioned',
    },
    BADGES: {
      CREATED: 'Created',
      MAINTENANCE: 'Maintenance',
      UPDATED: 'Updated',
      DELETED: 'Deleted',
      ALLOCATED: 'Allocated',
      RETURNED: 'Returned',
      RETIRED: 'Retired',
    },
    SORT_OPTIONS: {
      NAME_ASC: 'name_asc',
      NAME_DESC: 'name_desc',
      ASSET_ID_ASC: 'asset_id_asc',
      ASSET_ID_DESC: 'asset_id_desc',
      PURCHASE_DATE_DESC: 'purchase_date_desc',
      RECENTLY_ADDED: 'recently_added',
    },
    ERRORS: {
      RELOAD_FAILED: 'Failed to reload assets. Please try again.',
    },
    METADATA_KEYS: {
      CATEGORY: 'Category',
      MODEL: 'Model',
      SERIAL_NUMBER: 'Serial Number',
      COST: 'Cost',
      ASSIGNED_EMPLOYEE: 'Assigned Employee',
      AFFECTED_ASSETS: 'Affected Assets',
      NEW_STATUS: 'New Status',
    },
    MESSAGES: {
      ADD_TITLE: (name: string): string => `Registered ${name} in Asset Registry`,
      ADD_DESCRIPTION: (
        category: string,
        assetId: string,
        serialNumber: string,
        location: string,
      ): string => `Added ${category} asset ${assetId} with serial ${serialNumber} to ${location}.`,
      MAINTENANCE_TITLE: (name: string): string => `Diagnostic Maintenance on ${name}`,
      UPDATE_TITLE: (name: string): string => `Updated ${name} Specifications`,
      MAINTENANCE_DESCRIPTION: (assetId: string): string =>
        `Hardware asset ${assetId} scheduled for service maintenance inspection.`,
      UPDATE_DESCRIPTION: (assetId: string): string =>
        `Asset ${assetId} specifications and records updated.`,
      DELETE_TITLE: (name: string): string => `Deleted Asset ${name}`,
      DELETE_DESCRIPTION: (assetId: string): string =>
        `Hardware asset ${assetId} was removed from active inventory registry.`,
      ALLOCATE_TITLE: (assetName: string, employeeName: string): string =>
        `Allocated ${assetName} to ${employeeName}`,
      ALLOCATE_DESCRIPTION: (assetId: string, employeeName: string, department: string): string =>
        `Assigned hardware asset ${assetId} to ${employeeName} in ${department}.`,
      DEALLOCATE_TITLE: (assetName: string): string => `${assetName} Returned to Inventory`,
      DEALLOCATE_DESCRIPTION: (assetId: string, actorName: string): string =>
        `Returned monitor/hardware ${assetId} by ${actorName}. Marked Available in stock.`,
      BULK_ADD_TITLE: 'Bulk Assets Registered',
      BULK_ADD_DESCRIPTION: (count: number): string =>
        `Registered ${count} hardware assets into the inventory registry.`,
      BULK_ADD_ENTITY_NAME: (count: number): string => `${count} Hardware Assets`,
      BULK_ENTITY_NAME: (count: number): string => `${count} Hardware Asset${count > 1 ? 's' : ''}`,
      BULK_STATUS_TITLE: (count: number, status: string, isMaintenance: boolean): string =>
        count === 1
          ? isMaintenance
            ? '1 Asset Scheduled for Maintenance'
            : `1 Asset Status Updated to ${status}`
          : isMaintenance
            ? `${count} Assets Scheduled for Maintenance`
            : `${count} Assets Status Updated to ${status}`,
      BULK_STATUS_DESCRIPTION: (count: number, status: string, isMaintenance: boolean): string =>
        isMaintenance
          ? `Scheduled ${count} hardware asset${count > 1 ? 's' : ''} for service maintenance inspection.`
          : `Updated status to ${status} for ${count} hardware asset${count > 1 ? 's' : ''}.`,
      BULK_DEALLOCATE_TITLE: (count: number): string =>
        count === 1 ? '1 Asset Returned to Inventory' : `${count} Assets Returned to Inventory`,
      BULK_DEALLOCATE_DESCRIPTION: (count: number): string =>
        `Returned ${count} hardware asset${count > 1 ? 's' : ''} to inventory. Marked Available in stock.`,
      BULK_RETIRE_TITLE: (count: number): string =>
        count === 1 ? '1 Asset Retired' : `${count} Assets Retired`,
      BULK_RETIRE_DESCRIPTION: (count: number): string =>
        `Retired ${count} hardware asset${count > 1 ? 's' : ''} from active inventory and cleared assignments.`,
      BULK_DELETE_TITLE: (count: number): string =>
        count === 1 ? '1 Asset Deleted' : `${count} Assets Deleted`,
      BULK_DELETE_DESCRIPTION: (count: number): string =>
        `Permanently removed ${count} hardware asset${count > 1 ? 's' : ''} from active inventory registry.`,
    },
  },

  EMPLOYEE: {
    STORAGE_KEY: 'assetops_employees_store_v2',
    RELOAD_DELAY_MS: 300,
    ID_PREFIX: 'emp_',
    CODE_PREFIX: 'EMP-',
    CODE_OFFSET: 1001,
    BULK_ID_PREFIX: 'BULK-',
    DEFAULT_FIRST_NAME: 'Employee',
    AVATAR_BASE_URL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=',
    ACTION_TYPES: {
      CREATED: 'employee_created',
      ONBOARDED: 'employee_onboarded',
      UPDATED: 'employee_updated',
      DELETED: 'employee_deleted',
      OFFBOARDED: 'employee_offboarded',
    },
    ACTIVITY_ACTIONS: {
      ONBOARDED: 'Employee Onboarded',
      PROFILE_UPDATED: 'Profile Updated',
      REMOVED: 'Employee Removed',
      BULK_TITLE: 'Bulk Employees Added',
    },
    BADGES: {
      ONBOARDED: 'Onboarded',
      UPDATED: 'Updated',
      REMOVED: 'Removed',
    },
    SORT_OPTIONS: {
      NAME_ASC: 'name_asc',
      NAME_DESC: 'name_desc',
      EMPLOYEE_ID_ASC: 'employee_id_asc',
      EMPLOYEE_ID_DESC: 'employee_id_desc',
      DATE_CREATED_DESC: 'date_created_desc',
      RECENTLY_ADDED: 'recently_added',
    },
    STATUSES: {
      ACTIVE: 'active',
      INACTIVE: 'inactive',
      TERMINATED: 'terminated',
    },
    METADATA_KEYS: {
      POSITION: 'Position',
      WORK_TYPE: 'Work Type',
      MANAGER: 'Manager',
      EMAIL: 'Email',
    },
    MESSAGES: {
      ONBOARD_TITLE: (firstName: string, lastName: string, department: string): string =>
        `Onboarded ${firstName} ${lastName} to ${department} Team`,
      ONBOARD_DESCRIPTION: (
        employeeId: string,
        firstName: string,
        lastName: string,
        position: string,
      ): string =>
        `Created employee profile ${employeeId} for ${firstName} ${lastName} (${position}).`,
      UPDATE_TITLE: (firstName: string, lastName: string): string =>
        `Updated ${firstName} ${lastName} Profile`,
      UPDATE_DESCRIPTION: (employeeId: string, position: string, department: string): string =>
        `Modified employee profile ${employeeId} (${position}) in ${department}.`,
      OFFBOARD_TITLE: (firstName: string, lastName: string): string =>
        `Offboarded ${firstName} ${lastName}`,
      OFFBOARD_DESCRIPTION: (employeeId: string): string =>
        `Archived and decommissioned employee profile ${employeeId}.`,
      BULK_DESCRIPTION: (count: number): string =>
        `Onboarded ${count} new employee profiles to organization roster.`,
      BULK_ENTITY_NAME: (count: number): string => `${count} Staff Profiles`,
    },
    ERRORS: {
      RELOAD_FAILED: 'Failed to reload employee directory. Please try again.',
    },
  },

  MAINTENANCE: {
    STORAGE_KEY: MAINTENANCE_STORAGE_KEY,
    PERSIST_VERSION: 2,
    DEFAULT_PRIORITY: 'Medium',
    STATUSES: {
      OPEN: 'Open',
      IN_PROGRESS: 'In Progress',
      COMPLETED: 'Completed',
      CANCELLED: 'Cancelled',
    },
    SEED_TICKET_IDS: [
      'mnt_001',
      'mnt_002',
      'mnt_003',
      'mnt_004',
      'mnt_005',
      'mnt_006',
      'mnt_007',
      'mnt_008',
    ] as const,
    ERRORS: {
      DUPLICATE_ACTIVE_TICKET: 'A maintenance ticket has already been created for this asset.',
      TICKET_NOT_FOUND_PREFIX: 'Ticket not found with ID: ',
      ISSUE_SEPARATOR: '; ',
    },
  },
} as const;

export type AssetViewMode =
  (typeof STORE_CONSTANTS.ASSET.VIEW_MODES)[keyof typeof STORE_CONSTANTS.ASSET.VIEW_MODES];

export type ActivityCategory =
  | typeof STORE_CONSTANTS.SHARED.CATEGORIES.ASSET
  | typeof STORE_CONSTANTS.SHARED.CATEGORIES.EMPLOYEE
  | typeof STORE_CONSTANTS.SHARED.CATEGORIES.ALLOCATION;

export type ActivityEntityType =
  (typeof STORE_CONSTANTS.SHARED.ENTITY_TYPES)[keyof typeof STORE_CONSTANTS.SHARED.ENTITY_TYPES];

export type ActivityBadgeVariant =
  (typeof STORE_CONSTANTS.SHARED.BADGE_VARIANTS)[keyof typeof STORE_CONSTANTS.SHARED.BADGE_VARIANTS];
