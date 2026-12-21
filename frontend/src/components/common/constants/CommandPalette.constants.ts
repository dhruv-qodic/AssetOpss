/**
 * @description: Constants, namespaces, translation keys, paths, shortcuts, and configurations for CommandPalette component
 */

import type { Permission } from '@/types/permissions';

export const COMMAND_PALETTE_I18N_NAMESPACES = {
  SETTING: 'setting',
} as const;

export const COMMAND_PALETTE_CATEGORIES = {
  PAGES: 'Pages',
  ACTIONS: 'Actions',
  PREFERENCES: 'Preferences',
  ACCOUNT: 'Account',
} as const;

export type CommandPaletteCategory =
  (typeof COMMAND_PALETTE_CATEGORIES)[keyof typeof COMMAND_PALETTE_CATEGORIES];

export const COMMAND_PALETTE_COMMAND_IDS = {
  // Employee Portal Nav
  NAV_EMPLOYEE_DASHBOARD: 'nav-employee-dashboard',
  NAV_EMPLOYEE_ASSETS: 'nav-employee-assets',
  NAV_EMPLOYEE_REQUESTS: 'nav-employee-requests',
  NAV_EMPLOYEE_HISTORY: 'nav-employee-history',
  NAV_EMPLOYEE_PROFILE: 'nav-employee-profile',

  // Admin/Manager Pages Nav
  NAV_DASHBOARD: 'nav-dashboard',
  NAV_ASSETS: 'nav-assets',
  NAV_EMPLOYEES: 'nav-employees',
  NAV_ALLOCATIONS: 'nav-allocations',
  NAV_ACTIVE_ALLOCATIONS: 'nav-active-allocations',
  NAV_MAINTENANCE: 'nav-maintenance',
  NAV_HISTORY: 'nav-history',
  NAV_REPORTS: 'nav-reports',
  NAV_SETTINGS: 'nav-settings',

  // Actions
  ACTION_ADD_ASSET: 'action-add-asset',
  ACTION_ALLOCATE_ASSET: 'action-allocate-asset',
  ACTION_ADD_EMPLOYEE: 'action-add-employee',
  ACTION_TOGGLE_THEME: 'action-toggle-theme',
  ACTION_LOGOUT: 'action-logout',
} as const;

export const COMMAND_PALETTE_PATHS = {
  ROOT: '/',
  LOGIN: '/login',
  DASHBOARD: '/',
  ASSETS: '/assets',
  EMPLOYEES: '/employees',
  ALLOCATIONS: '/allocations',
  ACTIVE_ALLOCATIONS: '/allocations/active',
  MAINTENANCE: '/maintenance',
  HISTORY: '/history',
  REPORTS: '/reports',
  SETTINGS: '/settings',
  EMPLOYEE_DASHBOARD: '/employee/dashboard',
  EMPLOYEE_ASSETS: '/employee/assets',
  EMPLOYEE_REQUESTS: '/employee/requests',
  EMPLOYEE_HISTORY: '/employee/history',
  EMPLOYEE_PROFILE: '/employee/profile',
} as const;

export const COMMAND_PALETTE_SHORTCUTS = {
  GLOBAL_TOGGLE_KEY: 'k',
  DASHBOARD: 'G D',
  ASSETS: 'G A',
  EMPLOYEES: 'G E',
  ALLOCATIONS: 'G L',
  MAINTENANCE: 'G M',
  HISTORY: 'G H',
  REPORTS: 'G R',
  SETTINGS: 'G S',
} as const;

export const COMMAND_PALETTE_KEYS = {
  ARROW_DOWN: 'ArrowDown',
  ARROW_UP: 'ArrowUp',
  ENTER: 'Enter',
  HOME: 'Home',
  END: 'End',
} as const;

export const COMMAND_PALETTE_THEMES = {
  SYSTEM: 'system',
  DARK: 'dark',
  LIGHT: 'light',
} as const;

export const COMMAND_PALETTE_ROLES = {
  EMPLOYEE: 'EMPLOYEE',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  VIEWER: 'VIEWER',
} as const;

export const COMMAND_PALETTE_SCROLL = {
  BLOCK_NEAREST: 'nearest' as const,
} as const;

export const COMMAND_PALETTE_PERMISSIONS: Record<string, Permission> = {
  VIEW_DASHBOARD: 'VIEW_DASHBOARD',
  VIEW_ASSETS: 'VIEW_ASSETS',
  VIEW_EMPLOYEES: 'VIEW_EMPLOYEES',
  ALLOCATE_ASSET: 'ALLOCATE_ASSET',
  VIEW_MAINTENANCE: 'VIEW_MAINTENANCE',
  VIEW_HISTORY: 'VIEW_HISTORY',
  VIEW_REPORTS: 'VIEW_REPORTS',
  MANAGE_SETTINGS: 'MANAGE_SETTINGS',
  CREATE_ASSET: 'CREATE_ASSET',
  MANAGE_EMPLOYEES: 'MANAGE_EMPLOYEES',
} as const;

