import {
  BarChart,
  Building2,
  CheckCircle2,
  History,
  LayoutDashboard,
  Settings,
  UserCheck,
  Wrench,
  Package,
  ClipboardList,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/types/auth';
import type { Permission } from '@/types/permissions';

export type SidebarAction = 'add-asset' | 'edit-asset' | 'allocate-asset' | 'add-employee';

export interface SidebarChild {
  name: string;
  path?: string;
  action?: SidebarAction;
  permission?: Permission;
  icon?: LucideIcon;
  allowedRoles?: Role[];
}

export interface SidebarItem {
  name: string;
  path: string;
  icon: LucideIcon;
  children?: SidebarChild[];
}

export interface SidebarGroupType {
  label: string;
  items: SidebarItem[];
}

export const SIDEBAR_CONSTANTS = {
  STATUS: {
    PENDING: 'PENDING',
  },
  STATE: {
    COLLAPSED: 'collapsed',
  },
  ROLES: {
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    VIEWER: 'VIEWER',
    EMPLOYEE: 'EMPLOYEE',
  },
  TRANSLATION_NAMESPACES: {
    SETTING: 'setting',
    AUTH: 'auth',
  },
  TRANSLATION_KEYS: {
    LOGOUT: 'sidebar.logout',
    LOGOUT_FALLBACK: 'logout',
    AUTH_SIGNED_OUT: 'toast.signedOut',
    // Group keys
    MAIN: 'sidebar.main',
    ASSET_MANAGEMENT: 'sidebar.assetManagement',
    ANALYTICS: 'sidebar.analytics',
    SYSTEM: 'sidebar.system',
    // Item keys
    DASHBOARD: 'sidebar.dashboard',
    ASSETS: 'sidebar.assets',
    EMPLOYEES: 'sidebar.employees',
    ALLOCATIONS: 'sidebar.allocations',
    HISTORY: 'sidebar.history',
    REPORTS: 'sidebar.reports',
    SETTINGS: 'sidebar.settings',
    MAINTENANCE: 'sidebar.maintenance',
    // Child keys
    ADD_ASSET: 'sidebar.addAsset',
    ALLOCATE_ASSET: 'sidebar.allocateAsset',
    ADD_EMPLOYEE: 'sidebar.addEmployee',
    NEW_ALLOCATION: 'sidebar.newAllocation',
    ACTIVE_ALLOCATIONS: 'sidebar.activeAllocations',
    ORGANIZATION_LISTS: 'sidebar.organizationLists',
  },
  GROUP_LABELS: {
    MAIN: 'Main',
    ASSET_MANAGEMENT: 'Asset Management',
    ANALYTICS: 'Analytics',
    SYSTEM: 'System',
    EMPLOYEE_PORTAL: 'Employee Portal',
  },
  ITEM_NAMES: {
    DASHBOARD: 'Dashboard',
    ASSETS: 'Assets',
    EMPLOYEES: 'Employees',
    ALLOCATIONS: 'Allocations',
    HISTORY: 'History',
    REPORTS: 'Reports',
    SETTINGS: 'Settings',
    MAINTENANCE: 'Maintenance',
    MY_ASSETS: 'My Assets',
    REPORTS_AND_REQUESTS: 'Reports & Requests',
    PROFILE: 'Profile',
  },
  CHILD_NAMES: {
    ADD_ASSET: 'Add Asset',
    ALLOCATE_ASSET: 'Allocate Asset',
    ADD_EMPLOYEES: 'Add Employees',
    ADD_EMPLOYEE: 'Add Employee',
    NEW_ALLOCATION: 'New Allocation',
    ACTIVE_ALLOCATIONS: 'Active Allocations',
    ASSET_REQUESTS: 'Asset Requests',
    ORGANIZATION_LISTS: 'Organization Lists',
    ORGANIZATION_LIST: 'Organization List',
  },
  DEFAULTS: {
    LOGOUT: 'Logout',
    MAINTENANCE: 'Maintenance',
    ORGANIZATION_LISTS: 'Organization Lists',
    GUEST: 'Guest',
    APP_NAME: 'AssetOps',
  },
  ROUTES: {
    ROOT: '/',
    LOGIN: '/login',
    SETTINGS_PREFIX: '/settings',
    ASSETS_REQUESTS_PREFIX: '/assets/requests',
    EMPLOYEE_DASHBOARD: '/employee/dashboard',
    EMPLOYEE_ASSETS: '/employee/assets',
    EMPLOYEE_MY_ASSETS: '/employee/my-assets',
    EMPLOYEE_REQUESTS: '/employee/requests',
    EMPLOYEE_REPORTS_REQUESTS: '/employee/reports-requests',
    EMPLOYEE_PROFILE: '/employee/profile',
    PROFILE: '/profile',
  },
  ACTIONS: {
    ADD_ASSET: 'add-asset' as SidebarAction,
    ADD_EMPLOYEE: 'add-employee' as SidebarAction,
    ALLOCATE_ASSET: 'allocate-asset' as SidebarAction,
    EDIT_ASSET: 'edit-asset' as SidebarAction,
  },
} as const;

export const SIDEBAR_GROUPS: SidebarGroupType[] = [
  {
    label: SIDEBAR_CONSTANTS.GROUP_LABELS.MAIN,
    items: [
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.DASHBOARD,
        path: '/',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: SIDEBAR_CONSTANTS.GROUP_LABELS.ASSET_MANAGEMENT,
    items: [
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.ASSETS,
        path: '/assets',
        icon: Building2,
        children: [
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ADD_ASSET,
            action: SIDEBAR_CONSTANTS.ACTIONS.ADD_ASSET,
            permission: 'CREATE_ASSET',
          },
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ALLOCATE_ASSET,
            action: SIDEBAR_CONSTANTS.ACTIONS.ALLOCATE_ASSET,
            permission: 'ALLOCATE_ASSET',
          },
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ASSET_REQUESTS,
            path: '/assets/requests',
            permission: 'VIEW_ASSETS',
            allowedRoles: ['ADMIN', 'MANAGER'],
          },
        ],
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.EMPLOYEES,
        path: '/employees',
        icon: UserCheck,
        children: [
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ADD_EMPLOYEES,
            action: SIDEBAR_CONSTANTS.ACTIONS.ADD_EMPLOYEE,
            permission: 'MANAGE_EMPLOYEES',
          },
        ],
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.ALLOCATIONS,
        path: '/allocations',
        icon: CheckCircle2,
        children: [
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.NEW_ALLOCATION,
            action: SIDEBAR_CONSTANTS.ACTIONS.ALLOCATE_ASSET,
            permission: 'ALLOCATE_ASSET',
          },
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ACTIVE_ALLOCATIONS,
            path: '/allocations/active',
            permission: 'ALLOCATE_ASSET',
          },
        ],
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.MAINTENANCE,
        path: '/maintenance',
        icon: Wrench,
      },
    ],
  },
  {
    label: SIDEBAR_CONSTANTS.GROUP_LABELS.ANALYTICS,
    items: [
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.HISTORY,
        path: '/history',
        icon: History,
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.REPORTS,
        path: '/reports',
        icon: BarChart,
      },
    ],
  },
  {
    label: SIDEBAR_CONSTANTS.GROUP_LABELS.SYSTEM,
    items: [
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.SETTINGS,
        path: '/settings',
        icon: Settings,
        children: [
          {
            name: SIDEBAR_CONSTANTS.CHILD_NAMES.ORGANIZATION_LISTS,
            path: '/settings/organization',
            permission: 'MANAGE_SETTINGS',
          },
        ],
      },
    ],
  },
];

export const EMPLOYEE_SIDEBAR_GROUPS: SidebarGroupType[] = [
  {
    label: SIDEBAR_CONSTANTS.GROUP_LABELS.EMPLOYEE_PORTAL,
    items: [
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.DASHBOARD,
        path: '/employee/dashboard',
        icon: LayoutDashboard,
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.MY_ASSETS,
        path: '/employee/assets',
        icon: Package,
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.REPORTS_AND_REQUESTS,
        path: '/employee/requests',
        icon: ClipboardList,
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.HISTORY,
        path: '/employee/history',
        icon: History,
      },
      {
        name: SIDEBAR_CONSTANTS.ITEM_NAMES.PROFILE,
        path: '/employee/profile',
        icon: User,
      },
    ],
  },
];
