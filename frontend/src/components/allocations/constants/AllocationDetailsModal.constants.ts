/**
 * @description: Constants, configuration values, and text strings for AllocationDetailsModal component
 */

/**
 * Text strings, labels, and actions for AllocationDetailsModal
 */
export const ALLOCATION_DETAILS_MODAL_CONSTANTS = {
  TITLE: 'Allocation Details',
  SUBTITLE: 'Comprehensive assignment record between asset and employee.',
  COPY_SUCCESS: 'Allocation ID copied to clipboard',
  COPY_ERROR: 'Failed to copy Allocation ID',
  SECTIONS: {
    ASSET: 'Allocated Asset',
    EMPLOYEE: 'Assigned Employee',
    DETAILS: 'Assignment Information',
  },
  LABELS: {
    ALLOCATION_ID: 'Allocation ID',
    STATUS: 'Status',
    ALLOCATED_ON: 'Allocated On',
    LOCATION: 'Location',
    CATEGORY: 'Category',
    SERIAL_NUMBER: 'Serial Number',
    DEPARTMENT: 'Department',
    EMAIL: 'Email',
    ROLE: 'Position',
    UNASSIGNED: 'Unassigned Staff',
    NOT_AVAILABLE: 'N/A',
  },
  BUTTONS: {
    VIEW_ASSET: 'View Asset Page',
    VIEW_EMPLOYEE: 'View Employee Profile',
    REALLOCATE: 'Reallocate Asset',
    DEALLOCATE: 'Deallocate Asset',
    CLOSE: 'Close',
  },
  TOASTS: {
    DEALLOCATED: (name: string) => `Asset "${name}" deallocated successfully.`,
  },
} as const;

/**
 * Configuration and fallback values for AllocationDetailsModal
 */
export const ALLOCATION_DETAILS_MODAL_CONFIG = {
  DATE_FORMAT: 'MMMM d, yyyy',
  ID_PREFIX: 'AL',
  DEFAULT_ID: 'AL1001',
  TEST_ID: 'allocation-details-modal',
  COPY_ARIA_LABEL: 'Copy Allocation ID',
  ROUTES: {
    ASSETS: '/assets',
    EMPLOYEES: '/employees',
  },
  SERIAL_PREFIX: 'SN: ',
  PERMISSION_ALLOCATE: 'ALLOCATE_ASSET',
} as const;