export const COMMAND_PALETTE_TRANSLATION_KEYS = {
  DASHBOARD: 'sidebar.dashboard',
  ASSETS: 'sidebar.assets',
  EMPLOYEES: 'sidebar.employees',
  ALLOCATIONS: 'sidebar.allocations',
  ACTIVE_ALLOCATIONS: 'sidebar.activeAllocations',
  MAINTENANCE: 'sidebar.maintenance',
  HISTORY: 'sidebar.history',
  REPORTS: 'sidebar.reports',
  SETTINGS: 'sidebar.settings',
  ADD_ASSET: 'sidebar.addAsset',
  ALLOCATE_ASSET: 'sidebar.allocateAsset',
  ADD_EMPLOYEE: 'sidebar.addEmployee',
  LOGOUT: 'sidebar.logout',
} as const;

export const COMMAND_PALETTE_DEFAULT_TITLES = {
  EMPLOYEE_DASHBOARD: 'Employee Dashboard',
  EMPLOYEE_ASSETS: 'My Assets',
  EMPLOYEE_REQUESTS: 'Reports & Requests',
  EMPLOYEE_HISTORY: 'My Activity History',
  EMPLOYEE_PROFILE: 'My Profile',
  DASHBOARD: 'Dashboard',
  ASSETS: 'Assets',
  EMPLOYEES: 'Employees',
  ALLOCATIONS: 'Allocations',
  ACTIVE_ALLOCATIONS: 'Active Allocations',
  MAINTENANCE: 'Maintenance',
  HISTORY: 'History',
  REPORTS: 'Reports',
  SETTINGS: 'Settings',
  ADD_ASSET: 'Add Asset',
  ALLOCATE_ASSET: 'Allocate Asset',
  ADD_EMPLOYEE: 'Add Employee',
  LOGOUT: 'Log Out',
  SWITCH_TO_LIGHT: 'Switch to Light Mode',
  SWITCH_TO_DARK: 'Switch to Dark Mode',
} as const;

export const COMMAND_PALETTE_KEYWORDS = {
  EMPLOYEE_DASHBOARD: ['employee', 'dashboard', 'portal', 'home'],
  EMPLOYEE_ASSETS: ['my assets', 'hardware', 'laptop', 'equipment', 'devices'],
  EMPLOYEE_REQUESTS: ['request asset', 'report issue', 'tickets', 'requisition'],
  EMPLOYEE_HISTORY: ['employee history', 'audit log', 'my activity', 'events'],
  EMPLOYEE_PROFILE: ['profile', 'custody', 'agreement', 'settings'],
  THEME_TOGGLE: ['theme', 'dark', 'light', 'mode', 'color scheme', 'toggle theme'],
  LOGOUT: ['sign out', 'logout', 'exit', 'leave'],
  DASHBOARD: ['home', 'overview', 'analytics', 'stats', 'metrics'],
  ASSETS: ['inventory', 'hardware', 'devices', 'equipment', 'machines'],
  EMPLOYEES: ['staff', 'team', 'users', 'workers', 'personnel'],
  ALLOCATIONS: ['assign', 'assignments', 'handover', 'custody', 'checkout'],
  ACTIVE_ALLOCATIONS: ['current allocations', 'active', 'assigned assets'],
  MAINTENANCE: ['repair', 'tickets', 'service', 'hardware repair', 'break fix'],
  HISTORY: ['audit', 'logs', 'timeline', 'activities', 'events'],
  REPORTS: ['analytics', 'exports', 'charts', 'summary'],
  SETTINGS: ['preferences', 'config', 'configuration', 'profile', 'theme'],
  ADD_ASSET: ['create asset', 'new asset', 'add hardware', 'register asset'],
  ALLOCATE_ASSET: ['assign asset', 'new allocation', 'assign employee', 'checkout'],
  ADD_EMPLOYEE: ['create employee', 'new employee', 'register staff', 'add user'],
} as const;

export const COMMAND_PALETTE_UI = {
  PLACEHOLDER: 'Type a command or search pages...',
  RESTRICTED_BADGE: 'Restricted',
  EMPTY_MESSAGE_PREFIX: 'No commands found for “',
  EMPTY_MESSAGE_SUFFIX: '”',
  FOOTER: {
    NAVIGATE: 'to navigate',
    SELECT: 'to select',
    CLOSE: 'to close',
    ARROW_UP: '↑',
    ARROW_DOWN: '↓',
    ENTER: '↵',
    ESCAPE: 'esc',
  },
  LIST_ID: 'command-palette-list',
  SELECTED_ITEM_SELECTOR: '[data-selected="true"]',
} as const;
