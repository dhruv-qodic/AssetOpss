import { EMPLOYEE_WORKFLOW_MODES } from './employee.constants';

/**
 * @description: Constants, titles, button labels, and aria labels for EmployeeAssetRowActions component
 */

export const EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS = {
  VIEW_DETAILS: 'View Details',
  RETURN_ASSET: 'Return Asset',
  REPORT_ISSUE: 'Report Issue',
  BUTTON_TITLE: 'Asset Actions',
  ARIA_LABEL: (name: string): string => `Actions for ${name}`,
  WORKFLOW_MODE_REPORT_ISSUE: EMPLOYEE_WORKFLOW_MODES.REPORT_ISSUE,
} as const;
