import {
  EMPLOYEE_ASSET_CATEGORIES,
  EMPLOYEE_ASSET_STATUSES,
  EMPLOYEE_REQUEST_STATUSES,
  EMPLOYEE_REQUEST_TYPES,
  EMPLOYEE_WORKFLOW_MODES,
} from './employee.constants';

/**
 * @description: Centralized configuration dictionary, color palettes, and text strings for Employee Portal Dashboard charts
 */
export const EMPLOYEE_CHARTS_CONSTANTS = {
  CATEGORIES: EMPLOYEE_ASSET_CATEGORIES,
  ASSET_STATUSES: EMPLOYEE_ASSET_STATUSES,
  REQUEST_STATUSES: EMPLOYEE_REQUEST_STATUSES,
  REQUEST_TYPES: EMPLOYEE_REQUEST_TYPES,
  WORKFLOW_MODES: EMPLOYEE_WORKFLOW_MODES,
  ASSET_DISTRIBUTION: {
    TITLE: 'Equipment Breakdown',
    SUBTITLE: 'Custody distribution across hardware categories',
    VALUATION_LABEL: 'Total Assigned Value',
    TOTAL_DEVICES_LABEL: 'Total Devices',
    EMPTY_TITLE: 'No Assigned Hardware',
    EMPTY_DESC:
      'You currently have no hardware assigned to your profile. Requisition devices to build your workstation setup.',
    EMPTY_BUTTON: 'Request Equipment',
    TABS: {
      CATEGORY: 'By Category',
      STATUS: 'By Status',
    },
    TAB_VALUES: {
      CATEGORY: 'category',
      STATUS: 'status',
    },
    STATUS_LABELS: {
      IN_USE: 'In Use',
      IN_MAINTENANCE: 'In Maintenance',
    },
    FOOTER: {
      HARDWARE_VALUE_LABEL: 'Hardware Value: ',
      WARRANTY_ACTIVE_LABEL: 'Warranty Active: ',
      DEVICES_SUFFIX: ' Devices',
      IN_CUSTODY_LABEL: 'In Custody',
    },
    COLORS: {
      Laptop: '#3B82F6',
      Monitor: '#8B5CF6',
      Mobile: '#10B981',
      Accessories: '#F59E0B',
      Desktop: '#06B6D4',
      Other: '#64748B',
      // Status colors
      InUse: '#3B82F6',
      Maintenance: '#F43F5E',
      Available: '#10B981',
    },
  },
  REQUEST_ACTIVITY: {
    TITLE: 'Requisition & Ticket Activity',
    SUBTITLE: 'Status tracking across equipment and support requests',
    TOTAL_REQUESTS_LABEL: 'Total Submitted',
    RESOLUTION_RATE_LABEL: 'Resolution Rate',
    ACTIVE_QUEUE_LABEL: 'In Progress',
    EMPTY_TITLE: 'No Requisitions or Tickets',
    EMPTY_DESC:
      'You have not submitted any equipment requests or issue tickets yet. Need new hardware or maintenance?',
    EMPTY_BUTTON: 'Submit First Request',
    TABS: {
      BY_TYPE: 'By Type',
      BY_STATUS: 'By Status',
    },
    TAB_VALUES: {
      TYPE: 'type',
      STATUS: 'status',
    },
    METRICS: {
      RESOLUTION_RATE: 'Resolution Rate',
      IN_PROGRESS: 'In Progress',
      ACTIVE: 'Active',
      COMPLETED: 'Completed',
      DONE: 'Done',
    },
    SERIES_LABELS: {
      PENDING: 'Pending',
      IN_PROGRESS: 'In Progress',
      RESOLVED: 'Resolved',
      REJECTED: 'Rejected',
    },
    COLORS: {
      PENDING: '#F59E0B',
      IN_PROGRESS: '#3B82F6',
      RESOLVED: '#10B981',
      REJECTED: '#F43F5E',
    },
    TYPE_LABELS: {
      NEW_HARDWARE: 'Hardware',
      ACCESSORY: 'Accessory',
      MAINTENANCE: 'Repair',
      UPGRADE: 'Upgrade',
      EQUIPMENT_RETURN: 'Return',
      DAMAGE_REPORT: 'Damage',
      OTHER: 'Other',
    },
  },
} as const;
