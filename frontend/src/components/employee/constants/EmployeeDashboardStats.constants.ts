import { EMPLOYEE_REQUEST_STATUSES, EMPLOYEE_REQUEST_TYPES } from './employee.constants';

/**
 * @description: Constants, titles, badges, and descriptions for EmployeeDashboardStats component
 */

export const EMPLOYEE_DASHBOARD_STATS_REQUEST_STATUSES = EMPLOYEE_REQUEST_STATUSES;
export const EMPLOYEE_DASHBOARD_STATS_REQUEST_TYPES = EMPLOYEE_REQUEST_TYPES;

export const EMPLOYEE_DASHBOARD_STATS_CONSTANTS = {
  ASSIGNED_HARDWARE: {
    TITLE: 'Assigned Hardware',
    ACTIVE_BADGE: 'Active in Custody',
    EMPTY_BADGE: 'No Hardware',
    DESCRIPTION: 'Physical devices assigned to your profile',
  },
  OPEN_REQUESTS: {
    TITLE: 'Open Requests',
    IN_REVIEW_BADGE: (count: number): string => `${count} In Review`,
    RESOLVED_BADGE: 'All Resolved',
    DESCRIPTION: 'Equipment and service requests in progress',
  },
  ACTIVE_REPAIRS: {
    TITLE: 'Active Repairs',
    SERVICE_BADGE: 'Under Service',
    ZERO_BADGE: 'Zero Issues',
    DESCRIPTION: 'Hardware maintenance and diagnostic tickets',
  },
  EQUIPMENT_HEALTH: {
    TITLE: 'Equipment Health',
    VALUE: '100%',
    BADGE: 'Warranty Active',
    DESCRIPTION: 'All assigned devices meet security standards',
  },
} as const;
