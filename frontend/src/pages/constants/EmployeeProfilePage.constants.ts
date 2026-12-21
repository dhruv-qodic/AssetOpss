/**
 * @description: Constants, configuration values, and text strings for EmployeeProfilePage
 */
export const EMPLOYEE_PROFILE_PAGE_CONSTANTS = {
  HEADER: {
    TITLE: 'My Profile & Hardware Custody',
    SUBTITLE:
      'Review your employment parameters, hardware responsibility agreements, and communication alerts',
    EXPORT_BUTTON: 'Export Summary',
    EDIT_BUTTON: 'Edit Profile',
    CANCEL_BUTTON: 'Cancel',
    SAVE_BUTTON: 'Save',
    ARIA: {
      EDIT: 'Edit Profile',
      CANCEL: 'Cancel',
      SAVE: 'Save',
    },
  },
  EXPORT: {
    FILENAME_PREFIX: 'Custody_Statement',
    DEFAULT_EMPLOYEE_ID: 'employee',
    FILE_EXTENSION: '.pdf',
  },
  TOAST: {
    EXPORTING: 'Exporting employee custody summary statement...',
    EXPORT_ERROR: 'Failed to export custody statement',
  },
  TEST_IDS: {
    EDIT_PROFILE_BTN: 'edit-profile-btn',
    HEADER_CANCEL_BTN: 'header-cancel-btn',
    HEADER_SAVE_BTN: 'header-save-btn',
  },
} as const;
