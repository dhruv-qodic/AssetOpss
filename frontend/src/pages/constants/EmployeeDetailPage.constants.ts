/**
 * @description: Constants, configuration values, and text strings for EmployeeDetailPage page
 */

/**
 * Constants, permissions, labels, and text templates for EmployeeDetailPage
 */
export const EMPLOYEE_DETAIL_PAGE_CONSTANTS = {
  /**
   * Required permissions for employee profile actions
   */
  PERMISSIONS: {
    MANAGE_EMPLOYEES: 'MANAGE_EMPLOYEES',
    ALLOCATE_ASSET: 'ALLOCATE_ASSET',
  },

  /**
   * Route paths for navigation
   */
  ROUTES: {
    EMPLOYEES: '/employees',
    ASSET_DETAILS: '/assets',
  },

  /**
   * Fallback values
   */
  FALLBACK: {
    INITIALS: 'EM',
  },

  /**
   * Loading state messages
   */
  LOADING: {
    TITLE: 'Loading Employee Profile...',
    DESCRIPTION: 'Fetching employee records, assignments, and organizational metadata.',
  },

  /**
   * Not found state messages and action labels
   */
  NOT_FOUND: {
    TITLE: 'Employee Not Found',
    DESCRIPTION: (employeeId: string) =>
      `We couldn't locate an employee record with identifier "${employeeId}". They may have been removed or transferred.`,
    ACTION_LABEL: 'Back to Employee Directory',
    EMPLOYEES_PATH: '/employees',
  },

  /**
   * Breadcrumb labels
   */
  BREADCRUMB: {
    EMPLOYEES: 'Employees',
    SEPARATOR: '/',
  },

  /**
   * Page header and top action buttons
   */
  HEADER: {
    TITLE: 'Employee Profile',
    SUBTITLE: (name: string, employeeId: string) =>
      `Full profile details, organizational credentials, and assigned hardware for ${name} (${employeeId}).`,
    EDIT_BUTTON: 'Edit Profile',
    ASSIGN_ASSET_BUTTON: 'Assign Asset',
    EMAIL_BUTTON: 'Email Employee',
    DELETE_BUTTON: 'Delete Employee',
    STATUS_TITLE: (status: string) => `Status: ${status}`,
  },

  /**
   * Employment type translation keys
   */
  TYPES: {
    FULL_TIME: 'full-time',
    FULL_TIME_KEY: 'fullTime',
  },

  /**
   * Quick summary KPI card titles and labels
   */
  STATS: {
    ASSIGNED_ASSETS_TITLE: 'Assigned Assets',
    ASSIGNED_ASSETS_SUBTITLE: 'Hardware units currently in possession',
    DEPARTMENT_TITLE: 'Department',
    ROLE_TITLE: 'Job Title & Type',
    LOCATION_TITLE: 'Work Location',
    TENURE_TITLE: 'Member Since',
    UNIT: 'Unit',
    UNITS: 'Units',
  },

  /**
   * Tab navigation titles
   */
  TABS: {
    DETAILS: 'Profile & Employment',
    ASSETS: 'Assigned Hardware',
  },

  /**
   * Personal information section labels
   */
  PERSONAL_INFO: {
    TITLE: 'Personal & Contact Information',
    SUBTITLE: 'Direct contact coordinates and personal identity records.',
    FULL_NAME: 'Full Name',
    EMPLOYEE_ID: 'Employee ID',
    EMAIL_ADDRESS: 'Email Address',
    PHONE_NUMBER: 'Phone Number',
    LOCATION: 'Work Location',
    NOT_PROVIDED: 'Not provided',
    COPY_ID_TITLE: 'Copy Employee ID',
    COPY_EMAIL_TITLE: 'Copy Email Address',
    COPY_PHONE_TITLE: 'Copy Phone Number',
    FIELD_EMPLOYEE_ID: 'Employee ID',
    FIELD_EMAIL: 'Email',
    FIELD_PHONE: 'Phone',
  },

  /**
   * Employment details section labels
   */
  WORK_INFO: {
    TITLE: 'Employment & Organizational Details',
    SUBTITLE: 'Department affiliation, position seniority, and current status.',
    DEPARTMENT: 'Department',
    POSITION: 'Position / Title',
    EMPLOYMENT_TYPE: 'Employment Type',
    STATUS: 'Account Status',
    JOIN_DATE: 'Date Added',
    LAST_UPDATED: 'Last Modified',
    NOT_AVAILABLE: 'N/A',
  },

  /**
   * Quick hardware equipment preview card
   */
  HARDWARE_PREVIEW: {
    TITLE: 'Hardware Equipment In Custody',
    SUBTITLE: (count: number, name: string) => `${count} device(s) currently allocated to ${name}.`,
    VIEW_FULL_LIST: 'View Full Equipment List',
  },

  /**
   * Assigned hardware assets list and cards
   */
  ASSIGNED_ASSETS: {
    TITLE: 'Assigned Hardware Equipment',
    SUBTITLE: 'List of organizational hardware and devices currently allocated to this employee.',
    SEARCH_PLACEHOLDER: 'Search assigned assets by name, tag, or serial...',
    EMPTY_TITLE: 'No Assets Assigned',
    EMPTY_DESCRIPTION:
      'This employee does not currently have any organization assets or equipment assigned.',
    ASSIGN_FIRST_BUTTON: 'Allocate New Asset',
    VIEW_DETAILS_BUTTON: 'View Details',
    VIEW_ASSET_TITLE: 'View Asset Details',
    RETURN_BUTTON: 'Return Asset',
    RETURN_BUTTON_LABEL: 'Return',
    RETURN_TITLE: 'Return Asset to Inventory',
    QR_CODE_BUTTON: 'QR Code',
    QR_CODE_TITLE: 'View QR Code',
    TOTAL_COUNT: (count: number) => `${count} ${count === 1 ? 'Asset' : 'Assets'} Allocated`,
    ASSET_TAG_LABEL: 'Asset Tag ID',
    SERIAL_NUMBER_LABEL: 'Serial Number',
    CATEGORY_LABEL: 'Category',
    LOCATION_LABEL: 'Location',
    NO_MATCH_DESCRIPTION: (query: string) => `No assigned assets matched query "${query}".`,
    CLEAR_SEARCH_FILTER: 'Clear search filter',
  },

  /**
   * Toast notification messages
   */
  TOAST: {
    COPIED: (field: string) => `${field} copied to clipboard`,
    COPY_ERROR: (label: string) => `Failed to copy ${label}`,
    DEALLOCATE_SUCCESS: (assetName: string) =>
      `Asset "${assetName}" has been returned to inventory`,
    DEALLOCATE_ERROR: 'Failed to return asset to inventory',
  },
} as const;
