/**
 * @description: Constants, headers, labels, placeholders, and feedback messages for ImportEmployeesModal component
 */

/**
 * Modal titles, guide headlines, and instructions
 */
export const IMPORT_EMPLOYEES_TITLES = {
  MODAL_TITLE: 'Import Employees',
  MODAL_DESCRIPTION:
    'Upload CSV or Excel spreadsheets to bulk import employee records into the organization directory.',
  DRAG_DROP_MORE: 'Drag & drop more spreadsheets or click to browse',
  DRAG_DROP_PROMPT: 'Drag & drop your CSV or Excel spreadsheets here',
  UPLOADED_FILES: 'Uploaded Files',
  TOTAL_ROWS: 'Total Rows',
  READY_TO_IMPORT: 'Ready to Import',
  INVALID_ROWS: 'Invalid Rows',
  DUPLICATES: 'Duplicates',
  GUIDELINES_TITLE: 'Import Guidelines & Supported Columns:',
  GUIDELINES_COLUMNS:
    'Name (or First/Last Name), Email Address, Department, Position / Role, Employee ID (optional), Status (optional), Employment Type (optional), Location (optional), Phone (optional)',
  GUIDELINES_DOWNLOAD_HINT:
    'Download the sample template above for standard column formatting and sample data.',
  GUIDELINES_SAFE_DEFAULTS:
    'Safe defaults applied automatically: Active status, Full-time employment, Headquarters location, and auto-generated Employee ID when omitted.',
  BEGIN_PROMPT: 'Select CSV or Excel files to begin',
  DOWNLOAD_CSV_TITLE: 'Download CSV Template',
  DOWNLOAD_XLSX_TITLE: 'Download Excel Template',
  SUPPORTS_MULTI_FILES:
    'Supports .csv, .xlsx, and .xls files. You can upload multiple files simultaneously.',
  REMOVE_FILE_TITLE: 'Remove file',
  GENERATED_ID_TITLE: 'Auto-generated ID because none was supplied',
} as const;

/**
 * Action button labels
 */
export const IMPORT_EMPLOYEES_BUTTONS = {
  TEMPLATE_CSV: 'Template (.csv)',
  TEMPLATE_XLSX: '(.xlsx)',
  BROWSE_FILES: 'Browse Files',
  ADD_MORE_FILES: 'Add more files',
  CLEAR_ALL: 'Clear all',
  CANCEL: 'Cancel',
  RESET: 'Reset',
  IMPORTING: 'Importing...',
  IMPORT_EMPLOYEES: 'Import Employees',
  IMPORT_COUNT: (count: number): string => `Import ${count} Employee${count > 1 ? 's' : ''}`,
} as const;

/**
 * Input search placeholders
 */
export const IMPORT_EMPLOYEES_PLACEHOLDERS = {
  SEARCH_PARSED: 'Search parsed employees...',
} as const;

/**
 * Table column headers
 */
export const IMPORT_EMPLOYEES_TABLE_COLUMNS = {
  STATUS: 'Status',
  SOURCE: 'Source',
  EMPLOYEE_ID: 'Employee ID',
  NAME: 'Name',
  EMAIL: 'Email',
  DEPARTMENT: 'Department',
  ROLE: 'Role / Position',
  LOCATION: 'Location',
  EMPLOYEE_STATUS: 'Emp Status',
  TYPE: 'Type',
  ISSUES_ERRORS: 'Issues / Explanations',
} as const;

/**
 * Record status and validation labels
 */
export const IMPORT_EMPLOYEES_LABELS = {
  READY: 'Ready',
  INVALID: 'Invalid',
  DUPLICATE: 'Duplicate',
  MISSING: 'Missing',
  GENERATED: 'Auto-generated',
  READY_TO_IMPORT_CELL: 'Ready to import',
  NO_RECORDS_MATCH: 'No records match the selected filter or search query.',
  DEFAULTS_APPLIED_PREFIX: 'Defaults applied: ',
  READY_FOR_IMPORT_SUFFIX: ' employees ready for import',
  SKIPPED_PREFIX: ' (',
  SKIPPED_SUFFIX: ' skipped)',
} as const;

/**
 * Feedback messages and toast notifications
 */
export const IMPORT_EMPLOYEES_MESSAGES = {
  NO_VALID_RECORDS: 'No valid records to import. Please review and fix validation errors.',
  IMPORT_SUCCESS: (count: number): string =>
    `Successfully imported ${count} employee${count === 1 ? '' : 's'} into directory!`,
  SKIPPED_RECORDS: (count: number): string =>
    `Skipped ${count} invalid or duplicate record${count === 1 ? '' : 's'}.`,
  FILES_LOADED: (fileCount: number, recordCount: number): string =>
    `Loaded ${fileCount} file${fileCount === 1 ? '' : 's'} with ${recordCount} records.`,
  FAILED_TO_READ_FILE: 'Failed to read file',
  UNEXPECTED_READ_ERROR: 'Unexpected error while reading files',
} as const;

/**
 * Configuration values and accepted file formats
 */
export const IMPORT_EMPLOYEES_CONFIG = {
  ACCEPTED_FILE_TYPES:
    '.csv, .xlsx, .xls, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv',
  FILE_ID_PREFIX: 'file',
  FORMAT_CSV: 'csv' as const,
  FORMAT_XLSX: 'xlsx' as const,
  FILE_SIZE_ZERO: '0 B',
  FILE_SIZE_UNITS: ['B', 'KB', 'MB', 'GB'] as const,
  KILOBYTES: 1024,
} as const;

/**
 * Permissions and session actions for employee import
 */
export const IMPORT_EMPLOYEES_ACTIONS = {
  BULK_ADD: 'bulk_add_employees',
} as const;
