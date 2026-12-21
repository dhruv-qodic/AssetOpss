import { ShieldCheck, UserCheck, Eye } from 'lucide-react';
import type { Role } from '@/types/auth';

/**
 * @description: Role presentations, color tokens, translation keys, and navigation routes for UserDropdown component
 */

export interface RolePresentationConfig {
  titleKey: string;
  defaultTitle: string;
  color: string;
  badgeGradient: string;
  icon: React.ElementType;
  descKey: string;
  defaultDesc: string;
  moduleKeys: string[];
}

export const USER_DROPDOWN_CONSTANTS = {
  ROLES: {
    ADMIN: 'ADMIN' as Role,
    MANAGER: 'MANAGER' as Role,
    VIEWER: 'VIEWER' as Role,
    EMPLOYEE: 'EMPLOYEE' as Role,
  },
  TRANSLATION_NAMESPACES: {
    AUTH: 'auth',
    SETTING: 'setting',
  },
  TRANSLATION_KEYS: {
    SIGNED_OUT: 'toast.signedOut',
    COLOR_THEME: 'profile.colorTheme',
    SIGN_OUT: 'profile.signOut',
    ADMIN_TITLE: 'profile.adminTitle',
    ADMIN_DESC: 'profile.adminDesc',
    MANAGER_TITLE: 'profile.managerTitle',
    MANAGER_DESC: 'profile.managerDesc',
    VIEWER_TITLE: 'profile.viewerTitle',
    VIEWER_DESC: 'profile.viewerDesc',
    EMPLOYEE_TITLE: 'profile.employeeTitle',
    EMPLOYEE_DESC: 'profile.employeeDesc',
    MODULE_DASHBOARD: 'sidebar.dashboard',
    MODULE_ASSETS: 'sidebar.assets',
    MODULE_EMPLOYEES: 'sidebar.employees',
    MODULE_ALLOCATIONS: 'sidebar.allocations',
    MODULE_HISTORY: 'sidebar.history',
    MODULE_REPORTS: 'sidebar.reports',
    MODULE_SETTINGS: 'sidebar.settings',
  },
  ROUTES: {
    LOGIN: '/login',
    EMPLOYEE_PROFILE: '/employee/profile',
  },
  LABELS: {
    USER_ID: 'User ID',
    ACCOUNT_STATUS: 'Account Status',
    ACTIVE: 'Active',
    ROLE_PERMISSIONS: 'Role Permissions',
    MY_PROFILE: 'My Profile',
    FALLBACK_INITIAL: 'U',
    MENU_ARIA: 'User account menu',
    THEME_COLOR_ARIA: (label: string) => `Select ${label} theme color`,
  },
} as const;

export const USER_DROPDOWN_ROLES: Record<Role, RolePresentationConfig> = {
  ADMIN: {
    titleKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.ADMIN_TITLE,
    defaultTitle: 'Administrator',
    color:
      'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    badgeGradient: 'from-purple-600 to-indigo-600',
    icon: ShieldCheck,
    descKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.ADMIN_DESC,
    defaultDesc: 'Full administrative access',
    moduleKeys: [
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_DASHBOARD,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ASSETS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_EMPLOYEES,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ALLOCATIONS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_HISTORY,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_REPORTS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_SETTINGS,
    ],
  },
  MANAGER: {
    titleKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MANAGER_TITLE,
    defaultTitle: 'Manager',
    color:
      'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    badgeGradient: 'from-blue-600 to-cyan-600',
    icon: UserCheck,
    descKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MANAGER_DESC,
    defaultDesc: 'Operational management access',
    moduleKeys: [
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_DASHBOARD,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ASSETS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_EMPLOYEES,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ALLOCATIONS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_HISTORY,
    ],
  },
  VIEWER: {
    titleKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.VIEWER_TITLE,
    defaultTitle: 'Viewer',
    color:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    badgeGradient: 'from-emerald-600 to-teal-600',
    icon: Eye,
    descKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.VIEWER_DESC,
    defaultDesc: 'Read-only access',
    moduleKeys: [
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_DASHBOARD,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ASSETS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_HISTORY,
    ],
  },
  EMPLOYEE: {
    titleKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPLOYEE_TITLE,
    defaultTitle: 'Employee',
    color:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    badgeGradient: 'from-amber-500 to-orange-500',
    icon: UserCheck,
    descKey: USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.EMPLOYEE_DESC,
    defaultDesc: 'Employee portal access for personal assets & requests',
    moduleKeys: [
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_DASHBOARD,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_ASSETS,
      USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.MODULE_HISTORY,
    ],
  },
};
